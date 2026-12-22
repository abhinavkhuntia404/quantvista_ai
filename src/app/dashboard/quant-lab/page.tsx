"use client"

import { useState } from "react"
import { Calculator, LineChart, TrendingDown } from "lucide-react"
import {
  ResponsiveContainer, LineChart as ReLineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip
} from "recharts"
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

  // Side-by-Side Peer Comparison & Correlation Matrix (Portfolio Visualizer / Koyfin inspired)
  const [peerInput, setPeerInput] = useState("RELIANCE.NS, TCS.NS, INFY.NS")
  const [peerResult, setPeerResult] = useState<any>(null)
  const [peerError, setPeerError] = useState<string | null>(null)
  const [peerLoading, setPeerLoading] = useState(false)

  // Adaptive Cross-Asset Regime & Correlation-Breakdown Detector
  const [regA, setRegA] = useState("RELIANCE.NS")
  const [regB, setRegB] = useState("^NSEI")
  const [regResult, setRegResult] = useState<any>(null)
  const [regError, setRegError] = useState<string | null>(null)
  const [regLoading, setRegLoading] = useState(false)

  // Multi-Model Stochastic Simulation Lab (GBM vs Fat-Tail Student-t vs Historical Bootstrap)
  const [simTicker, setSimTicker] = useState("AAPL")
  const [simDays, setSimDays] = useState("30")
  const [simActive, setSimActive] = useState<"gbm" | "student_t" | "bootstrap">("student_t")
  const [simResult, setSimResult] = useState<any>(null)
  const [simError, setSimError] = useState<string | null>(null)
  const [simLoading, setSimLoading] = useState(false)

  async function runMultiSim(e: React.FormEvent) {
    e.preventDefault()
    setSimError(null)
    setSimLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/quant/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker: simTicker.trim().toUpperCase(), days: Number(simDays) || 30, simulations: 5000, period: "2y", seed: 42 }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Simulation failed")
      setSimResult(data)
    } catch (err: any) {
      setSimError(err.message)
    } finally {
      setSimLoading(false)
    }
  }

  async function runRegime(e: React.FormEvent) {
    e.preventDefault()
    setRegError(null)
    setRegLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/regime/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker_a: regA.trim().toUpperCase(), ticker_b: regB.trim().toUpperCase(), period: "2y" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Regime detection failed")
      setRegResult(data)
    } catch (err: any) {
      setRegError(err.message)
    } finally {
      setRegLoading(false)
    }
  }

  async function runPeerCompare(e: React.FormEvent) {
    e.preventDefault()
    setPeerError(null)
    setPeerLoading(true)
    try {
      const tickers = peerInput.split(",").map((t) => t.trim().toUpperCase()).filter(Boolean)
      const res = await fetch(`${API_BASE}/api/quant/peer-compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tickers, period: "1y" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Peer comparison failed")
      setPeerResult(data)
    } catch (err: any) {
      setPeerError(err.message)
    } finally {
      setPeerLoading(false)
    }
  }

  // Glass-Box DCF Valuation Assumption Inspector (2D WACC x Terminal Growth Sensitivity Matrix)
  const [fcf, setFcf] = useState("100")
  const [waccCenter, setWaccCenter] = useState("10")
  const [growthCenter, setGrowthCenter] = useState("3")
  const [horizonYears, setHorizonYears] = useState("5")
  const [shares, setShares] = useState("10")

  const waccNum = Math.max(2, Number(waccCenter) || 10)
  const growthNum = Math.max(0, Number(growthCenter) || 3)
  const fcfNum = Math.max(0, Number(fcf) || 100)
  const yearsNum = Math.min(15, Math.max(1, Number(horizonYears) || 5))
  const sharesNum = Math.max(0.01, Number(shares) || 10)

  function dcfPerShare(wPct: number, gPct: number): number | null {
    const w = wPct / 100
    const g = gPct / 100
    if (w <= g + 0.002) return null
    let pv = 0
    for (let t = 1; t <= yearsNum; t++) {
      pv += (fcfNum * Math.pow(1 + g, t)) / Math.pow(1 + w, t)
    }
    const tv = (fcfNum * Math.pow(1 + g, yearsNum + 1)) / (w - g)
    const pvTv = tv / Math.pow(1 + w, yearsNum)
    return (pv + pvTv) / sharesNum
  }

  const waccGrid = [waccNum - 2, waccNum - 1, waccNum, waccNum + 1, waccNum + 2].filter((v) => v > 0)
  const growthGrid = [growthNum - 1, growthNum - 0.5, growthNum, growthNum + 0.5, growthNum + 1].filter((v) => v >= 0)
  const baseIntrinsic = dcfPerShare(waccNum, growthNum)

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

      {/* Glass-Box DCF Valuation & 2D Sensitivity Matrix (Zero Black-Box Scores) */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold">
              Glass-Box DCF Valuation &amp; 2D Sensitivity Matrix (WACC × Terminal Growth)
            </h2>
            <p className="text-[11.5px]" style={{ color: "var(--text-secondary)" }}>
              Formula: PV = Σ FCF·(1+g)^t / (1+WACC)^t + Terminal Value / (1+WACC)^N · Editable assumptions, zero black boxes.
            </p>
          </div>
          <ProvenanceBadge source="Client Formula" mode="interactive DCF" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Base FCF ($M)</span>
            <input value={fcf} onChange={(e) => setFcf(e.target.value)} className="search-input pl-3 font-mono" />
          </label>
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>WACC (%)</span>
            <input value={waccCenter} onChange={(e) => setWaccCenter(e.target.value)} className="search-input pl-3 font-mono" />
          </label>
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Growth / Terminal (%)</span>
            <input value={growthCenter} onChange={(e) => setGrowthCenter(e.target.value)} className="search-input pl-3 font-mono" />
          </label>
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Horizon (Years)</span>
            <input value={horizonYears} onChange={(e) => setHorizonYears(e.target.value)} className="search-input pl-3 font-mono" />
          </label>
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Shares (M)</span>
            <input value={shares} onChange={(e) => setShares(e.target.value)} className="search-input pl-3 font-mono" />
          </label>
        </div>

        <div className="p-3 rounded-[4px] border flex flex-wrap items-center justify-between gap-2"
          style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
          <span className="text-[12px]" style={{ color: "var(--text-secondary)" }}>Base Case Implied Fair Value / Share</span>
          <span className="text-[18px] font-mono font-semibold tabular-nums" style={{ color: "var(--color-primary)" }}>
            {baseIntrinsic !== null ? `$${baseIntrinsic.toFixed(2)}` : "Invalid (WACC must exceed g)"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table text-center">
            <thead>
              <tr>
                <th>WACC \ Growth</th>
                {growthGrid.map((g) => (
                  <th key={g} className="text-center font-mono">{g.toFixed(1)}%</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {waccGrid.map((w) => (
                <tr key={w}>
                  <td className="font-mono font-semibold">{w.toFixed(1)}%</td>
                  {growthGrid.map((g) => {
                    const val = dcfPerShare(w, g)
                    const isBase = Math.abs(w - waccNum) < 0.01 && Math.abs(g - growthNum) < 0.01
                    return (
                      <td
                        key={`${w}-${g}`}
                        className="font-mono tabular-nums"
                        style={
                          isBase
                            ? { background: "var(--color-primary-container)", color: "var(--color-primary)", fontWeight: 700 }
                            : undefined
                        }
                      >
                        {val !== null ? `$${val.toFixed(2)}` : "—"}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Side-by-Side Peer Comparison & Correlation Matrix */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold">
              Side-by-Side Peer Comparison &amp; Correlation Matrix (1Y)
            </h2>
            <p className="text-[11.5px]" style={{ color: "var(--text-secondary)" }}>
              Compare return, volatility, Sharpe, max drawdown, Ulcer Index, Calmar, and pairwise correlation across 2–6 global or India tickers.
            </p>
          </div>
          <ProvenanceBadge source="Yahoo Finance" mode="delayed / EOD" />
        </div>

        <form onSubmit={runPeerCompare} className="flex flex-wrap items-end gap-3">
          <label className="text-[11.5px] space-y-1 flex-1 min-w-[240px]">
            <span style={{ color: "var(--text-secondary)" }}>Comma-Separated Tickers (2–6)</span>
            <input value={peerInput} onChange={(e) => setPeerInput(e.target.value)} className="search-input pl-3 font-mono" />
          </label>
          <button type="submit" className="btn-primary" disabled={peerLoading}>
            {peerLoading ? "Comparing..." : "Compare Peers"}
          </button>
        </form>

        {peerError && <p className="text-[12px]" style={{ color: "var(--accent-red)" }}>{peerError}</p>}

        {peerResult && (
          <div className="space-y-4 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ticker</th>
                    <th>Last Price</th>
                    <th>1Y Return</th>
                    <th>Ann. Vol</th>
                    <th>Sharpe</th>
                    <th>Max DD</th>
                    <th>Ulcer</th>
                    <th>Calmar</th>
                  </tr>
                </thead>
                <tbody>
                  {peerResult.stats.map((s: any) => (
                    <tr key={s.ticker}>
                      <td className="font-mono font-semibold">{s.ticker}</td>
                      <td className="font-mono tabular-nums">{s.last_price}</td>
                      <td className="font-mono tabular-nums" style={{ color: s.total_return_pct >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>
                        {s.total_return_pct >= 0 ? "+" : ""}{s.total_return_pct}%
                      </td>
                      <td className="font-mono tabular-nums">{s.annualized_vol_pct}%</td>
                      <td className="font-mono tabular-nums">{s.sharpe_ratio}</td>
                      <td className="font-mono tabular-nums" style={{ color: "var(--accent-red)" }}>{s.max_drawdown_pct}%</td>
                      <td className="font-mono tabular-nums">{s.ulcer_index}</td>
                      <td className="font-mono tabular-nums">{s.calmar_ratio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-[12.5px] font-semibold mb-2">Pairwise Daily Return Correlation Matrix</h3>
              <div className="overflow-x-auto">
                <table className="data-table text-center">
                  <thead>
                    <tr>
                      <th></th>
                      {peerResult.correlation_matrix.labels.map((l: string) => (
                        <th key={l} className="text-center font-mono">{l}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {peerResult.correlation_matrix.labels.map((row: string, i: number) => (
                      <tr key={row}>
                        <td className="font-mono font-semibold">{row}</td>
                        {peerResult.correlation_matrix.values[i].map((val: number, j: number) => {
                          const bg = i === j
                            ? "var(--color-primary-container)"
                            : val >= 0
                            ? `rgba(21,128,61,${Math.min(0.45, Math.abs(val) * 0.4)})`
                            : `rgba(185,28,28,${Math.min(0.45, Math.abs(val) * 0.4)})`
                          return (
                            <td key={j} className="font-mono tabular-nums" style={{ background: bg }}>
                              {val.toFixed(2)}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Adaptive Cross-Asset Regime & Correlation-Breakdown Detector */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold">
              Adaptive Cross-Asset Regime &amp; Correlation-Breakdown Detector
            </h2>
            <p className="text-[11.5px]" style={{ color: "var(--text-secondary)" }}>
              Asynchronous calendar aligner + volatility-scaled dynamic window vs. static 60-day baseline (STABLE / TRANSITION / BREAKDOWN).
            </p>
          </div>
          <ProvenanceBadge source="Adaptive Engine" mode="local draft" />
        </div>

        <form onSubmit={runRegime} className="flex flex-wrap items-end gap-3">
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Series A</span>
            <input value={regA} onChange={(e) => setRegA(e.target.value)} className="search-input pl-3 font-mono w-40" />
          </label>
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Series B</span>
            <input value={regB} onChange={(e) => setRegB(e.target.value)} className="search-input pl-3 font-mono w-40" />
          </label>
          <button type="submit" className="btn-primary" disabled={regLoading}>
            {regLoading ? "Analyzing..." : "Detect Regime"}
          </button>
        </form>

        {regError && <p className="text-[12px]" style={{ color: "var(--accent-red)" }}>{regError}</p>}

        {regResult && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
            {[
              ["Regime", regResult.regime],
              ["Adaptive Window", `${regResult.adaptive_window_days}d`],
              ["Vol Stress Ratio", String(regResult.volatility_stress_ratio)],
              ["Adaptive Corr", String(regResult.adaptive_correlation)],
              ["Corr Z-Score", String(regResult.correlation_z_score)],
              ["Align Confidence", `${Math.round(regResult.alignment.alignment_confidence * 100)}%`],
            ].map(([label, val]) => (
              <div key={String(label)} className="p-2.5 rounded-[4px] border" style={{ background: "var(--bg-primary)", borderColor: "var(--border)" }}>
                <div className="text-[10.5px]" style={{ color: "var(--text-secondary)" }}>{label}</div>
                <div className="font-mono font-semibold text-[12.5px] tabular-nums mt-0.5">{String(val)}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Multi-Model Stochastic Simulation Lab (GBM vs Fat-Tail Student-t vs Bootstrap) */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold">
              Multi-Model Simulation &amp; Status Charts (GBM · Fat-Tail Student-t · Bootstrap)
            </h2>
            <p className="text-[11.5px]" style={{ color: "var(--text-secondary)" }}>
              Compare Gaussian vs. black-swan fat-tail (df=4) vs. empirical bootstrap fan charts, loss probability &amp; 95% CVaR.
            </p>
          </div>
          <ProvenanceBadge source="NumPy / Seed 42" mode="reproducible 5,000 paths" />
        </div>

        <form onSubmit={runMultiSim} className="flex flex-wrap items-end gap-3">
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Ticker</span>
            <input value={simTicker} onChange={(e) => setSimTicker(e.target.value)} className="search-input pl-3 font-mono w-40" />
          </label>
          <label className="text-[11.5px] space-y-1">
            <span style={{ color: "var(--text-secondary)" }}>Horizon (Days)</span>
            <input value={simDays} onChange={(e) => setSimDays(e.target.value)} className="search-input pl-3 font-mono w-28" />
          </label>
          <button type="submit" className="btn-primary" disabled={simLoading}>
            {simLoading ? "Simulating..." : "Run 3-Engine Simulation"}
          </button>
        </form>

        {simError && <p className="text-[12px]" style={{ color: "var(--accent-red)" }}>{simError}</p>}

        {simResult && (
          <div className="space-y-4 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap gap-1.5">
              {(["gbm", "student_t", "bootstrap"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSimActive(k)}
                  className={`px-3 py-1 rounded-[4px] text-[11.5px] border cursor-pointer ${simActive === k ? "font-semibold" : ""}`}
                  style={
                    simActive === k
                      ? { background: "var(--color-primary-container)", color: "var(--color-primary)", borderColor: "var(--color-primary)" }
                      : { background: "var(--bg-card)", color: "var(--text-secondary)", borderColor: "var(--border)" }
                  }
                >
                  {simResult.models[k].model}
                </button>
              ))}
            </div>

            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <ReLineChart data={simResult.models[simActive].fan}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#667085" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#667085" }} domain={["auto", "auto"]} width={55} />
                  <Tooltip />
                  <Line type="monotone" dataKey="p95" name="95th Bull" stroke="#15803d" strokeWidth={2} strokeDasharray="4 4" dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="p50" name="Median" stroke="#315ead" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="p5" name="5th Bear" stroke="#b91c1c" strokeWidth={2} strokeDasharray="4 4" dot={false} isAnimationActive={false} />
                </ReLineChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Engine</th>
                    <th>5th Bear</th>
                    <th>Median</th>
                    <th>95th Bull</th>
                    <th>Prob. Loss</th>
                    <th>Prob. +10%</th>
                    <th>CVaR (95%)</th>
                  </tr>
                </thead>
                <tbody>
                  {(["gbm", "student_t", "bootstrap"] as const).map((k) => {
                    const m = simResult.models[k]
                    return (
                      <tr key={k}>
                        <td className="font-medium">{m.model}</td>
                        <td className="font-mono tabular-nums">{m.p5_bear}</td>
                        <td className="font-mono tabular-nums font-semibold">{m.median_price}</td>
                        <td className="font-mono tabular-nums">{m.p95_bull}</td>
                        <td className="font-mono tabular-nums" style={{ color: "var(--accent-red)" }}>{m.prob_loss_pct}%</td>
                        <td className="font-mono tabular-nums" style={{ color: "var(--accent-green)" }}>{m.prob_gain_10pct}%</td>
                        <td className="font-mono tabular-nums" style={{ color: "var(--accent-red)" }}>{m.cvar_95_pct}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
