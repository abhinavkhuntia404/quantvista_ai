# QuantVista AI — Cinematic Landing & Motion System Specification

## 1. Cinematic Intro Storyboard (25–35s Target, 27s Default)
- **First-Visit Behavior**: Plays automatically on first visit (`localStorage.qv_intro_seen !== '1'`). Returning users land directly on the workstation or landing hero.
- **Skip & Replay**: Persistent `Skip Intro` button in top-right of the intro stage; `Replay Intro` link in Landing Page footer and Workstation Settings.
- **Accessibility**: Respects `prefers-reduced-motion: reduce` by skipping timed camera travel and displaying static high-contrast frames.

| Scene | Timecode | Title & Copy | Visual & Camera Direction |
| :--- | :--- | :--- | :--- |
| **01** | `00:00 – 00:04` | **Data Awakening** — *"THE WORLD MOVES THROUGH DATA."* | Nearly black navy `#070B14`. Single `#3B82F6` particle expands into a lattice of interconnected data points; slow Z-axis dolly. |
| **02** | `00:04 – 00:09` | **Global Connection** — *"EVERY MARKET. EVERY CONNECTION."* | Rotating digital Earth with lat/long lines. Financial hubs (Mumbai, London, New York, Tokyo, Singapore) illuminate with flowing data arcs. |
| **03** | `00:09 – 00:15` | **Financial Ecosystem** — *"ONE GLOBAL FINANCIAL ECOSYSTEM."* | Spatial glide through analytical charts: equities, gold/silver, crude oil, agriculture, FX, sovereign yield curves, global indices. |
| **04** | `00:15 – 00:21` | **Financial Intelligence** — *"DISCOVER WHAT CONNECTS THE NUMBERS."* | Charts morph into corporate ownership graphs, primary filings, and an AI Copilot research card. |
| **05** | `00:21 – 00:27` | **Brand Reveal** — *"QUANTVISTA AI — SEE BEYOND THE NUMBERS."* | All elements converge into the QuantVista mark; restrained blue light sweep; camera pulls back into the light-first Landing Hero. |

## 2. Unified Application Motion Rules
- **Landing → Dashboard**: Cinematic camera pullback (`650ms`, `cubic-bezier(0.22, 1, 0.36, 1)`) via GSAP + Framer Motion.
- **Dashboard → Markets**: Horizontal spatial transition (`320ms`, `ease-out`).
- **Markets → Commodity**: Chart path morphing (`420ms`, spring).
- **OSINT → Graph**: Progressive node & edge connection (`40ms` stagger, SVG `stroke-dashoffset`).
- **Entity → Company Profile**: Focus & zoom (`360ms`, Framer Motion shared `layoutId`).
- **AI Copilot**: Subtle progressive reveal (`180ms` per cited block).
- **Sidebar & Data Refresh**: Controlled `220ms` width transition; `150ms` tabular-numeral updates with zero layout shift.

## 3. Technical Architecture & Fallbacks
- **Primary Stack**: Framer Motion (UI transitions), GSAP (27s intro timeline), Three.js / React Three Fiber (lazy-loaded 3D globe), SVG + Canvas (2D network & chart fallbacks).
- **Performance**: Intro 3D assets lazy-load; lightweight SVG/Canvas fallback renders immediately on low-GPU or mobile devices.
