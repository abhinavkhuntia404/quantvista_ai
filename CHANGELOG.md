# Changelog

All notable changes to **QuantVista AI** (Apache-2.0 Open Source) are documented here.

## [5.0.0] — 2026-12-22
### Added
- **Financial OSINT Division (`v5.0`):** Public-record source registry (GLEIF, SEC EDGAR, OpenCorporates, OpenSanctions, MCA/SEBI/RBI, UK Companies House, ICIJ) and provenance-tracked entity relationship graph (`/api/osint/*`, `/dashboard/osint`).
- **Local-First AI Copilot (`v4.0`):** Provider-independent Ollama adapter (`qwen2.5:7b-instruct` default) with grounded quant context and honest deterministic fallback (`/api/copilot/*`, `/dashboard/copilot`).
- **Quant Lab (`v3.5`):** Black-Scholes European option pricing & Greeks, SMA crossover backtester, EWMA/historical stress testing, and **Drawdown, Recovery, Ulcer Index & Calmar Ratio** analytics (`/api/quant/*`, `/dashboard/quant-lab`).
- **Competitive Gap Differentiators:** Interactive `Ctrl/Cmd+K` Command Palette (`CommandPalette.tsx`), one-click reproducible Jupyter Notebook export (`GET /api/reports/notebook/{ticker}`), and per-metric `ProvenanceBadge.tsx`.
- **Global Markets, India, Commodities & Macro (`v3.0`):** Unified reference universes across NSE/BSE/MCX/NCDEX, global exchanges, metals/energy/agri, FX, yields & crypto (`/api/markets/*`, `/dashboard/markets`, `/dashboard/commodities`, `/dashboard/macro`).
- **Universal Provider Registry (`v2.5`):** Transparent `/api/providers/health` and `/api/providers/catalog` endpoints.
- **Unit Tests:** Expanded `backend/tests/test_quant_lab.py` covering Black-Scholes parity, SMA backtesting, stress tests, drawdown/Ulcer/Calmar math, provider health, and OSINT provenance schema.

## [2.0.0] — 2026-12-22
### Fixed & Changed
- Adopted **Apache-2.0 License** and removed all SaaS/Premium/Pro positioning.
- Applied **Google Stitch `DESIGN.md`** light-first institutional design system (`#F7F8FA` / `#FFFFFF` / `#315EAD` / `Inter` + `Fragment Mono`).
- Fixed broken `Dockerfile.frontend` root paths, added multi-stage build, `Dockerfile.backend` healthcheck, `docker-compose.yml` service health gating, and `render.yaml` `healthCheckPath`.
- Fixed invalid FastAPI CORS wildcard + credentials combination (`ALLOWED_ORIGINS` env var).
- Aligned `prisma` & `@prisma/client` versions (`^5.22.0`), enabled strict TypeScript checks in `next.config.ts`, added `.env.example`, `.github/workflows/ci.yml`, and stripped committed `__pycache__` artifacts.
- Fixed stale horizon state bug and non-USD currency formatting in `src/app/dashboard/page.tsx`.
- Added new brand logo (`public/brand-logo.jpg`) and LinkedIn launch poster (`public/linkedin-launch-poster.jpg`).
