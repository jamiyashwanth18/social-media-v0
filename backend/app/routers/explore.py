"""GET /feed/explore: recent public posts site-wide, newest first (AC-025, AC-026,
US-010).

No session is required: like a public profile, the explore feed is visible to anyone,
signed in or not. The route is a stub for now; selection/ordering/exclusion logic is
implemented in a later step.
"""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.content_rendering import render_content
from app.database import get_db
from app.models import Post, User
from app.schemas import ExploreFeedOut, PostOut

router = APIRouter(prefix="/feed", tags=["Feed"])


@router.get("/explore")
def explore_feed(session: Annotated[Session, Depends(get_db)]) -> ExploreFeedOut:
    """Public posts site-wide, newest first (AC-025). The inner join on `User` drops
    any post whose author's account no longer exists (AC-026); a post itself is
    "removed" by deleting its row (app/routers/posts.py's delete_post), so it is
    already gone from this query without any extra filter.
    """
    posts = session.scalars(
        select(Post)
        .join(User, Post.author_id == User.id)
        .where(Post.is_public.is_(True))
        .order_by(Post.created_at.desc())
    ).all()
    return ExploreFeedOut(
        posts=[
            PostOut(
                id=post.id,
                author_id=post.author_id,
                author_username=post.author.username or "",
                content=render_content(post.content, session),
                reply_count=post.reply_count,
                like_count=post.like_count,
                repost_count=post.repost_count,
                created_at=post.created_at,
                edited=post.edited,
            )
            for post in posts
        ]
    )
