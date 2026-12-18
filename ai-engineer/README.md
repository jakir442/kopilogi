# ☕ Kopilogi AI Engineering

> **Sistem AI untuk Pengelolaan Katalog Menu UMKM Kopilogi (Multi-Cabang)**  
> Capstone Project — **Institut Teknologi Garut (ITG)** & **Dicoding Asah** (Branch: `Next-Gen-AI-Engineer`)

---

## 1. Project Overview

Repository ini berisi aset, eksperimen, artefak model, laporan evaluasi, dan modul inferensi untuk peran **AI Engineer (AE)** pada proyek capstone **Kopilogi**. Fokus utama saat ini adalah membangun dan mendokumentasikan komponen kecerdasan buatan yang membantu pengelolaan katalog menu Kopilogi secara terstruktur serta siap diintegrasikan dengan tim Backend dan Frontend.

---

## 2. Project Background

**Kopilogi** merupakan coffee shop di Garut (Jl. Cikuray No. 42, Regol, Garut Kota, Kabupaten Garut, Jawa Barat) yang memiliki operasional di beberapa cabang (`BR001`, `BR002`, `BR003`). Dalam pengelolaan katalog menu lintas cabang, tim Data Science telah mengumpulkan data menu, informasi cabang, dan hasil survei pelanggan ke dalam workbook Excel terpusat. Peran AI Engineer bertugas mengolah dataset tersebut menjadi model AI yang praktis, terukur, dan aman digunakan pada website Kopilogi.

---

## 3. Problem Statement

Berdasarkan audit awal dataset di [Kopilogi_AI_Engineer_Progress.ipynb](notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb):

1. **Konsistensi Kategori Menu Lintas Cabang:** Dari 183 baris data menu pada 3 cabang, ditemukan produk yang sama tercatat dengan kategori berbeda (`12` nama menu ambigu) serta banyak kategori dengan jumlah produk sangat sedikit (`11` kategori memiliki `< 5` produk unik).
2. **Bantuan Pengisian Kategori untuk Admin:** Pengelola membutuhkan bantuan saran kategori saat menambahkan atau memperbarui menu agar pengelompokan katalog lebih konsisten, namun tetap memerlukan persetujuan manusia (*human-in-the-loop*).
3. **Eksplorasi Pencarian Menu Serupa:** Pelanggan membutuhkan kemudahan menemukan menu yang relevan (berdasarkan hasil survei pelanggan), sehingga diperlukan baseline rekomendasi berbasis konten produk.

---

## 4. AI Solution Overview

Solusi AI yang dikembangkan saat ini mencakup:

| Komponen | Pendekatan | Status |
|---|---|---|
| **Klasifikasi Kategori Menu** *(Main Quest)* | Pipeline `TfidfVectorizer` + `LinearSVC` (`clf__C=0.1`) menggunakan teks `menu_name` dan `description` untuk memberikan **saran kategori** (`manual_review_required: true`). | Baseline tervalidasi (`70` produk, `8` kategori); siap untuk Phase 1 |
| **Rekomendasi Menu Serupa** *(Side Quest)* | Content-based similarity dengan Word TF-IDF dan Character TF-IDF (`cosine_similarity`) pada nama, kategori, dan deskripsi menu. | Eksperimen awal terekspor (belum divalidasi transaksi) |
| **Generative AI / Hybrid RAG** | Asisten informasi menu, cabang, FAQ, dan website berbasis *structured lookup* + *semantic retrieval*. | **Siap eksperimen (Phase 4)** — 14 aset DS & KB tersinkronisasi |
| **Layanan API (FastAPI)** | REST API modular (`src/api/`) untuk `/api/v1/classify`, `/api/v1/recommend`, `/api/v1/chat`, dan catalog read-only. | **Implemented (Phase 5)** — `27/27` tests & HTTP smoke test lulus (Live LLM `NOT TESTED`) |

---

## 5. Repository Structure

```text
ai-engineer/
├── README.md
├── requirements.txt
├── .gitignore
├── .env.example
│
├── data/
│   ├── README.md
│   ├── raw/                                  # Lokasi workbook mentah (tidak di-commit ke Git)
│   ├── source/                               # Dataset bersih resmi dari DS (d8280cd)
│   ├── processed/                            # Dataset bersih & daftar review ambigu AE
│   └── knowledge_base/                       # KB JSON, FAQ bisnis, & Website KB untuk RAG
│
├── notebooks/
│   ├── README.md
│   ├── 01_data_understanding/
│   │   ├── README.md
│   │   └── 01_data_understanding.ipynb       # EDA & audit kualitas data (Phase 1)
│   ├── 02_preprocessing/
│   │   ├── README.md
│   │   └── 02_data_preprocessing.ipynb       # Preprocessing & reproduksibilitas (Phase 1)
│   ├── 03_machine_learning/
│   │   ├── README.md
│   │   ├── 03_menu_classification.ipynb      # Validasi klasifikasi & artefak (Phase 2)
│   │   ├── 04_menu_recommendation.ipynb      # Rekomendasi branch-aware (Phase 2)
│   │   ├── 05_model_evaluation_selection.ipynb # Evaluasi formal & pemilihan model (Phase 3)
│   │   └── Kopilogi_AI_Engineer_Progress.ipynb
│   └── 04_generative_ai/
│       ├── README.md
│       ├── 06_knowledge_base_preparation.ipynb # Pembentukan 245 dokumen KB (Phase 4)
│       ├── 07_hybrid_retrieval.ipynb         # BM25 + Dense + Hybrid RRF (Phase 4)
│       ├── 08_generative_ai_rag.ipynb        # Orkestrasi & guardrails RAG (Phase 4)
│       └── 09_rag_evaluation.ipynb           # Evaluasi 52 pertanyaan RAG (Phase 4)
│
├── artifacts/
│   ├── models/
│   │   ├── README.md
│   │   ├── classification/                   # menu_category_classifier.joblib & model_metadata.json
│   │   └── recommendation/                   # Vectorizer, matrix TF-IDF & recommendation_catalog.csv
│   ├── visualizations/
│   │   ├── eda/                              # raw_category_distribution.png
│   │   └── evaluation/                       # best_model_confusion_matrix.png
│   └── reports/
│       ├── README.md
│       ├── eda/                              # Laporan profil sheet, missing value, & survei (CSV)
│       └── evaluation/                       # Perbandingan model, classification report, & prediksi (CSV)
│
├── src/
│   ├── generative_ai/                        # KB builder, embeddings, hybrid RAG, guardrails
│   ├── preprocessing/
│   │   ├── text_cleaner.py                   # Normalisasi key & teks menu (training/inference)
│   │   └── menu_pipeline.py                  # Pipeline deduplikasi, isolasi ambigu, & filter kelas
│   └── inference/
│       ├── category_predictor.py             # Wrapper prediksi saran kategori
│       └── menu_recommender.py               # Rekomendasi menu branch-aware (Phase 2)
│
├── api/
│   └── README.md                             # Rencana struktur FastAPI (TODO)
│
├── evaluation/
│   └── README.md                             # Ringkasan & rujukan hasil evaluasi
│
├── docs/
│   ├── AE_IMPLEMENTATION_PLAN.md
│   ├── DATA_SYNC_REPORT.md
│   ├── DS_HANDOFF_REPORT.md
│   ├── api_contract.md
│   ├── architecture.md
│   ├── integration_guide.md
│   └── model_documentation.md
│
└── tests/
    ├── test_inference.py                     # Unit test text_cleaner, artefak, & predictor
    ├── test_preprocessing.py                 # Unit test normalisasi & reproduksibilitas Phase 1
    └── test_recommendation.py                # Unit test menu recommender branch-aware Phase 2
```

---

## 6. Dataset & Data Sources

Dataset operasional resmi telah disinkronkan secara selektif dari branch `Data-Science-Specialist` (commit `d8280cd`) ke [data/source/](data/README.md) dan [data/knowledge_base/](data/README.md). Detail lengkap provenance, SHA-256, dan validasi tersedia di [docs/DATA_SYNC_REPORT.md](docs/DATA_SYNC_REPORT.md) serta [docs/DS_HANDOFF_REPORT.md](docs/DS_HANDOFF_REPORT.md).

| Sumber | Baris / Item | Status Verifikasi | Penggunaan Utama |
|---|---|---|---|
| `data/source/menus_clean.csv` | 183 baris (16 kolom) | `source_checked` | Sumber preprocessing ML & structured lookup menu/harga (`is_best_seller` & `is_available` 100% kosong) |
| `data/source/branches_clean.csv` | 3 cabang (`BR001`–`BR003`) | `verified_pic` | Structured lookup alamat, kontak, & jam operasional (`BR001`: 56, `BR002`: 71, `BR003`: 56 menu) |
| `data/source/general_information_clean.csv` | 9 topik | `verified_pic` | Semantic retrieval profil, sejarah, & layanan umum |
| `data/knowledge_base/` (`json/`, `faq/`, `website/`) | 26 FAQ bisnis, 12 FAQ website, 6 fitur, 6 panduan | `verified_pic` / `code_reviewed` (`draft`) | Sumber pengetahuan eksperimen Hybrid RAG (Phase 4) |

*(Catatan historis: Notebook awal menggunakan workbook Excel melalui Colab; hasil audit Phase 0.4.3D membuktikan `menus_clean.csv` menghasilkan `model_text` dan label yang identik 100% dengan baseline AE.)*

---

## 7. Data Processing

Tahap pembersihan pada [Kopilogi_AI_Engineer_Progress.ipynb](notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) menghasilkan file di [data/processed/](data/processed/):

1. **Normalisasi & Deduplikasi Lintas Cabang:** 183 baris menu menghasilkan `102` produk unik dengan kategori konsisten ([menu_products_consistent.csv](data/processed/menu_products_consistent.csv)).
2. **Isolasi Data Ambigu:** `12` nama menu memiliki lebih dari satu kategori dan tidak ditebak oleh model ([ambiguous_menu_names_for_review.csv](data/processed/ambiguous_menu_names_for_review.csv)).
3. **Filter Kategori Langka:** `11` kategori dengan `< 5` produk unik dikeluarkan sementara ([rare_categories_excluded.csv](data/processed/rare_categories_excluded.csv)).
4. **Dataset Pelatihan Bersih:** `70` produk unik pada `8` kategori ([menu_model_dataset_clean.csv](data/processed/menu_model_dataset_clean.csv)).

---

## 8. Machine Learning Development

- **Fitur Input:** Gabungan `menu_name` dan `description` yang dibersihkan dengan fungsi `clean_menu_text()` (tersedia ulang di [src/preprocessing/text_cleaner.py](src/preprocessing/text_cleaner.py)).
- **Kandidat Model:** `Multinomial Naive Bayes` dan `Linear SVM` (`LinearSVC`) dalam `Pipeline` dengan `TfidfVectorizer`.
- **Skema Validasi:** Pembagian stratified `80%` train (`56` data) / `20%` held-out test (`14` data), dengan tuning `GridSearchCV` menggunakan `StratifiedKFold(n_splits=3, random_state=42)`.
- **Dokumentasi Teknis:** Lihat [docs/model_documentation.md](docs/model_documentation.md).

---

## 9. Model Evaluation & Comparison

Hasil perbandingan dari [model_comparison.csv](artifacts/reports/evaluation/model_comparison.csv):

| Model | CV Macro F1 (Mean) | Test Accuracy | Test Macro Precision | Test Macro Recall | Test Macro F1 | Best Parameters |
|---|---|---|---|---|---|---|
| **Linear SVM** | `0.9579` | `0.8571` | `0.8750` | `0.8750` | `0.8750` | `{"clf__C": 0.1}` |
| **Multinomial Naive Bayes** | `0.9278` | `0.8571` | `0.8750` | `0.8750` | `0.8750` | `{"clf__alpha": 0.1, "clf__fit_prior": false}` |

- **Model Terpilih:** `Linear SVM` (`LinearSVC`, `C=0.1`) dipilih karena rata-rata CV Macro F1 tertinggi (`0.9579` vs `0.9278` pada `MultinomialNB`), sekaligus konsisten pada held-out test (`Macro F1 = 0.8750`).
- **Hasil Uji Data Tersisih (`SQ03`):** Pada `14` data uji *held-out* (`20%` stratified split), `LinearSVC` meraih `Test Accuracy = 0.8571` (`12/14` benar), `Test Macro Precision = 0.8750`, `Test Macro Recall = 0.8750`, `Test Macro F1 = 0.8750`, dan `Test Weighted F1 = 0.8571` (`2` salah prediksi: `Risoles` `Bites & Fries` → `Opieun`, `Sosis solo` `Opieun` → `Bites & Fries`).
- **Model Tambahan Rekomendasi (`SQ04`):** `MenuRecommender` ([menu_recommender.py](src/inference/menu_recommender.py)) berbasis TF-IDF + cosine similarity (`183` menu, `method="word"`, `top_k=3`, `refined=True`) melengkapi model utama untuk fitur *Menu Serupa* dengan `cross_food_drink_rate = 0.0000` pada 3 cabang (validasi relevansi manusia penuh masih pending).
- **Penanganan Ketidakseimbangan Kelas (`SQ01`):** Isolasi `11` kategori langka (`< 5` produk unik) sebelum pelatihan serta penggunaan `class_weight="balanced"` pada `LinearSVC` untuk menjaga bobot kelas minoritas pada `8` kategori aktif (`70` produk).
- **Catatan Hyperparameter Tuning (`SQ02`):** Tuning dilakukan menggunakan `GridSearchCV` (`StratifiedKFold(n_splits=3, random_state=42)`); tabel perbandingan terpisah *sebelum vs sesudah tuning* belum tersedia pada artefak baseline.
- **Uji Kueri di Luar Konteks (`SQ08`):** Diuji `10` kueri out-of-scope dalam mode `bm25` + `retrieval_only` ([sq08_out_of_scope_10.csv](artifacts/experiments/phase_6/sq08_out_of_scope_10.csv)) dengan hasil `10/10 PASS` (`OOS-01`–`OOS-08` terklasifikasi `out_of_scope_question`; `OOS-09` & `OOS-10` tertolak melalui `insufficient_evidence`).
- **Laporan Per Kelas:** [best_model_classification_report.csv](artifacts/reports/evaluation/best_model_classification_report.csv)
- **Prediksi Data Uji:** [heldout_test_predictions.csv](artifacts/reports/evaluation/heldout_test_predictions.csv)
- **Confusion Matrix:** [best_model_confusion_matrix.png](artifacts/visualizations/evaluation/best_model_confusion_matrix.png)

> ⚠️ **Catatan:** Ukuran data latih (70 produk) dan data uji (14 produk) masih terbatas. Model hanya digunakan sebagai **saran kategori** dengan persetujuan Admin.

---

## 10. Generative AI Development

**Status: TODO** — Belum ada implementasi Generative AI atau RAG pada repository saat ini. Lihat [notebooks/04_generative_ai/README.md](notebooks/04_generative_ai/README.md) untuk rencana awal.

---

## 11. AI Artifacts

Seluruh hasil ekspor notebook tersimpan di `artifacts/`:

- **Model Klasifikasi:** [artifacts/models/classification/menu_category_classifier.joblib](artifacts/models/classification/menu_category_classifier.joblib) dan [model_metadata.json](artifacts/models/classification/model_metadata.json)
- **Artefak Rekomendasi:** [artifacts/models/recommendation/](artifacts/models/README.md)
- **Visualisasi EDA & Evaluasi:** [raw_category_distribution.png](artifacts/visualizations/eda/raw_category_distribution.png) dan [best_model_confusion_matrix.png](artifacts/visualizations/evaluation/best_model_confusion_matrix.png)
- **Laporan Audit & Evaluasi:** [artifacts/reports/README.md](artifacts/reports/README.md)

---

## 12. Installation & Environment Setup

```powershell
# 0. Masuk ke direktori AI Engineer
cd ai-engineer

# 1. Buat virtual environment (opsional, direkomendasikan)
python -m venv .venv
.venv\Scripts\Activate.ps1

# 2. Install dependency utama
pip install -r requirements.txt

# 3. Salin template environment (jika menjalankan inferensi lokal)
Copy-Item .env.example .env

# 4. Jalankan unit test dasar
python -m unittest discover -s tests
```

---

## 13. Notebook Usage Guide

Lihat panduan lengkap di [notebooks/README.md](notebooks/README.md) serta panduan per tahapan:

1. [01 | Data Understanding](notebooks/01_data_understanding/README.md)
2. [02 | Preprocessing](notebooks/02_preprocessing/README.md)
3. [03 | Machine Learning](notebooks/03_machine_learning/README.md)
4. [04 | Generative AI (TODO)](notebooks/04_generative_ai/README.md)

---

## 14. API Development & Integration

Layanan FastAPI **belum diimplementasikan** (**TODO**). Namun, fondasi kode dan rancangan kontrak sudah tersedia:

- Wrapper inferensi siap pakai: [src/inference/category_predictor.py](src/inference/category_predictor.py)
- Rancangan kontrak endpoint: [docs/api_contract.md](docs/api_contract.md)
- Rencana struktur folder API: [api/README.md](api/README.md)

---

## 15. Full-stack Integration

Panduan kolaborasi untuk tim Backend, Frontend, Data Science, dan Kopilogi tersedia di [docs/integration_guide.md](docs/integration_guide.md) dan [docs/architecture.md](docs/architecture.md).

---

## 16. Project Progress

**Selesai (Phase 0 & Baseline Awal):**
- [x] Audit workbook Excel, kualitas data, & analisis survei pelanggan (`100` responden)
- [x] Preprocessing menu lintas cabang & isolasi `12` produk ambigu + `11` kategori langka (`70` produk bersih, `8` kategori)
- [x] Training, tuning, dan perbandingan `Linear SVM` vs `Multinomial Naive Bayes` serta ekspor artefak `.joblib`
- [x] Eksperimen awal rekomendasi menu berbasis TF-IDF
- [x] Restrukturisasi repository & ekstraksi modul inferensi dasar (`src/`)
- [x] **Phase 0 selesai:** Audit handoff DS, reproduksibilitas dataset (`0` diff), sinkronisasi 14 aset DS (`d8280cd`), & validasi integritas ([DATA_SYNC_REPORT.md](docs/DATA_SYNC_REPORT.md))

**Milestone Berikutnya (lihat [AE_IMPLEMENTATION_PLAN.md](docs/AE_IMPLEMENTATION_PLAN.md)):**
- [x] **Phase 1–3.8 selesai secara teknis:** Notebook EDA, Preprocessing, Klasifikasi, Rekomendasi (*product-type refined*), & Evaluasi 3 cabang (`183` menu), laporan di [docs/phase_3_model_evaluation.md](docs/phase_3_model_evaluation.md), serta `17/17` unit test lulus
- [ ] **Manual Relevance Review:** Pengisian label relevansi manusia pada `manual_relevance_review.csv` dan `1,004` pasangan baru di `artifacts/experiments/phase_3_8/new_pairs_for_review.csv`
- [x] **Phase 4 selesai secara teknis (Retrieval-Only Mode):** `src/generative_ai/`, `06–09.ipynb`, `245` dokumen KB, evaluasi `52` kueri (`52/52` intent match), & `tests/test_rag.py` lulus; evaluasi live LLM berstatus `NOT TESTED` (menunggu `GEMINI_API_KEY`)
- [x] **Phase 5 selesai secara teknis (FastAPI Local & Retrieval-Only):** `src/api/`, `tests/test_api.py` (`27/27` lulus), HTTP smoke test Uvicorn (`9/9`), benchmark lokal, & [docs/phase_5_fastapi_integration.md](docs/phase_5_fastapi_integration.md); Live LLM berstatus `NOT TESTED`
- [x] **Phase 6 selesai (Dokumentasi & Validasi Ringan):** Audit `176` file ([file_inventory.csv](artifacts/experiments/phase_6/file_inventory.csv)), audit 19 kriteria ([peta_main_quest_dan_side_quest.md](docs/peta_main_quest_dan_side_quest.md)), uji 10 kueri `SQ08` (`10/10 PASS` `bm25` + `retrieval_only`), serta 14 dokumen Phase 6 selesai; Live LLM (`MQ05`/`SQ07`) dan integrasi Full-Stack (`SQ11`) tetap `NOT TESTED`

---

## 17. References

- Notebook utama: [notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb](notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb)
- Laporan Final AI Engineer: [docs/final_ai_engineer_report.md](docs/final_ai_engineer_report.md)
- Panduan Tim Kopilogi: [docs/panduan_tim_kopilogi.md](docs/panduan_tim_kopilogi.md)
- Peta 19 Main Quest & Side Quest: [docs/peta_main_quest_dan_side_quest.md](docs/peta_main_quest_dan_side_quest.md)
- Rencana Tindak Lanjut Quest Belum Selesai: [docs/remaining_quest_action_plan.md](docs/remaining_quest_action_plan.md)
- Arsitektur Sistem: [docs/system_architecture.md](docs/system_architecture.md)
- Dataset Card: [docs/dataset_card.md](docs/dataset_card.md)
- Model Card: [docs/model_card.md](docs/model_card.md)
- Evaluasi RAG: [docs/rag_evaluation.md](docs/rag_evaluation.md)
- Kontrak API: [docs/api_contract.md](docs/api_contract.md)
- Panduan Integrasi Backend: [docs/backend_integration_guide.md](docs/backend_integration_guide.md)
- Panduan Setup Lokal: [docs/local_setup.md](docs/local_setup.md)
- Batasan & Pengembangan Lanjutan: [docs/limitations_and_future_work.md](docs/limitations_and_future_work.md)
- Persiapan Presentasi Capstone: [docs/capstone_presentation_outline.md](docs/capstone_presentation_outline.md), [docs/demo_scenario.md](docs/demo_scenario.md), dan [docs/technical_qa.md](docs/technical_qa.md)
- Panduan Dataset & Sinkronisasi: [data/README.md](data/README.md)
- Laporan Sinkronisasi Phase 0: [docs/DATA_SYNC_REPORT.md](docs/DATA_SYNC_REPORT.md)
- Laporan Handoff DS: [docs/DS_HANDOFF_REPORT.md](docs/DS_HANDOFF_REPORT.md)
- Rencana Implementasi AE: [docs/AE_IMPLEMENTATION_PLAN.md](docs/AE_IMPLEMENTATION_PLAN.md)
- Dokumentasi Arsitektur (Ringkas): [docs/architecture.md](docs/architecture.md)
- Dokumentasi Model (Ringkas): [docs/model_documentation.md](docs/model_documentation.md)
- Panduan Integrasi (Ringkas): [docs/integration_guide.md](docs/integration_guide.md)
