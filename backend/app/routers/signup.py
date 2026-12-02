"""POST /auth/signup: create an account (AC-001..AC-004).

A separate router from app/auth.py (which owns /auth/login and /auth/me), but it
reuses app/auth.py's helpers (hash_password via ensure_user, issue_token) so the
token a fresh signup gets works exactly like one from /auth/login.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import errors
from app.auth import (
    USER_ROLE,
    LoginResponse,
    ensure_user,
    find_user,
    find_user_by_username,
    issue_token,
)
from app.database import get_db
from app.schemas import SignupRequest

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/signup",
    responses={
        errors.EMAIL_ALREADY_REGISTERED.status_code: {
            "description": (
                f"{errors.EMAIL_ALREADY_REGISTERED.message} "
                f"/ {errors.USERNAME_ALREADY_REGISTERED.message}"
            ),
        },
    },
)
def signup(body: SignupRequest, session: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    """Create the account, sign it in, and hand back the same opaque token /auth/login
    issues (AC-001). Pydantic (app/schemas.py) already rejected a too-short password or
    an empty field (AC-003) before this body ever reaches here.
    """
    email = body.email.strip()
    username = body.username.strip()

    if find_user(session, email) is not None:
        raise HTTPException(
            errors.EMAIL_ALREADY_REGISTERED.status_code,
            errors.EMAIL_ALREADY_REGISTERED.message,
        )  # AC-002
    if find_user_by_username(session, username) is not None:
        raise HTTPException(
            errors.USERNAME_ALREADY_REGISTERED.status_code,
            errors.USERNAME_ALREADY_REGISTERED.message,
        )

    # ensure_user hashes the password (AC-004: only the hash is ever stored).
    ensure_user(session, email=email, password=body.password, role=USER_ROLE, username=username)
    session.commit()

    user = find_user(session, email)
    assert user is not None
    token = issue_token(session, user)
    session.commit()
    return LoginResponse(token=token)
