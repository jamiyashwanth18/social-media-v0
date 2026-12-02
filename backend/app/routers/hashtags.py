"""GET /hashtags/{tag}/posts (AC-024): public posts containing a hashtag."""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.content_rendering import render_content
from app.database import get_db
from app.models import Post, PostHashtag, User
from app.schemas import HashtagPostsOut, PostOut

router = APIRouter(prefix="/hashtags", tags=["hashtags"])


@router.get("/{tag}/posts", response_model=HashtagPostsOut)
async def get_hashtag_posts(
    tag: str,
    session: Annotated[Session, Depends(get_db)],
) -> HashtagPostsOut:
    """Public posts containing `tag` (case-insensitive), newest first. No auth required."""
    posts = session.scalars(
        select(Post)
        .join(PostHashtag, PostHashtag.post_id == Post.id)
        .join(User, Post.author_id == User.id)
        .where(func.lower(PostHashtag.hashtag) == tag.lower())
        .order_by(Post.created_at.desc())
    ).all()
    return HashtagPostsOut(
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
