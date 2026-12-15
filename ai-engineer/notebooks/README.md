# Notebooks Guide

Folder ini berisi dokumentasi dan notebook eksperimen AI Engineering untuk proyek **Kopilogi**.

## Daftar Kelompok Notebook

| Tahap | Folder | Status | Notebook Tersedia |
|---|---|---|---|
| 1. Data Understanding | [01_data_understanding/](01_data_understanding/README.md) | Terintegrasi di notebook utama | Belum dipisah menjadi file terpisah (berada di sel `05–10` pada `03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb`) |
| 2. Preprocessing | [02_preprocessing/](02_preprocessing/README.md) | Terintegrasi di notebook utama | Belum dipisah menjadi file terpisah (berada di sel `11–14` pada `03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb`) |
| 3. Machine Learning | [03_machine_learning/](03_machine_learning/README.md) | Tersedia & terekspor | [Kopilogi_AI_Engineer_Progress.ipynb](03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) |
| 4. Generative AI | [04_generative_ai/](04_generative_ai/README.md) | **TODO** | Belum tersedia (belum diimplementasikan) |

## Urutan Pengerjaan

1. Jalankan [Kopilogi_AI_Engineer_Progress.ipynb](03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) secara berurutan dari sel paling atas (`00`) hingga sel ekspor (`24`) di Google Colab.
2. Jangan melewati sel secara acak karena tahap training dan rekomendasi bergantung pada dataframe hasil audit dan preprocessing di sel sebelumnya.
3. Simpan hasil ekspor ke direktori `data/processed/` dan `artifacts/`.
