# Laporan Teknis Akhir AI Engineer — Kopilogi

Dokumen ini menjadi panduan teknis utama pengembangan AI Engineer pada proyek **Kopilogi** (cabang `Next-Gen-AI-Engineer`) dari tahap sinkronisasi data hingga penyajian REST API FastAPI.

---

## 1. Masalah Kopilogi, Tujuan, & Peta Folder
Kopilogi mengoperasikan 3 cabang aktif (`BR001` Kopilogi Cikuray, `BR002` Waroeng Kopilogi, `BR003` Kopilogi Tasik) dengan `183` record menu dalam `20` kategori. Dua kebutuhan utama AI Engineer:
1. **Klasifikasi Kategori Menu:** Membantu Admin menyarankan kategori menu baru berdasarkan nama dan deskripsi (*human-in-the-loop*).
2. **Rekomendasi & Asisten Informasi:** Menampilkan maksimal `3` *Menu Serupa* per cabang serta menjawab pertanyaan menu, harga, cabang, dan website secara akurat tanpa halusinasi.

Peta folder utama berada di `ai-engineer/`: `data/` (`source/`, `processed/`, `knowledge_base/`), `notebooks/` (`01`–`09`), `src/` (`preprocessing/`, `inference/`, `generative_ai/`, `api/`), `artifacts/`, `tests/`, dan `docs/`.

---

## 2. Alur Offline (Persiapan Data & Training) vs Alur Online (Serving API)

```mermaid
flowchart LR
    DS["data/source/ (menus, branches, general_info, kb)"] --> P1["Phase 1: Preprocessing (01-02.ipynb)"]
    P1 --> ML["Phase 2-3: LinearSVC (03, 05.ipynb)"]
    P1 --> REC["Phase 3.8: MenuRecommender Refined (04.ipynb)"]
    DS --> KB["Phase 4: KB 245 Dokumen & Indeks (06-07.ipynb)"]
    ML --> ART["artifacts/models/classification/"]
    KB --> ART4["artifacts/experiments/phase_4/"]
```

```mermaid
sequenceDiagram
    participant Client as Next.js Backend / Swagger
    participant API as FastAPI (src/api/main.py)
    participant Svc as Preloaded Services (lifespan)
    Client->>API: POST /api/v1/classify | /recommend | /chat
    API->>Svc: Validasi Pydantic -> Panggil Predictor / Recommender / Assistant
    Svc-->>API: JSON terstruktur (manual_review_required / sources / warnings)
    API-->>Client: HTTP 200 / 400 / 404 / 422
```

---

## 3. Penjelasan Tiap Tahap & Contoh Nyata

### Tahap 1 — Sinkronisasi & Preprocessing (`Phase 0–1`)
- **Tujuan & Input:** Mengambil `14` aset bersih DS (`d8280cd`) ke `data/source/` & `data/knowledge_base/` (`14/14` SHA-256 cocok).
- **Proses & Alasan:** `menus_clean.csv` (`183` baris, `20` kategori) dinormalisasi dengan `normalize_key()` (`114` nama unik). Karena `BR001` & `BR003` identik (`56` baris), deduplikasi lintas cabang wajib dilakukan sebelum split agar tidak terjadi *data leakage*. Sebanyak `12` menu ambigu (`30` baris, termasuk seluruh `8` baris `Ngopay (Ngopi bari mayan)`) diisolasi, dan `11` kategori `< 5` produk (`32` produk) dikeluarkan sementara (`MIN_CLASS_COUNT = 5`).
- **Output & Cara Cek:** `70` produk bersih (`8` kategori) di `data/processed/menu_model_dataset_clean.csv`; cek via `02_data_preprocessing.ipynb` dan `tests/test_preprocessing.py`.

### Tahap 2 — Klasifikasi Kategori Menu (`Phase 2–3`)
- **Proses:** Split *stratified* `56` train / `14` test (`random_state=42`) + `3-fold StratifiedKFold`. `TfidfVectorizer` (`ngram_range=(1,2)`) berada di dalam `Pipeline` scikit-learn.
- **Pemilihan Model:** `LinearSVC` (`C=0.1`, `class_weight="balanced"`) dipilih atas `MultinomialNB` (`CV Macro F1 = 0.9579 ± 0.0299` vs `0.9278 ± 0.0314`; keduanya `Test Accuracy = 0.8571` & `Test Macro F1 = 0.8750` pada `n=14`; `DummyClassifier` `0.2857`).
- **Kesalahan & Contoh Nyata:** `2/14` salah (`Risoles` `Bites & Fries` → `Opieun`; `Sosis solo` `Opieun` → `Bites & Fries`) akibat tumpang tindih kata `'camilan'` dan `'sosis'`. Contoh API `POST /api/v1/classify` dengan `{"menu_name": "Smoky Chicken Rice", "description": "Nasi dengan ayam panggang"}` menghasilkan `"Nasi"` dengan `manual_review_required: true`.

### Tahap 3 — Sistem Rekomendasi Refined (`Phase 3.8`)
- **Koreksi `Opieun`:** `M103`–`M117` bertanda `beverage` di kolom mentah `category_group`. `derive_product_type()` memetakannya menjadi `snack` tanpa mengubah CSV sumber.
- **Proses & Hasil:** `MenuRecommender(..., method="word", top_k=3, refined=True)` menyaring cabang & kompatibilitas tipe sebelum Top-K. Pada `183` menu (`3` cabang): `cross_food_drink_rate` turun dari `0.0146` ke **`0.0000`**, `duplicate/self/branch_violation = 0.0`. Contoh `M126` (`Ngopay Paket`) mengembalikan `1` item (`M127`, `insufficient_candidates: true`).
- **Pemisahan Evaluasi:** Evaluasi AI Phase 3.7 mencakup `20` kueri (`Precision@3 = 0.9444` pada `18/20` kueri berlabel), sedangkan untuk `183` menu statusnya `NOT ENOUGH EVIDENCE` (`1,004` pasangan baru & `manual_relevance_review.csv` belum dinilai manusia).

### Tahap 4 — Hybrid RAG & Guardrails (`Phase 4`)
- **Proses:** `kb_builder.py` menyusun `245` dokumen unik (`kopilogi_kb.jsonl`). `retriever.py` mendukung `bm25`, `dense` (`tfidf_svd_fallback` pada `.npz`), dan `hybrid` (RRF `k=60`). `guardrails.py` memblokir *prompt injection* dan memvalidasi harga/cabang.
- **Status Aktif:** `bm25` + `retrieval_only` teruji pada `52` kueri (`52/52` intent rule-based cocok, `0` pelanggaran budget) dan `10/10` uji luar konteks (`sq08_out_of_scope_10.csv`). **Live Gemini/Ollama dan E5 embedding berstatus `NOT TESTED`.**

### Tahap 5 — FastAPI Serving (`Phase 5`)
- **Proses:** `src/api/main.py` memuat service sekali di `lifespan`. Mode aktif dapat diverifikasi melalui `GET /ready` (`retrieval_backend: "bm25"`, `generation_mode: "retrieval_only"`, `live_llm_available: false`).
- **Hasil Uji:** `27/27` automated tests lulus (`tests/test_api.py`, dll.) dan `9/9` HTTP smoke tests (`200 OK`, startup `3.412 s`, mean latency `~216–246 ms`).

---

## 4. Cara Menjalankan Ulang (PowerShell & `.venv`)
```powershell
cd ai-engineer
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
..\.venv\Scripts\python.exe -m uvicorn src.api.main:app --host 127.0.0.1 --port 8000
```
Notebook dijalankan berurutan di kernel `.venv` (`01` → `09`).

---

## 5. Audit Berkas Proyek (`file_inventory.csv`)
Seluruh berkas proyek di luar `.git`, `.venv`, `__pycache__`, `.env`, dan cache telah diinventarisasi pada [file_inventory.csv](../artifacts/experiments/phase_6/file_inventory.csv):
- **Total diperiksa:** **`176` berkas** (`162` pemeriksaan `isi`, `14` `metadata_saja_biner` untuk `.joblib`/`.png`/`.xlsx`/`.npz`, `0` `gagal`).
- **Batas Pemeriksaan:** Kode Next.js/MongoDB tim Full-Stack berada di branch `origin/AI-Full-Stack-Developer` (tidak dimodifikasi).
