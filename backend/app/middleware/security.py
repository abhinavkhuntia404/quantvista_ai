"""
Triple-Layer Defense-in-Depth Security Middleware for QuantVista AI v5.1
Layer 1: Perimeter — OWASP HTTP headers, HSTS, CSP, payload size cap (413), sliding-window IP rate limit (429)
Layer 2: Input/WAF — Query-string injection/traversal/XSS filter (400), JSON Content-Type guard (415), X-Request-ID audit header, strict ticker regex
Layer 3: Runtime/Auth — Optional constant-time API-key verification (hmac.compare_digest) when QUANTVISTA_API_KEY is set
"""
import hmac
import os
import re
import time
import uuid
from collections import defaultdict, deque
from typing import Deque, Dict
from urllib.parse import unquote
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

TICKER_RE = re.compile(r"^[A-Z0-9^.=_-]{1,20}$")
MAX_BODY_BYTES = int(os.getenv("MAX_BODY_BYTES", str(1 * 1024 * 1024)))  # 1 MB
RATE_LIMIT_PER_MIN = int(os.getenv("RATE_LIMIT_PER_MIN", "120"))

# Layer 2: Lightweight WAF signatures for obvious exploit probes in query/path
SUSPICIOUS_PATTERNS = (
    "<script",
    "javascript:",
    "../",
    "..\\",
    "union select",
    "drop table",
    "or 1=1",
    "\x00",
    "%00",
)


def validate_ticker(ticker: str) -> str:
    """Strictly validate ticker symbols to prevent path traversal, SSRF, or injection."""
    cleaned = (ticker or "").strip().upper()
    if ".." in cleaned or "/" in cleaned or "\\" in cleaned or "\x00" in cleaned:
        raise HTTPException(status_code=400, detail="Invalid ticker symbol")
    if not TICKER_RE.match(cleaned):
        raise HTTPException(
            status_code=400,
            detail="Ticker must be 1-20 characters matching [A-Z0-9^.=_-]",
        )
    return cleaned


def verify_optional_api_key(provided_key: str) -> bool:
    """Layer 3: Constant-time API key check (active only when QUANTVISTA_API_KEY env var is set)."""
    expected = os.getenv("QUANTVISTA_API_KEY", "").strip()
    if not expected:
        return True
    if not provided_key:
        return False
    return hmac.compare_digest(provided_key.strip(), expected)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Layer 1: OWASP headers + Layer 2: Audit X-Request-ID correlation token."""

    async def dispatch(self, request: Request, call_next):
        req_id = request.headers.get("x-request-id") or uuid.uuid4().hex[:16]
        response = await call_next(request)
        response.headers["X-Request-ID"] = req_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=()"
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        response.headers["Cross-Origin-Resource-Policy"] = "cross-origin"
        response.headers["X-XSS-Protection"] = "0"
        if request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https":
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        if not request.url.path.startswith("/docs") and not request.url.path.startswith("/redoc"):
            response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        return response


class RequestGuardMiddleware(BaseHTTPMiddleware):
    """Layer 1 (Rate/Size) + Layer 2 (WAF/Content-Type) + Layer 3 (Optional API Key)."""

    def __init__(self, app, limit_per_minute: int = RATE_LIMIT_PER_MIN):
        super().__init__(app)
        self.limit = limit_per_minute
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        # Layer 1a: Payload size guard
        cl = request.headers.get("content-length")
        if cl and cl.isdigit() and int(cl) > MAX_BODY_BYTES:
            return JSONResponse(status_code=413, content={"detail": "Request payload too large"})

        # Layer 2a: Lightweight WAF scan across decoded path & query string
        raw_target = unquote(f"{request.url.path}?{request.url.query}").lower()
        if any(sig in raw_target for sig in SUSPICIOUS_PATTERNS):
            return JSONResponse(status_code=400, content={"detail": "Request blocked by security filter"})

        # Layer 2b: Enforce JSON Content-Type on POST endpoints
        if request.method == "POST":
            ctype = (request.headers.get("content-type") or "").lower()
            if ctype and "application/json" not in ctype:
                return JSONResponse(status_code=415, content={"detail": "Content-Type must be application/json"})

        # Skip rate limit & API key check on lightweight health probe
        if request.url.path == "/health":
            return await call_next(request)

        # Layer 3: Optional API key protection when QUANTVISTA_API_KEY is configured
        if os.getenv("QUANTVISTA_API_KEY", "").strip():
            key = request.headers.get("x-api-key", "")
            if not verify_optional_api_key(key):
                return JSONResponse(status_code=401, content={"detail": "Invalid or missing API key"})

        # Layer 1b: Sliding-window rate limiter per client IP
        forwarded = request.headers.get("x-forwarded-for", "")
        client_ip = forwarded.split(",")[0].strip() if forwarded else (request.client.host if request.client else "unknown")
        now = time.monotonic()
        window_start = now - 60.0
        bucket = self._hits[client_ip]
        while bucket and bucket[0] < window_start:
            bucket.popleft()

        if len(bucket) >= self.limit:
            retry_after = max(1, int(60 - (now - bucket[0])))
            return JSONResponse(
                status_code=429,
                headers={"Retry-After": str(retry_after)},
                content={"detail": "Rate limit exceeded. Please retry shortly."},
            )

        bucket.append(now)
        return await call_next(request)
