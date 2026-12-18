"""Modular LLM provider interface with transparent retrieval-only fallback."""

from __future__ import annotations

import os
import time
from dataclasses import dataclass
from typing import Any

import requests


@dataclass
class LLMConfig:
    """Configuration for LLM generation."""

    provider: str = "retrieval_only"
    model: str = "gemini-2.5-flash"
    api_key: str = ""
    ollama_base_url: str = "http://localhost:11434"
    temperature: float = 0.2
    timeout_seconds: int = 20
    max_retries: int = 1
    max_context_chars: int = 6000
    max_output_tokens: int = 512

    @classmethod
    def from_env(cls) -> "LLMConfig":
        provider = os.getenv("LLM_PROVIDER", "").strip().lower()
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        model = os.getenv("LLM_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
        ollama_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").strip()
        if not provider:
            provider = "gemini" if api_key else "retrieval_only"
        return cls(
            provider=provider,
            model=model,
            api_key=api_key,
            ollama_base_url=ollama_url,
        )


@dataclass
class LLMResponse:
    """Structured response from an LLM provider."""

    text: str
    generation_mode: str
    provider: str
    model: str
    used_fallback: bool = False
    error: str | None = None


class BaseLLMProvider:
    """Abstract base interface for Kopilogi LLM providers."""

    def is_available(self) -> bool:
        return False

    def generate(self, system_prompt: str, user_prompt: str) -> LLMResponse:
        raise NotImplementedError


class RetrievalOnlyProvider(BaseLLMProvider):
    """Deterministic fallback provider when no external LLM is configured."""

    def is_available(self) -> bool:
        return True

    def generate(self, system_prompt: str, user_prompt: str) -> LLMResponse:
        return LLMResponse(
            text=user_prompt,
            generation_mode="retrieval_only",
            provider="retrieval_only",
            model="deterministic_template",
            used_fallback=False,
        )


class GeminiProvider(BaseLLMProvider):
    """Google Gemini API provider supporting google-genai SDK or REST fallback."""

    def __init__(self, config: LLMConfig) -> None:
        self.config = config

    def is_available(self) -> bool:
        return bool(self.config.api_key)

    def generate(self, system_prompt: str, user_prompt: str) -> LLMResponse:
        if not self.is_available():
            raise RuntimeError("GEMINI_API_KEY tidak tersedia.")

        last_err: Exception | None = None
        for attempt in range(self.config.max_retries + 1):
            try:
                try:
                    from google import genai
                    from google.genai import types

                    client = genai.Client(api_key=self.config.api_key)
                    resp = client.models.generate_content(
                        model=self.config.model,
                        contents=user_prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=system_prompt,
                            temperature=self.config.temperature,
                            max_output_tokens=self.config.max_output_tokens,
                        ),
                    )
                    text = (resp.text or "").strip()
                    if text:
                        return LLMResponse(
                            text=text,
                            generation_mode="gemini",
                            provider="gemini",
                            model=self.config.model,
                        )
                except ImportError:
                    url = (
                        f"https://generativelanguage.googleapis.com/v1beta/models/"
                        f"{self.config.model}:generateContent?key={self.config.api_key}"
                    )
                    payload = {
                        "system_instruction": {"parts": [{"text": system_prompt}]},
                        "contents": [{"parts": [{"text": user_prompt}]}],
                        "generationConfig": {
                            "temperature": self.config.temperature,
                            "maxOutputTokens": self.config.max_output_tokens,
                        },
                    }
                    r = requests.post(url, json=payload, timeout=self.config.timeout_seconds)
                    r.raise_for_status()
                    data = r.json()
                    candidates = data.get("candidates") or []
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        text = "".join(p.get("text", "") for p in parts).strip()
                        if text:
                            return LLMResponse(
                                text=text,
                                generation_mode="gemini",
                                provider="gemini",
                                model=self.config.model,
                            )
                raise RuntimeError("Respons kosong dari Gemini API.")
            except Exception as exc:
                last_err = exc
                if attempt < self.config.max_retries:
                    time.sleep(0.5)

        raise RuntimeError(f"Gemini API gagal: {last_err}")


class OllamaProvider(BaseLLMProvider):
    """Local Ollama provider via HTTP REST API."""

    def __init__(self, config: LLMConfig) -> None:
        self.config = config

    def is_available(self) -> bool:
        try:
            r = requests.get(f"{self.config.ollama_base_url}/api/tags", timeout=2)
            return r.status_code == 200
        except Exception:
            return False

    def generate(self, system_prompt: str, user_prompt: str) -> LLMResponse:
        payload = {
            "model": self.config.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "stream": False,
            "options": {"temperature": self.config.temperature},
        }
        r = requests.post(
            f"{self.config.ollama_base_url}/api/chat",
            json=payload,
            timeout=self.config.timeout_seconds,
        )
        r.raise_for_status()
        data = r.json()
        text = (data.get("message", {}).get("content") or "").strip()
        if not text:
            raise RuntimeError("Respons kosong dari Ollama.")
        return LLMResponse(
            text=text,
            generation_mode="ollama",
            provider="ollama",
            model=self.config.model,
        )


def build_llm_provider(config: LLMConfig | None = None) -> BaseLLMProvider:
    """Instantiate configured LLM provider with safe fallback to retrieval_only."""
    cfg = config or LLMConfig.from_env()
    if cfg.provider == "gemini" and cfg.api_key:
        return GeminiProvider(cfg)
    if cfg.provider == "ollama":
        prov = OllamaProvider(cfg)
        if prov.is_available():
            return prov
    return RetrievalOnlyProvider()
