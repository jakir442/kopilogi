"""Content-based menu recommendation service with branch-aware and product-type filtering."""

from __future__ import annotations

import csv
import math
from collections import Counter
from pathlib import Path
from typing import Any

from src.preprocessing.text_cleaner import clean_menu_text, normalize_key

AE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_SOURCE_MENU_PATH = AE_ROOT / "data/source/menus_clean.csv"

# Derived product-type mapping for recommendation filtering without modifying source CSVs.
# Fixes M103-M117 (Opieun) mislabeled as 'beverage' in raw category_group.
CATEGORY_TO_PRODUCT_TYPE: dict[str, str] = {
    "Base Espresso": "beverage",
    "Bottled Coffee": "beverage",
    "Es Kopilogi": "beverage",
    "Freefrapp": "beverage",
    "Kopipora": "beverage",
    "Minuman (Koplog)": "beverage",
    "Minuman (Limun)": "beverage",
    "Minuman (Non Kopi)": "beverage",
    "Minuman (Teh)": "beverage",
    "Mocktail Shaken": "beverage",
    "Ngopay (Ngopi bari mayan)": "beverage",
    "Non/Coffee & Tonic": "beverage",
    "Indomie Series": "food",
    "Nasi": "food",
    "Pasta": "food",
    "Wings Platter": "food",
    "Bites & Fries": "snack",
    "Opieun": "snack",
    "Sweet Treats": "dessert",
    "Ngopay (Paket)": "package",
}

COMPATIBLE_PRODUCT_TYPES: dict[str, set[str]] = {
    "beverage": {"beverage"},
    "food": {"food", "snack"},
    "snack": {"snack", "dessert", "food"},
    "dessert": {"dessert", "snack"},
    "package": {"package"},
}


def derive_product_type(category: str, raw_category_group: str = "") -> str:
    """Derive canonical product_type from menu category without altering source data."""
    cat_clean = (category or "").strip()
    if cat_clean in CATEGORY_TO_PRODUCT_TYPE:
        return CATEGORY_TO_PRODUCT_TYPE[cat_clean]
    grp = (raw_category_group or "").strip().lower()
    return grp if grp in COMPATIBLE_PRODUCT_TYPES else "unknown"


def _tokenize_word_ngrams(text: str) -> list[str]:
    tokens = text.split()
    unigrams = list(tokens)
    bigrams = [f"{tokens[i]} {tokens[i + 1]}" for i in range(len(tokens) - 1)]
    return unigrams + bigrams


def _tokenize_char_wb_ngrams(text: str, min_n: int = 2, max_n: int = 5) -> list[str]:
    grams: list[str] = []
    for word in text.split():
        padded = f" {word} "
        length = len(padded)
        for n in range(min_n, max_n + 1):
            if length < n:
                continue
            for i in range(length - n + 1):
                grams.append(padded[i : i + n])
    return grams


def _build_tfidf_vectors(
    documents: list[str], method: str
) -> list[dict[str, float]]:
    if method not in {"word", "char"}:
        raise ValueError(f"Metode tidak dikenal: {method!r}. Gunakan 'word' atau 'char'.")

    tokenizer = _tokenize_word_ngrams if method == "word" else _tokenize_char_wb_ngrams
    doc_tfs: list[Counter[str]] = []
    df_counts: Counter[str] = Counter()

    for doc in documents:
        tf = Counter(tokenizer(doc))
        doc_tfs.append(tf)
        for term in tf:
            df_counts[term] += 1

    n_docs = len(documents)
    vectors: list[dict[str, float]] = []
    for tf in doc_tfs:
        weights: dict[str, float] = {}
        for term, freq in tf.items():
            sublinear_tf = 1.0 + math.log(freq)
            idf = math.log((1.0 + n_docs) / (1.0 + df_counts[term])) + 1.0
            weights[term] = sublinear_tf * idf
        norm = math.sqrt(sum(w * w for w in weights.values()))
        if norm > 0:
            weights = {t: w / norm for t, w in weights.items()}
        vectors.append(weights)
    return vectors


def _cosine(vec_a: dict[str, float], vec_b: dict[str, float]) -> float:
    if len(vec_a) > len(vec_b):
        vec_a, vec_b = vec_b, vec_a
    return sum(val * vec_b.get(term, 0.0) for term, val in vec_a.items())


class MenuRecommender:
    """Content-based recommender over operational Kopilogi menus."""

    def __init__(self, source_path: str | Path = DEFAULT_SOURCE_MENU_PATH) -> None:
        self.source_path = Path(source_path)
        if not self.source_path.exists():
            raise FileNotFoundError(f"Dataset menu tidak ditemukan di: {self.source_path}")

        with self.source_path.open("r", encoding="utf-8-sig", newline="") as f:
            raw_rows = list(csv.DictReader(f))

        self.catalog: list[dict[str, Any]] = []
        for row in raw_rows:
            name = (row.get("menu_name") or "").strip()
            name_norm = normalize_key(name)
            if not name_norm:
                continue
            category = (row.get("category") or "").strip()
            raw_group = (row.get("category_group") or "").strip()
            product_type = derive_product_type(category, raw_group)
            description = (row.get("description") or "").strip()
            raw_price = (row.get("price") or "").strip()
            price = float(raw_price) if raw_price else None
            avail_raw = (row.get("is_available") or "").strip()
            is_available = None if avail_raw == "" else avail_raw.lower() == "true"

            rec_text = clean_menu_text(f"{name}. {category}. {description}")
            self.catalog.append(
                {
                    "menu_id": (row.get("menu_id") or "").strip(),
                    "branch_id": (row.get("branch_id") or "").strip(),
                    "menu_name": name,
                    "menu_name_norm": name_norm,
                    "category": category,
                    "raw_category_group": raw_group,
                    "product_type": product_type,
                    "description": description,
                    "price": price,
                    "currency": (row.get("currency") or "IDR").strip(),
                    "is_available": is_available,
                    "availability_status": "unknown" if is_available is None else str(is_available),
                    "recommendation_text": rec_text,
                }
            )

        texts = [item["recommendation_text"] for item in self.catalog]
        self._vectors = {
            "word": _build_tfidf_vectors(texts, "word"),
            "char": _build_tfidf_vectors(texts, "char"),
        }

    def find_candidates(
        self,
        menu_name: str | None = None,
        menu_id: str | None = None,
        branch_id: str | None = None,
    ) -> list[dict[str, Any]]:
        """Find matching catalog entries by menu_id or normalized menu_name."""
        matches = self.catalog
        if branch_id:
            matches = [r for r in matches if r["branch_id"] == branch_id]
        if menu_id:
            return [r for r in matches if r["menu_id"] == menu_id]
        if menu_name:
            key = normalize_key(menu_name)
            return [r for r in matches if r["menu_name_norm"] == key]
        return []

    def recommend(
        self,
        menu_name: str | None = None,
        menu_id: str | None = None,
        branch_id: str | None = None,
        method: str = "word",
        top_k: int = 5,
        refined: bool = False,
    ) -> list[dict[str, Any]]:
        """Return Top-K similar menus with disambiguation, branch filtering, and optional product-type compatibility."""
        if not isinstance(top_k, int) or top_k < 1:
            raise ValueError("top_k harus berupa bilangan bulat >= 1.")
        if method not in self._vectors:
            raise ValueError(f"Metode tidak dikenal: {method!r}. Gunakan 'word' atau 'char'.")
        if not menu_id and not (menu_name and str(menu_name).strip()):
            raise ValueError("Harap berikan menu_name atau menu_id yang valid.")

        matches = self.find_candidates(menu_name=menu_name, menu_id=menu_id, branch_id=branch_id)
        if not matches:
            raise ValueError(
                f"Menu tidak ditemukan pada katalog (menu_name={menu_name!r}, menu_id={menu_id!r}, branch_id={branch_id!r})."
            )

        unique_signatures = {(m["menu_name_norm"], m["category"], m["branch_id"]) for m in matches}
        if len(unique_signatures) > 1 and not menu_id:
            candidate_ids = [f"{m['menu_id']} ({m['branch_id']} - {m['category']})" for m in matches]
            raise ValueError(
                "Nama menu ambigu / ditemukan di beberapa cabang atau kategori. "
                f"Tentukan menu_id atau branch_id secara spesifik: {candidate_ids}"
            )

        query_item = matches[0]
        query_idx = self.catalog.index(query_item)
        vectors = self._vectors[method]
        query_vec = vectors[query_idx]
        allowed_types = COMPATIBLE_PRODUCT_TYPES.get(query_item["product_type"])

        scored: list[tuple[float, str, str, dict[str, Any]]] = []
        seen_names: set[str] = set()
        for idx, cand in enumerate(self.catalog):
            if cand["menu_id"] == query_item["menu_id"]:
                continue
            if cand["menu_name_norm"] == query_item["menu_name_norm"]:
                continue
            if branch_id and cand["branch_id"] != branch_id:
                continue
            if refined and allowed_types is not None and cand["product_type"] not in allowed_types:
                continue

            dedup_key = f"{cand['branch_id']}::{cand['menu_name_norm']}" if not branch_id else cand["menu_name_norm"]
            if dedup_key in seen_names:
                continue
            seen_names.add(dedup_key)

            sim = _cosine(query_vec, vectors[idx])
            scored.append((-sim, cand["menu_name_norm"], cand["menu_id"], cand))

        scored.sort(key=lambda item: (item[0], item[1], item[2]))
        selected = scored[:top_k]

        results: list[dict[str, Any]] = []
        for neg_sim, _, _, cand in selected:
            sim_score = round(-neg_sim, 6)
            results.append(
                {
                    "menu_id": cand["menu_id"],
                    "branch_id": cand["branch_id"],
                    "menu_name": cand["menu_name"],
                    "category": cand["category"],
                    "raw_category_group": cand["raw_category_group"],
                    "product_type": cand["product_type"],
                    "price": cand["price"],
                    "currency": cand["currency"],
                    "availability_status": cand["availability_status"],
                    "similarity_score": sim_score,
                    "method": method,
                    "mode": "refined" if refined else "baseline",
                    "fallback_note": (
                        "Kemiripan leksikal nol; hasil bersifat fallback urutan katalog."
                        if sim_score == 0.0
                        else None
                    ),
                }
            )
        return results
