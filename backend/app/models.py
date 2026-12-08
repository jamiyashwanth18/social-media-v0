"""SQLAlchemy models: one class per entity in the approved data model."""

from datetime import UTC, datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    username: Mapped[str | None] = mapped_column(String(50), nullable=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), nullable=False)
    bio: Mapped[str | None] = mapped_column(String(500), nullable=True)
    display_name: Mapped[str | None] = mapped_column(String(50), nullable=True)

    posts: Mapped[list["Post"]] = relationship(
        "Post", back_populates="author", cascade="all, delete-orphan"
    )


class Post(Base):
    """A user's post (US-004): shown reverse-chronologically on their public profile."""

    __tablename__ = "posts"
    __table_args__ = (
        Index("ix_posts_author_id_created_at", "author_id", "created_at"),
        Index("idx_posts_public_created_at", "is_public", "created_at"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    author_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    content: Mapped[str] = mapped_column(String(500), nullable=False)
    is_public: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    reply_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    like_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    repost_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(UTC), index=True
    )
    edited: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    author: Mapped["User"] = relationship("User", back_populates="posts")
    hashtags: Mapped[list["PostHashtag"]] = relationship(
        "PostHashtag", back_populates="post", cascade="all, delete-orphan"
    )


class PostHashtag(Base):
    """A #hashtag token found in a post's content (US-006), one row per occurrence."""

    __tablename__ = "post_hashtags"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    post_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("posts.id"), nullable=False, index=True
    )
    hashtag: Mapped[str] = mapped_column(String(100), nullable=False, index=True)

    post: Mapped["Post"] = relationship("Post", back_populates="hashtags")


class Follow(Base):
    """One user following another (US-011): `follower_id` follows `followed_id`. Feeds
    use this to select posts from the users the signed-in user follows (AC-027,
    AC-028). The API spec exposes no endpoint to create or remove a row; this story
    only reads the table.
    """

    __tablename__ = "follows"
    __table_args__ = (Index("ix_follows_follower_id", "follower_id"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    follower_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    followed_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)


class Like(Base):
    """One user's like of one post (US-014): `user_id` likes `post_id`. Liking the same
    post twice must never create a second row (AC-036), so routers/posts.py checks for
    an existing row before inserting one; a unique index enforces it at the database
    too.
    """

    __tablename__ = "likes"
    __table_args__ = (Index("ix_likes_user_id_post_id", "user_id", "post_id", unique=True),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    post_id: Mapped[str] = mapped_column(String(36), ForeignKey("posts.id"), nullable=False)


class Reply(Base):
    """A reply to a post (US-015): its text, author and timestamp. Listed
    reverse-chronologically under the post (AC-038); deleting one decreases the
    parent post's `reply_count` by one (AC-039).
    """

    __tablename__ = "replies"
    __table_args__ = (Index("ix_replies_post_id_created_at", "post_id", "created_at"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    post_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("posts.id"), nullable=False, index=True
    )
    author_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    content: Mapped[str] = mapped_column(String(500), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(UTC), index=True
    )


class UserSession(Base):
    """A signed-in session (US-003): one row per token issued by /auth/login or
    /auth/signup. `expires_at` slides forward on every authenticated request (AC-008:
    the session only lapses after its expiry time passes *without activity*), and
    `revoked_at` is set the moment /auth/logout is called (AC-007).
    """

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), nullable=False)
    issued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
