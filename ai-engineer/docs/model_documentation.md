# Dokumentasi Model AI Kopilogi

Dokumen ini merangkum spesifikasi model yang telah dilatih pada [Kopilogi_AI_Engineer_Progress.ipynb](../notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) berdasarkan [model_metadata.json](../artifacts/models/classification/model_metadata.json) dan [model_comparison.csv](../artifacts/reports/evaluation/model_comparison.csv).

## 1. Model Klasifikasi Kategori Menu

- **Tujuan:** Memberikan saran kategori menu ketika Admin menambahkan atau memperbarui item menu berdasarkan nama dan deskripsi.
- **Model Terpilih:** `Linear SVM` (`LinearSVC` dalam `Pipeline` bersama `TfidfVectorizer`)
- **Kriteria Pemilihan:** Rata-rata Macro F1 pada Cross-Validation (`StratifiedKFold`, `n_splits=3`, `random_state=42`)
- **Parameter Terbaik:** `{"clf__C": 0.1}`
- **Versi Scikit-Learn:** `1.6.1`
- **Lokasi Artefak:** `artifacts/models/classification/menu_category_classifier.joblib`

### Data Pelatihan

- **Total baris mentah (sheet `menu`):** 183 baris di 3 cabang (`BR001`: 56, `BR002`: 71, `BR003`: 56).
- **Produk unik konsisten lintas cabang:** 102 produk.
- **Produk ambigu yang dikecualikan:** 12 nama menu (disimpan di [ambiguous_menu_names_for_review.csv](../data/processed/ambiguous_menu_names_for_review.csv)).
- **Kategori langka yang dikecualikan (`< 5` produk unik):** 11 kategori (disimpan di [rare_categories_excluded.csv](../data/processed/rare_categories_excluded.csv)).
- **Data pelatihan final:** 70 produk unik dalam 8 kategori (`Bites & Fries`, `Es Kopilogi`, `Freefrapp`, `Indomie Series`, `Mocktail Shaken`, `Nasi`, `Opieun`, `Pasta`).
- **Pembagian data evaluasi:** 80% train / 20% held-out test (`test_size=0.2`, stratified, 14 data uji).

### Perbandingan & Evaluasi Model

| Model | CV Macro F1 (Mean) | Test Accuracy | Test Macro Precision | Test Macro Recall | Test Macro F1 | Test Weighted F1 |
|---|---|---|---|---|---|---|
| **Linear SVM** | `0.9579` | `0.8571` | `0.8750` | `0.8750` | `0.8750` | `0.8571` |
| **Multinomial Naive Bayes** | `0.9278` | `0.8571` | `0.8750` | `0.8750` | `0.8750` | `0.8571` |

Detail laporan per kelas tersedia di [best_model_classification_report.csv](../artifacts/reports/evaluation/best_model_classification_report.csv) dan visualisasi di [best_model_confusion_matrix.png](../artifacts/visualizations/evaluation/best_model_confusion_matrix.png).

## 2. Eksperimen Rekomendasi Menu (Side Quest)

- **Metode:** Content-based similarity menggunakan `TfidfVectorizer` (Word TF-IDF & Character TF-IDF) + `cosine_similarity` pada nama, kategori, dan deskripsi produk.
- **Artefak Tersimpan:** `artifacts/models/recommendation/` (`recommendation_word_vectorizer.joblib`, `recommendation_word_matrix.joblib`, `recommendation_catalog.csv`).
- **Status:** Eksperimental; belum divalidasi dengan riwayat transaksi atau penilaian pelanggan.

## 3. Keterbatasan Penting

1. Ukuran dataset pelatihan masih kecil (70 produk, 14 data uji), sehingga hasil evaluasi awal **belum** menandakan kesiapan produksi penuh.
2. Model hanya dapat menyarankan 8 kategori yang ada pada data pelatihan.
3. Kolom `is_best_seller` dan `is_available` bernilai kosong 100% pada dataset awal, sehingga belum ada model untuk prediksi best seller atau ketersediaan stok.
