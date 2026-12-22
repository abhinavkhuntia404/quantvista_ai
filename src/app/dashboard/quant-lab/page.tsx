"use client"

import { useState } from "react"
import { Calculator, LineChart, TrendingDown } from "lucide-react"
import { API_BASE } from "@/lib/utils"
import ProvenanceBadge from "@/components/ProvenanceBadge"

export default function QuantLabPage() {
  const [spot, setSpot] = useState("100")
  const [strike, setStrike] = useState("105")
  const [timeYears, setTimeYears] = useState("0.5")
  const [rate, setRate] = useState("0.05")
  const [volatility, setVolatility] = useState("0.25")
  const [optionType, setOptionType] = useState<"call" | "put">("call")
  const [bsResult, setBsResult] = useState<any>(null)
  const [bsError, setBsError] = useState<string | null>(null)

  const [btTicker, setBtTicker] = useState("AAPL")
  const [shortW, setShortW] = useState("20")
  const [longW, setLongW] = useState("50")
  const [btResult, setBtResult] = useState<any>(null)
  const [btError, setBtError] = useState<string | null>(null)
  const [btLoading, setBtLoading] = useState(false)

  const [ddTicker, setDdTicker] = useState("RELIANCE.NS")
  const [ddResult, setDdResult] = useState<any>(null)
  const [ddError, setDdError] = useState<string | null>(null)
  const [ddLoading, setDdLoading] = useState(false)

  async function runDrawdowns(e: React.FormEvent) {
    e.preventDefault()
    setDdError(null)
    setDdLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/quant/drawdowns/${encodeURIComponent(ddTicker.trim().toUpperCase())}?period=2y&top_n=5`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Drawdown calculation failed")
      setDdResult(data)
    } catch (err: any) {
      setDdError(err.message)
    } finally {
      setDdLoading(false)
    }
  }

  async function runBlackScholes(e: React.FormEvent) {
    e.preventDefault()
    setBsError(null)
    try {
      const res = await fetch(`${API_BASE}/api/quant/options/bs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spot: Number(spot),
          strike: Number(strike),
          time_years: Number(timeYears),
          rate: Number(rate),
          volatility: Number(volatility),
          option_type: optionType,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Pricing failed")
      setBsResult(data)
    } catch (err: any) {
      setBsError(err.message)
    }
  }

  async function runBacktest(e: React.FormEvent) {
    e.preventDefault()
    setBtError(null)
    setBtLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/quant/backtest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticker: btTicker.trim().toUpperCase(),
          short_window: Number(shortW),
          long_window: Number(longW),
          period: "2y",
          initial_capital: 10000,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Backtest failed")
      setBtResult(data)
    } catch (err: any) {
      setBtError(err.message)
    } finally {
      setBtLoading(false)
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-[1440px] mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold flex items-center gap-2">
            <Calculator size={19} style={{ color: "var(--color-primary)" }} />
            Quant Lab — Options &amp; Backtesting Studio
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
            Black-Scholes European option pricing with full Greeks and SMA crossover backtesting vs. buy-and-hold.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ProvenanceBadge source="SciPy / NumPy" mode="glass-box formula" />
          <span className="badge badge-blue">v3.5 · Zero Paywalls</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="glass-card p-5 space-y-4">
          <h2 className="text-[14px] font-semibold">Black-Scholes Pricer &amp; Greeks</h2>
          <form onSubmit={runBlackScholes} className="grid grid-cols-2 gap-3">
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Spot Price</span>
              <input value={spot} onChange={(e) => setSpot(e.target.value)} className="search-input pl-3 font-mono" />
            </label>
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Strike Price</span>
              <input value={strike} onChange={(e) => setStrike(e.target.value)} className="search-input pl-3 font-mono" />
            </label>
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Time (Years)</span>
              <input value={timeYears} onChange={(e) => setTimeYears(e.target.value)} className="search-input pl-3 font-mono" />
            </label>
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Volatility (e.g. 0.25)</span>
              <input value={volatility} onChange={(e) => setVolatility(e.target.value)} className="search-input pl-3 font-mono" />
            </label>
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Risk-Free Rate</span>
              <input value={rate} onChange={(e) => setRate(e.target.value)} className="search-input pl-3 font-mono" />
            </label>
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Type</span>
              <select value={optionType} onChange={(e) => setOptionType(e.target.value as "call" | "put")} className="search-input pl-3">
                <option value="call">Call</option>
                <option value="put">Put</option>
              </select>
            </label>
            <div className="col-span-2">
              <button type="submit" className="btn-primary w-full justify-center">Calculate Price &amp; Greeks</button>
            </div>
          </form>

          {bsError && <p className="text-[12px]" style={{ color: "var(--accent-red)" }}>{bsError}</p>}

          {bsResult && (
            <div className="grid grid-cols-3 gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
              {[
                ["Theoretical Price", bsResult.price],
                ["Delta", bsResult.greeks.delta],
                ["Gamma", bsResult.greeks.gamma],
                ["Theta / Day", bsResult.greeks.theta_per_day],
                ["Vega / 1%", bsResult.greeks.vega_per_1pct],
                ["Rho / 1%", bsResult.greeks.rho_per_1pct],
              ].map(([label, val]) => (
                <div key={String(label)} className="p-2.5 rounded-[4px]" style={{ background: "var(--bg-secondary)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{label}</div>
                  <div className="font-mono font-semibold text-[13px] tabular-nums">{String(val)}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-card p-5 space-y-4">
          <h2 className="text-[14px] font-semibold flex items-center gap-2">
            <LineChart size={15} style={{ color: "var(--color-primary)" }} />
            SMA Crossover Backtester
          </h2>
          <form onSubmit={runBacktest} className="grid grid-cols-3 gap-3">
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Ticker</span>
              <input value={btTicker} onChange={(e) => setBtTicker(e.target.value)} className="search-input pl-3 font-mono" />
            </label>
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Short SMA</span>
              <input value={shortW} onChange={(e) => setShortW(e.target.value)} className="search-input pl-3 font-mono" />
            </label>
            <label className="text-[11.5px] space-y-1">
              <span style={{ color: "var(--text-secondary)" }}>Long SMA</span>
              <input value={longW} onChange={(e) => setLongW(e.target.value)} className="search-input pl-3 font-mono" />
            </label>
            <div className="col-span-3">
              <button type="submit" className="btn-primary w-full justify-center" disabled={btLoading}>
                {btLoading ? "Running Backtest..." : "Run 2Y Backtest ($10,000 Initial)"}
              </button>
            </div>
          </form>

          {btError && <p className="text-[12px]" style={{ color: "var(--accent-red)" }}>{btError}</p>}

          {btResult && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
              {[
                ["Strategy Return", `${btResult.strategy_return_pct}%`],
                ["Buy & Hold", `${btResult.benchmark_return_pct}%`],
                ["Sharpe Ratio", btResult.sharpe_ratio],
                ["Max Drawdown", `${btResult.max_drawdown_pct}%`],
                ["Final Equity", `$${btResult.final_strategy_value}`],
                ["Trades", btResult.trade_count],
              ].map(([label, val]) => (
                <div key={String(label)} className="p-2.5 rounded-[4px]" style={{ background: "var(--bg-secondary)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{label}</div>
                  <div className="font-mono font-semibold text-[13px] tabular-nums">{String(val)}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Drawdown, Recovery, Ulcer Index & Calmar Ratio (Rarely Free) */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold flex items-center gap-2">
              <TrendingDown size={15} style={{ color: "var(--accent-red)" }} />
              Drawdown, Recovery &amp; Tail-Pain Analytics (Ulcer Index &amp; Calmar)
            </h2>
            <p className="text-[11.5px]" style={{ color: "var(--text-secondary)" }}>
              Glass-box formulas: Ulcer Index = sqrt(mean(drawdown_pct²)) · Calmar = CAGR / |Max Drawdown|
            </p>
          </div>
          <ProvenanceBadge source="Yahoo Finance" mode="delayed / EOD" />
        </div>

        <form onSubmit={runDrawdowns} className="flex flex-wrap items-end gap-3">
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Ticker (Global or India NSE/BSE)</span>
            <input value={ddTicker} onChange={(e) => setDdTicker(e.target.value)} className="search-input pl-3 font-mono w-48" />
          </label>
          <button type="submit" className="btn-primary" disabled={ddLoading}>
            {ddLoading ? "Analyzing..." : "Analyze Drawdowns (2Y)"}
          </button>
        </form>

        {ddError && <p className="text-[12px]" style={{ color: "var(--accent-red)" }}>{ddError}</p>}

        {ddResult && (
          <div className="space-y-4 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                ["Max Drawdown", `${ddResult.max_drawdown_pct}%`],
                ["Current Drawdown", `${ddResult.current_drawdown_pct}%`],
                ["CAGR", `${ddResult.cagr_pct}%`],
                ["Ulcer Index", ddResult.ulcer_index],
                ["Calmar Ratio", ddResult.calmar_ratio],
              ].map(([label, val]) => (
                <div key={String(label)} className="p-2.5 rounded-[4px]" style={{ background: "var(--bg-secondary)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{label}</div>
                  <div className="font-mono font-semibold text-[13px] tabular-nums">{String(val)}</div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Peak Date</th>
                    <th>Trough Date</th>
                    <th>Recovery Date</th>
                    <th>Depth</th>
                    <th>Days to Trough</th>
                    <th>Days to Recover</th>
                  </tr>
                </thead>
                <tbody>
                  {ddResult.top_episodes.map((ep: any, i: number) => (
                    <tr key={i}>
                      <td className="font-mono">{ep.peak_date}</td>
                      <td className="font-mono">{ep.trough_date}</td>
                      <td className="font-mono">{ep.recovery_date}</td>
                      <td className="font-mono font-semibold" style={{ color: "var(--accent-red)" }}>{ep.depth_pct}%</td>
                      <td className="font-mono">{ep.days_to_trough}d</td>
                      <td className="font-mono">{ep.days_to_recovery !== null ? `${ep.days_to_recovery}d` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
