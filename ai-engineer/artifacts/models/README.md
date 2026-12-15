# Model Artifacts

Folder ini menyimpan model terlatih dan metadata hasil ekspor dari [Kopilogi_AI_Engineer_Progress.ipynb](../../notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb).

## Struktur

### `classification/`

| File | Deskripsi |
|---|---|
| `menu_category_classifier.joblib` | Pipeline `TfidfVectorizer` + `LinearSVC` (`clf__C=0.1`) yang dilatih pada 70 produk bersih (8 kategori). |
| `model_metadata.json` | Metadata pelatihan: model terpilih, parameter terbaik, daftar 8 kelas yang didukung, 11 kategori langka yang dikecualikan, dan versi `scikit-learn` (`1.6.1`). |

### `recommendation/`

| File | Deskripsi |
|---|---|
| `recommendation_word_vectorizer.joblib` | Vectorizer Word TF-IDF untuk fitur eksperimental rekomendasi menu berbasis kemiripan konten. |
| `recommendation_word_matrix.joblib` | Matriks fitur TF-IDF dari katalog menu. |
| `recommendation_catalog.csv` | Katalog produk acuan yang dipetakan dengan indeks matriks rekomendasi. |

## Catatan Penting

- Model klasifikasi hanya berfungsi sebagai **saran kategori** (`manual_review_required: true`) dan wajib dikonfirmasi oleh pengelola/admin Kopilogi.
- Gunakan `scikit-learn==1.6.1` saat memuat file `.joblib` untuk menghindari ketidaksesuaian versi serialisasi.
