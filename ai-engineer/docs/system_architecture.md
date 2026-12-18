# System Architecture — Kopilogi AI Engineering

Dokumen ini memvisualisasikan arsitektur lengkap sistem AI **Kopilogi** yang memisahkan alur persiapan data/pelatihan (*offline*) dan alur pelayanan permintaan (*online serving*).

## 1. Overall Architecture

```mermaid
flowchart TB
    DS["Data Science Sources (data/source/ & knowledge_base/)"] --> PREP["Preprocessing & KB Builder"]
    PREP --> ML["ML Pipeline (LinearSVC + MenuRecommender)"]
    PREP --> RAG["Hybrid RAG (BM25 + Dense Embedding + RRF)"]
    ML --> API["FastAPI Service (src/api/main.py)"]
    RAG --> API
    API --> BE["Next.js Backend / Server-Side"]
    BE --> FE["Frontend & Admin Dashboard"]
```

## 2. Data Processing & Machine Learning Pipeline

```mermaid
flowchart LR
    RAW["menus_clean.csv (183 baris, 20 kategori)"] --> NORM["normalize_key() -> 114 nama unik"]
    NORM --> AMB["Isolasi 12 Menu Ambigu (30 baris)"]
    NORM --> CONS["102 Produk Konsisten (19 kategori)"]
    CONS --> RARE["Isolasi 11 Kategori < 5 (32 produk)"]
    CONS --> CLEAN["70 Produk Bersih (8 kategori)"]
    CLEAN --> SPLIT["Stratified Split (56 train / 14 test)"]
    SPLIT --> PIPE["Pipeline(TF-IDF + LinearSVC C=0.1)"]
    PIPE --> ART["menu_category_classifier.joblib"]
```

## 3. Recommendation Pipeline (Refined Phase 3.8)

```mermaid
flowchart LR
    CAT["menus_clean.csv (183 record, 3 cabang)"] --> MAP["derive_product_type() (Opieun -> snack)"]
    MAP --> FILT["Filter Cabang + Self-Exclusion + Kompatibilitas Tipe"]
    FILT --> COS["Word TF-IDF (ngram 1,2) + Cosine Similarity"]
    COS --> TOPK["Top-K=3 (tanpa paksa jika kandidat kurang)"]
```

## 4. Hybrid RAG Pipeline (Phase 4)

```mermaid
flowchart LR
    Q["Query Pelanggan + branch_id"] --> INJ{"Prompt Injection?"}
    INJ -- Ya --> BLK["Blokir (guardrail_blocked)"]
    INJ -- Tidak --> INT["Intent Router & Filter (branch_id, max_budget, negasi)"]
    INT --> RET["BM25 / Dense / Hybrid RRF + Structured Lookup"]
    RET --> LLM{"Live LLM Tersedia?"}
    LLM -- Ya --> GEN["Gemini / Ollama + validate_response()"]
    LLM -- Tidak / Gagal --> FALL["Retrieval-Only Deterministic Fallback"]
```

## 5. API Request Sequence & Full-Stack Integration

```mermaid
sequenceDiagram
    participant Admin as Admin / Customer (Browser)
    participant Next as Next.js Server-Side
    participant API as FastAPI AI Service (127.0.0.1:8000)
    participant DB as MongoDB

    Admin->>Next: Input menu baru / pertanyaan chat
    Next->>API: POST /api/v1/classify atau /recommend atau /chat
    API-->>Next: JSON response (manual_review_required=true / answer / sources)
    Next-->>Admin: Tampilkan saran kategori / rekomendasi / jawaban
    Admin->>Next: Konfirmasi & Simpan menu
    Next->>DB: Simpan data resmi terverifikasi
```
