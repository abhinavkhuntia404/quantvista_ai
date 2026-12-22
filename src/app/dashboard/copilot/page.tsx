"use client"

import { useEffect, useState } from "react"
import { Bot, Send, RotateCcw } from "lucide-react"
import { API_BASE } from "@/lib/utils"
import ProvenanceBadge from "@/components/ProvenanceBadge"

interface CopilotStatus {
  ollama_connected: boolean
  openai_compatible_configured?: boolean
  base_url: string
  configured_model: string
  mode: string
  setup_hint?: string
}

interface Citation {
  source: string
  detail: string
}

interface Message {
  role: "user" | "assistant"
  content: string
  mode?: string
  citations?: Citation[]
}

const QUICK_PROMPTS = [
  "Summarize the risk-reward profile and key caveats.",
  "Compare drawdown pain (Ulcer Index & Calmar) vs upside.",
  "What are the 5th, median, and 95th percentile price scenarios?",
]

export default function CopilotPage() {
  const [status, setStatus] = useState<CopilotStatus | null>(null)
  const [ticker, setTicker] = useState("RELIANCE.NS")
  const [prompt, setPrompt] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch(`${API_BASE}/api/copilot/status`)
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null))
  }, [])

  async function sendMessage(text: string) {
    const clean = text.trim()
    if (!clean || loading) return

    const nextHistory = [...messages, { role: "user" as const, content: clean }]
    setMessages(nextHistory)
    setPrompt("")
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/api/copilot/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: clean,
          ticker: ticker.trim() || undefined,
          history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      })
      const data = await res.json()
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "No response returned.",
          mode: data.model_mode,
          citations: data.citations || [],
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Backend API offline. Start FastAPI on port 8000 to query AI Copilot.",
          mode: "offline",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const badgeLabel = status?.openai_compatible_configured
    ? `LLM API · ${status.configured_model}`
    : status?.ollama_connected
    ? `OLLAMA · ${status.configured_model}`
    : "FALLBACK MODE"

  return (
    <div className="p-4 md:p-6 max-w-[1100px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Bot size={19} style={{ color: "var(--color-primary)" }} />
            Local-First &amp; BYO-Key AI Copilot
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Grounded in real Quant Engine + Drawdown tool outputs. Zero telemetry, zero request caps.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`badge ${status?.ollama_connected || status?.openai_compatible_configured ? "badge-green" : "badge-yellow"}`}>
            {badgeLabel}
          </span>
        </div>
      </div>

      {status?.setup_hint && (
        <div className="p-3 rounded-[4px] border text-[12px]" style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
          {status.setup_hint}
        </div>
      )}

      <div className="glass-card p-4 space-y-3">
        <div className="flex flex-wrap items-end gap-3 justify-between">
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Context Ticker (Global or India NSE/BSE)</span>
            <input value={ticker} onChange={(e) => setTicker(e.target.value.toUpperCase())} className="search-input pl-3 font-mono w-48" placeholder="AAPL / RELIANCE.NS" />
          </label>
          <button type="button" onClick={() => setMessages([])} className="btn-secondary text-[11.5px]">
            <RotateCcw size={13} /> Clear thread
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="text-[11.5px] px-2.5 py-1 rounded-[4px] border cursor-pointer"
              style={{ background: "var(--bg-primary)", borderColor: "var(--border)", color: "var(--text-secondary)" }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {messages.length > 0 && (
        <div className="space-y-3">
          {messages.map((m, i) => (
            <section key={i} className="glass-card p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-semibold uppercase tracking-wide" style={{ color: m.role === "user" ? "var(--color-primary)" : "var(--text-secondary)" }}>
                  {m.role === "user" ? "You" : "QuantVista Copilot"}
                </span>
                {m.mode && <span className="badge badge-blue font-mono">{m.mode}</span>}
              </div>
              <pre className="whitespace-pre-wrap text-[12.5px] font-sans leading-relaxed" style={{ color: "var(--text-primary)" }}>
                {m.content}
              </pre>
              {m.citations && m.citations.length > 0 && (
                <div className="pt-2 border-t flex flex-wrap gap-2" style={{ borderColor: "var(--border)" }}>
                  {m.citations.map((c, j) => (
                    <ProvenanceBadge key={j} source={c.source} mode={c.detail} />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          sendMessage(prompt)
        }}
        className="glass-card p-3 flex gap-2"
      >
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={`Ask about ${ticker || "any stock"} risk, drawdowns, or scenarios...`}
          className="search-input pl-3 flex-1"
        />
        <button type="submit" className="btn-primary shrink-0" disabled={loading}>
          <Send size={13} />
          {loading ? "Running..." : "Send"}
        </button>
      </form>
    </div>
  )
}
