"""Technical analysis router."""
from fastapi import APIRouter, HTTPException
from models.schemas import TechnicalRequest
from services.indicators import calculate_all_indicators

router = APIRouter()


@router.post("/technical")
async def technical_analysis(req: TechnicalRequest):
    """Calculate all technical indicators for provided OHLCV data."""
    try:
        candles_dicts = [c.model_dump() for c in req.candles]
        if len(candles_dicts) < 2:
            raise HTTPException(status_code=400, detail="At least 2 candles required")

        result = calculate_all_indicators(candles_dicts)

        return {
            "success": True,
            "symbol": req.symbol,
            "interval": req.interval,
            "indicators": result
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Indicator calculation failed: {str(e)}")
