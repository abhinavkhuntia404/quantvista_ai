"""
Financial OSINT Router (v5.0) — Public-record source registry & provenance-tracked graph.
"""
from fastapi import APIRouter
from app.services.osint_service import OSINT_SOURCES, REFERENCE_GRAPH

router = APIRouter()


@router.get("/sources")
async def list_osint_sources():
    return {
        "total_sources": len(OSINT_SOURCES),
        "policy": "Lawful corporate and institutional public records only.",
        "sources": OSINT_SOURCES,
    }


@router.get("/graph")
async def get_intelligence_graph():
    return REFERENCE_GRAPH
