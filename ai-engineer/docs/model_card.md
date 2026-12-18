# Model Cards — Kopilogi AI Engineering

Dokumen ini menyajikan *Model Card* terpisah untuk setiap komponen model pada `ai-engineer/`.

---

## A. Classification Model — `MenuCategoryPredictor`
- **Intended Use:** Memberikan **saran kategori** bagi Admin saat menambah/mengedit item menu berdasarkan `menu_name` + `description` (*human-in-the-loop*, `manual_review_required: true`).
- **Out-of-Scope Use:** Penetapan kategori otomatis tanpa review Admin; klasifikasi di luar `8` kategori terlatih; prediksi stok atau *best seller*.
- **Training Data:** `data/processed/menu_model_dataset_clean.csv` (`70` produk unik bersih dalam `8` kategori dari `183` record `menus_clean.csv`).
- **Input / Output:** Input teks `"{menu_name}. {description}"` (`clean_menu_text()`) → Output salah satu dari `8` kelas (`Bites & Fries`, `Es Kopilogi`, `Freefrapp`, `Indomie Series`, `Mocktail Shaken`, `Nasi`, `Opieun`, `Pasta`) + `input_status` + `manual_review_required: true`.
- **Algorithm & Hyperparameters:** `Pipeline([TfidfVectorizer(ngram_range=(1,2), min_df=1, max_df=0.98, sublinear_tf=True), LinearSVC(C=0.1, class_weight="balanced", random_state=42)])` (`scikit-learn==1.6.1`).
- **Evaluation Results (`56` train / `14` held-out test, 3-fold CV):** `CV Macro F1 = 0.9579 ± 0.0299`, `Test Accuracy = 0.8571`, `Test Macro F1 = 0.8750`.
- **Known Failure Cases & Limitations:** `Risoles` (`Bites & Fries` → `Opieun`) dan `Sosis solo` (`Opieun` → `Bites & Fries`) akibat tumpang tindih kata `'camilan'` dan `'sosis'`. Ukuran test set kecil (`n=14`), cakupan hanya `8/20` kategori.
- **Human Oversight & Reproducibility:** Wajib dikonfirmasi Admin; direproduksi di `03_menu_classification.ipynb` dan `05_model_evaluation_selection.ipynb`.

## B. Recommendation Model — `MenuRecommender`
- **Intended Use:** Menampilkan maksimal `3` *Menu Serupa* per cabang (`BR001`, `BR002`, `BR003`) berdasarkan kemiripan nama, kategori, dan deskripsi.
- **Out-of-Scope Use:** Rekomendasi personal berbasis histori pembelian; jaminan ketersediaan stok (`availability_status="unknown"`).
- **Source Data:** `data/source/menus_clean.csv` (`183` record operasional, `20` kategori) dengan koreksi turunan `derive_product_type()` (`Opieun` → `snack`).
- **Algorithm & Config:** Word TF-IDF (`ngram_range=(1,2)`, `sublinear_tf=True`) + Cosine Similarity, `top_k=3`, `refined=True` (filter cabang, *self-exclusion*, dan kompatibilitas tipe produk sebelum Top-K).
- **Evaluation & Limitations:** Pada `183` menu (`545` rekomendasi), `cross_food_drink_rate = 0.0000`, `duplicate/self/branch_violation = 0.0`. Evaluasi berbantuan AI (Phase 3.7) hanya mencakup `20` kueri; **`1,004` pasangan baru belum berlabel** dan **`manual_relevance_review.csv` belum diisi manusia**.

## C. Retrieval System — `HybridRetriever` (`BM25` + `Dense` + `RRF`)
- **Intended Use:** Mengambil konteks faktual Kopilogi dari `245` dokumen KB terstruktur (`kopilogi_kb.jsonl`) dengan filter cabang, kategori, tipe produk, dan anggaran.
- **Out-of-Scope Use:** Menjawab topik di luar Kopilogi atau mengarang harga/stok/alergen.
- **Algorithms:** `BM25Retriever` (tokenisasi Bahasa Indonesia), `DenseRetriever` (`intfloat/multilingual-e5-small` atau `tfidf_svd_fallback`), `HybridRetriever` (Reciprocal Rank Fusion `k=60` + *exact/fuzzy match* + *structured lookup*).

## D. Generative AI Provider — `GeminiProvider` / `OllamaProvider` / `RetrievalOnlyProvider`
- **Intended Use:** Merangkum konteks terambil menjadi jawaban Bahasa Indonesia yang ramah dan patuh *guardrails*.
- **Safety & Oversight:** `is_prompt_injection()` memblokir injeksi; `validate_response()` memverifikasi harga dan `branch_id` terhadap konteks, lalu *fallback* ke `retrieval_only` jika gagal.
- **Status:** Live LLM API (`Gemini`/`Ollama`) berstatus **`NOT TESTED`** apabila tidak ada kredensial/server aktif; hanya diuji via mock dan `retrieval_only`.
