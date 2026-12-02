"""Unit tests for the explore-feed logic (US-010): app/routers/explore.py."""

import secrets
from collections.abc import Iterator
from uuid import uuid4

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import Base
from app.models import User
from app.routers.explore import explore_feed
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


def test_ac025_posts_are_returned_newest_first(session: Session) -> None:
    user = _make_user(session)
    first = create_post(PostCreateIn(content="older post"), user, session)
    first.created_at  # noqa: B018 - force load before second insert
    second = create_post(PostCreateIn(content="newer post"), user, session)

    out = explore_feed(session)

    assert [p.id for p in out.posts] == [second.id, first.id]


def test_ac026_a_deleted_post_no_longer_appears(session: Session) -> None:
    user = _make_user(session)
    kept = create_post(PostCreateIn(content="keep me"), user, session)
    removed = create_post(PostCreateIn(content="remove me"), user, session)
    from app.models import Post

    session.delete(session.get(Post, removed.id))
    session.commit()

    out = explore_feed(session)

    assert [p.id for p in out.posts] == [kept.id]


def test_ac026_a_post_whose_author_account_is_deleted_no_longer_appears(
    session: Session,
) -> None:
    user = _make_user(session)
    other = _make_user(session, username="bob")
    kept = create_post(PostCreateIn(content="kept author"), other, session)
    create_post(PostCreateIn(content="gone author's post"), user, session)

    session.query(User).filter(User.id == user.id).delete(synchronize_session=False)
    session.commit()
    session.expire_all()

    out = explore_feed(session)

    assert [p.id for p in out.posts] == [kept.id]


def test_ac025_a_non_public_post_is_excluded(session: Session) -> None:
    from app.models import Post

    user = _make_user(session)
    visible = create_post(PostCreateIn(content="visible post"), user, session)
    hidden = create_post(PostCreateIn(content="hidden post"), user, session)
    post = session.get(Post, hidden.id)
    post.is_public = False
    session.commit()

    out = explore_feed(session)

    assert [p.id for p in out.posts] == [visible.id]
