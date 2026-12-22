"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Coins, Activity, RefreshCw, ArrowUpRight } from "lucide-react"
import { API_BASE } from "@/lib/utils"
import ProvenanceBadge from "@/components/ProvenanceBadge"

interface QuoteRow {
  symbol: string
  name: string
  category: string
  unit: string
  present?: number
  change_1d_pct?: number
  past_1y_pct?: number
  low_1y?: number
  high_1y?: number
  future_30d_p5?: number
  future_30d_median?: number
  future_30d_p95?: number
}

interface RegimeResult {
  pair: string
  regime: string
  alignment: { alignment_confidence: number; aligned_days: number }
  adaptive_window_days: number
  static_baseline_correlation: number
  adaptive_correlation: number
  price_ratio: { latest: number; historical_mean: number; z_score: number }
}

const RATIO_PRESETS = [
  { label: "Gold / Silver", a: "GC=F", b: "SI=F" },
  { label: "Copper / Gold", a: "HG=F", b: "GC=F" },
  { label: "WTI / Brent", a: "CL=F", b: "BZ=F" },
]

export default function CommoditiesPage() {
  const [quotes, setQuotes] = useState<QuoteRow[]>([])
  const [category, setCategory] = useState("All")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ratioResult, setRatioResult] = useState<RegimeResult | null>(null)
  const [ratioLoading, setRatioLoading] = useState(false)
  const [ratioError, setRatioError] = useState<string | null>(null)

  async function loadQuotes() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/api/markets/live-quotes?group=commodities`)
      const data = await res.json()
      setQuotes(data.quotes || [])
    } catch {
      setError("Could not load live commodity quotes.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQuotes()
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
  const filtered = category === "All" ? quotes : quotes.filter((i) => i.category === category)

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Coins size={19} style={{ color: "var(--color-primary)" }} />
            Commodities Desk — Past · Present · Future
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Live delayed/EOD futures (GC=F, SI=F, CL=F, BZ=F, NG=F, HG=F, ZW=F, ZC=F, ZS=F, KC=F) with 1Y history &amp; 30D GBM forward range.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ProvenanceBadge source="Yahoo Finance" mode="delayed / EOD" />
          <button onClick={loadQuotes} className="btn-secondary text-[11.5px] py-1 px-2.5">
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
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
              Volatility-scaled correlation breakdown vs. static 60-day baseline.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RATIO_PRESETS.map((p) => (
              <button key={p.label} type="button" disabled={ratioLoading} onClick={() => runRatio(p.a, p.b)} className="btn-secondary text-[11.5px] py-1 px-2.5">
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
                <th>Present</th>
                <th>1D %</th>
                <th>Past 1Y %</th>
                <th>1Y Range</th>
                <th>Future 30D (P5 / Med / P95)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.symbol}>
                  <td className="font-mono font-semibold">{c.symbol}</td>
                  <td>
                    <div className="font-medium">{c.name}</div>
                    <div className="text-[10.5px]" style={{ color: "var(--text-secondary)" }}>{c.category} · {c.unit}</div>
                  </td>
                  <td className="font-mono tabular-nums font-semibold">{c.present ?? "N/A"}</td>
                  <td className="font-mono tabular-nums" style={{ color: (c.change_1d_pct ?? 0) >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>
                    {c.change_1d_pct != null ? `${c.change_1d_pct >= 0 ? "+" : ""}${c.change_1d_pct}%` : "N/A"}
                  </td>
                  <td className="font-mono tabular-nums" style={{ color: (c.past_1y_pct ?? 0) >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>
                    {c.past_1y_pct != null ? `${c.past_1y_pct >= 0 ? "+" : ""}${c.past_1y_pct}%` : "N/A"}
                  </td>
                  <td className="font-mono text-[11px] tabular-nums">
                    {c.low_1y != null && c.high_1y != null ? `${c.low_1y} – ${c.high_1y}` : "N/A"}
                  </td>
                  <td className="font-mono text-[11px] tabular-nums">
                    {c.future_30d_median != null ? `${c.future_30d_p5} / ${c.future_30d_median} / ${c.future_30d_p95}` : "N/A"}
                  </td>
                  <td>
                    <Link href={`/dashboard?ticker=${encodeURIComponent(c.symbol)}`} className="text-[11.5px] inline-flex items-center gap-0.5" style={{ color: "var(--color-primary)" }}>
                      Analyze <ArrowUpRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
              {loading && (
                <tr><td colSpan={8} style={{ color: "var(--text-secondary)" }}>Loading live commodities data...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
