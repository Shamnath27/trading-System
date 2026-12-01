"""Sentiment analysis router."""
from fastapi import APIRouter
from models.schemas import SentimentRequest
from services.sentiment import analyze_articles, get_overall_sentiment

router = APIRouter()


@router.post("/sentiment")
async def news_sentiment(req: SentimentRequest):
    """Analyze sentiment for a list of news articles."""
    try:
        analyzed = analyze_articles(req.articles, req.symbol)
        overall = get_overall_sentiment(analyzed)
        return {
            "success": True,
            "symbol": req.symbol,
            "overall": overall,
            "articles": analyzed
        }
    except Exception as e:
        return {"success": False, "error": str(e)[:200]}
