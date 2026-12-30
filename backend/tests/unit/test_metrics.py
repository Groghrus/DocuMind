import uuid

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_current_user
from app.core.database import get_db
from app.main import app
from app.models.user import User, UserRole
from app.services import metrics_service


class _Result:
    def scalar(self):
        return 0

    def all(self):
        return []


class _FakeDB:
    async def execute(self, query):
        return _Result()


@pytest.mark.asyncio
async def test_metrics_ttl_cache():
    metrics_service.clear_metrics_cache()
    first = await metrics_service.get_metrics_data(_FakeDB())
    assert len(first.activity) == 8
    assert all(p.documents == 0 for p in first.activity)

    class _BrokenDB:
        async def execute(self, query):
            raise AssertionError("DB should not be queried while cache is fresh")

    second = await metrics_service.get_metrics_data(_BrokenDB())
    assert second is first
    metrics_service.clear_metrics_cache()


def test_dashboard_summary_endpoint():
    metrics_service.clear_metrics_cache()
    user = User(id=uuid.uuid4(), email="admin@example.com", password_hash="x", role=UserRole.admin)
    app.dependency_overrides[get_current_user] = lambda: user
    app.dependency_overrides[get_db] = lambda: _FakeDB()
    try:
        r = TestClient(app).get("/api/dashboard/summary")
        assert r.status_code == 200
        assert len(r.json()["activity"]) == 8
    finally:
        app.dependency_overrides.clear()
        metrics_service.clear_metrics_cache()
