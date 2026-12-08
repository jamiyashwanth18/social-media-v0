"""Unit tests for the like/unlike logic (US-014): app/routers/posts.py.

A throwaway in-memory SQLite database, built straight from the ORM models (no Alembic,
no PostgreSQL): these are unit tests of the handler's logic, not of the migrations.
"""

import secrets
from collections.abc import Iterator
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import Base
from app.models import Like, User
from app.routers.posts import create_post, like_post, unlike_post
from app.schemas import PostCreateIn


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine) as db_session:
        yield db_session
    engine.dispose()


def _make_user(session: Session, username: str = "maya89") -> User:
    user = User(
        id=str(uuid4()),
        email=f"{username}@example.com",
        username=username,
        password_hash=hash_password(secrets.token_urlsafe(16)),
        role="user",
    )
    session.add(user)
    session.commit()
    return user


def _like_rows(session: Session, post_id: str, user_id: str) -> int:
    return len(
        session.scalars(select(Like).where(Like.post_id == post_id, Like.user_id == user_id)).all()
    )


def test_ac034_liking_an_unliked_post_increments_the_count_and_marks_it_liked(
    session: Session,
) -> None:
    author = _make_user(session, "diego_d")
    liker = _make_user(session, "maya89")
    post = create_post(PostCreateIn(content="Enjoying the sunny weather today"), author, session)

    out = like_post(post.id, liker, session)

    assert out.like_count == 1
    assert out.liked_by_me is True
    assert _like_rows(session, post.id, liker.id) == 1


def test_ac034_liking_a_missing_post_is_not_found(session: Session) -> None:
    liker = _make_user(session, "maya89")
    with pytest.raises(HTTPException) as exc:
        like_post(str(uuid4()), liker, session)
    assert exc.value.status_code == 404


def test_ac036_liking_an_already_liked_post_is_not_double_counted(session: Session) -> None:
    author = _make_user(session, "diego_d")
    liker = _make_user(session, "maya89")
    post = create_post(PostCreateIn(content="Enjoying the sunny weather today"), author, session)

    like_post(post.id, liker, session)
    out = like_post(post.id, liker, session)

    assert out.like_count == 1
    assert out.liked_by_me is True
    assert _like_rows(session, post.id, liker.id) == 1


def test_ac035_unliking_a_liked_post_decrements_the_count_and_clears_liked_state(
    session: Session,
) -> None:
    author = _make_user(session, "diego_d")
    liker = _make_user(session, "maya89")
    post = create_post(PostCreateIn(content="Enjoying the sunny weather today"), author, session)
    like_post(post.id, liker, session)

    out = unlike_post(post.id, liker, session)

    assert out.like_count == 0
    assert out.liked_by_me is False
    assert _like_rows(session, post.id, liker.id) == 0


def test_ac035_unliking_a_post_never_liked_is_a_no_op(session: Session) -> None:
    author = _make_user(session, "diego_d")
    liker = _make_user(session, "maya89")
    post = create_post(PostCreateIn(content="Enjoying the sunny weather today"), author, session)

    out = unlike_post(post.id, liker, session)

    assert out.like_count == 0
    assert out.liked_by_me is False


def test_ac035_unliking_a_missing_post_is_not_found(session: Session) -> None:
    liker = _make_user(session, "maya89")
    with pytest.raises(HTTPException) as exc:
        unlike_post(str(uuid4()), liker, session)
    assert exc.value.status_code == 404


def test_ac035_unliking_never_takes_the_count_below_zero(session: Session) -> None:
    author = _make_user(session, "diego_d")
    other = _make_user(session, "casey1")
    post = create_post(PostCreateIn(content="Enjoying the sunny weather today"), author, session)

    unlike_post(post.id, other, session)
    out = unlike_post(post.id, other, session)

    assert out.like_count == 0
