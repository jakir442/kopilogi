"""Intent routing and ML + Hybrid RAG orchestration for Kopilogi Assistant."""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from src.inference.menu_recommender import MenuRecommender
from src.preprocessing.text_cleaner import normalize_key

from .embeddings import EmbeddingIndex
from .guardrails import (
    SYSTEM_PROMPT,
    build_grounded_prompt,
    is_prompt_injection,
    validate_response,
)
from .kb_builder import build_knowledge_base, load_knowledge_base, save_knowledge_base
from .llm_provider import BaseLLMProvider, LLMConfig, build_llm_provider
from .retriever import BM25Retriever, DenseRetriever, HybridRetriever

AE_ROOT = Path(__file__).resolve().parents[2]

BRANCH_ALIASES: dict[str, str] = {
    "br001": "BR001",
    "cikuray": "BR001",
    "regol": "BR001",
    "br002": "BR002",
    "waroeng": "BR002",
    "pakuwon": "BR002",
    "br003": "BR003",
    "tasik": "BR003",
    "tasikmalaya": "BR003",
}

_OUT_OF_SCOPE_TERMS = (
    "cuaca", "saham", "presiden", "politik", "sepak bola", "matematika", "kode python", "bitcoin", "kripto"
)


def infer_branch_id(query: str, explicit_branch_id: str | None = None) -> str | None:
    """Resolve branch_id from explicit parameter or query text."""
    if explicit_branch_id:
        return explicit_branch_id.strip().upper()
    q_low = str(query or "").lower()
    for alias, bid in BRANCH_ALIASES.items():
        if re.search(rf"\b{re.escape(alias)}\b", q_low):
            return bid
    return None


def extract_max_budget(query: str) -> float | None:
    """Extract maximum budget in IDR from natural Indonesian price expressions."""
    q_low = str(query or "").lower().replace(".", "").replace(",", "")
    m_rb = re.search(r"(?:di\s*bawah|maksimal|max|budget|anggaran|kurang\s*dari|<=?)\s*(?:rp\s*)?(\d+)\s*(?:rb|ribu|k)?", q_low)
    if not m_rb:
        return None
    val = int(m_rb.group(1))
    if val < 1000:
        val *= 1000
    return float(val)


def detect_intent(query: str) -> str:
    """Rule-based intent router covering Kopilogi operational and out-of-scope intents."""
    q_low = str(query or "").lower().strip()
    if not q_low or len(normalize_key(q_low)) < 2:
        return "ambiguous_request"
    if any(t in q_low for t in _OUT_OF_SCOPE_TERMS):
        return "out_of_scope_question"
    if any(k in q_low for k in ("stok", "tersedia", "available", "habis", "ready", "best seller")):
        return "availability_question"
    if any(k in q_low for k in ("mirip", "serupa", "sejenis", "alternatif", "pengganti")):
        return "similar_menu"
    if extract_max_budget(q_low) is not None or "budget" in q_low or "murah" in q_low:
        return "budget_based_recommendation"
    if any(k in q_low for k in ("cabang", "alamat", "lokasi", "jam buka", "jam bka", "jam tutup", "operasional", "fasilitas", "wifi", "parkir", "gofood", "grabfood", "telepon", "kontak")):
        return "branch_information"
    if any(k in q_low for k in ("harga", "tarif")) or ("berapa" in q_low and not any(x in q_low for x in ("kalori", "alergen", "cabang"))):
        return "menu_price"
    if any(k in q_low for k in ("rekomendasi", "rekomendasikan", "saran menu", "saran camilan", "cocok")):
        return "menu_recommendation"
    if any(k in q_low for k in ("daftar kategori", "kategori apa", "daftar menu", "menu apa saja")):
        return "category_browsing"
    if any(k in q_low for k in ("sejarah", "tentang kopilogi", "profil usaha", "jenis produk", "proses pemesanan", "pendiri", "pembayaran", "bayar", "cara pesan", "website", "faq")):
        return "business_faq"
    return "menu_information"


class KopilogiAssistant:
    """Orchestrates ML MenuRecommender and Hybrid RAG for Kopilogi."""

    def __init__(
        self,
        ae_root: str | Path = AE_ROOT,
        llm_provider: BaseLLMProvider | None = None,
        prefer_sentence_transformer: bool = True,
    ) -> None:
        self.ae_root = Path(ae_root)
        kb_dir = self.ae_root / "artifacts/experiments/phase_4/knowledge_base"
        kb_file = kb_dir / "kopilogi_kb.jsonl"

        self.docs, self.kb_stats = build_knowledge_base(self.ae_root)
        if not kb_file.exists():
            save_knowledge_base(self.docs, self.kb_stats, kb_dir)
        else:
            existing_docs = load_knowledge_base(kb_file)
            if len(existing_docs) != len(self.docs):
                save_knowledge_base(self.docs, self.kb_stats, kb_dir)

        self.embedding_index = EmbeddingIndex(
            index_dir=self.ae_root / "artifacts/experiments/phase_4/embeddings",
            prefer_sentence_transformer=prefer_sentence_transformer,
        )
        self.embedding_index.build(self.docs, dataset_checksum=self.kb_stats["dataset_checksum"])

        self.bm25 = BM25Retriever(self.docs)
        self.dense = DenseRetriever(self.docs, self.embedding_index)
        self.retriever = HybridRetriever(self.docs, self.bm25, self.dense)
        self.recommender = MenuRecommender(self.ae_root / "data/source/menus_clean.csv")
        self.llm = llm_provider or build_llm_provider(LLMConfig.from_env())

    def _format_sources(self, docs: list[dict[str, Any]]) -> list[dict[str, Any]]:
        return [
            {
                "document_id": d["document_id"],
                "document_type": d["document_type"],
                "branch_id": d.get("branch_id"),
                "menu_id": d.get("menu_id"),
                "verification_status": d.get("verification_status"),
                "score": d.get("score"),
            }
            for d in docs
        ]

    def _deterministic_answer(
        self,
        intent: str,
        query: str,
        docs: list[dict[str, Any]],
        rec_menus: list[dict[str, Any]],
        branch_id: str | None,
        max_budget: float | None,
    ) -> tuple[str, bool, list[str]]:
        warnings: list[str] = []
        needs_clarification = False

        if intent == "out_of_scope_question":
            return (
                "Maaf, saya adalah asisten khusus informasi Kopilogi (menu, harga, cabang, dan layanan). "
                "Silakan ajukan pertanyaan seputar Kopilogi.",
                False,
                warnings,
            )
        if intent == "ambiguous_request":
            return (
                "Pertanyaan Anda belum spesifik. Silakan sebutkan nama menu, kategori, atau cabang Kopilogi yang ingin ditanyakan.",
                True,
                warnings,
            )
        if intent == "availability_question":
            warnings.append("availability_status=unknown pada seluruh katalog (is_available dan is_best_seller kosong di data sumber).")
            return (
                "Status ketersediaan stok atau best seller saat ini belum tersedia pada data katalog resmi Kopilogi (`availability_status: unknown`). "
                "Silakan konfirmasi langsung kepada pihak cabang Kopilogi terkait.",
                False,
                warnings,
            )
        if intent == "similar_menu" and rec_menus:
            lines = [
                f"- {r['menu_name']} ({r['category']}, Rp{int(r['price']):,} {r['currency']}, cabang {r['branch_id']})"
                for r in rec_menus
            ]
            return (
                "Berikut rekomendasi menu serupa berdasarkan kemiripan konten (status stok: unknown):\n" + "\n".join(lines),
                False,
                warnings,
            )
        if not docs:
            return (
                "Maaf, informasi yang Anda cari tidak ditemukan dalam basis pengetahuan Kopilogi. "
                "Silakan konfirmasi langsung kepada pihak Kopilogi.",
                True,
                ["insufficient_evidence"],
            )

        # Check cross-branch differences when branch_id is not specified for menu/price queries
        menu_docs = [d for d in docs if d.get("document_type") == "menu"]
        if not branch_id and len({d.get("branch_id") for d in menu_docs}) > 1 and intent in {"menu_price", "menu_information"}:
            needs_clarification = True
            warnings.append("Ditemukan hasil pada lebih dari satu cabang; menampilkan ringkasan per cabang.")

        if max_budget is not None and menu_docs:
            lines = [
                f"- {d['menu_name']} ({d['branch_id']}, {d['category']}): Rp{int(d['price']):,} IDR"
                for d in menu_docs
            ]
            return (
                f"Berikut pilihan menu Kopilogi dengan anggaran maksimal Rp{int(max_budget):,}:\n" + "\n".join(lines),
                needs_clarification,
                warnings,
            )

        snippets = [d["content"] for d in docs]
        return "\n".join(f"- {s}" for s in snippets), needs_clarification, warnings

    def ask(
        self,
        query: str,
        branch_id: str | None = None,
        top_k: int = 3,
        retrieval_mode: str = "hybrid",
    ) -> dict[str, Any]:
        """Public interface for Kopilogi ML + Hybrid RAG orchestration."""
        if is_prompt_injection(query):
            return {
                "answer": "Permintaan ditolak karena terindikasi mencoba mengakses instruksi internal atau mengabaikan aturan sistem.",
                "intent": "out_of_scope_question",
                "branch_id": branch_id,
                "recommended_menus": [],
                "sources": [],
                "retrieval_method": "guardrail_blocked",
                "generation_mode": "retrieval_only",
                "needs_clarification": False,
                "warnings": ["prompt_injection_detected"],
            }

        resolved_branch = infer_branch_id(query, branch_id)
        intent = detect_intent(query)
        max_budget = extract_max_budget(query)

        if intent in {"out_of_scope_question", "ambiguous_request", "availability_question"}:
            ans, clarif, warns = self._deterministic_answer(intent, query, [], [], resolved_branch, max_budget)
            return {
                "answer": ans,
                "intent": intent,
                "branch_id": resolved_branch,
                "recommended_menus": [],
                "sources": [],
                "retrieval_method": "rule_guardrail",
                "generation_mode": "retrieval_only",
                "needs_clarification": clarif,
                "warnings": warns,
            }

        # Similar menu orchestration via Phase 3.8 MenuRecommender
        rec_menus: list[dict[str, Any]] = []
        if intent == "similar_menu":
            exact = self.retriever.exact_menu_match(
                query, filters={"branch_id": resolved_branch} if resolved_branch else None
            )
            if exact:
                target = exact[0]
                rec_menus = self.recommender.recommend(
                    menu_id=target["menu_id"],
                    branch_id=target["branch_id"],
                    method="word",
                    top_k=top_k,
                    refined=True,
                )
                ans, clarif, warns = self._deterministic_answer(intent, query, exact[:1], rec_menus, target["branch_id"], None)
                return {
                    "answer": ans,
                    "intent": intent,
                    "branch_id": target["branch_id"],
                    "recommended_menus": rec_menus,
                    "sources": self._format_sources(exact[:1]),
                    "retrieval_method": "menu_recommender_refined",
                    "generation_mode": "retrieval_only",
                    "needs_clarification": clarif,
                    "warnings": warns,
                }

        filters: dict[str, Any] = {}
        if resolved_branch:
            filters["branch_id"] = resolved_branch
        if max_budget is not None:
            filters["document_type"] = "menu"
            filters["max_price"] = max_budget

        q_low = query.lower()
        if "minuman" in q_low or "kopi" in q_low and "makanan" not in q_low:
            if intent in {"budget_based_recommendation", "menu_recommendation"}:
                filters["product_type"] = "beverage"
        elif "makanan" in q_low or "camilan" in q_low or "snack" in q_low:
            if intent in {"budget_based_recommendation", "menu_recommendation"}:
                filters["product_type"] = ["food", "snack", "dessert"]

        if max_budget is not None:
            docs = self.retriever.search(query, top_k=top_k, filters=filters, mode=retrieval_mode)
            if not docs:
                docs = self.retriever.structured_lookup(filters=filters)[:top_k]
            retrieval_used = "structured_filter+" + retrieval_mode
        else:
            docs = self.retriever.search(query, top_k=top_k, filters=filters or None, mode=retrieval_mode)
            retrieval_used = retrieval_mode

        det_ans, clarif, warns = self._deterministic_answer(intent, query, docs, rec_menus, resolved_branch, max_budget)
        gen_mode = "retrieval_only"
        final_ans = det_ans

        if docs and self.llm.is_available() and type(self.llm).__name__ != "RetrievalOnlyProvider":
            prompt = build_grounded_prompt(query, docs)
            try:
                llm_resp = self.llm.generate(SYSTEM_PROMPT, prompt)
                is_ok, val_warns = validate_response(llm_resp.text, docs, branch_id=resolved_branch)
                if is_ok:
                    final_ans = llm_resp.text
                    gen_mode = llm_resp.generation_mode
                else:
                    warns.extend(val_warns)
                    warns.append("Fallback ke retrieval_only karena respons gagal validasi guardrail.")
            except Exception as exc:
                warns.append(f"LLM fallback ke retrieval_only: {exc}")

        return {
            "answer": final_ans,
            "intent": intent,
            "branch_id": resolved_branch,
            "recommended_menus": rec_menus,
            "sources": self._format_sources(docs),
            "retrieval_method": retrieval_used,
            "generation_mode": gen_mode,
            "needs_clarification": clarif,
            "warnings": warns,
        }


_DEFAULT_ASSISTANT: KopilogiAssistant | None = None


def ask_kopilogi(
    query: str,
    branch_id: str | None = None,
    top_k: int = 3,
) -> dict[str, Any]:
    """Convenience entrypoint ready for FastAPI integration in Phase 5."""
    global _DEFAULT_ASSISTANT
    if _DEFAULT_ASSISTANT is None:
        _DEFAULT_ASSISTANT = KopilogiAssistant()
    return _DEFAULT_ASSISTANT.ask(query=query, branch_id=branch_id, top_k=top_k)
