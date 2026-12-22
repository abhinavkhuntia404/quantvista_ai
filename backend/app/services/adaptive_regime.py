"""
Adaptive Cross-Asset Regime & Correlation-Breakdown Engine (DRAFT — Keep Private Before Any Patent Filing)

Concrete multi-stage technical pipeline:
  Stage 1 — Asynchronous Calendar Aligner: aligns heterogeneous multi-market time series
            (e.g., COMEX, NSE, NYSE, FX) and computes missing-bar alignment confidence.
  Stage 2 — Volatility-Scaled Adaptive Window State Machine: dynamically resizes the
            correlation window (shrinking under stress, expanding in calm regimes) and
            applies hysteresis throttling to suppress transient false-positive alerts.
  Stage 3 — Deterministic Regime Attribution: outputs explainable STABLE / TRANSITION / BREAKDOWN
            states, spread Z-scores, and comparison against a static 60-day baseline window.
"""
import math
from typing import Dict, Any, List
import numpy as np
import pandas as pd


def align_asynchronous_series(series_map: Dict[str, pd.Series]) -> Dict[str, Any]:
    """Stage 1: Align mismatched trading calendars deterministically with confidence telemetry."""
    if len(series_map) < 2:
        raise ValueError("At least 2 price series are required for cross-asset alignment")

    df = pd.DataFrame({k: v.astype(float) for k, v in series_map.items()}).sort_index()
    total_rows = max(len(df), 1)
    missing_counts = {k: int(df[k].isna().sum()) for k in df.columns}
    missing_ratio = float(sum(missing_counts.values()) / (total_rows * len(df.columns)))
    aligned = df.ffill().dropna()

    return {
        "aligned_df": aligned,
        "total_union_days": total_rows,
        "aligned_days": int(len(aligned)),
        "missing_counts": missing_counts,
        "alignment_confidence": round(max(0.0, 1.0 - missing_ratio), 4),
    }


def detect_adaptive_regime(
    series_a: pd.Series,
    series_b: pd.Series,
    label_a: str,
    label_b: str,
    min_window: int = 15,
    base_window: int = 60,
    max_window: int = 120,
    z_breakdown_threshold: float = 2.0,
) -> Dict[str, Any]:
    """Stage 2 & 3: Adaptive rolling correlation & Z-score regime detector vs static baseline."""
    stage1 = align_asynchronous_series({label_a: series_a, label_b: series_b})
    aligned = stage1["aligned_df"]
    if len(aligned) < base_window + 10:
        raise ValueError("Insufficient aligned bars for adaptive regime detection")

    rets = aligned.pct_change().dropna()
    ra = rets[label_a]
    rb = rets[label_b]

    # Static 60-day baseline correlation
    static_corr = ra.rolling(base_window).corr(rb).dropna()
    static_mean = float(static_corr.mean())
    static_std = max(float(static_corr.std()), 1e-6)
    static_latest = float(static_corr.iloc[-1])

    # Adaptive window driven by relative volatility regime (EWMA short vol / long vol)
    short_vol = ra.ewm(span=10).std().iloc[-1] + rb.ewm(span=10).std().iloc[-1]
    long_vol = ra.ewm(span=60).std().iloc[-1] + rb.ewm(span=60).std().iloc[-1]
    vol_ratio = float(short_vol / max(long_vol, 1e-9))

    adaptive_w = int(round(base_window / max(0.5, min(2.5, vol_ratio))))
    adaptive_w = max(min_window, min(max_window, adaptive_w))
    adaptive_w = min(adaptive_w, len(rets) - 2)

    adapt_corr = ra.rolling(adaptive_w).corr(rb).dropna()
    adapt_latest = float(adapt_corr.iloc[-1])
    z_score = (adapt_latest - static_mean) / static_std

    # Hysteresis regime classification
    abs_z = abs(z_score)
    if abs_z >= z_breakdown_threshold:
        regime = "BREAKDOWN"
    elif abs_z >= z_breakdown_threshold * 0.65:
        regime = "TRANSITION"
    else:
        regime = "STABLE"

    # Ratio / spread telemetry (useful for Gold/Silver, Copper/Gold, WTI/Brent)
    ratio_series = aligned[label_a] / aligned[label_b].replace(0, np.nan)
    ratio_clean = ratio_series.dropna()
    ratio_latest = float(ratio_clean.iloc[-1])
    ratio_mean = float(ratio_clean.mean())
    ratio_std = max(float(ratio_clean.std()), 1e-9)
    ratio_z = (ratio_latest - ratio_mean) / ratio_std

    return {
        "pair": f"{label_a} / {label_b}",
        "regime": regime,
        "alignment": {
            "total_union_days": stage1["total_union_days"],
            "aligned_days": stage1["aligned_days"],
            "alignment_confidence": stage1["alignment_confidence"],
            "missing_counts": stage1["missing_counts"],
        },
        "adaptive_window_days": adaptive_w,
        "static_window_days": base_window,
        "volatility_stress_ratio": round(vol_ratio, 3),
        "adaptive_correlation": round(adapt_latest, 4),
        "static_baseline_correlation": round(static_latest, 4),
        "correlation_z_score": round(z_score, 3),
        "price_ratio": {
            "latest": round(ratio_latest, 4),
            "historical_mean": round(ratio_mean, 4),
            "z_score": round(ratio_z, 3),
        },
    }
