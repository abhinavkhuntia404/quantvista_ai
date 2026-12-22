"""
Triple-Layer Security + Adaptive Regime Engine Regression Tests
Verifies:
  - Layer 1: OWASP headers, payload cap (413), sliding-window rate limiter (429)
  - Layer 2: WAF query filter (400), JSON Content-Type guard (415), X-Request-ID audit header, ticker regex
  - Layer 3: Constant-time API key helper
  - Adaptive Regime Engine: calendar alignment, adaptive window bounds, regime classification
"""
import math
import pandas as pd
import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from app.main import app
from app.middleware.security import (
    validate_ticker,
    verify_optional_api_key,
    RequestGuardMiddleware,
)
from app.services.adaptive_regime import detect_adaptive_regime


def test_security_headers_and_request_id():
    client = TestClient(app)
    res = client.get("/health")
    assert res.status_code == 200
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("x-frame-options") == "DENY"
    assert res.headers.get("referrer-policy") == "strict-origin-when-cross-origin"
    assert "camera=()" in res.headers.get("permissions-policy", "")
    assert "default-src 'none'" in res.headers.get("content-security-policy", "")
    assert len(res.headers.get("x-request-id", "")) >= 8


@pytest.mark.parametrize("ticker", ["AAPL", "RELIANCE.NS", "TCS.BO", "^NSEI", "BTC-USD", "GC=F"])
def test_validate_ticker_allows_legitimate_symbols(ticker):
    assert validate_ticker(ticker) == ticker


@pytest.mark.parametrize("bad", ["../secret", "..\\win.ini", "AAPL;rm -rf /", "AAPL\x00.csv", "A" * 25, "foo bar"])
def test_validate_ticker_blocks_malicious_inputs(bad):
    with pytest.raises(HTTPException) as exc:
        validate_ticker(bad)
    assert exc.value.status_code == 400


@pytest.mark.parametrize("probe", ["/?q=<script>alert(1)</script>", "/api/osint/lookup?q=union%20select", "/api/health?p=../etc/passwd"])
def test_layer2_waf_blocks_exploit_probes(probe):
    client = TestClient(app)
    res = client.get(probe)
    assert res.status_code == 400


def test_layer2_post_rejects_non_json_415():
    client = TestClient(app)
    res = client.post("/api/quant/options/bs", content=b"spot=100", headers={"Content-Type": "text/plain"})
    assert res.status_code == 415


def test_layer3_optional_api_key_constant_time(monkeypatch):
    monkeypatch.setenv("QUANTVISTA_API_KEY", "super-secret-test-key")
    assert verify_optional_api_key("super-secret-test-key") is True
    assert verify_optional_api_key("wrong-key") is False
    assert verify_optional_api_key("") is False
    monkeypatch.delenv("QUANTVISTA_API_KEY", raising=False)
    assert verify_optional_api_key("") is True


def test_notebook_endpoint_blocks_traversal():
    client = TestClient(app)
    res = client.get("/api/reports/notebook/AAPL;drop-table")
    assert res.status_code == 400


def test_rate_limiter_enforces_429():
    mini = FastAPI()
    mini.add_middleware(RequestGuardMiddleware, limit_per_minute=3)

    @mini.get("/ping")
    async def ping():
        return {"ok": True}

    c = TestClient(mini)
    assert c.get("/ping").status_code == 200
    assert c.get("/ping").status_code == 200
    assert c.get("/ping").status_code == 200
    r4 = c.get("/ping")
    assert r4.status_code == 429
    assert "retry-after" in r4.headers


def test_oversized_payload_rejected_413():
    client = TestClient(app)
    res = client.post(
        "/api/quant/options/bs",
        content=b"x" * (1024 * 1024 + 10),
        headers={"Content-Type": "application/json"},
    )
    assert res.status_code == 413


def test_adaptive_regime_engine_basic():
    dates_a = pd.date_range("2025-01-01", periods=150, freq="B")
    # Offset calendar to verify asynchronous alignment
    dates_b = dates_a.delete([10, 25, 40])
    sa = pd.Series([100.0 + 0.3 * i + 6.0 * math.sin(i / 5.0) for i in range(len(dates_a))], index=dates_a)
    sb = pd.Series([50.0 + 0.15 * i + 3.0 * math.sin(i / 5.0) for i in range(len(dates_b))], index=dates_b)
    res = detect_adaptive_regime(sa, sb, "GC=F", "SI=F")
    assert res["regime"] in ("STABLE", "TRANSITION", "BREAKDOWN")
    assert 0.0 <= res["alignment"]["alignment_confidence"] <= 1.0
    assert -1.0 <= res["adaptive_correlation"] <= 1.0
    assert 15 <= res["adaptive_window_days"] <= 120
