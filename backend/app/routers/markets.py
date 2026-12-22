"""
Markets, Commodities & Macro Router (v3.0)
Provides unified multi-asset reference universes across India (NSE/BSE/MCX/NCDEX),
Global Equities, Commodities, FX, Sovereign Yields, and Crypto with honest data provenance.
"""
from datetime import datetime, timezone
from fastapi import APIRouter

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
    {"id": "us_10y", "name": "US 10Y Treasury Yield", "region": "US", "source": "FRED (Planned)", "ticker_ref": "^TNX"},
    {"id": "in_10y", "name": "India 10Y G-Sec Yield", "region": "India", "source": "RBI (Planned)", "ticker_ref": "IN10Y"},
    {"id": "usdinr", "name": "USD / INR FX Spot", "region": "India / US", "source": "Yahoo Finance", "ticker_ref": "INR=X"},
    {"id": "eurusd", "name": "EUR / USD FX Spot", "region": "Europe / US", "source": "Yahoo Finance", "ticker_ref": "EURUSD=X"},
    {"id": "rbi_repo", "name": "RBI Repo Rate", "region": "India", "source": "RBI (Planned)", "ticker_ref": "RBI_REPO"},
    {"id": "fed_funds", "name": "US Fed Funds Target", "region": "US", "source": "FRED (Planned)", "ticker_ref": "FEDFUNDS"},
    {"id": "btc", "name": "Bitcoin (BTC-USD)", "region": "Global", "source": "Yahoo / CoinGecko (Planned)", "ticker_ref": "BTC-USD"},
    {"id": "eth", "name": "Ethereum (ETH-USD)", "region": "Global", "source": "Yahoo / CoinGecko (Planned)", "ticker_ref": "ETH-USD"},
]


@router.get("/overview")
async def markets_overview():
    return {
        "as_of_utc": datetime.now(timezone.utc).isoformat(),
        "data_mode": "reference_universe",
        "note": "Use /api/stocks/search/{symbol} to fetch live delayed/EOD price history for any symbol below.",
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
