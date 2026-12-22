"""
Multi-Provider AI Copilot Service (v4.0+)
Supports:
  1. Local Ollama (OLLAMA_BASE_URL / OLLAMA_MODEL) — 100% free, zero telemetry
  2. Any OpenAI-compatible API (LLM_BASE_URL / LLM_API_KEY / LLM_MODEL — e.g. Groq, OpenRouter, vLLM, LM Studio)
  3. Honest deterministic fallback grounded in real QuantVista outputs (never fabricates prices)
"""
import os
from typing import Dict, Any, Optional, List
import httpx

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:7b-instruct")

LLM_BASE_URL = os.getenv("LLM_BASE_URL", "").rstrip("/")
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_MODEL = os.getenv("LLM_MODEL", "llama-3.1-8b-instant")


async def check_ai_status() -> Dict[str, Any]:
    # 1. Check OpenAI-compatible hosted/self-hosted endpoint first if configured
    if LLM_BASE_URL and LLM_API_KEY:
        return {
            "ollama_connected": False,
            "openai_compatible_configured": True,
            "base_url": LLM_BASE_URL,
            "configured_model": LLM_MODEL,
            "available_models": [LLM_MODEL],
            "mode": "openai_compatible",
        }

    # 2. Check local Ollama instance
    try:
        async with httpx.AsyncClient(timeout=2.0) as client:
            res = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            if res.status_code == 200:
                models = [m.get("name", "") for m in res.json().get("models", [])]
                return {
                    "ollama_connected": True,
                    "openai_compatible_configured": False,
                    "base_url": OLLAMA_BASE_URL,
                    "configured_model": OLLAMA_MODEL,
                    "available_models": models,
                    "mode": "ollama_local",
                }
    except Exception:
        pass

    return {
        "ollama_connected": False,
        "openai_compatible_configured": False,
        "base_url": OLLAMA_BASE_URL,
        "configured_model": OLLAMA_MODEL,
        "available_models": [],
        "mode": "deterministic_fallback",
        "setup_hint": (
            f"Run Ollama locally (`ollama pull {OLLAMA_MODEL}`) OR set "
            "LLM_BASE_URL + LLM_API_KEY + LLM_MODEL (Groq / OpenRouter / vLLM / LM Studio) for live LLM reasoning."
        ),
    }


def _build_grounding(
    context_ticker: Optional[str],
    quant_context: Optional[Dict[str, Any]],
    drawdown_context: Optional[Dict[str, Any]],
) -> tuple[str, List[Dict[str, str]]]:
    citations: List[Dict[str, str]] = []
    parts = [
        "You are QuantVista AI Copilot, a transparent open-source financial research assistant.",
        "Never fabricate live stock prices or claim certainty about future returns.",
        "Clearly distinguish model outputs from verified market facts and cite the tool outputs below.",
    ]

    if context_ticker and quant_context:
        fpr = quant_context.get("future_price_range", {})
        risk = quant_context.get("risk_score", {})
        var_95 = quant_context.get("var", {})
        parts.append(
            f"\n[Quant Engine — {context_ticker}, Yahoo Finance delayed/EOD]: "
            f"current_price={quant_context.get('current_price')}, "
            f"median_price={fpr.get('median_price')}, "
            f"p5={fpr.get('percentile_5')}, p95={fpr.get('percentile_95')}, "
            f"prob_increase={fpr.get('prob_increase')}, "
            f"risk_score={risk.get('total_score')}/100 ({risk.get('category')}), "
            f"var_95_hist={var_95.get('historical_var_pct')}."
        )
        citations.append({
            "source": "QuantVista Quant Engine",
            "detail": f"Monte Carlo, VaR & Risk Score for {context_ticker} (delayed/EOD)",
        })

    if context_ticker and drawdown_context:
        parts.append(
            f"\n[Drawdown Analytics — {context_ticker}]: "
            f"max_drawdown={drawdown_context.get('max_drawdown_pct')}%, "
            f"current_drawdown={drawdown_context.get('current_drawdown_pct')}%, "
            f"ulcer_index={drawdown_context.get('ulcer_index')}, "
            f"calmar_ratio={drawdown_context.get('calmar_ratio')}."
        )
        citations.append({
            "source": "Quant Lab Drawdown Engine",
            "detail": f"Peak-to-trough, Ulcer Index & Calmar Ratio for {context_ticker}",
        })

    return "\n".join(parts), citations


async def generate_copilot_reply(
    prompt: str,
    context_ticker: Optional[str] = None,
    quant_context: Optional[Dict[str, Any]] = None,
    drawdown_context: Optional[Dict[str, Any]] = None,
    history: Optional[List[Dict[str, str]]] = None,
) -> Dict[str, Any]:
    status = await check_ai_status()
    system_prompt, citations = _build_grounding(context_ticker, quant_context, drawdown_context)

    # 1. OpenAI-compatible endpoint (Groq / OpenRouter / vLLM / LM Studio)
    if status.get("openai_compatible_configured"):
        messages = [{"role": "system", "content": system_prompt}]
        for msg in (history or [])[-6:]:
            role = msg.get("role", "user")
            if role in ("user", "assistant") and msg.get("content"):
                messages.append({"role": role, "content": msg["content"]})
        messages.append({"role": "user", "content": prompt})

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(
                    f"{LLM_BASE_URL}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {LLM_API_KEY}",
                        "Content-Type": "application/json",
                    },
                    json={"model": LLM_MODEL, "messages": messages, "temperature": 0.2},
                )
                if res.status_code == 200:
                    data = res.json()
                    content = data["choices"][0]["message"]["content"].strip()
                    return {
                        "reply": content,
                        "model_mode": "openai_compatible",
                        "model": LLM_MODEL,
                        "citations": citations,
                    }
        except Exception:
            pass

    # 2. Local Ollama
    if status.get("ollama_connected"):
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(
                    f"{OLLAMA_BASE_URL}/api/generate",
                    json={
                        "model": OLLAMA_MODEL,
                        "prompt": f"{system_prompt}\n\nUser: {prompt}\nAssistant:",
                        "stream": False,
                    },
                )
                if res.status_code == 200:
                    return {
                        "reply": res.json().get("response", "").strip(),
                        "model_mode": "ollama_local",
                        "model": OLLAMA_MODEL,
                        "citations": citations,
                    }
        except Exception:
            pass

    # 3. Honest deterministic fallback grounded in real tool outputs
    if context_ticker and quant_context:
        fpr = quant_context.get("future_price_range", {})
        risk = quant_context.get("risk_score", {})
        prob = fpr.get("prob_increase")
        prob_str = f"{prob * 100:.1f}%" if isinstance(prob, (int, float)) else "N/A"
        dd_line = ""
        if drawdown_context:
            dd_line = (
                f"- Max Drawdown: {drawdown_context.get('max_drawdown_pct')}% | "
                f"Ulcer Index: {drawdown_context.get('ulcer_index')} | "
                f"Calmar: {drawdown_context.get('calmar_ratio')}\n"
            )
        reply = (
            f"[Deterministic Fallback — no live LLM configured]\n\n"
            f"Grounded quantitative snapshot for {context_ticker} (delayed/EOD):\n"
            f"- Current Price: {quant_context.get('current_price', 'N/A')}\n"
            f"- Monte Carlo Range (5th / Median / 95th): "
            f"{fpr.get('percentile_5', 'N/A')} / {fpr.get('median_price', 'N/A')} / {fpr.get('percentile_95', 'N/A')}\n"
            f"- Probability of Positive Return: {prob_str}\n"
            f"- Composite Risk Score: {risk.get('total_score', 'N/A')}/100 ({risk.get('category', 'N/A')})\n"
            f"{dd_line}\n"
            f"Enable full LLM reasoning locally via `ollama pull {OLLAMA_MODEL}` or by setting "
            f"`LLM_BASE_URL` + `LLM_API_KEY` + `LLM_MODEL` in your environment."
        )
    else:
        reply = (
            f"[Deterministic Fallback — no live LLM configured]\n\n"
            f"Provide a ticker symbol (e.g. AAPL, RELIANCE.NS) to inspect grounded quantitative outputs, "
            f"or connect Ollama locally (`ollama pull {OLLAMA_MODEL}`) / an OpenAI-compatible API key."
        )

    return {
        "reply": reply,
        "model_mode": "deterministic_fallback",
        "model": None,
        "citations": citations,
    }


# Backwards-compatible alias
check_ollama_status = check_ai_status
