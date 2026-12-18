# Dataset Card — Kopilogi AI Engineering

## Ringkasan Dataset Operasional (`data/source/` — Commit DS `d8280cd`)

| Dataset | Baris | Kolom | Status Verifikasi | Penggunaan di AE |
|---|---:|---:|---|---|
| `menus_clean.csv` | 183 | 16 | `source_checked` | Sumber preprocessing klasifikasi, katalog rekomendasi (`183`), & dokumen menu KB (`183`) |
| `branches_clean.csv` | 3 | 16 | `verified_pic` | Referensi cabang (`BR001`, `BR002`, `BR003`) untuk filter & KB cabang (`3`) |
| `general_information_clean.csv` | 9 | 9 | `verified_pic` | Sumber profil, sejarah, & metode pembayaran untuk KB (`9`) |
| `faq_dataset.json` | 26 | 12 fields | `verified_pic` (`draft`) | Canonical source FAQ bisnis (`26`) untuk KB |
| `website_kopilogi.json` | 24 items | — | `code_reviewed` (`draft`) | Canonical source fitur (`6`), panduan (`6`), & FAQ website (`12`) untuk KB |

## Dataset Terproses ML (`data/processed/`)
- `menu_products_consistent.csv` (`102` produk unik dalam `19` kategori).
- `ambiguous_menu_names_for_review.csv` (`12` produk ambigu, `30` baris sumber) — menunggu konfirmasi DS/PIC.
- `rare_categories_excluded.csv` (`11` kategori `< 5` produk unik, `32` produk) — menunggu tambahan data atau kebijakan penggabungan.
- `menu_model_dataset_clean.csv` (`70` produk bersih dalam `8` kategori) — dataset baseline `LinearSVC`.

## Pertimbangan Etika, Privasi, & Batasan
- **Data Dilarang:** `survey_dummy.csv` (`98` simulasi) dan `Coffee Shop Sales.xlsx` (dataset publik Kaggle) **tidak** digunakan dalam pipeline AE maupun fakta chatbot.
- **Expected Missing Values:** `is_best_seller` dan `is_available` kosong `100%` (`183/183`) dan diperlakukan sebagai `unknown`, bukan `False`.
- **Anomali `Opieun`:** `M103`–`M117` (`15` item) bertanda `beverage` pada kolom mentah `category_group`; dikoreksi di memori via `derive_product_type()` tanpa mengubah file sumber.
- **Katalog Identik `BR001` & `BR003`:** Kedua cabang memiliki `56` menu identik; dicegah dari *data leakage* melalui deduplikasi lintas cabang.
