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
| **Klasifikasi Kategori Menu** *(Main Quest)* | Pipeline `TfidfVectorizer` + `LinearSVC` (`clf__C=0.1`) menggunakan teks `menu_name` dan `description` untuk memberikan **saran kategori** (`manual_review_required: true`). | Model baseline terlatih & diekspor (`70` produk, `8` kategori) |
| **Rekomendasi Menu Serupa** *(Side Quest)* | Content-based similarity dengan Word TF-IDF dan Character TF-IDF (`cosine_similarity`) pada nama, kategori, dan deskripsi menu. | Eksperimen awal terekspor (belum divalidasi transaksi) |
| **Generative AI / RAG** | Asisten informasi menu/cabang berbasis LLM. | **TODO** (belum diimplementasikan) |
| **Layanan API (FastAPI)** | REST API untuk menghubungkan model `.joblib` ke Backend website. | **TODO** (modul inferensi `src/inference/` sudah disiapkan) |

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
│   └── processed/                            # Dataset bersih & daftar review ambigu
│
├── notebooks/
│   ├── README.md
│   ├── 01_data_understanding/README.md       # Panduan tahap audit data & survei
│   ├── 02_preprocessing/README.md            # Panduan tahap pembersihan & split data
│   ├── 03_machine_learning/
│   │   ├── README.md
│   │   └── Kopilogi_AI_Engineer_Progress.ipynb
│   └── 04_generative_ai/README.md          # Placeholder & rencana GenAI/RAG (TODO)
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
│   ├── preprocessing/text_cleaner.py         # Normalisasi teks menu yang diekstrak dari notebook
│   └── inference/category_predictor.py       # Wrapper pemuatan model & prediksi saran kategori
│
├── api/
│   └── README.md                             # Rencana struktur FastAPI (TODO)
│
├── evaluation/
│   └── README.md                             # Ringkasan & rujukan hasil evaluasi
│
├── docs/
│   ├── architecture.md
│   ├── model_documentation.md
│   ├── api_contract.md
│   └── integration_guide.md
│
└── tests/
    └── test_inference.py                     # Unit test text_cleaner & keberadaan artefak
```

---

## 6. Dataset & Data Sources

Sumber data berasal dari workbook Excel tim Data Science (`Dataset Capstone.csv.xlsx`, tidak di-commit ke repository; lihat [data/README.md](data/README.md)). Ringkasan dari [sheet_profile.csv](artifacts/reports/eda/sheet_profile.csv):

| Sheet | Baris | Kolom | Keterangan Penggunaan |
|---|---|---|---|
| `menu` | 183 | 15 | Data utama preprocessing, klasifikasi, dan rekomendasi (`is_best_seller` & `is_available` 100% kosong). |
| `branches` | 3 | 16 | Pemeriksaan jumlah menu per cabang (`BR001`: 56, `BR002`: 71, `BR003`: 56). |
| `customer_survey` | 100 | 11 | Analisis deskriptif kebutuhan informasi pelanggan. |
| `general_information` | 9 | 9 | Dicatat pada audit workbook; belum digunakan untuk pelatihan model. |
| `usability_results` | 0 | 0 | Kosong pada workbook yang diperiksa. |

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

- **Model Terpilih:** `Linear SVM` (berdasarkan rata-rata CV Macro F1 tertinggi).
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

**Selesai (dari notebook progres & restrukturisasi):**
- [x] Audit workbook Excel & kualitas data (`sheet_profile`, missing values, distribusi cabang)
- [x] Analisis deskriptif survei pelanggan (`100` responden)
- [x] Preprocessing menu lintas cabang & isolasi `12` produk ambigu + `11` kategori langka
- [x] Training, tuning, dan perbandingan `Linear SVM` vs `Multinomial Naive Bayes`
- [x] Ekspor artefak model `.joblib`, metadata, visualisasi, dan laporan evaluasi
- [x] Eksperimen awal rekomendasi menu berbasis TF-IDF
- [x] Restrukturisasi repository & ekstraksi modul inferensi dasar (`src/`)

**Belum Selesai (TODO):**
- [ ] Konfirmasi `12` menu ambigu & kategori langka bersama tim Data Science dan Kopilogi
- [ ] Retraining & finalisasi model setelah dataset diperbarui
- [ ] Implementasi endpoint FastAPI di `api/`
- [ ] Integrasi end-to-end dengan Backend & Dashboard Admin Frontend
- [ ] Evaluasi kelayakan & pengembangan fitur Generative AI / RAG (`04_generative_ai/`)

---

## 17. References

- Notebook utama: [notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb](notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb)
- Dokumentasi Arsitektur: [docs/architecture.md](docs/architecture.md)
- Dokumentasi Model: [docs/model_documentation.md](docs/model_documentation.md)
- Kontrak API: [docs/api_contract.md](docs/api_contract.md)
- Panduan Integrasi: [docs/integration_guide.md](docs/integration_guide.md)
