# Notebooks Guide

Folder ini berisi dokumentasi dan notebook eksperimen AI Engineering untuk proyek **Kopilogi**.

## Daftar Kelompok Notebook

| Tahap | Folder | Status | Notebook Tersedia |
|---|---|---|---|
| 1. Data Understanding | [01_data_understanding/](01_data_understanding/README.md) | Tersedia (Phase 1) | [01_data_understanding.ipynb](01_data_understanding/01_data_understanding.ipynb) |
| 2. Preprocessing | [02_preprocessing/](02_preprocessing/README.md) | Tersedia (Phase 1) | [02_data_preprocessing.ipynb](02_preprocessing/02_data_preprocessing.ipynb) |
| 3. Machine Learning | [03_machine_learning/](03_machine_learning/README.md) | Tersedia (Phase 2) + Baseline | [03_menu_classification.ipynb](03_machine_learning/03_menu_classification.ipynb), [04_menu_recommendation.ipynb](03_machine_learning/04_menu_recommendation.ipynb), [Kopilogi_AI_Engineer_Progress.ipynb](03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) |
| 4. Generative AI | [04_generative_ai/](04_generative_ai/README.md) | **Tersedia (Phase 4)** | [06_knowledge_base_preparation.ipynb](04_generative_ai/06_knowledge_base_preparation.ipynb), [07_hybrid_retrieval.ipynb](04_generative_ai/07_hybrid_retrieval.ipynb), [08_generative_ai_rag.ipynb](04_generative_ai/08_generative_ai_rag.ipynb), [09_rag_evaluation.ipynb](04_generative_ai/09_rag_evaluation.ipynb) |

## Urutan Pengerjaan

1. Jalankan [01_data_understanding.ipynb](01_data_understanding/01_data_understanding.ipynb) untuk memahami struktur, kualitas, dan distribusi data sumber di `data/source/`.
2. Jalankan [02_data_preprocessing.ipynb](02_preprocessing/02_data_preprocessing.ipynb) untuk memvalidasi reproduksibilitas preprocessing, deduplikasi lintas cabang, isolasi produk ambigu, dan penyaringan kategori langka.
3. Rujuk [Kopilogi_AI_Engineer_Progress.ipynb](03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) untuk training, perbandingan model, dan ekspor artefak `.joblib`.
