# 03 | Machine Learning

## 1. Tujuan Notebook
Melatih, membandingkan, dan mengevaluasi model klasifikasi kategori menu (Main Quest awal) serta menguji eksperimen rekomendasi menu berbasis kemiripan konten (Side Quest).

## 2. Permasalahan yang Diselesaikan
- Membantu Admin/pengelola Kopilogi mendapatkan **saran kategori** secara cepat saat menambahkan atau mengedit menu berdasarkan nama dan deskripsi.
- Menyediakan baseline rekomendasi menu serupa berbasis teks produk.

## 3. Daftar Notebook yang Tersedia

| Notebook | Tujuan | Output |
|---|---|---|
| [Kopilogi_AI_Engineer_Progress.ipynb](Kopilogi_AI_Engineer_Progress.ipynb) | Notebook end-to-end: audit data, preprocessing, tuning & perbandingan `Linear SVM` vs `Multinomial Naive Bayes`, evaluasi held-out test, ekspor `.joblib`, dan eksperimen rekomendasi TF-IDF | Model `.joblib`, `model_metadata.json`, laporan perbandingan, confusion matrix, dan hasil prediksi contoh |

## 4. Fungsi Masing-masing Bagian (di `Kopilogi_AI_Engineer_Progress.ipynb`)
- **Sel `00–14`:** Persiapan environment, pembacaan workbook, audit data, survei pelanggan, dan preprocessing.
- **Sel `15–16`:** Tuning `GridSearchCV` + `StratifiedKFold` untuk `Multinomial Naive Bayes` dan `Linear SVM`.
- **Sel `17–18`:** Perbandingan metrik CV Macro F1 dan evaluasi pada held-out test set (14 produk) + confusion matrix.
- **Sel `19–20`:** Pelatihan ulang model terbaik (`Linear SVM`, `clf__C=0.1`) pada 70 produk bersih, ekspor `.joblib` + `model_metadata.json`, dan contoh inferensi.
- **Sel `21–22`:** Side quest rekomendasi menu (Word TF-IDF & Character TF-IDF + cosine similarity).
- **Sel `23–24`:** Pemeriksaan kelengkapan artefak dan pengemasan ZIP.

## 5. Urutan Pengerjaan
Jalankan seluruh sel secara berurutan dari sel `00` hingga `24`.

## 6. Input yang Dibutuhkan
- Workbook Excel `Dataset Capstone.csv.xlsx` dari tim Data Science (diunggah di Google Colab pada sel `06`).

## 7. Output yang Dihasilkan
- **Model Klasifikasi:** `menu_category_classifier.joblib`, `model_metadata.json`
- **Artefak Rekomendasi:** `recommendation_word_vectorizer.joblib`, `recommendation_word_matrix.joblib`, `recommendation_catalog.csv`
- **Laporan Evaluasi:** `model_comparison.csv`, `best_model_classification_report.csv`, `heldout_test_predictions.csv`, `sample_new_menu_predictions.csv`, `recommendations_word_tfidf.csv`, `recommendations_char_tfidf.csv`, `artifact_checklist.csv`
- **Visualisasi:** `best_model_confusion_matrix.png`

## 8. Lokasi Penyimpanan Output
- Model: [../../artifacts/models/classification/](../../artifacts/models/classification/) dan [../../artifacts/models/recommendation/](../../artifacts/models/recommendation/)
- Laporan evaluasi: [../../artifacts/reports/evaluation/](../../artifacts/reports/evaluation/)
- Visualisasi: [../../artifacts/visualizations/evaluation/](../../artifacts/visualizations/evaluation/)

## 9. Library / Dependency yang Dibutuhkan
`pandas`, `numpy`, `openpyxl`, `scikit-learn==1.6.1`, `matplotlib`, `seaborn`, `joblib`

## 10. Cara Menjalankan di Google Colab
1. Buka [Google Colab](https://colab.research.google.com/) dan unggah `Kopilogi_AI_Engineer_Progress.ipynb`.
2. Jalankan sel `00–04` untuk instalasi dependency dan import library.
3. Jalankan sel `06` dan unggah file `Dataset Capstone.csv.xlsx`.
4. Jalankan sel `07–24` secara berurutan hingga selesai, lalu unduh file ZIP hasil ekspor.

## 11. Catatan Keterbatasan & TODO
- Jumlah data latih masih terbatas (70 produk, 8 kategori, 14 data uji); akurasi held-out test (`0.8571`) belum cukup untuk otomatisasi penuh tanpa review Admin.
- Rekomendasi menu belum divalidasi dengan data transaksi/rating pelanggan.
- **TODO:** Retraining setelah data ambigu dikonfirmasi, serta integrasi ke layanan FastAPI (`api/`).
