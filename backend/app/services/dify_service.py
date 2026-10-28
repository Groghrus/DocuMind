import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


async def run_evaluation(question: str, answer: str, sources: list) -> dict:
    if not settings.use_dify:
        return {"skipped": True}
    # Placeholder: integrate with Dify evaluation API
    logger.info("Dify evaluation placeholder for question: %s", question[:80])
    return {"skipped": False, "score": None}
