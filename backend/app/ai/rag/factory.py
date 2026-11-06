from app.ai.rag.chroma_store import ChromaStore
from app.ai.rag.qdrant_store import QdrantStore
from app.ai.rag.vector_store import VectorStore
from app.core.config import settings


def get_vector_store() -> VectorStore:
    if settings.vector_db == "qdrant":
        return QdrantStore()
    return ChromaStore()
