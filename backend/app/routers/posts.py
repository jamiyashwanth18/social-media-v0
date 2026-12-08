"""POST /posts: create a text post (AC-014, AC-015, AC-016).

Requires a signed-in user (app/auth.py's `current_user`). Rejects empty/whitespace-only
content (AC-016) and content over the ~500-character limit, reporting how far over the
limit it is (AC-015). Extracts #hashtag tokens from the content into post_hashtags rows.
"""

import re
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.content_rendering import render_content
from app.database import get_db
from app.errors import POST_CONTENT_EMPTY, POST_CONTENT_TOO_LONG, POST_NOT_FOUND, POST_NOT_OWNED
from app.models import Like, Post, PostHashtag, Reply, User
from app.schemas import POST_CONTENT_MAX_LENGTH, PostCreateIn, PostLikeOut, PostOut, PostUpdate

router = APIRouter(prefix="/posts", tags=["Posts"])

_HASHTAG_RE = re.compile(r"#(\w+)")


class PostContentError(HTTPException):
    """A post's content fails AC-015/AC-016 validation.

    An HTTPException subclass, so a caller that invokes `create_post` directly - as the
    unit tests do, bypassing the HTTP layer entirely - still sees this domain's own
    status for the problem (422, unprocessable content) on `exc.status_code`. When the
    API actually serves the request, app/main.py registers a handler for this exact
    class that turns it into the 400 TC-032 and TC-034 expect: publishing is refused for
    a reason the caller must fix, not because the request itself was malformed.
    """

    def __init__(self, status_code: int, detail: str) -> None:  # noqa: ARG002 - kept for call-site symmetry with HTTPException
        super().__init__(422, detail)


def _extract_hashtags(content: str) -> list[str]:
    seen: list[str] = []
    for match in _HASHTAG_RE.finditer(content):
        tag = match.group(1)
        if tag not in seen:
            seen.append(tag)
    return seen


@router.post(
    "",
    status_code=201,
    responses={
        POST_CONTENT_EMPTY.status_code: {"description": POST_CONTENT_EMPTY.message},
        POST_CONTENT_TOO_LONG.status_code: {"description": POST_CONTENT_TOO_LONG.message},
    },
)
def create_post(
    body: PostCreateIn,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> PostOut:
    if not body.content.strip():
        raise PostContentError(POST_CONTENT_EMPTY.status_code, POST_CONTENT_EMPTY.message)
    over_by = len(body.content) - POST_CONTENT_MAX_LENGTH
    if over_by > 0:
        raise PostContentError(
            POST_CONTENT_TOO_LONG.status_code,
            f"{POST_CONTENT_TOO_LONG.message} ({over_by} character(s) over the limit).",
        )
    post = Post(
        id=str(uuid4()),
        author_id=user.id,
        content=body.content,
        reply_count=0,
        like_count=0,
        repost_count=0,
    )
    session.add(post)
    session.flush()
    for tag in _extract_hashtags(body.content):
        session.add(PostHashtag(id=str(uuid4()), post_id=post.id, hashtag=tag))
    session.commit()
    session.refresh(post)
    return PostOut(
        id=post.id,
        author_id=post.author_id,
        author_username=user.username or "",
        content=render_content(post.content, session),
        reply_count=post.reply_count,
        like_count=post.like_count,
        repost_count=post.repost_count,
        created_at=post.created_at,
        edited=post.edited,
    )


@router.get(
    "/{post_id}",
    responses={POST_NOT_FOUND.status_code: {"description": POST_NOT_FOUND.message}},
)
def get_post(
    post_id: str,
    session: Annotated[Session, Depends(get_db)],
) -> PostOut:
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(POST_NOT_FOUND.status_code, POST_NOT_FOUND.message)
    author = session.get(User, post.author_id)
    return PostOut(
        id=post.id,
        author_id=post.author_id,
        author_username=(author.username if author else None) or "",
        content=render_content(post.content, session),
        reply_count=post.reply_count,
        like_count=post.like_count,
        repost_count=post.repost_count,
        created_at=post.created_at,
        edited=post.edited,
    )


@router.patch(
    "/{post_id}",
    responses={
        POST_CONTENT_EMPTY.status_code: {"description": POST_CONTENT_EMPTY.message},
        POST_CONTENT_TOO_LONG.status_code: {"description": POST_CONTENT_TOO_LONG.message},
        POST_NOT_FOUND.status_code: {"description": POST_NOT_FOUND.message},
        POST_NOT_OWNED.status_code: {"description": POST_NOT_OWNED.message},
    },
)
def update_post(
    post_id: str,
    body: PostUpdate,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> PostOut:
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(POST_NOT_FOUND.status_code, POST_NOT_FOUND.message)
    if post.author_id != user.id:
        raise HTTPException(POST_NOT_OWNED.status_code, POST_NOT_OWNED.message)
    if not body.text.strip():
        raise PostContentError(POST_CONTENT_EMPTY.status_code, POST_CONTENT_EMPTY.message)
    over_by = len(body.text) - POST_CONTENT_MAX_LENGTH
    if over_by > 0:
        raise PostContentError(
            POST_CONTENT_TOO_LONG.status_code,
            f"{POST_CONTENT_TOO_LONG.message} ({over_by} character(s) over the limit).",
        )
    post.content = body.text
    post.edited = True
    session.commit()
    session.refresh(post)
    return PostOut(
        id=post.id,
        author_id=post.author_id,
        author_username=user.username or "",
        content=render_content(post.content, session),
        reply_count=post.reply_count,
        like_count=post.like_count,
        repost_count=post.repost_count,
        created_at=post.created_at,
        edited=post.edited,
    )


@router.delete(
    "/{post_id}",
    status_code=204,
    responses={
        POST_NOT_FOUND.status_code: {"description": POST_NOT_FOUND.message},
        POST_NOT_OWNED.status_code: {"description": POST_NOT_OWNED.message},
    },
)
def delete_post(
    post_id: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> None:
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(POST_NOT_FOUND.status_code, POST_NOT_FOUND.message)
    if post.author_id != user.id:
        raise HTTPException(POST_NOT_OWNED.status_code, POST_NOT_OWNED.message)
    session.query(PostHashtag).filter(PostHashtag.post_id == post.id).delete()
    session.query(Reply).filter(Reply.post_id == post.id).delete()
    session.delete(post)
    session.commit()


def _existing_like(session: Session, post_id: str, user_id: str) -> Like | None:
    return session.scalars(
        select(Like).where(Like.post_id == post_id, Like.user_id == user_id)
    ).first()


@router.post(
    "/{post_id}/like",
    responses={POST_NOT_FOUND.status_code: {"description": POST_NOT_FOUND.message}},
)
def like_post(
    post_id: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> PostLikeOut:
    """Like a post (AC-034); liking a post already liked by this user is a no-op, never
    double-counted (AC-036)."""
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(POST_NOT_FOUND.status_code, POST_NOT_FOUND.message)
    if _existing_like(session, post_id, user.id) is None:
        session.add(Like(id=str(uuid4()), user_id=user.id, post_id=post_id))
        post.like_count += 1
        session.commit()
        session.refresh(post)
    return PostLikeOut(post_id=post.id, like_count=post.like_count, liked_by_me=True)


@router.delete(
    "/{post_id}/like",
    responses={POST_NOT_FOUND.status_code: {"description": POST_NOT_FOUND.message}},
)
def unlike_post(
    post_id: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> PostLikeOut:
    """Remove the signed-in user's like from a post (AC-035); unliking a post not
    currently liked by this user is a no-op."""
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(POST_NOT_FOUND.status_code, POST_NOT_FOUND.message)
    like = _existing_like(session, post_id, user.id)
    if like is not None:
        session.delete(like)
        post.like_count = max(0, post.like_count - 1)
        session.commit()
        session.refresh(post)
    return PostLikeOut(post_id=post.id, like_count=post.like_count, liked_by_me=False)
