"""GET /users/{username} and PATCH /users/me: the public profile and the signed-in
user's own edit of it.

GET /users/{username} needs no session: it is the profile anyone sees, and it is also
where AC-004's "never returned or displayed anywhere" is proved - the response carries
no password or hash field at all.

PATCH /users/me is the "account-only endpoint" US-003's tests reach the session with
(AC-007, AC-008): it requires a current session (app/auth.py's `current_user`), so a
revoked or expired token is refused before this body ever runs.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api_model import ApiModel
from app.auth import current_user, find_user_by_username
from app.database import get_db
from app.errors import USER_NOT_FOUND
from app.models import Post, User
from app.schemas import PostOut, UserProfileOut

router = APIRouter(prefix="/users", tags=["Users"])


class PublicProfile(ApiModel):
    username: str
    bio: str | None = None


class UpdateProfileRequest(ApiModel):
    bio: str | None = None


@router.get(
    "/{username}", responses={USER_NOT_FOUND.status_code: {"description": USER_NOT_FOUND.message}}
)
def get_profile(username: str, session: Annotated[Session, Depends(get_db)]) -> UserProfileOut:
    user = find_user_by_username(session, username)
    if user is None:
        raise HTTPException(USER_NOT_FOUND.status_code, USER_NOT_FOUND.message)
    return UserProfileOut(
        username=user.username or "", display_name=user.username or "", bio=user.bio
    )


def _to_post_out(post: Post, author_username: str) -> PostOut:
    return PostOut(
        id=post.id,
        author_id=post.author_id,
        author_username=author_username,
        content=post.content,
        reply_count=post.reply_count,
        like_count=post.like_count,
        repost_count=post.repost_count,
        created_at=post.created_at,
    )


@router.get(
    "/{username}/posts",
    responses={USER_NOT_FOUND.status_code: {"description": USER_NOT_FOUND.message}},
)
def get_user_posts(username: str, session: Annotated[Session, Depends(get_db)]) -> list[PostOut]:
    user = find_user_by_username(session, username)
    if user is None:
        raise HTTPException(USER_NOT_FOUND.status_code, USER_NOT_FOUND.message)
    posts = session.scalars(
        select(Post).where(Post.author_id == user.id).order_by(Post.created_at.desc())
    ).all()
    return [_to_post_out(post, user.username or "") for post in posts]


@router.patch("/me")
def update_me(
    body: UpdateProfileRequest,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> PublicProfile:
    if body.bio is not None:
        user.bio = body.bio
    session.commit()
    return PublicProfile(username=user.username or "", bio=user.bio)
