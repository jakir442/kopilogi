# Local Setup Guide — Kopilogi AI Engineer

Panduan ini khusus untuk menjalankan seluruh komponen AI Engineer di **Windows PowerShell** menggunakan virtual environment **`.venv`** lokal.

## 1. Prasyarat
- Python `3.11.x`
- Virtual environment `.venv` pada root repositori (`kopilogi/.venv`)

## 2. Instalasi Dependency
```powershell
cd ai-engineer
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
```
*(Untuk mengaktifkan embedding CPU `intfloat/multilingual-e5-small` dan SDK `google-genai`, instal CPU PyTorch terlebih dahulu agar hemat ruang disk:)*
```powershell
..\.venv\Scripts\python.exe -m pip install torch --index-url https://download.pytorch.org/whl/cpu
..\.venv\Scripts\python.exe -m pip install sentence-transformers google-genai
```

## 3. Konfigurasi `.env`
```powershell
Copy-Item .env.example .env
```
Sesuaikan nilai di `.env` jika ingin mengaktifkan `GEMINI_API_KEY` (`LLM_PROVIDER=gemini`) atau Ollama lokal (`LLM_PROVIDER=ollama`). Secara default (`LLM_PROVIDER=retrieval_only`), seluruh fitur berjalan tanpa API key.

## 4. Menjalankan Unit & Integration Tests
```powershell
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

## 5. Menjalankan FastAPI Server
```powershell
..\.venv\Scripts\python.exe -m uvicorn src.api.main:app --host 127.0.0.1 --port 8000
```
Akses Swagger UI di `http://127.0.0.1:8000/docs`.

## 6. Menjalankan Validasi Live LLM (Opsional)
```powershell
# Dry-run tanpa mengirim request
..\.venv\Scripts\python.exe scripts/validate_live_llm.py

# Live request (hanya jika GEMINI_API_KEY atau Ollama sudah aktif)
..\.venv\Scripts\python.exe scripts/validate_live_llm.py --live
```
