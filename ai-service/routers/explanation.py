"""Market explanation router."""
from fastapi import APIRouter
from models.schemas import MarketExplanationRequest
from services.llm_service import call_llm, build_market_explanation_prompt, DISCLAIMER

router = APIRouter()


@router.post("/market-explanation")
async def market_explanation(req: MarketExplanationRequest):
    """Generate evidence-based AI explanation for market data."""
    try:
        data = req.model_dump()
        prompt = build_market_explanation_prompt(data)
        reply = call_llm(prompt, max_tokens=1200)

        if not reply.endswith(DISCLAIMER):
            reply += DISCLAIMER

        return {
            "success": True,
            "symbol": req.symbol,
            "timeframe": req.timeframe,
            "explanation": reply,
            "dataUsed": {
                "hasIndicators": bool(req.indicators),
                "hasNews": bool(req.news),
                "hasPriceData": bool(req.priceData),
                "newsCount": len(req.news) if req.news else 0
            }
        }
    except Exception as e:
        return {
            "success": False,
            "explanation": f"Analysis temporarily unavailable: {str(e)[:100]}",
            "symbol": req.symbol
        }
