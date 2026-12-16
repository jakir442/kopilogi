# API Contract (Rancangan)

> **Status:** Draft rancangan untuk fase pengembangan `api/` (**TODO** — belum ada endpoint FastAPI yang diimplementasikan).

Dokumen ini menjadi acuan kontrak komunikasi antara Backend Website Kopilogi dan Layanan AI.

## 1. Health Check (Rencana)

- **Method & Path:** `GET /health`
- **Response (`200 OK`):**

```json
{
  "status": "ok",
  "model_loaded": true,
  "model_name": "Linear SVM"
}
```

## 2. Saran Kategori Menu (Rencana)

- **Method & Path:** `POST /api/v1/predict-category`
- **Request Body:**

```json
{
  "menu_name": "Smoky Chicken Rice",
  "description": "Nasi dengan ayam berbumbu smoky dan saus gurih."
}
```

- **Response (`200 OK`):**

```json
{
  "menu_name": "Smoky Chicken Rice",
  "predicted_category_suggestion": "Nasi",
  "manual_review_required": true,
  "supported_categories": [
    "Bites & Fries",
    "Es Kopilogi",
    "Freefrapp",
    "Indomie Series",
    "Mocktail Shaken",
    "Nasi",
    "Opieun",
    "Pasta"
  ]
}
```

## 3. Catatan Kontrak

- `manual_review_required` selalu bernilai `true` karena saran model tidak boleh disimpan otomatis tanpa persetujuan Admin.
- Jika input kosong atau layanan AI mengalami timeout, Backend harus tetap mengizinkan Admin memilih kategori secara manual.
