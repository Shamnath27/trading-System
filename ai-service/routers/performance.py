"""Performance metrics router."""
from fastapi import APIRouter
from models.schemas import PerformanceRequest
from services.performance import calculate_portfolio_performance, calculate_position_size, calculate_risk_reward
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class PositionSizeRequest(BaseModel):
    accountSize: float
    riskPercent: float
    entryPrice: float
    stopLoss: float


class RiskRewardRequest(BaseModel):
    entry: float
    stopLoss: float
    target: float


@router.post("/metrics")
async def portfolio_metrics(req: PerformanceRequest):
    """Calculate comprehensive portfolio performance metrics."""
    try:
        result = calculate_portfolio_performance(
            trades=req.trades,
            holdings=req.holdings or [],
            cash=req.cashBalance or 0
        )
        return {"success": True, "metrics": result}
    except Exception as e:
        return {"success": False, "error": str(e)[:200]}


@router.post("/position-size")
async def position_size(req: PositionSizeRequest):
    try:
        result = calculate_position_size(req.accountSize, req.riskPercent, req.entryPrice, req.stopLoss)
        return {"success": True, **result}
    except Exception as e:
        return {"success": False, "error": str(e)}


@router.post("/risk-reward")
async def risk_reward(req: RiskRewardRequest):
    try:
        result = calculate_risk_reward(req.entry, req.stopLoss, req.target)
        return {"success": True, **result}
    except Exception as e:
        return {"success": False, "error": str(e)}
