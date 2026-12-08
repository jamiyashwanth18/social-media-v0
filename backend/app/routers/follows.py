"""POST /follows/{username}: the signed-in user follows another account (US-013).

Built this sprint because US-011's following feed (AC-027, AC-028) depends on it: the
only way the API lets a signed-in user follow someone, which is how the feed gets
anything to show. Following the same account twice is idempotent rather than an
error, since nothing in this sprint's stories needs it to behave otherwise.
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user, find_user_by_username
from app.database import get_db
from app.errors import USER_NOT_FOUND
from app.models import Follow, User
from app.schemas import FollowOut

router = APIRouter(prefix="/follows", tags=["Follows"])


@router.post(
    "/{username}",
    responses={USER_NOT_FOUND.status_code: {"description": USER_NOT_FOUND.message}},
)
def follow_user(
    username: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> FollowOut:
    followed = find_user_by_username(session, username)
    if followed is None:
        raise HTTPException(USER_NOT_FOUND.status_code, USER_NOT_FOUND.message)
    existing = session.scalar(
        select(Follow).where(Follow.follower_id == user.id, Follow.followed_id == followed.id)
    )
    if existing is None:
        session.add(Follow(id=str(uuid4()), follower_id=user.id, followed_id=followed.id))
        session.commit()
    return FollowOut(username=followed.username or "")
