# Data Directory

Folder ini menyimpan seluruh aset data AI Engineering untuk proyek Kopilogi, mulai dari referensi data mentah, data sumber terverifikasi dari tim Data Science, hasil preprocessing ML, hingga Knowledge Base untuk Hybrid RAG.

## Struktur Folder

```text
data/
├── raw/                          # Lokasi workbook mentah (tidak di-commit ke Git)
├── source/                       # Dataset bersih resmi dari branch Data Science (d8280cd)
├── processed/                    # Dataset hasil preprocessing ML & daftar review ambigu AE
└── knowledge_base/               # Knowledge Base terstruktur dari DS untuk Hybrid RAG
    ├── json/                     # KB JSON per cabang, umum, dan website
    ├── faq/                      # FAQ bisnis terstruktur (CSV & JSON)
    └── website/                  # Fitur, panduan, dan FAQ khusus website
```

### Perbedaan Fungsi Tiap Folder
- **`raw/`**: Tempat menaruh workbook Excel mentah (`Dataset Capstone.csv.xlsx`) apabila menjalankan ulang eksperimen awal secara manual di Colab. File mentah diabaikan oleh `.gitignore`.
- **`source/`**: Salinan resmi dataset bersih hasil *Data Wrangling* tim DS (`encoding="utf-8-sig"`). **Jangan diubah secara manual.** Terbukti pada audit Phase 0.4.3D bahwa `source/menus_clean.csv` menghasilkan input klasifikasi yang konsisten 100% dengan baseline AE.
- **`processed/`**: Keluaran preprocessing & deduplikasi lintas cabang dari [Kopilogi_AI_Engineer_Progress.ipynb](../notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) untuk pelatihan model ML.
- **`knowledge_base/`**: Sumber pengetahuan terstruktur untuk *structured lookup* dan *semantic retrieval* pada sistem Hybrid RAG (Phase 4).

---

## Provenance Sinkronisasi Selektif

- **Source Branch:** `Data-Science-Specialist`
- **Source Commit:** `d8280cd65d45e4c287e096c21caca93081802f02`
- **Strategi:** Penyalinan selektif *binary-safe* (`git show d8280cd:<path>`) hanya untuk data aktual Kopilogi dan KB. Dataset simulasi (`survey_dummy.csv`) dan dataset publik eksternal (`Coffee Shop Sales.xlsx`) **sengaja tidak disinkronkan**.
- **Encoding:** Seluruh CSV memakai `utf-8-sig` (mengandung UTF-8 BOM).

---

## Inventaris Dataset

### 1. Data Sumber DS (`source/` — 3 file)

| File | Fungsi | Asal (`d8280cd`) | Record | Penggunaan (ML/RAG) | Status Verifikasi | Batasan |
|---|---|---|---:|---|---|---|
| `menus_clean.csv` | Katalog menu Kopilogi lintas 3 cabang | `data-science/data/processed/menus_clean.csv` | 183 | ML (sumber preprocessing) & RAG (structured lookup) | `source_checked` | `is_best_seller` & `is_available` 100% kosong (`unknown`); `BR001` & `BR003` identik |
| `branches_clean.csv` | Profil, jam operasional, kontak, & URL 3 cabang | `data-science/data/processed/branches_clean.csv` | 3 | RAG (structured lookup per `branch_id`) | `verified_pic` | Tidak digunakan untuk fitur ML klasifikasi |
| `general_information_clean.csv` | Sejarah, profil usaha, & informasi umum | `data-science/data/processed/general_information_clean.csv` | 9 | RAG (semantic/hybrid retrieval) | `verified_pic` | Berlaku umum, tidak menggantikan info spesifik cabang |

### 2. Knowledge Base (`knowledge_base/` — 11 file)

| Subfolder & File | Fungsi | Asal (`d8280cd`) | Struktur / Jumlah | Penggunaan | Status Verifikasi & Publikasi |
|---|---|---|---|---|---|
| `json/kopilogi_cikuray.json` | KB lengkap cabang `BR001` | `data-science/knowledge_base/json/kopilogi_cikuray.json` | 56 menu, 6 FAQ | Referensi / validasi cabang `BR001` | `publication_status: draft` |
| `json/kopilogi_tasik.json` | KB lengkap cabang `BR003` | `data-science/knowledge_base/json/kopilogi_tasik.json` | 56 menu, 6 FAQ | Referensi / validasi cabang `BR003` | `publication_status: draft` |
| `json/waroeng_kopilogi.json` | KB lengkap cabang `BR002` | `data-science/knowledge_base/json/waroeng_kopilogi.json` | 71 menu, 6 FAQ | Referensi / validasi cabang `BR002` | `publication_status: draft` |
| `json/umum.json` | KB informasi umum | `data-science/knowledge_base/json/umum.json` | 9 knowledge, 8 FAQ | Referensi (`branch_id` FAQ pakai `NaN`) | `publication_status: draft` |
| `json/website_kopilogi.json` | KB gabungan website publik | `data-science/knowledge_base/json/website_kopilogi.json` | 6 fitur, 6 panduan, 12 FAQ | **Canonical** RAG website | `code_reviewed` / `draft` |
| `faq/faq_dataset.csv` | FAQ bisnis format tabular | `data-science/knowledge_base/faq/faq_dataset.csv` | 26 record | Referensi tabular FAQ | `verified_pic` / `draft` |
| `faq/faq_dataset.json` | FAQ bisnis format JSON | `data-science/knowledge_base/faq/faq_dataset.json` | 26 record | **Canonical** RAG FAQ bisnis (`null` aman) | `verified_pic` / `draft` |
| `website/website_faq.csv` | FAQ website format tabular | `data-science/knowledge_base/website/website_faq.csv` | 12 record | Referensi (identik dengan `website_kopilogi.json`) | `code_reviewed` / `draft` |
| `website/website_faq.json` | FAQ website format JSON | `data-science/knowledge_base/website/website_faq.json` | 12 record | Referensi (identik dengan `website_kopilogi.json`) | `code_reviewed` / `draft` |
| `website/website_features.csv` | Inventaris fitur publik website | `data-science/knowledge_base/website/website_features.csv` | 6 fitur (`public`) | Referensi metadata fitur | `code_reviewed` |
| `website/website_guides.json` | Panduan penggunaan website | `data-science/knowledge_base/website/website_guides.json` | 6 panduan | Referensi (identik dengan `website_kopilogi.json`) | `code_reviewed` |

### 3. Data Preprocessing AE (`processed/` — 4 file)

| File | Fungsi | Asal | Jumlah Baris | Penggunaan |
|---|---|---|---|---|
| `menu_model_dataset_clean.csv` | Dataset latih/uji bersih (min. 5 produk/kategori) | `Kopilogi_AI_Engineer_Progress.ipynb` | 70 produk (8 kategori) | Baseline ML klasifikasi |
| `menu_products_consistent.csv` | Produk unik dengan kategori konsisten lintas cabang | `Kopilogi_AI_Engineer_Progress.ipynb` | 102 produk (19 kategori) | Referensi produk konsisten |
| `ambiguous_menu_names_for_review.csv` | Nama menu dengan >1 kategori di sumber data | `Kopilogi_AI_Engineer_Progress.ipynb` | 12 produk (30 baris sumber) | Menunggu konfirmasi DS/PIC |
| `rare_categories_excluded.csv` | Kategori dengan `< 5` produk unik | `Kopilogi_AI_Engineer_Progress.ipynb` | 11 kategori (32 produk) | Dikecualikan sementara dari ML |

---

## Aturan Penggunaan & Pembaruan

- **Nilai Kosong:** Kolom `is_best_seller` dan `is_available` yang kosong wajib dipertahankan sebagai *unknown* (`null`), tidak boleh dikonversi otomatis menjadi `False`.
- **Status `draft` & `verification_status`:** Informasi berstatus `draft` atau `source_checked` belum disetujui untuk klaim produksi final; metadata ini wajib dipertahankan pada pipeline RAG.
- **Pencegahan Duplikasi RAG:** Indeks RAG hanya boleh membaca *canonical source* (lihat [DATA_SYNC_REPORT.md](../docs/DATA_SYNC_REPORT.md)) agar 26 FAQ dan 12 FAQ website tidak terindeks ganda.
- **Catatan Historis:** Eksperimen awal pada `Kopilogi_AI_Engineer_Progress.ipynb` membaca workbook Excel melalui upload manual di Google Colab. Pada Phase 1, alur notebook akan disesuaikan agar mendukung pembacaan langsung `data/source/menus_clean.csv`.
