"""News sentiment analysis service."""
import re
from typing import List, Dict


POSITIVE_WORDS = {
    "surge", "rally", "gain", "jump", "soar", "rise", "high", "record", "bull", "growth",
    "profit", "beat", "exceed", "strong", "upgrade", "buy", "outperform", "positive",
    "milestone", "expansion", "recovery", "breakthrough", "robust", "optimistic", "upbeat",
    "climbs", "advances", "boosts", "thrives", "wins", "awarded", "approved", "partnership"
}

NEGATIVE_WORDS = {
    "fall", "drop", "decline", "crash", "plunge", "slump", "loss", "weak", "bear", "sell",
    "downgrade", "underperform", "negative", "concern", "risk", "debt", "deficit", "fraud",
    "investigation", "penalty", "fine", "recall", "layoff", "cut", "disappoints", "misses",
    "tumbles", "slides", "sinks", "struggles", "warns", "caution", "volatile", "uncertainty"
}


def analyze_sentiment(text: str) -> Dict:
    """Simple lexicon-based sentiment analysis for financial text."""
    text_lower = text.lower()
    words = re.findall(r'\b[a-z]+\b', text_lower)

    pos_count = sum(1 for w in words if w in POSITIVE_WORDS)
    neg_count = sum(1 for w in words if w in NEGATIVE_WORDS)
    total = pos_count + neg_count

    if total == 0:
        score = 0.0
        label = "neutral"
    else:
        score = (pos_count - neg_count) / total
        if score > 0.15:
            label = "positive"
        elif score < -0.15:
            label = "negative"
        else:
            label = "neutral"

    return {
        "sentiment": label,
        "score": round(score, 3),
        "positiveWords": pos_count,
        "negativeWords": neg_count,
        "confidence": round(min(abs(score) * 2, 1.0), 2)
    }


def analyze_articles(articles: List[Dict], symbol: str = None) -> List[Dict]:
    """Analyze sentiment for a list of news articles."""
    results = []
    for article in articles:
        title = article.get("title", "")
        description = article.get("description", "")
        combined_text = f"{title} {description}"

        sentiment_result = analyze_sentiment(combined_text)

        # Check if article mentions the symbol
        relevant = True
        if symbol:
            relevant = symbol.lower() in combined_text.lower()

        results.append({
            **article,
            "sentiment": sentiment_result["sentiment"],
            "sentimentScore": sentiment_result["score"],
            "sentimentConfidence": sentiment_result["confidence"],
            "relevantToSymbol": relevant
        })

    return results


def get_overall_sentiment(articles: List[Dict]) -> Dict:
    """Aggregate sentiment across articles."""
    if not articles:
        return {"overall": "neutral", "score": 0, "breakdown": {}}

    sentiments = [a.get("sentiment", "neutral") for a in articles]
    scores = [a.get("sentimentScore", 0) for a in articles]

    pos = sentiments.count("positive")
    neg = sentiments.count("negative")
    neu = sentiments.count("neutral")
    avg_score = sum(scores) / len(scores) if scores else 0

    if pos > neg and pos > neu:
        overall = "positive"
    elif neg > pos and neg > neu:
        overall = "negative"
    else:
        overall = "neutral"

    return {
        "overall": overall,
        "score": round(avg_score, 3),
        "breakdown": {"positive": pos, "negative": neg, "neutral": neu},
        "articleCount": len(articles)
    }
