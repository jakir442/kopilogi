# Panduan Tim Kopilogi (Non-Teknis — Untuk Tim Full-Stack & Data Science)

Dokumen ini menjelaskan cara kerja fitur AI Kopilogi dalam bahasa sederhana menggunakan contoh nyata dari katalog Kopilogi, serta pembagian peran antar-tim. Untuk detail teknis endpoint, lihat [api_contract.md](api_contract.md).

---

## 1. Cerita Pengguna Nyata

### A. Cerita Admin: Menambah Menu Baru (`POST /api/v1/classify`)
- **Situasi:** Admin ingin menambahkan menu baru *"Smoky Chicken Rice"* dengan deskripsi *"Nasi dengan ayam panggang"*.
- **Yang Dimasukkan:** Nama menu dan deskripsi di form Admin Dashboard.
- **Yang Terlihat:** Sistem AI menampilkan kotak **"Saran Kategori: Nasi"** disertai catatan *"Perlu konfirmasi Admin"* (`manual_review_required: true`). *(Sudah diuji pada API lokal).*
- **Manfaat:** Admin tidak perlu menebak dari awal, pengelompokan menu antar-cabang lebih konsisten.
- **Kemungkinan Salah & Tindakan:** Untuk camilan tertentu (misalnya *Risoles* dan *Sosis solo*), model pernah tertukar antara `Bites & Fries` dan `Opieun`, dan model baru mengenal `8` dari `20` kategori. **Tindakan Admin:** Selalu periksa saran kategori dan pilih manual jika kurang tepat sebelum menekan Simpan.

### B. Cerita Pelanggan: Mencari Alternatif & Tanya Harga (`POST /api/v1/recommend` & `/api/v1/chat`)
- **Situasi:** Seorang pelanggan melihat halaman **Cappuccino** (`M050`, Rp21.500) di cabang **Kopilogi Cikuray (`BR001`)**, atau bertanya di chatbot: *"Saya ingin minuman dengan budget 30000"*.
- **Yang Terlihat:**
  1. Di bagian *Menu Serupa*, muncul `3` minuman sejenis di `BR001` (tidak tercampur menu makanan atau menu cabang lain), dengan keterangan status stok belum tersedia (`availability_status: "unknown"`). *(Sudah diuji pada API lokal).*
  2. Di kotak Chat *(contoh tampilan rancangan UI; logika backend & API sudah diuji dalam mode `retrieval_only`)*, asisten menampilkan daftar minuman di `BR001` yang harganya ≤ Rp30.000 sesuai katalog.
- **Kemungkinan Salah & Tindakan:** Jika pelanggan bertanya stok hari ini atau *best seller*, sistem menjawab jujur bahwa informasi stok belum tersedia dan mengarahkan pelanggan untuk menghubungi cabang terkait.

---

## 2. Panduan Khusus Tim Full-Stack
- **Kapan Memanggil Tiap Fitur:**
  - `POST /api/v1/classify`: Saat Admin mengetik/menyimpan form Tambah/Edit Menu (panggil dari *Next.js server-side*, jangan dari browser jika memakai API key).
  - `POST /api/v1/recommend`: Pada halaman detail menu pelanggan dengan mengirim `menu_id`, `branch_id`, dan `top_k=3`.
  - `POST /api/v1/chat`: Pada widget chatbot website dengan mengirim `query` dan `branch_id` cabang yang sedang dibuka pelanggan.
- **Penanganan Kondisi Khusus di UI:**
  - `needs_clarification: true` (cabang belum jelas): Tampilkan jawaban ringkas per cabang atau minta pelanggan memilih cabang (`BR001` Cikuray / `BR002` Waroeng / `BR003` Tasik).
  - `insufficient_candidates: true` (mis. paket `M126` hanya punya `1` alternatif `M127`): Tampilkan apa adanya (`1` kartu), jangan memaksakan `3` kartu kosong.
  - `availability_status: "unknown"`: Jangan tampilkan label "Stok Tersedia" atau "Habis".
  - Layanan AI mati/timeout: Sembunyikan saran AI dengan aman dan tetap izinkan Admin/pelanggan memakai form manual.

## 3. Panduan Khusus Tim Data Science
- **Data yang Dibutuhkan AE:** `menus_clean.csv`, `branches_clean.csv`, `general_information_clean.csv`, `faq_dataset.json`, dan `website_kopilogi.json`.
- **Dampak Jika Ada Perubahan Data:**
  - Mengubah `menu_id` atau `branch_id` memengaruhi referensi endpoint `/recommend` dan sinkronisasi MongoDB.
  - Mengubah nama/kategori/deskripsi/harga di `menus_clean.csv` memicu perubahan checksum Knowledge Base (perlu *rebuild* indeks embedding & verifikasi ulang `derive_product_type()`).
  - Menambah data pada `11` kategori langka atau mengonfirmasi `12` menu ambigu memungkinkan retraining model klasifikasi agar cakupannya naik dari `8` menuju `20` kategori.
- **Pemeriksaan Setelah Pembaruan:** Jalankan validasi `utf-8-sig`, cek relasi `branch_id`, dan jalankan ulang unit test AE (`python -m unittest discover -s ai-engineer/tests -v`).

## 4. Pembagian Tugas (Usulan Kolaborasi)

| Tahap / Aset | Menyiapkan | Memeriksa | Menerima / Menyetujui | Status |
|---|---|---|---|---|
| Dataset Menu, Cabang, & FAQ | Data Science | AI Engineer & PIC Kopilogi | Full-Stack & AE | **Berjalan** (`11` FAQ & `12` menu ambigu masih pending) |
| Model Klasifikasi & Rekomendasi | AI Engineer | Mentor / Penguji | Admin Kopilogi (per item) | **Tersedia** (`LinearSVC` & `MenuRecommender`) |
| Integrasi Endpoint ke UI Website | Full-Stack | AI Engineer | Tim Kopilogi | **Usulan** (menunggu integrasi staging) |
| Validasi Relevansi Rekomendasi (`manual_relevance_review.csv`) | AI Engineer | Pihak Kopilogi / Reviewer | AI Engineer | **Usulan** (menunggu pengisian label manusia) |
