"""Knowledge base preparation, validation, and chunking for Kopilogi Hybrid RAG."""

from __future__ import annotations

import csv
import hashlib
import json
import re
from pathlib import Path
from typing import Any

from src.inference.menu_recommender import derive_product_type

AE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_KB_OUT_DIR = AE_ROOT / "artifacts/experiments/phase_4/knowledge_base"


def normalize_whitespace(text: Any) -> str:
    """Normalize whitespace and handle None/NaN values cleanly."""
    if text is None:
        return ""
    s = str(text).strip()
    if s.lower() == "nan":
        return ""
    return re.sub(r"\s+", " ", s)


def chunk_text(text: str, chunk_size: int = 800, chunk_overlap: int = 120) -> list[str]:
    """Split long text into overlapping chunks; keep short texts intact."""
    clean = normalize_whitespace(text)
    if not clean or len(clean) <= chunk_size:
        return [clean] if clean else []
    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap harus lebih kecil dari chunk_size.")

    chunks: list[str] = []
    start = 0
    while start < len(clean):
        end = min(len(clean), start + chunk_size)
        chunks.append(clean[start:end].strip())
        if end >= len(clean):
            break
        start = end - chunk_overlap
    return chunks


def _read_csv_rows(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def _read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8-sig"))


def build_knowledge_base(
    ae_root: str | Path = AE_ROOT,
    chunk_size: int = 800,
    chunk_overlap: int = 120,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Build validated, deduplicated knowledge base documents from canonical DS sources."""
    root = Path(ae_root)
    menus_path = root / "data/source/menus_clean.csv"
    branches_path = root / "data/source/branches_clean.csv"
    geninfo_path = root / "data/source/general_information_clean.csv"
    faq_path = root / "data/knowledge_base/faq/faq_dataset.json"
    website_path = root / "data/knowledge_base/json/website_kopilogi.json"

    for p in (menus_path, branches_path, geninfo_path, faq_path, website_path):
        if not p.exists():
            raise FileNotFoundError(f"Sumber knowledge base tidak ditemukan: {p}")

    branches_rows = _read_csv_rows(branches_path)
    branch_map = {r["branch_id"].strip(): r for r in branches_rows}
    menus_rows = _read_csv_rows(menus_path)
    geninfo_rows = _read_csv_rows(geninfo_path)
    faq_items = _read_json(faq_path)
    website_data = _read_json(website_path)

    raw_docs: list[dict[str, Any]] = []

    # 1. Menu documents (1 product per branch = 1 primary document)
    for r in menus_rows:
        menu_id = normalize_whitespace(r.get("menu_id"))
        branch_id = normalize_whitespace(r.get("branch_id"))
        menu_name = normalize_whitespace(r.get("menu_name"))
        category = normalize_whitespace(r.get("category"))
        desc = normalize_whitespace(r.get("description"))
        price_str = normalize_whitespace(r.get("price"))
        if not menu_id or not branch_id or not menu_name:
            raise ValueError(f"Metadata wajib menu kosong pada record: {r}")
        price = float(price_str)
        if price <= 0:
            raise ValueError(f"Harga menu tidak valid ({price}) pada {menu_id}")

        b_info = branch_map.get(branch_id, {})
        branch_name = normalize_whitespace(b_info.get("branch_name")) or branch_id
        product_type = derive_product_type(category, normalize_whitespace(r.get("category_group")))
        avail_raw = normalize_whitespace(r.get("is_available"))
        availability = "unknown" if not avail_raw else avail_raw.lower()
        currency = normalize_whitespace(r.get("currency")) or "IDR"

        content = (
            f"Menu {menu_name} ({menu_id}) di cabang {branch_name} ({branch_id}). "
            f"Kategori: {category} (kelompok produk: {product_type}). "
            f"Harga: Rp{int(price):,} {currency}. "
            f"Deskripsi: {desc} "
            f"Ketersediaan stok: {availability}."
        )
        raw_docs.append({
            "document_id": f"MENU::{branch_id}::{menu_id}",
            "document_type": "menu",
            "menu_id": menu_id,
            "menu_name": menu_name,
            "branch_id": branch_id,
            "branch_name": branch_name,
            "category": category,
            "product_type": product_type,
            "description": desc,
            "price": price,
            "currency": currency,
            "availability_status": availability,
            "source_reference": "data/source/menus_clean.csv",
            "verification_status": normalize_whitespace(r.get("verification_status")) or "source_checked",
            "content": content,
        })

    # 2. Branch documents
    for b in branches_rows:
        bid = normalize_whitespace(b.get("branch_id"))
        bname = normalize_whitespace(b.get("branch_name"))
        content = (
            f"Cabang {bname} ({bid}) berlokasi di {normalize_whitespace(b.get('address'))}, "
            f"kota {normalize_whitespace(b.get('city'))}. "
            f"Jam operasional: {normalize_whitespace(b.get('opening_time'))} - {normalize_whitespace(b.get('closing_time'))}. "
            f"Kontak: {normalize_whitespace(b.get('phone'))}. "
            f"Fasilitas: {normalize_whitespace(b.get('facilities'))}. "
            f"Maps: {normalize_whitespace(b.get('google_maps_url'))}. "
            f"GoFood: {normalize_whitespace(b.get('gofood_url'))}. "
            f"GrabFood: {normalize_whitespace(b.get('grabfood_url'))}."
        )
        raw_docs.append({
            "document_id": f"BRANCH::{bid}",
            "document_type": "branch",
            "menu_id": None,
            "menu_name": None,
            "branch_id": bid,
            "branch_name": bname,
            "category": "branch_information",
            "product_type": "branch",
            "description": normalize_whitespace(b.get("address")),
            "price": None,
            "currency": None,
            "availability_status": "active" if normalize_whitespace(b.get("is_active")).lower() == "true" else "unknown",
            "source_reference": "data/source/branches_clean.csv",
            "verification_status": normalize_whitespace(b.get("verification_status")) or "verified_pic",
            "content": content,
        })

    # 3. General information documents
    for g in geninfo_rows:
        iid = normalize_whitespace(g.get("info_id"))
        title = normalize_whitespace(g.get("title"))
        body = normalize_whitespace(g.get("content"))
        raw_docs.append({
            "document_id": f"GENINFO::{iid}",
            "document_type": "general_information",
            "menu_id": None,
            "menu_name": None,
            "branch_id": None,
            "branch_name": None,
            "category": normalize_whitespace(g.get("info_key")) or "general",
            "product_type": "general",
            "description": title,
            "price": None,
            "currency": None,
            "availability_status": "not_applicable",
            "source_reference": f"data/source/general_information_clean.csv#{iid}",
            "verification_status": normalize_whitespace(g.get("verification_status")) or "verified_pic",
            "content": f"{title}: {body}",
        })

    # 4. Canonical Business FAQ (26 items from faq_dataset.json)
    for fitem in faq_items:
        fid = normalize_whitespace(fitem.get("faq_id"))
        bid = normalize_whitespace(fitem.get("branch_id")) or None
        bname = normalize_whitespace(branch_map[bid]["branch_name"]) if bid and bid in branch_map else None
        q = normalize_whitespace(fitem.get("question"))
        a = normalize_whitespace(fitem.get("answer"))
        raw_docs.append({
            "document_id": f"FAQ::{fid}",
            "document_type": "business_faq",
            "menu_id": None,
            "menu_name": None,
            "branch_id": bid,
            "branch_name": bname,
            "category": normalize_whitespace(fitem.get("intent")) or "faq",
            "product_type": "faq",
            "description": q,
            "price": None,
            "currency": None,
            "availability_status": "not_applicable",
            "source_reference": f"data/knowledge_base/faq/faq_dataset.json#{fid}",
            "verification_status": normalize_whitespace(fitem.get("verification_status")) or "verified_pic",
            "publication_status": normalize_whitespace(fitem.get("publication_status")) or "draft",
            "content": f"Pertanyaan: {q} Jawaban: {a}",
        })

    # 5. Canonical Website KB (features, guides, faq from website_kopilogi.json)
    for feat in website_data.get("features", []):
        fid = normalize_whitespace(feat.get("feature_id"))
        fname = normalize_whitespace(feat.get("feature_name"))
        route = normalize_whitespace(feat.get("route"))
        fdesc = normalize_whitespace(feat.get("description"))
        raw_docs.append({
            "document_id": f"WEB_FEATURE::{fid}",
            "document_type": "website_feature",
            "menu_id": None,
            "menu_name": None,
            "branch_id": None,
            "branch_name": None,
            "category": "website_feature",
            "product_type": "website",
            "description": fname,
            "price": None,
            "currency": None,
            "availability_status": "not_applicable",
            "source_reference": f"data/knowledge_base/json/website_kopilogi.json#{fid}",
            "verification_status": normalize_whitespace(feat.get("verification_status")) or "code_reviewed",
            "content": f"Fitur Website {fname} (rute {route}): {fdesc}",
        })

    for guide in website_data.get("guides", []):
        gid = normalize_whitespace(guide.get("guide_id"))
        q = normalize_whitespace(guide.get("question"))
        a = normalize_whitespace(guide.get("answer"))
        steps = " ".join(normalize_whitespace(s) for s in guide.get("steps", []))
        raw_docs.append({
            "document_id": f"WEB_GUIDE::{gid}",
            "document_type": "website_guide",
            "menu_id": None,
            "menu_name": None,
            "branch_id": None,
            "branch_name": None,
            "category": "website_guide",
            "product_type": "website",
            "description": q,
            "price": None,
            "currency": None,
            "availability_status": "not_applicable",
            "source_reference": f"data/knowledge_base/json/website_kopilogi.json#{gid}",
            "verification_status": normalize_whitespace(guide.get("verification_status")) or "code_reviewed",
            "content": f"Panduan Website: {q} {a} Langkah: {steps}".strip(),
        })

    for wfaq in website_data.get("faq", []):
        wfid = normalize_whitespace(wfaq.get("faq_id"))
        q = normalize_whitespace(wfaq.get("question"))
        a = normalize_whitespace(wfaq.get("answer"))
        raw_docs.append({
            "document_id": f"WEB_FAQ::{wfid}",
            "document_type": "website_faq",
            "menu_id": None,
            "menu_name": None,
            "branch_id": None,
            "branch_name": None,
            "category": normalize_whitespace(wfaq.get("intent")) or "website_faq",
            "product_type": "website",
            "description": q,
            "price": None,
            "currency": None,
            "availability_status": "not_applicable",
            "source_reference": f"data/knowledge_base/json/website_kopilogi.json#{wfid}",
            "verification_status": normalize_whitespace(wfaq.get("verification_status")) or "code_reviewed",
            "publication_status": normalize_whitespace(wfaq.get("publication_status")) or "draft",
            "content": f"FAQ Website: {q} Jawaban: {a}",
        })

    # Chunk long documents if needed & validate unique document_id
    final_docs: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    for doc in raw_docs:
        content = doc["content"]
        if not content:
            raise ValueError(f"Konten dokumen kosong: {doc['document_id']}")
        pieces = chunk_text(content, chunk_size=chunk_size, chunk_overlap=chunk_overlap)
        for idx, piece in enumerate(pieces):
            d = dict(doc)
            if len(pieces) > 1:
                d["parent_document_id"] = doc["document_id"]
                d["document_id"] = f"{doc['document_id']}#chunk{idx}"
            d["content"] = piece
            if d["document_id"] in seen_ids:
                raise ValueError(f"Duplicate document_id terdeteksi: {d['document_id']}")
            seen_ids.add(d["document_id"])
            final_docs.append(d)

    type_counts: dict[str, int] = {}
    for d in final_docs:
        type_counts[d["document_type"]] = type_counts.get(d["document_type"], 0) + 1

    checksum = hashlib.sha256(
        "\n".join(f"{d['document_id']}|{d['content']}" for d in final_docs).encode("utf-8")
    ).hexdigest()

    stats = {
        "total_documents": len(final_docs),
        "by_document_type": type_counts,
        "dataset_checksum": checksum,
        "chunk_size": chunk_size,
        "chunk_overlap": chunk_overlap,
    }
    return final_docs, stats


def save_knowledge_base(
    docs: list[dict[str, Any]],
    stats: dict[str, Any],
    out_dir: str | Path = DEFAULT_KB_OUT_DIR,
) -> tuple[Path, Path]:
    """Persist built knowledge base documents (JSONL) and summary stats (JSON)."""
    target = Path(out_dir)
    target.mkdir(parents=True, exist_ok=True)
    kb_file = target / "kopilogi_kb.jsonl"
    stats_file = target / "kb_stats.json"

    with kb_file.open("w", encoding="utf-8") as f:
        for d in docs:
            f.write(json.dumps(d, ensure_ascii=False) + "\n")
    stats_file.write_text(json.dumps(stats, ensure_ascii=False, indent=2), encoding="utf-8")
    return kb_file, stats_file


def load_knowledge_base(kb_path: str | Path = DEFAULT_KB_OUT_DIR / "kopilogi_kb.jsonl") -> list[dict[str, Any]]:
    """Load persisted JSONL knowledge base."""
    path = Path(kb_path)
    with path.open("r", encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]
