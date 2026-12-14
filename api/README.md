# API Service (FastAPI)

> **Status:** Belum diimplementasikan (**TODO**).

Folder ini disiapkan untuk layanan REST API berbasis FastAPI yang akan menjembatani backend website Kopilogi dengan model AI di `artifacts/models/` melalui modul inferensi di `src/inference/`.

## Rencana Struktur Pengembangan

Saat pengembangan API dimulai, struktur yang direncanakan:

```text
api/
├── main.py         # Entrypoint FastAPI & healthcheck
├── routes/         # Endpoint routing (mis. /predict-category)
├── schemas/        # Pydantic request/response schemas
└── services/       # Pemanggilan MenuCategoryPredictor dari src/inference/
```

## Referensi

- Rancangan kontrak API: [docs/api_contract.md](../docs/api_contract.md)
- Panduan integrasi Full-stack: [docs/integration_guide.md](../docs/integration_guide.md)
- Wrapper inferensi yang sudah tersedia: [src/inference/category_predictor.py](../src/inference/category_predictor.py)
