"""Service wrapper for MenuCategoryPredictor."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from src.api.exceptions import InvalidInputError
from src.inference.category_predictor import MenuCategoryPredictor


class ClassificationService:
    """Handles menu category suggestion requests using preloaded LinearSVC pipeline."""

    def __init__(self, ae_root: Path) -> None:
        self.predictor = MenuCategoryPredictor(
            model_path=ae_root / "artifacts/models/classification/menu_category_classifier.joblib",
            metadata_path=ae_root / "artifacts/models/classification/model_metadata.json",
        )

    def classify(self, menu_name: str, description: str = "") -> dict[str, Any]:
        if not menu_name or not menu_name.strip():
            raise InvalidInputError("menu_name tidak boleh kosong atau hanya spasi.")
        return self.predictor.predict(menu_name=menu_name.strip(), description=description or "")
