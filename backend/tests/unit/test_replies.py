"""Unit tests for the reply logic (US-015): app/routers/replies.py.

A throwaway in-memory SQLite database, built straight from the ORM models (no Alembic,
no PostgreSQL): these are unit tests of the handler's logic, not of the migrations.
"""

import secrets
from collections.abc import Iterator
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import Base
from app.models import Post, Reply, User
from app.routers.posts import create_post, delete_post
from app.routers.replies import create_reply, delete_reply, list_replies
from app.schemas import PostCreateIn, ReplyCreateIn


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine) as db_session:
        yield db_session
    engine.dispose()


def _make_user(session: Session, username: str = "priya01") -> User:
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


def test_ac037_a_reply_within_the_limit_is_saved_and_reply_count_increases(
    session: Session,
) -> None:
    author = _make_user(session, "omar22")
    replier = _make_user(session, "priya01")
    post = create_post(PostCreateIn(content="Sharing some thoughts"), author, session)

    out = create_reply(post.id, ReplyCreateIn(text="Totally agree, can't wait!"), replier, session)

    assert out.content == "Totally agree, can't wait!"
    assert out.author_id == replier.id
    assert out.author_username == "priya01"
    assert out.created_at is not None
    refreshed = session.get(Post, post.id)
    assert refreshed.reply_count == 1


def test_ac037_a_reply_to_a_missing_post_is_not_found(session: Session) -> None:
    replier = _make_user(session, "priya01")
    with pytest.raises(HTTPException) as exc:
        create_reply(str(uuid4()), ReplyCreateIn(text="Nice one!"), replier, session)
    assert exc.value.status_code == 404


def test_ac037_rejects_a_reply_over_the_character_limit(session: Session) -> None:
    author = _make_user(session, "omar22")
    replier = _make_user(session, "priya01")
    post = create_post(PostCreateIn(content="Sharing some thoughts"), author, session)

    with pytest.raises(HTTPException) as exc:
        create_reply(post.id, ReplyCreateIn(text="a" * 510), replier, session)

    assert exc.value.status_code == 400
    refreshed = session.get(Post, post.id)
    assert refreshed.reply_count == 0


def test_ac037_rejects_an_empty_or_whitespace_only_reply(session: Session) -> None:
    author = _make_user(session, "omar22")
    replier = _make_user(session, "priya01")
    post = create_post(PostCreateIn(content="Sharing some thoughts"), author, session)

    with pytest.raises(HTTPException) as exc:
        create_reply(post.id, ReplyCreateIn(text="   "), replier, session)

    assert exc.value.status_code == 400
    refreshed = session.get(Post, post.id)
    assert refreshed.reply_count == 0


def test_ac038_replies_are_listed_newest_first_with_author_and_timestamp(
    session: Session,
) -> None:
    author = _make_user(session, "omar22")
    alice = _make_user(session, "alice01")
    bob = _make_user(session, "bob02")
    chloe = _make_user(session, "chloe03")
    post = create_post(PostCreateIn(content="Sharing some thoughts"), author, session)

    create_reply(post.id, ReplyCreateIn(text="from alice"), alice, session)
    create_reply(post.id, ReplyCreateIn(text="from bob"), bob, session)
    create_reply(post.id, ReplyCreateIn(text="from chloe"), chloe, session)

    out = list_replies(post.id, session)

    usernames = [reply.author_username for reply in out.replies]
    assert usernames == ["chloe03", "bob02", "alice01"]
    for reply in out.replies:
        assert reply.created_at is not None
        assert reply.author_id


def test_ac038_listing_replies_of_a_missing_post_is_not_found(session: Session) -> None:
    with pytest.raises(HTTPException) as exc:
        list_replies(str(uuid4()), session)
    assert exc.value.status_code == 404


def test_ac039_an_author_deletes_their_own_reply_and_count_decreases(
    session: Session,
) -> None:
    author = _make_user(session, "omar22")
    replier = _make_user(session, "priya01")
    post = create_post(PostCreateIn(content="Sharing some thoughts"), author, session)
    reply = create_reply(post.id, ReplyCreateIn(text="Nice one!"), replier, session)

    delete_reply(reply.id, replier, session)

    refreshed = session.get(Post, post.id)
    assert refreshed.reply_count == 0
    assert session.get(Reply, reply.id) is None


def test_ac039_a_non_author_cannot_delete_another_users_reply(session: Session) -> None:
    author = _make_user(session, "omar22")
    replier = _make_user(session, "priya01")
    other = _make_user(session, "casey07")
    post = create_post(PostCreateIn(content="Sharing some thoughts"), author, session)
    reply = create_reply(post.id, ReplyCreateIn(text="Nice one!"), replier, session)

    with pytest.raises(HTTPException) as exc:
        delete_reply(reply.id, other, session)

    assert exc.value.status_code == 403
    refreshed = session.get(Post, post.id)
    assert refreshed.reply_count == 1
    assert session.get(Reply, reply.id) is not None


def test_ac039_deleting_a_missing_reply_is_not_found(session: Session) -> None:
    user = _make_user(session, "priya01")
    with pytest.raises(HTTPException) as exc:
        delete_reply(str(uuid4()), user, session)
    assert exc.value.status_code == 404


def test_ac039_deleting_a_post_removes_its_replies(session: Session) -> None:
    author = _make_user(session, "omar22")
    replier = _make_user(session, "priya01")
    post = create_post(PostCreateIn(content="Sharing some thoughts"), author, session)
    reply = create_reply(post.id, ReplyCreateIn(text="Nice one!"), replier, session)

    delete_post(post.id, author, session)

    assert session.get(Reply, reply.id) is None
