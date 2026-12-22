# QuantVista AI — Architecture & Engineering Specification (v2.0 → v5.0)

## Core Principles
1. **100% Free & Open Source (Apache-2.0):** Zero paywalls, zero Pro/Premium/Enterprise feature gates.
2. **Honest Data Provenance:** Every market quote and analytical figure must identify its source provider, timestamp (UTC), currency, and mode (`delayed`, `end_of_day`, `historical`, or `demo`).
3. **Graceful Degradation:** Optional dependencies (PostgreSQL, Upstash Redis, FMP API key, Ollama local LLM) must degrade cleanly when unconfigured.

## System Topology

```mermaid
flowchart LR
    UI["Next.js 16 Workstation\n(Stitch Light-First System)"] --> API["FastAPI Backend\n(/api/stocks, /analysis, /portfolio, /reports, /news)"]
    UI -. Optional .-> DB["PostgreSQL + Prisma\n(Users, Watchlists, Saved Searches)"]
    UI -. Optional .-> REDIS["Upstash Redis\n(API & Search Cache)"]
    API --> MDF["MarketDataFactory\n(Yahoo default · FMP optional · future adapters)"]
    API --> QE["Quant Engine\n(Monte Carlo, GBM, VaR/CVaR, Sharpe, Risk Score)"]
    API -. Planned v4.0 .-> OLLAMA["Local AI Copilot\n(Ollama · Quantized Open-Weight Models)"]
    API -. Planned v5.0 .-> OSINT["Financial OSINT Registry\n(Public Records · Edge Provenance Graph)"]
```

## Planned Module Expansion
- **v2.5 — Universal Market Data Engine:** Add Stooq, CoinGecko, FRED, and RBI/exchange adapters with a `/api/providers/health` status endpoint.
- **v3.0 — India + Global + Commodities:** Dedicated workspaces for NSE/BSE/MCX/NCDEX, global equities, precious/industrial metals, energy, agriculture, FX, bonds, crypto, and derivatives.
- **v3.5 — Quant Lab & Test Suite:** EWMA/GARCH volatility, Markowitz efficient frontier, Black-Scholes Greeks, rolling backtesting studio, Pytest + Playwright coverage.
- **v4.0 — Local AI Copilot (Ollama):** Memory-aware quantized model defaults (e.g., `qwen2.5:7b-instruct` for 16 GB RAM / RTX 4050 systems), tool calling over FastAPI quant endpoints, and source-grounded RAG citations.
- **v5.0 — Financial OSINT Division:** Lawful public-record corporate/institutional datasets only (OpenCorporates, GLEIF, SEC EDGAR, OpenSanctions, MCA/SEBI). Interactive relationship graph where every edge stores `relationship_type`, `source`, `retrieved_at`, `effective_date`, and `confidence`. No private-person surveillance or fuzzy-name sanctions matching.
