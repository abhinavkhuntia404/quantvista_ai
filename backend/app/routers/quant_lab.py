"""
Quant Lab Router (v3.5) — Black-Scholes Greeks, SMA Backtesting, and Stress Tests.
"""
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from app.services.stock_service import get_stock_data
from app.services.quant_lab import (
    black_scholes_greeks,
    sma_crossover_backtest,
    stress_test_scenarios,
    drawdown_recovery_analytics,
)

router = APIRouter()


class BlackScholesRequest(BaseModel):
    spot: float = Field(..., gt=0)
    strike: float = Field(..., gt=0)
    time_years: float = Field(..., gt=0)
    rate: float = Field(0.05, ge=0, le=0.5)
    volatility: float = Field(..., gt=0, le=5.0)
    option_type: str = "call"


class BacktestRequest(BaseModel):
    ticker: str
    period: str = "2y"
    short_window: int = Field(20, ge=2, le=200)
    long_window: int = Field(50, ge=5, le=400)
    initial_capital: float = Field(10000.0, gt=0)


@router.post("/options/bs")
async def price_option_bs(req: BlackScholesRequest):
    try:
        return black_scholes_greeks(
            spot=req.spot,
            strike=req.strike,
            time_years=req.time_years,
            rate=req.rate,
            volatility=req.volatility,
            option_type=req.option_type,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/backtest")
async def run_backtest(req: BacktestRequest):
    try:
        df = get_stock_data(req.ticker.upper(), period=req.period)
        result = sma_crossover_backtest(
            df=df,
            short_window=req.short_window,
            long_window=req.long_window,
            initial_capital=req.initial_capital,
        )
        return {"ticker": req.ticker.upper(), "period": req.period, **result}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/stress/{ticker}")
async def stress_test(ticker: str, period: str = Query("2y")):
    try:
        df = get_stock_data(ticker.upper(), period=period)
        return stress_test_scenarios(df["Close"], ticker=ticker.upper())
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/drawdowns/{ticker}")
async def drawdown_analytics(ticker: str, period: str = Query("2y"), top_n: int = Query(5, ge=1, le=20)):
    try:
        df = get_stock_data(ticker.upper(), period=period)
        return drawdown_recovery_analytics(df["Close"], ticker=ticker.upper(), top_n=top_n)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
