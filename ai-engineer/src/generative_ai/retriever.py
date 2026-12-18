"""Sparse (BM25), Dense, and Hybrid (RRF) retrieval with metadata filtering."""

from __future__ import annotations

import math
import re
from collections import Counter
from typing import Any

import numpy as np

from src.preprocessing.text_cleaner import normalize_key

from .embeddings import EmbeddingIndex


_STOPWORDS_ID: set[str] = {
    "apa", "apakah", "berapa", "bagaimana", "dimana", "di", "ke", "dari", "yang",
    "dan", "atau", "untuk", "dengan", "pada", "adalah", "itu", "ini", "ada",
    "saja", "saya", "tolong", "ceritakan", "tentang", "info", "detail", "seperti",
    "kopilogi", "menu", "harga",
}


def tokenize_id(text: str | None) -> list[str]:
    """Tokenize Indonesian text while preserving menu names, numbers, and key terms."""
    norm = normalize_key(text)
    if not norm:
        return []
    tokens = [t for t in norm.split() if t not in _STOPWORDS_ID]
    return tokens if tokens else norm.split()


def matches_filters(doc: dict[str, Any], filters: dict[str, Any] | None = None) -> bool:
    """Check whether a document satisfies metadata and price constraints."""
    if not filters:
        return True
    if filters.get("branch_id"):
        if doc.get("branch_id") != filters["branch_id"]:
            return False
    if filters.get("document_type"):
        allowed = filters["document_type"]
        if isinstance(allowed, (list, tuple, set)):
            if doc.get("document_type") not in allowed:
                return False
        elif doc.get("document_type") != allowed:
            return False
    if filters.get("category"):
        if (doc.get("category") or "").lower() != str(filters["category"]).lower():
            return False
    if filters.get("product_type"):
        allowed_pt = filters["product_type"]
        if isinstance(allowed_pt, (list, tuple, set)):
            if doc.get("product_type") not in allowed_pt:
                return False
        elif doc.get("product_type") != allowed_pt:
            return False
    if filters.get("menu_id"):
        if doc.get("menu_id") != filters["menu_id"]:
            return False
    min_price = filters.get("min_price")
    max_price = filters.get("max_price")
    if min_price is not None or max_price is not None:
        price = doc.get("price")
        if price is None:
            return False
        if min_price is not None and float(price) < float(min_price):
            return False
        if max_price is not None and float(price) > float(max_price):
            return False
    return True


class BM25Retriever:
    """Okapi BM25 sparse retriever implemented in pure Python."""

    def __init__(self, docs: list[dict[str, Any]], k1: float = 1.5, b: float = 0.75) -> None:
        self.docs = docs
        self.k1 = k1
        self.b = b
        self.doc_tokens = [tokenize_id(d["content"]) for d in docs]
        self.doc_freqs = [Counter(toks) for toks in self.doc_tokens]
        self.doc_lens = [len(toks) for toks in self.doc_tokens]
        self.avgdl = sum(self.doc_lens) / len(docs) if docs else 1.0

        df: Counter[str] = Counter()
        for toks in self.doc_tokens:
            for t in set(toks):
                df[t] += 1
        n = len(docs)
        self.idf = {t: math.log(1.0 + (n - freq + 0.5) / (freq + 0.5)) for t, freq in df.items()}

    def search(
        self, query: str, top_k: int = 5, filters: dict[str, Any] | None = None
    ) -> list[dict[str, Any]]:
        q_tokens = tokenize_id(query)
        if not q_tokens:
            return []

        scored: list[tuple[float, str, dict[str, Any]]] = []
        for idx, doc in enumerate(self.docs):
            if not matches_filters(doc, filters):
                continue
            tf_map = self.doc_freqs[idx]
            dl = self.doc_lens[idx]
            score = 0.0
            for qt in q_tokens:
                if qt not in tf_map:
                    continue
                tf = tf_map[qt]
                idf = self.idf.get(qt, 0.0)
                denom = tf + self.k1 * (1.0 - self.b + self.b * (dl / self.avgdl))
                score += idf * (tf * (self.k1 + 1.0)) / denom
            if score > 0:
                scored.append((-score, doc["document_id"], doc))

        scored.sort(key=lambda x: (x[0], x[1]))
        results = []
        for neg_s, _, doc in scored[:top_k]:
            item = dict(doc)
            item["score"] = round(-neg_s, 6)
            item["retrieval_source"] = "bm25"
            results.append(item)
        return results


class DenseRetriever:
    """Cosine similarity dense retriever over normalized embeddings."""

    def __init__(self, docs: list[dict[str, Any]], index: EmbeddingIndex) -> None:
        self.docs = docs
        self.index = index
        if self.index.vectors is None:
            self.index.load()

    def search(
        self, query: str, top_k: int = 5, filters: dict[str, Any] | None = None
    ) -> list[dict[str, Any]]:
        if not normalize_key(query):
            return []
        q_vec = self.index.encode_query(query)
        sims = self.index.vectors @ q_vec

        scored: list[tuple[float, str, dict[str, Any]]] = []
        for idx, doc in enumerate(self.docs):
            if not matches_filters(doc, filters):
                continue
            scored.append((-float(sims[idx]), doc["document_id"], doc))

        scored.sort(key=lambda x: (x[0], x[1]))
        results = []
        for neg_s, _, doc in scored[:top_k]:
            item = dict(doc)
            item["score"] = round(-neg_s, 6)
            item["retrieval_source"] = "dense"
            results.append(item)
        return results


class HybridRetriever:
    """Combines BM25 + Dense retrieval via Reciprocal Rank Fusion (RRF) and exact lookup."""

    def __init__(
        self,
        docs: list[dict[str, Any]],
        bm25: BM25Retriever,
        dense: DenseRetriever,
        rrf_k: int = 60,
    ) -> None:
        self.docs = docs
        self.doc_map = {d["document_id"]: d for d in docs}
        self.bm25 = bm25
        self.dense = dense
        self.rrf_k = rrf_k

    def exact_menu_match(
        self, query: str, filters: dict[str, Any] | None = None
    ) -> list[dict[str, Any]]:
        """Find exact, substring, or close fuzzy menu_name matches across filtered documents."""
        from difflib import SequenceMatcher

        q_norm = normalize_key(query)
        if not q_norm:
            return []
        q_tokens = [t for t in q_norm.split() if t not in _STOPWORDS_ID]
        q_clean = " ".join(q_tokens) if q_tokens else q_norm

        exact_hits: list[dict[str, Any]] = []
        for d in self.docs:
            if d.get("document_type") != "menu":
                continue
            if not matches_filters(d, filters):
                continue
            m_norm = normalize_key(d.get("menu_name"))
            if not m_norm:
                continue
            if m_norm == q_norm or re.search(rf"\b{re.escape(m_norm)}\b", q_norm):
                item = dict(d)
                item["score"] = 1.0
                item["retrieval_source"] = "exact_match"
                exact_hits.append(item)
            elif len(q_clean) >= 4 and len(m_norm) >= 4:
                # Handle minor typos (e.g., "kapucino" vs "cappuccino", "pisng goreng" vs "pisang goreng")
                ratio = SequenceMatcher(None, q_clean, m_norm).ratio()
                if ratio >= 0.78:
                    item = dict(d)
                    item["score"] = round(ratio, 4)
                    item["retrieval_source"] = "fuzzy_match"
                    exact_hits.append(item)
        exact_hits.sort(key=lambda x: (-x["score"], x.get("branch_id") or "", x.get("menu_id") or ""))
        return exact_hits

    def structured_lookup(self, filters: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        """Deterministic structured lookup over KB documents."""
        matched = [dict(d) for d in self.docs if matches_filters(d, filters)]
        matched.sort(key=lambda x: (x.get("price") or 0.0, x.get("document_id")))
        return matched

    def search(
        self,
        query: str,
        top_k: int = 5,
        filters: dict[str, Any] | None = None,
        depth: int = 20,
        mode: str = "hybrid",
    ) -> list[dict[str, Any]]:
        """Retrieve Top-K unique documents using 'bm25', 'dense', or 'hybrid' (RRF)."""
        if not normalize_key(query):
            return []
        if mode == "bm25":
            return self.bm25.search(query, top_k=top_k, filters=filters)
        if mode == "dense":
            return self.dense.search(query, top_k=top_k, filters=filters)

        sparse_hits = self.bm25.search(query, top_k=depth, filters=filters)
        dense_hits = self.dense.search(query, top_k=depth, filters=filters)

        rrf_scores: dict[str, float] = {}
        for rank, hit in enumerate(sparse_hits, start=1):
            did = hit["document_id"]
            rrf_scores[did] = rrf_scores.get(did, 0.0) + 1.0 / (self.rrf_k + rank)
        for rank, hit in enumerate(dense_hits, start=1):
            did = hit["document_id"]
            rrf_scores[did] = rrf_scores.get(did, 0.0) + 1.0 / (self.rrf_k + rank)

        # Boost exact menu matches deterministically to top when present
        exact_hits = self.exact_menu_match(query, filters=filters)
        for hit in exact_hits:
            did = hit["document_id"]
            rrf_scores[did] = rrf_scores.get(did, 0.0) + 1.0

        ranked = sorted(rrf_scores.items(), key=lambda x: (-x[1], x[0]))
        results: list[dict[str, Any]] = []
        for did, score in ranked[:top_k]:
            item = dict(self.doc_map[did])
            item["score"] = round(score, 6)
            item["retrieval_source"] = "hybrid_rrf"
            results.append(item)
        return results
