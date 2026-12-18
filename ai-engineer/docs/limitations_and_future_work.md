# Limitations and Future Work — Kopilogi AI Engineering

## Keterbatasan Aktual Sistem
1. **Cakupan Kelas Klasifikasi (`8/20`):** Model `LinearSVC` baru melatih `8` kategori yang memiliki minimal `5` produk unik (`70` produk). Sebanyak `12` menu ambigu dan `11` kategori langka belum tercakup, dan *held-out test* hanya berisi `14` sampel.
2. **Status Stok & Best Seller (`unknown`):** Kolom `is_available` dan `is_best_seller` bernilai kosong `100%` pada `menus_clean.csv`.
3. **Validasi Manusia Rekomendasi:** `manual_relevance_review.csv` (`100` baris) dan `new_pairs_for_review.csv` (`1,004` pasangan baru) masih menunggu penilaian reviewer manusia.
4. **Status Draft pada FAQ:** Seluruh `26` FAQ bisnis dan `12` FAQ website masih berstatus `publication_status = draft`.
5. **Katalog `BR001` & `BR003` Identik:** Belum ada konfirmasi PIC apakah menu Tasik (`BR003`) memang identik dengan Cikuray (`BR001`).
6. **Live LLM & Full-Stack Staging:** Pengujian end-to-end dengan Next.js + MongoDB serta Live Gemini API belum dijalankan jika kredensial/server eksternal belum tersedia.

## Rencana Pengembangan Selanjutnya
1. **Konfirmasi Data DS/PIC:** Memastikan label `12` menu ambigu, kebijakan `11` kategori langka, dan status publikasi FAQ sebelum melakukan retraining model klasifikasi.
2. **Human Relevance Review:** Mengisi `manual_relevance_review.csv` bersama pihak Kopilogi untuk mengukur relevansi rekomendasi secara objektif.
3. **Live LLM & Integrasi Staging:** Menjalankan `scripts/validate_live_llm.py --live` dengan `GEMINI_API_KEY` resmi serta menguji integrasi server-to-server dengan Backend Next.js.
4. **Side Quest Intent Classification:** Melatih classifier intent percakapan terpisah apabila log pertanyaan pelanggan aktual sudah terkumpul.
