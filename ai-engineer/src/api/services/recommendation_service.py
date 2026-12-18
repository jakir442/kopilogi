"""Service wrapper for branch-aware and product-type-refined MenuRecommender."""

from __future__ import annotations

import csv
from pathlib import Path
from typing import Any

from src.api.exceptions import InvalidInputError, ResourceNotFoundError
from src.inference.menu_recommender import MenuRecommender


class RecommendationService:
    """Handles menu similarity recommendation and read-only catalog queries."""

    def __init__(self, ae_root: Path) -> None:
        self.ae_root = ae_root
        self.recommender = MenuRecommender(ae_root / "data/source/menus_clean.csv")
        self.catalog_by_id: dict[str, dict[str, Any]] = {
            item["menu_id"]: item for item in self.recommender.catalog
        }
        with (ae_root / "data/source/branches_clean.csv").open("r", encoding="utf-8-sig", newline="") as f:
            self.branches = list(csv.DictReader(f))
        self.valid_branches = {b["branch_id"].strip() for b in self.branches}

    def recommend(
        self,
        branch_id: str,
        menu_id: str | None = None,
        menu_name: str | None = None,
        top_k: int = 3,
        max_top_k: int = 10,
    ) -> dict[str, Any]:
        bid = branch_id.strip().upper()
        if bid not in self.valid_branches:
            raise ResourceNotFoundError(f"Cabang '{bid}' tidak ditemukan.", code="BRANCH_NOT_FOUND")
        if top_k < 1 or top_k > max_top_k:
            raise InvalidInputError(f"top_k harus berada di antara 1 dan {max_top_k}.")
        if not menu_id and not (menu_name and menu_name.strip()):
            raise InvalidInputError("Harap sertakan menu_id atau menu_name.")

        if menu_id:
            mid = menu_id.strip().upper()
            if mid not in self.catalog_by_id:
                raise ResourceNotFoundError(f"Menu '{mid}' tidak ditemukan.", code="MENU_NOT_FOUND")
            query_item = self.catalog_by_id[mid]
            if query_item["branch_id"] != bid:
                raise InvalidInputError(
                    f"Menu '{mid}' terdaftar di cabang '{query_item['branch_id']}', bukan '{bid}'.",
                    code="MENU_BRANCH_MISMATCH",
                )
        else:
            matches = self.recommender.find_candidates(menu_name=menu_name, branch_id=bid)
            if not matches:
                raise ResourceNotFoundError(
                    f"Menu '{menu_name}' tidak ditemukan di cabang '{bid}'.",
                    code="MENU_NOT_FOUND",
                )
            if len({(m["menu_name_norm"], m["category"], m["branch_id"]) for m in matches}) > 1:
                raise InvalidInputError(
                    "Nama menu ambigu pada cabang tersebut; gunakan menu_id secara spesifik.",
                    code="AMBIGUOUS_MENU",
                )
            query_item = matches[0]

        recs = self.recommender.recommend(
            menu_id=query_item["menu_id"],
            branch_id=bid,
            method="word",
            top_k=top_k,
            refined=True,
        )
        enriched_recs = []
        for r in recs:
            full = self.catalog_by_id.get(r["menu_id"], {})
            enriched_recs.append({
                "menu_id": r["menu_id"],
                "menu_name": r["menu_name"],
                "category": r["category"],
                "product_type": r["product_type"],
                "description": full.get("description", ""),
                "price": r["price"],
                "currency": r["currency"],
                "branch_id": r["branch_id"],
                "similarity_score": r["similarity_score"],
                "availability_status": r["availability_status"],
            })

        return {
            "query_menu": {
                "menu_id": query_item["menu_id"],
                "menu_name": query_item["menu_name"],
                "category": query_item["category"],
                "product_type": query_item["product_type"],
                "branch_id": query_item["branch_id"],
                "price": query_item["price"],
            },
            "branch_id": bid,
            "requested_top_k": top_k,
            "returned_count": len(enriched_recs),
            "recommendations": enriched_recs,
            "insufficient_candidates": len(enriched_recs) < top_k,
        }
