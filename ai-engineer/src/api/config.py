"""Centralized configuration for the Kopilogi FastAPI service."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

AE_ROOT = Path(__file__).resolve().parents[2]


def _load_dotenv_if_present() -> None:
    env_file = AE_ROOT / ".env"
    if not env_file.exists():
        return
    try:
        from dotenv import load_dotenv

        load_dotenv(env_file, override=False)
    except Exception:
        pass


@dataclass(frozen=True)
class APISettings:
    """Application settings loaded from environment with safe local defaults."""

    app_name: str = "Kopilogi AI Service"
    app_env: str = "development"
    api_host: str = "127.0.0.1"
    api_port: int = 8000
    api_prefix: str = "/api/v1"
    cors_origins: tuple[str, ...] = ("http://localhost:3000", "http://127.0.0.1:3000")
    log_level: str = "INFO"
    llm_provider: str = "retrieval_only"
    llm_model: str = "gemini-2.5-flash"
    gemini_api_key: str = ""
    ollama_base_url: str = "http://localhost:11434"
    retrieval_method: str = "bm25"
    embedding_model: str = "intfloat/multilingual-e5-small"
    default_top_k: int = 3
    max_top_k: int = 10
    request_timeout: int = 20
    api_service_key: str = ""
    ae_root: Path = field(default=AE_ROOT)

    @classmethod
    def from_env(cls) -> "APISettings":
        _load_dotenv_if_present()
        raw_origins = os.getenv(
            "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
        )
        origins = tuple(o.strip() for o in raw_origins.split(",") if o.strip())
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        provider = os.getenv("LLM_PROVIDER", "").strip().lower()
        if not provider:
            provider = "gemini" if api_key else "retrieval_only"

        return cls(
            app_name=os.getenv("APP_NAME", "Kopilogi AI Service").strip(),
            app_env=os.getenv("APP_ENV", "development").strip(),
            api_host=os.getenv("API_HOST", "127.0.0.1").strip(),
            api_port=int(os.getenv("API_PORT", "8000")),
            api_prefix=os.getenv("API_PREFIX", "/api/v1").strip() or "/api/v1",
            cors_origins=origins or ("http://localhost:3000",),
            log_level=os.getenv("LOG_LEVEL", "INFO").strip().upper(),
            llm_provider=provider,
            llm_model=os.getenv("LLM_MODEL", "gemini-2.5-flash").strip(),
            gemini_api_key=api_key,
            ollama_base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").strip(),
            retrieval_method=os.getenv("RETRIEVAL_METHOD", "bm25").strip().lower(),
            embedding_model=os.getenv("EMBEDDING_MODEL", "intfloat/multilingual-e5-small").strip(),
            default_top_k=int(os.getenv("DEFAULT_TOP_K", "3")),
            max_top_k=int(os.getenv("MAX_TOP_K", "10")),
            request_timeout=int(os.getenv("REQUEST_TIMEOUT", "20")),
            api_service_key=os.getenv("API_SERVICE_KEY", "").strip(),
        )
