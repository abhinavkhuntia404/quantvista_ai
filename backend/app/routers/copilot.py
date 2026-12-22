"""
AI Copilot Router (v4.0+) — Multi-provider status & grounded research chat.
"""
from typing import Optional, List, Dict
from fastapi import APIRouter
from pydantic import BaseModel
from app.services.copilot_service import check_ai_status, generate_copilot_reply
from app.services.stock_service import get_stock_data
from app.services.quant_engine import QuantEngine
from app.services.quant_lab import drawdown_recovery_analytics

router = APIRouter()


class CopilotChatRequest(BaseModel):
    prompt: str
    ticker: Optional[str] = None
    days: int = 30
    history: Optional[List[Dict[str, str]]] = None


@router.get("/status")
async def copilot_status():
    return await check_ai_status()


@router.post("/chat")
async def copilot_chat(req: CopilotChatRequest):
    quant_context = None
    drawdown_context = None
    clean_ticker = req.ticker.strip().upper() if req.ticker else None

    if clean_ticker:
        try:
            df = get_stock_data(clean_ticker, period="2y")
            engine = QuantEngine(df["Close"], ticker=clean_ticker)
            quant_context = engine.run_all_models(days=req.days)
            drawdown_context = drawdown_recovery_analytics(df["Close"], ticker=clean_ticker, top_n=3)
        except Exception:
            quant_context = None
            drawdown_context = None

    return await generate_copilot_reply(
        prompt=req.prompt,
        context_ticker=clean_ticker,
        quant_context=quant_context,
        drawdown_context=drawdown_context,
        history=req.history,
    )
