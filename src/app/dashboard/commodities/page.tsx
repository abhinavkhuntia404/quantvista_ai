"use client"

import { useEffect, useState } from "react"
import { Coins } from "lucide-react"
import { API_BASE } from "@/lib/utils"

interface CommodityRow {
  symbol: string
  name: string
  category: string
  unit: string
  exchange: string
}

export default function CommoditiesPage() {
  const [items, setItems] = useState<CommodityRow[]>([])
  const [category, setCategory] = useState("All")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_BASE}/api/markets/commodities`)
      .then((r) => r.json())
      .then((d) => setItems(d.commodities || []))
      .catch(() => setError("Backend API offline. Start FastAPI on port 8000 to view commodities universe."))
  }, [])

  const categories = ["All", "Precious Metals", "Energy", "Industrial Metals", "Agriculture"]
  const filtered = category === "All" ? items : items.filter((i) => i.category === category)

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Coins size={19} style={{ color: "var(--color-primary)" }} />
            Commodities Desk
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Precious metals, energy, industrial metals, and agriculture across COMEX, NYMEX, ICE, CBOT, MCX, and NCDEX.
          </p>
        </div>
        <span className="badge badge-blue">v3.0 · Global &amp; India Futures</span>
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
