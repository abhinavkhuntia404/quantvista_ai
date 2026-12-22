"""
Providers Router (v2.5) — transparent health and catalog for all market data adapters.
"""
from fastapi import APIRouter
from app.services.market_data.registry import get_provider_health, PROVIDER_CATALOG

router = APIRouter()


@router.get("/health")
async def providers_health():
    return get_provider_health()


@router.get("/catalog")
async def providers_catalog():
    return {"providers": PROVIDER_CATALOG}
