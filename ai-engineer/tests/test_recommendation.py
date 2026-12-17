"""Unit tests for branch-aware content-based menu recommendation."""

import sys
import unittest
from pathlib import Path

AE_ROOT = Path(__file__).resolve().parents[1]
if str(AE_ROOT) not in sys.path:
    sys.path.insert(0, str(AE_ROOT))

from src.inference.menu_recommender import MenuRecommender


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

    def test_ambiguous_menu_requires_disambiguation_and_menu_id_works(self):
        with self.assertRaises(ValueError):
            self.recommender.recommend(menu_name="Manual Brew", top_k=3)

        candidates = self.recommender.find_candidates(menu_name="Manual Brew", branch_id="BR001")
        self.assertGreaterEqual(len(candidates), 1)
        recs = self.recommender.recommend(menu_id=candidates[0]["menu_id"], branch_id="BR001", method="char", top_k=3)
        self.assertEqual(len(recs), 3)
        self.assertTrue(all(r["branch_id"] == "BR001" for r in recs))

    def test_invalid_top_k_and_missing_menu(self):
        with self.assertRaises(ValueError):
            self.recommender.recommend(menu_name="Cappuccino", branch_id="BR001", top_k=0)
        with self.assertRaises(ValueError):
            self.recommender.recommend(menu_name="Menu Tidak Ada XYZ", branch_id="BR001", top_k=3)

    def test_deterministic_ordering(self):
        r1 = self.recommender.recommend(menu_name="Cappuccino", branch_id="BR001", method="word", top_k=5)
        r2 = self.recommender.recommend(menu_name="Cappuccino", branch_id="BR001", method="word", top_k=5)
        self.assertEqual([x["menu_id"] for x in r1], [x["menu_id"] for x in r2])


if __name__ == "__main__":
    unittest.main()
