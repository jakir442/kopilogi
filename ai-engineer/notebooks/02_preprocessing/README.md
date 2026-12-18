# 02 | Data Preprocessing

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/jakir442/kopilogi/blob/Next-Gen-AI-Engineer/ai-engineer/notebooks/02_preprocessing/02_data_preprocessing.ipynb)

## 1. Tujuan Notebook
Mereproduksi secara deterministik pipeline pembersihan, normalisasi key (`normalize_key`), deduplikasi lintas cabang, isolasi produk ambigu, penyaringan kategori langka (`MIN_CLASS_COUNT = 5`), serta validasi konsistensi training–inference (`clean_menu_text`) menggunakan modul `src/preprocessing/`.

## 2. Daftar Notebook
| Notebook | Tujuan | Output |
|---|---|---|
| [02_data_preprocessing.ipynb](02_data_preprocessing.ipynb) | Preprocessing menu lintas cabang, pencegahan *data leakage*, simulasi split `80/20`, dan validasi reproduksibilitas terhadap 4 CSV baseline | Ringkasan validasi, 4 grafik preprocessing, & ekspor aman ke direktori sementara |

## 3. Input yang Dibutuhkan
- `ai-engineer/data/source/menus_clean.csv` (`183` baris, `encoding="utf-8-sig"`)
- `ai-engineer/data/processed/*.csv` (4 CSV baseline sebagai pembanding reproduksibilitas)
- Modul reusable: `ai-engineer/src/preprocessing/{text_cleaner.py, menu_pipeline.py}`

## 4. Ringkasan Logika & Keterbatasan
- `183` record → `118` nama unik → `114` ternormalisasi → `12` menu ambigu (`30` baris, termasuk seluruh `8` baris `Ngopay (Ngopi bari mayan)`) → `102` produk konsisten (`19` kategori) → `11` kategori langka (`< 5` produk, total `32` produk) → **`70` produk bersih dalam `8` kategori**.
- Ekspor default diarahkan ke direktori sementara (`tempfile.gettempdir()/kopilogi_phase1_repro`) agar `Run All` tidak menimpa 4 CSV baseline.

## 5. Cara Menjalankan
- **VS Code / Jupyter Lokal:** Buka `02_data_preprocessing.ipynb`, pastikan `pandas`, `matplotlib`, `seaborn`, dan `scikit-learn` terpasang, lalu jalankan **Run All**.
- **Google Colab:** Klik badge *Open in Colab* (atau unggah file notebook), sediakan folder `kopilogi/ai-engineer` di `/content/` atau Google Drive, lalu jalankan **Runtime → Run all**.

## 6. Catatan Status
- **Static validation & Unit test Python (`src/preprocessing/`):** Lolos (`7/7` unit test lulus).
- **Google Colab execution:** Menunggu eksekusi manual oleh pengguna.
