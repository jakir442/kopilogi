"""FastAPI application entrypoint for Kopilogi AI Service."""

from __future__ import annotations

import logging
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from src.api.config import APISettings
from src.api.exceptions import register_exception_handlers
from src.api.routes import catalog, chat, classification, health, recommendation
from src.api.services import ChatService, ClassificationService, RecommendationService


def create_app(custom_settings: APISettings | None = None) -> FastAPI:
    """Build and configure the FastAPI application with preloaded AI services."""
    settings = custom_settings or APISettings.from_env()
    logging.basicConfig(level=getattr(logging, settings.log_level, logging.INFO))
    logger = logging.getLogger("kopilogi.api")

    @asynccontextmanager
    async def lifespan(app_instance: FastAPI):
        logger.info("Memuat komponen AI Kopilogi (Classification, Recommendation, Hybrid RAG)...")
        app_instance.state.settings = settings
        app_instance.state.classification_service = ClassificationService(settings.ae_root)
        app_instance.state.recommendation_service = RecommendationService(settings.ae_root)
        app_instance.state.chat_service = ChatService(
            settings=settings,
            valid_branches=app_instance.state.recommendation_service.valid_branches,
        )
        logger.info("Seluruh layanan AI Kopilogi siap.")
        yield
        logger.info("Menutup layanan AI Kopilogi.")

    app = FastAPI(
        title=settings.app_name,
        description="REST API untuk Klasifikasi Kategori Menu, Rekomendasi Menu Refined, dan Asisten Hybrid RAG Kopilogi.",
        version="1.0.0",
        lifespan=lifespan,
    )
    app.state.settings = settings

    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(settings.cors_origins),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "X-API-Key", "X-Request-ID"],
    )

    @app.middleware("http")
    async def attach_request_id(request: Request, call_next):
        req_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        request.state.request_id = req_id
        response = await call_next(request)
        response.headers["X-Request-ID"] = req_id
        return response

    register_exception_handlers(app)

    app.include_router(health.router)
    app.include_router(classification.router, prefix=settings.api_prefix)
    app.include_router(recommendation.router, prefix=settings.api_prefix)
    app.include_router(chat.router, prefix=settings.api_prefix)
    app.include_router(catalog.router, prefix=settings.api_prefix)

    return app


app = create_app()
