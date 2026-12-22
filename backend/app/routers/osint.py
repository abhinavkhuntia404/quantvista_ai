"""
Financial OSINT Router (v5.1)
- Live lawful public-record lookup via GLEIF (CC0 Public Domain, zero API key required)
- Provenance-tracked interactive entity relationship graph
- Strictly corporate / institutional public records only
"""
import re
from datetime import datetime, timezone
from typing import Any, Dict, List
import httpx
from fastapi import APIRouter, HTTPException, Query
from app.services.osint_service import OSINT_SOURCES, REFERENCE_GRAPH

router = APIRouter()

SAFE_QUERY_RE = re.compile(r"^[A-Za-z0-9 .,&()\-]{2,80}$")


def _mark_gleif_active() -> List[Dict[str, Any]]:
    out = []
    for s in OSINT_SOURCES:
        item = dict(s)
        if item["id"] == "gleif":
            item["status"] = "active"
        out.append(item)
    return out


@router.get("/sources")
async def list_osint_sources():
    sources = _mark_gleif_active()
    return {
        "total_sources": len(sources),
        "policy": "Lawful corporate and institutional public records only.",
        "sources": sources,
    }


@router.get("/graph")
async def get_intelligence_graph():
    return REFERENCE_GRAPH


@router.get("/lookup")
async def lookup_entity(q: str = Query(..., min_length=2, max_length=80)):
    """
    Live public-record corporate lookup via GLEIF LEI Registry (free, CC0, no API key).
    Returns entity dossier, source-separated provenance log, timeline, and interactive graph.
    """
    cleaned = q.strip()
    if not SAFE_QUERY_RE.match(cleaned):
        raise HTTPException(status_code=400, detail="Query must be 2-80 safe alphanumeric characters.")

    retrieved_at = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(
                "https://api.gleif.org/api/v1/lei-records",
                params={"filter[entity.legalName]": cleaned, "page[size]": 10},
                headers={"Accept": "application/vnd.api+json", "User-Agent": "QuantVistaAI/5.1"},
            )
            records = res.json().get("data", []) if res.status_code == 200 else []
            # Fallback to fulltext only if exact legal-name filter returns nothing
            if not records:
                res = await client.get(
                    "https://api.gleif.org/api/v1/lei-records",
                    params={"filter[fulltext]": cleaned, "page[size]": 10},
                    headers={"Accept": "application/vnd.api+json", "User-Agent": "QuantVistaAI/5.1"},
                )
                if res.status_code == 200:
                    records = res.json().get("data", [])
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"GLEIF registry unreachable: {type(exc).__name__}")

    if res.status_code != 200 and not records:
        raise HTTPException(status_code=502, detail=f"GLEIF returned HTTP {res.status_code}")

    if not records:
        return {
            "found": False,
            "query": cleaned,
            "source": "GLEIF Public API (CC0)",
            "retrieved_at": retrieved_at,
            "matches": [],
        }

    # Rank corporate/active exact-name matches ahead of sole proprietors
    def _rank_record(rec: Dict[str, Any]) -> tuple:
        ent = rec.get("attributes", {}).get("entity", {})
        nm = (ent.get("legalName") or {}).get("name", "").lower()
        cat = ent.get("category", "")
        st = ent.get("status", "")
        q_low = cleaned.lower()
        return (
            1 if st == "ACTIVE" else 0,
            1 if cat != "SOLE_PROPRIETOR" else 0,
            2 if nm == q_low else (1 if q_low in nm else 0),
            -len(nm),
        )

    records.sort(key=_rank_record, reverse=True)
    top = records[0]
    lei = top.get("id", "")
    attrs = top.get("attributes", {})
    entity = attrs.get("entity", {})
    reg = attrs.get("registration", {})
    legal_addr = entity.get("legalAddress", {})
    hq_addr = entity.get("headquartersAddress", {})
    legal_name = entity.get("legalName", {}).get("name", cleaned)
    jurisdiction = entity.get("jurisdiction", "N/A")
    status = entity.get("status", "UNKNOWN")
    category = entity.get("category", "GENERAL")
    legal_form = (entity.get("legalForm") or {}).get("id") or "N/A"
    reg_auth = (entity.get("registeredAt") or {}).get("id") or "REGISTRY"
    reg_num = entity.get("registeredAs") or "Not disclosed"
    last_update = (reg.get("lastUpdateDate") or retrieved_at)[:10]
    initial_reg = (reg.get("initialRegistrationDate") or "")[:10]
    next_renewal = (reg.get("nextRenewalDate") or "")[:10]
    managing_lou = reg.get("managingLou") or "GLEIF LOU"

    # Build clean graph centered on the verified corporate entity (wide spacing avoids label clipping)
    nodes = [
        {"id": lei, "label": legal_name[:34], "sub": f"{jurisdiction} · LEI {lei[:8]}…", "type": "focus", "x": 450, "y": 200},
        {"id": f"AUTH:{reg_auth}", "label": f"Authority {reg_auth}", "sub": f"Reg #{str(reg_num)[:18]}", "type": "regulator", "x": 450, "y": 54},
        {"id": f"JUR:{jurisdiction}", "label": f"Jurisdiction: {jurisdiction}", "sub": legal_addr.get("city") or "Legal Domicile", "type": "jurisdiction", "x": 115, "y": 200},
        {"id": f"LOU:{managing_lou[:8]}", "label": "GLEIF Managing LOU", "sub": f"LEI Status: {reg.get('status', 'ISSUED')}", "type": "registry", "x": 785, "y": 200},
        {"id": f"HQ:{hq_addr.get('country') or jurisdiction}", "label": f"HQ: {hq_addr.get('city') or hq_addr.get('country') or jurisdiction}", "sub": hq_addr.get("country") or jurisdiction, "type": "location", "x": 270, "y": 345},
        {"id": "GLEIF", "label": "GLEIF Global Index", "sub": "CC0 Public Record", "type": "registry", "x": 630, "y": 345},
    ]

    edges = [
        {
            "source_id": f"AUTH:{reg_auth}",
            "target_id": lei,
            "relationship_type": "REGISTERED_AT",
            "category": "Registry",
            "source": f"GLEIF LEI Record ({lei})",
            "retrieved_at": retrieved_at,
            "confidence": 1.0,
            "verification_status": "VERIFIED_PUBLIC_RECORD",
            "detail": f"Entity '{legal_name}' is registered under authority {reg_auth} with identifier {reg_num}.",
        },
        {
            "source_id": f"JUR:{jurisdiction}",
            "target_id": lei,
            "relationship_type": "LEGAL_DOMICILE",
            "category": "Jurisdiction",
            "source": f"GLEIF LEI Record ({lei})",
            "retrieved_at": retrieved_at,
            "confidence": 1.0,
            "verification_status": "VERIFIED_PUBLIC_RECORD",
            "detail": f"Legal address city: {legal_addr.get('city') or 'N/A'}, country: {legal_addr.get('country') or jurisdiction}.",
        },
        {
            "source_id": lei,
            "target_id": f"LOU:{managing_lou[:8]}",
            "relationship_type": "MANAGED_BY_LOU",
            "category": "Registry",
            "source": "GLEIF Registration Metadata",
            "retrieved_at": retrieved_at,
            "confidence": 1.0,
            "verification_status": "VERIFIED_PUBLIC_RECORD",
            "detail": f"LEI registration status is {reg.get('status', 'ISSUED')}; last updated {last_update}.",
        },
        {
            "source_id": lei,
            "target_id": f"HQ:{hq_addr.get('country') or jurisdiction}",
            "relationship_type": "HEADQUARTERED_IN",
            "category": "Jurisdiction",
            "source": "GLEIF Headquarters Address",
            "retrieved_at": retrieved_at,
            "confidence": 0.95,
            "verification_status": "VERIFIED_PUBLIC_RECORD",
            "detail": f"HQ location: {hq_addr.get('city') or 'N/A'}, {hq_addr.get('country') or jurisdiction}.",
        },
        {
            "source_id": lei,
            "target_id": "GLEIF",
            "relationship_type": "INDEXED_IN",
            "category": "Registry",
            "source": "GLEIF Public API (CC0)",
            "retrieved_at": retrieved_at,
            "confidence": 1.0,
            "verification_status": "VERIFIED_PUBLIC_RECORD",
            "detail": "Public-domain Legal Entity Identifier record retrieved live without credentials.",
        },
    ]

    findings = [
        {
            "status": "VERIFIED FINDING",
            "tone": "positive",
            "source": "GLEIF LEI Registry",
            "date": last_update,
            "text": f"Legal entity '{legal_name}' (LEI: {lei}) confirmed with entity status {status} in jurisdiction {jurisdiction}.",
        },
        {
            "status": "VERIFIED FINDING",
            "tone": "positive",
            "source": f"Registration Authority ({reg_auth})",
            "date": initial_reg or last_update,
            "text": f"Official registry identifier: {reg_num}. Registration status: {reg.get('status', 'ISSUED')}.",
        },
        {
            "status": "PLANNED CONNECTOR",
            "tone": "warning",
            "source": "Sanctions & Litigation Feeds",
            "date": retrieved_at,
            "text": "OpenSanctions, court dockets, and adverse media connectors are not yet enabled on this deployment. No screening claim is made.",
        },
    ]

    timeline = []
    if last_update:
        timeline.append({"date": last_update, "event": "Latest LEI record update confirmed by GLEIF"})
    if next_renewal:
        timeline.append({"date": next_renewal, "event": "Scheduled LEI renewal date"})
    if initial_reg:
        timeline.append({"date": initial_reg, "event": "Initial LEI registration issued"})
    timeline.append({"date": retrieved_at, "event": "Queried live by QuantVista AI OSINT workstation"})

    matches = [
        {
            "lei": r.get("id", ""),
            "name": r.get("attributes", {}).get("entity", {}).get("legalName", {}).get("name", ""),
            "jurisdiction": r.get("attributes", {}).get("entity", {}).get("jurisdiction", ""),
            "status": r.get("attributes", {}).get("entity", {}).get("status", ""),
        }
        for r in records
    ]

    return {
        "found": True,
        "query": cleaned,
        "source": "GLEIF Public API (CC0)",
        "retrieved_at": retrieved_at,
        "entity": {
            "lei": lei,
            "name": legal_name,
            "jurisdiction": jurisdiction,
            "status": status,
            "category": category,
            "legal_form": legal_form,
            "registration_authority": reg_auth,
            "registration_number": str(reg_num),
            "registration_status": reg.get("status", "ISSUED"),
            "last_update": last_update,
            "hq_city": hq_addr.get("city") or legal_addr.get("city") or "N/A",
            "hq_country": hq_addr.get("country") or jurisdiction,
            "legal_address_lines": legal_addr.get("addressLines") or [],
        },
        "findings": findings,
        "timeline": timeline,
        "matches": matches,
        "graph": {"nodes": nodes, "edges": edges},
    }
