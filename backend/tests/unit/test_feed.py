"""Unit tests for the following-feed logic (US-011): app/routers/feed.py."""

import secrets
from collections.abc import Iterator
from uuid import uuid4

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import Base
from app.models import Follow, User
from app.routers.feed import following_feed
from app.routers.posts import create_post
from app.schemas import PostCreateIn


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine) as db_session:
        yield db_session
    engine.dispose()


def _make_user(session: Session, username: str) -> User:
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


def _follow(session: Session, follower: User, followed: User) -> None:
    session.add(Follow(id=str(uuid4()), follower_id=follower.id, followed_id=followed.id))
    session.commit()


def test_ac027_posts_are_returned_newest_first_from_followed_users_only(
    session: Session,
) -> None:
    alice = _make_user(session, "alice")
    bob = _make_user(session, "bob")
    carol = _make_user(session, "carol")
    dave = _make_user(session, "dave")

    _follow(session, alice, bob)
    _follow(session, alice, carol)

    bob_first = create_post(PostCreateIn(content="Bob's first post"), bob, session)
    bob_first.created_at  # noqa: B018 - force load before the next insert
    carol_post = create_post(PostCreateIn(content="Carol's post"), carol, session)
    carol_post.created_at  # noqa: B018
    bob_second = create_post(PostCreateIn(content="Bob's second post"), bob, session)
    create_post(PostCreateIn(content="Dave's post"), dave, session)

    out = following_feed(alice, session)

    assert [p.id for p in out.posts] == [bob_second.id, carol_post.id, bob_first.id]


def test_ac028_following_no_one_returns_an_empty_feed(session: Session) -> None:
    eve = _make_user(session, "eve")
    other = _make_user(session, "other")
    create_post(PostCreateIn(content="Someone else's post"), other, session)

    out = following_feed(eve, session)

    assert out.posts == []
