"""
Unit tests for Quant Lab (v3.5), Providers (v2.5), and OSINT registry (v5.0).
Run with: cd backend && pytest
"""
import math
import pandas as pd
from app.services.quant_lab import (
    black_scholes_greeks,
    sma_crossover_backtest,
    stress_test_scenarios,
    drawdown_recovery_analytics,
    multi_model_simulation,
)
from app.services.market_data.registry import get_provider_health
from app.services.osint_service import OSINT_SOURCES, REFERENCE_GRAPH
from app.services.copilot_service import _build_grounding


def _sample_price_df(n: int = 120) -> pd.DataFrame:
    dates = pd.date_range("2025-01-01", periods=n, freq="B")
    # Synthetic deterministic wave with upward drift to trigger drawdown & crossover
    prices = [100.0 + 0.25 * i + 8.0 * math.sin(i / 6.0) for i in range(n)]
    return pd.DataFrame({"Close": prices}, index=dates)


def test_black_scholes_call_basic():
    res = black_scholes_greeks(spot=100, strike=100, time_years=1.0, rate=0.05, volatility=0.2, option_type="call")
    assert res["price"] > 0
    assert 0.5 < res["greeks"]["delta"] < 0.75
    assert res["greeks"]["gamma"] > 0
    assert res["greeks"]["vega_per_1pct"] > 0


def test_black_scholes_put_call_parity():
    s, k, t, r, v = 100.0, 105.0, 0.5, 0.05, 0.25
    call = black_scholes_greeks(s, k, t, r, v, "call")["price"]
    put = black_scholes_greeks(s, k, t, r, v, "put")["price"]
    lhs = call - put
    rhs = s - k * math.exp(-r * t)
    assert abs(lhs - rhs) < 1e-2


def test_sma_crossover_backtest():
    df = _sample_price_df(140)
    res = sma_crossover_backtest(df, short_window=10, long_window=30, initial_capital=10000.0)
    assert res["final_strategy_value"] > 0
    assert res["final_benchmark_value"] > 0
    assert len(res["equity_curve"]) > 0
    assert res["trade_count"] >= 1


def test_stress_test_scenarios():
    df = _sample_price_df(100)
    res = stress_test_scenarios(df["Close"], ticker="TEST")
    assert res["ticker"] == "TEST"
    assert res["annualized_ewma_vol_pct"] >= 0
    assert len(res["scenarios"]) == 6


def test_drawdown_recovery_analytics():
    df = _sample_price_df(140)
    res = drawdown_recovery_analytics(df["Close"], ticker="TEST", top_n=5)
    assert res["max_drawdown_pct"] <= 0
    assert res["ulcer_index"] >= 0
    assert "ulcer_index" in res["formula_notes"]
    assert "calmar_ratio" in res["formula_notes"]
    assert len(res["top_episodes"]) >= 1


def test_provider_health_catalog():
    health = get_provider_health()
    assert health["primary_provider"] in ("yahoo", "fmp")
    assert health["total_catalog"] >= 5
    assert health["active_count"] >= 1


def test_osint_registry_and_graph_provenance():
    assert len(OSINT_SOURCES) >= 5
    for edge in REFERENCE_GRAPH["edges"]:
        assert "source" in edge
        assert "retrieved_at" in edge
        assert "confidence" in edge
        assert "verification_status" in edge


def test_copilot_grounding_citations():
    system_prompt, citations = _build_grounding(
        "RELIANCE.NS",
        {"current_price": 2942.8, "future_price_range": {"median_price": 3020.0, "prob_increase": 0.58}, "risk_score": {"total_score": 44, "category": "Moderate"}, "var": {"historical_var_pct": 0.021}},
        {"max_drawdown_pct": -14.2, "current_drawdown_pct": -2.1, "ulcer_index": 5.4, "calmar_ratio": 1.12},
    )
    assert "RELIANCE.NS" in system_prompt
    assert "ulcer_index=5.4" in system_prompt
    assert len(citations) == 2


def test_multi_model_simulation_engines():
    df = _sample_price_df(120)
    res = multi_model_simulation(df["Close"], ticker="TEST", days=20, simulations=500, seed=42)
    assert set(res["models"].keys()) == {"gbm", "student_t", "bootstrap"}
    for m in res["models"].values():
        assert m["p5_bear"] <= m["median_price"] <= m["p95_bull"]
        assert len(m["fan"]) == 21
        assert 0.0 <= m["prob_loss_pct"] <= 100.0
