import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.services import n8n_service
from app.services import dify_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/webhooks", tags=["webhooks"])


@router.post("/n8n/document-ready")
async def n8n_document_ready(payload: dict, db: AsyncSession = Depends(get_db)):
    # Called by n8n after document processing
    logger.info("n8n webhook received: %s", payload)
    return {"status": "ok"}


@router.post("/n8n/task-created")
async def n8n_task_created(payload: dict, db: AsyncSession = Depends(get_db)):
    logger.info("n8n task webhook received: %s", payload)
    return {"status": "ok"}


@router.post("/dify/test")
async def dify_test(payload: dict):
    question = payload.get("question", "Hello")
    result = await dify_service.chat(question)
    return result
