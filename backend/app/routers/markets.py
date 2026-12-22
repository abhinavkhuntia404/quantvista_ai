"""
Markets, Commodities, Bonds & Macro Router (v5.2)
Provides unified multi-asset reference universes AND live Past / Present / Future snapshots
via Yahoo Finance batch fetch (zero fabricated prices; honest delayed/EOD provenance).
"""
import math
from datetime import datetime, timezone
from typing import Dict, Any, List
import numpy as np
import yfinance as yf
from fastapi import APIRouter, Query

router = APIRouter()

GLOBAL_INDICES = [
    {"symbol": "^NSEI", "name": "NIFTY 50", "region": "India", "exchange": "NSE", "currency": "INR"},
    {"symbol": "^BSESN", "name": "SENSEX", "region": "India", "exchange": "BSE", "currency": "INR"},
    {"symbol": "^GSPC", "name": "S&P 500", "region": "United States", "exchange": "NYSE/NASDAQ", "currency": "USD"},
    {"symbol": "^NDX", "name": "NASDAQ 100", "region": "United States", "exchange": "NASDAQ", "currency": "USD"},
    {"symbol": "^FTSE", "name": "FTSE 100", "region": "Europe", "exchange": "LSE", "currency": "GBP"},
    {"symbol": "^STOXX50E", "name": "EURO STOXX 50", "region": "Europe", "exchange": "Euronext", "currency": "EUR"},
    {"symbol": "^N225", "name": "NIKKEI 225", "region": "Asia-Pacific", "exchange": "TSE", "currency": "JPY"},
    {"symbol": "^HSI", "name": "Hang Seng", "region": "Asia-Pacific", "exchange": "HKEX", "currency": "HKD"},
]

EXCHANGE_DIRECTORY = [
    {"code": "NSE", "country": "India", "currency": "INR", "session_utc": "03:45–10:00"},
    {"code": "BSE", "country": "India", "currency": "INR", "session_utc": "03:45–10:00"},
    {"code": "MCX", "country": "India", "currency": "INR", "session_utc": "03:30–18:00"},
    {"code": "NCDEX", "country": "India", "currency": "INR", "session_utc": "04:30–11:30"},
    {"code": "NYSE", "country": "United States", "currency": "USD", "session_utc": "14:30–21:00"},
    {"code": "NASDAQ", "country": "United States", "currency": "USD", "session_utc": "14:30–21:00"},
    {"code": "LSE", "country": "United Kingdom", "currency": "GBP", "session_utc": "08:00–16:30"},
    {"code": "XETRA", "country": "Germany", "currency": "EUR", "session_utc": "08:00–16:30"},
    {"code": "TSE", "country": "Japan", "currency": "JPY", "session_utc": "00:00–06:00"},
    {"code": "HKEX", "country": "Hong Kong", "currency": "HKD", "session_utc": "01:30–08:00"},
    {"code": "ASX", "country": "Australia", "currency": "AUD", "session_utc": "23:00–05:00"},
    {"code": "SGX", "country": "Singapore", "currency": "SGD", "session_utc": "01:00–09:00"},
    {"code": "Tadawul", "country": "Saudi Arabia", "currency": "SAR", "session_utc": "07:00–12:00"},
]

COMMODITIES_UNIVERSE = [
    {"symbol": "GC=F", "name": "Gold Futures", "category": "Precious Metals", "unit": "USD/oz", "exchange": "COMEX/MCX"},
    {"symbol": "SI=F", "name": "Silver Futures", "category": "Precious Metals", "unit": "USD/oz", "exchange": "COMEX/MCX"},
    {"symbol": "PL=F", "name": "Platinum", "category": "Precious Metals", "unit": "USD/oz", "exchange": "NYMEX"},
    {"symbol": "BZ=F", "name": "Brent Crude", "category": "Energy", "unit": "USD/bbl", "exchange": "ICE"},
    {"symbol": "CL=F", "name": "WTI Crude", "category": "Energy", "unit": "USD/bbl", "exchange": "NYMEX/MCX"},
    {"symbol": "NG=F", "name": "Natural Gas", "category": "Energy", "unit": "USD/MMBtu", "exchange": "NYMEX/MCX"},
    {"symbol": "HG=F", "name": "Copper", "category": "Industrial Metals", "unit": "USD/lb", "exchange": "COMEX/MCX"},
    {"symbol": "ALI=F", "name": "Aluminium", "category": "Industrial Metals", "unit": "USD/mt", "exchange": "LME/MCX"},
    {"symbol": "ZW=F", "name": "Wheat", "category": "Agriculture", "unit": "USc/bu", "exchange": "CBOT/NCDEX"},
    {"symbol": "ZC=F", "name": "Corn", "category": "Agriculture", "unit": "USc/bu", "exchange": "CBOT"},
    {"symbol": "ZS=F", "name": "Soybeans", "category": "Agriculture", "unit": "USc/bu", "exchange": "CBOT/NCDEX"},
    {"symbol": "KC=F", "name": "Coffee", "category": "Agriculture", "unit": "USc/lb", "exchange": "ICE"},
]

MACRO_BENCHMARKS = [
    {"id": "us_3m", "name": "US 3M T-Bill Yield", "category": "Bonds", "region": "US", "source": "Yahoo Finance", "ticker_ref": "^IRX", "unit": "%"},
    {"id": "us_5y", "name": "US 5Y Treasury Yield", "category": "Bonds", "region": "US", "source": "Yahoo Finance", "ticker_ref": "^FVX", "unit": "%"},
    {"id": "us_10y", "name": "US 10Y Treasury Yield", "category": "Bonds", "region": "US", "source": "Yahoo Finance", "ticker_ref": "^TNX", "unit": "%"},
    {"id": "us_30y", "name": "US 30Y Treasury Yield", "category": "Bonds", "region": "US", "source": "Yahoo Finance", "ticker_ref": "^TYX", "unit": "%"},
    {"id": "tlt", "name": "20+ Year Treasury Bond ETF", "category": "Bonds", "region": "US", "source": "Yahoo Finance", "ticker_ref": "TLT", "unit": "USD"},
    {"id": "dxy", "name": "US Dollar Index (DXY)", "category": "FX", "region": "Global", "source": "Yahoo Finance", "ticker_ref": "DX-Y.NYB", "unit": "IDX"},
    {"id": "usdinr", "name": "USD / INR FX Spot", "category": "FX", "region": "India / US", "source": "Yahoo Finance", "ticker_ref": "INR=X", "unit": "INR"},
    {"id": "eurusd", "name": "EUR / USD FX Spot", "category": "FX", "region": "Europe / US", "source": "Yahoo Finance", "ticker_ref": "EURUSD=X", "unit": "USD"},
    {"id": "btc", "name": "Bitcoin (BTC-USD)", "category": "Crypto", "region": "Global", "source": "Yahoo Finance", "ticker_ref": "BTC-USD", "unit": "USD"},
    {"id": "eth", "name": "Ethereum (ETH-USD)", "category": "Crypto", "region": "Global", "source": "Yahoo Finance", "ticker_ref": "ETH-USD", "unit": "USD"},
]


def _compute_past_present_future(closes) -> Dict[str, Any]:
    s = closes.dropna()
    if len(s) < 5:
        return {}
    last = float(s.iloc[-1])
    prev = float(s.iloc[-2]) if len(s) >= 2 else last
    first = float(s.iloc[0])
    chg_1d = ((last - prev) / prev * 100.0) if prev else 0.0
    chg_1y = ((last - first) / first * 100.0) if first else 0.0

    # 30-day forward GBM analytical 5th / Median / 95th range from empirical 1Y log returns
    rets = np.log(s / s.shift(1)).dropna()
    mu = float(rets.mean()) if len(rets) else 0.0
    sigma = float(rets.std()) if len(rets) else 0.0
    drift = (mu - 0.5 * sigma ** 2) * 30.0
    vol_30 = sigma * math.sqrt(30.0)
    f_med = last * math.exp(drift)
    f_p5 = last * math.exp(drift - 1.64485 * vol_30)
    f_p95 = last * math.exp(drift + 1.64485 * vol_30)

    return {
        "present": round(last, 4 if last < 5 else 2),
        "change_1d_pct": round(chg_1d, 2),
        "past_1y_pct": round(chg_1y, 2),
        "high_1y": round(float(s.max()), 4 if last < 5 else 2),
        "low_1y": round(float(s.min()), 4 if last < 5 else 2),
        "future_30d_p5": round(f_p5, 4 if last < 5 else 2),
        "future_30d_median": round(f_med, 4 if last < 5 else 2),
        "future_30d_p95": round(f_p95, 4 if last < 5 else 2),
    }


@router.get("/live-quotes")
async def live_quotes(group: str = Query("commodities", pattern="^(commodities|macro|indices)$")):
    """Live Past / Present / Future 30D range snapshot via Yahoo Finance batch download."""
    if group == "commodities":
        universe = [{"symbol": x["symbol"], "name": x["name"], "category": x["category"], "unit": x["unit"]} for x in COMMODITIES_UNIVERSE]
    elif group == "macro":
        universe = [{"symbol": x["ticker_ref"], "name": x["name"], "category": x["category"], "unit": x["unit"]} for x in MACRO_BENCHMARKS]
    else:
        universe = [{"symbol": x["symbol"], "name": x["name"], "category": x["region"], "unit": x["currency"]} for x in GLOBAL_INDICES]

    symbols = [u["symbol"] for u in universe]
    quotes: List[Dict[str, Any]] = []

    try:
        data = yf.download(tickers=symbols, period="1y", interval="1d", group_by="ticker", progress=False, threads=True)
    except Exception:
        data = None

    for item in universe:
        sym = item["symbol"]
        metrics: Dict[str, Any] = {}
        try:
            if data is not None and not data.empty:
                if len(symbols) == 1:
                    col = data["Close"]
                elif sym in data.columns.get_level_values(0):
                    col = data[sym]["Close"]
                else:
                    col = None
                if col is not None:
                    metrics = _compute_past_present_future(col)
        except Exception:
            metrics = {}
        quotes.append({**item, **metrics})

    return {
        "group": group,
        "as_of_utc": datetime.now(timezone.utc).isoformat(),
        "source": "Yahoo Finance",
        "data_mode": "delayed_or_eod",
        "quotes": quotes,
    }


@router.get("/overview")
async def markets_overview():
    return {
        "as_of_utc": datetime.now(timezone.utc).isoformat(),
        "data_mode": "reference_universe",
        "note": "Use /api/markets/live-quotes?group=indices for live Past / Present / Future snapshots.",
        "indices": GLOBAL_INDICES,
        "exchanges": EXCHANGE_DIRECTORY,
    }


@router.get("/commodities")
async def markets_commodities():
    return {
        "as_of_utc": datetime.now(timezone.utc).isoformat(),
        "data_mode": "reference_universe",
        "commodities": COMMODITIES_UNIVERSE,
    }


@router.get("/macro")
async def markets_macro():
    return {
        "as_of_utc": datetime.now(timezone.utc).isoformat(),
        "data_mode": "reference_universe",
        "benchmarks": MACRO_BENCHMARKS,
    }
