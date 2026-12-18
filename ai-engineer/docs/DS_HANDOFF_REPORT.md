# Data Science Handoff Report (`Data-Science-Specialist` → `Next-Gen-AI-Engineer`)

> Dokumen ini merupakan hasil audit menyeluruh terhadap branch **`Data-Science-Specialist`** sebagai acuan utama pengembangan **AI Engineer (AE)** agar seluruh pekerjaan AE berbasis bukti aktual, bukan asumsi.

**Keterangan Label:**
- **`CONFIRMED`**: Informasi ditemukan langsung dan diverifikasi dari file/notebook/output pada branch `Data-Science-Specialist`.
- **`NEEDS VERIFICATION`**: Informasi yang memiliki ketidakkonsistenan antar-dokumen atau masih menunggu konfirmasi PIC/tim DS.
- **`RECOMMENDATION`**: Saran teknis pengembangan AE berdasarkan hasil audit.

---

## 1. Executive Summary

- **`CONFIRMED`:** Branch `Data-Science-Specialist` berisi artefak Data Science lengkap di bawah direktori `data-science/`: 17 notebook (`01`–`17`), 7 dataset terproses (`data/processed/`), 5 dokumen sumber mentah (`data/raw/`), 1 dataset publik eksternal (`data/external/Coffee Shop Sales.xlsx`), Knowledge Base PDF/JSON/CSV/Website (`knowledge_base/`), 50+ laporan & grafik (`reports/`), 4 dokumen handoff (`handoff/`), serta folder prototipe aplikasi & ML (`streamlit/`).
- **`CONFIRMED`:** Data operasional Kopilogi yang tersedia mencakup **katalog menu** (`183` baris di 3 cabang), **informasi cabang** (`3` cabang aktif, `verified_pic`), dan **informasi umum bisnis** (`9` topik, `verified_pic`). **Tidak ada data transaksi penjualan aktual Kopilogi** maupun ulasan pelanggan representatif (`survey_actual.csv` hanya 2 respons; `98` lainnya `survey_dummy.csv`; `Coffee Shop Sales.xlsx` adalah dataset publik Kaggle).
- **`CONFIRMED`:** Di `data-science/streamlit/`, tim DS juga telah membuat eksperimen awal klasifikasi kategori menu (`buat_model_prediksi.py`, `model_kategori_menu.pkl`) pada `183` baris `menu_chatbot.csv` (20 kelas), namun melatih model tanpa deduplikasi lintas cabang dan menyertakan kategori dengan 2 sampel (`Ngopay (Paket)`).
- **`RECOMMENDATION`:** Fokuskan pengembangan AE pada 3 pilar berbasis bukti: (1) **ML Klasifikasi Kategori Menu** dengan deduplikasi lintas cabang dan isolasi data ambigu, (2) **Generative AI / RAG Chatbot** berbasis API proprietary menggunakan `knowledge_base/json/` + `knowledge_base/website/`, dan (3) **REST API (FastAPI)** yang menggabungkan keduanya secara aman.

---

## 2. Repository Overview & Bukti Lokasi File DS

Seluruh artefak DS berada pada branch `Data-Science-Specialist` di bawah `data-science/`:

| Kategori | Lokasi di Branch `Data-Science-Specialist` | Jumlah / Isi Utama |
|---|---|---|
| Dokumentasi Utama DS | `data-science/README.md` | Gambaran proyek, EDA, KB, status progres tim A26-CS185 |
| Handoff & Kontrak | `data-science/handoff/{README.md, data_contract.md, integration_checklist.md, website_kb_handoff.md}` | Aturan penggunaan data, skema MongoDB, checklist integrasi, panduan RAG |
| Data Mentah | `data-science/data/raw/` | `Dataset Capstone.xlsx` + 4 PDF (`BAGIAN 1...pdf`, `CARA KERJA...pdf`, `SEJARAH KOPILOGI GARUT.pdf`, `T02.pdf`) |
| Data Eksternal | `data-science/data/external/Coffee Shop Sales.xlsx` | Dataset publik Kaggle (`149.116` transaksi, Jan–Jun 2023) |
| Data Terproses | `data-science/data/processed/` | 7 CSV (`menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`, `survey_clean.csv`, `survey_actual.csv`, `survey_dummy.csv`, `coffee_shop_sales_clean.csv`) + 2 XLSX |
| Notebooks DS | `data-science/notebooks/` | 17 notebook (`01_data_assessing.ipynb` s.d. `17_website_knowledge_base_preparation.ipynb`) |
| Knowledge Base | `data-science/knowledge_base/{json,pdf,faq,website}/` | 5 JSON, 5 PDF, `faq_dataset.{csv,json}`, `website_features.csv`, `website_guides.json`, `website_faq.{csv,json}` |
| Laporan & Visualisasi | `data-science/reports/` | `data_dictionary.md`, `final_validation_report.csv`, `final_validation_issues.csv`, `faq_implementation_report.md`, 3 grafik PNG (`branches_completeness.png`, `eda_category_distribution.png`, `sales_monthly_trend.png`) |
| Prototipe Streamlit & ML | `data-science/streamlit/` | `api.py`, `app.py`, `buat_model_prediksi.py`, `dokumentasi-model-prediksi.md`, `chatbot_data/`, `model_data/` |

---

## 3. Dataset Inventory (Dataset yang Akan Digunakan vs Dilarang)

| Dataset (`data-science/data/processed/`) | Baris | Kolom | Status Verifikasi | Keputusan Penggunaan untuk AE |
|---|---:|---:|---|---|
| `menus_clean.csv` | 183 | 16 | `source_checked` | **DIGUNAKAN** untuk ML klasifikasi kategori menu & referensi katalog |
| `branches_clean.csv` | 3 | 16 | `verified_pic` | **DIGUNAKAN** untuk konteks cabang (`BR001`–`BR003`) pada RAG/Chatbot |
| `general_information_clean.csv` | 9 | 9 | `verified_pic` | **DIGUNAKAN** untuk KB profil, sejarah, & layanan umum pada RAG |
| `survey_actual.csv` | 2 | 12 | `actual` | **TIDAK DIGUNAKAN** untuk ML (sampel terlalu kecil, hanya konteks eksploratif) |
| `survey_dummy.csv` | 98 | 12 | `dummy` | **DILARANG** digunakan untuk pelatihan model maupun fakta chatbot |
| `coffee_shop_sales_clean.csv` | 149.116 | 16 | `public` | **DILARANG** diklaim sebagai transaksi Kopilogi (khusus demo dashboard) |

---

## 4. Dataset Quality Assessment

### 4.1 `menus_clean.csv` (183 baris, 16 kolom)
- **`CONFIRMED` (Struktur & Encoding):** Kolom: `menu_id`, `branch_id`, `menu_name`, `category` (20 kelas), `description`, `price` (IDR, min `10.000`, median `22.500`, maks `130.500`), `currency`, `image_url`, `is_best_seller`, `is_available`, `source_id`, `source_url`, `accessed_at`, `verification_status`, `data_type`, `category_group` (`beverage` 110, `food` 65, `dessert` 6, `package` 2). File diawali UTF-8 BOM (`\ufeff`), wajib dibaca dengan `encoding="utf-8-sig"`.
- **`CONFIRMED` (Missing Values):** `is_best_seller` dan `is_available` kosong **183/183 (100%)**.
- **`CONFIRMED` (Duplikasi Lintas Cabang & Data Leakage):** Terdapat **118** `menu_name` unik dari `183` baris. Katalog `BR001` (`56` baris) dan `BR003` (`56` baris) tercatat identik (`data-science/README.md` baris 249). Membagi train/test pada level baris tanpa deduplikasi `menu_name` berisiko menyebabkan **data leakage** (menu yang sama masuk ke train dan test sekaligus).
- **`CONFIRMED` (Class Imbalance):** Jumlah baris per kategori sangat timpang, mulai dari `20` (`Bites & Fries`) hingga `2` (`Ngopay (Paket)`) dan `3` (`Minuman (Non Kopi)`).
- **`CONFIRMED` (Pengaruh Fitur Cabang):** `branch_id` **tidak relevan** untuk memprediksi kategori menu, tetapi **wajib dipertahankan** pada sistem RAG/Chatbot agar informasi harga dan ketersediaan menu tidak tertukar antar cabang.

### 4.2 `branches_clean.csv` (3 baris, 16 kolom) & `general_information_clean.csv` (9 baris, 9 kolom)
- **`CONFIRMED`:** 3 cabang aktif (`BR001` Kopilogi, `BR002` Waroeng Kopilogi, `BR003` Kopilogi Tasik) dan 9 topik informasi umum seluruhnya tanpa missing values dan berstatus `verified_pic`.
- **`NEEDS VERIFICATION`:** `data-science/reports/data_dictionary.md` (versi awal) masih mencatat `branches` berstatus `pending_pic` dan `grabfood_url = null`, sedangkan file aktual `branches_clean.csv` dan `final_validation_report.csv` sudah mencatat `verified_pic` dan seluruh `grabfood_url` terisi. Tim DS & AE perlu memastikan versi data terbaru yang disepakati sebagai sumber tunggal.

---

## 5. Existing DS Workflow

1. **Assessing, Cleaning & EDA (`notebooks/01`–`14`):** Menangani menu (`01`–`03`), cabang (`04`–`06`), survei (`07`–`09`), public sales (`10`–`12`), dan informasi umum (`13`–`14`).
2. **Final Data Validation (`15_final_data_validation.ipynb`):** Menghasilkan `final_validation_report.csv` (`24` PASS, `2` REVIEW, `0` FAIL).
3. **Knowledge Base & Website KB (`16`–`17`):** Menghasilkan 5 JSON + 5 PDF di `knowledge_base/`, `26` FAQ bisnis (`faq_dataset.json`), serta inventaris `6` fitur, `6` panduan, dan `12` FAQ website (`knowledge_base/website/`).
4. **Prototipe Streamlit (`data-science/streamlit/`):** Eksperimen cepat UI, FastAPI (`api.py`), dan pelatihan model klasifikasi (`buat_model_prediksi.py`).

---

## 6. Preprocessing Assessment (Preprocessing yang Dapat Digunakan Kembali)

- **`CONFIRMED` (Dari DS):** Pembersihan dasar pada `menus_clean.csv` (normalisasi spasi, validasi harga positif, pemetaan `category_group`, dan pelestarian metadata sumber) sudah selesai dan valid secara struktural.
- **`CONFIRMED` (Sudah Diimplementasikan di AE):** Normalisasi teks `clean_menu_text()` (lowercase, hapus URL, hapus tanda baca) telah diekstrak ke `src/preprocessing/text_cleaner.py` pada branch AE.
- **`RECOMMENDATION` (Wajib Diterapkan di Pipeline Training AE):**
  1. Baca CSV dengan `encoding="utf-8-sig"`.
  2. Lakukan deduplikasi berdasarkan normalisasi `menu_name` lintas cabang sebelum split train/test untuk mencegah *data leakage*.
  3. Pisahkan nama menu berlabel ambigu (`12` produk di `ambiguous_menu_names_for_review.csv`) untuk konfirmasi manual.
  4. Keluarkan sementara kategori langka (`< 5` produk unik) atau uji pemetaan ke `category_group`.

---

## 7. Potential ML Problems

| Kandidat Masalah | Kelayakan | Bukti & Alasan |
|---|---|---|
| **Klasifikasi Kategori Menu** (`menu_name` + `description` → `category`) | **Layak (Baseline)** | Teks deskripsi tersedia pada `183` baris (`118` nama unik). Cocok untuk **saran kategori Admin** (*human-in-the-loop*). |
| **Rekomendasi Menu Serupa (Content-Based)** | **Layak (Eksperimental)** | Dapat menggunakan TF-IDF + cosine similarity, tetapi belum bisa divalidasi secara kuantitatif karena tidak ada data transaksi/rating. |
| **Prediksi Best Seller / Ketersediaan** | **Tidak Layak** | `is_best_seller` & `is_available` kosong **100% (183/183)**. |
| **Forecasting Penjualan Kopilogi** | **Tidak Layak** | Tidak ada data transaksi aktual Kopilogi. |

---

## 8. Model dan Hasil Evaluasinya (Bukti Aktual DS vs Baseline AE)

### 8.1 Eksperimen Prototipe DS (`data-science/streamlit/buat_model_prediksi.py` & `hasil_perbandingan_model.csv`)
- **Dataset:** `183` baris `menu_chatbot.csv` (`20` kategori, split 80/20: `146` train / `37` test, tanpa deduplikasi lintas cabang).
- **Fitur:** TF-IDF n-gram `(1, 2)` pada gabungan `menu_name` + `description`.
- **Hasil Evaluasi (`hasil_perbandingan_model.csv`):**

| Model | Accuracy | Precision Macro | Recall Macro | F1 Macro | F1 Weighted |
|---|---:|---:|---:|---:|---:|
| **Multinomial Naive Bayes** (`alpha=0.5`) | `0.6757` | `0.5202` | `0.5702` | `0.5335` | `0.6209` |
| **Logistic Regression** (`class_weight="balanced"`) | `0.8919` | `0.9386` | `0.9298` | `0.9268` | `0.8901` |

- **Catatan Kritis:** `dokumentasi-model-prediksi.md` (bagian 8) mencatat bahwa kategori `Ngopay (Paket)` hanya punya 2 data sehingga tidak muncul di test set, dan tidak adanya deduplikasi lintas cabang berpotensi membuat skor evaluasi ini terlalu optimistis.

### 8.2 Baseline AE dengan Deduplikasi (`Kopilogi_AI_Engineer_Progress.ipynb` & `artifacts/reports/evaluation/model_comparison.csv`)
- **Dataset:** `70` produk unik bersih dalam `8` kategori (`12` produk ambigu & `11` kategori `< 5` produk diisolasi). Split stratified 80/20 (`56` train / `14` test) + `StratifiedKFold(n_splits=3)`.
- **Hasil Evaluasi:**

| Model | CV Macro F1 (Mean) | Test Accuracy | Test Macro F1 | Best Parameters |
|---|---:|---:|---:|---|
| **Linear SVM** (`LinearSVC`) | `0.9579` | `0.8571` | `0.8750` | `{"clf__C": 0.1}` |
| **Multinomial Naive Bayes** | `0.9278` | `0.8571` | `0.8750` | `{"clf__alpha": 0.1, "clf__fit_prior": false}` |

---

## 9. Generative AI Data Readiness

- **`CONFIRMED`:** Knowledge Base siap pakai untuk RAG tersedia di `data-science/knowledge_base/`:
  - **Bisnis & Cabang (`json/`):** `umum.json`, `kopilogi_cikuray.json`, `waroeng_kopilogi.json`, `kopilogi_tasik.json` (memuat `branch_information` + `menus` lengkap dengan harga, deskripsi, dan `verification_status`).
  - **FAQ Bisnis (`faq/`):** `faq_dataset.json` (`26` FAQ; `15` lolos cek konsistensi otomatis, `11` perlu review konten/fitur).
  - **Website KB (`website/`):** `website_kopilogi.json`, `website_guides.json`, `website_faq.json` (`6` fitur, `6` panduan, `12` FAQ website).
- **`RECOMMENDATION`:** Gunakan **JSON** sebagai sumber utama chunking RAG (hindari mengindeks PDF dan JSON secara bersamaan agar tidak terjadi duplikasi konteks), dan pertahankan metadata `branch_id`, `scope`, serta `verification_status`.

---

## 10. AE Main Quest Mapping

| Main Quest | Input DS | Tugas AE | Output & Artifacts | Dependency |
|---|---|---|---|---|
| **1. Problem Statement** | `README.md`, `handoff/` | Rumuskan cakupan ML (saran kategori) & GenAI (RAG Kopilogi) | `README.md`, `docs/architecture.md` | — |
| **2. Preprocessing** | `menus_clean.csv` | Deduplikasi lintas cabang, isolasi ambigu, pembersihan teks | `data/processed/*.csv`, `src/preprocessing/` | `pandas`, `numpy` |
| **3. ≥ 2 Model ML** | Dataset bersih | Training & tuning `LinearSVC` vs `MultinomialNB` / `LogisticRegression` | `artifacts/models/classification/*.joblib` | `scikit-learn==1.6.1`, `joblib` |
| **4. Evaluasi Model** | Split stratified | Bandingkan CV Macro F1, held-out test, confusion matrix | `artifacts/reports/evaluation/*`, PNG | `matplotlib`, `seaborn` |
| **5. GenAI (API Proprietary)** | `knowledge_base/json/*.json` | Pipeline RAG dengan filter `branch_id` & prompt anti-halusinasi | `notebooks/04_generative_ai/`, `src/generative_ai/` | SDK LLM proprietary, `.env` |
| **6. REST API Serving** | Model `.joblib` + RAG | Endpoint FastAPI (`/health`, `/predict-category`, `/chat`) | `api/main.py`, `routes/`, `schemas/` | `fastapi`, `uvicorn`, `pydantic` |

---

## 11. Required Notebook Plan

1. `notebooks/01_data_understanding/` — Referensi audit `menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`.
2. `notebooks/02_preprocessing/` — Deduplikasi lintas cabang, isolasi 12 menu ambigu, filter kelas langka.
3. `notebooks/03_machine_learning/` — Training, tuning, evaluasi ≥ 2 model, ekspor `.joblib` (sudah tersedia `Kopilogi_AI_Engineer_Progress.ipynb`).
4. `notebooks/04_generative_ai/` — Eksperimen RAG berbasis API proprietary menggunakan `knowledge_base/json/` + pengujian skenario `RAG-W01`–`RAG-W05`.

---

## 12. Required Artifacts

- **ML:** `menu_category_classifier.joblib`, `model_metadata.json`, `model_comparison.csv`, `best_model_classification_report.csv`, `best_model_confusion_matrix.png`.
- **Data:** `menu_model_dataset_clean.csv`, `ambiguous_menu_names_for_review.csv`, `rare_categories_excluded.csv`.
- **GenAI / RAG (`TODO`):** Vector store / indeks retrieval dari `knowledge_base/json/` + laporan uji akurasi & grounding chatbot lintas cabang.

---

## 13. Kekurangan yang Perlu Diperbaiki & Risks

1. **`CONFIRMED`:** Ukuran dataset menu kecil (`183` baris / `118` nama unik) dan *class imbalance* tinggi (`2`–`20` sampel per kelas).
2. **`CONFIRMED`:** Kolom `is_best_seller` dan `is_available` kosong `100%`; tidak ada data transaksi aktual Kopilogi.
3. **`CONFIRMED`:** Katalog `BR001` dan `BR003` identik (`data-science/README.md`), serta `11` dari `26` FAQ bisnis masih memerlukan review konten (`faq_implementation_report.md`).
4. **`NEEDS VERIFICATION`:** Sinkronisasi status verifikasi cabang antara `data_dictionary.md` (`pending_pic`) dan `branches_clean.csv` aktual (`verified_pic`).

---

## 14. Recommended AE Development Roadmap & Daftar Pekerjaan Pertama

### Roadmap Pengembangan AE
1. **Sinkronisasi Aset DS → AE:** Salin `menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`, serta `knowledge_base/{json,faq,website}/` ke branch `Next-Gen-AI-Engineer`.
2. **Finalisasi ML Baseline:** Konfirmasi 12 menu ambigu & kategori langka bersama DS/PIC, lalu retrain jika ada pembaruan data.
3. **Bangun Pipeline RAG (`04_generative_ai`):** Indeks `knowledge_base/json/` menggunakan API proprietary dengan metadata `branch_id` dan aturan anti-halusinasi.
4. **Implementasi FastAPI (`api/`):** Sediakan `/health`, `/api/v1/predict-category`, dan `/api/v1/chat` sesuai `docs/api_contract.md`.
5. **Uji Integrasi:** Jalankan skenario `integration_checklist.md` dan `website_kb_handoff.md` di staging bersama Full-Stack Developer.

### Pekerjaan Pertama yang Harus Dilakukan AI Engineer Sekarang
1. ~~**Sinkronkan file KB & dataset bersih DS**~~ → **SELESAI (Phase 0.5–0.7):** 14 aset DS dari `d8280cd` telah disinkronkan ke `ai-engineer/data/source/` dan `ai-engineer/data/knowledge_base/`.
2. **Konfirmasikan kepada tim DS** mengenai kesamaan katalog `BR001`–`BR003`, 12 menu ambigu, dan status 11 FAQ (`faq_final_review.csv`) yang masih perlu review.
3. **Lanjutkan ke Phase 1–4:** Validasi checklist model ML baseline dan mulai eksperimen Hybrid RAG di `notebooks/04_generative_ai/` menggunakan canonical sources yang telah ditetapkan.

---

## 15. Pembaruan Pasca-Phase 0.6 & 0.7 (2026-12-16)

Bagian ini melengkapi audit awal dengan status aktual setelah penyelesaian **Phase 0**:

- **Data Synchronization Completed:** Sebanyak `14` aset DS dari commit `d8280cd65d45e4c287e096c21caca93081802f02` (`Data-Science-Specialist`) telah disinkronkan ke `ai-engineer/data/source/` dan `ai-engineer/data/knowledge_base/` dengan verifikasi SHA-256 **14/14 identik**. Detail lengkap tercatat di [DATA_SYNC_REPORT.md](DATA_SYNC_REPORT.md).
- **ML Reproducibility Confirmed:** Audit Phase 0.4.3D membuktikan `data/source/menus_clean.csv` menghasilkan `0` perbedaan `model_text` dan label terhadap baseline `70` produk (`8` kategori) AE.
- **Data Quality & FAQ Validation Findings:**
  - `menus_clean.csv` (`183` baris, `source_checked`): `BR001` (`56`), `BR002` (`71`), `BR003` (`56`), `0` orphan, seluruh harga `IDR` positif, `is_best_seller` & `is_available` 100% kosong (*expected unknown*).
  - `branches_clean.csv` (`3` baris) dan `general_information_clean.csv` (`9` baris) seluruhnya berstatus `verified_pic`.
  - Business FAQ (`26` item): `verified_pic` (26/26), `publication_status = draft` (26/26), `15` lolos cek teknis (`PASS`), `11` berstatus `REVIEW` (`6` `source_supported`, `5` `pending_fullstack`).
  - Website KB: `6` fitur (`public`), `6` panduan, `12` FAQ (`code_reviewed`, `draft`).
  - Temuan teknis ingestion: `umum.json` mengandung `NaN` pada `branch_id` `FAQ001–FAQ008` dan tidak menyertakan `accessed_at` pada `knowledge`; gunakan `faq_dataset.json` sebagai *canonical source* FAQ.
- **Integration Readiness & Outstanding Actions:** Siap untuk eksperimen Phase 1–4; konfirmasi terbuka ke tim DS/PIC (`ISS-03`, `ISS-04`, `ISS-05`) dan tim Full-Stack (`5` FAQ `pending_fullstack`) tetap berjalan paralel.
