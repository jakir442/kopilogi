# API Contract — Kopilogi AI Service (`v1.0.0`)

Dokumen ini mendefinisikan kontrak REST API aktual pada `ai-engineer/src/api/` untuk integrasi dengan Backend dan Frontend Kopilogi.

**Base URL Lokal:** `http://127.0.0.1:8000` | **OpenAPI Schema:** `artifacts/experiments/phase_5/openapi.json`

## 1. Health & Readiness

- `GET /` & `GET /health` → `200 OK`: `{"status": "healthy", "service": "Kopilogi AI Service", "environment": "development"}`
- `GET /ready` → `200 OK` (atau `503` jika layanan inti belum siap):

```json
{
  "status": "ready",
  "classification": "available",
  "recommendation": "available",
  "knowledge_base": "available",
  "retrieval_backend": "bm25",
  "embedding_backend": "tfidf_svd_fallback",
  "generation_mode": "retrieval_only",
  "live_llm_available": false
}
```

## 2. Classification (`POST /api/v1/classify`)

- **Request:** `{"menu_name": "Smoky Chicken Rice", "description": "Nasi dengan ayam panggang"}`
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "menu_name": "Smoky Chicken Rice",
      "predicted_category_suggestion": "Nasi",
      "manual_review_required": true,
      "input_status": "valid",
      "warning": null,
      "supported_categories": ["Bites & Fries", "Es Kopilogi", "Freefrapp", "Indomie Series", "Mocktail Shaken", "Nasi", "Opieun", "Pasta"]
    }
  }
  ```

## 3. Recommendation (`POST /api/v1/recommend`)

- **Request:** `{"menu_id": "M050", "branch_id": "BR001", "top_k": 3}` (menggunakan `method="word"`, `refined=True`)
- **Response (`200 OK`):** `success: true`, `data.query_menu`, `data.returned_count`, `data.insufficient_candidates`, `data.recommendations[]` (masing-masing memuat `menu_id`, `menu_name`, `category`, `product_type`, `price`, `currency`, `branch_id`, `similarity_score`, `availability_status: "unknown"`).

## 4. AI Assistant (`POST /api/v1/chat`)

- **Request:** `{"query": "Saya ingin minuman dengan budget 30000", "branch_id": "BR001", "top_k": 3}`
- **Response (`200 OK`):** `success: true`, `data` (`answer`, `intent`, `branch_id`, `recommended_menus`, `sources`, `retrieval_method`, `generation_mode`, `needs_clarification`, `warnings`).

## 5. Catalog Support (Read-Only)

- `GET /api/v1/branches` — `3` cabang aktif (`BR001`, `BR002`, `BR003`).
- `GET /api/v1/categories` — Membedakan `20` kategori katalog dengan `8` kategori classifier.
- `GET /api/v1/menus` — Filter `branch_id`, `category`, `product_type`, `min_price`, `max_price`, `search`, `page`, `page_size`.
- `GET /api/v1/menus/{menu_id}` — Detail 1 menu (`404` jika tidak ditemukan).

## 6. HTTP Status Codes & Error Schema

- `200`: Berhasil | `400`: Input bisnis tidak valid (`MENU_BRANCH_MISMATCH`, `AMBIGUOUS_MENU`) | `404`: Resource tidak ditemukan (`MENU_NOT_FOUND`, `BRANCH_NOT_FOUND`) | `422`: Schema validation error | `500`: Internal error | `503`: Service unavailable.
- Format Error: `{"success": false, "error": {"code": "...", "message": "...", "request_id": "..."}}`.
