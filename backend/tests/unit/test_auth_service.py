"""Unit tests for the signup logic (US-001): app/routers/signup.py and app/auth.py.

A throwaway in-memory SQLite database, built straight from the ORM models (no Alembic,
no PostgreSQL): these are unit tests of the handler's logic, not of the migrations, and
the integration suite (tests/integration/) already proves the real database agrees.
"""

import secrets
from collections.abc import Iterator

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import LoginRequest, find_user, find_user_by_username, login, verify_password
from app.database import Base
from app.routers.signup import signup
from app.schemas import SignupRequest


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine) as db_session:
        yield db_session
    engine.dispose()


def _pw() -> str:
    """A password well above the minimum length, made fresh for each test."""
    return secrets.token_urlsafe(16)


def test_ac001_creates_the_account_and_issues_a_token(session: Session) -> None:
    pw = _pw()
    body = SignupRequest(email="new@example.com", username="newuser", password=pw)

    response = signup(body, session)

    assert response.token
    user = find_user(session, "new@example.com")
    assert user is not None
    assert user.username == "newuser"
    assert user.role == "user"


def test_ac002_rejects_an_already_registered_email(session: Session) -> None:
    pw = _pw()
    signup(SignupRequest(email="dup@example.com", username="first", password=pw), session)

    with pytest.raises(HTTPException) as excinfo:
        signup(SignupRequest(email="dup@example.com", username="second", password=_pw()), session)

    assert excinfo.value.status_code == 409
    assert "email" in excinfo.value.detail.lower()


def test_ac002_rejects_an_already_taken_username(session: Session) -> None:
    pw = _pw()
    signup(SignupRequest(email="one@example.com", username="taken", password=pw), session)

    with pytest.raises(HTTPException) as excinfo:
        signup(SignupRequest(email="two@example.com", username="taken", password=_pw()), session)

    assert excinfo.value.status_code == 409
    assert "username" in excinfo.value.detail.lower()


def test_ac003_rejects_a_password_shorter_than_the_minimum(session: Session) -> None:
    with pytest.raises(Exception):  # noqa: B017 - pydantic's ValidationError
        SignupRequest(email="short@example.com", username="shortpw", password="short")


def test_ac003_rejects_an_empty_required_field(session: Session) -> None:
    with pytest.raises(Exception):  # noqa: B017 - pydantic's ValidationError
        SignupRequest(email="", username="someone", password=_pw())


def test_ac004_the_password_is_stored_only_as_a_hash(session: Session) -> None:
    pw = _pw()
    signup(SignupRequest(email="hashed@example.com", username="hashed", password=pw), session)

    user = find_user(session, "hashed@example.com")
    assert user is not None
    assert user.password_hash != pw
    assert verify_password(pw, user.password_hash)


def test_ac004_the_response_never_carries_the_password(session: Session) -> None:
    pw = _pw()
    response = signup(
        SignupRequest(email="noleak@example.com", username="noleak", password=pw), session
    )

    dumped = response.model_dump()
    assert pw not in dumped.values()
    assert "password" not in dumped
    assert "passwordHash" not in dumped


def test_find_user_by_username_finds_a_created_account(session: Session) -> None:
    signup(
        SignupRequest(email="lookup@example.com", username="lookupuser", password=_pw()), session
    )

    assert find_user_by_username(session, "lookupuser") is not None
    assert find_user_by_username(session, "nobody") is None


def test_ac005_signs_in_with_the_correct_email_and_password(session: Session) -> None:
    pw = _pw()
    signup(SignupRequest(email="signin@example.com", username="signin", password=pw), session)

    response = login(LoginRequest(email="signin@example.com", password=pw), session)

    assert response.token


def test_ac006_rejects_an_unknown_email(session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email="nobody@example.com", password=_pw()), session)

    assert excinfo.value.status_code == 401
    assert excinfo.value.detail == "Incorrect email or password."


def test_ac006_rejects_a_wrong_password_with_the_same_generic_message(session: Session) -> None:
    signup(SignupRequest(email="wrongpw@example.com", username="wrongpw", password=_pw()), session)

    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email="wrongpw@example.com", password=_pw()), session)

    assert excinfo.value.status_code == 401
    assert excinfo.value.detail == "Incorrect email or password."


def test_ac006_nfr003_unknown_email_and_wrong_password_share_one_message(
    session: Session,
) -> None:
    signup(SignupRequest(email="samemsg@example.com", username="samemsg", password=_pw()), session)

    with pytest.raises(HTTPException) as unknown_email:
        login(LoginRequest(email="nosuchaccount@example.com", password=_pw()), session)
    with pytest.raises(HTTPException) as wrong_password:
        login(LoginRequest(email="samemsg@example.com", password=_pw()), session)

    assert unknown_email.value.detail == wrong_password.value.detail
