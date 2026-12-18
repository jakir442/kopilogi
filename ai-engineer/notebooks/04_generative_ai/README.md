# 04 | Generative AI & Hybrid RAG

Folder ini berisi notebook implementasi dan evaluasi **Phase 4 — Generative AI & Hybrid RAG** menggunakan kernel `.venv` lokal.

## Daftar Notebook

| Notebook | Tujuan | Output |
|---|---|---|
| [06_knowledge_base_preparation.ipynb](06_knowledge_base_preparation.ipynb) | Membangun `245` dokumen KB terstruktur dari canonical sources DS | `artifacts/experiments/phase_4/knowledge_base/` |
| [07_hybrid_retrieval.ipynb](07_hybrid_retrieval.ipynb) | Membangun indeks embedding persisten & uji **BM25 + Dense + Hybrid RRF** | `artifacts/experiments/phase_4/embeddings/` |
| [08_generative_ai_rag.ipynb](08_generative_ai_rag.ipynb) | Orkestrasi `KopilogiAssistant`, `MenuRecommender`, *guardrails*, & fallback `retrieval_only` | Simulasi percakapan & validasi guardrail |
| [09_rag_evaluation.ipynb](09_rag_evaluation.ipynb) | Evaluasi `52` pertanyaan uji (BM25 vs Dense vs Hybrid, intent, budget) | `artifacts/experiments/phase_4/evaluation/` |

## Catatan
- Evaluasi live LLM berstatus **`NOT TESTED`** apabila `GEMINI_API_KEY` belum diisi di `.env` (otomatis menggunakan mode `retrieval_only`).
- Detail teknis lengkap tersedia di [docs/phase_4_generative_ai_rag.md](../../docs/phase_4_generative_ai_rag.md).
