"""Persistent dense embedding index with checksum validation and CPU fallback."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize

AE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_EMBED_DIR = AE_ROOT / "artifacts/experiments/phase_4/embeddings"
DEFAULT_E5_MODEL = "intfloat/multilingual-e5-small"


class EmbeddingIndex:
    """Manages persistent normalized embeddings for Kopilogi KB documents."""

    def __init__(
        self,
        index_dir: str | Path = DEFAULT_EMBED_DIR,
        model_name: str = DEFAULT_E5_MODEL,
        prefer_sentence_transformer: bool = True,
    ) -> None:
        self.index_dir = Path(index_dir)
        self.model_name = model_name
        self.prefer_sentence_transformer = prefer_sentence_transformer
        self.vectors: np.ndarray | None = None
        self.doc_ids: list[str] = []
        self.metadata: dict[str, Any] = {}
        self._st_model: Any = None
        self._fallback_vec: TfidfVectorizer | None = None
        self._fallback_svd: TruncatedSVD | None = None

    @property
    def vectors_path(self) -> Path:
        return self.index_dir / "kb_embeddings.npz"

    @property
    def meta_path(self) -> Path:
        return self.index_dir / "embedding_metadata.json"

    @property
    def fallback_path(self) -> Path:
        return self.index_dir / "tfidf_svd_encoder.joblib"

    def _try_load_sentence_transformer(self) -> Any:
        if not self.prefer_sentence_transformer:
            return None
        if self._st_model is not None:
            return self._st_model
        try:
            from sentence_transformers import SentenceTransformer

            self._st_model = SentenceTransformer(self.model_name, device="cpu")
            return self._st_model
        except Exception:
            return None

    def is_stale(self, dataset_checksum: str) -> bool:
        """Return True if index does not exist or checksum mismatches dataset."""
        if not self.vectors_path.exists() or not self.meta_path.exists():
            return True
        try:
            meta = json.loads(self.meta_path.read_text(encoding="utf-8"))
            return meta.get("dataset_checksum") != dataset_checksum
        except Exception:
            return True

    def build(
        self,
        docs: list[dict[str, Any]],
        dataset_checksum: str,
        batch_size: int = 32,
        force_rebuild: bool = False,
    ) -> dict[str, Any]:
        """Build or load persistent normalized embedding index."""
        if not force_rebuild and not self.is_stale(dataset_checksum):
            self.load()
            return self.metadata

        self.index_dir.mkdir(parents=True, exist_ok=True)
        passages = [f"passage: {d['content']}" for d in docs]
        self.doc_ids = [d["document_id"] for d in docs]

        st_model = self._try_load_sentence_transformer()
        if st_model is not None:
            emb = st_model.encode(
                passages,
                batch_size=batch_size,
                normalize_embeddings=True,
                show_progress_bar=False,
            )
            self.vectors = np.asarray(emb, dtype=np.float32)
            backend = f"sentence_transformers:{self.model_name}"
        else:
            # Deterministic local CPU dense fallback (TF-IDF + TruncatedSVD)
            self._fallback_vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1)
            tfidf_mat = self._fallback_vec.fit_transform([d["content"] for d in docs])
            n_comp = min(128, max(2, min(tfidf_mat.shape) - 1))
            self._fallback_svd = TruncatedSVD(n_components=n_comp, random_state=42)
            dense = self._fallback_svd.fit_transform(tfidf_mat)
            self.vectors = np.asarray(normalize(dense, norm="l2"), dtype=np.float32)
            joblib.dump({"vec": self._fallback_vec, "svd": self._fallback_svd}, self.fallback_path)
            backend = "tfidf_svd_fallback"

        np.savez_compressed(self.vectors_path, vectors=self.vectors)
        self.metadata = {
            "backend": backend,
            "requested_model": self.model_name,
            "num_documents": len(docs),
            "embedding_dim": int(self.vectors.shape[1]),
            "dataset_checksum": dataset_checksum,
            "doc_ids": self.doc_ids,
        }
        self.meta_path.write_text(json.dumps(self.metadata, ensure_ascii=False, indent=2), encoding="utf-8")
        return self.metadata

    def load(self) -> None:
        """Load persisted embedding matrix and metadata from disk."""
        if not self.vectors_path.exists() or not self.meta_path.exists():
            raise FileNotFoundError(f"Embedding index tidak ditemukan di: {self.index_dir}")
        data = np.load(self.vectors_path)
        self.vectors = np.asarray(data["vectors"], dtype=np.float32)
        self.metadata = json.loads(self.meta_path.read_text(encoding="utf-8"))
        self.doc_ids = list(self.metadata.get("doc_ids", []))
        if self.metadata.get("backend") == "tfidf_svd_fallback" and self.fallback_path.exists():
            enc = joblib.load(self.fallback_path)
            self._fallback_vec = enc["vec"]
            self._fallback_svd = enc["svd"]

    def encode_query(self, query: str) -> np.ndarray:
        """Encode a single user query into a normalized dense vector."""
        if self.vectors is None:
            self.load()
        backend = self.metadata.get("backend", "")
        if backend.startswith("sentence_transformers:"):
            st_model = self._try_load_sentence_transformer()
            if st_model is not None:
                vec = st_model.encode([f"query: {query}"], normalize_embeddings=True, show_progress_bar=False)
                return np.asarray(vec[0], dtype=np.float32)
        if self._fallback_vec is None or self._fallback_svd is None:
            if self.fallback_path.exists():
                enc = joblib.load(self.fallback_path)
                self._fallback_vec = enc["vec"]
                self._fallback_svd = enc["svd"]
            else:
                raise RuntimeError("Encoder query tidak tersedia; rebuild index terlebih dahulu.")
        tfidf_q = self._fallback_vec.transform([query])
        dense_q = self._fallback_svd.transform(tfidf_q)
        return np.asarray(normalize(dense_q, norm="l2")[0], dtype=np.float32)
