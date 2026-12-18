# Phase 3 — Model Evaluation & Selection

Dokumen ini merangkum hasil evaluasi teknis dan pemilihan model pada **Phase 3** untuk proyek Capstone **Kopilogi (AI Engineer)**, berdasarkan eksekusi aktual [05_model_evaluation_selection.ipynb](../notebooks/03_machine_learning/05_model_evaluation_selection.ipynb) pada environment Python `3.11.9` (`scikit-learn==1.6.1`).

---

## 1. Tujuan Evaluasi
- Mereproduksi dan memverifikasi performa model klasifikasi kategori menu (`LinearSVC`, `MultinomialNB`, dan `DummyClassifier` sebagai *sanity check*) tanpa *data leakage*.
- Menganalisis kesalahan prediksi (*error analysis*) serta menguji ketahanan (*robustness*) antarmuka `MenuCategoryPredictor`.
- Mengevaluasi sistem rekomendasi `MenuRecommender` pada seluruh `20` kategori di `3` cabang dan menyiapkan template *manual relevance review*.
- Menetapkan keputusan pemilihan model berbasis bukti aktual tanpa menimpa artefak baseline historis.

## 2. Dataset yang Digunakan
- **Klasifikasi Kategori Menu:** `data/processed/menu_model_dataset_clean.csv` (`70` produk unik bersih dalam `8` kategori; `12` menu ambigu & `11` kategori `< 5` produk diisolasi untuk mencegah *data leakage* lintas cabang).
- **Sistem Rekomendasi Menu:** `data/source/menus_clean.csv` (`183` record operasional di `3` cabang: `BR001`, `BR002`, `BR003` dengan `20` kategori) agar tiap cabang memiliki katalog rekomendasi yang utuh.

## 3. Metodologi Evaluasi
- Split *stratified* `80/20` (`56` data latih / `14` data uji *held-out*, `random_state=42`).
- Validasi silang `StratifiedKFold(n_splits=3, shuffle=True, random_state=42)` dengan `scoring="f1_macro"`, di mana `TfidfVectorizer` (`ngram_range=(1, 2)`, `sublinear_tf=True`, `min_df=1`, `max_df=0.98`) berada di dalam `Pipeline` scikit-learn.
- **Catatan Metodologis:** Skor CV terbaik `GridSearchCV` adalah *selection score* pada `56` data latih (bukan *nested CV* independen), dan ukuran *held-out test* `n=14` membuat selisih `1` prediksi mengubah akurasi sebesar `~7.14%`.

## 4. Perbandingan Model (Reproduksi Aktual vs Baseline Historis)

| Model | CV Macro F1 (Mean ± Std) | Test Accuracy | Test Macro Precision | Test Macro Recall | Test Macro F1 | Test Weighted F1 | Best Parameters |
|---|---:|---:|---:|---:|---:|---:|---|
| **Linear SVM (`LinearSVC`)** | `0.9579 ± 0.0299` | `0.8571` | `0.8750` | `0.8750` | `0.8750` | `0.8571` | `{"clf__C": 0.1}` |
| **Multinomial Naive Bayes** | `0.9278 ± 0.0314` | `0.8571` | `0.8750` | `0.8750` | `0.8750` | `0.8571` | `{"clf__alpha": 0.1, "clf__fit_prior": false}` |
| **DummyClassifier (`most_frequent`)** | `0.0499 ± 0.0031` | `0.2857` | `0.0357` | `0.1250` | `0.0556` | `0.1270` | `{"strategy": "most_frequent"}` |

> **Kecocokan Baseline Historis:** Seluruh metrik `Linear SVM` dan `Multinomial Naive Bayes` pada reproduksi aktual Phase 3 cocok **100%** dengan `artifacts/reports/evaluation/model_comparison.csv`.

## 5. Analisis Cross-Validation & Per-Class Performance
- Skor per-fold `Linear SVM`: Fold 1 = `0.9333`, Fold 2 = `0.9405`, Fold 3 = `1.0000` (rata-rata `0.9579`).
- Skor per-fold `Multinomial Naive Bayes`: Fold 1 = `0.8833`, Fold 2 = `0.9500`, Fold 3 = `0.9500` (rata-rata `0.9278`).
- Detail `classification_report.csv`, `confusion_matrix.png`, dan `confusion_matrix_normalized.png` tersimpan di `artifacts/experiments/phase_3/classification/`.

## 6. Analisis Kesalahan & Robustness Testing
- Dari `14` data uji *held-out*, `Linear SVM` memprediksi `12` benar dan `2` keliru (`Risoles`: `Bites & Fries` → `Opieun`; `Sosis solo`: `Opieun` → `Bites & Fries`).
- Penyebab berbasis bukti pada data latih: kata `'camilan'` dominan pada `Opieun` sehingga menarik `Risoles` (yang tidak memiliki kata kunci `kentang`/`fries`/`burger`), sedangkan `'sosis'` muncul pada `Kopilogi Hotdog` (`Bites & Fries`) sehingga menarik `Sosis solo`.
- Pengujian `12` skenario *robustness* (`robustness_test.csv`): input kosong/whitespace/`None` ditangani aman dengan `input_status="empty_input"` dan `predicted_category_suggestion=None`; `manual_review_required` selalu `True`.

## 7. Evaluasi Sistem Rekomendasi (`MenuRecommender`)
- **Evaluasi Awal (Phase 3 / 3.7):** Mencakup `20` `menu_id` kueri (`BR001`: 11, `BR002`: 9, `BR003`: 0), `80` daftar, dan `320` posisi rekomendasi (`100` baris template `word@5`).
- **Status Validasi Manusia:** Template `artifacts/experiments/phase_3/recommendation/manual_relevance_review.csv` (`100` baris) masih kosong (**Pending Human Review**).

## 7A. Phase 3.8 — Recommendation Refinement & Three-Branch Evaluation
- **Koreksi Kualitas Data (Turunan):** Audit `menus_clean.csv` (`183` baris) menemukan seluruh `15` item kategori `Opieun` (`M103`–`M117` di `BR002`) tercatat sebagai `beverage` di `category_group`. Tanpa mengubah CSV sumber, `MenuRecommender` menambahkan pemetaan turunan `derive_product_type()` (`Opieun` → `snack`, `Bites & Fries` → `snack`, `Sweet Treats` → `dessert`, `Ngopay (Paket)` → `package`, minuman → `beverage`, makanan berat → `food`).
- **Penyaringan Sebelum Top-K (`refined=True`):** `beverage` hanya merekomendasikan `beverage`; `food`/`snack`/`dessert` tidak merekomendasikan `beverage`; `package` hanya merekomendasikan `package` (mengembalikan `1` item pada `M126`/`M127` tanpa memaksakan `top_k`).
- **Evaluasi Seluruh 3 Cabang (`183` `menu_id`):**
  - `Baseline Word (k=3)`: `549` rekomendasi, `cross_food_drink_rate = 0.0146`.
  - `Refined Word (k=3)`: `545` rekomendasi, `cross_food_drink_rate = 0.0000`, `duplicate_rate = 0.0`, `self_recommendation_rate = 0.0`, `branch_violation_rate = 0.0`, `zero_similarity_rate = 0.0`, `insufficient_candidate_rate = 0.0109` (`2/183` item paket).
- **AI-Assisted Relevance (`ai_review/`):** Pada subset `20` kueri Phase 3.7 (`18/20` kueri berlabel lengkap untuk `word@3`), `Refined Word (k=3)` memperoleh `Precision@3 = 0.9444`, `Strict Precision@3 = 0.4259`, `Mean Relevance = 1.3704`, `Pooled nDCG@3 = 0.9303`. Untuk cakupan penuh `183` menu (`8.49%`–`10.20%` cakupan label; `1,004` pasangan baru di `artifacts/experiments/phase_3_8/new_pairs_for_review.csv`), statusnya adalah **`NOT ENOUGH EVIDENCE`**.

## 8. Pemilihan Model & Keterbatasan
- **Klasifikasi Terpilih:** `LinearSVC` (`C=0.1`, `class_weight="balanced"`) dengan `TfidfVectorizer` karena unggul pada rata-rata CV Macro F1 (`0.9579` vs `0.9278`) dan stabilitas antar-fold.
- **Rekomendasi Terpilih:** `Refined Word TF-IDF (top_k=3)` pada `MenuRecommender` karena menghilangkan rekomendasi lintas makanan-minuman (`0.0000`) dan menjaga filter cabang.
- **Keterbatasan & Human-in-the-Loop:** Cakupan klasifikasi baru `8/20` kategori (*closed-set*), *held-out test* kecil (`n=14`), dan rekomendasi belum memiliki validasi manusia penuh (`1,004` pasangan baru & `manual_relevance_review.csv` masih pending). Seluruh saran kategori wajib melalui persetujuan Admin (`manual_review_required: true`).

## 9. Reproducibility & Google Colab Execution
- Jalankan [05_model_evaluation_selection.ipynb](../notebooks/03_machine_learning/05_model_evaluation_selection.ipynb) di lokal (`.venv`) atau Google Colab (`/content/drive/MyDrive/CAPSTONE_KOPILOGI/ai-engineer`) dengan **Run All**.
- Artefak Phase 3 tersimpan terpisah di `artifacts/experiments/phase_3/` dan siap menjadi dasar integrasi pada **Phase 4 (Generative AI & Hybrid RAG)**.
