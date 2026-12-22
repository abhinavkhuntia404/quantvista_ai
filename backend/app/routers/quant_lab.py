"""
Quant Lab Router (v3.5) — Black-Scholes Greeks, SMA Backtesting, and Stress Tests.
"""
from typing import List
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
import math
import numpy as np
import pandas as pd
from app.services.stock_service import get_stock_data
from app.middleware.security import validate_ticker
from app.services.quant_lab import (
    black_scholes_greeks,
    sma_crossover_backtest,
    stress_test_scenarios,
    drawdown_recovery_analytics,
    multi_model_simulation,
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
        df = get_stock_data(validate_ticker(ticker), period=period)
        return drawdown_recovery_analytics(df["Close"], ticker=validate_ticker(ticker), top_n=top_n)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


class PeerCompareRequest(BaseModel):
    tickers: List[str] = Field(..., min_length=2, max_length=6)
    period: str = "1y"


@router.post("/peer-compare")
async def peer_compare(req: PeerCompareRequest):
    """Side-by-side peer comparison + pairwise correlation matrix (free Portfolio Visualizer / Koyfin alternative)."""
    clean_tickers = [validate_ticker(t) for t in req.tickers]
    series_map = {}
    stats = []

    for sym in clean_tickers:
        try:
            df = get_stock_data(sym, period=req.period)
            closes = df["Close"].dropna()
            if len(closes) < 20:
                continue
            rets = closes.pct_change().dropna()
            total_ret = float(closes.iloc[-1] / closes.iloc[0] - 1.0)
            ann_ret = float(rets.mean() * 252)
            ann_vol = float(rets.std() * math.sqrt(252))
            sharpe = ann_ret / ann_vol if ann_vol > 0 else 0.0
            dd = drawdown_recovery_analytics(closes, ticker=sym, top_n=1)
            stats.append({
                "ticker": sym,
                "last_price": round(float(closes.iloc[-1]), 2),
                "total_return_pct": round(total_ret * 100, 2),
                "annualized_vol_pct": round(ann_vol * 100, 2),
                "sharpe_ratio": round(sharpe, 3),
                "max_drawdown_pct": dd["max_drawdown_pct"],
                "ulcer_index": dd["ulcer_index"],
                "calmar_ratio": dd["calmar_ratio"],
            })
            series_map[sym] = rets
        except Exception:
            continue

    if len(stats) < 2:
        raise HTTPException(status_code=400, detail="Need at least 2 valid tickers with sufficient history.")

    aligned = pd.DataFrame(series_map).dropna()
    corr = aligned.corr().round(3)
    labels = list(corr.columns)
    values = [[float(corr.loc[r, c]) for c in labels] for r in labels]

    return {
        "period": req.period,
        "tickers": labels,
        "stats": stats,
        "correlation_matrix": {"labels": labels, "values": values},
    }


class MultiSimRequest(BaseModel):
    ticker: str
    days: int = Field(30, ge=5, le=180)
    simulations: int = Field(5000, ge=500, le=20000)
    period: str = "2y"
    seed: int = 42


@router.post("/simulate")
async def run_multi_model_simulation(req: MultiSimRequest):
    sym = validate_ticker(req.ticker)
    try:
        df = get_stock_data(sym, period=req.period)
        return multi_model_simulation(df["Close"], ticker=sym, days=req.days, simulations=req.simulations, seed=req.seed)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
