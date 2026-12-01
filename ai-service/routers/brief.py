"""Daily market brief router."""
from fastapi import APIRouter
from models.schemas import DailyBriefRequest
from services.llm_service import call_llm, build_daily_brief_prompt, DISCLAIMER

router = APIRouter()


@router.post("/daily-brief")
async def daily_brief(req: DailyBriefRequest):
    """Generate daily market brief."""
    try:
        data = req.model_dump()
        prompt = build_daily_brief_prompt(data)
        reply = call_llm(prompt, max_tokens=600)
        if not reply.endswith(DISCLAIMER):
            reply += DISCLAIMER
        return {"success": True, "brief": reply}
    except Exception as e:
        return {
            "success": False,
            "brief": "Daily brief temporarily unavailable. Please check AI service configuration."
        }
