"""
QuantVista AI v5.0 — Reproducible Accuracy & Latency Benchmark Suite
Runs in-process against the actual FastAPI app and SciPy/NumPy engines (zero fabricated metrics).
Run: cd backend && python scripts/run_benchmarks.py
"""
import json
import math
import time
import statistics
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pandas as pd
import numpy as np
from fastapi.testclient import TestClient

from app.main import app
from app.services.quant_lab import (
    black_scholes_greeks,
    sma_crossover_backtest,
    stress_test_scenarios,
    drawdown_recovery_analytics,
)
from app.services.quant_engine import QuantEngine


def _bench(fn, runs: int = 20):
    times_ms = []
    for _ in range(runs):
        t0 = time.perf_counter()
        fn()
        times_ms.append((time.perf_counter() - t0) * 1000.0)
    times_ms.sort()
    p50 = statistics.median(times_ms)
    p95 = times_ms[min(len(times_ms) - 1, int(len(times_ms) * 0.95))]
    return {
        "runs": runs,
        "min_ms": round(min(times_ms), 3),
        "p50_ms": round(p50, 3),
        "p95_ms": round(p95, 3),
        "max_ms": round(max(times_ms), 3),
    }


def main():
    # Synthetic deterministic 2-year daily price series (~504 trading days)
    np.random.seed(42)
    dates = pd.date_range("2024-01-01", periods=504, freq="B")
    log_rets = np.random.normal(0.0005, 0.015, size=504)
    prices = 100.0 * np.exp(np.cumsum(log_rets))
    closes = pd.Series(prices, index=dates, name="Close")
    df = pd.DataFrame({"Close": closes})

    # 1. Analytical Accuracy Verification (Black-Scholes Put-Call Parity + Hull Reference)
    # Classic Hull example: S=42, K=40, T=0.5, r=0.10, sigma=0.20 => Call ~= 4.7594, Put ~= 0.8086
    hull_call = black_scholes_greeks(42.0, 40.0, 0.5, 0.10, 0.20, "call")
    hull_put = black_scholes_greeks(42.0, 40.0, 0.5, 0.10, 0.20, "put")
    parity_err = abs((hull_call["price"] - hull_put["price"]) - (42.0 - 40.0 * math.exp(-0.10 * 0.5)))

    accuracy = {
        "hull_call_computed": hull_call["price"],
        "hull_call_reference": 4.7594,
        "hull_call_abs_err": round(abs(hull_call["price"] - 4.7594), 6),
        "hull_put_computed": hull_put["price"],
        "hull_put_reference": 0.8086,
        "hull_put_abs_err": round(abs(hull_put["price"] - 0.8086), 6),
        "put_call_parity_abs_err": round(parity_err, 6),
    }

    # 2. Quant Engine Latency Benchmarks
    engine = QuantEngine(closes, ticker="BENCH")
    compute_benchmarks = {
        "black_scholes_greeks": _bench(lambda: black_scholes_greeks(100, 105, 0.5, 0.05, 0.25, "call"), runs=100),
        "monte_carlo_10k_30d": _bench(lambda: engine.monte_carlo_simulation(days=30, simulations=10000), runs=10),
        "sma_crossover_backtest_2y": _bench(lambda: sma_crossover_backtest(df, 20, 50, 10000.0), runs=30),
        "drawdown_ulcer_calmar_2y": _bench(lambda: drawdown_recovery_analytics(closes, "BENCH", 5), runs=30),
        "stress_test_scenarios_2y": _bench(lambda: stress_test_scenarios(closes, "BENCH"), runs=50),
    }

    # 3. FastAPI In-Process Endpoint Latency Benchmarks
    client = TestClient(app)
    api_benchmarks = {
        "GET /health": _bench(lambda: client.get("/health"), runs=30),
        "GET /api/providers/health": _bench(lambda: client.get("/api/providers/health"), runs=30),
        "GET /api/markets/overview": _bench(lambda: client.get("/api/markets/overview"), runs=30),
        "GET /api/osint/sources": _bench(lambda: client.get("/api/osint/sources"), runs=30),
        "POST /api/quant/options/bs": _bench(
            lambda: client.post("/api/quant/options/bs", json={"spot": 100, "strike": 105, "time_years": 0.5, "rate": 0.05, "volatility": 0.25, "option_type": "call"}),
            runs=30,
        ),
        "GET /api/reports/notebook/AAPL": _bench(lambda: client.get("/api/reports/notebook/AAPL"), runs=20),
    }

    report = {
        "accuracy": accuracy,
        "compute_benchmarks_ms": compute_benchmarks,
        "api_benchmarks_ms": api_benchmarks,
    }
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
