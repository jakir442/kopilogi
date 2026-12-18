# Phase 5 — FastAPI, ML Integration & Generative AI Service

Dokumen ini menjelaskan implementasi layanan REST API **FastAPI** pada `ai-engineer/src/api/`, cara menjalankan server di Windows PowerShell, hasil pengujian, dan panduan integrasi Backend/Frontend.

---

## 1. Arsitektur (`src/api/`)
- **`main.py`:** Inisialisasi FastAPI dengan `lifespan` (memuat `MenuCategoryPredictor`, `MenuRecommender`, dan `KopilogiAssistant` satu kali saat startup), CORS allowlist (`allow_credentials=False`), middleware `X-Request-ID`, dan centralized exception handlers.
- **`config.py` & `dependencies.py`:** Konfigurasi terpusat (`APISettings.from_env()`) serta optional service-to-service header `X-API-Key` jika `API_SERVICE_KEY` diisi.
- **`routes/` & `services/`:** Pemisahan jelas antara routing HTTP (`health.py`, `classification.py`, `recommendation.py`, `chat.py`, `catalog.py`) dan service wrapper (`classification_service.py`, `recommendation_service.py`, `chat_service.py`).

## 2. Cara Menjalankan Server (Windows PowerShell)
```powershell
cd ai-engineer
Copy-Item .env.example .env   # Opsional, sesuaikan jika memakai Gemini/Ollama
..\.venv\Scripts\python.exe -m uvicorn src.api.main:app --host 127.0.0.1 --port 8000
```
- Swagger UI: `http://127.0.0.1:8000/docs`
- OpenAPI JSON: `http://127.0.0.1:8000/openapi.json` (ekspor statis tersedia di `artifacts/experiments/phase_5/openapi.json`, Postman v2.1 di `postman_collection.json` & `postman_environment.json`).

## 3. Contoh Integrasi

**JavaScript `fetch` (Frontend / Next.js Backend):**
```javascript
const res = await fetch("http://127.0.0.1:8000/api/v1/classify", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ menu_name: "Smoky Chicken Rice", description: "Nasi dengan ayam panggang" }),
});
const payload = await res.json();
```

**Python `requests`:**
```python
import requests
resp = requests.post(
    "http://127.0.0.1:8000/api/v1/recommend",
    json={"menu_id": "M050", "branch_id": "BR001", "top_k": 3},
    timeout=10,
)
print(resp.json())
```

## 4. Hasil Pengujian & Benchmark Lokal
- **Automated Tests:** `27/27` tests lulus (`tests/test_api.py`, `test_rag.py`, `test_recommendation.py`, `test_inference.py`, `test_preprocessing.py`).
- **HTTP Smoke Test (Uvicorn Lokal):** `9/9` endpoint (`GET /docs`, `/openapi.json`, `/health`, `/ready`, `/api/v1/branches`, `/api/v1/categories`, `POST /api/v1/classify`, `/recommend`, `/chat`) mengembalikan `200 OK`; startup time `3.412 s`.
- **Benchmark Lokal (15 runs/endpoint, `0.0` error rate):**
  - `/api/v1/classify`: mean `231.96 ms`, median `225.01 ms`, P95 `268.34 ms`
  - `/api/v1/recommend`: mean `245.59 ms`, median `248.15 ms`, P95 `296.77 ms`
  - `/api/v1/chat` (`retrieval_only`): mean `215.97 ms`, median `209.11 ms`, P95 `249.64 ms`
- **Status Live LLM:** **`NOT TESTED`** (berjalan dengan fallback `retrieval_only`; perilaku Gemini mock sukses & timeout fallback teruji di `tests/test_api.py`).
