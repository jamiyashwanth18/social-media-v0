"""Unit tests for the create-post logic (US-006): app/routers/posts.py.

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
from app.models import PostHashtag, User
from app.routers.posts import create_post, delete_post, get_post, update_post
from app.schemas import POST_CONTENT_MAX_LENGTH, PostCreateIn, PostUpdate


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


def test_ac014_creates_a_post_within_the_limit_with_zeroed_counts(session: Session) -> None:
    user = _make_user(session)
    out = create_post(PostCreateIn(content="Hello world"), user, session)
    assert out.content == "Hello world"
    assert out.author_id == user.id
    assert out.author_username == "alice"
    assert out.reply_count == 0
    assert out.like_count == 0
    assert out.repost_count == 0


def test_ac016_rejects_empty_content(session: Session) -> None:
    user = _make_user(session)
    with pytest.raises(HTTPException) as exc:
        create_post(PostCreateIn(content=""), user, session)
    assert exc.value.status_code == 422


def test_ac016_rejects_whitespace_only_content(session: Session) -> None:
    user = _make_user(session)
    with pytest.raises(HTTPException) as exc:
        create_post(PostCreateIn(content="   \n\t  "), user, session)
    assert exc.value.status_code == 422


def test_ac015_rejects_content_over_the_limit_reporting_the_overage(session: Session) -> None:
    user = _make_user(session)
    over_by = 7
    content = "a" * (POST_CONTENT_MAX_LENGTH + over_by)
    with pytest.raises(HTTPException) as exc:
        create_post(PostCreateIn(content=content), user, session)
    assert exc.value.status_code == 422
    assert str(over_by) in exc.value.detail


def test_ac014_hashtags_in_content_create_post_hashtag_rows(session: Session) -> None:
    user = _make_user(session)
    out = create_post(PostCreateIn(content="Loving #Python and #FastAPI today"), user, session)
    tags = {row.hashtag for row in session.scalars(select(PostHashtag)).all()}
    assert tags == {"Python", "FastAPI"}
    assert all(row.post_id == out.id for row in session.scalars(select(PostHashtag)).all())


def test_ac018_author_can_edit_their_own_post(session: Session) -> None:
    user = _make_user(session)
    post = create_post(PostCreateIn(content="Original text"), user, session)
    out = update_post(post.id, PostUpdate(text="Updated text"), user, session)
    assert out.content == "Updated text"
    assert out.edited is True


def test_ac019_nfr004_non_author_edit_is_forbidden(session: Session) -> None:
    author = _make_user(session, username="alice")
    other = _make_user(session, username="bob")
    post = create_post(PostCreateIn(content="Original text"), author, session)
    with pytest.raises(HTTPException) as exc:
        update_post(post.id, PostUpdate(text="Hacked text"), other, session)
    assert exc.value.status_code == 403


def test_ac018_editing_a_missing_post_is_not_found(session: Session) -> None:
    user = _make_user(session)
    with pytest.raises(HTTPException) as exc:
        update_post(str(uuid4()), PostUpdate(text="Updated text"), user, session)
    assert exc.value.status_code == 404


def test_ac018_edit_text_over_the_limit_is_rejected(session: Session) -> None:
    user = _make_user(session)
    post = create_post(PostCreateIn(content="Original text"), user, session)
    with pytest.raises(HTTPException) as exc:
        update_post(post.id, PostUpdate(text="a" * (POST_CONTENT_MAX_LENGTH + 1)), user, session)
    assert exc.value.status_code == 422


def test_ac018_edit_rejects_whitespace_only_text(session: Session) -> None:
    user = _make_user(session)
    post = create_post(PostCreateIn(content="Original text"), user, session)
    with pytest.raises(HTTPException) as exc:
        update_post(post.id, PostUpdate(text="   \n\t  "), user, session)
    assert exc.value.status_code == 422


def test_ac020_author_can_delete_their_own_post(session: Session) -> None:
    user = _make_user(session)
    post = create_post(PostCreateIn(content="Original text"), user, session)
    delete_post(post.id, user, session)
    with pytest.raises(HTTPException) as exc:
        get_post(post.id, session)
    assert exc.value.status_code == 404


def test_ac020_deleting_a_post_removes_its_hashtags(session: Session) -> None:
    user = _make_user(session)
    post = create_post(PostCreateIn(content="Loving #Python today"), user, session)
    delete_post(post.id, user, session)
    assert session.scalars(select(PostHashtag).where(PostHashtag.post_id == post.id)).all() == []


def test_ac021_nfr004_non_author_delete_is_forbidden(session: Session) -> None:
    author = _make_user(session, username="alice")
    other = _make_user(session, username="bob")
    post = create_post(PostCreateIn(content="Original text"), author, session)
    with pytest.raises(HTTPException) as exc:
        delete_post(post.id, other, session)
    assert exc.value.status_code == 403


def test_ac020_deleting_a_missing_post_is_not_found(session: Session) -> None:
    user = _make_user(session)
    with pytest.raises(HTTPException) as exc:
        delete_post(str(uuid4()), user, session)
    assert exc.value.status_code == 404
