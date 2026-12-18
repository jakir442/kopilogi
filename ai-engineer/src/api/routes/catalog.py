"""Read-only catalog support endpoints (branches, categories, menus)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query

from src.api.dependencies import get_classification_service, get_recommendation_service
from src.api.exceptions import ResourceNotFoundError
from src.api.services import ClassificationService, RecommendationService

router = APIRouter(tags=["Catalog Support (Read-Only)"])


@router.get("/branches")
def list_branches(
    service: RecommendationService = Depends(get_recommendation_service),
) -> dict[str, Any]:
    return {"success": True, "data": {"count": len(service.branches), "branches": service.branches}}


@router.get("/categories")
def list_categories(
    rec_service: RecommendationService = Depends(get_recommendation_service),
    cls_service: ClassificationService = Depends(get_classification_service),
) -> dict[str, Any]:
    catalog_cats = sorted({m["category"] for m in rec_service.recommender.catalog})
    classifier_cats = list(cls_service.predictor.metadata.get("training_classes", []))
    return {
        "success": True,
        "data": {
            "catalog_categories_count": len(catalog_cats),
            "catalog_categories": catalog_cats,
            "classifier_supported_categories_count": len(classifier_cats),
            "classifier_supported_categories": classifier_cats,
        },
    }


@router.get("/menus")
def list_menus(
    branch_id: str | None = Query(default=None),
    category: str | None = Query(default=None),
    product_type: str | None = Query(default=None),
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    search: str | None = Query(default=None, max_length=100),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    service: RecommendationService = Depends(get_recommendation_service),
) -> dict[str, Any]:
    items = service.recommender.catalog
    if branch_id:
        bid = branch_id.strip().upper()
        items = [m for m in items if m["branch_id"] == bid]
    if category:
        cat_low = category.strip().lower()
        items = [m for m in items if m["category"].lower() == cat_low]
    if product_type:
        pt_low = product_type.strip().lower()
        items = [m for m in items if m["product_type"].lower() == pt_low]
    if min_price is not None:
        items = [m for m in items if m["price"] is not None and m["price"] >= min_price]
    if max_price is not None:
        items = [m for m in items if m["price"] is not None and m["price"] <= max_price]
    if search:
        s_low = search.strip().lower()
        items = [
            m for m in items
            if s_low in m["menu_name"].lower() or s_low in m["description"].lower()
        ]

    total = len(items)
    start = (page - 1) * page_size
    paged = items[start : start + page_size]
    clean_items = [
        {k: v for k, v in m.items() if k != "recommendation_text"}
        for m in paged
    ]
    return {
        "success": True,
        "data": {
            "total": total,
            "page": page,
            "page_size": page_size,
            "menus": clean_items,
        },
    }


@router.get("/menus/{menu_id}")
def get_menu_by_id(
    menu_id: str,
    service: RecommendationService = Depends(get_recommendation_service),
) -> dict[str, Any]:
    mid = menu_id.strip().upper()
    item = service.catalog_by_id.get(mid)
    if not item:
        raise ResourceNotFoundError(f"Menu '{mid}' tidak ditemukan.", code="MENU_NOT_FOUND")
    clean = {k: v for k, v in item.items() if k != "recommendation_text"}
    return {"success": True, "data": clean}
