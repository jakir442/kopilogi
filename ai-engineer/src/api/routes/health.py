"""Root, health, and readiness endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Request

from src.api.config import APISettings
from src.api.dependencies import get_settings
from src.api.exceptions import ServiceUnavailableError
from src.api.schemas import HealthResponse, ReadyResponse

router = APIRouter(tags=["Health & Readiness"])


@router.get("/", response_model=HealthResponse)
def root(settings: APISettings = Depends(get_settings)) -> HealthResponse:
    return HealthResponse(status="ok", service=settings.app_name, environment=settings.app_env)


@router.get("/health", response_model=HealthResponse)
def health(settings: APISettings = Depends(get_settings)) -> HealthResponse:
    return HealthResponse(status="healthy", service=settings.app_name, environment=settings.app_env)


@router.get("/ready", response_model=ReadyResponse)
def readiness(
    request: Request,
    settings: APISettings = Depends(get_settings),
) -> ReadyResponse:
    cls_svc = getattr(request.app.state, "classification_service", None)
    rec_svc = getattr(request.app.state, "recommendation_service", None)
    chat_svc = getattr(request.app.state, "chat_service", None)

    if cls_svc is None or rec_svc is None or chat_svc is None:
        raise ServiceUnavailableError("Komponen inti layanan AI belum siap.")

    emb_backend = chat_svc.assistant.embedding_index.metadata.get("backend", "unknown")
    llm_prov = chat_svc.assistant.llm
    live_llm = bool(
        llm_prov.is_available() and type(llm_prov).__name__ != "RetrievalOnlyProvider"
    )
    gen_mode = settings.llm_provider if live_llm else "retrieval_only"

    return ReadyResponse(
        status="ready",
        classification="available",
        recommendation="available",
        knowledge_base="available",
        retrieval_backend=settings.retrieval_method,
        embedding_backend=emb_backend,
        generation_mode=gen_mode,
        live_llm_available=live_llm,
    )
