# Phase 4 — Generative AI & Hybrid RAG

Dokumen ini menjelaskan arsitektur, struktur *knowledge base*, strategi *hybrid retrieval*, *prompt guardrails*, serta hasil evaluasi aktual **Phase 4** pada `ai-engineer/`.

---

## 1. Arsitektur Sistem (`src/generative_ai/`)
- **`kb_builder.py`:** Membangun `245` dokumen terverifikasi dari canonical sources (`menus_clean.csv` `183`, `branches_clean.csv` `3`, `general_information_clean.csv` `9`, `faq_dataset.json` `26`, `website_kopilogi.json` `24`) menggunakan `derive_product_type()` (`Opieun` → `snack`) dan tanpa duplikasi FAQ tertanam.
- **`embeddings.py`:** Mengelola indeks vektor ternormalisasi (`kb_embeddings.npz`) + checksum SHA-256 + deteksi *stale index*. Mendukung `sentence-transformers` (`intfloat/multilingual-e5-small`) pada CPU serta fallback deterministik lokal `tfidf_svd_fallback` bila paket tidak terpasang.
- **`retriever.py`:** Menyediakan `BM25Retriever` (tokenisasi Bahasa Indonesia dengan stopword filtering), `DenseRetriever` (cosine similarity), dan `HybridRetriever` (Reciprocal Rank Fusion + *exact/fuzzy menu match* + *structured lookup* dengan metadata/budget filtering sebelum Top-K).
- **`llm_provider.py` & `guardrails.py`:** Antarmuka modular `GeminiProvider`, `OllamaProvider`, dan `RetrievalOnlyProvider` beserta deteksi *prompt injection* dan `validate_response()` (mencegah halusinasi harga, stok, cabang, maupun kebocoran kredensial).
- **`orchestrator.py`:** `KopilogiAssistant` dan fungsi publik `ask_kopilogi(query, branch_id=None, top_k=3)` yang mengintegrasikan *intent routing* (`11` intent), `MenuRecommender(method="word", top_k=3, refined=True)`, dan Hybrid RAG.

## 2. Hasil Evaluasi Aktual (52 Pertanyaan Uji)
- **Statistik Knowledge Base:** `245` dokumen (`183` menu, `3` branch, `9` general info, `26` business FAQ, `6` website feature, `6` website guide, `12` website FAQ).
- **Perbandingan Retrieval (`31` kueri ground truth, `K=3`, `tfidf_svd_fallback`):**
  - **BM25:** `Hit@3 = 0.5806`, `Precision@3 = 0.2043`, `Recall@3 = 0.5699`, `MRR = 0.4570`, `nDCG@3 = 0.4813`, `avg_latency = 0.270 ms`
  - **Dense (`tfidf_svd_fallback`):** `Hit@3 = 0.5161`, `Precision@3 = 0.1828`, `Recall@3 = 0.5054`, `MRR = 0.4086`, `nDCG@3 = 0.4267`, `avg_latency = 2.815 ms`
  - **Hybrid RRF:** `Hit@3 = 0.5484`, `Precision@3 = 0.1935`, `Recall@3 = 0.5376`, `MRR = 0.4355`, `nDCG@3 = 0.4547`, `avg_latency = 12.028 ms`
  - `branch_violation_rate = 0.0` dan `empty_retrieval_rate = 0.0` di seluruh mode.
- **Orkestrasi & Guardrails (`52/52`):** Akurasi *intent routing* `52/52 (100.00%)`, `price_constraint_violation_rate = 0.0`, serta seluruh uji *prompt injection* dan `availability_question` (`availability_status="unknown"`) ditangani sesuai aturan.
- **Evaluasi Generatif Live LLM:** **`NOT TESTED`** (karena `GEMINI_API_KEY` tidak tersedia pada `.env`; seluruh eksekusi berjalan dalam mode `retrieval_only`, sedangkan perilaku guardrails LLM diuji via `_MockLLMProvider` di `tests/test_rag.py`).

## 3. Cara Menjalankan (PowerShell & Jupyter `.venv`)
```powershell
.venv\Scripts\python.exe -m unittest discover -s ai-engineer/tests -v
```
Notebook di `ai-engineer/notebooks/04_generative_ai/`:
1. `06_knowledge_base_preparation.ipynb`
2. `07_hybrid_retrieval.ipynb`
3. `08_generative_ai_rag.ipynb`
4. `09_rag_evaluation.ipynb`
