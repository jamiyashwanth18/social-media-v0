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
from app.routers.users import get_profile, get_user_posts, update_me
from app.schemas import UserUpdateIn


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


def test_ac011_updates_display_name_and_bio(session: Session) -> None:
    user = _make_user(session, "carol", bio="Old bio.")

    response = update_me(UserUpdateIn(display_name="Carol New", bio="New bio."), user, session)

    assert response.display_name == "Carol New"
    assert response.bio == "New bio."
    assert user.username == "Carol New"
    assert user.bio == "New bio."


def test_ac011_updates_only_the_given_field(session: Session) -> None:
    user = _make_user(session, "dave", bio="Keep me.")

    response = update_me(UserUpdateIn(display_name="Dave New"), user, session)

    assert response.display_name == "Dave New"
    assert response.bio == "Keep me."


def test_ac012_rejects_a_bio_longer_than_the_allowed_length(session: Session) -> None:
    with pytest.raises(Exception):  # noqa: B017 - pydantic's ValidationError
        UserUpdateIn(bio="x" * 161)


def test_ac012_rejects_a_display_name_longer_than_the_allowed_length(session: Session) -> None:
    with pytest.raises(Exception):  # noqa: B017 - pydantic's ValidationError
        UserUpdateIn(display_name="x" * 51)


def test_ac013_update_always_targets_only_the_authenticated_users_row(session: Session) -> None:
    user = _make_user(session, "erin", bio="Erin's bio.")
    other = _make_user(session, "frank", bio="Frank's bio.")

    update_me(UserUpdateIn(display_name="Erin New"), user, session)

    assert other.username == "frank"
    assert other.bio == "Frank's bio."
