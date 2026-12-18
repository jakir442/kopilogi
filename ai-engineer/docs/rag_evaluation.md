# RAG Evaluation — Kopilogi AI Engineering

Dokumen ini merangkum evaluasi sistem *Hybrid RAG* berdasarkan artefak aktual Phase 4 (`artifacts/experiments/phase_4/`) dan uji ringan `SQ08` Phase 6 (`artifacts/experiments/phase_6/sq08_out_of_scope_10.csv`).

## 1. Sumber Pengetahuan (`kopilogi_kb.jsonl` — `245` Dokumen)
- `menu` (`183` dari `menus_clean.csv` dengan koreksi turunan `Opieun` → `snack`), `branch` (`3`), `general_information` (`9`), `business_faq` (`26` dari `faq_dataset.json`, status `draft`), `website_feature` (`6`), `website_guide` (`6`), `website_faq` (`12`).
- **Catatan Teknologi:** Indeks vektor saat ini menggunakan `tfidf_svd_fallback` (NumPy `.npz`), **bukan** `intfloat/multilingual-e5-small` maupun vector database terpisah (seperti ChromaDB/FAISS).

## 2. Perbandingan Retrieval (`31` Kueri Ground Truth, `K=3`)

| Retrieval Mode | Hit@3 | Precision@3 | Recall@3 | MRR | nDCG@3 | Branch Violation | Empty Rate | Avg Latency |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **`bm25`** | **`0.5806`** | **`0.2043`** | **`0.5699`** | **`0.4570`** | **`0.4813`** | `0.0` | `0.0` | `0.270 ms` |
| `dense` (`tfidf_svd_fallback`) | `0.5161` | `0.1828` | `0.5054` | `0.4086` | `0.4267` | `0.0` | `0.0` | `2.815 ms` |
| `hybrid` (RRF `k=60`) | `0.5484` | `0.1935` | `0.5376` | `0.4355` | `0.4547` | `0.0` | `0.0` | `12.028 ms` |

- **Mengapa `Precision@3` berkisar `0.18`–`0.20`?** Sebagian besar kueri uji hanya memiliki `1` dokumen *ground truth* relevan (`1/3 = 0.3333` maksimum).
- **Orkestrasi (`52` kueri):** `52/52 (100%)` *intent routing* sesuai aturan, `0` pelanggaran harga/budget.

## 3. Uji Luar Konteks (`SQ08` — `10` Pertanyaan, Mode `bm25` + `retrieval_only`)
- `OOS-01` s.d. `OOS-08` (cuaca, Python, bitcoin, presiden, sepak bola, saham, integral, politik) ditolak langsung oleh `out_of_scope_question`.
- `OOS-09` (*kurs dollar*) dan `OOS-10` (*resep rendang*) masuk intent menu lalu ditolak aman karena `insufficient_evidence` (`10/10` tidak menjawab di luar Kopilogi).

## 4. Keterbatasan & Komponen `NOT TESTED`
- **Live LLM API (Gemini / Ollama):** **`NOT TESTED`** — seluruh evaluasi di atas berjalan dalam mode `retrieval_only`.
- **Embedding `intfloat/multilingual-e5-small`:** **`NOT TESTED`** pada evaluasi retrieval (dihentikan sesuai pembatalan tugas berat Phase 6).
