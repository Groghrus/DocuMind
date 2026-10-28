from qdrant_client import QdrantClient
from qdrant_client.models import Distance, PointStruct, VectorParams

from app.ai.rag.vector_store import VectorStore
from app.core.config import settings


class QdrantStore(VectorStore):
    def __init__(self) -> None:
        self.client = QdrantClient(url=settings.qdrant_url)

    def ensure_collection(self, name: str, vector_size: int) -> None:
        collections = [c.name for c in self.client.get_collections().collections]
        if name not in collections:
            self.client.create_collection(
                collection_name=name,
                vectors_config=VectorParams(size=vector_size, distance=Distance.COSINE),
            )

    def upsert(self, collection: str, ids: list[str], vectors: list[list[float]], payloads: list[dict]) -> None:
        points = [PointStruct(id=i, vector=v, payload=p) for i, (v, p) in enumerate(zip(vectors, payloads))]
        # use hash of id string for point id if needed; here we rely on Qdrant auto-id via index
        self.client.upsert(collection_name=collection, points=points)

    def search(self, collection: str, vector: list[float], limit: int = 5) -> list[dict]:
        res = self.client.search(collection_name=collection, query_vector=vector, limit=limit)
        return [{"id": str(r.id), "score": r.score, "payload": r.payload or {}} for r in res]
