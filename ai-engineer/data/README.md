# Data Directory

Folder ini menyimpan data mentah (referensi lokasi) dan hasil preprocessing dataset Kopilogi.

## Struktur Folder

- `raw/`: Tempat menyimpan workbook Excel asli dari tim Data Science (`Dataset Capstone.csv.xlsx`).
  - **Status saat ini:** File mentah belum di-commit ke Git (diunggah manual saat menjalankan notebook di Google Colab dan diabaikan oleh `.gitignore` agar data mentah/berukuran besar tidak membebani repository).
  - **Cara memperoleh:** Ambil workbook terbaru dari branch `Data-Science-Specialist` atau koordinasikan dengan tim Data Science Kopilogi.
- `processed/`: Dataset hasil pembersihan, deduplikasi lintas cabang, dan daftar review dari notebook [Kopilogi_AI_Engineer_Progress.ipynb](../notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb).

## Daftar File di `processed/`

| File | Deskripsi | Jumlah Baris | Sumber |
|---|---|---|---|
| `menu_model_dataset_clean.csv` | Dataset bersih yang digunakan untuk melatih model klasifikasi (8 kategori, min. 5 produk unik/kategori). | 70 produk | `Kopilogi_AI_Engineer_Progress.ipynb` |
| `menu_products_consistent.csv` | Daftar produk unik yang kategorinya konsisten lintas cabang. | 102 produk | `Kopilogi_AI_Engineer_Progress.ipynb` |
| `ambiguous_menu_names_for_review.csv` | Nama menu dengan lebih dari satu kategori di data sumber; menunggu konfirmasi tim Data Science / Kopilogi. | 12 produk | `Kopilogi_AI_Engineer_Progress.ipynb` |
| `rare_categories_excluded.csv` | Kategori dengan kurang dari 5 produk unik yang sementara dikeluarkan dari pelatihan model. | 11 kategori | `Kopilogi_AI_Engineer_Progress.ipynb` |

## Catatan

- Jangan mengubah dataset asli secara langsung.
- Jangan menyimpan file model (`.joblib`) atau grafik (`.png`) di dalam folder `data/`.
