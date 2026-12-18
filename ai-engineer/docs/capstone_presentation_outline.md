# Capstone Presentation Outline — Kopilogi AI Engineering

**Proyek:** Kopilogi Digital Solution (UMKM Coffee Shop Multi-Cabang: `BR001`, `BR002`, `BR003`)  
**Peran:** AI Engineer (Branch `Next-Gen-AI-Engineer`, Asah 2026)

---

## Struktur Presentasi (12 Slide, 5–7 Menit)

1. **Judul & Konteks Proyek:** Kopilogi memiliki 3 cabang aktif (`183` record menu dalam `20` kategori). Tantangan utama adalah konsistensi kategori menu untuk Admin dan akses informasi menu/cabang yang akurat untuk pelanggan.
2. **Problem Statement & Business Value:**
   - Admin membutuhkan bantuan pengisian kategori saat menambah menu baru (*human-in-the-loop*).
   - Pelanggan membutuhkan rekomendasi menu alternatif yang relevan per cabang serta jawaban cepat seputar harga, lokasi, jam buka, dan panduan website tanpa halusinasi.
3. **Dataset & Data Quality Findings:**
   - Sumber resmi DS (`d8280cd`): `menus_clean.csv` (`183`), `branches_clean.csv` (`3`), `general_information_clean.csv` (`9`), `faq_dataset.json` (`26`), `website_kopilogi.json` (`24`).
   - Temuan kritis: duplikasi katalog `BR001` = `BR003` (`56` baris), `12` menu ambigu, `11` kategori `< 5` produk, `is_available`/`is_best_seller` kosong `100%`, serta `15` item `Opieun` (`M103`–`M117`) salah berlabel `beverage` di kolom mentah `category_group`.
4. **Arsitektur Sistem AI:** Pemisahan jelas antara *Offline Training/Indexing* dan *Online Serving* via FastAPI (`src/api/main.py`) yang memuat model satu kali saat `lifespan` startup.
5. **Machine Learning (Main Quest — Klasifikasi Kategori Menu):**
   - Deduplikasi lintas cabang mencegah *data leakage* (`183` → `102` konsisten → `70` produk bersih pada `8` kategori, `MIN_CLASS_COUNT = 5`).
   - Perbandingan `LinearSVC` (`C=0.1`) vs `MultinomialNB` vs `DummyClassifier`: `LinearSVC` terpilih (`CV Macro F1 = 0.9579 ± 0.0299`, `Test Accuracy = 0.8571`, `Test Macro F1 = 0.8750`, `n=14`).
6. **Recommendation Refinement (Phase 3.8):**
   - Koreksi turunan `derive_product_type()` (`Opieun` → `snack`) dan penyaringan kompatibilitas sebelum Top-K (`refined=True`, `method="word"`, `top_k=3`).
   - Hasil pada `183` menu (`3` cabang): `cross_food_drink_rate` turun dari `0.0146` menjadi **`0.0000`**, `duplicate/self/branch_violation = 0.0`.
7. **Generative AI & Hybrid RAG (Phase 4):**
   - `245` dokumen terstruktur (`kopilogi_kb.jsonl`), BM25 + Dense Embedding (`E5` / `tfidf_svd_fallback`) + Hybrid RRF, *structured lookup* untuk harga/budget, serta *prompt guardrails*.
8. **FastAPI Integration & Benchmark Lokal (Phase 5):**
   - Endpoint `/health`, `/ready`, `/api/v1/classify`, `/api/v1/recommend`, `/api/v1/chat`, dan read-only catalog.
   - `9/9` HTTP smoke tests `200 OK`, latensi lokal ~`216–246 ms`, `0.0` error rate.
9. **Live Demo (3 Skenario Cepat):** Klasifikasi menu baru Admin → Rekomendasi `M050` (`BR001`) & `M126` (paket) → Asisten RAG budget + penolakan stok `unknown` / *prompt injection*.
10. **Limitations & Transparansi:** Klasifikasi baru mencakup `8/20` kategori (`n_test=14`), stok/best seller `unknown`, `1,004` pasangan rekomendasi baru & `manual_relevance_review.csv` menunggu review manusia, serta Live LLM API menunggu `GEMINI_API_KEY`.
11. **Future Work:** Retraining setelah konfirmasi `12` menu ambigu & `11` kategori langka dari PIC/DS, pengisian human relevance review, dan pengujian integrasi end-to-end dengan Next.js + MongoDB.
12. **Penutup & Q&A.**
