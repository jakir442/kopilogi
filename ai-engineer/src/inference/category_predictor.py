"""Menu category suggestion service using the trained Linear SVM pipeline."""

import json
from pathlib import Path
from typing import Any

import joblib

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
        self.model = joblib.load(self.model_path)
        self.metadata: dict[str, Any] = {}
        if self.metadata_path.exists():
            with self.metadata_path.open("r", encoding="utf-8") as f:
                self.metadata = json.load(f)

    def predict(self, menu_name: str, description: str = "") -> dict[str, Any]:
        """Return a suggested category for a menu item; always requires human review."""
        cleaned_text = format_menu_input(menu_name, description)
        predicted_category = str(self.model.predict([cleaned_text])[0])
        return {
            "menu_name": menu_name,
            "predicted_category_suggestion": predicted_category,
            "manual_review_required": True,
            "supported_categories": self.metadata.get("training_classes", []),
        }
