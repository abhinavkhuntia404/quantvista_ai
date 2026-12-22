"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Globe, Server, ArrowUpRight } from "lucide-react"
import { API_BASE } from "@/lib/utils"

interface MarketIndex {
  symbol: string
  name: string
  region: string
  exchange: string
  currency: string
}

interface ExchangeRow {
  code: string
  country: string
  currency: string
  session_utc: string
}

interface ProviderRow {
  id: string
  name: string
  status: string
  tier: string
  data_mode: string
  notes: string
}

export default function MarketsPage() {
  const [region, setRegion] = useState("All")
  const [indices, setIndices] = useState<MarketIndex[]>([])
  const [exchanges, setExchanges] = useState<ExchangeRow[]>([])
  const [providers, setProviders] = useState<ProviderRow[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/api/markets/overview`).then((r) => r.json()),
      fetch(`${API_BASE}/api/providers/health`).then((r) => r.json()),
    ])
      .then(([m, p]) => {
        setIndices(m.indices || [])
        setExchanges(m.exchanges || [])
        setProviders(p.providers || [])
      })
      .catch(() => setError("Backend API offline. Start FastAPI on port 8000 to load live provider catalogs."))
  }, [])

  const regions = ["All", "India", "United States", "Europe", "Asia-Pacific"]
  const filteredIndices = region === "All" ? indices : indices.filter((i) => i.region === region)

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <Globe size={19} style={{ color: "var(--color-primary)" }} />
            Global Markets &amp; Provider Health
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            India (NSE/BSE/MCX/NCDEX) &amp; global exchange directory paired with honest market data adapter status.
          </p>
        </div>
        <span className="badge badge-blue">v2.5 / v3.0 · Reference Universe</span>
      </div>

      {error && (
        <div className="p-3 rounded-[4px] border text-[12.5px]" style={{ background: "var(--warning-bg)", color: "var(--warning-ink)", borderColor: "var(--border)" }}>
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 border-b pb-2" style={{ borderColor: "var(--border)" }}>
        {regions.map((r) => (
          <button
            key={r}
            onClick={() => setRegion(r)}
            className={`tab-btn ${region === r ? "active" : ""}`}
          >
            {r}
          </button>
        ))}
      </div>

      <section className="glass-card p-4">
        <h2 className="text-[14px] font-semibold mb-3">Benchmark Indices</h2>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Name</th>
                <th>Region</th>
                <th>Exchange</th>
                <th>Currency</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredIndices.map((idx) => (
                <tr key={idx.symbol}>
                  <td className="font-mono">{idx.symbol}</td>
                  <td className="font-medium">{idx.name}</td>
                  <td>{idx.region}</td>
                  <td>{idx.exchange}</td>
                  <td className="font-mono">{idx.currency}</td>
                  <td>
                    <Link href={`/dashboard?ticker=${encodeURIComponent(idx.symbol)}`} className="text-[12px] inline-flex items-center gap-1" style={{ color: "var(--color-primary)" }}>
                      Analyze <ArrowUpRight size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredIndices.length === 0 && !error && (
                <tr><td colSpan={6} style={{ color: "var(--text-secondary)" }}>Loading indices...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="glass-card p-4">
          <h2 className="text-[14px] font-semibold mb-3">Exchange Session Directory (UTC)</h2>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Exchange</th>
                  <th>Country</th>
                  <th>Currency</th>
                  <th>Session (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {exchanges.map((ex) => (
                  <tr key={ex.code}>
                    <td className="font-mono font-semibold">{ex.code}</td>
                    <td>{ex.country}</td>
                    <td className="font-mono">{ex.currency}</td>
                    <td className="font-mono">{ex.session_utc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="glass-card p-4">
          <h2 className="text-[14px] font-semibold mb-3 flex items-center gap-2">
            <Server size={15} style={{ color: "var(--color-primary)" }} />
            Market Data Provider Health
          </h2>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Status</th>
                  <th>Mode</th>
                </tr>
              </thead>
              <tbody>
                {providers.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{p.notes}</div>
                    </td>
                    <td>
                      <span className={`badge ${p.status === "active" ? "badge-green" : p.status === "planned" ? "badge-purple" : "badge-yellow"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="font-mono text-[11px]">{p.data_mode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
