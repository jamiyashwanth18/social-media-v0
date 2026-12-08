"""Replies to a post (US-015): create, list and author-only delete.

Keeps the parent post's `reply_count` in sync: creating a reply increases it by one
(AC-037) and deleting a reply decreases it by one (AC-039), never below zero.
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.content_rendering import render_content
from app.database import get_db
from app.errors import (
    POST_NOT_FOUND,
    REPLY_CONTENT_EMPTY,
    REPLY_CONTENT_TOO_LONG,
    REPLY_NOT_FOUND,
    REPLY_NOT_OWNED,
)
from app.models import Post, Reply, User
from app.schemas import REPLY_CONTENT_MAX_LENGTH, RepliesOut, ReplyCreateIn, ReplyOut

router = APIRouter(tags=["Replies"])


def _reply_out(reply: Reply, session: Session) -> ReplyOut:
    author = session.get(User, reply.author_id)
    return ReplyOut(
        id=reply.id,
        post_id=reply.post_id,
        author_id=reply.author_id,
        author_username=(author.username if author else None) or "",
        content=render_content(reply.content, session),
        created_at=reply.created_at,
    )


@router.post(
    "/posts/{post_id}/replies",
    status_code=201,
    responses={
        REPLY_CONTENT_EMPTY.status_code: {"description": REPLY_CONTENT_EMPTY.message},
        REPLY_CONTENT_TOO_LONG.status_code: {"description": REPLY_CONTENT_TOO_LONG.message},
        POST_NOT_FOUND.status_code: {"description": POST_NOT_FOUND.message},
    },
)
def create_reply(
    post_id: str,
    body: ReplyCreateIn,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> ReplyOut:
    """Reply to a post with text within the ~500-character limit (AC-037)."""
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(POST_NOT_FOUND.status_code, POST_NOT_FOUND.message)
    if not body.text.strip():
        raise HTTPException(REPLY_CONTENT_EMPTY.status_code, REPLY_CONTENT_EMPTY.message)
    over_by = len(body.text) - REPLY_CONTENT_MAX_LENGTH
    if over_by > 0:
        raise HTTPException(
            REPLY_CONTENT_TOO_LONG.status_code,
            f"{REPLY_CONTENT_TOO_LONG.message} ({over_by} character(s) over the limit).",
        )
    reply = Reply(
        id=str(uuid4()),
        post_id=post.id,
        author_id=user.id,
        content=body.text,
    )
    session.add(reply)
    post.reply_count += 1
    session.commit()
    session.refresh(reply)
    return _reply_out(reply, session)


@router.get(
    "/posts/{post_id}/replies",
    responses={POST_NOT_FOUND.status_code: {"description": POST_NOT_FOUND.message}},
)
def list_replies(
    post_id: str,
    session: Annotated[Session, Depends(get_db)],
) -> RepliesOut:
    """A post's replies, reverse-chronological, each with author and timestamp (AC-038)."""
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(POST_NOT_FOUND.status_code, POST_NOT_FOUND.message)
    replies = session.scalars(
        select(Reply).where(Reply.post_id == post_id).order_by(Reply.created_at.desc())
    ).all()
    return RepliesOut(replies=[_reply_out(reply, session) for reply in replies])


@router.delete(
    "/replies/{reply_id}",
    status_code=204,
    responses={
        REPLY_NOT_FOUND.status_code: {"description": REPLY_NOT_FOUND.message},
        REPLY_NOT_OWNED.status_code: {"description": REPLY_NOT_OWNED.message},
    },
)
def delete_reply(
    reply_id: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> None:
    """Author-only delete of a reply; decreases the parent post's reply count (AC-039)."""
    reply = session.get(Reply, reply_id)
    if reply is None:
        raise HTTPException(REPLY_NOT_FOUND.status_code, REPLY_NOT_FOUND.message)
    if reply.author_id != user.id:
        raise HTTPException(REPLY_NOT_OWNED.status_code, REPLY_NOT_OWNED.message)
    post = session.get(Post, reply.post_id)
    session.delete(reply)
    if post is not None:
        post.reply_count = max(0, post.reply_count - 1)
    session.commit()
