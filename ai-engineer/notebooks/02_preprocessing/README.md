# 02 | Preprocessing

## 1. Tujuan Notebook
Membersihkan data menu, menormalisasi penulisan nama produk lintas cabang, memisahkan produk berlabel ambigu, serta menyiapkan fitur teks (`menu_name` + `description`) untuk pelatihan model.

## 2. Permasalahan yang Diselesaikan
- Mengatasi duplikasi menu yang sama di 3 cabang (`BR001`, `BR002`, `BR003`).
- Menghindari kebocoran/ambiguitas label pada nama menu yang memiliki lebih dari satu kategori di sumber data.
- Mengeluarkan sementara kategori dengan jumlah produk sangat sedikit (`< 5` produk unik) agar evaluasi stratified dapat berjalan.

## 3. Daftar Notebook yang Tersedia
Saat ini tahap *Preprocessing* masih terintegrasi di dalam notebook utama:

| Notebook | Tujuan | Output |
|---|---|---|
| [Kopilogi_AI_Engineer_Progress.ipynb](../03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) (Sel `11–14`) | Normalisasi nama, deduplikasi lintas cabang, pemisahan data ambigu & kategori langka, pembersihan teks, dan split train/test | Dataset bersih (`menu_model_dataset_clean.csv`) & daftar review ambigu |

## 4. Fungsi Masing-masing Bagian
- **Sel `11–12`:** Fungsi `normalize_key()`, deduplikasi produk lintas cabang (`183` baris -> `102` produk konsisten), identifikasi `12` produk ambigu dan `11` kategori langka.
- **Sel `13–14`:** Fungsi `clean_menu_text()`, pembentukan fitur `model_text`, dan `train_test_split` stratified (`80/20`, `random_state=42`).

## 5. Urutan Pengerjaan
Jalankan sel `00–14` secara berurutan (bergantung pada dataframe `menu_raw` dari tahap Data Understanding).

## 6. Input yang Dibutuhkan
- Dataframe `menu_raw` dari workbook `Dataset Capstone.csv.xlsx`.

## 7. Output yang Dihasilkan
- `menu_model_dataset_clean.csv` (70 produk bersih, 8 kategori)
- `menu_products_consistent.csv` (102 produk konsisten)
- `ambiguous_menu_names_for_review.csv` (12 produk ambigu untuk konfirmasi)
- `rare_categories_excluded.csv` (11 kategori `< 5` produk)

## 8. Lokasi Penyimpanan Output
- [../../data/processed/](../../data/processed/)
- Fungsi pembersihan teks yang diekstrak untuk inferensi: [../../src/preprocessing/text_cleaner.py](../../src/preprocessing/text_cleaner.py)

## 9. Library / Dependency yang Dibutuhkan
`pandas`, `numpy`, `scikit-learn==1.6.1`, `re` (standard library)

## 10. Cara Menjalankan di Google Colab
1. Pastikan sel `00–10` pada [Kopilogi_AI_Engineer_Progress.ipynb](../03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) telah dijalankan.
2. Lanjutkan menjalankan sel `11–14` secara berurutan.

## 11. Catatan Keterbatasan & TODO
- **TODO:** Konfirmasi 12 produk ambigu dan 11 kategori langka bersama tim Data Science dan pihak Kopilogi sebelum finalisasi dataset pelatihan.
