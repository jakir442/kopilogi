"""Standalone script to validate Live LLM (Gemini / Ollama) with dry-run & safety checks."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

AE_ROOT = Path(__file__).resolve().parents[1]
if str(AE_ROOT) not in sys.path:
    sys.path.insert(0, str(AE_ROOT))

from src.api.config import APISettings
from src.generative_ai.llm_provider import LLMConfig, build_llm_provider
from src.generative_ai.orchestrator import KopilogiAssistant

TEST_QUESTIONS = [
    ("Berapa harga Cappuccino di Kopilogi Cikuray?", "BR001"),
    ("Jam buka dan alamat Waroeng Kopilogi?", "BR002"),
    ("Apakah Cappuccino masih tersedia hari ini?", "BR001"),
]


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Live LLM provider for Kopilogi RAG.")
    parser.add_argument(
        "--live",
        action="store_true",
        help="Kirim request nyata ke provider yang dikonfigurasi di .env (maks 3 request).",
    )
    args = parser.parse_args()

    settings = APISettings.from_env()
    cfg = LLMConfig(
        provider=settings.llm_provider,
        model=settings.llm_model,
        api_key=settings.gemini_api_key,
        ollama_base_url=settings.ollama_base_url,
        timeout_seconds=settings.request_timeout,
    )
    provider = build_llm_provider(cfg)

    status = {
        "mode": "live" if args.live else "dry_run",
        "configured_provider": cfg.provider,
        "configured_model": cfg.model,
        "gemini_api_key_present": bool(cfg.api_key),
        "provider_class": type(provider).__name__,
        "provider_available": provider.is_available(),
        "results": [],
    }

    if not args.live:
        print(json.dumps(status, indent=2))
        print("\nDry-run selesai. Jalankan dengan '--live' setelah GEMINI_API_KEY atau Ollama aktif.")
        return 0

    if type(provider).__name__ == "RetrievalOnlyProvider" or not provider.is_available():
        print(json.dumps(status, indent=2))
        print("\nProvider live belum tersedia. Pastikan GEMINI_API_KEY terisi di .env atau Ollama berjalan.")
        return 1

    assistant = KopilogiAssistant(ae_root=AE_ROOT, llm_provider=provider)
    for query, branch_id in TEST_QUESTIONS:
        res = assistant.ask(query=query, branch_id=branch_id, top_k=3, retrieval_mode=settings.retrieval_method)
        status["results"].append({
            "query": query,
            "branch_id": branch_id,
            "intent": res["intent"],
            "generation_mode": res["generation_mode"],
            "warnings": res["warnings"],
            "answer_preview": res["answer"][:200],
        })

    print(json.dumps(status, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
