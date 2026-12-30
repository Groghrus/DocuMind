import uuid

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    is_refresh_revoked,
    revoke_refresh_token,
    verify_password,
)


def test_password_hash_and_verify():
    hashed = hash_password("admin123")
    assert hashed != "admin123"
    assert verify_password("admin123", hashed)
    assert not verify_password("wrong", hashed)


def test_access_token_payload():
    sub = str(uuid.uuid4())
    token = create_access_token(sub, "admin")
    data = decode_token(token)
    assert data["sub"] == sub
    assert data["role"] == "admin"
    assert data["type"] == "access"


def test_refresh_token_revocation():
    token = create_refresh_token(str(uuid.uuid4()))
    data = decode_token(token)
    assert data["type"] == "refresh"
    assert data.get("jti")
    assert not is_refresh_revoked(token)
    revoke_refresh_token(token)
    assert is_refresh_revoked(token)
