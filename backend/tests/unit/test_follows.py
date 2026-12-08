"""Unit tests for the follow/unfollow logic (US-013): app/routers/follows.py."""

import secrets
from collections.abc import Iterator
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import Base
from app.models import Follow, User
from app.routers.follows import follow_user, unfollow_user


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


def _follows(session: Session, follower: User, followed: User) -> int:
    return len(
        session.scalars(
            select(Follow).where(
                Follow.follower_id == follower.id, Follow.followed_id == followed.id
            )
        ).all()
    )


def test_ac031_follow_adds_the_target_to_the_accounts_followed(session: Session) -> None:
    alice = _make_user(session, "alice1")
    bob = _make_user(session, "bob1")

    out = follow_user("bob1", alice, session)

    assert out.following is True
    assert out.username == "bob1"
    assert _follows(session, alice, bob) == 1


def test_ac031_following_an_unknown_username_is_rejected(session: Session) -> None:
    alice = _make_user(session, "alice1")

    with pytest.raises(HTTPException) as excinfo:
        follow_user("ghostuser404", alice, session)

    assert excinfo.value.status_code == 404


def test_ac031_tc106_following_an_already_followed_user_stays_a_single_row(
    session: Session,
) -> None:
    alice = _make_user(session, "alice1")
    bob = _make_user(session, "bob1")

    follow_user("bob1", alice, session)
    out = follow_user("bob1", alice, session)

    assert out.following is True
    assert _follows(session, alice, bob) == 1


def test_ac033_self_follow_is_rejected(session: Session) -> None:
    alice = _make_user(session, "alice1")

    with pytest.raises(HTTPException) as excinfo:
        follow_user("alice1", alice, session)

    assert excinfo.value.status_code == 400
    assert _follows(session, alice, alice) == 0


def test_ac032_unfollow_removes_the_target_from_the_accounts_followed(
    session: Session,
) -> None:
    alice = _make_user(session, "alice1")
    bob = _make_user(session, "bob1")
    follow_user("bob1", alice, session)

    out = unfollow_user("bob1", alice, session)

    assert out.following is False
    assert _follows(session, alice, bob) == 0


def test_ac032_tc108_unfollowing_someone_never_followed_is_not_an_error(
    session: Session,
) -> None:
    alice = _make_user(session, "alice1")
    carol = _make_user(session, "carol1")

    out = unfollow_user("carol1", alice, session)

    assert out.following is False
    assert _follows(session, alice, carol) == 0


def test_ac032_tc109_unfollowing_an_unknown_username_is_rejected(session: Session) -> None:
    alice = _make_user(session, "alice1")

    with pytest.raises(HTTPException) as excinfo:
        unfollow_user("ghostuser404", alice, session)

    assert excinfo.value.status_code == 404
