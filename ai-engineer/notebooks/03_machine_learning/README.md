# 03 | Machine Learning

[![Open In Colab (Classification)](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/jakir442/kopilogi/blob/Next-Gen-AI-Engineer/ai-engineer/notebooks/03_machine_learning/03_menu_classification.ipynb)
[![Open In Colab (Recommendation)](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/jakir442/kopilogi/blob/Next-Gen-AI-Engineer/ai-engineer/notebooks/03_machine_learning/04_menu_recommendation.ipynb)

[![Open In Colab (Evaluation)](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/jakir442/kopilogi/blob/Next-Gen-AI-Engineer/ai-engineer/notebooks/03_machine_learning/05_model_evaluation_selection.ipynb)

## 1. Tujuan Notebook
Memvalidasi secara teknis dan *reproducible* model klasifikasi kategori menu (Main Quest: `LinearSVC` vs `MultinomialNB` + `DummyClassifier`) serta menyempurnakan sistem rekomendasi menu berbasis konten (*branch-aware*) menggunakan modul produksi `src/inference/`.

## 2. Daftar Notebook yang Tersedia

| Notebook | Status | Tujuan | Output |
|---|---|---|---|
| [03_menu_classification.ipynb](03_menu_classification.ipynb) | **Phase 2 (Awaiting Colab)** | Reproduksi `LinearSVC` vs `MultinomialNB`, *leakage check*, validasi `.joblib`, & simulasi `MenuCategoryPredictor` | Laporan validasi di notebook & grafik distribusi/confusion matrix |
| [04_menu_recommendation.ipynb](04_menu_recommendation.ipynb) | **Phase 2 & 3.8 (Executed)** | Content-based recommendation (*branch-aware* & *product-type refined*) + validasi `MenuRecommender` | Top-K rekomendasi per cabang & perbandingan Baseline vs Refined |
| [05_model_evaluation_selection.ipynb](05_model_evaluation_selection.ipynb) | **Phase 3 & 3.8 (Executed)** | Evaluasi formal, *error analysis*, *robustness*, evaluasi 3 cabang (`183` menu), & pemilihan model | Artefak di `artifacts/experiments/phase_3/` & `phase_3_8/` |
| [Kopilogi_AI_Engineer_Progress.ipynb](Kopilogi_AI_Engineer_Progress.ipynb) | **Baseline Historis** | Notebook end-to-end awal yang menghasilkan artefak `.joblib` & laporan evaluasi historis | Tersimpan di `artifacts/` (tetap dipertahankan) |

## 3. Input yang Dibutuhkan
- Klasifikasi: `ai-engineer/data/processed/menu_model_dataset_clean.csv` (`70` produk, `8` kategori) & `artifacts/models/classification/menu_category_classifier.joblib`.
- Rekomendasi: `ai-engineer/data/source/menus_clean.csv` (`183` record operasional lintas 3 cabang).

## 4. Cara Menjalankan di Google Colab
1. Pastikan folder `ai-engineer/` tersedia di `/content/ai-engineer` (atau Google Drive `/content/drive/MyDrive/kopilogi/ai-engineer`) agar notebook dapat memuat `src/inference/` dan dataset.
2. Jalankan `03_menu_classification.ipynb` atau `04_menu_recommendation.ipynb` dengan **Runtime → Run all**.

## 5. Batasan & Pekerjaan Lanjutan (Phase 3)
- Evaluasi held-out test baru menggunakan `14` produk (`8` kategori); `12` menu ambigu dan `11` kategori `< 5` produk masih menunggu konfirmasi DS/PIC.
- Analisis error mendalam dan keputusan final deployment dilanjutkan pada **Phase 3 (Model Evaluation & Selection)**.
