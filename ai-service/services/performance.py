"""Performance metrics calculation service."""
import numpy as np
from typing import List, Dict, Any, Optional
from datetime import datetime


def calculate_portfolio_performance(trades: List[Dict], holdings: List[Dict] = None, cash: float = 0) -> Dict:
    """Calculate comprehensive portfolio performance metrics."""
    closed_trades = [t for t in trades if t.get("status") == "closed" and t.get("pnl") is not None]
    open_trades = [t for t in trades if t.get("status") == "open"]

    if not closed_trades:
        return {
            "totalTrades": len(trades),
            "closedTrades": 0,
            "openTrades": len(open_trades),
            "totalPnL": 0,
            "realizedPnL": 0,
            "winRate": 0,
            "avgWin": 0,
            "avgLoss": 0,
            "profitFactor": 0,
            "maxDrawdown": 0,
            "bestTrade": None,
            "worstTrade": None,
            "sharpeRatio": 0,
            "message": "No closed trades to analyze"
        }

    pnls = [float(t.get("pnl", 0)) for t in closed_trades]
    winning_trades = [p for p in pnls if p > 0]
    losing_trades = [p for p in pnls if p <= 0]

    total_pnl = sum(pnls)
    win_rate = len(winning_trades) / len(closed_trades) * 100 if closed_trades else 0
    avg_win = np.mean(winning_trades) if winning_trades else 0
    avg_loss = abs(np.mean(losing_trades)) if losing_trades else 0

    gross_profit = sum(winning_trades)
    gross_loss = abs(sum(losing_trades))
    profit_factor = gross_profit / gross_loss if gross_loss > 0 else float("inf") if gross_profit > 0 else 0

    # Max Drawdown from trade sequence
    cumulative = np.cumsum(pnls)
    peak = np.maximum.accumulate(cumulative)
    drawdown = cumulative - peak
    max_drawdown = float(np.min(drawdown)) if len(drawdown) > 0 else 0

    # Sharpe Ratio (simplified, assuming daily returns)
    if len(pnls) > 1:
        returns_std = np.std(pnls)
        risk_free_daily = 6.5 / 252 / 100  # RBI repo rate approximation
        avg_return = np.mean(pnls)
        sharpe = ((avg_return - risk_free_daily) / returns_std * np.sqrt(252)) if returns_std > 0 else 0
    else:
        sharpe = 0

    # Best and worst trades
    best_idx = np.argmax(pnls) if pnls else None
    worst_idx = np.argmin(pnls) if pnls else None
    best_trade = closed_trades[best_idx] if best_idx is not None else None
    worst_trade = closed_trades[worst_idx] if worst_idx is not None else None

    # Consecutive wins/losses
    max_consecutive_wins = 0
    max_consecutive_losses = 0
    cur_wins = 0
    cur_losses = 0
    for p in pnls:
        if p > 0:
            cur_wins += 1
            cur_losses = 0
            max_consecutive_wins = max(max_consecutive_wins, cur_wins)
        else:
            cur_losses += 1
            cur_wins = 0
            max_consecutive_losses = max(max_consecutive_losses, cur_losses)

    return {
        "totalTrades": len(trades),
        "closedTrades": len(closed_trades),
        "openTrades": len(open_trades),
        "totalPnL": round(total_pnl, 2),
        "realizedPnL": round(total_pnl, 2),
        "winRate": round(win_rate, 2),
        "avgWin": round(float(avg_win), 2),
        "avgLoss": round(float(avg_loss), 2),
        "profitFactor": round(float(profit_factor), 3) if profit_factor != float("inf") else 999,
        "maxDrawdown": round(max_drawdown, 2),
        "maxDrawdownPct": round(max_drawdown / abs(cumulative[0]) * 100, 2) if len(cumulative) > 0 and cumulative[0] != 0 else 0,
        "sharpeRatio": round(float(sharpe), 3),
        "grossProfit": round(gross_profit, 2),
        "grossLoss": round(gross_loss, 2),
        "bestTrade": {"symbol": best_trade.get("symbol"), "pnl": best_trade.get("pnl")} if best_trade else None,
        "worstTrade": {"symbol": worst_trade.get("symbol"), "pnl": worst_trade.get("pnl")} if worst_trade else None,
        "maxConsecutiveWins": max_consecutive_wins,
        "maxConsecutiveLosses": max_consecutive_losses,
        "expectancy": round((win_rate / 100 * float(avg_win)) - ((1 - win_rate / 100) * float(avg_loss)), 2)
    }


def calculate_position_size(account_size: float, risk_pct: float, entry: float, stop_loss: float) -> Dict:
    """Calculate recommended position size based on risk parameters."""
    risk_amount = account_size * (risk_pct / 100)
    risk_per_share = abs(entry - stop_loss)

    if risk_per_share == 0:
        return {"error": "Entry and stop loss cannot be the same"}

    quantity = int(risk_amount / risk_per_share)
    position_value = quantity * entry
    actual_risk = quantity * risk_per_share

    return {
        "quantity": quantity,
        "positionValue": round(position_value, 2),
        "riskAmount": round(actual_risk, 2),
        "riskPercent": round(actual_risk / account_size * 100, 2),
        "maxLossAmount": round(actual_risk, 2),
    }


def calculate_risk_reward(entry: float, stop_loss: float, target: float) -> Dict:
    """Calculate risk-to-reward ratio."""
    risk = abs(entry - stop_loss)
    reward = abs(target - entry)

    if risk == 0:
        return {"error": "Risk cannot be zero"}

    rr_ratio = reward / risk
    side = "long" if target > entry else "short"

    breakeven_winrate = (1 / (1 + rr_ratio)) * 100

    return {
        "riskAmount": round(risk, 4),
        "rewardAmount": round(reward, 4),
        "rrRatio": round(rr_ratio, 2),
        "side": side,
        "breakevenWinRate": round(breakeven_winrate, 1),
        "interpretation": "Favorable" if rr_ratio >= 2 else "Marginal" if rr_ratio >= 1 else "Unfavorable"
    }
