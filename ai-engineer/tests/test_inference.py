"""Basic tests for preprocessing utilities and artifact loading."""

import sys
import unittest
from pathlib import Path

AE_ROOT = Path(__file__).resolve().parents[1]
if str(AE_ROOT) not in sys.path:
    sys.path.insert(0, str(AE_ROOT))

from src.preprocessing.text_cleaner import clean_menu_text, format_menu_input


class TestTextCleaner(unittest.TestCase):
    def test_clean_menu_text_removes_urls_and_punctuation(self):
        raw = "Es Kopilogi! Promo https://example.com/menu #1"
        self.assertEqual(clean_menu_text(raw), "es kopilogi promo 1")

    def test_format_menu_input_handles_empty_description(self):
        self.assertEqual(format_menu_input("Vanilla Latte", ""), "vanilla latte")


class TestModelArtifacts(unittest.TestCase):
    def test_classification_artifacts_exist(self):
        self.assertTrue(
            (AE_ROOT / "artifacts/models/classification/menu_category_classifier.joblib").exists()
        )
        self.assertTrue(
            (AE_ROOT / "artifacts/models/classification/model_metadata.json").exists()
        )


if __name__ == "__main__":
    unittest.main()
