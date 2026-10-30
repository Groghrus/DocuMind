from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, require_role
from app.core.database import get_db
from app.models.document import Document, DocumentStatus
from app.models.task import Task, TaskStatus
from app.models.user import User, UserRole
from app.models.chat import ChatSession, ChatMessage
from app.models.knowledge import KnowledgeDocument, Chunk

router = APIRouter(prefix="/api/admin", tags=["admin"])


class MetricsResponse(BaseModel):
    users_total: int
    users_by_role: dict[str, int]
    documents_total: int
    documents_by_status: dict[str, int]
    documents_by_type: dict[str, int]
    tasks_total: int
    tasks_by_status: dict[str, int]
    knowledge_documents: int
    knowledge_chunks: int
    chat_sessions: int
    chat_messages: int
    generated_at: datetime


@router.get("/metrics", response_model=MetricsResponse)
async def get_metrics(
    user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db),
):
    # Users
    users_total = (await db.execute(select(func.count(User.id)))).scalar() or 0
    users_by_role_rows = (await db.execute(
        select(User.role, func.count(User.id)).group_by(User.role)
    )).all()
    users_by_role = {str(r[0].value if hasattr(r[0], "value") else r[0]): r[1] for r in users_by_role_rows}

    # Documents
    documents_total = (await db.execute(select(func.count(Document.id)))).scalar() or 0
    docs_by_status_rows = (await db.execute(
        select(Document.status, func.count(Document.id)).group_by(Document.status)
    )).all()
    documents_by_status = {str(r[0].value if hasattr(r[0], "value") else r[0]): r[1] for r in docs_by_status_rows}
    docs_by_type_rows = (await db.execute(
        select(Document.doc_type, func.count(Document.id)).group_by(Document.doc_type)
    )).all()
    documents_by_type = {str(r[0]) if r[0] is not None else "unknown": r[1] for r in docs_by_type_rows}

    # Tasks
    tasks_total = (await db.execute(select(func.count(Task.id)))).scalar() or 0
    tasks_by_status_rows = (await db.execute(
        select(Task.status, func.count(Task.id)).group_by(Task.status)
    )).all()
    tasks_by_status = {str(r[0].value if hasattr(r[0], "value") else r[0]): r[1] for r in tasks_by_status_rows}

    # Knowledge
    knowledge_documents = (await db.execute(select(func.count(KnowledgeDocument.id)))).scalar() or 0
    knowledge_chunks = (await db.execute(select(func.count(Chunk.id)))).scalar() or 0

    # Chat
    chat_sessions = (await db.execute(select(func.count(ChatSession.id)))).scalar() or 0
    chat_messages = (await db.execute(select(func.count(ChatMessage.id)))).scalar() or 0

    return MetricsResponse(
        users_total=users_total,
        users_by_role=users_by_role,
        documents_total=documents_total,
        documents_by_status=documents_by_status,
        documents_by_type=documents_by_type,
        tasks_total=tasks_total,
        tasks_by_status=tasks_by_status,
        knowledge_documents=knowledge_documents,
        knowledge_chunks=knowledge_chunks,
        chat_sessions=chat_sessions,
        chat_messages=chat_messages,
        generated_at=datetime.now(timezone.utc),
    )
