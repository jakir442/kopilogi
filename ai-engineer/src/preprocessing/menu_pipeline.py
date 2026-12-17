"""Reusable dataset-level preprocessing pipeline for Kopilogi menu classification."""

from __future__ import annotations

import statistics
from collections import Counter, defaultdict
from typing import Any

from .text_cleaner import normalize_key

REQUIRED_MENU_COLUMNS: tuple[str, ...] = (
    "menu_id",
    "branch_id",
    "menu_name",
    "category",
    "description",
    "price",
    "currency",
)


def _clean_cell_str(value: Any) -> str:
    if value is None:
        return ""
    text = str(value).strip()
    return "" if text.lower() == "nan" else text


def validate_menu_schema(rows: list[dict[str, Any]]) -> None:
    """Validate that source menu records are non-empty and contain required columns."""
    if not rows:
        raise ValueError("Dataset menu kosong; tidak dapat menjalankan preprocessing.")
    available_cols = set(rows[0].keys())
    missing_cols = [col for col in REQUIRED_MENU_COLUMNS if col not in available_cols]
    if missing_cols:
        raise ValueError(f"Kolom wajib tidak ditemukan pada dataset menu: {missing_cols}")


def prepare_consistent_products(
    rows: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Deduplicate menu records across branches and isolate ambiguous category labels."""
    validate_menu_schema(rows)
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for row in rows:
        key = normalize_key(row.get("menu_name"))
        grouped[key].append(row)

    consistent_products: list[dict[str, Any]] = []
    ambiguous_products: list[dict[str, Any]] = []

    for name_key in sorted(grouped.keys()):
        group = grouped[name_key]
        categories = sorted(
            {
                _clean_cell_str(r.get("category"))
                for r in group
                if _clean_cell_str(r.get("category"))
            }
        )
        if not name_key:
            ambiguous_products.append(
                {
                    "menu_name_norm": name_key,
                    "menu_names": "",
                    "reason": "Nama menu kosong",
                    "categories": "",
                    "branches": "",
                    "row_count": len(group),
                }
            )
            continue

        if len(categories) != 1:
            menu_names = sorted({str(r.get("menu_name", "")) for r in group})
            branches = sorted(
                {str(r.get("branch_id", "")) for r in group if r.get("branch_id") is not None}
            )
            ambiguous_products.append(
                {
                    "menu_name_norm": name_key,
                    "menu_names": " | ".join(menu_names),
                    "reason": "Nama menu memiliki lebih dari satu kategori",
                    "categories": " | ".join(categories),
                    "branches": " | ".join(branches),
                    "row_count": len(group),
                }
            )
            continue

        names = list(
            dict.fromkeys(
                _clean_cell_str(r.get("menu_name"))
                for r in group
                if _clean_cell_str(r.get("menu_name"))
            )
        )
        descriptions = list(
            dict.fromkeys(
                _clean_cell_str(r.get("description"))
                for r in group
                if _clean_cell_str(r.get("description"))
            )
        )
        prices: list[float] = []
        for r in group:
            raw_price = _clean_cell_str(r.get("price"))
            if raw_price:
                try:
                    prices.append(float(raw_price))
                except ValueError:
                    continue
        branches_list = sorted(
            {
                _clean_cell_str(r.get("branch_id"))
                for r in group
                if _clean_cell_str(r.get("branch_id"))
            }
        )

        consistent_products.append(
            {
                "menu_name": names[0] if names else name_key,
                "menu_name_norm": name_key,
                "category": categories[0],
                "description": " ".join(descriptions),
                "price_median": float(statistics.median(prices)) if prices else None,
                "branch_ids": ", ".join(branches_list),
                "branch_count": len(branches_list),
                "source_row_count": len(group),
            }
        )

    if not consistent_products:
        raise ValueError("Tidak ada produk dengan label kategori konsisten setelah preprocessing.")

    return consistent_products, ambiguous_products


def identify_rare_categories(
    consistent_products: list[dict[str, Any]],
    min_class_count: int = 5,
) -> tuple[list[str], list[dict[str, Any]]]:
    """Identify eligible categories (>= min_class_count) and rare categories (< min_class_count)."""
    if min_class_count < 1:
        raise ValueError("min_class_count harus bernilai >= 1.")

    counts = Counter(p["category"] for p in consistent_products)
    ordered = sorted(counts.items(), key=lambda x: (-x[1], x[0]))
    eligible_categories = [cat for cat, cnt in ordered if cnt >= min_class_count]
    rare_categories = [
        {"category": cat, "unique_product_count": cnt}
        for cat, cnt in ordered
        if cnt < min_class_count
    ]
    return eligible_categories, rare_categories


def prepare_classification_dataset(
    consistent_products: list[dict[str, Any]],
    min_class_count: int = 5,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Filter consistent products to categories meeting min_class_count."""
    eligible_categories, rare_categories = identify_rare_categories(
        consistent_products, min_class_count=min_class_count
    )
    eligible_set = set(eligible_categories)
    classification_dataset = [
        dict(p) for p in consistent_products if p["category"] in eligible_set
    ]

    if len({p["category"] for p in classification_dataset}) < 2:
        raise ValueError("Kelas model kurang dari dua setelah filter kategori langka.")

    return classification_dataset, rare_categories
