"""Unit tests for the hashtag-posts logic (US-009): app/routers/hashtags.py."""

import asyncio
import secrets
from collections.abc import Iterator
from uuid import uuid4

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import Base
from app.models import User
from app.routers.hashtags import get_hashtag_posts
from app.routers.posts import create_post
from app.schemas import PostCreateIn


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine) as db_session:
        yield db_session
    engine.dispose()


def _make_user(session: Session, username: str = "alice") -> User:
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


def _get(tag: str, session: Session):
    return asyncio.run(get_hashtag_posts(tag, session))


def test_ac024_posts_with_the_hashtag_are_returned_newest_first(session: Session) -> None:
    user = _make_user(session)
    first = create_post(PostCreateIn(content="old #travel post"), user, session)
    first.created_at  # noqa: B018 - force load before second insert
    second = create_post(PostCreateIn(content="new #travel post"), user, session)

    out = _get("travel", session)

    assert [p.id for p in out.posts] == [second.id, first.id]


def test_ac024_posts_without_the_hashtag_are_excluded(session: Session) -> None:
    user = _make_user(session)
    create_post(PostCreateIn(content="no tag here"), user, session)

    out = _get("travel", session)

    assert out.posts == []


def test_ac024_an_unknown_hashtag_returns_an_empty_list(session: Session) -> None:
    user = _make_user(session)
    create_post(PostCreateIn(content="#travel is fun"), user, session)

    out = _get("nope", session)

    assert out.posts == []


def test_ac024_hashtag_match_is_case_insensitive(session: Session) -> None:
    user = _make_user(session)
    created = create_post(PostCreateIn(content="#Travel is fun"), user, session)

    out = _get("TRAVEL", session)

    assert [p.id for p in out.posts] == [created.id]
