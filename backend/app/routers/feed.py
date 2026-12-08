"""GET /feed/following: the signed-in user's personalized feed (US-011).

Shows posts from the users the signed-in user follows, newest first (AC-027); an
empty `posts` list is the empty state when they follow no one yet (AC-028). The
frontend supplies the encouragement to follow people or visit the explore feed.
"""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.content_rendering import render_content
from app.database import get_db
from app.models import Follow, Post, User
from app.schemas import FollowingFeedOut, PostOut

router = APIRouter(prefix="/feed", tags=["Feed"])


@router.get("/following")
def following_feed(
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> FollowingFeedOut:
    """Posts from the users `user` follows, newest first (AC-027). Following nobody
    yields no rows from the join and an empty `posts` list (AC-028)."""
    posts = session.scalars(
        select(Post)
        .join(Follow, Follow.followed_id == Post.author_id)
        .where(Follow.follower_id == user.id)
        .order_by(Post.created_at.desc())
    ).all()
    return FollowingFeedOut(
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
