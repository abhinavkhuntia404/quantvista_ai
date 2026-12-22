"use client"

import Link from "next/link"
import {
  BarChart3, ArrowRight, Globe, LineChart, Network, Bot,
  ShieldCheck, LockOpen, Server, Cpu, Users, FileCode2,
  TrendingDown, Search
} from "lucide-react"

const BENCHMARK_STRIP = [
  { label: "NIFTY 50 · NSE", value: "India Equities", tag: "NSE / BSE / MCX" },
  { label: "S&P 500 · US", value: "Global Equities", tag: "NYSE / NASDAQ" },
  { label: "GOLD · COMMODITIES", value: "Metals & Energy", tag: "COMEX / MCX" },
  { label: "GLEIF · OSINT", value: "Public Records", tag: "CC0 Live API" },
]

const PILLARS = [
  { icon: LockOpen, title: "Free Forever", desc: "100% Apache-2.0 open source. Zero paywalls, zero Pro tiers, zero upgrade prompts." },
  { icon: FileCode2, title: "Reproducible", desc: "Export raw CSVs and one-click Jupyter notebooks (.ipynb) with exact seeds & formulas." },
  { icon: Server, title: "Self-Hostable", desc: "Deploy with Docker Compose, Vercel, or Render in minutes. Full source control." },
  { icon: Cpu, title: "Local AI Support", desc: "Connect your own free Ollama model directly from the browser with zero telemetry." },
  { icon: Users, title: "Community-Driven", desc: "Transparent data-provider adapters, OWASP hardening, and open benchmarks." },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)", color: "var(--text-primary)" }}>
      {/* Top Institutional Navigation */}
      <header
        className="sticky top-0 z-40 border-b"
        style={{ background: "rgba(255,255,255,0.94)", borderColor: "var(--border)", backdropFilter: "blur(8px)" }}
      >
        <div className="max-w-7xl mx-auto px-5 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/brand-logo-v2.jpg" alt="QuantVista AI" className="w-8 h-8 rounded-[4px] object-cover shrink-0 border" style={{ borderColor: "var(--border)" }} />
            <div className="leading-tight">
              <span className="font-semibold text-[13.5px] block">QuantVista AI</span>
              <span className="text-[10px] font-mono uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Open Workstation · v5.0
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[12.5px] font-medium" style={{ color: "var(--text-secondary)" }}>
            <a href="#markets" className="hover:opacity-80">Markets</a>
            <a href="#quant" className="hover:opacity-80">Quant Research</a>
            <a href="#osint" className="hover:opacity-80">Financial OSINT</a>
            <a href="#copilot" className="hover:opacity-80">AI Copilot</a>
            <a href="#open-source" className="hover:opacity-80">Open Source</a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/abhinavkhuntia404/quantvista_ai"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary hidden sm:inline-flex"
            >
              GitHub
            </a>
            <Link href="/dashboard" className="btn-primary">
              Enter Workstation <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section (Matching Stitch 00. Landing Page) */}
      <section className="border-b" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <div className="max-w-7xl mx-auto px-5 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] border text-[11px] font-mono"
              style={{ background: "var(--bg-primary)", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent-green)" }} />
              <span>APACHE-2.0 · ZERO PAYWALLS · LIVE WORKSTATION</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.08]" style={{ color: "var(--text-primary)" }}>
              Understand the world through financial intelligence.
            </h1>

            <p className="text-[15px] leading-relaxed max-w-xl" style={{ color: "var(--text-secondary)" }}>
              Global markets, India (NSE/BSE/MCX/NCDEX), quantitative modeling, lawful public-record OSINT,
              and local-first AI — built with institutional density and zero subscription gates.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link href="/dashboard" className="btn-primary px-5 py-2.5 text-[13px]">
                Explore QuantVista <ArrowRight size={14} />
              </Link>
              <Link href="/dashboard/osint" className="btn-secondary px-5 py-2.5 text-[13px]">
                Live OSINT Lookup
              </Link>
              <a
                href="https://github.com/abhinavkhuntia404/quantvista_ai"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary px-5 py-2.5 text-[13px]"
              >
                Explore Open Source
              </a>
            </div>
          </div>

          {/* Right: Live Workstation Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-[6px] border overflow-hidden" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
              <div className="px-4 py-2.5 border-b flex items-center justify-between text-[11px] font-mono"
                style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
                <span>QUANTVISTA WORKSTATION · v5.2</span>
                <span style={{ color: "var(--accent-green)" }}>31/31 TESTS PASSING</span>
              </div>
              <div className="p-4 grid grid-cols-2 gap-3">
                <Link href="/dashboard/markets" className="glass-card p-3.5 block hover:border-[#315ead]">
                  <div className="text-[11px] font-mono" style={{ color: "var(--color-primary)" }}>01 · GLOBAL MARKETS</div>
                  <div className="text-[13.5px] font-semibold mt-1">13+ Exchanges</div>
                  <div className="text-[11.5px] mt-0.5" style={{ color: "var(--text-secondary)" }}>India, US, EU, APAC &amp; MCX</div>
                </Link>
                <Link href="/dashboard/quant-lab" className="glass-card p-3.5 block hover:border-[#315ead]">
                  <div className="text-[11px] font-mono" style={{ color: "var(--color-primary)" }}>02 · QUANT LAB</div>
                  <div className="text-[13.5px] font-semibold mt-1">0.32 ms Greeks</div>
                  <div className="text-[11.5px] mt-0.5" style={{ color: "var(--text-secondary)" }}>BS · DCF · VaR · Backtest</div>
                </Link>
                <Link href="/dashboard/osint" className="glass-card p-3.5 block hover:border-[#315ead]">
                  <div className="text-[11px] font-mono" style={{ color: "var(--color-primary)" }}>03 · FINANCIAL OSINT</div>
                  <div className="text-[13.5px] font-semibold mt-1">Live GLEIF Graph</div>
                  <div className="text-[11.5px] mt-0.5" style={{ color: "var(--text-secondary)" }}>CC0 public records &amp; PDF</div>
                </Link>
                <Link href="/dashboard/copilot" className="glass-card p-3.5 block hover:border-[#315ead]">
                  <div className="text-[11px] font-mono" style={{ color: "var(--color-primary)" }}>04 · AI COPILOT</div>
                  <div className="text-[13.5px] font-semibold mt-1">Local Ollama Ready</div>
                  <div className="text-[11.5px] mt-0.5" style={{ color: "var(--text-secondary)" }}>Zero telemetry · Cited data</div>
                </Link>
              </div>
              <div className="px-4 py-2.5 border-t grid grid-cols-3 gap-2 text-center font-mono text-[11px]"
                style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
                <div>
                  <div className="font-semibold" style={{ color: "var(--text-primary)" }}>0.000000</div>
                  <div style={{ color: "var(--text-secondary)" }}>Hull BS Abs Err</div>
                </div>
                <div>
                  <div className="font-semibold" style={{ color: "var(--text-primary)" }}>17.01 ms</div>
                  <div style={{ color: "var(--text-secondary)" }}>10K MC (p95)</div>
                </div>
                <div>
                  <div className="font-semibold" style={{ color: "var(--accent-green)" }}>$0 / mo</div>
                  <div style={{ color: "var(--text-secondary)" }}>Forever Free</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Benchmark Coverage Strip */}
        <div className="border-t" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
          <div className="max-w-7xl mx-auto px-5 py-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {BENCHMARK_STRIP.map((b) => (
              <div key={b.label} className="space-y-0.5">
                <div className="text-[10.5px] font-mono" style={{ color: "var(--text-secondary)" }}>{b.label}</div>
                <div className="text-[13px] font-semibold">{b.value}</div>
                <div className="text-[11px] font-mono" style={{ color: "var(--color-primary)" }}>{b.tag}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Feature Sections */}
      <main className="max-w-7xl mx-auto px-5 py-14 space-y-12">
        {/* Section 01: Global Markets */}
        <section id="markets" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--color-primary)" }}>
              Section 01 · Global Markets
            </div>
            <h2 className="text-2xl font-semibold">One world. Every market.</h2>
            <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Cross-asset reference universes covering India (NSE, BSE, MCX, NCDEX), global equities,
              metals, energy, agriculture, FX, and macro benchmarks — with transparent provider health tracking.
            </p>
            <div className="flex gap-2 pt-1">
              <Link href="/dashboard/markets" className="btn-secondary">
                <Globe size={14} /> Open Global Markets
              </Link>
              <Link href="/dashboard/commodities" className="btn-ghost">
                Commodities →
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7 glass-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { title: "India Markets", desc: "NSE, BSE, MCX & NCDEX session directory and native INR analytics." },
              { title: "Commodities Desk", desc: "Gold, Silver, Brent, WTI, Natural Gas, Copper, Wheat & Soybeans." },
              { title: "Macro & FX", desc: "Sovereign yields, policy rates, FX pairs & crypto with planned FRED/RBI hooks." },
            ].map((c) => (
              <div key={c.title} className="p-3.5 rounded-[4px] border" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
                <div className="text-[13px] font-semibold">{c.title}</div>
                <p className="text-[12px] mt-1" style={{ color: "var(--text-secondary)" }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 02: Quant Research & Glass-Box Valuation */}
        <section id="quant" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1 glass-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: LineChart, title: "Monte Carlo Engine", desc: "10,000+ stochastic paths with 5th, Median & 95th percentile intervals." },
              { icon: TrendingDown, title: "Drawdown & Tail Pain", desc: "Peak-to-trough episodes, Ulcer Index & Calmar Ratio — free for every ticker." },
              { icon: BarChart3, title: "Black-Scholes & Greeks", desc: "Exact analytical Call/Put pricing with Delta, Gamma, Theta, Vega & Rho." },
              { icon: FileCode2, title: "DCF Sensitivity & .ipynb", desc: "Glass-box WACC × growth valuation matrix + one-click reproducible notebooks." },
            ].map((item) => (
              <div key={item.title} className="p-3.5 rounded-[4px] border space-y-1" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
                <item.icon size={15} style={{ color: "var(--color-primary)" }} />
                <div className="text-[13px] font-semibold">{item.title}</div>
                <p className="text-[12px]" style={{ color: "var(--text-secondary)" }}>{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--color-primary)" }}>
              Section 02 · Quantitative Research
            </div>
            <h2 className="text-2xl font-semibold">Turn market data into measurable insight.</h2>
            <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              No black-box scores. Every calculation exposes its underlying formula, editable assumptions,
              and a reproducible Python notebook export rarely free on retail platforms.
            </p>
            <Link href="/dashboard/quant-lab" className="btn-secondary">
              Launch Quant Lab <ArrowRight size={13} />
            </Link>
          </div>
        </section>

        {/* Section 03: Financial OSINT */}
        <section id="osint" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--color-primary)" }}>
              Section 03 · Financial OSINT
            </div>
            <h2 className="text-2xl font-semibold">Follow the evidence. Understand the connections.</h2>
            <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Live public-record corporate lookup powered by the free CC0 GLEIF LEI Registry.
              Inspect source-separated evidence, explore interactive entity graphs, and include verified dossiers directly inside downloadable PDF reports.
            </p>
            <Link href="/dashboard/osint" className="btn-secondary">
              <Network size={14} /> Open Financial OSINT
            </Link>
          </div>
          <div className="lg:col-span-7 glass-card p-5 space-y-3">
            <div className="flex items-center justify-between text-[11.5px] font-mono" style={{ color: "var(--text-secondary)" }}>
              <span className="flex items-center gap-1.5"><ShieldCheck size={14} style={{ color: "var(--accent-green)" }} /> LIVE PUBLIC-RECORD VERIFICATION</span>
              <span className="badge badge-green">GLEIF CC0</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
              <div className="p-3 rounded-[4px] border" style={{ background: "var(--positive-bg)", borderColor: "rgba(21,128,61,0.2)" }}>
                <div className="font-mono font-semibold text-[11px]" style={{ color: "var(--positive-ink)" }}>VERIFIED FINDING</div>
                <p className="mt-1" style={{ color: "var(--text-primary)" }}>Legal Name, LEI code, jurisdiction, registry authority, and active status pulled live.</p>
              </div>
              <div className="p-3 rounded-[4px] border" style={{ background: "var(--warning-bg)", borderColor: "rgba(180,83,9,0.2)" }}>
                <div className="font-mono font-semibold text-[11px]" style={{ color: "var(--warning-ink)" }}>PLANNED CONNECTORS</div>
                <p className="mt-1" style={{ color: "var(--text-primary)" }}>OpenSanctions, court dockets &amp; adverse media are clearly labeled — never fabricated.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04: Local-First AI Copilot */}
        <section id="copilot" className="glass-card p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--color-primary)" }}>
              Section 04 · AI Copilot
            </div>
            <h2 className="text-2xl font-semibold">Intelligence grounded in real tool outputs.</h2>
            <p className="text-[13.5px]" style={{ color: "var(--text-secondary)" }}>
              Connect your own free local <strong>Ollama</strong> instance straight from the browser — zero cloud GPU bills,
              zero daily query caps, and verifiable quantitative citations on every reply.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/dashboard/copilot" className="btn-primary px-5 py-2.5">
              <Bot size={14} /> Open AI Copilot
            </Link>
            <Link href="/dashboard" className="btn-secondary px-5 py-2.5">
              <Search size={14} /> Analyze Ticker
            </Link>
          </div>
        </section>

        {/* Section 05: Verified Industry Benchmarks */}
        <section id="benchmarks" className="glass-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--color-primary)" }}>
                Verified Industry Benchmarks · v5.2
              </div>
              <h2 className="text-2xl font-semibold mt-0.5">Measured speed, accuracy &amp; live coverage.</h2>
            </div>
            <span className="badge badge-green font-mono">Reproducible · Zero Mocked Stats</span>
          </div>

          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Benchmark</th>
                  <th>Industry Target</th>
                  <th>QuantVista v5.2 Measured</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Automated Test Suite (pytest)", "All unit & security tests green", "31 / 31 PASSED (8.16 s)", "PASS"],
                  ["Hull Black-Scholes Accuracy", "< 1e-4 absolute error", "Call 0.000000 · Put 0.000000 · Parity 0.000023", "EXCEEDS"],
                  ["Option Greeks Latency (p95)", "< 100 ms web-quant SLA", "0.556 ms (0.272 ms median) · 180× faster", "EXCEEDS"],
                  ["10K-Path Monte Carlo (p95)", "< 250 ms interactive SLA", "17.013 ms (15.285 ms median) · 14.7× faster", "EXCEEDS"],
                  ["FastAPI w/ 3-Layer Security (p95)", "< 50 ms in-process", "6.638–9.643 ms across 6 core routes", "PASS"],
                  ["Live Cross-Asset Feed Coverage", "Zero broken quotes", "22 / 22 live 200 OK · 0 N/A (Commodities, Bonds, FX, Crypto)", "PASS"],
                  ["Security Shield (OWASP)", "Headers, rate limit, WAF, key gate", "3 layers active (400 / 413 / 415 / 429 / X-Request-ID)", "PASS"],
                ].map(([name, target, measured, status]) => (
                  <tr key={name}>
                    <td className="font-medium">{name}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{target}</td>
                    <td className="font-mono tabular-nums font-semibold">{measured}</td>
                    <td><span className="badge badge-green">{status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 06: Open Source Pillars */}
        <section id="open-source" className="space-y-4">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--color-primary)" }}>
              Section 06 · Open Source Philosophy
            </div>
            <h2 className="text-2xl font-semibold">Open intelligence. Open possibilities.</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PILLARS.map((p) => (
              <div key={p.title} className="glass-card p-4 space-y-1.5">
                <p.icon size={16} style={{ color: "var(--color-primary)" }} />
                <h3 className="text-[13px] font-semibold">{p.title}</h3>
                <p className="text-[11.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="glass-card p-10 text-center space-y-4">
          <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
            Ready to Launch
          </div>
          <h2 className="text-3xl font-semibold">See beyond the numbers.</h2>
          <p className="text-[13.5px] max-w-lg mx-auto" style={{ color: "var(--text-secondary)" }}>
            No sign-in wall. No credit card. Open QuantVista AI v5.0 directly in your browser.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link href="/dashboard" className="btn-primary px-6 py-2.5 text-[13px]">
              Enter QuantVista <ArrowRight size={14} />
            </Link>
            <Link href="/dashboard/quant-lab" className="btn-secondary px-6 py-2.5 text-[13px]">
              Try Quant Lab
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 px-5" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[11.5px]" style={{ color: "var(--text-secondary)" }}>
          <span>QuantVista AI · Open-Source Financial Intelligence · Apache-2.0 License</span>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:underline">Workstation</Link>
            <Link href="/dashboard/osint" className="hover:underline">OSINT</Link>
            <Link href="/legal" className="hover:underline">Disclaimer &amp; License</Link>
            <a href="https://github.com/abhinavkhuntia404/quantvista_ai" target="_blank" rel="noreferrer" className="hover:underline">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
