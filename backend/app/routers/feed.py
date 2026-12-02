"""GET /feed/following: the signed-in user's home feed (AC-001), reached right after
signup to prove the new account is actually signed in. Nobody follows anyone yet this
sprint, so it is always empty; a later story fills it in.
"""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.content_rendering import render_content
from app.database import get_db
from app.models import Post, User
from app.schemas import PostOut

router = APIRouter(prefix="/feed", tags=["Feed"])


@router.get("/explore")
def explore_feed(session: Annotated[Session, Depends(get_db)]) -> list[PostOut]:
    """Recent public posts site-wide, reverse-chronological (AC-040, AC-041): no
    session or consent choice is required, since the consent notice is a front-end
    overlay that never gates access to site content.
    """
    posts = session.scalars(
        select(Post).join(User, Post.author_id == User.id).order_by(Post.created_at.desc())
    ).all()
    return [
        PostOut(
            id=post.id,
            author_id=post.author_id,
            author_username=post.author.username or "",
            content=render_content(post.content, session),
            reply_count=post.reply_count,
            like_count=post.like_count,
            repost_count=post.repost_count,
            created_at=post.created_at,
        )
        for post in posts
    ]


@router.get("/following")
def following_feed(user: Annotated[User, Depends(current_user)]) -> list[dict]:
    return []
