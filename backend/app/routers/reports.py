"""
Reports Router — generate and download PDF/CSV reports
"""
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse, JSONResponse
import json
from app.services.stock_service import get_stock_data
from app.services.quant_engine import QuantEngine
from app.services.report_service import generate_pdf_report, generate_csv_report
from app.middleware.security import validate_ticker
import os

REPORTS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "reports")
router = APIRouter()


@router.get("/pdf/{ticker}")
async def get_pdf_report(ticker: str, days: int = 30, period: str = "2y"):
    """Generate and download a PDF report."""
    safe_ticker = validate_ticker(ticker)
    try:
        df = get_stock_data(safe_ticker, period=period)
        engine = QuantEngine(df["Close"], ticker=safe_ticker)
        analysis = engine.run_all_models(days=days)
        filename = generate_pdf_report(safe_ticker, analysis)
        filepath = os.path.join(REPORTS_DIR, filename)
        return FileResponse(
            filepath,
            media_type="application/pdf",
            filename=filename,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/csv/{ticker}")
async def get_csv_report(ticker: str, days: int = 30, period: str = "2y"):
    """Generate and download a CSV report."""
    safe_ticker = validate_ticker(ticker)
    try:
        df = get_stock_data(safe_ticker, period=period)
        engine = QuantEngine(df["Close"], ticker=safe_ticker)
        analysis = engine.run_all_models(days=days)
        filename = generate_csv_report(safe_ticker, analysis)
        filepath = os.path.join(REPORTS_DIR, filename)
        return FileResponse(
            filepath,
            media_type="text/csv",
            filename=filename,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/notebook/{ticker}")
async def get_reproducible_notebook(ticker: str, days: int = 30, period: str = "2y", seed: int = 42):
    """
    Generate a free, one-click reproducible Jupyter Notebook (.ipynb) containing the exact
    ticker, period, random seed, and Python formulas used in QuantVista AI.
    """
    sym = validate_ticker(ticker)
    nb = {
        "nbformat": 4,
        "nbformat_minor": 5,
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python", "version": "3.11"},
        },
        "cells": [
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    f"# QuantVista AI — Reproducible Research Notebook: {sym}\n",
                    f"Generated automatically by QuantVista AI v5.0 (Apache-2.0, zero paywalls).\n\n",
                    f"- **Ticker:** `{sym}`\n",
                    f"- **Period:** `{period}`\n",
                    f"- **Forecast Horizon:** `{days}` trading days\n",
                    f"- **Random Seed:** `{seed}`\n",
                    f"- **Data Note:** Yahoo Finance (`yfinance`) delayed/EOD research data.\n",
                ],
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "import numpy as np\n",
                    "import yfinance as yf\n\n",
                    f"TICKER = '{sym}'\n",
                    f"PERIOD = '{period}'\n",
                    f"HORIZON_DAYS = {days}\n",
                    "SIMULATIONS = 10000\n",
                    f"SEED = {seed}\n\n",
                    "np.random.seed(SEED)\n",
                    "df = yf.Ticker(TICKER).history(period=PERIOD)\n",
                    "closes = df['Close'].dropna()\n",
                    "returns = np.log(closes / closes.shift(1)).dropna()\n",
                    "print(f'Loaded {len(closes)} rows for {TICKER}. Last close: {closes.iloc[-1]:.2f}')\n",
                ],
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "# Glass-box GBM Monte Carlo simulation\n",
                    "mu = returns.mean()\n",
                    "sigma = returns.std()\n",
                    "drift = mu - 0.5 * sigma**2\n",
                    "shocks = np.random.normal(0, 1, (HORIZON_DAYS, SIMULATIONS))\n",
                    "paths = closes.iloc[-1] * np.exp(np.cumsum(drift + sigma * shocks, axis=0))\n",
                    "terminal = paths[-1]\n\n",
                    "print('Median Terminal Price:', round(float(np.median(terminal)), 2))\n",
                    "print('5th Percentile (Bear):', round(float(np.percentile(terminal, 5)), 2))\n",
                    "print('95th Percentile (Bull):', round(float(np.percentile(terminal, 95)), 2))\n",
                    "print('Prob. Increase (%):', round(float((terminal > closes.iloc[-1]).mean() * 100), 2))\n",
                ],
            },
        ],
    }
    return JSONResponse(
        content=nb,
        headers={"Content-Disposition": f'attachment; filename="QuantVista_{sym}_Reproducible.ipynb"'},
    )
