# Technical Q&A — Kopilogi AI Engineer (22 Pertanyaan)

1. **Mengapa memilih Linear SVM (`LinearSVC`) untuk klasifikasi menu?**  
   Pada dataset teks pendek berukuran kecil (`70` produk bersih), `LinearSVC` (`C=0.1`, `class_weight="balanced"`) unggul pada rata-rata `3-fold CV Macro F1` (`0.9579 ± 0.0299`) dibanding `MultinomialNB` (`0.9278 ± 0.0314`), stabil antar-fold, dan cepat di CPU.
2. **Mengapa menggunakan TF-IDF dan bukan deep learning / BERT fine-tuning?**  
   Jumlah data latih hanya `56` sampel (`70` total) pada `8` kategori. *Fine-tuning* transformer berisiko tinggi *overfitting* dan lambat di CPU, sedangkan TF-IDF (`ngram_range=(1,2)`) menangkap kata kunci produk (*nasi*, *pasta*, *espresso*, *fries*) secara transparan dan ringan.
3. **Mengapa classifier hanya mencakup 8 kategori dari 20 kategori katalog?**  
   Dari `183` baris, deduplikasi lintas cabang menghasilkan `102` produk konsisten dan `12` menu ambigu. Sebanyak `11` kategori memiliki `< 5` produk unik (`MIN_CLASS_COUNT = 5`) sehingga tidak memenuhi syarat minimum *stratified split* + 3-fold CV.
4. **Bagaimana cara mencegah data leakage pada klasifikasi menu?**  
   Pertama, deduplikasi berdasarkan `normalize_key(menu_name)` dilakukan sebelum split agar katalog identik `BR001` & `BR003` tidak terbelah ke train dan test. Kedua, `TfidfVectorizer` diletakkan di dalam `Pipeline` scikit-learn sehingga hanya di-fit pada data latih di tiap fold CV.
5. **Mengapa `Risoles` dan `Sosis solo` salah diprediksi pada held-out test?**  
   Pada data latih, kata `'camilan'` dominan di `Opieun` sehingga menarik `Risoles` (`Bites & Fries`), sedangkan kata `'sosis'` muncul di `Kopilogi Hotdog` (`Bites & Fries`) sehingga menarik `Sosis solo` (`Opieun`).
6. **Mengapa decision score `LinearSVC` tidak ditampilkan sebagai persentase keyakinan?**  
   `LinearSVC` menghasilkan jarak *hyperplane* (`decision_function`), bukan probabilitas terkalibrasi. Menampilkannya sebagai persentase dapat menyesatkan Admin.
7. **Mengapa sistem rekomendasi memakai `top_k=3` dan `refined=True`?**  
   Audit Phase 3.7 menunjukkan `16` dari `21` rekomendasi tidak relevan berada di posisi ke-4 dan ke-5. Dengan `refined=True` + `top_k=3`, `cross_food_drink_rate` turun menjadi `0.0000` di seluruh `183` menu.
8. **Bagaimana penanganan salah label `Opieun` (`M103`–`M117`) tanpa mengubah dataset asli?**  
   `derive_product_type()` di `src/inference/menu_recommender.py` memetakan `Opieun` menjadi `snack` secara turunan di memori, sehingga `menus_clean.csv` milik tim DS tetap utuh.
9. **Bagaimana sistem rekomendasi dievaluasi jika tidak ada data transaksi pelanggan?**  
   Menggunakan metrik diagnostik teknis (duplikasi, *self-recommendation*, pelanggaran cabang, *cross food-drink rate*) pada `183` menu, didukung evaluasi berbantuan AI (Phase 3.7) serta template `manual_relevance_review.csv` & `new_pairs_for_review.csv` untuk validasi manusia.
10. **Mengapa rekomendasi menggunakan `183` record sedangkan klasifikasi menggunakan `70` produk?**  
    Klasifikasi memprediksi kategori produk secara umum sehingga butuh produk unik bebas duplikasi cabang (`70`). Sebaliknya, fitur *Menu Serupa* harus beroperasi per cabang agar harga dan `menu_id` sesuai katalog cabang masing-masing (`183`).
11. **Mengapa menggunakan arsitektur Hybrid RAG untuk chatbot Kopilogi?**  
    LLM saja rentan halusinasi pada harga, jam buka, dan daftar menu per cabang. Hybrid RAG memadukan *structured lookup* (harga/budget/cabang) dan *semantic/sparse retrieval* (FAQ/profil/panduan website).
12. **Bagaimana cara mencegah duplikasi FAQ pada Knowledge Base RAG?**  
    `kb_builder.py` hanya mengambil `26` FAQ dari `faq_dataset.json` dan `12` FAQ website dari `website_kopilogi.json`, serta mengabaikan array `faq` yang tertanam di file JSON cabang/`umum.json`.
13. **Bagaimana menangani token `NaN` pada `umum.json`?**  
    `kb_builder.py` membaca `faq_dataset.json` (yang memakai `null` valid) sebagai sumber canonical FAQ dan menormalisasi string `"nan"` menjadi kosong pada fungsi `normalize_whitespace()`.
14. **Mengapa BM25 bisa mengungguli metode Dense/Hybrid pada benchmark Phase 4?**  
    Pertanyaan katalog Kopilogi banyak memuat nama menu atau kode cabang spesifik (*exact lexical terms* seperti `Cappuccino`, `BR001`, `Bala bala`) di mana BM25 sangat presisi, terutama ketika dense backend masih memakai `tfidf_svd_fallback`.
15. **Apa perbedaan retrieval dan generation dalam sistem RAG?**  
    *Retrieval* mencari dokumen paling relevan dari Knowledge Base, sedangkan *generation* (Gemini/Ollama/template `retrieval_only`) menyusun jawaban Bahasa Indonesia hanya dari konteks tersebut.
16. **Bagaimana cara mengatasi halusinasi LLM pada harga dan cabang?**  
    Melalui `SYSTEM_PROMPT` ketat dan `validate_response()` di `guardrails.py` yang memeriksa kesesuaian harga `Rp` dan `branch_id` terhadap dokumen konteks; jika gagal, sistem otomatis *fallback* ke `retrieval_only`.
17. **Bagaimana sistem menangani pertanyaan stok dan *best seller*?**  
    Karena kolom `is_available` dan `is_best_seller` kosong `100%` di dataset sumber, intent router (`availability_question`) menjawab jujur bahwa statusnya `unknown` dan menyarankan konfirmasi ke pihak cabang.
18. **Bagaimana mencegah *prompt injection*?**  
    `is_prompt_injection()` memblokir pola pengabaian instruksi atau permintaan *system prompt*/API key sebelum pemanggilan retriever atau LLM (`retrieval_method: "guardrail_blocked"`).
19. **Mengapa FastAPI memuat model di `lifespan` startup, bukan per request?**  
    Memuat `.joblib`, katalog, dan indeks embedding satu kali saat startup menjaga latensi request tetap ~`200–250 ms` dan mencegah pemborosan CPU/memori.
20. **Bagaimana integrasi FastAPI dengan Backend Next.js dan MongoDB?**  
    Next.js Backend bertindak sebagai orkestrator yang memanggil endpoint FastAPI (`POST /api/v1/classify`, `/recommend`, `/chat`) secara *server-side* (bukan dari browser dengan `NEXT_PUBLIC_`), serta menyimpan hasil persetujuan Admin ke MongoDB.
21. **Apakah sistem ini sudah siap untuk deployment produksi penuh?**  
    Belum. Masih diperlukan konfirmasi DS/PIC untuk `12` menu ambigu & `11` kategori langka, pengisian human relevance review, pengujian Live LLM (`GEMINI_API_KEY`), serta uji integrasi langsung dengan Next.js staging.
22. **Apa yang terjadi jika layanan Gemini API down atau API key belum diisi?**  
    `KopilogiAssistant` secara otomatis dan transparan melakukan *graceful fallback* ke mode `retrieval_only` sehingga endpoint `/api/v1/chat` tetap mengembalikan informasi faktual tanpa error `500`.
