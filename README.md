# QuantVista AI

**100% Free, Open-Source Quantitative Research & Financial Intelligence Workstation**

QuantVista AI is an institutional-style financial research workstation built for analysts, students, developers, and independent investors. It is **not** a stock prediction service or investment advisor — it is an open-source quantitative modeling and market intelligence platform under the **Apache-2.0 License**, with zero paywalls, no Pro/Premium tiers, and full self-hosting support.

---

## Current Capabilities (v5.0 Open-Source Workstation)

- **v2.0 — Core Quant & Stitch Shell:** Monte Carlo, GBM, VaR/CVaR, Sharpe/Sortino, technicals, fundamentals, PDF/CSV exports, light-first Stitch design system (`#F7F8FA` / `#FFFFFF` / `#315EAD`), Apache-2.0 license, multi-stage Docker, Render/Vercel configs, and GitHub Actions CI.
- **v2.5 — Universal Market Data Registry (`/api/providers/*`):** Transparent health & catalog endpoints tracking active (`yahoo`, optional `fmp`) and planned (`stooq`, `coingecko`, `fred`, `rbi_india`) adapters.
- **v3.0 — Global Markets, India, Commodities & Macro (`/api/markets/*`):** Unified reference universes for India (`NSE`, `BSE`, `MCX`, `NCDEX`), global exchanges, metals/energy/agriculture commodities, FX, sovereign yields, and crypto — with dedicated Next.js pages (`/dashboard/markets`, `/dashboard/commodities`, `/dashboard/macro`).
- **v3.5 — Quant Lab (`/api/quant/*` & `/dashboard/quant-lab`):** Black-Scholes European option pricing & Greeks (`delta`, `gamma`, `theta`, `vega`, `rho`), SMA crossover backtesting vs. buy-and-hold, and EWMA/historical stress testing.
- **v4.0 — Local-First AI Copilot (`/api/copilot/*` & `/dashboard/copilot`):** Provider-independent **Ollama** adapter (`OLLAMA_MODEL=qwen2.5:7b-instruct`) grounded in real quant outputs, with honest deterministic fallback when Ollama isn't running locally.
- **v5.0 — Financial OSINT Division (`/api/osint/*` & `/dashboard/osint`):** Lawful public-record source registry (GLEIF, SEC EDGAR, OpenCorporates, OpenSanctions, MCA/SEBI/RBI, UK Companies House, ICIJ) and provenance-tracked entity relationship graph (`source`, `retrieved_at`, `confidence`, `verification_status`), with strict corporate-only guardrails.

## Data Honesty & Infrastructure Notes

- **Default Market Data Provider:** Yahoo Finance (`yfinance`) — **delayed / end-of-day** data, free with no API key required. Optional Financial Modeling Prep (`FMP_API_KEY`) adapter is included.
- **AI Research Status:** Current insights are deterministic/model-driven narrative summaries generated from quantitative outputs. Full local **Ollama** open-weight LLM integration with tool calling & RAG is planned on the roadmap.
- **Hosting Limits:** Free tiers on Render, Vercel, and PostgreSQL providers have cold starts, sleep timers, and rate limits. These are hosting provider constraints, not artificial feature gates.

---

## Quick Start (Local Development)

### 1. Clone & Configure Environment
```bash
cp .env.example .env.local
```

### 2. Run Backend (FastAPI)
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
API docs: `http://localhost:8000/docs` · Health check: `http://localhost:8000/health`

### 3. Run Frontend (Next.js)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### 4. Run with Docker Compose
```bash
docker compose up --build
```

---

## Hosting & Deployment

| Layer | Recommended Host | Config File |
|---|---|---|
| Frontend | Vercel | `vercel.json` |
| Backend API | Render / Railway / Fly.io | `render.yaml` / `Dockerfile.backend` |
| Database (optional) | PostgreSQL (Neon / Supabase) | `prisma/schema.prisma` |
| Cache (optional) | Upstash Redis | `src/lib/redis.ts` |

Set `ALLOWED_ORIGINS` on the backend to your exact frontend domain (e.g. `https://your-app.vercel.app`) and `NEXT_PUBLIC_API_URL` on the frontend to your deployed backend URL.

---

## Disclaimer

QuantVista AI is provided for informational, research, and educational purposes only. It does not constitute financial, investment, legal, or tax advice. Past performance does not guarantee future results.

---

Built by [Abhinav Khuntia](https://github.com/abhinavkhuntia404) · Open Source (Apache-2.0)
