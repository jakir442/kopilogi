"""Service wrapper for KopilogiAssistant (Hybrid RAG + ML orchestration)."""

from __future__ import annotations

from typing import Any

from src.api.config import APISettings
from src.api.exceptions import InvalidInputError, ResourceNotFoundError
from src.generative_ai.llm_provider import LLMConfig, build_llm_provider
from src.generative_ai.orchestrator import KopilogiAssistant


class ChatService:
    """Handles conversational RAG requests with preloaded KB and retriever."""

    def __init__(self, settings: APISettings, valid_branches: set[str]) -> None:
        self.settings = settings
        self.valid_branches = valid_branches
        llm_cfg = LLMConfig(
            provider=settings.llm_provider,
            model=settings.llm_model,
            api_key=settings.gemini_api_key,
            ollama_base_url=settings.ollama_base_url,
            timeout_seconds=settings.request_timeout,
        )
        self.assistant = KopilogiAssistant(
            ae_root=settings.ae_root,
            llm_provider=build_llm_provider(llm_cfg),
            prefer_sentence_transformer=False,
        )

    def chat(
        self,
        query: str,
        branch_id: str | None = None,
        top_k: int = 3,
    ) -> dict[str, Any]:
        if not query or not query.strip():
            raise InvalidInputError("query tidak boleh kosong.")
        bid = branch_id.strip().upper() if branch_id else None
        if bid and bid not in self.valid_branches:
            raise ResourceNotFoundError(f"Cabang '{bid}' tidak ditemukan.", code="BRANCH_NOT_FOUND")
        if top_k < 1 or top_k > self.settings.max_top_k:
            raise InvalidInputError(f"top_k harus di antara 1 dan {self.settings.max_top_k}.")

        return self.assistant.ask(
            query=query.strip(),
            branch_id=bid,
            top_k=top_k,
            retrieval_mode=self.settings.retrieval_method,
        )
