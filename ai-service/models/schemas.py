from pydantic import BaseModel
from typing import Optional, List, Dict, Any


class OHLCVPoint(BaseModel):
    time: str
    open: float
    high: float
    low: float
    close: float
    volume: Optional[float] = 0


class TechnicalRequest(BaseModel):
    symbol: str
    interval: str = "1day"
    candles: List[OHLCVPoint]
    indicators: Optional[List[str]] = ["sma", "ema", "rsi", "macd", "bollinger", "atr", "volume"]


class MarketExplanationRequest(BaseModel):
    symbol: str
    companyName: Optional[str] = ""
    timeframe: str = "1D"
    priceData: Dict[str, Any] = {}
    indicators: Dict[str, Any] = {}
    news: Optional[List[Dict[str, Any]]] = []
    dataTimestamp: Optional[str] = ""


class ChatMessage(BaseModel):
    role: str  # user | assistant
    content: str


class ChatRequest(BaseModel):
    message: str
    sessionId: Optional[str] = None
    history: Optional[List[ChatMessage]] = []
    context: Optional[Dict[str, Any]] = {}


class DailyBriefRequest(BaseModel):
    marketOverview: Dict[str, Any] = {}
    topGainers: Optional[List[Dict]] = []
    topLosers: Optional[List[Dict]] = []
    newsHeadlines: Optional[List[Dict]] = []


class PerformanceRequest(BaseModel):
    trades: List[Dict[str, Any]]
    holdings: Optional[List[Dict[str, Any]]] = []
    cashBalance: Optional[float] = 0
    currency: Optional[str] = "INR"


class SentimentRequest(BaseModel):
    articles: List[Dict[str, Any]]
    symbol: Optional[str] = None


class IndicatorResult(BaseModel):
    sma20: Optional[float] = None
    sma50: Optional[float] = None
    sma200: Optional[float] = None
    ema12: Optional[float] = None
    ema26: Optional[float] = None
    ema50: Optional[float] = None
    rsi14: Optional[float] = None
    macd: Optional[Dict[str, float]] = None
    bollingerBands: Optional[Dict[str, float]] = None
    atr14: Optional[float] = None
    volumeRatio: Optional[float] = None
    support: Optional[float] = None
    resistance: Optional[float] = None
    trend: Optional[str] = None  # bullish | bearish | neutral
    trendStrength: Optional[str] = None  # strong | moderate | weak
