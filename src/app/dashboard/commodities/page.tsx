"use client"

import { useEffect, useState } from "react"
import { Coins, Activity } from "lucide-react"
import { API_BASE } from "@/lib/utils"
import ProvenanceBadge from "@/components/ProvenanceBadge"

interface CommodityRow {
  symbol: string
  name: string
  category: string
  unit: string
  exchange: string
}

interface RegimeResult {
  pair: string
  regime: string
  alignment: { alignment_confidence: number; aligned_days: number }
  adaptive_window_days: number
  static_window_days: number
  volatility_stress_ratio: number
  adaptive_correlation: number
  static_baseline_correlation: number
  correlation_z_score: number
  price_ratio: { latest: number; historical_mean: number; z_score: number }
}

const RATIO_PRESETS = [
  { label: "Gold / Silver Ratio", a: "GC=F", b: "SI=F" },
  { label: "Copper / Gold (Growth Proxy)", a: "HG=F", b: "GC=F" },
  { label: "WTI / Brent Crude", a: "CL=F", b: "BZ=F" },
]

export default function CommoditiesPage() {
  const [items, setItems] = useState<CommodityRow[]>([])
  const [category, setCategory] = useState("All")
  const [error, setError] = useState<string | null>(null)
  const [ratioResult, setRatioResult] = useState<RegimeResult | null>(null)
  const [ratioLoading, setRatioLoading] = useState(false)
  const [ratioError, setRatioError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_BASE}/api/markets/commodities`)
      .then((r) => r.json())
      .then((d) => setItems(d.commodities || []))
      .catch(() => setError("Backend API offline. Start FastAPI on port 8000 to view commodities universe."))
  }, [])

  async function runRatio(a: string, b: string) {
    setRatioLoading(true)
    setRatioError(null)
    try {
      const res = await fetch(`${API_BASE}/api/regime/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker_a: a, ticker_b: b, period: "2y" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Regime analysis failed")
      setRatioResult(data)
    } catch (e: any) {
      setRatioError(e.message)
    } finally {
      setRatioLoading(false)
    }
  }

  const categories = ["All", "Precious Metals", "Energy", "Industrial Metals", "Agriculture"]
  const filtered = category === "All" ? items : items.filter((i) => i.category === category)

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Coins size={19} style={{ color: "var(--color-primary)" }} />
            Commodities Desk &amp; Cross-Asset Ratios
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Precious metals, energy, industrial metals, and agriculture across COMEX, NYMEX, ICE, CBOT, MCX, and NCDEX.
          </p>
        </div>
        <ProvenanceBadge source="Yahoo Finance" mode="delayed / EOD" />
      </div>

      {/* Live Commodity Ratios & Adaptive Regime Panel */}
      <section className="glass-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold flex items-center gap-2">
              <Activity size={15} style={{ color: "var(--color-primary)" }} />
              Macro Commodity Ratios &amp; Adaptive Regime Detector
            </h2>
            <p className="text-[11.5px]" style={{ color: "var(--text-secondary)" }}>
              Aligns asynchronous futures calendars and detects volatility-scaled correlation breakdowns vs. a static 60-day baseline.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RATIO_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                disabled={ratioLoading}
                onClick={() => runRatio(p.a, p.b)}
                className="btn-secondary text-[11.5px] py-1 px-2.5"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {ratioError && <p className="text-[12px]" style={{ color: "var(--accent-red)" }}>{ratioError}</p>}

        {ratioResult && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
            {[
              ["Pair", ratioResult.pair],
              ["Regime", ratioResult.regime],
              ["Adaptive Corr", `${ratioResult.adaptive_correlation} (${ratioResult.adaptive_window_days}d)`],
              ["Static 60d Corr", String(ratioResult.static_baseline_correlation)],
              ["Ratio / Z-Score", `${ratioResult.price_ratio.latest} (z=${ratioResult.price_ratio.z_score})`],
              ["Align Confidence", `${Math.round(ratioResult.alignment.alignment_confidence * 100)}%`],
            ].map(([label, val]) => (
              <div key={label} className="p-2.5 rounded-[4px] border" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
                <div className="text-[10.5px]" style={{ color: "var(--text-secondary)" }}>{label}</div>
                <div className="font-mono font-semibold text-[12px] tabular-nums mt-0.5">{val}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {error && (
        <div className="p-3 rounded-[4px] border text-[12.5px]" style={{ background: "var(--warning-bg)", color: "var(--warning-ink)", borderColor: "var(--border)" }}>
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 border-b pb-2" style={{ borderColor: "var(--border)" }}>
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)} className={`tab-btn ${category === c ? "active" : ""}`}>
            {c}
          </button>
        ))}
      </div>

      <section className="glass-card p-4">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Contract</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Venue</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.symbol}>
                  <td className="font-mono font-semibold">{c.symbol}</td>
                  <td className="font-medium">{c.name}</td>
                  <td><span className="badge badge-purple">{c.category}</span></td>
                  <td className="font-mono">{c.unit}</td>
                  <td>{c.exchange}</td>
                </tr>
              ))}
              {filtered.length === 0 && !error && (
                <tr><td colSpan={5} style={{ color: "var(--text-secondary)" }}>Loading commodities...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
