"""Unit tests for text normalization and dataset preprocessing reproducibility."""

import csv
import sys
import unittest
from pathlib import Path

AE_ROOT = Path(__file__).resolve().parents[1]
if str(AE_ROOT) not in sys.path:
    sys.path.insert(0, str(AE_ROOT))

from src.preprocessing import (
    clean_menu_text,
    format_menu_input,
    normalize_key,
    prepare_classification_dataset,
    prepare_consistent_products,
    validate_menu_schema,
)


def _read_csv(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


class TestTextNormalization(unittest.TestCase):
    def test_normalize_key_handles_empty_none_spaces_and_digits(self):
        self.assertEqual(normalize_key(None), "")
        self.assertEqual(normalize_key("   "), "")
        self.assertEqual(normalize_key("  MANUAL   BREW!! "), "manual brew")
        self.assertEqual(normalize_key("Koplog Susu 250ml"), "koplog susu 250ml")
        self.assertEqual(normalize_key("Pisang Goreng"), normalize_key("Pisang goreng"))

    def test_clean_menu_text_and_format_menu_input(self):
        self.assertEqual(clean_menu_text(None), "")
        self.assertEqual(clean_menu_text("   "), "")
        self.assertEqual(
            clean_menu_text("Kopi Susu #1 https://kopilogi.id/menu!"),
            "kopi susu 1",
        )
        self.assertEqual(format_menu_input(None, None), "")
        self.assertEqual(
            format_menu_input("Smoky Chicken Rice", "Nasi + Ayam 100g"),
            "smoky chicken rice nasi ayam 100g",
        )


class TestMenuPipeline(unittest.TestCase):
    def test_validate_menu_schema_rejects_empty_and_missing_columns(self):
        with self.assertRaises(ValueError):
            validate_menu_schema([])
        with self.assertRaises(ValueError):
            validate_menu_schema([{"menu_id": "M001", "menu_name": "Kopi"}])

    def test_reproducibility_matches_processed_baseline_csvs(self):
        source_rows = _read_csv(AE_ROOT / "data/source/menus_clean.csv")
        consistent, ambiguous = prepare_consistent_products(source_rows)
        model_ds, rare_cats = prepare_classification_dataset(consistent, min_class_count=5)

        self.assertEqual(len(source_rows), 183)
        self.assertEqual(len(consistent), 102)
        self.assertEqual(len(ambiguous), 12)
        self.assertEqual(sum(int(r["row_count"]) for r in ambiguous), 30)
        self.assertEqual(len(rare_cats), 11)
        self.assertEqual(sum(int(r["unique_product_count"]) for r in rare_cats), 32)
        self.assertEqual(len(model_ds), 70)
        self.assertEqual(len({r["category"] for r in model_ds}), 8)

        baseline_model = _read_csv(AE_ROOT / "data/processed/menu_model_dataset_clean.csv")
        baseline_map = {r["menu_name_norm"]: r for r in baseline_model}
        repro_map = {r["menu_name_norm"]: r for r in model_ds}
        self.assertEqual(set(repro_map.keys()), set(baseline_map.keys()))

        for key, b_row in baseline_map.items():
            r_row = repro_map[key]
            self.assertEqual(r_row["category"], b_row["category"])
            self.assertEqual(r_row["branch_ids"], b_row["branch_ids"])
            self.assertEqual(int(r_row["source_row_count"]), int(b_row["source_row_count"]))
            self.assertEqual(float(r_row["price_median"]), float(b_row["price_median"]))
            self.assertEqual(
                format_menu_input(r_row["menu_name"], r_row["description"]),
                format_menu_input(b_row["menu_name"], b_row["description"]),
            )


if __name__ == "__main__":
    unittest.main()
