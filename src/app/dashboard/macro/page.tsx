"use client"

import { useEffect, useState } from "react"
import { Landmark } from "lucide-react"
import { API_BASE } from "@/lib/utils"

interface BenchmarkRow {
  id: string
  name: string
  region: string
  source: string
  ticker_ref: string
}

export default function MacroPage() {
  const [benchmarks, setBenchmarks] = useState<BenchmarkRow[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_BASE}/api/markets/macro`)
      .then((r) => r.json())
      .then((d) => setBenchmarks(d.benchmarks || []))
      .catch(() => setError("Backend API offline. Start FastAPI on port 8000 to view macro benchmarks."))
  }, [])

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Landmark size={19} style={{ color: "var(--color-primary)" }} />
            Fixed Income, FX &amp; Macro Intelligence
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Sovereign yields, policy rates, FX spot pairs, and digital asset benchmarks with explicit source tracking.
          </p>
        </div>
        <span className="badge badge-blue">v3.0 · Macro &amp; Cross-Asset</span>
      </div>

      {error && (
        <div className="p-3 rounded-[4px] border text-[12.5px]" style={{ background: "var(--warning-bg)", color: "var(--warning-ink)", borderColor: "var(--border)" }}>
          {error}
        </div>
      )}

      <section className="glass-card p-4">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Benchmark</th>
                <th>Region</th>
                <th>Reference Symbol</th>
                <th>Source Adapter</th>
              </tr>
            </thead>
            <tbody>
              {benchmarks.map((b) => (
                <tr key={b.id}>
                  <td className="font-medium">{b.name}</td>
                  <td>{b.region}</td>
                  <td className="font-mono">{b.ticker_ref}</td>
                  <td>
                    <span className={`badge ${b.source.includes("Planned") ? "badge-purple" : "badge-green"}`}>
                      {b.source}
                    </span>
                  </td>
                </tr>
              ))}
              {benchmarks.length === 0 && !error && (
                <tr><td colSpan={4} style={{ color: "var(--text-secondary)" }}>Loading benchmarks...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
