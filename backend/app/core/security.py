import logging
import uuid
from datetime import datetime, timedelta, timezone

import bcrypt
from jose import JWTError, jwt

from app.core.config import settings

logger = logging.getLogger("documind.security")

ALGORITHM = "HS256"

# In-memory revocation list for refresh tokens (per serverless instance).
# A shared store (Redis/DB) is needed for multi-instance deployment.
_revoked_refresh_jti: set[str] = set()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(subject: str, role: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    payload = {"sub": subject, "role": role, "type": "access", "exp": expire}
    return jwt.encode(payload, settings.secret_key, algorithm=ALGORITHM)


def create_refresh_token(subject: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=settings.refresh_token_expire_days)
    payload = {"sub": subject, "type": "refresh", "jti": str(uuid.uuid4()), "exp": expire}
    return jwt.encode(payload, settings.secret_key, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
    except JWTError as exc:
        raise ValueError("Invalid token") from exc


def revoke_refresh_token(token: str) -> None:
    """Mark a refresh token as revoked (logout)."""
    decoded = decode_token(token)
    if decoded.get("type") == "refresh" and decoded.get("jti"):
        _revoked_refresh_jti.add(decoded["jti"])


def is_refresh_revoked(token: str) -> bool:
    try:
        decoded = decode_token(token)
    except ValueError:
        return True
    return decoded.get("jti") in _revoked_refresh_jti
