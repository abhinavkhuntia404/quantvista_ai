"""
Adaptive Regime & Cross-Asset Ratio Router (DRAFT — local only until IP review)
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.middleware.security import validate_ticker
from app.services.stock_service import get_stock_data
from app.services.adaptive_regime import detect_adaptive_regime

router = APIRouter()


class RegimeRequest(BaseModel):
    ticker_a: str
    ticker_b: str
    period: str = "2y"


@router.post("/analyze")
async def analyze_regime(req: RegimeRequest):
    a = validate_ticker(req.ticker_a)
    b = validate_ticker(req.ticker_b)
    try:
        df_a = get_stock_data(a, period=req.period)
        df_b = get_stock_data(b, period=req.period)
        return detect_adaptive_regime(df_a["Close"], df_b["Close"], a, b)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
