"""
Universal Market Data Provider Registry (v2.5)
Documents every integrated and planned provider with honest status, licensing, and delay metadata.
"""
import os
from typing import List, Dict, Any

PROVIDER_CATALOG: List[Dict[str, Any]] = [
    {
        "id": "yahoo",
        "name": "Yahoo Finance (yfinance)",
        "status": "active",
        "tier": "free",
        "data_mode": "delayed_or_eod",
        "asset_classes": ["equities", "etfs", "indices", "fx", "commodities", "crypto"],
        "regions": ["Global", "India (NSE/BSE)", "US", "Europe", "APAC"],
        "requires_api_key": False,
        "notes": "Default zero-key adapter. Unofficial feed; treat as delayed/EOD research data.",
    },
    {
        "id": "fmp",
        "name": "Financial Modeling Prep (FMP)",
        "status": "configured" if os.getenv("FMP_API_KEY") else "optional_unconfigured",
        "tier": "free_or_paid_key",
        "data_mode": "api_delayed_or_eod",
        "asset_classes": ["equities", "fundamentals", "statements"],
        "regions": ["US", "Global"],
        "requires_api_key": True,
        "env_var": "FMP_API_KEY",
        "notes": "Activates automatically when FMP_API_KEY is supplied in backend environment.",
    },
    {
        "id": "stooq",
        "name": "Stooq CSV Adapter",
        "status": "planned",
        "tier": "free",
        "data_mode": "end_of_day",
        "asset_classes": ["equities", "indices", "fx", "commodities"],
        "regions": ["Global", "US", "Europe"],
        "requires_api_key": False,
        "notes": "Scheduled fallback EOD historical provider.",
    },
    {
        "id": "coingecko",
        "name": "CoinGecko Public API",
        "status": "planned",
        "tier": "free_rate_limited",
        "data_mode": "delayed",
        "asset_classes": ["crypto"],
        "regions": ["Global"],
        "requires_api_key": False,
        "notes": "Planned adapter for spot digital asset metrics.",
    },
    {
        "id": "fred",
        "name": "FRED (Federal Reserve Economic Data)",
        "status": "planned",
        "tier": "free_key",
        "data_mode": "official_periodic",
        "asset_classes": ["macro", "fixed_income", "rates"],
        "regions": ["US", "Global"],
        "requires_api_key": True,
        "env_var": "FRED_API_KEY",
        "notes": "Planned adapter for Treasury yields, CPI, GDP, and policy rates.",
    },
    {
        "id": "rbi_india",
        "name": "RBI / Official India Macro Feeds",
        "status": "planned",
        "tier": "free_public",
        "data_mode": "official_periodic",
        "asset_classes": ["macro", "rates", "fx_reserves"],
        "regions": ["India"],
        "requires_api_key": False,
        "notes": "Planned connector for repo rate, CPI/WPI, and FX reserves.",
    },
]


def get_provider_health() -> Dict[str, Any]:
    active_primary = "fmp" if os.getenv("FMP_API_KEY") else "yahoo"
    providers = []
    for p in PROVIDER_CATALOG:
        item = dict(p)
        if item["id"] == "fmp":
            item["status"] = "active" if os.getenv("FMP_API_KEY") else "optional_unconfigured"
        providers.append(item)
    return {
        "primary_provider": active_primary,
        "total_catalog": len(providers),
        "active_count": sum(1 for p in providers if p["status"] == "active"),
        "planned_count": sum(1 for p in providers if p["status"] == "planned"),
        "providers": providers,
    }
