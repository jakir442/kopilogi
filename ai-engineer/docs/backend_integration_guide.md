# Backend & Full-Stack Integration Guide — Kopilogi AI Service

Panduan ini ditujukan bagi tim **Full-Stack Developer** untuk menghubungkan aplikasi **Next.js + MongoDB** dengan layanan **FastAPI AI Service** (`ai-engineer/src/api/`).

> **Status Integrasi:** Pengujian kontrak & HTTP smoke test lokal **PASS** (`27/27` tests, `9/9` endpoints `200 OK`), sedangkan integrasi langsung dengan server Next.js/MongoDB tim Full-Stack berstatus **`NOT TESTED`** (server Full-Stack belum tersedia di workspace AE).

---

## 1. Menjalankan FastAPI Secara Lokal
- **Base URL:** `http://127.0.0.1:8000`
- **API Version Prefix:** `/api/v1`
```powershell
cd ai-engineer
..\.venv\Scripts\python.exe -m uvicorn src.api.main:app --host 127.0.0.1 --port 8000
```

## 2. Environment Variables & Keamanan
- Konfigurasi di Next.js server-side (`.env.local` pada repo Next.js):
  - `AI_SERVICE_URL=http://127.0.0.1:8000`
  - `AI_SERVICE_KEY=` *(opsional; isi sama dengan `API_SERVICE_KEY` pada `.env` FastAPI jika autentikasi header `X-API-Key` diaktifkan)*
- **Peringatan Keamanan:** **DILARANG** menaruh `AI_SERVICE_KEY` atau `GEMINI_API_KEY` pada kode *client-side* browser maupun variabel `NEXT_PUBLIC_*`. Seluruh pemanggilan ke FastAPI wajib dilakukan melalui **Next.js Server Actions / Route Handlers** (*server-side*).

## 3. Mapping ID, Kategori, & Aturan Data
1. **Branch & Menu ID:** Gunakan `branch_id` (`BR001`, `BR002`, `BR003`) dan `menu_id` (`M001`–`M183`) sesuai `data/source/menus_clean.csv` & `branches_clean.csv`.
2. **20 Kategori Katalog vs 8 Kelas Classifier:** Katalog memiliki `20` kategori (`GET /api/v1/categories`), sedangkan model klasifikasi saat ini hanya menyarankan `8` kategori (`manual_review_required: true`). Admin wajib tetap bisa memilih kategori secara manual dari `20` kategori.
3. **Status Stok (`availability_status: "unknown"`):** Jangan mengubah `unknown` menjadi `false` atau `"habis"`.
4. **Timeout & Fallback:** Gunakan timeout `10000 ms` (`10s`) pada pemanggilan Next.js → FastAPI. Jika FastAPI mati atau timeout, UI Admin tetap harus mengizinkan simpan menu manual dan UI Chat menampilkan pesan fallback ramah.

## 4. TypeScript Interfaces & Contoh Next.js Server-Side

```typescript
export interface ClassifyRequest {
  menu_name: string;
  description?: string;
}

export interface ClassifyResponse {
  success: boolean;
  data: {
    menu_name: string;
    predicted_category_suggestion: string | null;
    manual_review_required: boolean;
    input_status: "valid" | "empty_input" | "no_known_tokens";
    warning: string | null;
    supported_categories: string[];
  };
}

export interface RecommendRequest {
  menu_id?: string;
  menu_name?: string;
  branch_id: string;
  top_k?: number;
}

export interface ChatRequest {
  query: string;
  branch_id?: string | null;
  top_k?: number;
}
```

**Contoh Next.js Server-Side (`fetch`):**
```typescript
export async function suggestMenuCategory(payload: ClassifyRequest): Promise<ClassifyResponse | null> {
  const baseUrl = process.env.AI_SERVICE_URL ?? "http://127.0.0.1:8000";
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.AI_SERVICE_KEY) {
    headers["X-API-Key"] = process.env.AI_SERVICE_KEY;
  }

  const res = await fetch(`${baseUrl}/api/v1/classify`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });
  if (!res.ok) return null; // Fallback ke pemilihan kategori manual di UI
  return res.json();
}
```

**Contoh Python `requests`:**
```python
import requests

res = requests.post(
    "http://127.0.0.1:8000/api/v1/chat",
    json={"query": "Saya ingin minuman dengan budget 30000", "branch_id": "BR001", "top_k": 3},
    timeout=10,
)
print(res.status_code, res.json())
```

**Postman:** Impor `artifacts/experiments/phase_5/postman_collection.json` dan `postman_environment.json` (`base_url = http://127.0.0.1:8000`). Lihat [api_contract.md](api_contract.md) untuk daftar lengkap kode error (`400`, `404`, `422`, `500`, `503`).
