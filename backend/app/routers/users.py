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

from app.auth import current_user, find_user_by_username
from app.content_rendering import render_content
from app.database import get_db
from app.errors import BIO_TOO_LONG, DISPLAY_NAME_TOO_LONG, USER_NOT_FOUND
from app.models import Post, User
from app.schemas import (
    BIO_MAX_LENGTH,
    DISPLAY_NAME_MAX_LENGTH,
    PostOut,
    UserProfileOut,
    UserUpdateIn,
)

router = APIRouter(prefix="/users", tags=["Users"])


@router.get(
    "/{username}", responses={USER_NOT_FOUND.status_code: {"description": USER_NOT_FOUND.message}}
)
def get_profile(username: str, session: Annotated[Session, Depends(get_db)]) -> UserProfileOut:
    user = find_user_by_username(session, username)
    if user is None:
        raise HTTPException(USER_NOT_FOUND.status_code, USER_NOT_FOUND.message)
    return UserProfileOut(
        username=user.username or "",
        display_name=user.display_name or user.username or "",
        bio=user.bio,
    )


def _to_post_out(post: Post, author_username: str, session: Session) -> PostOut:
    return PostOut(
        id=post.id,
        author_id=post.author_id,
        author_username=author_username,
        content=render_content(post.content, session),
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
    return [_to_post_out(post, user.username or "", session) for post in posts]


@router.patch(
    "/me",
    responses={
        DISPLAY_NAME_TOO_LONG.status_code: {"description": DISPLAY_NAME_TOO_LONG.message},
        BIO_TOO_LONG.status_code: {"description": BIO_TOO_LONG.message},
    },
)
def update_me(
    body: UserUpdateIn,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> UserProfileOut:
    if body.display_name is not None:
        if len(body.display_name) > DISPLAY_NAME_MAX_LENGTH:
            raise HTTPException(DISPLAY_NAME_TOO_LONG.status_code, DISPLAY_NAME_TOO_LONG.message)
        user.display_name = body.display_name
    if body.bio is not None:
        if len(body.bio) > BIO_MAX_LENGTH:
            raise HTTPException(BIO_TOO_LONG.status_code, BIO_TOO_LONG.message)
        user.bio = body.bio
    session.add(user)
    session.commit()
    session.refresh(user)
    return UserProfileOut(
        username=user.username or "",
        display_name=user.display_name or user.username or "",
        bio=user.bio,
    )
