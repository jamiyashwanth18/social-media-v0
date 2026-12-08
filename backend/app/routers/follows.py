"""POST and DELETE /follows/{username}: the signed-in user follows or unfollows
another account (US-013).

POST was built in an earlier sprint because US-011's following feed (AC-027,
AC-028) depends on it: the only way the API lets a signed-in user follow someone,
which is how the feed gets anything to show. Following the same account twice is
idempotent rather than an error (AC-031, TC-106), since nothing needs it to behave
otherwise. DELETE is this story's addition (AC-032): it removes the relationship,
also idempotently (TC-108) - unfollowing someone not followed is not an error.
Self-follow is rejected on POST (AC-033, TC-111); the check itself is implemented
alongside the rest of this story's logic.
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user, find_user_by_username
from app.database import get_db
from app.errors import CANNOT_FOLLOW_SELF, USER_NOT_FOUND
from app.models import Follow, User
from app.schemas import FollowOut

router = APIRouter(prefix="/follows", tags=["Follows"])


@router.post(
    "/{username}",
    responses={
        USER_NOT_FOUND.status_code: {"description": USER_NOT_FOUND.message},
        CANNOT_FOLLOW_SELF.status_code: {"description": CANNOT_FOLLOW_SELF.message},
    },
)
def follow_user(
    username: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> FollowOut:
    followed = find_user_by_username(session, username)
    if followed is None:
        raise HTTPException(USER_NOT_FOUND.status_code, USER_NOT_FOUND.message)
    if followed.id == user.id:
        raise HTTPException(CANNOT_FOLLOW_SELF.status_code, CANNOT_FOLLOW_SELF.message)
    existing = session.scalar(
        select(Follow).where(Follow.follower_id == user.id, Follow.followed_id == followed.id)
    )
    if existing is None:
        session.add(Follow(id=str(uuid4()), follower_id=user.id, followed_id=followed.id))
        session.commit()
    return FollowOut(username=followed.username or "", following=True)


@router.delete(
    "/{username}",
    responses={USER_NOT_FOUND.status_code: {"description": USER_NOT_FOUND.message}},
)
def unfollow_user(
    username: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> FollowOut:
    """Removes the follow relationship if one exists (AC-032); unfollowing someone
    not currently followed is not an error (TC-108), it simply leaves nothing to do."""
    followed = find_user_by_username(session, username)
    if followed is None:
        raise HTTPException(USER_NOT_FOUND.status_code, USER_NOT_FOUND.message)
    existing = session.scalar(
        select(Follow).where(Follow.follower_id == user.id, Follow.followed_id == followed.id)
    )
    if existing is not None:
        session.delete(existing)
        session.commit()
    return FollowOut(username=followed.username or "", following=False)
