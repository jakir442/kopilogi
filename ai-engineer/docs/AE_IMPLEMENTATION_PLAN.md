# AE Implementation Plan (Revised) — Kopilogi AI Engineering

> Dokumen ini merupakan rencana implementasi **AI Engineer (AE)** yang telah direvisi pada branch `Next-Gen-AI-Engineer` berdasarkan `docs/DS_HANDOFF_REPORT.md` dan peninjauan teknis lanjutan. Seluruh metrik historis dipertahankan sebagai **baseline** dan tidak diubah/dihapus.

**Konvensi Status Pekerjaan:**
- **`DONE`**: Terdapat bukti implementasi lengkap dan validasi memadai.
- **`PARTIAL`**: Baseline/fondasi sudah tersedia, namun belum lengkap atau belum mencakup seluruh kebutuhan akhir.
- **`NEEDS VALIDATION`**: Hasil sudah ada, namun wajib diverifikasi secara teknis atau dikonfirmasi dengan tim DS/PIC sebelum dianggap final.

---

## A. Existing AE Progress & Corrected Status

| Komponen / Pekerjaan | Status Saat Ini | Bukti & Catatan Teknis |
|---|---|---|
| **Audit Repository & Handoff DS** | **`DONE`** | `docs/DS_HANDOFF_REPORT.md` selesai disusun dari audit branch `Data-Science-Specialist`. |
| **Restrukturisasi Repository AE** | **`DONE`** | Struktur `data/`, `notebooks/`, `artifacts/`, `src/`, `api/`, `docs/`, `tests/` rapi; `3/3` unit test dasar lulus. |
| **Data Preprocessing ML** | **`PARTIAL` / `NEEDS VALIDATION`** | Baseline bersih (`70` produk, `8` kategori) ada di `data/processed/menu_model_dataset_clean.csv`, namun `12` menu ambigu & `11` kategori langka belum dikonfirmasi DS/PIC, dan file bersih DS terbaru belum disinkronkan ke branch AE. |
| **Training ≥ 2 Model ML** | **`PARTIAL` / `NEEDS VALIDATION`** | Baseline `Linear SVM` vs `Multinomial Naive Bayes` tersedia di `Kopilogi_AI_Engineer_Progress.ipynb` dan `menu_category_classifier.joblib`, namun baru mencakup `8` dari `20` kategori asli. |
| **Evaluasi & Perbandingan Model** | **`NEEDS VALIDATION`** | `model_comparison.csv` (`Linear SVM` CV Macro F1 `0.9579`, Test Accuracy `0.8571`, Test Macro F1 `0.8750`) tersedia sebagai baseline historis, namun perlu checklist validasi formal sebelum dinyatakan final. |
| **Generative AI / Hybrid RAG** | **Belum Dikerjakan (`TODO`)** | Belum ada notebook maupun modul `src/generative_ai/`. |
| **FastAPI Serving (`api/`)** | **Belum Dikerjakan (`TODO`)** | Baru tersedia rancangan `docs/api_contract.md` dan `api/README.md`. |

---

## B. Klarifikasi Dataset ML (Audit Kuantitatif Eksplisit)

Sebelum mengubah dataset atau melakukan retraining, berikut penelusuran matematis perubahan jumlah data dan kategori dari `Kopilogi_AI_Engineer_Progress.ipynb` dan `data/processed/`:

1. **Data Mentah (`183` baris, `20` kategori asli):**
   - Berasal dari sheet `menu` (`BR001`: `56`, `BR002`: `71`, `BR003`: `56`).
2. **Normalisasi & Deduplikasi Lintas Cabang (`114` nama menu unik):**
   - **`12` menu ambigu (`30` baris mentah)** → diisolasi ke `data/processed/ambiguous_menu_names_for_review.csv` karena satu nama menu tercatat pada lebih dari satu kategori (termasuk seluruh `8` baris kategori `Ngopay (Ngopi bari mayan)` yang tumpang tindih dengan `Minuman (Koplog)` / `Base Espresso`).
   - **`102` produk konsisten (`19` kategori tersisa)** → disimpan di `data/processed/menu_products_consistent.csv` (`114 - 12 = 102`).
3. **Filter Kategori Langka (`MIN_CLASS_COUNT = 5` produk unik):**
   - **`11` kategori langka (`32` produk unik)** → dikeluarkan sementara ke `data/processed/rare_categories_excluded.csv` (`Base Espresso`: 4, `Wings Platter`: 4, `Non/Coffee & Tonic`: 4, `Minuman (Limun)`: 4, `Minuman (Teh)`: 4, `Minuman (Non Kopi)`: 3, `Bottled Coffee`: 2, `Kopipora`: 2, `Ngopay (Paket)`: 2, `Minuman (Koplog)`: 2, `Sweet Treats`: 1).
   - **`8` kategori dipertahankan (`70` produk unik)** → disimpan di `data/processed/menu_model_dataset_clean.csv` (`Nasi`: 18, `Opieun`: 11, `Bites & Fries`: 8, `Freefrapp`: 8, `Indomie Series`: 7, `Es Kopilogi`: 6, `Mocktail Shaken`: 6, `Pasta`: 6; total `70`, sehingga `102 - 32 = 70` dan `19 - 11 = 8`).

> **Aturan:** Jangan mengubah `menu_model_dataset_clean.csv` atau melakukan retraining sebelum hasil temuan `12` menu ambigu dan `11` kategori langka diklarifikasi bersama tim DS dan PIC Kopilogi.

---

## C. Checklist Validasi Model ML (Wajib Sebelum Finalisasi)

Model baseline (`menu_category_classifier.joblib`) berstatus **`NEEDS VALIDATION`** dan harus melewati checklist berikut (tanpa retraining sebelum ada alasan teknis yang jelas):

- [ ] **Reproducibility:** Parameter `RANDOM_STATE = 42`, `TEST_SIZE = 0.2`, dan `MIN_CLASS_COUNT = 5` di notebook menghasilkan split dan metrik yang konsisten jika dijalankan ulang.
- [ ] **Train/Test Leakage:** Tidak ada `menu_name_norm` yang sama muncul di `X_train` dan `X_test` (sudah dideduplikasi lintas cabang pada level produk unik).
- [ ] **Konsistensi Preprocessing Training & Inference:** Fungsi `clean_menu_text()` dan format `"{menu_name}. {description}"` di `src/preprocessing/text_cleaner.py` identik dengan sel `14` dan `20` pada `Kopilogi_AI_Engineer_Progress.ipynb`.
- [ ] **Kelayakan Cross-Validation:** Jumlah fold `StratifiedKFold(n_splits=3)` valid terhadap kelas terkecil pada `y_train` (kelas dengan 6 produk menghasilkan ~5 data train, cukup untuk 3-fold).
- [ ] **Evaluasi Held-Out Test:** Pemeriksaan error per kelas pada `best_model_classification_report.csv` (khususnya `Bites & Fries` dan `Opieun` yang memiliki F1 `0.50` pada 2 sampel uji).
- [ ] **Model Artifact Loading:** `MenuCategoryPredictor` di `src/inference/category_predictor.py` berhasil memuat `.joblib` dan `model_metadata.json` tanpa error.
- [ ] **Konsistensi Versi Library:** `requirements.txt` mengunci `scikit-learn==1.6.1` sesuai `model_metadata.json`.

---

## D. Revised Generative AI Architecture (Hybrid Retrieval)

Untuk menghindari halusinasi pada data terstruktur (harga, jam operasional, daftar menu per cabang), arsitektur RAG menggunakan **Hybrid Retrieval**:

```text
Pertanyaan Pengguna (+ branch_id opsional)
        │
        ▼
[Query Router / Scope Detector]
  ├──► (1) Structured Lookup (JSON / CSV terverifikasi)
  │        • Sumber: kopilogi_cikuray.json, waroeng_kopilogi.json, kopilogi_tasik.json, branches_clean.csv
  │        • Data: Nama menu, kategori, harga IDR, jam buka/tutup, alamat, fasilitas, link layanan
  │        • Filter wajib: branch_id (BR001 / BR002 / BR003)
  │
  └──► (2) Semantic Retrieval (Embedding / Hybrid Search)
           • Sumber: umum.json, website_kopilogi.json, website_guides.json,
                     faq_dataset.json (hanya yang lolos review/terverifikasi)
           • Data: Sejarah Kopilogi, profil usaha, panduan penggunaan website, FAQ terverifikasi
        │
        ▼
[Context Assembler + Metadata Guard]
  • Pertahankan metadata: branch_id, scope, verification_status
  • Tolak FAQ yang belum terverifikasi sebagai fakta final
        │
        ▼
[Proprietary LLM API]
  • System Prompt: Jawab HANYA dari konteks yang ditemukan.
  • Jika info kosong (mis. is_best_seller, is_available, transaksi), nyatakan belum tersedia.
```

---

## E. Catatan Side Quest: Intent Classification

- **`CONFIRMED`:** Model klasifikasi kategori menu (`LinearSVC` pada `menu_name` + `description`) **tidak otomatis cocok** menjadi *intent classifier* percakapan chatbot, karena keduanya memiliki domain teks dan label target yang berbeda (nama produk vs maksud kalimat pengguna seperti tanya jam buka, lokasi cabang, harga, atau panduan website).
- **`RECOMMENDATION`:** Rancang *intent classification* secara terpisah pada tahap **Side Quest** menggunakan label intent percakapan (misalnya mengacu pada *technical intent labels* yang sudah disiapkan tim DS di `faq_dataset.json` serta pola pertanyaan cabang/menu), setelah Main Quest Hybrid RAG berjalan.

---

## F. Roadmap Fase demi Fase (Phase 0 – Phase 6)

### Phase 0: Repository & Data Synchronization — **`COMPLETED`**
- **Tujuan:** Mengamankan perubahan lokal AE dan menyinkronkan aset DS terbaru secara selektif tanpa mengubah branch DS.
- **Aktivitas Selesai:**
  - [x] **Repository inspection** (`Phase 0.1–0.2`)
  - [x] **DS asset inventory** (`Phase 0.3`)
  - [x] **Dataset comparison & ML reproducibility validation** (`Phase 0.4.3D`: `0` perbedaan `model_text` & label)
  - [x] **Selective asset synchronization** (`Phase 0.5`: 14 aset DS dari `d8280cd` ke `data/source/` & `data/knowledge_base/`)
  - [x] **Integrity verification & cross-file data validation** (`Phase 0.6`: 43 checks — 36 PASS, 6 WARNING, 0 FAIL, 1 NOT TESTED; 14/14 SHA-256 cocok)
  - [x] **Documentation & GitHub synchronization** (`Phase 0.7`: `DATA_SYNC_REPORT.md` & pembaruan dokumentasi AE)
- **Deliverables:** `data/source/*.csv`, `data/knowledge_base/{json,faq,website}/*`, `docs/DS_HANDOFF_REPORT.md`, `docs/DATA_SYNC_REPORT.md`, `data/README.md`.
- **Kriteria Validasi:** Seluruh CSV terbaca bersih dengan `encoding="utf-8-sig"`, `14/14` SHA-256 cocok, tidak ada data dummy/publik tercampur.

### Phase 1: Dataset & Preprocessing Validation — **`IN PROGRESS (Awaiting Colab Execution)`**
- **Status:** Implementasi kode, modul `src/preprocessing/menu_pipeline.py`, unit test (`tests/test_preprocessing.py`), serta `01_data_understanding.ipynb` dan `02_data_preprocessing.ipynb` telah selesai dan lolos validasi statis & unit test lokal (`7/7` lulus). Menunggu eksekusi manual di Google Colab.
- **Dependency:** Phase 0 selesai (`COMPLETED`).
- **Deliverables:** `notebooks/01_data_understanding/01_data_understanding.ipynb`, `notebooks/02_preprocessing/02_data_preprocessing.ipynb`, `src/preprocessing/menu_pipeline.py`, `tests/test_preprocessing.py`.
- **Kriteria Validasi:** 0 *data leakage* lintas cabang, `7/7` unit test lulus, eksekusi `Run All` di Google Colab berhasil tanpa error.

### Phase 2: Machine Learning (Baseline & Validasi Teknis) — **`IN PROGRESS (Awaiting Colab Execution)`**
- **Status:** `03_menu_classification.ipynb`, `04_menu_recommendation.ipynb`, penyempurnaan `src/inference/category_predictor.py`, modul `src/inference/menu_recommender.py`, dan unit test (`13/13` lulus) telah selesai. Menunggu eksekusi manual di Google Colab; retraining tidak dilakukan sebelum ada konfirmasi DS/PIC (`ISS-05`).
- **Dependency:** Phase 1 selesai.
- **Deliverables:** `notebooks/03_machine_learning/03_menu_classification.ipynb`, `notebooks/03_machine_learning/04_menu_recommendation.ipynb`, `src/inference/menu_recommender.py`, `tests/test_recommendation.py`.
- **Kriteria Validasi:** Minimal 2 model terlatih (`LinearSVC`, `MultinomialNB`) dengan `scikit-learn==1.6.1`, `13/13` unit test lulus, dan `Run All` Colab berhasil.

### Phase 3: Model Evaluation & Selection (incl. Phase 3.8 Refinement) — **`COMPLETED (Manual Relevance Review Pending)`**
- **Status:** `05_model_evaluation_selection.ipynb` & `04_menu_recommendation.ipynb` telah dieksekusi *end-to-end* pada `.venv` (`scikit-learn==1.6.1`). Klasifikasi `LinearSVC` tervalidasi (`CV Macro F1 = 0.9579`, `Test Accuracy = 0.8571`). Pada Phase 3.8, `MenuRecommender` diperbaiki dengan pemetaan turunan `Opieun` → `snack` (`M103`–`M117`) dan diuji pada seluruh `183` menu di `3` cabang (`Refined Word TF-IDF top_k=3`, `cross_food_drink_rate = 0.0000`). Artefak tersimpan di `artifacts/experiments/phase_3/` dan `artifacts/experiments/phase_3_8/`.
- **Dependency:** Phase 2 selesai.
- **Deliverables:** `05_model_evaluation_selection.ipynb`, `04_menu_recommendation.ipynb`, `docs/phase_3_model_evaluation.md`, `artifacts/experiments/phase_3/`, `artifacts/experiments/phase_3_8/`.
- **Kriteria Validasi:** `17/17` unit test lulus; `manual_relevance_review.csv` & `1,004` pasangan di `new_pairs_for_review.csv` menunggu review manusia.

### Phase 4: Generative AI (Hybrid RAG) — **`COMPLETED (Live LLM NOT TESTED — No API Key)`**
- **Status:** Modul `src/generative_ai/` (`kb_builder.py`, `embeddings.py`, `retriever.py`, `llm_provider.py`, `guardrails.py`, `orchestrator.py`), 4 notebook (`06`–`09`), evaluasi `52` kueri (`artifacts/experiments/phase_4/`), serta unit/integration tests (`tests/test_rag.py`) telah selesai dan dijalankan di `.venv`. Karena `GEMINI_API_KEY` belum diisi dan `sentence-transformers` belum terpasang di `.venv`, retrieval dense menggunakan `tfidf_svd_fallback` dan generation menggunakan `retrieval_only`.
- **Dependency:** Phase 0–3 selesai.
- **Deliverables:** `src/generative_ai/`, `notebooks/04_generative_ai/06..09.ipynb`, `docs/phase_4_generative_ai_rag.md`, `artifacts/experiments/phase_4/`, `tests/test_rag.py`.
- **Kriteria Validasi:** `245` dokumen KB valid, `52/52` intent match, `0` branch/price violation, seluruh unit test lulus. Live LLM menunggu `GEMINI_API_KEY`.

### Phase 5: FastAPI & Integration — **`COMPLETED (Live LLM NOT TESTED)`**
- **Status:** Aplikasi FastAPI modular (`src/api/`), `27/27` automated tests (`tests/test_api.py`), HTTP smoke test (`9/9` `200 OK`), benchmark lokal (`api_benchmark_summary.json`), OpenAPI JSON, Postman Collection v2.1, serta dokumentasi (`docs/phase_5_fastapi_integration.md`, `docs/api_contract.md`) telah selesai. Live Gemini/Ollama runtime berstatus `NOT TESTED`.
- **Dependency:** Phase 3 & Phase 4 selesai.
- **Deliverables:** `src/api/`, `tests/test_api.py`, `artifacts/experiments/phase_5/`, `docs/phase_5_fastapi_integration.md`, `docs/api_contract.md`.
- **Kriteria Validasi:** Seluruh endpoint `/health`, `/ready`, `/api/v1/classify`, `/api/v1/recommend`, `/api/v1/chat`, dan catalog lulus `TestClient` dan HTTP smoke test lokal.

### Phase 6: Documentation & Final Validation — **`COMPLETED (Lightweight Validation; Live LLM & Full-Stack NOT TESTED)`**
- **Status:** `COMPLETED (Lightweight Validation)`. Inventaris `176` file (`file_inventory.csv`), audit 19 kriteria (`peta_main_quest_dan_side_quest.md`), uji 10 kueri `SQ08` (`sq08_out_of_scope_10.csv`: `10/10 PASS` mode `bm25` + `retrieval_only`), serta 14 dokumen Phase 6 di `docs/` dan pembaruan `README.md` telah selesai. Live Gemini/Ollama (`MQ05`/`SQ07`) dan integrasi Full-Stack (`SQ11`) tetap `NOT TESTED`.
- **Dependency:** Phase 5 selesai.
- **Deliverables:** `docs/final_ai_engineer_report.md`, `docs/panduan_tim_kopilogi.md`, `docs/peta_main_quest_dan_side_quest.md`, 8 dokumen pendukung & 3 dokumen presentasi di `docs/`, `artifacts/experiments/phase_6/`, serta pembaruan `README.md`.
- **Kriteria Validasi:** Seluruh link relatif valid, `git diff --check` bersih, dan seluruh status `NOT TESTED` / `Belum terpenuhi` dilaporkan jujur tanpa klaim metrik palsu.

---

## G. Keputusan yang Masih Menunggu Konfirmasi

1. ~~**Sinkronisasi Phase 0:**~~ **`COMPLETED`** — 14 aset DS telah disinkronkan dan tervalidasi di `DATA_SYNC_REPORT.md`.
2. **Provider LLM Proprietary:** **`PENDING CONFIRMATION`** — Konfirmasi penggunaan **Google Gemini API** (atau provider lain) untuk modul semantic retrieval / generasi jawaban pada Phase 4.
3. **Kebijakan Data Ambigu & Kategori Langka (`ISS-05`):** **`PENDING CONFIRMATION`** — Konfirmasi DS/PIC; sementara ini baseline `8` kategori (`70` produk) tetap dipertahankan tanpa retraining.
4. **Kebijakan FAQ Unverified (`ISS-03`):** **`PENDING CONFIRMATION`** — Konfirmasi DS & Full-Stack terkait `11` FAQ berstatus `REVIEW` dan `26/26` FAQ berstatus `draft` sebelum masuk produksi.
