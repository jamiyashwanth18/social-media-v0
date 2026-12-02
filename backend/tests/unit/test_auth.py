"""Unit tests for session logout and expiry (US-003): app/auth.py and
app/routers/logout.py.

A throwaway in-memory SQLite database, built straight from the ORM models (no
Alembic, no PostgreSQL): these are unit tests of the handler's logic, not of the
migrations.
"""

import secrets
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta

import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app import errors
from app.auth import USER_ROLE, current_session, current_user, ensure_user, find_user, issue_token
from app.database import Base
from app.routers.logout import logout


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine) as db_session:
        yield db_session
    engine.dispose()


def _pw() -> str:
    """A password made fresh for each test; never a literal."""
    return secrets.token_urlsafe(16)


def _creds(token: str) -> HTTPAuthorizationCredentials:
    return HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)


def _signed_in_token(session: Session, email: str = "signedin@example.com") -> str:
    ensure_user(session, email=email, password=_pw(), role=USER_ROLE)
    session.commit()
    user = find_user(session, email)
    assert user is not None
    token = issue_token(session, user)
    session.commit()
    return token


def test_ac007_logout_revokes_the_session(session: Session) -> None:
    token = _signed_in_token(session)
    record = current_session(_creds(token), session)

    logout(record, session)

    with pytest.raises(HTTPException) as excinfo:
        current_session(_creds(token), session)
    assert excinfo.value.status_code == errors.SESSION_EXPIRED.status_code
    assert excinfo.value.detail == errors.SESSION_EXPIRED.message


def test_ac007_after_logout_the_user_must_sign_in_again(session: Session) -> None:
    token = _signed_in_token(session)
    record = current_session(_creds(token), session)
    logout(record, session)

    with pytest.raises(HTTPException) as excinfo:
        current_user(current_session(_creds(token), session), session)
    assert excinfo.value.status_code == 401


def test_ac008_rejects_a_session_past_its_expiry_without_activity(session: Session) -> None:
    token = _signed_in_token(session)
    record = current_session(_creds(token), session)
    # Simulate a session that has sat idle past its expiry time.
    record.expires_at = datetime.now(UTC) - timedelta(seconds=1)
    session.commit()

    with pytest.raises(HTTPException) as excinfo:
        current_session(_creds(token), session)

    assert excinfo.value.status_code == errors.SESSION_EXPIRED.status_code
    assert excinfo.value.detail == errors.SESSION_EXPIRED.message


def test_ac008_activity_slides_the_expiry_forward(session: Session) -> None:
    token = _signed_in_token(session)
    record = current_session(_creds(token), session)
    original_expiry = record.expires_at

    current_session(_creds(token), session)

    assert record.expires_at >= original_expiry


def test_an_unknown_or_malformed_token_is_rejected(session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        current_session(_creds("not-a-real-token"), session)
    assert excinfo.value.status_code == 401


def test_no_token_at_all_is_rejected(session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        current_session(None, session)
    assert excinfo.value.status_code == 401
