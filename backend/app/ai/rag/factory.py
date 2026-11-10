from app.core.config import settings


def get_vector_store():
    if settings.vector_db == "qdrant":
        from app.ai.rag.qdrant_store import QdrantStore
        return QdrantStore()
    from app.ai.rag.chroma_store import ChromaStore
    return ChromaStore()
