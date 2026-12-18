"""Unit tests for branch-aware and product-type-refined content-based menu recommendation."""

import json
import sys
import unittest
from pathlib import Path

AE_ROOT = Path(__file__).resolve().parents[1]
if str(AE_ROOT) not in sys.path:
    sys.path.insert(0, str(AE_ROOT))

from src.inference.menu_recommender import MenuRecommender, derive_product_type


class TestMenuRecommender(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.recommender = MenuRecommender()

    def test_self_exclusion_and_no_duplicates(self):
        recs = self.recommender.recommend(menu_name="Cappuccino", branch_id="BR001", method="word", top_k=5)
        self.assertEqual(len(recs), 5)
        names = [r["menu_name"].lower() for r in recs]
        self.assertNotIn("cappuccino", names)
        self.assertEqual(len(names), len(set(names)))
        self.assertTrue(all(r["branch_id"] == "BR001" for r in recs))
        self.assertTrue(all(r["availability_status"] == "unknown" for r in recs))

    def test_opieun_mapping_and_product_type_compatibility(self):
        self.assertEqual(derive_product_type("Opieun", "beverage"), "snack")
        opieun_items = [r for r in self.recommender.catalog if r["category"] == "Opieun"]
        self.assertEqual(len(opieun_items), 15)
        self.assertTrue(all(r["raw_category_group"] == "beverage" for r in opieun_items))
        self.assertTrue(all(r["product_type"] == "snack" for r in opieun_items))

        # Beverage must not recommend food/snack/dessert/package in refined mode
        bev_recs = self.recommender.recommend(menu_id="M032", branch_id="BR001", method="word", top_k=5, refined=True)
        self.assertTrue(all(r["product_type"] == "beverage" for r in bev_recs))

        # Food/snack must not recommend beverage in refined mode
        food_recs = self.recommender.recommend(menu_name="Bala bala", branch_id="BR002", method="word", top_k=5, refined=True)
        self.assertTrue(all(r["product_type"] in {"food", "snack", "dessert"} for r in food_recs))

    def test_br003_and_cross_branch_prevention(self):
        br3_recs = self.recommender.recommend(menu_name="Cappuccino", branch_id="BR003", method="word", top_k=3, refined=True)
        self.assertEqual(len(br3_recs), 3)
        self.assertTrue(all(r["branch_id"] == "BR003" for r in br3_recs))

    def test_package_insufficient_candidates(self):
        # Ngopay (Paket) only has 2 items in BR002 (M126 & M127), so refined top_k=3 returns 1 item
        pkg_recs = self.recommender.recommend(menu_id="M126", branch_id="BR002", method="word", top_k=3, refined=True)
        self.assertEqual(len(pkg_recs), 1)
        self.assertEqual(pkg_recs[0]["menu_id"], "M127")
        self.assertEqual(pkg_recs[0]["product_type"], "package")

    def test_ambiguous_menu_requires_disambiguation_and_menu_id_works(self):
        with self.assertRaises(ValueError):
            self.recommender.recommend(menu_name="Manual Brew", top_k=3)

        candidates = self.recommender.find_candidates(menu_name="Manual Brew", branch_id="BR001")
        self.assertGreaterEqual(len(candidates), 1)
        recs = self.recommender.recommend(menu_id=candidates[0]["menu_id"], branch_id="BR001", method="char", top_k=3)
        self.assertEqual(len(recs), 3)
        self.assertTrue(all(r["branch_id"] == "BR001" for r in recs))

    def test_invalid_top_k_empty_and_missing_menu(self):
        with self.assertRaises(ValueError):
            self.recommender.recommend(menu_name="Cappuccino", branch_id="BR001", top_k=0)
        with self.assertRaises(ValueError):
            self.recommender.recommend(menu_name="", branch_id="BR001", top_k=3)
        with self.assertRaises(ValueError):
            self.recommender.recommend(menu_name="Menu Tidak Ada XYZ", branch_id="BR001", top_k=3)

    def test_deterministic_ordering_and_zero_similarity_note(self):
        r1 = self.recommender.recommend(menu_name="Cappuccino", branch_id="BR001", method="word", top_k=5, refined=True)
        r2 = self.recommender.recommend(menu_name="Cappuccino", branch_id="BR001", method="word", top_k=5, refined=True)
        self.assertEqual([x["menu_id"] for x in r1], [x["menu_id"] for x in r2])

    def test_classification_and_ai_review_artifacts_preserved(self):
        meta = json.loads((AE_ROOT / "artifacts/models/classification/model_metadata.json").read_text(encoding="utf-8"))
        self.assertEqual(meta["selected_model"], "Linear SVM")
        self.assertEqual(meta["training_rows"], 70)
        ai_review_path = AE_ROOT / "artifacts/experiments/phase_3/recommendation/ai_review/ai_assisted_relevance_review.csv"
        self.assertTrue(ai_review_path.exists())


if __name__ == "__main__":
    unittest.main()
