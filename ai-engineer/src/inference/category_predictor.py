"""Menu category suggestion service using the trained Linear SVM pipeline."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from src.preprocessing.text_cleaner import format_menu_input

AE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_MODEL_PATH = AE_ROOT / "artifacts/models/classification/menu_category_classifier.joblib"
DEFAULT_METADATA_PATH = AE_ROOT / "artifacts/models/classification/model_metadata.json"


class MenuCategoryPredictor:
    """Loads the trained menu category classifier and returns category suggestions."""

    def __init__(
        self,
        model_path: str | Path = DEFAULT_MODEL_PATH,
        metadata_path: str | Path = DEFAULT_METADATA_PATH,
    ) -> None:
        self.model_path = Path(model_path)
        self.metadata_path = Path(metadata_path)
        if not self.model_path.exists():
            raise FileNotFoundError(
                f"File model klasifikasi tidak ditemukan di: {self.model_path}"
            )

        import joblib  # Deferred import so module metadata/errors stay inspectable

        self.model = joblib.load(self.model_path)
        self.metadata: dict[str, Any] = {}
        if self.metadata_path.exists():
            with self.metadata_path.open("r", encoding="utf-8") as f:
                self.metadata = json.load(f)

    def _has_known_tokens(self, cleaned_text: str) -> bool:
        """Check whether at least one token/n-gram exists in the TF-IDF vocabulary."""
        if not cleaned_text:
            return False
        named_steps = getattr(self.model, "named_steps", {})
        vectorizer = named_steps.get("tfidf")
        if vectorizer is None or not hasattr(vectorizer, "transform"):
            return True
        matrix = vectorizer.transform([cleaned_text])
        return bool(matrix.nnz > 0)

    def predict(self, menu_name: str | None, description: str | None = "") -> dict[str, Any]:
        """Return a suggested category for a menu item; always requires human review."""
        safe_name = "" if menu_name is None else str(menu_name).strip()
        cleaned_text = format_menu_input(safe_name, description)
        supported_categories = list(
            self.metadata.get("training_classes")
            or getattr(self.model, "classes_", [])
        )

        if not cleaned_text:
            return {
                "menu_name": safe_name,
                "predicted_category_suggestion": None,
                "manual_review_required": True,
                "input_status": "empty_input",
                "warning": "Nama dan deskripsi menu kosong; kategori harus dipilih manual.",
                "supported_categories": supported_categories,
            }

        has_known_tokens = self._has_known_tokens(cleaned_text)
        predicted_category = str(self.model.predict([cleaned_text])[0])
        input_status = "valid" if has_known_tokens else "no_known_tokens"
        warning = (
            None
            if has_known_tokens
            else "Tidak ada kata yang dikenali kosakata pelatihan; saran berisiko rendah."
        )

        return {
            "menu_name": safe_name,
            "predicted_category_suggestion": predicted_category,
            "manual_review_required": True,
            "input_status": input_status,
            "warning": warning,
            "supported_categories": supported_categories,
        }
