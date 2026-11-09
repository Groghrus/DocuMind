from qdrant_client import QdrantClient
from qdrant_client.models import Distance, PointStruct, VectorParams

from app.ai.rag.vector_store import VectorStore
from app.core.config import settings


class QdrantStore(VectorStore):
    def __init__(self) -> None:
        if settings.qdrant_api_key:
            self.client = QdrantClient(url=settings.qdrant_url, api_key=settings.qdrant_api_key)
        else:
            self.client = QdrantClient(url=settings.qdrant_url)

    def ensure_collection(self, name: str, vector_size: int) -> None:
        collections = [c.name for c in self.client.get_collections().collections]
        if name not in collections:
            self.client.create_collection(
                collection_name=name,
                vectors_config=VectorParams(size=vector_size, distance=Distance.COSINE),
            )

    def upsert(self, collection: str, ids: list[str], vectors: list[list[float]], payloads: list[dict], documents: list[str] | None = None) -> None:
        pts_payloads = []
        for p, d in zip(payloads, documents or [None] * len(payloads)):
            pp = dict(p)
            if d is not None:
                pp["text"] = d
            pts_payloads.append(pp)
        points = [PointStruct(id=i, vector=v, payload=p) for i, (v, p) in enumerate(zip(vectors, pts_payloads))]
        self.client.upsert(collection_name=collection, points=points)

    def search(self, collection: str, vector: list[float], limit: int = 5) -> list[dict]:
        res = self.client.query_points(collection_name=collection, query=vector, limit=limit)
        points = res.points if hasattr(res, "points") else res
        return [{"id": str(r.id), "score": r.score, "payload": r.payload or {}, "text": (r.payload or {}).get("text", "")} for r in points]
