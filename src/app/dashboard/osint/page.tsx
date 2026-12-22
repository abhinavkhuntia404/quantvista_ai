"use client"

import { useEffect, useState } from "react"
import {
  Search, Network, ShieldCheck, Download, ArrowRight,
  Building2, FileCheck2, AlertTriangle, RefreshCw
} from "lucide-react"
import { API_BASE } from "@/lib/utils"
import ProvenanceBadge from "@/components/ProvenanceBadge"

interface OsintSource {
  id: string
  name: string
  category: string
  region: string
  license: string
  status: string
  cadence: string
}

interface GraphNode {
  id: string
  label: string
  sub?: string
  type: string
  x: number
  y: number
}

interface GraphEdge {
  source_id: string
  target_id: string
  relationship_type: string
  category?: string
  source: string
  retrieved_at: string
  confidence: number
  verification_status: string
  detail?: string
}

interface Dossier {
  found: boolean
  query: string
  source: string
  retrieved_at: string
  entity?: {
    lei: string
    name: string
    jurisdiction: string
    status: string
    category: string
    legal_form: string
    registration_authority: string
    registration_number: string
    registration_status: string
    last_update: string
    hq_city: string
    hq_country: string
    legal_address_lines: string[]
  }
  findings?: Array<{ status: string; tone: string; source: string; date: string; text: string }>
  timeline?: Array<{ date: string; event: string }>
  matches?: Array<{ lei: string; name: string; jurisdiction: string; status: string }>
  graph?: { nodes: GraphNode[]; edges: GraphEdge[] }
}

const PRESETS = ["Reliance Industries", "NVIDIA Corporation", "Tata Consultancy Services", "Apple Inc"]

export default function OsintPage() {
  const [tab, setTab] = useState<"dossier" | "graph" | "registry">("dossier")
  const [query, setQuery] = useState("Reliance Industries")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dossier, setDossier] = useState<Dossier | null>(null)
  const [sources, setSources] = useState<OsintSource[]>([])
  const [edgeFilter, setEdgeFilter] = useState("All")
  const [selectedEdgeIdx, setSelectedEdgeIdx] = useState(0)

  async function runLookup(target?: string) {
    const q = (target ?? query).trim()
    if (!q) return
    setQuery(q)
    setLoading(true)
    setError(null)
    setSelectedEdgeIdx(0)
    try {
      const res = await fetch(`${API_BASE}/api/osint/lookup?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Lookup failed")
      setDossier(data)
    } catch (e: any) {
      setError(e.message || "Could not reach GLEIF OSINT lookup endpoint.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch(`${API_BASE}/api/osint/sources`)
      .then((r) => r.json())
      .then((d) => setSources(d.sources || []))
      .catch(() => {})
    runLookup("Reliance Industries")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function exportJson(filename: string, payload: unknown) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const nodes = dossier?.graph?.nodes || []
  const allEdges = dossier?.graph?.edges || []
  const visibleEdges = edgeFilter === "All" ? allEdges : allEdges.filter((e) => e.category === edgeFilter)
  const selectedEdge = visibleEdges[selectedEdgeIdx] || visibleEdges[0] || null
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-4">
      {/* Header matching Stitch 05 / 06 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Network size={19} style={{ color: "var(--color-primary)" }} />
            Financial OSINT &amp; Intelligence Graph
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Live public-record corporate intelligence via GLEIF LEI Registry (CC0) with source-separated evidence &amp; provenance graph.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ProvenanceBadge source="GLEIF API" mode="CC0 public record" />
          <button
            type="button"
            disabled={!dossier?.found}
            onClick={() => dossier && exportJson(`QuantVista_OSINT_${dossier.entity?.lei || "dossier"}.json`, dossier)}
            className="btn-secondary text-[12px] disabled:opacity-40"
          >
            <Download size={13} /> {tab === "graph" ? "Export Graph JSON" : "Export Dossier"}
          </button>
        </div>
      </div>

      {/* Search bar matching Stitch 05 */}
      <div className="glass-card p-3 flex flex-col md:flex-row md:items-center gap-2.5">
        <form
          onSubmit={(e) => { e.preventDefault(); runLookup() }}
          className="relative flex-1 flex gap-2"
        >
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-secondary)" }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any legal entity globally (e.g. Reliance, NVIDIA, Tata, Infosys, Apple)..."
              className="search-input pl-9"
            />
          </div>
          <button type="submit" className="btn-primary shrink-0" disabled={loading}>
            {loading ? <RefreshCw size={13} className="animate-spin" /> : <Search size={13} />}
            {loading ? "Querying..." : "Lookup"}
          </button>
        </form>
        <div className="flex items-center gap-1.5 shrink-0">
          {dossier?.entity?.status && (
            <span className="badge badge-green">Registry {dossier.entity.status}</span>
          )}
          <span className="badge badge-yellow">1 Planned Connector</span>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
        <span style={{ color: "var(--text-secondary)" }}>Quick lookup:</span>
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => runLookup(p)}
            className="px-2.5 py-0.5 rounded-[4px] border cursor-pointer"
            style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--text-primary)" }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b" style={{ borderColor: "var(--border)" }}>
        <button onClick={() => setTab("dossier")} className={`tab-btn ${tab === "dossier" ? "active" : ""}`}>
          Financial OSINT Dossier
        </button>
        <button onClick={() => setTab("graph")} className={`tab-btn ${tab === "graph" ? "active" : ""}`}>
          Ownership / Entity Graph ({nodes.length} nodes · {allEdges.length} edges)
        </button>
        <button onClick={() => setTab("registry")} className={`tab-btn ${tab === "registry" ? "active" : ""}`}>
          Public-Record Registry ({sources.length})
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-[4px] border text-[12.5px]" style={{ background: "var(--negative-bg)", color: "var(--negative-ink)", borderColor: "var(--border)" }}>
          {error}
        </div>
      )}

      {/* TAB 1: Stitch 05 — 3-Column Financial OSINT Dossier */}
      {tab === "dossier" && dossier?.found && dossier.entity && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: Entity Profile */}
          <section className="lg:col-span-4 glass-card p-5 space-y-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider mb-1" style={{ color: "var(--text-secondary)" }}>
                {dossier.entity.jurisdiction} · {dossier.entity.registration_authority} · LEI {dossier.entity.lei.slice(0, 10)}…
              </div>
              <h2 className="text-[18px] font-semibold leading-snug">{dossier.entity.name}</h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: "Entity Status", value: dossier.entity.status, cls: "var(--accent-green)" },
                { label: "Reg. Status", value: dossier.entity.registration_status, cls: "var(--color-primary)" },
                { label: "Jurisdiction", value: dossier.entity.jurisdiction, cls: "var(--text-primary)" },
                { label: "Last Updated", value: dossier.entity.last_update, cls: "var(--text-primary)" },
              ].map((m) => (
                <div key={m.label} className="p-3 rounded-[4px] border" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{m.label}</div>
                  <div className="text-[13px] font-semibold font-mono mt-0.5" style={{ color: m.cls }}>{m.value}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t text-[12px]" style={{ borderColor: "var(--border)" }}>
              <div className="font-semibold flex items-center gap-1.5">
                <Building2 size={14} style={{ color: "var(--color-primary)" }} />
                Registered Record Identifiers
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: "var(--text-secondary)" }}>Full LEI</span>
                <span className="font-mono text-[11px] break-all text-right">{dossier.entity.lei}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: "var(--text-secondary)" }}>Registry ID</span>
                <span className="font-mono text-right">{dossier.entity.registration_number}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: "var(--text-secondary)" }}>HQ Location</span>
                <span className="text-right">{dossier.entity.hq_city}, {dossier.entity.hq_country}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: "var(--text-secondary)" }}>Category</span>
                <span className="font-mono text-right">{dossier.entity.category}</span>
              </div>
            </div>
          </section>

          {/* Middle Column: Evidence & Provenance Log */}
          <section className="lg:col-span-5 glass-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Evidence &amp; Provenance Log</h2>
              <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Source-Separated</span>
            </div>

            <div className="space-y-2.5">
              {(dossier.findings || []).map((f, i) => {
                const isPos = f.tone === "positive"
                return (
                  <div
                    key={i}
                    className="p-3.5 rounded-[4px] border space-y-1"
                    style={{
                      background: isPos ? "var(--positive-bg)" : "var(--warning-bg)",
                      borderColor: isPos ? "rgba(21,128,61,0.22)" : "rgba(180,83,9,0.25)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="font-semibold flex items-center gap-1" style={{ color: isPos ? "var(--positive-ink)" : "var(--warning-ink)" }}>
                        {isPos ? <FileCheck2 size={12} /> : <AlertTriangle size={12} />}
                        {f.status}
                      </span>
                      <span style={{ color: "var(--text-secondary)" }}>{f.source} · {f.date}</span>
                    </div>
                    <p className="text-[12.5px] leading-relaxed" style={{ color: "var(--text-primary)" }}>{f.text}</p>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Right Column: Investigation Timeline */}
          <section className="lg:col-span-3 glass-card p-5 space-y-3 flex flex-col">
            <h2 className="text-[14px] font-semibold">Investigation Timeline</h2>
            <div className="space-y-3 flex-1">
              {(dossier.timeline || []).map((t, i) => (
                <div key={i} className="pl-3 border-l-2 space-y-0.5" style={{ borderColor: "var(--color-primary)" }}>
                  <div className="text-[11px] font-mono" style={{ color: "var(--color-primary)" }}>{t.date}</div>
                  <div className="text-[12px]" style={{ color: "var(--text-primary)" }}>{t.event}</div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setTab("graph")}
              className="text-[12px] font-medium inline-flex items-center gap-1 pt-2 border-t cursor-pointer"
              style={{ color: "var(--color-primary)", borderColor: "var(--border)" }}
            >
              Open in Intelligence Graph <ArrowRight size={13} />
            </button>
          </section>
        </div>
      )}

      {/* TAB 2: Stitch 06 — Interactive Intelligence Graph */}
      {tab === "graph" && dossier?.found && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <section className="lg:col-span-8 glass-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[13px] font-semibold">
                Focus: {dossier.entity?.name} <span className="font-normal font-mono text-[11.5px]" style={{ color: "var(--text-secondary)" }}>· {nodes.length} nodes · {visibleEdges.length} verified edges</span>
              </div>
              <div className="flex gap-1">
                {["All", "Registry", "Jurisdiction"].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => { setEdgeFilter(f); setSelectedEdgeIdx(0) }}
                    className={`px-2.5 py-1 rounded-[4px] text-[11.5px] border cursor-pointer ${edgeFilter === f ? "font-semibold" : ""}`}
                    style={
                      edgeFilter === f
                        ? { background: "var(--color-primary-container)", color: "var(--color-primary)", borderColor: "var(--color-primary)" }
                        : { background: "var(--bg-card)", color: "var(--text-secondary)", borderColor: "var(--border)" }
                    }
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[4px] border overflow-hidden" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
              <svg viewBox="0 0 720 380" className="w-full h-auto block">
                {/* Edges */}
                {visibleEdges.map((e, i) => {
                  const src = nodeMap.get(e.source_id)
                  const tgt = nodeMap.get(e.target_id)
                  if (!src || !tgt) return null
                  const isSelected = selectedEdge === e
                  const mx = (src.x + tgt.x) / 2
                  const my = (src.y + tgt.y) / 2
                  return (
                    <g key={i} className="cursor-pointer" onClick={() => setSelectedEdgeIdx(i)}>
                      <line
                        x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
                        stroke={isSelected ? "#315ead" : "#94a3b8"}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                      <rect x={mx - 48} y={my - 10} width="96" height="20" rx="4" fill="#ffffff" stroke={isSelected ? "#315ead" : "#e5e9f0"} />
                      <text x={mx} y={my + 4} textAnchor="middle" fontSize="9.5" fontFamily="Fragment Mono, monospace" fill={isSelected ? "#315ead" : "#475569"}>
                        {e.relationship_type.replaceAll("_", " ")}
                      </text>
                    </g>
                  )
                })}

                {/* Nodes */}
                {nodes.map((n) => {
                  const isFocus = n.type === "focus"
                  const stroke = isFocus ? "#315ead" : n.type === "regulator" ? "#15803d" : "#cbd5e1"
                  const fill = isFocus ? "#edf0ff" : "#ffffff"
                  return (
                    <g key={n.id}>
                      <rect x={n.x - 86} y={n.y - 26} width="172" height="52" rx="6" fill={fill} stroke={stroke} strokeWidth={isFocus ? 2 : 1.25} />
                      <text x={n.x} y={n.y - 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="#172033">
                        {n.label.length > 24 ? `${n.label.slice(0, 23)}…` : n.label}
                      </text>
                      <text x={n.x} y={n.y + 13} textAnchor="middle" fontSize="9.5" fontFamily="Fragment Mono, monospace" fill="#667085">
                        {n.sub || n.type}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
            <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Click any connecting edge to inspect its source evidence and verification status.</p>
          </section>

          {/* Right Panel: Selected Edge Inspector */}
          <aside className="lg:col-span-4 glass-card p-5 space-y-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Selected Edge</div>
              {selectedEdge ? (
                <h2 className="text-[14px] font-semibold mt-1">
                  {nodeMap.get(selectedEdge.source_id)?.label} → {nodeMap.get(selectedEdge.target_id)?.label}
                </h2>
              ) : (
                <p className="text-[12.5px] mt-1" style={{ color: "var(--text-secondary)" }}>No edge selected.</p>
              )}
            </div>

            {selectedEdge && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-[4px] border" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
                    <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Relationship</div>
                    <div className="text-[12px] font-mono font-semibold mt-0.5">{selectedEdge.relationship_type}</div>
                  </div>
                  <div className="p-3 rounded-[4px] border" style={{ background: "var(--positive-bg)", borderColor: "rgba(21,128,61,0.22)" }}>
                    <div className="text-[11px]" style={{ color: "var(--positive-ink)" }}>Verification</div>
                    <div className="text-[11.5px] font-semibold mt-0.5" style={{ color: "var(--positive-ink)" }}>Verified Record</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-[4px] border space-y-1.5 text-[12px]" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
                  <div className="font-mono text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    Source: {selectedEdge.source} · {selectedEdge.retrieved_at}
                  </div>
                  <p className="leading-relaxed" style={{ color: "var(--text-primary)" }}>{selectedEdge.detail}</p>
                  <div className="font-mono text-[11px] pt-1" style={{ color: "var(--color-primary)" }}>
                    Confidence: {Math.round(selectedEdge.confidence * 100)}%
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {/* TAB 3: Public-Record Source Registry */}
      {tab === "registry" && (
        <section className="glass-card p-4 space-y-3">
          <div className="flex items-center gap-2 text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            <ShieldCheck size={15} style={{ color: "var(--accent-green)" }} />
            Corporate &amp; institutional public records only. No private-person surveillance or automated fuzzy-name sanctions matching.
          </div>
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
                    <td>
                      <span className={`badge ${s.status === "active" ? "badge-green" : "badge-purple"}`}>{s.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {dossier && !dossier.found && (
        <div className="glass-card p-6 text-center text-[13px]" style={{ color: "var(--text-secondary)" }}>
          No matching legal entity found in GLEIF for <strong>{dossier.query}</strong>. Try a full corporate name (e.g. &quot;NVIDIA Corporation&quot; or &quot;Reliance Industries&quot;).
        </div>
      )}
    </div>
  )
}
