# API Service (FastAPI)

> **Status:** **Implemented (Phase 5)** — Layanan FastAPI tersedia di [src/api/main.py](../src/api/main.py) (mode `retrieval_only`; Live LLM `NOT TESTED`).

## Cara Menjalankan di Windows PowerShell
```powershell
cd ai-engineer
..\.venv\Scripts\python.exe -m uvicorn src.api.main:app --host 127.0.0.1 --port 8000
```

## Referensi
- Dokumentasi lengkap & contoh integrasi: [docs/phase_5_fastapi_integration.md](../docs/phase_5_fastapi_integration.md)
- Kontrak API: [docs/api_contract.md](../docs/api_contract.md)
- Artefak pengujian & Postman Collection: [artifacts/experiments/phase_5/](../artifacts/experiments/phase_5/)
