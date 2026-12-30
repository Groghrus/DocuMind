import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.knowledge import KnowledgeDocument
from app.models.user import User
from app.schemas.knowledge import (
    AskRequest,
    AskResponse,
    KnowledgeDocumentResponse,
    SearchHit,
    SearchRequest,
    SearchResponse,
)
from app.services import knowledge_service

router = APIRouter(prefix="/api/knowledge", tags=["knowledge"])


@router.post("/documents", response_model=KnowledgeDocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_knowledge_document(
    file: UploadFile = File(...),
    title: str | None = Form(None),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    from app.ai.documents.extractors import extract_text, save_upload, validate_file

    content = await file.read()
    try:
        validate_file(file.filename or "unnamed", len(content), content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    path = save_upload(content, file.filename or "unnamed")
    text = extract_text(path)
    try:
        Path(path).unlink(missing_ok=True)
    except OSError:
        pass
    doc_title = title or file.filename or "Untitled"
    doc = await knowledge_service.index_document(db, doc_title, text, source=file.filename)
    return doc


@router.get("/documents", response_model=list[KnowledgeDocumentResponse])
async def list_knowledge_documents(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(KnowledgeDocument).order_by(KnowledgeDocument.created_at.desc()))
    return list(result.scalars().all())


@router.post("/search", response_model=SearchResponse)
async def search(req: SearchRequest, user: User = Depends(get_current_user)):
    try:
        hits = await knowledge_service.search_knowledge(req.query, limit=req.limit)
        out = []
        for h in hits:
            payload = h.get("payload", {}) or {}
            out.append(SearchHit(
                chunk_id=h.get("id", ""),
                document_id=payload.get("doc_id"),
                title=payload.get("title"),
                content=h.get("text") or "",
                score=h.get("score", 0.0),
            ))
        return SearchResponse(hits=out)
    except Exception as exc:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc))


@router.post("/ask", response_model=AskResponse)
async def ask(req: AskRequest, user: User = Depends(get_current_user)):
    answer, hits = await knowledge_service.ask_question(req.question, limit=req.limit)
    out = []
    for h in hits:
        payload = h.get("payload", {}) or {}
        out.append(SearchHit(
            chunk_id=h.get("id", ""),
            document_id=payload.get("doc_id"),
            title=payload.get("title"),
            content=h.get("text") or "",
            score=h.get("score", 0.0),
        ))
    return AskResponse(answer=answer, sources=out)
