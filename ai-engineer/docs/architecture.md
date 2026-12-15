# Arsitektur Sistem AI Kopilogi

Dokumen ini menjelaskan arsitektur aktual serta rencana integrasi layanan AI Kopilogi untuk membantu pengelolaan katalog menu UMKM Kopilogi (multi-cabang).

## 1. Alur Data & Pelatihan (Saat Ini)

```text
Workbook Excel (Tim Data Science: Dataset Capstone.csv.xlsx)
        │
        ▼  [notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb]
┌──────────────────────────────────────────────────────────┐
│ 1. Audit Kualitas Data & Survei Pelanggan                │
│ 2. Normalisasi, Deduplikasi Lintas Cabang & Filter Kelas │
│ 3. Training & Evaluasi (Linear SVM vs Multinomial NB)    │
│ 4. Eksperimen Rekomendasi Konten (TF-IDF)                │
└──────────────────────────────────────────────────────────┘
        │
        ├──► data/processed/            (Dataset bersih & daftar review ambigu)
        ├──► artifacts/models/          (Model .joblib & model_metadata.json)
        ├──► artifacts/visualizations/  (Grafik EDA & Confusion Matrix)
        └──► artifacts/reports/         (Laporan audit & evaluasi CSV)
```

## 2. Arsitektur Layanan Inferensi (Rencana Integrasi Website)

> **Status:** Modul inferensi Python ([src/inference/category_predictor.py](../src/inference/category_predictor.py)) sudah disiapkan; layanan FastAPI (`api/`) dan integrasi backend-frontend masih **TODO**.

```text
Dashboard Admin (Frontend)
        │  Input: nama menu + deskripsi
        ▼
Backend Website Kopilogi
        │  HTTP POST (lihat docs/api_contract.md)
        ▼
Layanan AI (FastAPI - TODO)
        │  Memanggil MenuCategoryPredictor (src/inference/)
        ▼
Model Artifact (artifacts/models/classification/menu_category_classifier.joblib)
        │
        ▼  Output: saran kategori + manual_review_required = true
Dashboard Admin (Frontend) ──► Admin memeriksa & menyetujui sebelum disimpan
```

## 3. Prinsip Desain

- **Human-in-the-loop:** Model hanya memberikan *saran kategori*. Keputusan akhir tetap berada di tangan Admin/pengelola Kopilogi.
- **Keterlacakan Artefak:** Setiap model disertai `model_metadata.json` yang mencatat kelas yang didukung, parameter terbaik, dan versi `scikit-learn`.
- **Degradasi Aman (Graceful Fallback):** Jika layanan AI belum aktif atau gagal merespons, Admin tetap dapat memilih kategori secara manual.
