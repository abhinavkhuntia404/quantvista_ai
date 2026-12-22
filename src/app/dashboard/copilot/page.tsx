"use client"

import { useEffect, useState } from "react"
import { Bot, Send, RotateCcw, Laptop, Server } from "lucide-react"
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
  const [backendStatus, setBackendStatus] = useState<CopilotStatus | null>(null)
  const [localOllamaUrl, setLocalOllamaUrl] = useState("http://localhost:11434")
  const [localOllamaModel, setLocalOllamaModel] = useState("qwen2.5:7b-instruct")
  const [localModels, setLocalModels] = useState<string[]>([])
  const [localConnected, setLocalConnected] = useState(false)
  const [ticker, setTicker] = useState("RELIANCE.NS")
  const [prompt, setPrompt] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  // Check backend status
  useEffect(() => {
    fetch(`${API_BASE}/api/copilot/status`)
      .then((r) => r.json())
      .then(setBackendStatus)
      .catch(() => setBackendStatus(null))
  }, [])

  // Probe user's own free local Ollama directly from browser (works on live Vercel!)
  async function probeLocalOllama() {
    try {
      const res = await fetch(`${localOllamaUrl.replace(/\/$/, "")}/api/tags`, {
        signal: AbortSignal.timeout(2000),
      })
      if (res.ok) {
        const data = await res.json()
        const names: string[] = (data.models || []).map((m: any) => m.name).filter(Boolean)
        setLocalModels(names)
        if (names.length > 0 && !names.includes(localOllamaModel)) {
          setLocalOllamaModel(names[0])
        }
        setLocalConnected(true)
        return
      }
    } catch {
      // Expected if Ollama isn't running or CORS isn't allowed yet
    }
    setLocalConnected(false)
  }

  useEffect(() => {
    probeLocalOllama()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function sendMessage(text: string) {
    const clean = text.trim()
    if (!clean || loading) return

    const nextHistory = [...messages, { role: "user" as const, content: clean }]
    setMessages(nextHistory)
    setPrompt("")
    setLoading(true)

    try {
      // 1. Always fetch grounded quantitative snapshot from backend (zero hallucinated numbers)
      let groundingText = ""
      const citations: Citation[] = []

      if (ticker.trim()) {
        try {
          const [analysisRes, ddRes] = await Promise.all([
            fetch(`${API_BASE}/api/analysis/full/${encodeURIComponent(ticker.trim().toUpperCase())}?days=30`),
            fetch(`${API_BASE}/api/quant/drawdowns/${encodeURIComponent(ticker.trim().toUpperCase())}?period=2y&top_n=3`),
          ])
          if (analysisRes.ok) {
            const a = await analysisRes.json()
            const fpr = a.future_price_range || {}
            const risk = a.risk_score || {}
            groundingText += `\n[Quant Engine — ${ticker.toUpperCase()}, Yahoo Finance delayed/EOD]: current=${a.current_price}, median=${fpr.median_price}, p5=${fpr.percentile_5}, p95=${fpr.percentile_95}, prob_up=${fpr.prob_increase}, risk=${risk.total_score}/100 (${risk.category}).`
            citations.push({ source: "Quant Engine", detail: `${ticker.toUpperCase()} Monte Carlo & Risk (delayed/EOD)` })
          }
          if (ddRes.ok) {
            const d = await ddRes.json()
            groundingText += `\n[Drawdown Lab]: max_dd=${d.max_drawdown_pct}%, current_dd=${d.current_drawdown_pct}%, ulcer=${d.ulcer_index}, calmar=${d.calmar_ratio}.`
            citations.push({ source: "Drawdown Lab", detail: `${ticker.toUpperCase()} Ulcer Index & Calmar` })
          }
        } catch {
          // Proceed gracefully even if ticker grounding fails
        }
      }

      // 2. If user's browser reaches local Ollama directly, run 100% free local LLM inference!
      if (localConnected) {
        const res = await fetch(`${localOllamaUrl.replace(/\/$/, "")}/api/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: localOllamaModel,
            stream: false,
            prompt:
              `You are QuantVista AI Copilot, a transparent open-source quantitative research assistant. ` +
              `Never invent stock prices. Base your answer strictly on the grounded data below.\n` +
              `${groundingText}\n\nUser: ${clean}\nAssistant:`,
          }),
        })
        if (res.ok) {
          const data = await res.json()
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: data.response || "No response returned from local Ollama.",
              mode: `browser_ollama · ${localOllamaModel}`,
              citations,
            },
          ])
          return
        }
      }

      // 3. Otherwise delegate to backend (hosted OpenAI-compatible API, backend Ollama, or grounded fallback)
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
          citations: data.citations || citations,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Could not reach backend API or local Ollama.",
          mode: "offline",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const activeModeBadge = localConnected
    ? { label: `LOCAL OLLAMA · ${localOllamaModel}`, cls: "badge-green" }
    : backendStatus?.openai_compatible_configured
    ? { label: `LLM API · ${backendStatus.configured_model}`, cls: "badge-green" }
    : backendStatus?.ollama_connected
    ? { label: `BACKEND OLLAMA · ${backendStatus.configured_model}`, cls: "badge-green" }
    : { label: "FALLBACK MODE (GROUNDED)", cls: "badge-yellow" }

  return (
    <div className="p-4 md:p-6 max-w-[1100px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Bot size={19} style={{ color: "var(--color-primary)" }} />
            Free Live AI Copilot (Browser → Local Ollama)
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Connects straight from your browser to your own free local Ollama — zero cloud GPU costs, zero telemetry, grounded in real QuantVista metrics.
          </p>
        </div>
        <span className={`badge ${activeModeBadge.cls}`}>{activeModeBadge.label}</span>
      </div>

      {/* Live Local Ollama Connection Card */}
      <section className="glass-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold flex items-center gap-2">
            <Laptop size={15} style={{ color: "var(--color-primary)" }} />
            Local Ollama Bridge (works live on Vercel)
          </h2>
          <span className={`badge ${localConnected ? "badge-green" : "badge-purple"}`}>
            {localConnected ? "Connected directly" : "Not detected"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Ollama Endpoint</span>
            <input value={localOllamaUrl} onChange={(e) => setLocalOllamaUrl(e.target.value)} className="search-input pl-3 font-mono" />
          </label>
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Model</span>
            {localModels.length > 0 ? (
              <select value={localOllamaModel} onChange={(e) => setLocalOllamaModel(e.target.value)} className="search-input pl-3 font-mono">
                {localModels.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            ) : (
              <input value={localOllamaModel} onChange={(e) => setLocalOllamaModel(e.target.value)} className="search-input pl-3 font-mono" />
            )}
          </label>
          <div className="flex items-end">
            <button type="button" onClick={probeLocalOllama} className="btn-secondary w-full justify-center">
              <Server size={13} /> Test Local Connection
            </button>
          </div>
        </div>

        {!localConnected && (
          <p className="text-[11.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Run free Ollama on your PC and allow the live website to connect:
            <code className="block mt-1 p-2 rounded-[4px] font-mono text-[11px]" style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}>
              $env:OLLAMA_ORIGINS=&quot;https://quantvista-kappa.vercel.app,http://localhost:3000&quot;; ollama serve
            </code>
          </p>
        )}
      </section>

      <div className="glass-card p-4 space-y-3">
        <div className="flex flex-wrap items-end gap-3 justify-between">
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Context Ticker (Global or India NSE/BSE)</span>
            <input value={ticker} onChange={(e) => setTicker(e.target.value.toUpperCase())} className="search-input pl-3 font-mono w-48" placeholder="AAPL / RELIANCE.NS" />
          </label>
          <button type="button" onClick={() => setMessages([])} disabled={messages.length === 0} className="btn-secondary text-[11.5px] disabled:opacity-40 disabled:cursor-not-allowed">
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
