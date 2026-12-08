"""API error codes.

One constant per error a route can return beyond the generic FastAPI validation
response, each pairing the HTTP status FastAPI raises with the short, stable message
shown to the person using the app. Handlers raise `HTTPException(CODE.status_code,
CODE.message)`; routes declare `CODE.status_code` in their OpenAPI `responses=` so the
generated client knows the shape to expect.
"""

from dataclasses import dataclass

from fastapi import status


@dataclass(frozen=True)
class ApiError:
    status_code: int
    message: str


# POST /auth/signup (AC-002): the email on the form already belongs to an account.
EMAIL_ALREADY_REGISTERED = ApiError(
    status.HTTP_409_CONFLICT,
    "This email address is already registered.",
)

# POST /auth/signup: the username on the form already belongs to an account.
USERNAME_ALREADY_REGISTERED = ApiError(
    status.HTTP_409_CONFLICT,
    "This username is already taken.",
)

# POST /auth/login (AC-006, NFR-003): the email/password combination does not match any
# account. One message for both causes, so the response never reveals which field was wrong.
INVALID_CREDENTIALS = ApiError(
    status.HTTP_401_UNAUTHORIZED,
    "Incorrect email or password.",
)

# POST /auth/logout, and every account-only endpoint (AC-007, AC-008): the session token
# given has already been signed out, or has reached its expiry time without activity.
SESSION_EXPIRED = ApiError(
    status.HTTP_401_UNAUTHORIZED,
    "Your session has expired. Sign in again.",
)

# GET /users/{username}, GET /users/{username}/posts (AC-010): no account has this username.
USER_NOT_FOUND = ApiError(
    status.HTTP_404_NOT_FOUND,
    "This profile does not exist.",
)

# PATCH /users/me (AC-012): the display name given is longer than the allowed length.
DISPLAY_NAME_TOO_LONG = ApiError(
    status.HTTP_422_UNPROCESSABLE_ENTITY,
    "Display name is too long.",
)

# PATCH /users/me (AC-012): the bio given is longer than the allowed length.
BIO_TOO_LONG = ApiError(
    status.HTTP_422_UNPROCESSABLE_ENTITY,
    "Bio is too long.",
)

# POST /posts (AC-016): the post text is empty or only whitespace.
POST_CONTENT_EMPTY = ApiError(
    status.HTTP_400_BAD_REQUEST,
    "Post text cannot be empty.",
)

# POST /posts (AC-015): the post text exceeds the ~500-character limit.
POST_CONTENT_TOO_LONG = ApiError(
    status.HTTP_400_BAD_REQUEST,
    "Post text is over the character limit.",
)

# GET /posts/{id}, PATCH /posts/{id}: no post has this id.
POST_NOT_FOUND = ApiError(
    status.HTTP_404_NOT_FOUND,
    "This post does not exist.",
)

# PATCH /posts/{id} (AC-019, NFR-004): the caller is not this post's author.
POST_NOT_OWNED = ApiError(
    status.HTTP_403_FORBIDDEN,
    "You can only edit your own posts.",
)

# POST /follows/{username} (AC-033): a user cannot follow themselves, so no follow
# control is ever offered, or honoured, for one's own account.
CANNOT_FOLLOW_SELF = ApiError(
    status.HTTP_400_BAD_REQUEST,
    "You cannot follow yourself.",
)

# POST /posts/{id}/replies (AC-037): the reply text is empty or only whitespace.
REPLY_CONTENT_EMPTY = ApiError(
    status.HTTP_400_BAD_REQUEST,
    "Reply text cannot be empty.",
)

# POST /posts/{id}/replies (AC-037): the reply text exceeds the ~500-character limit.
REPLY_CONTENT_TOO_LONG = ApiError(
    status.HTTP_400_BAD_REQUEST,
    "Reply text is over the character limit.",
)

# DELETE /replies/{id}: no reply has this id.
REPLY_NOT_FOUND = ApiError(
    status.HTTP_404_NOT_FOUND,
    "This reply does not exist.",
)

# DELETE /replies/{id} (AC-039): the caller is not this reply's author.
REPLY_NOT_OWNED = ApiError(
    status.HTTP_403_FORBIDDEN,
    "You can only delete your own replies.",
)
