# Data Synchronization and Validation Report

- **Tanggal:** 2026-12-16
- **Proyek:** Kopilogi — Capstone Project Asah 2026
- **Role:** AI Engineer (AE)
- **Branch Aktif:** `Next-Gen-AI-Engineer` (Baseline AE: `e3aa2a9890dc2392986da99b0a7177feeb5be4ab`)
- **Sumber Data Science:** `Data-Science-Specialist` (Commit: `d8280cd65d45e4c287e096c21caca93081802f02`)

---

## 1. Executive Summary

Phase 0 (Tahap 0.1–0.7) telah diselesaikan untuk menyinkronkan secara selektif **14 aset Data Science** dari branch `Data-Science-Specialist` (`d8280cd`) ke dalam direktori `ai-engineer/data/`. Seluruh 14 file lolos verifikasi integritas **SHA-256** (`14/14` identik byte-for-byte) dan validasi parsing CSV (`utf-8-sig`) maupun JSON.

Audit reproduksibilitas (*Phase 0.4.3D*) membuktikan bahwa `data/source/menus_clean.csv` menghasilkan **0 perbedaan** `model_text` maupun label kelas terhadap baseline klasifikasi AE (`70` produk bersih, `8` kategori). Dengan demikian, **baseline ML AE (`Linear SVM`) dipertahankan tanpa retraining**. Pada audit integritas (*Phase 0.6*), dari **43 pemeriksaan** diperoleh **36 PASS**, **6 WARNING**, **0 FAIL**, dan **1 NOT TESTED** (*live website functional testing*).

---

## 2. Synchronization Objectives

1. Menyediakan dataset sumber DS terverifikasi (`menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`) dan Knowledge Base (`json/`, `faq/`, `website/`) secara lokal di `ai-engineer/data/`.
2. Memisahkan secara tegas data operasional Kopilogi dari data dummy (`survey_dummy.csv`) dan dataset publik eksternal (`Coffee Shop Sales.xlsx`).
3. Membuktikan reproduksibilitas preprocessing ML AE terhadap dataset DS terbaru.
4. Menetapkan *canonical data sources* dan *risk register* sebelum memasuki Phase 1.

---

## 3. Repository and Source Information

| Atribut | Nilai Aktual |
|---|---|
| Branch Kerja AE | `Next-Gen-AI-Engineer` |
| Commit Baseline AE | `e3aa2a9890dc2392986da99b0a7177feeb5be4ab` |
| Branch Sumber DS | `Data-Science-Specialist` |
| Commit Sumber DS | `d8280cd65d45e4c287e096c21caca93081802f02` |
| Direktori Kerja Utama | `ai-engineer/` |
| Tanggal Sinkronisasi (Phase 0.5) | 2026-12-15 |
| Tanggal Validasi & Dokumentasi (Phase 0.6–0.7) | 2026-12-16 |

---

## 4. Scope of Synchronization

Sinkronisasi dilakukan secara selektif menggunakan `git show d8280cd:<path>` dalam mode *binary-safe* (mempertahankan UTF-8 BOM, encoding, line ending, metadata, dan nilai kosong/null):

- **Disinkronkan (14 file):** 3 CSV sumber (`menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`), 5 KB JSON (`kopilogi_cikuray.json`, `kopilogi_tasik.json`, `waroeng_kopilogi.json`, `umum.json`, `website_kopilogi.json`), 2 file FAQ bisnis (`faq_dataset.csv`, `faq_dataset.json`), dan 4 file Website KB (`website_faq.csv`, `website_faq.json`, `website_features.csv`, `website_guides.json`).
- **Tidak Disinkronkan:** `survey_dummy.csv`, `survey_actual.csv`, `Coffee Shop Sales.xlsx` (publik Kaggle), file PDF mentah/KB duplikat, dan prototipe `data-science/streamlit/`.

---

## 5. Source-to-Destination Mapping

| # | Source Path (`d8280cd`) | Destination Path (`ai-engineer/`) |
|---|---|---|
| 1 | `data-science/data/processed/menus_clean.csv` | `data/source/menus_clean.csv` |
| 2 | `data-science/data/processed/branches_clean.csv` | `data/source/branches_clean.csv` |
| 3 | `data-science/data/processed/general_information_clean.csv` | `data/source/general_information_clean.csv` |
| 4 | `data-science/knowledge_base/json/kopilogi_cikuray.json` | `data/knowledge_base/json/kopilogi_cikuray.json` |
| 5 | `data-science/knowledge_base/json/kopilogi_tasik.json` | `data/knowledge_base/json/kopilogi_tasik.json` |
| 6 | `data-science/knowledge_base/json/waroeng_kopilogi.json` | `data/knowledge_base/json/waroeng_kopilogi.json` |
| 7 | `data-science/knowledge_base/json/umum.json` | `data/knowledge_base/json/umum.json` |
| 8 | `data-science/knowledge_base/json/website_kopilogi.json` | `data/knowledge_base/json/website_kopilogi.json` |
| 9 | `data-science/knowledge_base/faq/faq_dataset.csv` | `data/knowledge_base/faq/faq_dataset.csv` |
| 10 | `data-science/knowledge_base/faq/faq_dataset.json` | `data/knowledge_base/faq/faq_dataset.json` |
| 11 | `data-science/knowledge_base/website/website_faq.csv` | `data/knowledge_base/website/website_faq.csv` |
| 12 | `data-science/knowledge_base/website/website_faq.json` | `data/knowledge_base/website/website_faq.json` |
| 13 | `data-science/knowledge_base/website/website_features.csv` | `data/knowledge_base/website/website_features.csv` |
| 14 | `data-science/knowledge_base/website/website_guides.json` | `data/knowledge_base/website/website_guides.json` |

---

## 6. SHA-256 Integrity Verification

Seluruh 14 file diverifikasi ulang terhadap `git show d8280cd:<source_path>` (0 byte perbedaan, 0 file diabaikan `.gitignore`, 0 kredensial terdeteksi):

| # | Source Path (`d8280cd`) | Destination Path | Size (Bytes) | SHA-256 | Integrity |
|---|---|---|---:|---|---|
| 1 | `data-science/data/processed/menus_clean.csv` | `ai-engineer/data/source/menus_clean.csv` | 73,934 | `0e5dd5a6f39fbec782c259f08889123c20d2152156fb5aab8bc1191aecbc6868` | **PASS** |
| 2 | `data-science/data/processed/branches_clean.csv` | `ai-engineer/data/source/branches_clean.csv` | 1,540 | `9244e762e9868c9a786048334a67cb428e64744c2de5e1b12f99d890f293cfb4` | **PASS** |
| 3 | `data-science/data/processed/general_information_clean.csv` | `ai-engineer/data/source/general_information_clean.csv` | 2,549 | `94c57fccdc2aeee4f56ff8068fcaf79359808296271d803fa20815bc5a8bfb55` | **PASS** |
| 4 | `data-science/knowledge_base/json/kopilogi_cikuray.json` | `ai-engineer/data/knowledge_base/json/kopilogi_cikuray.json` | 40,834 | `9fb168df23b4fa137fb2aa9b99d4ca54dfbcd06e3e5a981587742f066792cee3` | **PASS** |
| 5 | `data-science/knowledge_base/json/kopilogi_tasik.json` | `ai-engineer/data/knowledge_base/json/kopilogi_tasik.json` | 41,006 | `e50954fb7ba4bd1cb69afd4abca874aa0dc021fecbe1974f86713bbd7007ab99` | **PASS** |
| 6 | `data-science/knowledge_base/json/waroeng_kopilogi.json` | `ai-engineer/data/knowledge_base/json/waroeng_kopilogi.json` | 51,917 | `3a87aa8619b77d0288b89a426f52e17e73831835d84d7e3ab89f8c77efe6ee02` | **PASS** |
| 7 | `data-science/knowledge_base/json/umum.json` | `ai-engineer/data/knowledge_base/json/umum.json` | 10,017 | `996566eee40c52d7759ae4ef42106e7a1b421fac1e959a860cbc4e479c2ea2a8` | **PASS** |
| 8 | `data-science/knowledge_base/json/website_kopilogi.json` | `ai-engineer/data/knowledge_base/json/website_kopilogi.json` | 9,851 | `767d98cca9b1f2eb07e2ad5e661a046d0fb0748293afd82288c59a6a6f4072ba` | **PASS** |
| 9 | `data-science/knowledge_base/faq/faq_dataset.csv` | `ai-engineer/data/knowledge_base/faq/faq_dataset.csv` | 5,274 | `30d98e69062adcd52795839c5027b63d23f9f50bdb135509d8092cc4b7e9e9ea` | **PASS** |
| 10 | `data-science/knowledge_base/faq/faq_dataset.json` | `ai-engineer/data/knowledge_base/faq/faq_dataset.json` | 12,003 | `986e7f281d4d3e9946a92b4f1a6689b0de70401020eb3e111397ec593600e33a` | **PASS** |
| 11 | `data-science/knowledge_base/website/website_faq.csv` | `ai-engineer/data/knowledge_base/website/website_faq.csv` | 2,308 | `d7ae50402620c55e5239736b97669fb98a50bef0743cebe4d0c44642aa128cb5` | **PASS** |
| 12 | `data-science/knowledge_base/website/website_faq.json` | `ai-engineer/data/knowledge_base/website/website_faq.json` | 4,324 | `9ca135f82e8dd02b4107bd5761910cf0fed47df0fe7e55373dd735981ff225d9` | **PASS** |
| 13 | `data-science/knowledge_base/website/website_features.csv` | `ai-engineer/data/knowledge_base/website/website_features.csv` | 1,030 | `bc757ad7d1e0a2e1119d54e7eb67f728cc9a582a0f8a9985dc198217513abc21` | **PASS** |
| 14 | `data-science/knowledge_base/website/website_guides.json` | `ai-engineer/data/knowledge_base/website/website_guides.json` | 2,647 | `8c66dd995bdf68c04831be8f47e383f58771129464ddb13440cd3d092a8adedf` | **PASS** |

---

## 7. Dataset Inventory & Data Flow

```mermaid
flowchart LR
    DS["Branch DS (d8280cd)"] --> SRC["ai-engineer/data/source/ (menus, branches, general_info)"]
    DS --> KB["ai-engineer/data/knowledge_base/ (json, faq, website)"]
    SRC -->|ML Preprocessing| PROC["ai-engineer/data/processed/ (70 produk, 8 kelas)"]
    PROC -->|Baseline Model| ML["artifacts/models/classification/ (Linear SVM)"]
    SRC -->|Planned Phase 4| SL["Structured Lookup (Menu, Harga, Cabang)"]
    KB -->|Planned Phase 4| SR["Semantic Retrieval (FAQ, Profil, Website)"]
```

- **Dataset Sumber (`data/source/`):** `menus_clean.csv` (183 baris, 16 kolom), `branches_clean.csv` (3 baris, 16 kolom), `general_information_clean.csv` (9 baris, 9 kolom).
- **Knowledge Base (`data/knowledge_base/`):** 3 KB cabang (`BR001`: 56 menu, `BR002`: 71 menu, `BR003`: 56 menu), `umum.json` (9 knowledge, 8 FAQ), `website_kopilogi.json` (6 fitur, 6 panduan, 12 FAQ), `faq_dataset.{csv,json}` (26 FAQ bisnis), dan file website terpisah.

---

## 8. Machine Learning Reproducibility

Reproduksi preprocessing `Kopilogi_AI_Engineer_Progress.ipynb` (Sel 12 & 14) terhadap `menus_clean.csv` (`d8280cd`) menghasilkan kecocokan **100%**:

- **183** record menu awal (`20` kategori asli) → **118** nama unik case-sensitive → **114** nama unik setelah `normalize_key()`.
- **4 pasangan nama menyatu:** `MANUAL BREW` / `Manual Brew`, `Pangsit Seblak` / `Pangsit seblak`, `Pisang Goreng` / `Pisang goreng`, `Ubi Goreng` / `Ubi goreng`.
- **12** produk ambigu (`30` record sumber, termasuk seluruh `8` record kategori `Ngopay (Ngopi bari mayan)`) terisolasi di `ambiguous_menu_names_for_review.csv`.
- **102** produk konsisten (`19` kategori) → **11** kategori langka (`< 5` produk unik, total `32` produk, termasuk `Ngopay (Paket)` dengan 2 produk) dikeluarkan sementara → **70** produk akhir dalam **8** kategori (`MIN_CLASS_COUNT = 5`).
- **0 perbedaan** pada `model_text` maupun label kelas. Baseline `Linear SVM` (`clf__C=0.1`, `CV Macro F1 = 0.9579`, `Test Accuracy = 0.8571`, `Test Macro F1 = 0.8750` pada split 56 train / 14 test, `random_state=42`, 3-fold CV) tetap valid dan dipertahankan.

---

## 9. Data Quality Validation

- `menus_clean.csv`: 183 baris, 16 kolom, `verification_status = source_checked`, 0 duplikasi `menu_id`, 0 missing pada kolom wajib, seluruh `price > 0` (`IDR`), `is_best_seller` & `is_available` kosong 183/183 (*expected unknown*).
- `branches_clean.csv`: 3 baris, 16 kolom, `verification_status = verified_pic`, jam `HH:mm` valid, seluruh URL valid, `is_active = True`.
- `general_information_clean.csv`: 9 baris, 9 kolom, `verification_status = verified_pic`, 0 missing values, 9 `info_id` & `info_key` unik.

---

## 10. Referential Integrity

- Relasi `menus_clean.branch_id → branches_clean.branch_id`: **0 orphan records**.
- Distribusi menu per cabang: `BR001 = 56`, `BR002 = 71`, `BR003 = 56` (cocok 100% dengan `kopilogi_cikuray.json`, `waroeng_kopilogi.json`, dan `kopilogi_tasik.json`).

---

## 11. CSV and JSON Consistency

- `menus_clean.csv` vs 3 JSON cabang: **0 perbedaan** field isi (`menu_name`, `category`, `category_group`, `description`, `price`, `currency`, `verification_status`, `is_best_seller`, `is_available`).
- `branches_clean.csv` vs `branch_information`: **0 perbedaan** isi.
- `general_information_clean.csv` vs `umum.json` (`knowledge`): **0 perbedaan** isi; `umum.json` tidak menyertakan field `accessed_at`.

---

## 12. Business FAQ Validation

- **26 FAQ bisnis** (`26/26` `faq_id` unik, 0 pertanyaan/jawaban kosong, 0 duplikasi pertanyaan, 0 masalah keterlacakan `source_dataset`/`source_record_id`).
- Seluruh 26 FAQ berstatus `verification_status = verified_pic` dan `publication_status = draft`.
- Berdasarkan `d8280cd:data-science/reports/faq_final_review.csv`: `15` FAQ lulus cek teknis (`PASS`), `11` FAQ berstatus `REVIEW` (`6` `source_supported`, `5` `pending_fullstack`).
- **Temuan format:** `branch_id` untuk `FAQ001–FAQ008` pada `faq_dataset.csv` bernilai `''`, di `faq_dataset.json` bernilai `null`, sedangkan di `umum.json` bernilai literal `NaN`.

---

## 13. Website Knowledge Base Validation

- **6** fitur website (`user_role = public`), **6** panduan website, **12** FAQ website (`0` invalid `feature_id`, `0` perbedaan antara `website_kopilogi.json` dan file terpisah maupun antara `website_faq.csv` dan `website_faq.json`).
- Status: `verification_status = code_reviewed`, `publication_status = draft`. *Live website functional testing* berstatus **NOT TESTED**.

---

## 14. Duplication Analysis

- **Duplikasi representasi (disengaja):** CSV vs JSON pada FAQ, Website KB, Menu, dan General Info.
- **Duplikasi konten berisiko pada RAG:** 26 FAQ di `faq_dataset.json` juga tertanam pada array `faq` di `kopilogi_*.json` dan `umum.json`. Indeks RAG hanya boleh membaca `faq_dataset.json` untuk FAQ agar tidak menghasilkan *retrieval* ganda.

---

## 15. Canonical Data Sources

| Jenis Informasi | Canonical Source | Metode Akses (Rencana Phase 4) |
|---|---|---|
| Harga dan katalog menu | `data/source/menus_clean.csv` | Structured lookup dengan `branch_id` |
| Alamat, kontak, & jam operasional | `data/source/branches_clean.csv` | Structured lookup dengan `branch_id` |
| Profil dan sejarah Kopilogi | `data/source/general_information_clean.csv` | Semantic / hybrid retrieval |
| FAQ bisnis (`26` item) | `data/knowledge_base/faq/faq_dataset.json` | Semantic retrieval + metadata filter |
| Fitur, panduan, & FAQ website | `data/knowledge_base/json/website_kopilogi.json` | Semantic retrieval + feature metadata |
| Baseline klasifikasi ML | `data/processed/menu_model_dataset_clean.csv` | Direct CSV (`70` produk, `8` kelas) |

*(File JSON cabang, `umum.json`, dan file FAQ terpisah digunakan sebagai referensi/validasi tanpa pengindeksan ganda.)*

---

## 16. Known Issues and Limitations (Risk Register)

| Issue ID | Evidence | Severity | Impact | Recommended Action | Suggested Owner | Status | Blocking Scope |
|---|---|---|---|---|---|---|---|
| **ISS-01** | `umum.json` (`faq` `FAQ001–FAQ008`: `branch_id = NaN`; `knowledge`: tanpa `accessed_at`) | **HIGH** | Parser JSON ketat/JS gagal mem-parsing `NaN` | Gunakan `faq_dataset.json` sebagai canonical FAQ; tangani `NaN` di ingestion & konfirmasi DS | AE / DS | Open | Non-blocking (jika pakai canonical source) |
| **ISS-02** | 26 FAQ ada di `faq_dataset.json` & embedded JSON | **MEDIUM** | Retrieval RAG mengembalikan chunk ganda | Indeks FAQ hanya dari `faq_dataset.json` | AE | Open | Non-blocking |
| **ISS-03** | `11` FAQ `REVIEW` (`5` `pending_fullstack`) & `26/26` `draft` (`faq_final_review.csv`) | **MEDIUM** | Konten FAQ website belum final | Konfirmasi DS & Full-Stack sebelum publikasi | DS / Full-Stack | Open | **Blocking produksi**, non-blocking eksperimen |
| **ISS-04** | `BR001` dan `BR003` identik 100% (`56` record di `menus_clean.csv`) | **MEDIUM** | Katalog Tasik & Cikuray identik | Konfirmasi sumber katalog Tasik (`BR003`) ke DS & PIC | DS / PIC | Open | Non-blocking |
| **ISS-05** | `12` menu ambigu & `11` kategori `< 5` produk (`processed/`) | **MEDIUM** | Model ML baru mencakup `8/20` kelas | Pertahankan baseline 8 kelas hingga ada keputusan/data baru | DS / PIC | Open | Non-blocking baseline |
| **ISS-06** | `is_best_seller` & `is_available` kosong `183/183` (`menus_clean.csv`) | **LOW** | Tidak ada prediksi stok/best seller | Pertahankan *unknown* & gunakan fallback response di RAG | AE / PIC | Open | Non-blocking |
| **ISS-07** | Path `/content/Dataset Capstone.csv.xlsx` di `Kopilogi_AI_Engineer_Progress.ipynb` | **LOW** | Notebook lama butuh upload manual Colab | Tambahkan dukungan `data/source/menus_clean.csv` di Phase 1 | AE | Open | Non-blocking |

---

## 17. Data Usage Policy

1. Data `survey_dummy.csv` dan `Coffee Shop Sales.xlsx` dilarang digunakan untuk pelatihan model maupun fakta operasional chatbot Kopilogi.
2. Nilai kosong `is_best_seller` dan `is_available` tidak boleh diubah menjadi `False`.
3. Informasi berstatus `draft` tidak boleh diklaim sebagai informasi resmi terpublikasi.

---

## 18. Readiness Assessment

- **Phase 0.6 Summary:** `43` total checks (`36` PASS, `6` WARNING, `0` FAIL, `1` NOT TESTED).
- **Phase 0.7 Verification:** `14/14` SHA-256 cocok, `0` kredensial bocor, baseline ML & 4 CSV `data/processed/` utuh.

---

## 19. Recommendations for Next Phase

1. Mulai **Phase 1** dengan memvalidasi checklist model baseline (`AE_IMPLEMENTATION_PLAN.md` Bagian C) dan menambahkan dukungan pembacaan `data/source/menus_clean.csv` (`utf-8-sig`) pada alur Colab/lokal.
2. Lakukan konfirmasi terbuka kepada DS/PIC (`ISS-03`, `ISS-04`, `ISS-05`) secara paralel agar tidak menghambat eksperimen Phase 4 (Hybrid RAG).

---

## 20. Conclusion

Seluruh sasaran **Phase 0 (0.1–0.7)** telah tercapai dan tervalidasi secara kuantitatif. Repository `ai-engineer/` kini memiliki sumber data DS yang terverifikasi, dokumentasi lengkap, serta baseline ML yang tetap utuh dan siap memasuki **Phase 1**.
