"""Unit tests for the public profile logic (US-004): app/routers/users.py.

A throwaway in-memory SQLite database, built straight from the ORM models (no Alembic,
no PostgreSQL): these are unit tests of the handler's logic, not of the migrations.
"""

import secrets
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import Base
from app.models import Post, User
from app.routers.users import get_profile, get_user_posts


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine) as db_session:
        yield db_session
    engine.dispose()


def _make_user(session: Session, username: str, bio: str | None = "Hello there.") -> User:
    user = User(
        id=str(uuid4()),
        email=f"{username}@example.com",
        username=username,
        password_hash=hash_password(secrets.token_urlsafe(16)),
        role="user",
        bio=bio,
    )
    session.add(user)
    session.commit()
    return user


def _make_post(session: Session, user: User, content: str, when: datetime) -> Post:
    post = Post(
        id=str(uuid4()),
        author_id=user.id,
        content=content,
        reply_count=1,
        like_count=2,
        repost_count=3,
        created_at=when,
    )
    session.add(post)
    session.commit()
    return post


def test_ac009_returns_username_display_name_and_bio(session: Session) -> None:
    _make_user(session, "alice", bio="I write code.")

    response = get_profile("alice", session)

    assert response.username == "alice"
    assert response.display_name == "alice"
    assert response.bio == "I write code."


def test_ac009_posts_are_reverse_chronological_with_counts(session: Session) -> None:
    user = _make_user(session, "bob")
    now = datetime.now(UTC)
    older = _make_post(session, user, "first post", now - timedelta(hours=1))
    newer = _make_post(session, user, "second post", now)

    response = get_user_posts("bob", session)

    assert [post.id for post in response] == [newer.id, older.id]
    assert response[0].author_username == "bob"
    assert response[0].reply_count == 1
    assert response[0].like_count == 2
    assert response[0].repost_count == 3


def test_ac010_profile_of_unknown_username_is_not_found(session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        get_profile("ghost", session)

    assert excinfo.value.status_code == 404


def test_ac010_posts_of_unknown_username_is_not_found(session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        get_user_posts("ghost", session)

    assert excinfo.value.status_code == 404
