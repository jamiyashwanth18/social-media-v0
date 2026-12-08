"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

from datetime import datetime

from pydantic import Field

from app.api_model import ApiModel

# Placeholder minimum (AC-001/AC-003): the product has not chosen the real minimum
# length yet, so this is the value validated and documented until it does.
SIGNUP_MIN_PASSWORD_LENGTH = 8


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class SignupRequest(ApiModel):
    """POST /auth/signup body (AC-001, AC-002, AC-003)."""

    email: str = Field(min_length=1)
    username: str = Field(min_length=1)
    password: str = Field(min_length=SIGNUP_MIN_PASSWORD_LENGTH)


class LogoutResponse(ApiModel):
    """POST /auth/logout body (AC-007): confirms the session token was revoked."""

    message: str = "Signed out."


class UserProfileOut(ApiModel):
    """GET /users/{username} body (AC-009): the public profile."""

    username: str
    display_name: str
    bio: str | None = None


DISPLAY_NAME_MAX_LENGTH = 50
BIO_MAX_LENGTH = 160


class UserUpdateIn(ApiModel):
    """PATCH /users/me body (AC-011, AC-012): fields are optional, only those given change."""

    display_name: str | None = Field(default=None, max_length=DISPLAY_NAME_MAX_LENGTH)
    bio: str | None = Field(default=None, max_length=BIO_MAX_LENGTH)


POST_CONTENT_MAX_LENGTH = 500


class PostCreateIn(ApiModel):
    """POST /posts body (AC-014, AC-015, AC-016)."""

    content: str


class PostUpdate(ApiModel):
    """PATCH /posts/{id} body (AC-018): the post's new text.

    Not constrained by Field(max_length=...): the ~500-character limit and the
    empty/whitespace-only rule are both domain validation (AC-015, AC-016/AC-018)
    reported as a 400 PostContentError, not a 422 FastAPI body-validation error.
    """

    text: str


class PostOut(ApiModel):
    """One row of GET /users/{username}/posts (AC-009): a post with its counts."""

    id: str
    author_id: str
    author_username: str
    content: str
    reply_count: int
    like_count: int
    repost_count: int
    created_at: datetime
    edited: bool = False


class PostLikeOut(ApiModel):
    """POST and DELETE /posts/{id}/like body (AC-034, AC-035, AC-036): the resulting
    like count and whether the signed-in user likes this post. Liking an already-liked
    post, or unliking a post not liked, is idempotent: the response always reflects the
    post's current state, never a double count."""

    post_id: str
    like_count: int
    liked_by_me: bool


class HashtagPostsOut(ApiModel):
    """GET /hashtags/{tag}/posts body (AC-024): public posts with this hashtag, newest first."""

    posts: list[PostOut]


class ExploreFeedOut(ApiModel):
    """GET /feed/explore body (AC-025, AC-026): public posts site-wide, newest first,
    excluding removed posts and posts whose author's account was deleted."""

    posts: list[PostOut]


class FollowOut(ApiModel):
    """POST and DELETE /follows/{username} body (US-013, AC-031, AC-032): confirms
    whether the signed-in user now follows this account. `following` is true after a
    successful follow and false after a successful unfollow (or when there was
    nothing to unfollow, TC-108), so the frontend always knows the resulting state
    without a second call."""

    username: str
    following: bool


class FollowingFeedOut(ApiModel):
    """GET /feed/following body (AC-027, AC-028): posts from the people the signed-in
    user follows, newest first. An empty `posts` list is the empty state (AC-028); the
    frontend supplies the encouragement to follow people or visit the explore feed."""

    posts: list[PostOut]


REPLY_CONTENT_MAX_LENGTH = 500


class ReplyCreateIn(ApiModel):
    """POST /posts/{id}/replies body (AC-037): the reply's text.

    Not constrained by Field(max_length=...): the ~500-character limit and the
    empty/whitespace-only rule are both domain validation (AC-037), reported as a 400,
    not a 422 FastAPI body-validation error.
    """

    text: str


class ReplyOut(ApiModel):
    """One reply to a post (AC-037, AC-038): its text, author and timestamp."""

    id: str
    post_id: str
    author_id: str
    author_username: str
    content: str
    created_at: datetime


class RepliesOut(ApiModel):
    """GET /posts/{id}/replies body (AC-038): a post's replies, reverse-chronological."""

    replies: list[ReplyOut]
