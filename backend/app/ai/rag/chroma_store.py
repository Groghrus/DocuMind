from app.ai.rag.vector_store import VectorStore
from app.core.config import settings


class ChromaStore(VectorStore):
    def __init__(self) -> None:
        import chromadb
        self.client = chromadb.PersistentClient(path="./chroma_data")

    def ensure_collection(self, name: str, vector_size: int) -> None:
        self.client.get_or_create_collection(name=name, metadata={"hnsw:space": "cosine"})

    def upsert(self, collection: str, ids: list[str], vectors: list[list[float]], payloads: list[dict], documents: list[str] | None = None) -> None:
        col = self.client.get_or_create_collection(name=collection)
        col.upsert(ids=ids, embeddings=vectors, metadatas=payloads, documents=documents)

    def search(self, collection: str, vector: list[float], limit: int = 5) -> list[dict]:
        col = self.client.get_or_create_collection(name=collection)
        res = col.query(query_embeddings=[vector], n_results=limit)
        out = []
        for i, doc_id in enumerate(res["ids"][0]):
            text = ""
            if res.get("documents") and res["documents"][0]:
                text = res["documents"][0][i] or ""
            if not text and res.get("metadatas") and res["metadatas"][0]:
                text = res["metadatas"][0][i].get("content", "") or ""
            out.append({
                "id": doc_id,
                "score": 1 - (res["distances"][0][i] if res["distances"] else 0),
                "payload": res["metadatas"][0][i] if res["metadatas"] else {},
                "text": text,
            })
        return out
