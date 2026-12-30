import os
import sys

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.core.database import AsyncSessionLocal
from app.services.knowledge_service import index_document, search_knowledge, ask_question

pytestmark = pytest.mark.integration


@pytest.mark.asyncio
async def test_chunk_and_index():
    async with AsyncSessionLocal() as db:
        doc = await index_document(db, "Test Doc", "Hello world. This is a test document about contracts.", source="test")
        assert doc.id is not None
        assert doc.title == "Test Doc"


@pytest.mark.asyncio
async def test_search_returns_hits():
    async with AsyncSessionLocal() as db:
        await index_document(db, "Test Doc", "The quick brown fox jumps over the lazy dog.", source="test")
    hits = await search_knowledge("quick fox", limit=3)
    assert len(hits) > 0
    assert any("fox" in (h.get("text") or "") for h in hits)


@pytest.mark.asyncio
async def test_ask_returns_answer():
    async with AsyncSessionLocal() as db:
        await index_document(db, "Test Doc", "The capital of France is Paris.", source="test")
    answer, hits = await ask_question("What is the capital of France?", limit=3)
    assert isinstance(answer, str)
    assert len(answer) > 0
    assert len(hits) > 0
