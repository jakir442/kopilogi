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

### Phase 0: Repository & Data Synchronization
- **Tujuan:** Mengamankan perubahan lokal AE dan menyinkronkan aset DS terbaru secara selektif tanpa mengubah branch DS.
- **Pekerjaan:**
  1. Amankan/commit perubahan restrukturisasi AE di `Next-Gen-AI-Engineer`.
  2. Salin secara selektif dari `Data-Science-Specialist` ke `Next-Gen-AI-Engineer`: `menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`, dan `knowledge_base/{json,faq,website}/` (jangan menyalin `survey_dummy.csv` atau `Coffee Shop Sales.xlsx` sebagai data operasional).
  3. Konfirmasikan bersama DS/PIC: (a) `12` menu ambigu & `11` kategori langka, (b) `11` FAQ bisnis yang masih berstatus review, dan (c) sinkronisasi status `verified_pic` cabang.
- **Dependency:** Akses ke branch `Data-Science-Specialist` & `docs/DS_HANDOFF_REPORT.md`.
- **Deliverables:** Dataset DS & KB JSON tersedia di `data/` pada branch AE + catatan konfirmasi DS/PIC.
- **Kriteria Validasi:** Seluruh CSV terbaca bersih dengan `encoding="utf-8-sig"`, tidak ada data dummy/publik tercampur.

### Phase 1: Dataset & Preprocessing Validation
- **Status:** `PARTIAL` / `NEEDS VALIDATION`.
- **Dependency:** Phase 0 selesai.
- **Deliverables:** Validasi ulang `data/processed/*.csv` & `src/preprocessing/text_cleaner.py` (update preprocessing hanya jika data baru dari DS disetujui).
- **Kriteria Validasi:** 0 *data leakage* lintas cabang, unit test `text_cleaner` lulus.

### Phase 2: Machine Learning (Baseline & Retraining Bersyarat)
- **Status:** `PARTIAL` / `NEEDS VALIDATION`.
- **Dependency:** Phase 1 selesai.
- **Deliverables:** Pertahankan `Kopilogi_AI_Engineer_Progress.ipynb` dan artefak baseline; lakukan retraining hanya jika DS/PIC mengonfirmasi perubahan label/kategori.
- **Kriteria Validasi:** Minimal 2 model terlatih (`LinearSVC`, `MultinomialNB` / `LogisticRegression`) dengan `scikit-learn==1.6.1`.

### Phase 3: Model Evaluation & Selection
- **Status:** `NEEDS VALIDATION`.
- **Dependency:** Phase 2 selesai.
- **Deliverables:** Checklist validasi model (Bagian C) terisi lengkap; metrik CV, held-out test, dan confusion matrix terverifikasi.
- **Kriteria Validasi:** Seluruh 7 poin checklist validasi model lulus.

### Phase 4: Generative AI (Hybrid RAG)
- **Status:** `TODO`.
- **Dependency:** Phase 0 selesai (KB JSON & status verifikasi FAQ jelas) + API key proprietary di `.env`.
- **Deliverables:** `notebooks/04_generative_ai/01_rag_chatbot_experiment.ipynb`, `src/generative_ai/` (structured lookup + semantic retriever + LLM wrapper), dan log uji skenario `RAG-W01`–`RAG-W05` serta pertanyaan lintas cabang (`BR001`–`BR003`).
- **Kriteria Validasi:** Jawaban cabang tidak tertukar, tidak mengarang harga/stok/best seller, dan tidak memakai FAQ unverified sebagai fakta final.

### Phase 5: FastAPI & Integration
- **Status:** `TODO`.
- **Dependency:** Phase 3 (ML tervalidasi) & Phase 4 (Hybrid RAG teruji).
- **Deliverables:** `api/main.py`, `api/routes/`, `api/schemas/`, `api/services/`, update `requirements.txt` & `docs/api_contract.md`.
- **Kriteria Validasi:** Endpoint `/health`, `/api/v1/predict-category`, dan `/api/v1/chat` lulus uji `TestClient` dan sesuai kontrak Full-stack.

### Phase 6: Documentation & Final Validation
- **Status:** `TODO`.
- **Dependency:** Phase 5 selesai.
- **Deliverables:** Pembaruan `README.md`, `notebooks/04_generative_ai/README.md`, hasil uji integrasi akhir, dan pemeriksaan keamanan (`.env` tidak ter-commit).
- **Kriteria Validasi:** Seluruh test lulus, seluruh link valid, tidak ada klaim metrik tanpa bukti.

---

## G. Keputusan yang Masih Menunggu Konfirmasi

1. **Sinkronisasi Phase 0:** Persetujuan untuk menyalin `menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`, dan `knowledge_base/{json,faq,website}/` dari `Data-Science-Specialist` ke `Next-Gen-AI-Engineer`.
2. **Provider LLM Proprietary:** Konfirmasi penggunaan **Google Gemini API** (atau provider lain) untuk modul semantic retrieval / generasi jawaban pada Phase 4.
3. **Kebijakan Data Ambigu & Kategori Langka:** Apakah sementara menunggu konfirmasi PIC, baseline `8` kategori (`70` produk) tetap dipertahankan tanpa retraining?
4. **Kebijakan FAQ Unverified:** Konfirmasi bahwa `11` FAQ bisnis yang masih berstatus review pada `faq_implementation_report.md` dikecualikan dari indeks RAG hingga disetujui.
