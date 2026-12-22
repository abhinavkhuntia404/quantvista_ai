"use client"

import Link from "next/link"
import { Layers, ExternalLink } from "lucide-react"

const SCREENS = [
  { id: "00._landing_page", title: "00. Landing Page", group: "Intro & Brand", img: "screen.png" },
  { id: "00b._intro_storyboard", title: "00B. Intro Storyboard", group: "Intro & Brand", img: "screen.png" },
  { id: "01._global_overview", title: "01. Global Overview", group: "Workspace", img: "screen.png" },
  { id: "02._global_markets", title: "02. Global Markets", group: "Workspace", img: "screen.png" },
  { id: "03._commodities", title: "03. Commodities", group: "Workspace", img: "screen.png" },
  { id: "04._ai_copilot", title: "04. AI Copilot", group: "Intelligence", img: "screen.png" },
  { id: "05._financial_osint", title: "05. Financial OSINT", group: "Intelligence", img: "screen.png" },
  { id: "06._intelligence_graph", title: "06. Intelligence Graph", group: "Intelligence", img: "screen.png" },
  { id: "07._quant_research", title: "07. Quant Research", group: "Quant Tools", img: "screen.png" },
  { id: "08._research_studio", title: "08. Research Studio", group: "Quant Tools", img: "screen.png" },
  { id: "09._india_markets", title: "09. India Markets (NSE/BSE)", group: "Workspace", img: "screen.png" },
  { id: "10._forex", title: "10. Forex", group: "Workspace", img: "screen.png" },
  { id: "11._options_lab", title: "11. Options Lab", group: "Quant Tools", img: "screen.png" },
  { id: "12._settings_motion", title: "12. Settings & Motion", group: "System", img: "screen.jpg" },
  { id: "13._fixed_income", title: "13. Fixed Income", group: "Workspace", img: "screen.png" },
  { id: "14._crypto", title: "14. Crypto", group: "Workspace", img: "screen.png" },
  { id: "15._portfolio_lab", title: "15. Portfolio Lab", group: "Quant Tools", img: "screen.png" },
  { id: "16._backtesting", title: "16. Backtesting", group: "Quant Tools", img: "screen.png" },
]

export default function PrototypesPage() {
  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Layers size={19} style={{ color: "var(--color-primary)" }} />
            Stitch UI Prototypes (All 18 Screens)
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Exported Google Stitch interactive HTML prototypes &amp; screenshots serving as the reference UI blueprint for QuantVista AI v5.0.
          </p>
        </div>
        <span className="badge badge-yellow">Illustrative Demo UI</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SCREENS.map((s) => (
          <article key={s.id} className="glass-card overflow-hidden flex flex-col">
            <div className="aspect-[16/10] overflow-hidden border-b" style={{ borderColor: "var(--border)", background: "var(--bg-secondary)" }}>
              <img
                src={`/stitch/${s.id}/${s.img}`}
                alt={s.title}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-[13px] font-semibold truncate">{s.title}</h2>
                <span className="text-[11px] font-mono" style={{ color: "var(--text-secondary)" }}>{s.group}</span>
              </div>
              <a
                href={`/stitch/${s.id}/code.html`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary text-[11.5px] py-1 px-2.5 shrink-0"
              >
                Open <ExternalLink size={12} />
              </a>
            </div>
          </article>
        ))}
      </div>

      <div className="glass-card p-4 text-[12px] flex flex-wrap gap-3 items-center justify-between" style={{ color: "var(--text-secondary)" }}>
        <span>Design, Motion &amp; Product Intelligence specs are archived in <code className="font-mono">docs/stitch/</code>.</span>
        <Link href="/dashboard" className="font-medium" style={{ color: "var(--color-primary)" }}>
          Back to Live Quant Overview →
        </Link>
      </div>
    </div>
  )
}
