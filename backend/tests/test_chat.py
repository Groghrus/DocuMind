import os
import sys
import uuid

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.core.database import AsyncSessionLocal
from app.services import assistant_service
from app.ai.agents.tools import execute_tool

pytestmark = pytest.mark.integration


@pytest.mark.asyncio
async def test_create_session():
    async with AsyncSessionLocal() as db:
        # need a user; use seed or create
        from app.models.user import User, UserRole
        from app.core.security import hash_password
        from sqlalchemy import select
        existing = await db.execute(select(User).where(User.email == "testchat@example.com"))
        user = existing.scalar_one_or_none()
        if user is None:
            user = User(email="testchat@example.com", password_hash=hash_password("test123"), role=UserRole.user)
            db.add(user)
            await db.commit()
            await db.refresh(user)
        session = await assistant_service.create_session(db, user.id, title="Test")
        assert session.id is not None
        assert session.user_id == user.id


@pytest.mark.asyncio
async def test_list_sessions():
    async with AsyncSessionLocal() as db:
        from app.models.user import User, UserRole
        from app.core.security import hash_password
        from sqlalchemy import select
        existing = await db.execute(select(User).where(User.email == "testchat@example.com"))
        user = existing.scalar_one_or_none()
        if user is None:
            user = User(email="testchat@example.com", password_hash=hash_password("test123"), role=UserRole.user)
            db.add(user)
            await db.commit()
            await db.refresh(user)
        await assistant_service.create_session(db, user.id, title="S1")
        sessions = await assistant_service.list_sessions(db, user.id)
        assert len(sessions) >= 1


@pytest.mark.asyncio
async def test_execute_tool_search_knowledge():
    async with AsyncSessionLocal() as db:
        from app.models.user import User, UserRole
        from app.core.security import hash_password
        from sqlalchemy import select
        existing = await db.execute(select(User).where(User.email == "testchat@example.com"))
        user = existing.scalar_one_or_none()
        if user is None:
            user = User(email="testchat@example.com", password_hash=hash_password("test123"), role=UserRole.user)
            db.add(user)
            await db.commit()
            await db.refresh(user)
        # index a doc first
        from app.services.knowledge_service import index_document
        await index_document(db, "Tool Test Doc", "The answer is 42.", source="test")
        result = await execute_tool("search_knowledge_base", {"query": "answer", "limit": 3}, db, user.id)
        import json
        data = json.loads(result)
        assert "hits" in data
        assert len(data["hits"]) > 0


@pytest.mark.asyncio
async def test_execute_tool_unknown():
    async with AsyncSessionLocal() as db:
        from app.models.user import User, UserRole
        from app.core.security import hash_password
        from sqlalchemy import select
        existing = await db.execute(select(User).where(User.email == "testchat@example.com"))
        user = existing.scalar_one_or_none()
        if user is None:
            user = User(email="testchat@example.com", password_hash=hash_password("test123"), role=UserRole.user)
            db.add(user)
            await db.commit()
            await db.refresh(user)
        result = await execute_tool("nonexistent_tool", {}, db, user.id)
        import json
        data = json.loads(result)
        assert "error" in data
