from datetime import datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_role
from app.core.database import get_db
from app.models.user import User
from app.services.metrics_service import get_metrics_data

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
    data = await get_metrics_data(db)
    return MetricsResponse(**data.model_dump(exclude={"activity"}))
