"use client"

import { useEffect, useState } from "react"
import { Network, ShieldCheck } from "lucide-react"
import { API_BASE } from "@/lib/utils"

interface OsintSource {
  id: string
  name: string
  category: string
  region: string
  license: string
  status: string
  cadence: string
}

interface GraphEdge {
  source_id: string
  target_id: string
  relationship_type: string
  source: string
  retrieved_at: string
  confidence: number
  verification_status: string
}

export default function OsintPage() {
  const [sources, setSources] = useState<OsintSource[]>([])
  const [edges, setEdges] = useState<GraphEdge[]>([])
  const [guardrails, setGuardrails] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/api/osint/sources`).then((r) => r.json()),
      fetch(`${API_BASE}/api/osint/graph`).then((r) => r.json()),
    ])
      .then(([s, g]) => {
        setSources(s.sources || [])
        setEdges(g.edges || [])
        setGuardrails(g.guardrails || [])
      })
      .catch(() => setError("Backend API offline. Start FastAPI on port 8000 to load OSINT registry."))
  }, [])

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Network size={19} style={{ color: "var(--color-primary)" }} />
            Financial OSINT &amp; Intelligence Graph
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Corporate &amp; institutional public-record registry with provenance-tracked entity relationships.
          </p>
        </div>
        <span className="badge badge-yellow">v5.0 · Illustrative Reference Graph</span>
      </div>

      {error && (
        <div className="p-3 rounded-[4px] border text-[12.5px]" style={{ background: "var(--warning-bg)", color: "var(--warning-ink)", borderColor: "var(--border)" }}>
          {error}
        </div>
      )}

      {guardrails.length > 0 && (
        <section className="glass-card p-4">
          <h2 className="text-[13px] font-semibold mb-2 flex items-center gap-2">
            <ShieldCheck size={15} style={{ color: "var(--accent-green)" }} />
            Responsible-Use Guardrails
          </h2>
          <ul className="list-disc pl-5 text-[12.5px] space-y-1" style={{ color: "var(--text-secondary)" }}>
            {guardrails.map((g) => <li key={g}>{g}</li>)}
          </ul>
        </section>
      )}

      <section className="glass-card p-4">
        <h2 className="text-[14px] font-semibold mb-3">Entity Relationship Edges (Provenance Schema)</h2>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Relationship</th>
                <th>To</th>
                <th>Source</th>
                <th>Retrieved</th>
                <th>Confidence</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {edges.map((e, i) => (
                <tr key={i}>
                  <td className="font-mono font-semibold">{e.source_id}</td>
                  <td><span className="badge badge-blue font-mono">{e.relationship_type}</span></td>
                  <td className="font-mono font-semibold">{e.target_id}</td>
                  <td>{e.source}</td>
                  <td className="font-mono">{e.retrieved_at}</td>
                  <td className="font-mono">{Math.round(e.confidence * 100)}%</td>
                  <td><span className="badge badge-yellow">{e.verification_status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="glass-card p-4">
        <h2 className="text-[14px] font-semibold mb-3">Public-Record Source Registry</h2>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Category</th>
                <th>Region</th>
                <th>License</th>
                <th>Cadence</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.id}>
                  <td className="font-medium">{s.name}</td>
                  <td>{s.category}</td>
                  <td>{s.region}</td>
                  <td className="text-[11.5px]">{s.license}</td>
                  <td className="font-mono text-[11px]">{s.cadence}</td>
                  <td><span className="badge badge-purple">{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
