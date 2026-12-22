"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Landmark, RefreshCw, ArrowUpRight } from "lucide-react"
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

export default function MacroPage() {
  const [quotes, setQuotes] = useState<QuoteRow[]>([])
  const [category, setCategory] = useState("All")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadQuotes() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/api/markets/live-quotes?group=macro`)
      const data = await res.json()
      setQuotes(data.quotes || [])
    } catch {
      setError("Could not load live bonds, FX & macro quotes.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQuotes()
  }, [])

  const categories = ["All", "Bonds", "FX", "Crypto"]
  const filtered = category === "All" ? quotes : quotes.filter((q) => q.category === category)

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Landmark size={19} style={{ color: "var(--color-primary)" }} />
            Bonds, FX, Crypto &amp; Macro — Past · Present · Future
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            US Treasury yields (^IRX, ^FVX, ^TNX, ^TYX), TLT bond ETF, DXY, INR=X, EURUSD=X, BTC-USD, ETH-USD with 1Y history &amp; 30D forward range.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ProvenanceBadge source="Yahoo Finance" mode="delayed / EOD" />
          <button onClick={loadQuotes} className="btn-secondary text-[11.5px] py-1 px-2.5">
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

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
                <th>Instrument</th>
                <th>Present</th>
                <th>1D %</th>
                <th>Past 1Y %</th>
                <th>1Y Range</th>
                <th>Future 30D (P5 / Med / P95)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q) => (
                <tr key={q.symbol}>
                  <td className="font-mono font-semibold">{q.symbol}</td>
                  <td>
                    <div className="font-medium">{q.name}</div>
                    <div className="text-[10.5px]" style={{ color: "var(--text-secondary)" }}>{q.category} · {q.unit}</div>
                  </td>
                  <td className="font-mono tabular-nums font-semibold">{q.present ?? "N/A"}</td>
                  <td className="font-mono tabular-nums" style={{ color: (q.change_1d_pct ?? 0) >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>
                    {q.change_1d_pct != null ? `${q.change_1d_pct >= 0 ? "+" : ""}${q.change_1d_pct}%` : "N/A"}
                  </td>
                  <td className="font-mono tabular-nums" style={{ color: (q.past_1y_pct ?? 0) >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>
                    {q.past_1y_pct != null ? `${q.past_1y_pct >= 0 ? "+" : ""}${q.past_1y_pct}%` : "N/A"}
                  </td>
                  <td className="font-mono text-[11px] tabular-nums">
                    {q.low_1y != null && q.high_1y != null ? `${q.low_1y} – ${q.high_1y}` : "N/A"}
                  </td>
                  <td className="font-mono text-[11px] tabular-nums">
                    {q.future_30d_median != null ? `${q.future_30d_p5} / ${q.future_30d_median} / ${q.future_30d_p95}` : "N/A"}
                  </td>
                  <td>
                    <Link href={`/dashboard?ticker=${encodeURIComponent(q.symbol)}`} className="text-[11.5px] inline-flex items-center gap-0.5" style={{ color: "var(--color-primary)" }}>
                      Analyze <ArrowUpRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
              {loading && (
                <tr><td colSpan={8} style={{ color: "var(--text-secondary)" }}>Loading live bonds, FX &amp; macro data...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
