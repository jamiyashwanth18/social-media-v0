"""GET /feed/explore: recent public posts site-wide, newest first (AC-014, US-010).

No session is required: like a public profile, the explore feed is visible to anyone,
signed in or not.
"""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.content_rendering import render_content
from app.database import get_db
from app.models import Post, User
from app.schemas import PostOut

router = APIRouter(prefix="/feed", tags=["Feed"])


@router.get("/explore")
def explore_feed(session: Annotated[Session, Depends(get_db)]) -> list[PostOut]:
    rows = session.execute(
        select(Post, User.username)
        .join(User, Post.author_id == User.id)
        .order_by(Post.created_at.desc())
    ).all()
    return [
        PostOut(
            id=post.id,
            author_id=post.author_id,
            author_username=username or "",
            content=render_content(post.content, session),
            reply_count=post.reply_count,
            like_count=post.like_count,
            repost_count=post.repost_count,
            created_at=post.created_at,
        )
        for post, username in rows
    ]
