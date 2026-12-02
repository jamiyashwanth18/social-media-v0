"""Sign-in: an email and a password in, a bearer token out.

Part of the scaffold's test kit, so the seed script, the signed-in test client and the
smoke check have a real login from the first commit. The frontend and the API are on
different origins once deployed, so the token travels in the response body and comes back
as `Authorization: Bearer <token>`, never as a cookie.

JWT_SECRET_KEY signs the tokens. Without it (local runs, tests) a random key is made per
process, so tokens stop working on restart: fine anywhere except a deployed app, where the
platform always sets it.
"""

import os
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated, Any
from uuid import uuid4

import bcrypt
import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import errors
from app.api_model import ApiModel
from app.database import get_db
from app.models import User, UserSession

ADMIN_ROLE = "admin"
USER_ROLE = "user"


def _token_lifetime() -> timedelta:
    """How long a session may sit idle before it lapses (AC-008). SESSION_EXPIRY_SECONDS
    is a placeholder (the product has not chosen the real window yet, the same way
    SIGNUP_MIN_PASSWORD_LENGTH stands in for the chosen password minimum): unset, it
    falls back to the same two seconds the integration tests fall back to, so idle time
    can be made to exceed it without waiting out a long window, here or in the sandbox.
    """
    raw = os.environ.get("SESSION_EXPIRY_SECONDS", "2")
    return timedelta(seconds=float(raw))


TOKEN_LIFETIME = _token_lifetime()

_ALGORITHM = "HS256"
_SECRET = os.getenv("JWT_SECRET_KEY") or secrets.token_urlsafe(32)
_bearer = HTTPBearer(auto_error=False)
# The users table may come from the approved data model, so its key is read, not assumed:
# an integer key is made by the database, a text key here.
_KEY_COLUMN = User.__mapper__.primary_key[0]
_KEY = User.__mapper__.get_property_by_column(_KEY_COLUMN).key

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginRequest(ApiModel):
    email: str
    password: str


class LoginResponse(ApiModel):
    # "token", not "access_token": one word reads the same in camelCase, and it is a name
    # the platform's smoke check looks for.
    token: str


class CurrentUser(ApiModel):
    id: str
    email: str
    role: str


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:  # not a bcrypt hash
        return False


def find_user(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()


def find_user_by_username(session: Session, username: str) -> User | None:
    return session.scalars(select(User).where(User.username == username)).first()


def ensure_user(
    session: Session,
    *,
    email: str,
    password: str,
    role: str,
    username: str | None = None,
) -> bool:
    """Create the user unless one with this email exists. True when it was created."""
    if find_user(session, email) is not None:
        return False
    values: dict[str, Any] = {
        "email": email,
        "username": username,
        "password_hash": hash_password(password),
        "role": role,
    }
    if _KEY_COLUMN.type.python_type is str:
        values[_KEY] = str(uuid4())
    session.add(User(**values))
    session.flush()
    return True


def issue_token(session: Session, user: User) -> str:
    """Issue a token and the `sessions` row that backs it (US-003): `/auth/logout`
    revokes that row (AC-007), and every authenticated request slides its
    `expires_at` forward (AC-008), so a session only lapses after its expiry time
    passes with no activity at all.
    """
    now = datetime.now(UTC)
    session_id = str(uuid4())
    expires_at = now + TOKEN_LIFETIME
    session.add(
        UserSession(
            id=session_id,
            user_id=str(getattr(user, _KEY)),
            issued_at=now,
            expires_at=expires_at,
        )
    )
    session.flush()
    claims = {
        "sub": str(getattr(user, _KEY)),
        "sid": session_id,
        "role": user.role,
        "iat": now,
        "exp": expires_at,
    }
    return jwt.encode(claims, _SECRET, algorithm=_ALGORITHM)


def _refused() -> HTTPException:
    return HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        "Sign in first.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def _session_expired() -> HTTPException:
    return HTTPException(
        errors.SESSION_EXPIRED.status_code,
        errors.SESSION_EXPIRED.message,
        headers={"WWW-Authenticate": "Bearer"},
    )


def _as_utc(value: datetime) -> datetime:
    """Some backends (SQLite in the unit tests) hand datetimes back naive."""
    return value if value.tzinfo else value.replace(tzinfo=UTC)


def current_session(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    session: Annotated[Session, Depends(get_db)],
) -> UserSession:
    """The session a bearer token names, rejecting it the moment it has been
    revoked (AC-007) or has reached its expiry time without activity (AC-008).
    Every call that reaches here *is* activity, so it slides `expires_at` forward
    another `TOKEN_LIFETIME`.
    """
    if credentials is None:
        raise _refused()
    try:
        claims = jwt.decode(credentials.credentials, _SECRET, algorithms=[_ALGORITHM])
        session_id = str(claims["sid"])
    except (jwt.PyJWTError, KeyError, TypeError, ValueError):
        raise _refused() from None
    record = session.get(UserSession, session_id)
    now = datetime.now(UTC)
    if record is None or record.revoked_at is not None or _as_utc(record.expires_at) <= now:
        raise _session_expired()
    record.expires_at = now + TOKEN_LIFETIME
    session.commit()
    return record


def current_user(
    record: Annotated[UserSession, Depends(current_session)],
    session: Annotated[Session, Depends(get_db)],
) -> User:
    """The signed-in user. Add `Depends(current_user)` to any route that needs one."""
    try:
        key = _KEY_COLUMN.type.python_type(record.user_id)
    except (TypeError, ValueError):
        raise _refused() from None
    user = session.get(User, key)
    if user is None:
        raise _refused()
    return user


@router.post(
    "/login",
    responses={
        errors.INVALID_CREDENTIALS.status_code: {
            "description": errors.INVALID_CREDENTIALS.message,
        },
    },
)
def login(body: LoginRequest, session: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    """Verify the email/password pair (AC-005) and hand back the same opaque token
    /auth/signup issues. Any mismatch - unknown email or wrong password - raises the
    same generic error (AC-006, NFR-003), never revealing which field was wrong.
    """
    user = find_user(session, body.email.strip())
    if user is None or not verify_password(body.password, user.password_hash or ""):
        raise HTTPException(
            errors.INVALID_CREDENTIALS.status_code,
            errors.INVALID_CREDENTIALS.message,
        )
    token = issue_token(session, user)
    session.commit()
    return LoginResponse(token=token)


@router.get("/me")
def me(user: Annotated[User, Depends(current_user)]) -> CurrentUser:
    return CurrentUser(id=str(getattr(user, _KEY)), email=user.email, role=user.role)
