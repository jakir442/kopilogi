# Panduan Integrasi Full-stack

Dokumen ini menjelaskan langkah kolaborasi antara **AI Engineer**, **Data Science**, **Backend Developer**, dan **Frontend Developer** untuk mengintegrasikan hasil AI Kopilogi ke website.

## 1. Prasyarat Sebelum Integrasi

1. **Konfirmasi Data Ambigu:** Tim Data Science dan pihak Kopilogi mengonfirmasi 12 nama menu pada [ambiguous_menu_names_for_review.csv](../data/processed/ambiguous_menu_names_for_review.csv).
2. **Keputusan Kategori Langka:** Menentukan apakah 11 kategori pada [rare_categories_excluded.csv](../data/processed/rare_categories_excluded.csv) akan digabung atau ditambah datanya.
3. **Finalisasi Kontrak API:** Menyepakati skema request/response pada [api_contract.md](api_contract.md).

## 2. Alur Penggunaan di Dashboard Admin

1. Admin membuka form **Tambah / Edit Menu** di Frontend.
2. Admin mengisi `menu_name` dan `description`.
3. Frontend memanggil Backend, lalu Backend meneruskan ke layanan AI (`POST /api/v1/predict-category` — *TODO*).
4. Frontend menampilkan hasil sebagai **"Saran Kategori"** (bukan nilai final).
5. Admin memeriksa saran tersebut, dapat menerima atau menggantinya secara manual, lalu menekan **Simpan**.

## 3. Penanganan Error & Fallback

- Jika layanan AI tidak tersedia, lambat (timeout), atau menu termasuk kategori di luar 8 kelas pelatihan, Frontend tetap harus menyediakan dropdown pemilihan kategori manual tanpa memblokir penyimpanan menu.
- File model `.joblib` tidak dapat dimuat langsung oleh Node.js/Frontend; pemuatan model dilakukan melalui layanan Python (`src/inference/category_predictor.py`) yang dibungkus FastAPI di `api/`.
