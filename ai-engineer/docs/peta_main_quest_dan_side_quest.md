# Peta Main Quest dan Side Quest — Kopilogi AI Engineer (19 Kriteria)

Dokumen ini memetakan **7 Main Quest (`MQ01`–`MQ07`)** dan **12 Side Quest (`SQ01`–`SQ12`)** sesuai rubrik resmi dari pengguna terhadap bukti aktual pada branch `Next-Gen-AI-Engineer`. Status dibedakan menjadi **Terpenuhi**, **Sebagian**, **Belum terpenuhi**, dan **Belum terverifikasi** (tanpa mengklaim kelulusan resmi).

---

## Ringkasan 19 Kriteria

| ID | Kriteria Singkat | Folder & File Utama | Status | Kekurangan / Tindak Lanjut |
|---|---|---|---|---|
| **MQ01** | Menjelaskan masalah model di README | [ai-engineer/README.md](../README.md) | **Terpenuhi** | — |
| **MQ02** | Model AI sesuai data tim DS | [03_menu_classification.ipynb](../notebooks/03_machine_learning/03_menu_classification.ipynb), [menu_recommender.py](../src/inference/menu_recommender.py) | **Terpenuhi** | `12` menu ambigu & `11` kelas `< 5` menunggu konfirmasi DS/PIC |
| **MQ03** | Tahapan preprocessing sebelum model | [02_data_preprocessing.ipynb](../notebooks/02_preprocessing/02_data_preprocessing.ipynb), [src/preprocessing/](../src/preprocessing/menu_pipeline.py) | **Terpenuhi** | — |
| **MQ04** | Mencantumkan sumber data/library di README | [ai-engineer/README.md](../README.md), [data/README.md](../data/README.md) | **Terpenuhi** | — |
| **MQ05** | Fitur generatif AI memakai API proprietary | [llm_provider.py](../src/generative_ai/llm_provider.py), [orchestrator.py](../src/generative_ai/orchestrator.py) | **Belum terverifikasi** | Kode `GeminiProvider` tersedia, tetapi live Gemini API **`NOT TESTED`** (tanpa API key) |
| **MQ06** | Bandingkan ≥ 2 model + tabel & alasan di README | [ai-engineer/README.md](../README.md), [05_model_evaluation_selection.ipynb](../notebooks/03_machine_learning/05_model_evaluation_selection.ipynb) | **Terpenuhi** | Held-out test kecil (`n=14`) |
| **MQ07** | REST API online & kolaborasi Full-stack | [src/api/main.py](../src/api/main.py), [docs/api_contract.md](api_contract.md), [backend_integration_guide.md](backend_integration_guide.md) | **Sebagian** | FastAPI lokal teruji (`27/27`, `9/9` smoke test); deployment online & integrasi Next.js **`NOT TESTED`** |
| **SQ01** | Cek & tangani *class imbalance* di README | [ai-engineer/README.md](../README.md), [02_data_preprocessing.ipynb](../notebooks/02_preprocessing/02_data_preprocessing.ipynb) | **Terpenuhi** | `11` kelas `< 5` diisolasi; `class_weight="balanced"` dipakai di `LinearSVC` |
| **SQ02** | Teknik peningkatan kinerja (tuning) + efek di README | [03_menu_classification.ipynb](../notebooks/03_machine_learning/03_menu_classification.ipynb), [ai-engineer/README.md](../README.md) | **Sebagian** | Implementasi & runtime `GridSearchCV` 3-fold ada, namun belum ada tabel perbandingan *before vs after tuning* di README |
| **SQ03** | Uji pada data uji tersisih + metrik & hasil di README | [ai-engineer/README.md](../README.md), [best_model_classification_report.csv](../artifacts/reports/evaluation/best_model_classification_report.csv), [05_model_evaluation_selection.ipynb](../notebooks/03_machine_learning/05_model_evaluation_selection.ipynb) | **Terpenuhi** | Held-out test `n=14` (`Accuracy=0.8571`, `Macro F1=0.8750`), classification report, & prediksi terdokumentasi di README |
| **SQ04** | Model tambahan yang dilatih & melengkapi model utama | [menu_recommender.py](../src/inference/menu_recommender.py), [04_menu_recommendation.ipynb](../notebooks/03_machine_learning/04_menu_recommendation.ipynb) | **Sebagian** | `MenuRecommender` (TF-IDF + cosine similarity pada `183` menu) melengkapi model utama dan aktif di API, tetapi bersifat *unsupervised* & validasi relevansi manusia penuh (`1,004` pasangan) masih pending |
| **SQ05** | Sistem RAG (generation + embedding + vector database) | [embeddings.py](../src/generative_ai/embeddings.py), [retriever.py](../src/generative_ai/retriever.py), [orchestrator.py](../src/generative_ai/orchestrator.py) | **Sebagian** | Memakai `tfidf_svd_fallback` + file `.npz` NumPy (belum vector DB terpisah seperti ChromaDB/FAISS) & live LLM generation **`NOT TESTED`** |
| **SQ06** | Model klasifikasi minimal 4 intent | *Belum ditemukan* | **Belum terpenuhi** | `LinearSVC` hanya memprediksi `8` kategori menu; router intent chat saat ini masih *rule-based* (`detect_intent()`) |
| **SQ07** | Structured prompt dan *few-shot* | [guardrails.py](../src/generative_ai/guardrails.py), [rag_evaluation.md](rag_evaluation.md) | **Sebagian** | Template `SYSTEM_PROMPT` & `build_grounded_prompt()` tersedia + teruji di mode `retrieval_only`; belum ada contoh *few-shot* & live LLM **`NOT TESTED`** |
| **SQ08** | Tolak pertanyaan luar konteks + uji ≥ 10 pertanyaan di README | [sq08_out_of_scope_10.csv](../artifacts/experiments/phase_6/sq08_out_of_scope_10.csv), [ai-engineer/README.md](../README.md) | **Terpenuhi (Mode Retrieval-Only)** | `10/10` pertanyaan ditolak di mode `bm25` + `retrieval_only`; mode live LLM belum diuji |
| **SQ09** | Sepakati kontrak API bersama Full-stack sebelum dev | [api_contract.md](api_contract.md), [backend_integration_guide.md](backend_integration_guide.md), [openapi.json](../artifacts/experiments/phase_5/openapi.json) | **Sebagian** | Implementasi & dokumentasi kontrak AE + OpenAPI/Postman selesai, namun bukti persetujuan/kolaborasi dengan tim Full-stack belum tersedia |
| **SQ10** | Tangani input invalid & kegagalan layanan/kuota LLM | [exceptions.py](../src/api/exceptions.py), [orchestrator.py](../src/generative_ai/orchestrator.py), [test_api.py](../tests/test_api.py) | **Terpenuhi (Lokal & Mock)** | `400`/`422` & fallback timeout mock LLM teruji; kuota/timeout Gemini live belum diuji |
| **SQ11** | Integrasi kanal WhatsApp atau Telegram | *Belum ditemukan* | **Belum terpenuhi** | Belum ada integrasi bot Telegram maupun WhatsApp Cloud API |
| **SQ12** | Dokumentasi API interaktif (Swagger / OpenAPI) | [src/api/main.py](../src/api/main.py), [openapi.json](../artifacts/experiments/phase_5/openapi.json) | **Terpenuhi** | Swagger `/docs` & `/openapi.json` lulus HTTP smoke test (`200 OK`) |

---

## Rekap Status per Kelompok
- **Main Quest (`7` kriteria):** `5` Terpenuhi (`MQ01`–`MQ04`, `MQ06`), `1` Sebagian (`MQ07`), `1` Belum terverifikasi (`MQ05`), `0` Belum terpenuhi.
- **Side Quest ML (`4` kriteria):** `2` Terpenuhi (`SQ01`, `SQ03`), `2` Sebagian (`SQ02`, `SQ04`), `0` Belum terpenuhi.
- **Side Quest GenAI (`4` kriteria):** `1` Terpenuhi lokal (`SQ08`), `2` Sebagian (`SQ05`, `SQ07`), `1` Belum terpenuhi (`SQ06`).
- **Side Quest Integrasi (`4` kriteria):** `2` Terpenuhi (`SQ10`, `SQ12`), `1` Sebagian (`SQ09`), `1` Belum terpenuhi (`SQ11`).
- **Total Side Quest (`12` kriteria):** `5` Terpenuhi (`SQ01`, `SQ03`, `SQ08` lokal, `SQ10` lokal/mock, `SQ12`), `5` Sebagian (`SQ02`, `SQ04`, `SQ05`, `SQ07`, `SQ09`), `2` Belum terpenuhi (`SQ06`, `SQ11`).

---

## Detail Kriteria (`MQ01`–`MQ07` & `SQ01`–`SQ12`)

- **MQ01 (Masalah Model di README):** Makna sederhana: jelaskan masalah bisnis yang diselesaikan AI. Lokasi: `ai-engineer/README.md` (Bagian 3). Input → Proses → Output: temuan katalog DS → perumusan 3 masalah → bagian Problem Statement. Urutan demo: buka `ai-engineer/README.md`.
- **MQ02 (Model Sesuai Data DS):** Lokasi: `03_menu_classification.ipynb`, `src/inference/menu_recommender.py`. Input `menus_clean.csv` (`183`) → klasifikasi `70` produk (`8` kelas) & rekomendasi `183` produk (`3` cabang).
- **MQ03 (Preprocessing Sebelum Model):** Lokasi: `02_data_preprocessing.ipynb`, `src/preprocessing/menu_pipeline.py` (`normalize_key`, `prepare_consistent_products`).
- **MQ04 (Sumber Data & Library di README):** Lokasi: `ai-engineer/README.md` (Bagian 6 & 12), `data/README.md`, `requirements.txt`.
- **MQ05 (GenAI API Proprietary):** Lokasi: `src/generative_ai/llm_provider.py` (`GeminiProvider`), `orchestrator.py`. Status **Belum terverifikasi** karena `GEMINI_API_KEY` belum tersedia untuk pengujian live.
- **MQ06 (Bandingkan ≥ 2 Model di README):** Lokasi: `05_model_evaluation_selection.ipynb`, `ai-engineer/README.md` (Bagian 9). `LinearSVC` (`CV Macro F1 = 0.9579`) vs `MultinomialNB` (`0.9278`) vs `DummyClassifier` (`0.0499`).
- **MQ07 (REST API Online & Kolaborasi Full-Stack):** Implementasi & runtime lokal (`src/api/main.py`, `27/27` tests, `9/9` smoke test), dokumentasi (`docs/api_contract.md`, `docs/backend_integration_guide.md`), sedangkan deployment online & kolaborasi Next.js `NOT TESTED`.
- **SQ01 (Cek & Tangani Class Imbalance):** Lokasi: `01_data_understanding.ipynb`, `02_data_preprocessing.ipynb`, `ai-engineer/README.md`. `11` kelas `< 5` diisolasi + `class_weight="balanced"`.
- **SQ02 (Teknik Peningkatan Kinerja):** Implementasi `GridSearchCV` di `03_menu_classification.ipynb`; runtime `C=0.1` (`0.9579`) & `alpha=0.1` (`0.9278`); dokumentasi di `ai-engineer/README.md` (kurang tabel perbandingan *before vs after tuning*).
- **SQ03 (Uji Data Uji Tersisih):** Terpenuhi pada klasifikasi (`05_model_evaluation_selection.ipynb`, `n=14`, `Accuracy=0.8571`, `Macro F1=0.8750`, `best_model_classification_report.csv`, `heldout_test_predictions.csv`, & `ai-engineer/README.md` Bagian 9).
- **SQ04 (Model Tambahan Pelengkap Model Utama):** `MenuRecommender` (`src/inference/menu_recommender.py`, `04_menu_recommendation.ipynb`) merupakan model *Content-Based Filtering* (TF-IDF + cosine similarity pada `183` menu) yang melengkapi model utama untuk fitur *Menu Serupa* dan aktif di `/api/v1/recommend`, namun berstatus **Sebagian** karena bersifat *unsupervised* & validasi relevansi manusia penuh (`1,004` pasangan baru) masih pending.
- **SQ05 (RAG: Generation + Embedding + Vector DB):** Lokasi: `src/generative_ai/` (`tfidf_svd_fallback` + `.npz` NumPy; belum vector DB terpisah & E5/Gemini live `NOT TESTED`).
- **SQ06 (Model Klasifikasi Minimal 4 Intent):** *Belum ditemukan* — `LinearSVC` hanya memprediksi `8` kategori menu, sedangkan intent chat memakai `detect_intent()` berbasis aturan.
- **SQ07 (Structured Prompt & Few-Shot):** Implementasi `SYSTEM_PROMPT`, `build_grounded_prompt()`, & `validate_response()` di `src/generative_ai/guardrails.py`; dokumentasi di `docs/rag_evaluation.md`; runtime teruji di `retrieval_only`, belum ada contoh *few-shot* dan live LLM `NOT TESTED`.
- **SQ08 (Tolak Luar Konteks ≥ 10 Pertanyaan):** Lokasi: `artifacts/experiments/phase_6/sq08_out_of_scope_10.csv` & `ai-engineer/README.md` (`10/10` PASS di `retrieval_only`).
- **SQ09 (Sepakati Kontrak API Sebelum Dev):** Implementasi OpenAPI & Postman (`artifacts/experiments/phase_5/`), dokumentasi (`docs/api_contract.md`, `docs/backend_integration_guide.md`), runtime lokal PASS; bukti kolaborasi/persetujuan tim Full-Stack belum tersedia.
- **SQ10 (Tangani Input Invalid & Kegagalan LLM):** Lokasi: `src/api/exceptions.py`, `orchestrator.py`, `tests/test_api.py`.
- **SQ11 (Integrasi Kanal WhatsApp atau Telegram):** *Belum ditemukan*.
- **SQ12 (Swagger / OpenAPI):** Lokasi: `src/api/main.py` (`/docs`, `/openapi.json`), `artifacts/experiments/phase_5/openapi.json`.
