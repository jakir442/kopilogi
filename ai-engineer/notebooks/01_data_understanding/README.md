# 01 | Data Understanding

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/jakir442/kopilogi/blob/Next-Gen-AI-Engineer/ai-engineer/notebooks/01_data_understanding/01_data_understanding.ipynb)

## 1. Tujuan Notebook
Memahami karakteristik, kelengkapan, distribusi kategori, harga, jumlah menu per cabang, dan kesiapan dataset sumber DS (`menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`) sebelum tahap preprocessing dan pemodelan ML.

## 2. Daftar Notebook
| Notebook | Tujuan | Output |
|---|---|---|
| [01_data_understanding.ipynb](01_data_understanding.ipynb) | Audit kualitas data, *referential integrity*, EDA 20 kategori & 3 cabang, serta 7 visualisasi analitik | Tabel ringkasan & 7 grafik EDA (ditampilkan di notebook) |

## 3. Input yang Dibutuhkan
- `ai-engineer/data/source/menus_clean.csv` (`183` baris, `encoding="utf-8-sig"`)
- `ai-engineer/data/source/branches_clean.csv` (`3` baris)
- `ai-engineer/data/source/general_information_clean.csv` (`9` baris)

## 4. Cara Menjalankan
- **VS Code / Jupyter Lokal:** Buka `01_data_understanding.ipynb`, pilih kernel Python dengan `pandas`, `numpy`, `matplotlib`, `seaborn`, lalu klik **Run All**.
- **Google Colab:** Klik badge *Open in Colab* (atau unggah notebook jika repository bersifat private), pastikan folder `kopilogi/ai-engineer` tersedia via `git clone` atau Google Drive (`/content/drive/MyDrive/kopilogi/ai-engineer`), lalu jalankan **Runtime → Run all**.

## 5. Catatan Status
- **Static validation:** Lolos (`28` sel, `ast_ok=True`).
- **Google Colab execution:** Menunggu eksekusi manual oleh pengguna.
