"""
Security Regression Tests for QuantVista AI v5.0
Verifies OWASP headers, path-traversal/injection rejection, oversized payload guards, and rate limiting.
"""
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from app.main import app
from app.middleware.security import validate_ticker, RequestGuardMiddleware
from fastapi import FastAPI


def test_security_headers_present():
    client = TestClient(app)
    res = client.get("/health")
    assert res.status_code == 200
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("x-frame-options") == "DENY"
    assert res.headers.get("referrer-policy") == "strict-origin-when-cross-origin"
    assert "camera=()" in res.headers.get("permissions-policy", "")
    assert "default-src 'none'" in res.headers.get("content-security-policy", "")


@pytest.mark.parametrize("ticker", ["AAPL", "RELIANCE.NS", "TCS.BO", "^NSEI", "BTC-USD", "GC=F"])
def test_validate_ticker_allows_legitimate_symbols(ticker):
    assert validate_ticker(ticker) == ticker


@pytest.mark.parametrize("bad", ["../secret", "..\\win.ini", "AAPL;rm -rf /", "AAPL\x00.csv", "A" * 25, "foo bar"])
def test_validate_ticker_blocks_malicious_inputs(bad):
    with pytest.raises(HTTPException) as exc:
        validate_ticker(bad)
    assert exc.value.status_code == 400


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
