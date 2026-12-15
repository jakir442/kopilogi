# Evaluation

Folder ini menjadi rujukan evaluasi model AI Kopilogi.

Saat ini seluruh laporan evaluasi dan visualisasi hasil eksperimen dari [Kopilogi_AI_Engineer_Progress.ipynb](../notebooks/03_machine_learning/Kopilogi_AI_Engineer_Progress.ipynb) disimpan di:

- Laporan metrik & prediksi: [artifacts/reports/evaluation/](../artifacts/reports/evaluation/)
- Visualisasi confusion matrix: [artifacts/visualizations/evaluation/best_model_confusion_matrix.png](../artifacts/visualizations/evaluation/best_model_confusion_matrix.png)

## Ringkasan Evaluasi Terkini

Berdasarkan [model_comparison.csv](../artifacts/reports/evaluation/model_comparison.csv):

| Model | CV Macro F1 (Mean) | Test Accuracy | Test Macro F1 | Best Parameters |
|---|---|---|---|---|
| **Linear SVM** | `0.9579` | `0.8571` | `0.8750` | `{"clf__C": 0.1}` |
| **Multinomial Naive Bayes** | `0.9278` | `0.8571` | `0.8750` | `{"clf__alpha": 0.1, "clf__fit_prior": false}` |

## TODO

- Menambahkan skrip evaluasi terstandar dan test case validasi bisnis setelah dataset ambigu (`ambiguous_menu_names_for_review.csv`) dikonfirmasi bersama tim Data Science dan Kopilogi.
