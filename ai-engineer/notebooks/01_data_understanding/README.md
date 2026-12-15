# 01 | Data Understanding

## 1. Tujuan Notebook
Memahami struktur, kelengkapan, distribusi kategori, jumlah menu per cabang, dan hasil survei pelanggan dari workbook Excel yang disiapkan tim Data Science.

## 2. Permasalahan yang Diselesaikan
- Mengidentifikasi sheet yang tersedia dan baris/kolom yang kosong.
- Mendeteksi ketidakkonsistenan kategori antar cabang serta distribusi kategori awal.
- Merangkum kebutuhan informasi pelanggan dari data survei.

## 3. Daftar Notebook yang Tersedia
Saat ini tahap *Data Understanding* masih terintegrasi di dalam notebook utama:

| Notebook | Tujuan | Output |
|---|---|---|
| [Kopilogi_AI_Engineer_Progress.ipynb](../03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) (Sel `05–10`) | Audit 5 sheet workbook, laporan missing value, distribusi kategori mentah, dan ringkasan survei | Laporan CSV EDA & grafik distribusi kategori |

*(Belum dipisah menjadi notebook `.ipynb` tersendiri untuk menghindari duplikasi kode.)*

## 4. Fungsi Masing-masing Bagian
- **Sel `05–06`:** Membaca workbook Excel (`Dataset Capstone.csv.xlsx`).
- **Sel `07–08`:** Audit profil sheet (`branches`, `menu`, `general_information`, `customer_survey`, `usability_results`), missing values, dan distribusi kategori mentah.
- **Sel `09–10`:** Analisis deskriptif `customer_survey` (100 baris).

## 5. Urutan Pengerjaan
Jalankan sel `00–10` secara berurutan di [Kopilogi_AI_Engineer_Progress.ipynb](../03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb).

## 6. Input yang Dibutuhkan
- Workbook Excel dari tim Data Science (`Dataset Capstone.csv.xlsx`).

## 7. Output yang Dihasilkan
- `sheet_profile.csv`, `menu_missing_value_report.csv`, `menu_category_distribution_raw.csv`, `menu_category_distribution_clean.csv`, `menu_count_by_branch.csv`, 5 file `survey_*_distribution.csv`, dan `raw_category_distribution.png`.

## 8. Lokasi Penyimpanan Output
- Laporan CSV: [../../artifacts/reports/eda/](../../artifacts/reports/eda/)
- Grafik EDA: [../../artifacts/visualizations/eda/](../../artifacts/visualizations/eda/)

## 9. Library / Dependency yang Dibutuhkan
`pandas`, `openpyxl`, `matplotlib`, `seaborn`

## 10. Cara Menjalankan di Google Colab
1. Buka Google Colab dan unggah [Kopilogi_AI_Engineer_Progress.ipynb](../03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb).
2. Jalankan sel `00–04` untuk instalasi library dan import.
3. Pada sel `06`, unggah `Dataset Capstone.csv.xlsx` saat diminta, lalu lanjutkan hingga sel `10`.

## 11. Catatan Keterbatasan & TODO
- Kolom `is_best_seller` dan `is_available` pada sheet `menu` kosong 100% (183/183 baris).
- Sheet `usability_results` masih kosong (0 baris).
- **TODO:** Memisahkan tahap EDA ke notebook mandiri apabila jumlah eksperimen bertambah.
