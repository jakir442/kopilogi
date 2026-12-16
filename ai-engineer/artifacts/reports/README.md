# Reports & Outputs

Folder ini menyimpan laporan CSV hasil audit data, analisis survei, dan evaluasi model dari [Kopilogi_AI_Engineer_Progress.ipynb](../../notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb).

## Struktur

### `eda/` (Audit Data & Survei Pelanggan)

| File | Deskripsi |
|---|---|
| `sheet_profile.csv` | Profil ringkas 5 sheet workbook (`branches`, `menu`, `general_information`, `customer_survey`, `usability_results`). |
| `menu_missing_value_report.csv` | Laporan nilai kosong pada sheet `menu` (`is_best_seller` dan `is_available` 100% kosong dari 183 baris). |
| `menu_count_by_branch.csv` | Jumlah baris menu per cabang (`BR001`: 56, `BR002`: 71, `BR003`: 56). |
| `menu_category_distribution_raw.csv` | Distribusi kategori pada 183 baris data mentah. |
| `menu_category_distribution_clean.csv` | Distribusi kategori berdasarkan jumlah produk unik yang konsisten. |
| `survey_respondent_type_distribution.csv` | Distribusi tipe responden survei pelanggan. |
| `survey_main_information_distribution.csv` | Distribusi informasi utama yang dicari pelanggan. |
| `survey_information_needed_distribution.csv` | Distribusi kebutuhan informasi tambahan pelanggan. |
| `survey_information_difficulty_distribution.csv` | Distribusi tingkat kesulitan pelanggan menemukan informasi. |
| `survey_preferred_platform_distribution.csv` | Distribusi platform yang diminati pelanggan. |

### `evaluation/` (Evaluasi Model & Rekomendasi)

| File | Deskripsi |
|---|---|
| `model_comparison.csv` | Perbandingan `Linear SVM` vs `Multinomial Naive Bayes` (CV Macro F1 & metrik held-out test). |
| `best_model_classification_report.csv` | Classification report per kategori untuk model terpilih (`Linear SVM`). |
| `heldout_test_predictions.csv` | Hasil prediksi vs label aktual pada 14 data uji held-out. |
| `sample_new_menu_predictions.csv` | Contoh output inferensi untuk 3 contoh menu baru. |
| `recommendations_word_tfidf.csv` | Contoh hasil rekomendasi berbasis Word TF-IDF. |
| `recommendations_char_tfidf.csv` | Contoh hasil rekomendasi berbasis Character TF-IDF. |
| `artifact_checklist.csv` | Daftar pemeriksaan seluruh artefak yang diekspor notebook. |
