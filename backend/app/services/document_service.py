import asyncio
import uuid
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal
from app.ai.documents.extractors import extract_text, save_upload, validate_file

from app.models.document import Document, DocumentStatus


async def create_document(
    db: AsyncSession, user_id: uuid.UUID, filename: str, content: bytes, mime_type: str
) -> Document:
    validate_file(filename, len(content), content)
    storage_path = save_upload(content, filename)
    doc = Document(
        user_id=user_id,
        filename=filename,
        mime_type=mime_type,
        size_bytes=len(content),
        storage_path=storage_path,
        status=DocumentStatus.uploaded,
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    doc_id = doc.id
    await db.close()
    await process_document(doc_id)
    async with AsyncSessionLocal() as db2:
        result = await db2.execute(select(Document).where(Document.id == doc_id))
        return result.scalar_one()


async def process_document(document_id: uuid.UUID) -> None:
    from app.core.database import AsyncSessionLocal

    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Document).where(Document.id == document_id))
        doc = result.scalar_one_or_none()
        if doc is None:
            return
        try:
            doc.status = DocumentStatus.extracting
            await db.commit()
            text = await asyncio.to_thread(extract_text, doc.storage_path)
            try:
                Path(doc.storage_path).unlink(missing_ok=True)
            except OSError:
                pass
            doc.extracted_text = text

            doc.status = DocumentStatus.classifying
            await db.commit()
            from app.services import llm_service
            doc_type = await llm_service.classify_document(text)
            doc.doc_type = doc_type

            doc.status = DocumentStatus.extracting_fields
            await db.commit()
            fields = await llm_service.extract_fields(text)
            doc.fields = fields.model_dump()

            doc.status = DocumentStatus.ready
            await db.commit()

            from app.services import n8n_service
            await n8n_service.notify_document_ready(str(doc.id), doc.filename, doc.status.value)
        except Exception as exc:  # noqa: BLE001
            doc.status = DocumentStatus.failed
            doc.error = str(exc)
            await db.commit()
            from app.services import n8n_service
            await n8n_service.notify_document_ready(str(doc.id), doc.filename, doc.status.value)


async def get_document(db: AsyncSession, document_id: uuid.UUID, user_id: uuid.UUID) -> Document | None:
    result = await db.execute(
        select(Document).where(Document.id == document_id, Document.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def list_documents(db: AsyncSession, user_id: uuid.UUID) -> list[Document]:
    result = await db.execute(select(Document).where(Document.user_id == user_id).order_by(Document.created_at.desc()))
    return list(result.scalars().all())


async def delete_document(db: AsyncSession, document_id: uuid.UUID, user_id: uuid.UUID) -> bool:
    doc = await get_document(db, document_id, user_id)
    if doc is None:
        return False
    await db.delete(doc)
    await db.commit()
    return True
