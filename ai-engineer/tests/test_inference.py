"""Unit tests for preprocessing utilities, artifact metadata, and category predictor."""

import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

AE_ROOT = Path(__file__).resolve().parents[1]
if str(AE_ROOT) not in sys.path:
    sys.path.insert(0, str(AE_ROOT))

from src.inference.category_predictor import MenuCategoryPredictor
from src.preprocessing.text_cleaner import clean_menu_text, format_menu_input


class _DummyModel:
    classes_ = [
        "Bites & Fries",
        "Es Kopilogi",
        "Freefrapp",
        "Indomie Series",
        "Mocktail Shaken",
        "Nasi",
        "Opieun",
        "Pasta",
    ]

    def predict(self, texts):
        return ["Nasi" for _ in texts]


class TestTextCleaner(unittest.TestCase):
    def test_clean_menu_text_removes_urls_and_punctuation(self):
        raw = "Es Kopilogi! Promo https://example.com/menu #1"
        self.assertEqual(clean_menu_text(raw), "es kopilogi promo 1")

    def test_format_menu_input_handles_empty_description(self):
        self.assertEqual(format_menu_input("Vanilla Latte", ""), "vanilla latte")


class TestModelArtifacts(unittest.TestCase):
    def test_classification_artifacts_exist_and_metadata_valid(self):
        model_path = AE_ROOT / "artifacts/models/classification/menu_category_classifier.joblib"
        meta_path = AE_ROOT / "artifacts/models/classification/model_metadata.json"
        self.assertTrue(model_path.exists())
        self.assertTrue(meta_path.exists())

        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        self.assertEqual(meta["selected_model"], "Linear SVM")
        self.assertEqual(meta["training_rows"], 70)
        self.assertEqual(len(meta["training_classes"]), 8)

    def test_missing_model_path_raises_file_not_found(self):
        with self.assertRaises(FileNotFoundError):
            MenuCategoryPredictor(model_path=AE_ROOT / "artifacts/models/nonexistent.joblib")


class TestPredictorBehavior(unittest.TestCase):
    def test_empty_and_valid_input_handling_with_mocked_joblib(self):
        import types

        fake_joblib = types.SimpleNamespace(load=lambda _p: _DummyModel())
        with patch.dict(sys.modules, {"joblib": fake_joblib}):
            predictor = MenuCategoryPredictor()

        empty_res = predictor.predict("", "")
        self.assertIsNone(empty_res["predicted_category_suggestion"])
        self.assertEqual(empty_res["input_status"], "empty_input")
        self.assertTrue(empty_res["manual_review_required"])

        valid_res = predictor.predict("Smoky Chicken Rice", "Nasi ayam smoky")
        self.assertIn(valid_res["predicted_category_suggestion"], valid_res["supported_categories"])
        self.assertEqual(valid_res["input_status"], "valid")
        self.assertTrue(valid_res["manual_review_required"])


if __name__ == "__main__":
    unittest.main()
