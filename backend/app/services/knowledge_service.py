import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.rag.chunker import chunk_text
from app.ai.rag.embeddings import EmbeddingClient
from app.ai.rag.factory import get_vector_store
from app.core.config import settings
from app.models.knowledge import Chunk, KnowledgeDocument
from app.services import llm_service


COLLECTION = "documind_knowledge"


async def index_document(db: AsyncSession, title: str, text: str, source: str | None = None) -> KnowledgeDocument:
    doc = KnowledgeDocument(title=title, source=source)
    db.add(doc)
    await db.commit()
    await db.refresh(doc)

    chunks = chunk_text(text, chunk_size=500, overlap=50)
    if not chunks:
        return doc

    embedder = EmbeddingClient()
    vectors = await embedder.embed(chunks)

    store = get_vector_store()
    store.ensure_collection(COLLECTION, len(vectors[0]))

    ids = [str(uuid.uuid4()) for _ in chunks]
    payloads = [{"title": title, "doc_id": str(doc.id), "chunk_index": i} for i in range(len(chunks))]
    store.upsert(COLLECTION, ids, vectors, payloads, documents=chunks)

    for i, (c, chunk_id) in enumerate(zip(chunks, ids)):
        db.add(Chunk(knowledge_document_id=doc.id, chunk_index=i, content=c, metadata_={"vector_id": chunk_id}))
    await db.commit()
    return doc


async def search_knowledge(query: str, limit: int = 5) -> list[dict]:
    try:
        embedder = EmbeddingClient()
        vectors = await embedder.embed([query])
        store = get_vector_store()
        store.ensure_collection(COLLECTION, len(vectors[0]))
        hits = store.search(COLLECTION, vectors[0], limit=limit)
        # enrich with title from payload
        return hits
    except Exception as exc:
        import traceback
        traceback.print_exc()
        raise


async def ask_question(question: str, limit: int = 5) -> tuple[str, list[dict]]:
    hits = await search_knowledge(question, limit=limit)
    context_parts = []
    for h in hits:
        content = h.get("text") or h.get("payload", {}).get("content", "")
        title = h.get("payload", {}).get("title", "")
        context_parts.append(f"[{title}] {content}")
    context = "\n\n".join(context_parts)

    from app.ai.llm.client import LLMClient
    client = LLMClient()
    system = (
        "You are a helpful assistant. Answer the question based only on the provided context. "
        "Respond in the same language as the user's question and the provided context. "
        "If the answer is not in the context, say so. Cite sources in brackets."
    )
    user = f"Context:\n{context}\n\nQuestion: {question}"
    answer = await client.chat(system, user)
    return answer, hits
