# Rencana Tindak Lanjut Quest yang Belum Selesai — Kopilogi AI Engineer

Dokumen ini merangkum seluruh **Main Quest** dan **Side Quest** yang masih berstatus **Belum terverifikasi**, **Sebagian**, atau **Belum terpenuhi** setelah audit koreksi **Phase 6.1**, beserta rencana eksekusi minimum yang realistis.

---

## Ringkasan Prioritas Pengerjaan

| Prioritas | Quest | Status Saat Ini | Tingkat Kesulitan | Butuh API Key | Butuh Koordinasi Tim |
|---|---|---|---|---|---|
| **P1 (Wajib)** | **MQ05** — Live LLM API Proprietary | Belum terverifikasi | Rendah | Ya (`GEMINI_API_KEY`) | Tidak |
| **P1 (Wajib)** | **SQ09** — Kesepakatan Kontrak API | Sebagian | Rendah | Tidak | Ya (Full-Stack) |
| **P1 (Wajib)** | **MQ07** — REST API Online & Kolaborasi Full-Stack | Sebagian | Sedang | Opsional (`GEMINI_API_KEY`) | Ya (Full-Stack) |
| **P2 (Tinggi)** | **SQ02** — Tabel *Before vs After Tuning* di README | Sebagian | Rendah | Tidak | Tidak |
| **P2 (Tinggi)** | **SQ07** — Structured Prompt & *Few-Shot* | Sebagian | Rendah | Ya (untuk uji live) | Tidak |
| **P3 (Sedang)** | **SQ05** — RAG (Embedding E5 + Vector DB + Live LLM) | Sebagian | Sedang | Ya (`GEMINI_API_KEY`) | Tidak |
| **P3 (Sedang)** | **SQ04** — Validasi Manusia Model Rekomendasi | Sebagian | Sedang | Tidak | Ya (DS / PIC Kopilogi) |
| **P4 (Opsional)** | **SQ06** — Klasifikasi Minimal 4 Intent | Belum terpenuhi | Sedang–Tinggi | Tidak | Ya (DS / Log Chat) |
| **P4 (Opsional)** | **SQ11** — Integrasi Kanal WhatsApp / Telegram | Belum terpenuhi | Tinggi | Ya (Token Bot/WA) | Ya (Full-Stack / PIC) |

---

## Detail Rencana per Quest

### 1. `MQ05` — Fitur Generatif AI Memakai API Proprietary (`Belum terverifikasi`)
- **Alasan:** Kode `GeminiProvider` sudah tersedia dan teruji via mock, namun belum pernah diuji ke endpoint live Google Gemini API.
- **Pekerjaan Minimum:** Isi `GEMINI_API_KEY` di `.env`, jalankan `scripts/validate_live_llm.py --live` dan uji `POST /api/v1/chat`, lalu catat hasil aktual.
- **Dependensi:** Phase 4 & 5 (`src/generative_ai/llm_provider.py`, `src/api/main.py`).
- **Kebutuhan API Key:** Ya (`GEMINI_API_KEY` dari Google AI Studio).
- **Koordinasi Tim:** Tidak (mandiri AE).
- **Tingkat Kesulitan:** Rendah | **Prioritas:** **P1**.

### 2. `SQ09` — Kontrak API Disepakati Bersama Full-Stack (`Sebagian`)
- **Alasan:** Implementasi OpenAPI/Postman dan dokumentasi (`api_contract.md`, `backend_integration_guide.md`) sudah ada, tetapi belum ada bukti *sign-off* atau persetujuan tim Full-Stack.
- **Pekerjaan Minimum:** Review bersama tim Full-Stack (`origin/AI-Full-Stack-Developer`), selaraskan field request/response jika ada penyesuaian, dan catat bukti persetujuan di `docs/backend_integration_guide.md`.
- **Dependensi:** `docs/api_contract.md`, `artifacts/experiments/phase_5/openapi.json`.
- **Kebutuhan API Key:** Tidak.
- **Koordinasi Tim:** Ya (Backend / Frontend Next.js).
- **Tingkat Kesulitan:** Rendah | **Prioritas:** **P1**.

### 3. `MQ07` — REST API Online & Kolaborasi Full-Stack (`Sebagian`)
- **Alasan:** FastAPI lokal lulus `27/27` tests dan `9/9` HTTP smoke tests, namun belum di-deploy online dan belum diuji bersama aplikasi Next.js + MongoDB.
- **Pekerjaan Minimum:** Deploy FastAPI ke hosting/VPS/container, uji endpoint dari server Next.js (*server-side* dengan `AI_SERVICE_URL`), dan verifikasi 3 alur utama (`classify`, `recommend`, `chat`).
- **Dependensi:** `SQ09` (kontrak disepakati) dan `MQ05` (opsional jika ingin mode live LLM aktif).
- **Kebutuhan API Key:** Opsional (`GEMINI_API_KEY`, `API_SERVICE_KEY`).
- **Koordinasi Tim:** Ya (Full-Stack Developer).
- **Tingkat Kesulitan:** Sedang | **Prioritas:** **P1**.

### 4. `SQ02` — Teknik Peningkatan Kinerja & Efeknya di README (`Sebagian`)
- **Alasan:** `GridSearchCV` 3-fold sudah dijalankan (`C=0.1`, `alpha=0.1`), tetapi belum ada tabel pembanding metrik **parameter default vs hasil tuning** di `README.md`.
- **Pekerjaan Minimum:** Jalankan 1 eksperimen ringan membandingkan `LinearSVC(C=1.0)` (default) vs `LinearSVC(C=0.1)` (tuned) dan `MultinomialNB(alpha=1.0)` vs `MultinomialNB(alpha=0.1, fit_prior=False)` pada split yang sama, lalu tampilkan tabelnya di `README.md`.
- **Dependensi:** `data/processed/menu_model_dataset_clean.csv`.
- **Kebutuhan API Key:** Tidak.
- **Koordinasi Tim:** Tidak.
- **Tingkat Kesulitan:** Rendah | **Prioritas:** **P2**.

### 5. `SQ07` — Structured Prompt dan *Few-Shot* (`Sebagian`)
- **Alasan:** `SYSTEM_PROMPT` dan `build_grounded_prompt()` sudah terstruktur di `guardrails.py`, namun belum memuat contoh *few-shot* dan belum diuji pada live LLM.
- **Pekerjaan Minimum:** Tambahkan 2–3 contoh *few-shot* (mis. format jawaban harga/cabang & penolakan stok `unknown`) pada `guardrails.py`, lalu verifikasi respons live Gemini.
- **Dependensi:** `MQ05` (`GEMINI_API_KEY`).
- **Kebutuhan API Key:** Ya (`GEMINI_API_KEY`).
- **Koordinasi Tim:** Tidak.
- **Tingkat Kesulitan:** Rendah | **Prioritas:** **P2**.

### 6. `SQ05` — Sistem RAG (Generation + Embedding + Vector Database) (`Sebagian`)
- **Alasan:** Indeks saat ini memakai `tfidf_svd_fallback` + file `.npz` NumPy (bukan vector database seperti ChromaDB/FAISS) dan mode generation aktif masih `retrieval_only`.
- **Pekerjaan Minimum:** Bangun indeks menggunakan `intfloat/multilingual-e5-small` + vector store (ChromaDB/FAISS) untuk `245` dokumen KB, bandingkan skor retrieval dengan `bm25`, dan hubungkan ke `GeminiProvider`.
- **Dependensi:** `MQ05`, instalasi `sentence-transformers` & `chromadb`/`faiss-cpu` (membutuhkan CPU/RAM cukup).
- **Kebutuhan API Key:** Ya (`GEMINI_API_KEY` untuk tahap generation).
- **Koordinasi Tim:** Tidak.
- **Tingkat Kesulitan:** Sedang | **Prioritas:** **P3**.

### 7. `SQ04` — Model Tambahan Pelengkap Model Utama (`Sebagian`)
- **Alasan:** `MenuRecommender` (TF-IDF + cosine similarity pada `183` menu) sudah aktif melengkapi `LinearSVC` untuk *Menu Serupa*, tetapi bersifat *unsupervised* dan belum memiliki validasi relevansi manusia penuh (`1,004` pasangan baru di `new_pairs_for_review.csv` & `100` baris di `manual_relevance_review.csv`).
- **Pekerjaan Minimum:** Isi label relevansi manusia (`0`/`1`/`2`) oleh PIC Kopilogi/DS pada sampel template review, lalu hitung ulang `Precision@3` dan `nDCG@3` berbasis human label.
- **Dependensi:** `artifacts/experiments/phase_3_8/new_pairs_for_review.csv`.
- **Kebutuhan API Key:** Tidak.
- **Koordinasi Tim:** Ya (DS / PIC Kopilogi).
- **Tingkat Kesulitan:** Sedang | **Prioritas:** **P3**.

### 8. `SQ06` — Model Klasifikasi Minimal 4 Intent (`Belum terpenuhi`)
- **Alasan:** `LinearSVC` (`MQ02`) hanya memprediksi `8` kategori menu; router intent percakapan (`detect_intent()`) masih berbasis aturan (*rule-based*).
- **Pekerjaan Minimum:** Kumpulkan/anotasi dataset kueri pelanggan minimal 4 kelas intent (mis. `menu_price`, `branch_info`, `recommendation_request`, `out_of_scope_question`), latih classifier `LinearSVC` terpisah, dan evaluasi pada held-out test.
- **Dependensi:** Data kueri pelanggan aktual atau kurasi dataset intent berlabel.
- **Kebutuhan API Key:** Tidak.
- **Koordinasi Tim:** Ya (DS / log chat Full-Stack).
- **Tingkat Kesulitan:** Sedang–Tinggi | **Prioritas:** **P4**.

### 9. `SQ11` — Integrasi Kanal WhatsApp atau Telegram (`Belum terpenuhi`)
- **Alasan:** Belum ada webhook/bot Telegram maupun WhatsApp Cloud API.
- **Pekerjaan Minimum:** Buat adapter webhook sederhana (mis. Telegram Bot API via `python-telegram-bot` atau endpoint webhook FastAPI) yang meneruskan pesan ke `POST /api/v1/chat`.
- **Dependensi:** `MQ07` (FastAPI online / HTTPS webhook URL).
- **Kebutuhan API Key:** Ya (Telegram Bot Token / Meta WhatsApp Cloud Token).
- **Koordinasi Tim:** Ya (Full-Stack / PIC Kopilogi untuk akun bisnis resmi).
- **Tingkat Kesulitan:** Tinggi | **Prioritas:** **P4**.
