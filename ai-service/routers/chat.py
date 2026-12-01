"""AI Chat router."""
import uuid
from fastapi import APIRouter
from models.schemas import ChatRequest
from services.llm_service import call_llm, build_chat_prompt, DISCLAIMER

router = APIRouter()


@router.post("/chat")
async def ai_chat(req: ChatRequest):
    """AI assistant chat endpoint."""
    try:
        session_id = req.sessionId or str(uuid.uuid4())
        history_dicts = [m.model_dump() for m in req.history] if req.history else []
        prompt = build_chat_prompt(req.message, history_dicts, req.context or {})
        reply = call_llm(prompt, max_tokens=1000)

        return {
            "success": True,
            "reply": reply,
            "sessionId": session_id,
            "sources": [],
            "disclaimer": "Educational purposes only. Not financial advice."
        }
    except Exception as e:
        return {
            "success": False,
            "reply": f"I encountered an error: {str(e)[:100]}. Please try again.",
            "sessionId": req.sessionId or str(uuid.uuid4()),
            "sources": []
        }
