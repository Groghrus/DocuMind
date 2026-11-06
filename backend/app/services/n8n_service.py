import logging

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)


async def notify_document_ready(document_id: str, filename: str, status: str = "unknown") -> None:
    if not settings.use_n8n:
        return
    url = settings.n8n_webhook_url.rstrip("/") + "/document-ready"
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            await client.post(url, json={"document_id": document_id, "filename": filename, "status": status})
        logger.info("n8n notified: %s (%s)", document_id, status)
    except Exception as exc:  # noqa: BLE001
        logger.warning("n8n notify failed: %s", exc)
