"""Text normalization utilities for Kopilogi menu training and inference."""

import re


def normalize_key(text: str | None) -> str:
    """Normalize a menu name into a canonical deduplication key while preserving digits."""
    normalized = str(text or "").lower().strip()
    normalized = re.sub(r"[^a-z0-9]+", " ", normalized)
    return re.sub(r"\s+", " ", normalized).strip()


def clean_menu_text(text: str | None) -> str:
    """Normalize menu text by lowercasing, stripping URLs, and removing punctuation."""
    normalized = str(text or "").lower()
    normalized = re.sub(r"https?://\S+", " ", normalized)
    normalized = re.sub(r"[^a-z0-9\s]", " ", normalized)
    normalized = re.sub(r"\s+", " ", normalized).strip()
    return normalized


def format_menu_input(menu_name: str | None, description: str | None = "") -> str:
    """Combine menu name and description using the exact format used during training."""
    raw_text = f"{menu_name or ''}. {description or ''}"
    return clean_menu_text(raw_text)
