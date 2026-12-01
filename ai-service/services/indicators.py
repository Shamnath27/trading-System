"""
Technical indicators calculation service.
All indicators computed from raw OHLCV data using pandas + numpy.
"""
import numpy as np
import pandas as pd
from typing import List, Dict, Any, Optional


def _to_df(candles: List[Dict]) -> pd.DataFrame:
    df = pd.DataFrame(candles)
    for col in ["open", "high", "low", "close", "volume"]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
    df = df.dropna(subset=["close"])
    df = df.sort_values("time").reset_index(drop=True)
    return df


def calc_sma(series: pd.Series, period: int) -> Optional[float]:
    if len(series) < period:
        return None
    return round(float(series.tail(period).mean()), 4)


def calc_ema(series: pd.Series, period: int) -> Optional[float]:
    if len(series) < period:
        return None
    ema = series.ewm(span=period, adjust=False).mean()
    return round(float(ema.iloc[-1]), 4)


def calc_rsi(series: pd.Series, period: int = 14) -> Optional[float]:
    if len(series) < period + 1:
        return None
    delta = series.diff()
    gain = delta.where(delta > 0, 0.0)
    loss = -delta.where(delta < 0, 0.0)
    avg_gain = gain.ewm(com=period - 1, min_periods=period).mean()
    avg_loss = loss.ewm(com=period - 1, min_periods=period).mean()
    rs = avg_gain / avg_loss.replace(0, np.nan)
    rsi = 100 - (100 / (1 + rs))
    return round(float(rsi.iloc[-1]), 2)


def calc_macd(series: pd.Series, fast=12, slow=26, signal=9) -> Optional[Dict]:
    if len(series) < slow + signal:
        return None
    ema_fast = series.ewm(span=fast, adjust=False).mean()
    ema_slow = series.ewm(span=slow, adjust=False).mean()
    macd_line = ema_fast - ema_slow
    signal_line = macd_line.ewm(span=signal, adjust=False).mean()
    histogram = macd_line - signal_line
    return {
        "macd": round(float(macd_line.iloc[-1]), 4),
        "signal": round(float(signal_line.iloc[-1]), 4),
        "histogram": round(float(histogram.iloc[-1]), 4),
        "crossover": "bullish" if macd_line.iloc[-1] > signal_line.iloc[-1] else "bearish"
    }


def calc_bollinger(series: pd.Series, period=20, std_dev=2) -> Optional[Dict]:
    if len(series) < period:
        return None
    rolling_mean = series.rolling(window=period).mean()
    rolling_std = series.rolling(window=period).std()
    upper = rolling_mean + (rolling_std * std_dev)
    lower = rolling_mean - (rolling_std * std_dev)
    current = series.iloc[-1]
    bandwidth = float((upper.iloc[-1] - lower.iloc[-1]) / rolling_mean.iloc[-1] * 100)
    pct_b = float((current - lower.iloc[-1]) / (upper.iloc[-1] - lower.iloc[-1])) if (upper.iloc[-1] - lower.iloc[-1]) != 0 else 0.5
    return {
        "upper": round(float(upper.iloc[-1]), 4),
        "middle": round(float(rolling_mean.iloc[-1]), 4),
        "lower": round(float(lower.iloc[-1]), 4),
        "bandwidth": round(bandwidth, 2),
        "percentB": round(pct_b, 4),
        "signal": "overbought" if pct_b > 1 else "oversold" if pct_b < 0 else "neutral"
    }


def calc_atr(df: pd.DataFrame, period=14) -> Optional[float]:
    if len(df) < period + 1:
        return None
    high = df["high"]
    low = df["low"]
    close = df["close"]
    tr1 = high - low
    tr2 = (high - close.shift(1)).abs()
    tr3 = (low - close.shift(1)).abs()
    tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
    atr = tr.ewm(com=period - 1, min_periods=period).mean()
    return round(float(atr.iloc[-1]), 4)


def calc_volume_ratio(df: pd.DataFrame, period=20) -> Optional[float]:
    if "volume" not in df.columns or len(df) < period + 1:
        return None
    avg_volume = df["volume"].tail(period).mean()
    current_volume = df["volume"].iloc[-1]
    if avg_volume == 0:
        return None
    return round(float(current_volume / avg_volume), 2)


def calc_support_resistance(df: pd.DataFrame, lookback=50) -> Dict:
    recent = df.tail(lookback)
    pivot_high = recent["high"].max()
    pivot_low = recent["low"].min()
    close_now = df["close"].iloc[-1]

    # Resistance: highest high in range above current price
    highs_above = recent[recent["high"] > close_now]["high"]
    resistance = float(highs_above.min()) if not highs_above.empty else float(pivot_high)

    # Support: highest low in range below current price
    lows_below = recent[recent["low"] < close_now]["low"]
    support = float(lows_below.max()) if not lows_below.empty else float(pivot_low)

    return {
        "support": round(support, 2),
        "resistance": round(resistance, 2),
        "pivotHigh": round(float(pivot_high), 2),
        "pivotLow": round(float(pivot_low), 2)
    }


def determine_trend(df: pd.DataFrame) -> Dict:
    close = df["close"]
    if len(close) < 50:
        return {"trend": "neutral", "strength": "weak", "description": "Insufficient data"}

    sma20 = calc_sma(close, 20)
    sma50 = calc_sma(close, 50)
    rsi = calc_rsi(close, 14)
    current = float(close.iloc[-1])

    # Trend determination
    bullish_signals = 0
    bearish_signals = 0

    if sma20 and current > sma20:
        bullish_signals += 1
    else:
        bearish_signals += 1

    if sma20 and sma50 and sma20 > sma50:
        bullish_signals += 1
    elif sma20 and sma50:
        bearish_signals += 1

    if rsi and rsi > 50:
        bullish_signals += 1
    elif rsi:
        bearish_signals += 1

    # Price momentum (last 5 candles)
    if len(close) >= 5:
        momentum = float(close.iloc[-1] - close.iloc[-5]) / float(close.iloc[-5]) * 100
        if momentum > 0:
            bullish_signals += 1
        else:
            bearish_signals += 1

    if bullish_signals >= 3:
        trend = "bullish"
    elif bearish_signals >= 3:
        trend = "bearish"
    else:
        trend = "neutral"

    strength_score = max(bullish_signals, bearish_signals)
    strength = "strong" if strength_score >= 4 else "moderate" if strength_score == 3 else "weak"

    return {"trend": trend, "strength": strength, "bullishSignals": bullish_signals, "bearishSignals": bearish_signals}


def calculate_all_indicators(candles: List[Dict]) -> Dict:
    """Main function: compute all indicators from OHLCV list."""
    df = _to_df(candles)
    if df.empty or len(df) < 2:
        return {"error": "Insufficient data", "dataPoints": 0}

    close = df["close"]
    result = {
        "dataPoints": len(df),
        "currentPrice": round(float(close.iloc[-1]), 4),
        "priceChange": round(float(close.iloc[-1] - close.iloc[-2]), 4),
        "priceChangePercent": round(float((close.iloc[-1] - close.iloc[-2]) / close.iloc[-2] * 100), 2),
    }

    # Moving Averages
    result["sma20"] = calc_sma(close, 20)
    result["sma50"] = calc_sma(close, 50)
    result["sma200"] = calc_sma(close, 200)
    result["ema12"] = calc_ema(close, 12)
    result["ema26"] = calc_ema(close, 26)
    result["ema50"] = calc_ema(close, 50)

    # Momentum
    result["rsi14"] = calc_rsi(close, 14)
    result["macd"] = calc_macd(close)

    # Volatility
    result["bollingerBands"] = calc_bollinger(close)
    result["atr14"] = calc_atr(df)

    # Volume
    result["volumeRatio"] = calc_volume_ratio(df)
    if "volume" in df.columns:
        result["currentVolume"] = int(df["volume"].iloc[-1]) if not pd.isna(df["volume"].iloc[-1]) else 0
        result["avgVolume20"] = int(df["volume"].tail(20).mean()) if len(df) >= 20 else None

    # Support / Resistance
    sr = calc_support_resistance(df)
    result["support"] = sr["support"]
    result["resistance"] = sr["resistance"]
    result["pivotHigh"] = sr["pivotHigh"]
    result["pivotLow"] = sr["pivotLow"]

    # Trend
    trend_info = determine_trend(df)
    result["trend"] = trend_info["trend"]
    result["trendStrength"] = trend_info["strength"]
    result["trendSignals"] = {"bullish": trend_info["bullishSignals"], "bearish": trend_info["bearishSignals"]}

    # RSI Interpretation
    rsi = result["rsi14"]
    if rsi is not None:
        if rsi >= 70:
            result["rsiSignal"] = "overbought"
        elif rsi <= 30:
            result["rsiSignal"] = "oversold"
        elif rsi >= 55:
            result["rsiSignal"] = "bullish_momentum"
        elif rsi <= 45:
            result["rsiSignal"] = "bearish_momentum"
        else:
            result["rsiSignal"] = "neutral"

    return result
