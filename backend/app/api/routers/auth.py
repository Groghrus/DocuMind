import time
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    is_refresh_revoked,
    revoke_refresh_token,
    verify_password,
)
from app.models.user import User
from app.schemas.auth import LoginRequest, RefreshRequest, RegisterRequest, TokenResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])

# Simple sliding-window rate limiter for login attempts (per process).
_login_attempts: dict[str, list[float]] = defaultdict(list)
LOGIN_WINDOW_SEC = 60
LOGIN_MAX_ATTEMPTS = 10


def _check_login_rate_limit(request: Request, email: str) -> None:
    now = time.monotonic()
    host = request.client.host if request.client else "unknown"
    key = f"{host}:{email.lower()}"
    hits = [t for t in _login_attempts[key] if now - t < LOGIN_WINDOW_SEC]
    _login_attempts[key] = hits
    if len(hits) >= LOGIN_MAX_ATTEMPTS:
        raise HTTPException(status_code=429, detail="Too many login attempts, try again later")
    hits.append(now)


@router.post("/register", status_code=status.HTTP_403_FORBIDDEN)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """Self-registration is disabled; accounts are provisioned by the administrator."""
    raise HTTPException(status_code=403, detail="Registration is disabled")


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, request: Request, db: AsyncSession = Depends(get_db)):
    _check_login_rate_limit(request, payload.email)
    result = await db.execute(select(User).where(User.email == payload.email))
    user = result.scalar_one_or_none()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return TokenResponse(
        access_token=create_access_token(str(user.id), user.role.value),
        refresh_token=create_refresh_token(str(user.id)),
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(payload: RefreshRequest, db: AsyncSession = Depends(get_db)):
    if is_refresh_revoked(payload.refresh_token):
        raise HTTPException(status_code=401, detail="Refresh token revoked")
    try:
        decoded = decode_token(payload.refresh_token)
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    if decoded.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")
    result = await db.execute(select(User).where(User.id == decoded["sub"]))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return TokenResponse(
        access_token=create_access_token(str(user.id), user.role.value),
        refresh_token=create_refresh_token(str(user.id)),
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(payload: RefreshRequest):
    """Revoke the refresh token on logout."""
    try:
        revoke_refresh_token(payload.refresh_token)
    except ValueError:
        pass
    return Response(status_code=status.HTTP_204_NO_CONTENT)
