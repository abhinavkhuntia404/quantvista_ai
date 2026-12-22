"""
Quant Lab Service (v3.5)
- Black-Scholes European option pricing & Greeks (delta, gamma, theta, vega, rho)
- SMA crossover strategy backtester vs buy-and-hold benchmark
- Historical shock stress tests
"""
import math
from typing import Dict, Any
import numpy as np
import pandas as pd
from scipy.stats import norm


def black_scholes_greeks(
    spot: float,
    strike: float,
    time_years: float,
    rate: float,
    volatility: float,
    option_type: str = "call",
) -> Dict[str, Any]:
    if spot <= 0 or strike <= 0 or time_years <= 0 or volatility <= 0:
        raise ValueError("spot, strike, time_years, and volatility must be strictly positive")

    opt = option_type.lower()
    if opt not in ("call", "put"):
        raise ValueError("option_type must be 'call' or 'put'")

    sqrt_t = math.sqrt(time_years)
    d1 = (math.log(spot / strike) + (rate + 0.5 * volatility ** 2) * time_years) / (volatility * sqrt_t)
    d2 = d1 - volatility * sqrt_t

    pdf_d1 = norm.pdf(d1)
    disc = math.exp(-rate * time_years)

    if opt == "call":
        price = spot * norm.cdf(d1) - strike * disc * norm.cdf(d2)
        delta = norm.cdf(d1)
        theta = (-(spot * pdf_d1 * volatility) / (2 * sqrt_t) - rate * strike * disc * norm.cdf(d2)) / 365.0
        rho = (strike * time_years * disc * norm.cdf(d2)) / 100.0
    else:
        price = strike * disc * norm.cdf(-d2) - spot * norm.cdf(-d1)
        delta = norm.cdf(d1) - 1.0
        theta = (-(spot * pdf_d1 * volatility) / (2 * sqrt_t) + rate * strike * disc * norm.cdf(-d2)) / 365.0
        rho = (-strike * time_years * disc * norm.cdf(-d2)) / 100.0

    gamma = pdf_d1 / (spot * volatility * sqrt_t)
    vega = (spot * pdf_d1 * sqrt_t) / 100.0

    return {
        "option_type": opt,
        "spot": round(spot, 4),
        "strike": round(strike, 4),
        "time_years": round(time_years, 4),
        "risk_free_rate": round(rate, 4),
        "volatility": round(volatility, 4),
        "price": round(float(price), 4),
        "d1": round(float(d1), 4),
        "d2": round(float(d2), 4),
        "greeks": {
            "delta": round(float(delta), 4),
            "gamma": round(float(gamma), 6),
            "theta_per_day": round(float(theta), 4),
            "vega_per_1pct": round(float(vega), 4),
            "rho_per_1pct": round(float(rho), 4),
        },
    }


def sma_crossover_backtest(
    df: pd.DataFrame,
    short_window: int = 20,
    long_window: int = 50,
    initial_capital: float = 10000.0,
) -> Dict[str, Any]:
    if short_window >= long_window:
        raise ValueError("short_window must be less than long_window")
    if len(df) < long_window + 5:
        raise ValueError("Not enough historical rows for the selected moving-average windows")

    data = df[["Close"]].copy().dropna()
    data["sma_short"] = data["Close"].rolling(short_window).mean()
    data["sma_long"] = data["Close"].rolling(long_window).mean()
    data["signal"] = (data["sma_short"] > data["sma_long"]).astype(int)
    data["position"] = data["signal"].shift(1).fillna(0)
    data["market_ret"] = data["Close"].pct_change().fillna(0)
    data["strategy_ret"] = data["position"] * data["market_ret"]
    data["trades"] = data["position"].diff().abs().fillna(0)

    data["strategy_eq"] = initial_capital * (1 + data["strategy_ret"]).cumprod()
    data["benchmark_eq"] = initial_capital * (1 + data["market_ret"]).cumprod()

    valid = data.iloc[long_window:].copy()
    strat_total = float(valid["strategy_eq"].iloc[-1] / initial_capital - 1)
    bench_total = float(valid["benchmark_eq"].iloc[-1] / initial_capital - 1)

    std_ret = float(valid["strategy_ret"].std())
    sharpe = (float(valid["strategy_ret"].mean()) / std_ret) * math.sqrt(252) if std_ret > 0 else 0.0

    cum_max = valid["strategy_eq"].cummax()
    drawdown = (valid["strategy_eq"] / cum_max) - 1.0
    max_dd = float(drawdown.min())

    # Downsample curve to <= 120 points for fast frontend rendering
    step = max(1, len(valid) // 120)
    sampled = valid.iloc[::step]
    curve = [
        {
            "date": idx.strftime("%Y-%m-%d"),
            "strategy": round(float(row["strategy_eq"]), 2),
            "benchmark": round(float(row["benchmark_eq"]), 2),
        }
        for idx, row in sampled.iterrows()
    ]

    return {
        "short_window": short_window,
        "long_window": long_window,
        "initial_capital": initial_capital,
        "final_strategy_value": round(float(valid["strategy_eq"].iloc[-1]), 2),
        "final_benchmark_value": round(float(valid["benchmark_eq"].iloc[-1]), 2),
        "strategy_return_pct": round(strat_total * 100, 2),
        "benchmark_return_pct": round(bench_total * 100, 2),
        "sharpe_ratio": round(sharpe, 3),
        "max_drawdown_pct": round(max_dd * 100, 2),
        "trade_count": int(valid["trades"].sum()),
        "equity_curve": curve,
    }


def stress_test_scenarios(closes: pd.Series, ticker: str) -> Dict[str, Any]:
    prices = closes.dropna()
    returns = prices.pct_change().dropna()
    last_price = float(prices.iloc[-1])
    daily_vol = float(returns.std())
    ewma_var = float(returns.ewm(alpha=0.06, adjust=False).var().iloc[-1])
    ewma_vol_annual = math.sqrt(ewma_var * 252)

    scenarios = [
        {"name": "Mild Pullback (-5%)", "shock_pct": -5.0, "projected_price": round(last_price * 0.95, 2)},
        {"name": "Correction (-10%)", "shock_pct": -10.0, "projected_price": round(last_price * 0.90, 2)},
        {"name": "Severe Drawdown (-20%)", "shock_pct": -20.0, "projected_price": round(last_price * 0.80, 2)},
        {"name": "2-Sigma Daily Drop", "shock_pct": round(-2 * daily_vol * 100, 2), "projected_price": round(last_price * (1 - 2 * daily_vol), 2)},
        {"name": "3-Sigma Tail Event", "shock_pct": round(-3 * daily_vol * 100, 2), "projected_price": round(last_price * (1 - 3 * daily_vol), 2)},
        {"name": "Upside Rally (+10%)", "shock_pct": 10.0, "projected_price": round(last_price * 1.10, 2)},
    ]

    return {
        "ticker": ticker.upper(),
        "current_price": round(last_price, 2),
        "annualized_ewma_vol_pct": round(ewma_vol_annual * 100, 2),
        "daily_vol_pct": round(daily_vol * 100, 2),
        "scenarios": scenarios,
    }


def drawdown_recovery_analytics(closes: pd.Series, ticker: str, top_n: int = 5) -> Dict[str, Any]:
    """
    Compute underwater drawdown curve, top-N drawdown episodes (peak, trough, recovery, depth, duration),
    Ulcer Index, and Calmar Ratio — transparent glass-box formulas rarely free on retail platforms.
    """
    prices = closes.dropna()
    if len(prices) < 20:
        raise ValueError("Not enough price history to compute drawdown analytics")

    running_max = prices.cummax()
    dd = (prices / running_max) - 1.0
    max_dd = float(dd.min())

    # Ulcer Index = sqrt(mean((drawdown_pct)^2))
    dd_pct = dd * 100.0
    ulcer_index = math.sqrt(float((dd_pct ** 2).mean()))

    # Annualized return & Calmar Ratio
    total_years = max((prices.index[-1] - prices.index[0]).days / 365.25, 0.01)
    cagr = (float(prices.iloc[-1]) / float(prices.iloc[0])) ** (1.0 / total_years) - 1.0
    calmar = cagr / abs(max_dd) if max_dd < 0 else 0.0

    # Extract distinct drawdown episodes
    episodes = []
    in_dd = False
    peak_date = prices.index[0]
    trough_date = prices.index[0]
    trough_val = 0.0

    for dt, val in dd.items():
        if val < 0 and not in_dd:
            in_dd = True
            trough_date = dt
            trough_val = float(val)
        elif val < 0 and in_dd:
            if float(val) < trough_val:
                trough_val = float(val)
                trough_date = dt
        elif val == 0 and in_dd:
            episodes.append({
                "peak_date": peak_date.strftime("%Y-%m-%d"),
                "trough_date": trough_date.strftime("%Y-%m-%d"),
                "recovery_date": dt.strftime("%Y-%m-%d"),
                "depth_pct": round(trough_val * 100, 2),
                "days_to_trough": int((trough_date - peak_date).days),
                "days_to_recovery": int((dt - trough_date).days),
                "recovered": True,
            })
            in_dd = False
            peak_date = dt
        elif val == 0 and not in_dd:
            peak_date = dt

    if in_dd:
        episodes.append({
            "peak_date": peak_date.strftime("%Y-%m-%d"),
            "trough_date": trough_date.strftime("%Y-%m-%d"),
            "recovery_date": "Ongoing",
            "depth_pct": round(trough_val * 100, 2),
            "days_to_trough": int((trough_date - peak_date).days),
            "days_to_recovery": None,
            "recovered": False,
        })

    episodes.sort(key=lambda e: e["depth_pct"])

    return {
        "ticker": ticker.upper(),
        "max_drawdown_pct": round(max_dd * 100, 2),
        "cagr_pct": round(cagr * 100, 2),
        "ulcer_index": round(ulcer_index, 2),
        "calmar_ratio": round(calmar, 3),
        "current_drawdown_pct": round(float(dd.iloc[-1]) * 100, 2),
        "formula_notes": {
            "ulcer_index": "sqrt(mean(drawdown_pct^2))",
            "calmar_ratio": "CAGR / |Max Drawdown|",
        },
        "top_episodes": episodes[:top_n],
    }


def multi_model_simulation(
    closes: pd.Series,
    ticker: str,
    days: int = 30,
    simulations: int = 5000,
    seed: int = 42,
) -> Dict[str, Any]:
    """
    Side-by-side 3-engine stochastic simulation rarely offered free on retail platforms:
      1. Standard GBM (Normal / Gaussian)
      2. Fat-Tail Student-t (df=4, captures black-swan crash kurtosis)
      3. Historical Bootstrap (resamples actual empirical log returns)
    """
    prices = closes.dropna()
    log_rets = np.log(prices / prices.shift(1)).dropna().values
    if len(log_rets) < 30:
        raise ValueError("Need at least 30 historical returns for multi-model simulation")

    s0 = float(prices.iloc[-1])
    mu = float(np.mean(log_rets))
    sigma = float(np.std(log_rets))
    rng = np.random.default_rng(seed)

    # 1. Standard GBM
    z_norm = rng.standard_normal((days, simulations))
    gbm_paths = s0 * np.exp(np.cumsum((mu - 0.5 * sigma ** 2) + sigma * z_norm, axis=0))

    # 2. Fat-Tail Student-t (df=4, variance-scaled to match empirical sigma)
    df_t = 4.0
    scale_t = sigma * math.sqrt((df_t - 2.0) / df_t)
    z_t = rng.standard_t(df=df_t, size=(days, simulations))
    t_paths = s0 * np.exp(np.cumsum((mu - 0.5 * sigma ** 2) + scale_t * z_t, axis=0))

    # 3. Historical Bootstrap
    idx = rng.integers(0, len(log_rets), size=(days, simulations))
    bs_rets = log_rets[idx]
    bs_paths = s0 * np.exp(np.cumsum(bs_rets, axis=0))

    def _summarize(name: str, paths: np.ndarray) -> Dict[str, Any]:
        term = paths[-1]
        p5 = float(np.percentile(term, 5))
        p25 = float(np.percentile(term, 25))
        p50 = float(np.percentile(term, 50))
        p75 = float(np.percentile(term, 75))
        p95 = float(np.percentile(term, 95))
        var95_cut = np.percentile(term, 5)
        tail_losses = term[term <= var95_cut]
        cvar95_pct = float((np.mean(tail_losses) / s0 - 1.0) * 100.0) if len(tail_losses) else 0.0

        fan = [{"day": 0, "p5": round(s0, 2), "p50": round(s0, 2), "p95": round(s0, 2)}]
        for d in range(days):
            step = paths[d]
            fan.append({
                "day": d + 1,
                "p5": round(float(np.percentile(step, 5)), 2),
                "p50": round(float(np.percentile(step, 50)), 2),
                "p95": round(float(np.percentile(step, 95)), 2),
            })

        return {
            "model": name,
            "median_price": round(p50, 2),
            "p5_bear": round(p5, 2),
            "p25": round(p25, 2),
            "p75": round(p75, 2),
            "p95_bull": round(p95, 2),
            "prob_loss_pct": round(float(np.mean(term < s0) * 100.0), 1),
            "prob_gain_10pct": round(float(np.mean(term >= s0 * 1.10) * 100.0), 1),
            "cvar_95_pct": round(cvar95_pct, 2),
            "fan": fan,
        }

    return {
        "ticker": ticker.upper(),
        "current_price": round(s0, 2),
        "days": days,
        "simulations": simulations,
        "seed": seed,
        "models": {
            "gbm": _summarize("Standard GBM (Normal)", gbm_paths),
            "student_t": _summarize("Fat-Tail Student-t (df=4)", t_paths),
            "bootstrap": _summarize("Historical Bootstrap", bs_paths),
        },
    }
