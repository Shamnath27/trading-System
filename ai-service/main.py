import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import analysis, chat, explanation, performance, sentiment, brief
import uvicorn
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="ATMS AI Service",
    description="Quantitative analysis and AI explanation engine for ATMS - AI Trade Management System",
    version="1.0.0"
)

# Allow the Express server + Vercel client to call this service
ALLOWED_ORIGINS = [
    "http://localhost:5000",
    "http://localhost:5173",
    "http://localhost:3000",
    # Add Render server URL and Vercel URL after deployment:
    # "https://atms-server.onrender.com",
    # "https://atms-client.vercel.app",
]

# Also allow any Render/Vercel origin via wildcard-style check
extra = os.getenv("ALLOWED_ORIGINS", "")
if extra:
    ALLOWED_ORIGINS += [o.strip() for o in extra.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analysis.router, prefix="/analysis", tags=["Technical Analysis"])
app.include_router(chat.router, prefix="/ai", tags=["AI Chat"])
app.include_router(explanation.router, prefix="/ai", tags=["Market Explanation"])
app.include_router(performance.router, prefix="/performance", tags=["Performance"])
app.include_router(sentiment.router, prefix="/news", tags=["Sentiment"])
app.include_router(brief.router, prefix="/ai", tags=["Daily Brief"])

@app.get("/health")
async def health():
    return {"status": "ok", "service": "ATMS AI Service", "version": "1.0.0"}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
