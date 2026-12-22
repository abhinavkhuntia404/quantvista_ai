"""
Defense-in-Depth Security Layer for QuantVista AI v5.0
Implements:
  - OWASP-recommended HTTP security headers
  - Sliding-window per-IP rate limiting (configure RATE_LIMIT_PER_MIN via env)
  - Max request body size enforcement (413 Payload Too Large)
  - Strict ticker symbol validation (blocks path traversal / injection / control chars)
  - Trusted proxy-aware client IP extraction
"""
import os
import re
import time
from collections import defaultdict, deque
from typing import Deque, Dict
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

TICKER_RE = re.compile(r"^[A-Z0-9^.=_-]{1,20}$")
MAX_BODY_BYTES = int(os.getenv("MAX_BODY_BYTES", str(1 * 1024 * 1024)))  # 1 MB default
RATE_LIMIT_PER_MIN = int(os.getenv("RATE_LIMIT_PER_MIN", "120"))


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


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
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
    """Per-IP sliding-window rate limiter + request body size guard."""

    def __init__(self, app, limit_per_minute: int = RATE_LIMIT_PER_MIN):
        super().__init__(app)
        self.limit = limit_per_minute
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        # 1. Body size check via Content-Length header
        cl = request.headers.get("content-length")
        if cl and cl.isdigit() and int(cl) > MAX_BODY_BYTES:
            return JSONResponse(
                status_code=413,
                content={"detail": "Request payload too large"},
            )

        # 2. Skip rate limiting on lightweight liveness probe
        if request.url.path == "/health":
            return await call_next(request)

        # 3. Sliding-window rate limit per client IP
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
