from datetime import datetime, time, timedelta, timezone
from time import monotonic

from pydantic import BaseModel
from sqlalchemy import func, literal_column, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.chat import ChatMessage, ChatSession
from app.models.document import Document
from app.models.knowledge import Chunk, KnowledgeDocument
from app.models.task import Task
from app.models.user import User


class ActivityPoint(BaseModel):
    date: str
    documents: int
    messages: int
    tasks: int
    users: int


class MetricsData(BaseModel):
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
    activity: list[ActivityPoint]


async def _weekly_counts(db: AsyncSession, model) -> dict[str, int]:
    """Count rows created per week (UTC, Monday-based) for the last 8 weeks."""
    today = datetime.now(timezone.utc).date()
    current_monday = today - timedelta(days=today.weekday())
    start_dt = datetime.combine(current_monday - timedelta(weeks=7), time.min, tzinfo=timezone.utc)
    week = literal_column(f"date_trunc('week', {model.__tablename__}.created_at)")
    rows = (
        await db.execute(
            select(week, func.count(model.id))
            .where(model.created_at >= start_dt)
            .group_by(week)
        )
    ).all()
    out: dict[str, int] = {}
    for raw, count in rows:
        day = raw.date() if isinstance(raw, datetime) else raw
        out[str(day)] = count or 0
    return out


METRICS_CACHE_TTL = 30
_metrics_cache: tuple[float, MetricsData] | None = None


def clear_metrics_cache() -> None:
    """Invalidate the in-memory metrics cache (used in tests)."""
    global _metrics_cache
    _metrics_cache = None


async def get_metrics_data(db: AsyncSession) -> MetricsData:
    global _metrics_cache
    now = monotonic()
    if _metrics_cache and now - _metrics_cache[0] < METRICS_CACHE_TTL:
        return _metrics_cache[1]

    users_total = (await db.execute(select(func.count(User.id)))).scalar() or 0
    users_by_role_rows = (await db.execute(
        select(User.role, func.count(User.id)).group_by(User.role)
    )).all()
    users_by_role = {str(r[0].value if hasattr(r[0], "value") else r[0]): r[1] for r in users_by_role_rows}

    documents_total = (await db.execute(select(func.count(Document.id)))).scalar() or 0
    docs_by_status_rows = (await db.execute(
        select(Document.status, func.count(Document.id)).group_by(Document.status)
    )).all()
    documents_by_status = {str(r[0].value if hasattr(r[0], "value") else r[0]): r[1] for r in docs_by_status_rows}
    docs_by_type_rows = (await db.execute(
        select(Document.doc_type, func.count(Document.id)).group_by(Document.doc_type)
    )).all()
    documents_by_type = {str(r[0]) if r[0] is not None else "unknown": r[1] for r in docs_by_type_rows}

    tasks_total = (await db.execute(select(func.count(Task.id)))).scalar() or 0
    tasks_by_status_rows = (await db.execute(
        select(Task.status, func.count(Task.id)).group_by(Task.status)
    )).all()
    tasks_by_status = {str(r[0].value if hasattr(r[0], "value") else r[0]): r[1] for r in tasks_by_status_rows}

    knowledge_documents = (await db.execute(select(func.count(KnowledgeDocument.id)))).scalar() or 0
    knowledge_chunks = (await db.execute(select(func.count(Chunk.id)))).scalar() or 0

    chat_sessions = (await db.execute(select(func.count(ChatSession.id)))).scalar() or 0
    chat_messages = (await db.execute(select(func.count(ChatMessage.id)))).scalar() or 0

    docs_weekly = await _weekly_counts(db, Document)
    messages_weekly = await _weekly_counts(db, ChatMessage)
    tasks_weekly = await _weekly_counts(db, Task)
    users_weekly = await _weekly_counts(db, User)

    today = datetime.now(timezone.utc).date()
    current_monday = today - timedelta(days=today.weekday())
    activity = [
        ActivityPoint(
            date=str(week),
            documents=docs_weekly.get(str(week), 0),
            messages=messages_weekly.get(str(week), 0),
            tasks=tasks_weekly.get(str(week), 0),
            users=users_weekly.get(str(week), 0),
        )
        for week in (current_monday - timedelta(weeks=i) for i in range(7, -1, -1))
    ]

    result = MetricsData(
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
        activity=activity,
    )
    _metrics_cache = (now, result)
    return result
