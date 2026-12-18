"""FastAPI dependency injection providers and optional service auth."""

from __future__ import annotations

from fastapi import Header, HTTPException, Request

from src.api.config import APISettings
from src.api.exceptions import ServiceUnavailableError
from src.api.services import ChatService, ClassificationService, RecommendationService


def get_settings(request: Request) -> APISettings:
    return request.app.state.settings


def verify_service_key(
    request: Request,
    x_api_key: str | None = Header(default=None, alias="X-API-Key"),
) -> None:
    settings: APISettings = request.app.state.settings
    if settings.api_service_key and x_api_key != settings.api_service_key:
        raise HTTPException(status_code=401, detail="Service API key tidak valid.")


def get_classification_service(request: Request) -> ClassificationService:
    svc = getattr(request.app.state, "classification_service", None)
    if svc is None:
        raise ServiceUnavailableError("Layanan klasifikasi belum siap.")
    return svc


def get_recommendation_service(request: Request) -> RecommendationService:
    svc = getattr(request.app.state, "recommendation_service", None)
    if svc is None:
        raise ServiceUnavailableError("Layanan rekomendasi belum siap.")
    return svc


def get_chat_service(request: Request) -> ChatService:
    svc = getattr(request.app.state, "chat_service", None)
    if svc is None:
        raise ServiceUnavailableError("Layanan chat RAG belum siap.")
    return svc
