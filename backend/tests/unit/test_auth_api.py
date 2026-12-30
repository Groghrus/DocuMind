import uuid

import pytest
from fastapi.testclient import TestClient

from app.api.routers import auth as auth_router
from app.core import security
from app.core.database import get_db
from app.core.security import hash_password
from app.main import app
from app.models.user import User, UserRole


class _Result:
    def __init__(self, value):
        self._value = value

    def scalar_one_or_none(self):
        return self._value

    def scalar(self):
        return self._value


class _FakeDB:
    def __init__(self, user):
        self.user = user

    async def execute(self, query):
        return _Result(self.user)


@pytest.fixture
def client():
    fake_user = User(
        id=uuid.uuid4(),
        email="admin@example.com",
        password_hash=hash_password("admin123"),
        role=UserRole.admin,
    )
    app.dependency_overrides[get_db] = lambda: _FakeDB(fake_user)
    auth_router._login_attempts.clear()
    security._revoked_refresh_jti.clear()
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def test_register_disabled(client):
    r = client.post("/api/auth/register", json={"email": "new@example.com", "password": "password123"})
    assert r.status_code == 403
    assert r.json()["detail"] == "Registration is disabled"


def test_login_success(client):
    r = client.post("/api/auth/login", json={"email": "admin@example.com", "password": "admin123"})
    assert r.status_code == 200
    body = r.json()
    assert body["access_token"]
    assert body["refresh_token"]
    assert body["token_type"] == "bearer"


def test_login_wrong_password(client):
    r = client.post("/api/auth/login", json={"email": "admin@example.com", "password": "wrong"})
    assert r.status_code == 401


def test_login_rate_limit(client):
    for _ in range(auth_router.LOGIN_MAX_ATTEMPTS):
        r = client.post("/api/auth/login", json={"email": "ratelimit@example.com", "password": "wrong"})
        assert r.status_code == 401
    r = client.post("/api/auth/login", json={"email": "ratelimit@example.com", "password": "admin123"})
    assert r.status_code == 429


def test_logout_revokes_refresh(client):
    login = client.post("/api/auth/login", json={"email": "admin@example.com", "password": "admin123"})
    refresh_token = login.json()["refresh_token"]
    assert client.post("/api/auth/refresh", json={"refresh_token": refresh_token}).status_code == 200

    logout = client.post("/api/auth/logout", json={"refresh_token": refresh_token})
    assert logout.status_code == 204
    assert client.post("/api/auth/refresh", json={"refresh_token": refresh_token}).status_code == 401
