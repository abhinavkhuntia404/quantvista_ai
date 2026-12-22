"""
QuantVista AI - FastAPI Backend (v5.0)
100% Free, Open-Source Quantitative Research & Financial Intelligence API
Hardened with OWASP security headers, rate limiting, strict input validation, and safe error handling.
"""
import os
import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.middleware.security import SecurityHeadersMiddleware, RequestGuardMiddleware
from app.routers import (
    stocks,
    analysis,
    portfolio,
    reports,
    news,
    providers,
    markets,
    quant_lab,
    copilot,
    osint,
    regime,
)
from app.services.market_data.factory import MarketDataFactory

logger = logging.getLogger("quantvista")

app = FastAPI(
    title="QuantVista AI API",
    description="Open-source Quantitative Research, Global Markets, Local AI Copilot & Financial OSINT API (Apache-2.0).",
    version="5.0.0",
)

# Defense-in-depth middleware (order: headers wrap everything, guard runs early)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestGuardMiddleware)

# CORS — strict origin list from env; never combine wildcard "*" with credentials
_default_origins = "http://localhost:3000,http://127.0.0.1:3000"
_raw_origins = os.getenv("ALLOWED_ORIGINS", _default_origins)
allowed_origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials="*" not in allowed_origins,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# Safe global exception handler — never leak internal stack traces or file paths
@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )

# Ensure runtime directories exist (no unrestricted public static mount)
os.makedirs("data", exist_ok=True)
os.makedirs("reports", exist_ok=True)

# Core Routers (v1–v2)
app.include_router(stocks.router, prefix="/api/stocks", tags=["Stocks"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["Analysis"])
app.include_router(portfolio.router, prefix="/api/portfolio", tags=["Portfolio"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])
app.include_router(news.router, prefix="/api/news", tags=["News"])

# Platform Routers (v2.5–v5.0)
app.include_router(providers.router, prefix="/api/providers", tags=["Providers (v2.5)"])
app.include_router(markets.router, prefix="/api/markets", tags=["Markets & Commodities (v3.0)"])
app.include_router(quant_lab.router, prefix="/api/quant", tags=["Quant Lab (v3.5)"])
app.include_router(copilot.router, prefix="/api/copilot", tags=["AI Copilot (v4.0)"])
app.include_router(osint.router, prefix="/api/osint", tags=["Financial OSINT (v5.0)"])
app.include_router(regime.router, prefix="/api/regime", tags=["Adaptive Regime Engine (Draft)"])


@app.get("/")
async def root():
    return {
        "name": "QuantVista AI API",
        "version": "5.0.0",
        "license": "Apache-2.0",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health")
async def health():
    provider = MarketDataFactory.get_provider()
    active_provider = "fmp" if os.getenv("FMP_API_KEY") else "yahoo"
    return {
        "status": "healthy",
        "version": "5.0.0",
        "data_provider": active_provider,
        "provider_class": provider.__class__.__name__,
        "data_mode": "api_delayed_or_eod" if active_provider == "fmp" else "yahoo_delayed_or_eod",
    }
