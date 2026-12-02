"""GET /users/{username} and PATCH /users/me: the public profile and the signed-in
user's own edit of it.

GET /users/{username} needs no session: it is the profile anyone sees, and it is also
where AC-004's "never returned or displayed anywhere" is proved - the response carries
no password or hash field at all.

PATCH /users/me is the "account-only endpoint" US-003's tests reach the session with
(AC-007, AC-008): it requires a current session (app/auth.py's `current_user`), so a
revoked or expired token is refused before this body ever runs.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api_model import ApiModel
from app.auth import current_user, find_user_by_username
from app.database import get_db
from app.models import User

router = APIRouter(prefix="/users", tags=["Users"])


class PublicProfile(ApiModel):
    username: str
    bio: str | None = None


class UpdateProfileRequest(ApiModel):
    bio: str | None = None


@router.get("/{username}")
def get_profile(username: str, session: Annotated[Session, Depends(get_db)]) -> PublicProfile:
    user = find_user_by_username(session, username)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This profile does not exist.")
    return PublicProfile(username=user.username or "", bio=user.bio)


@router.patch("/me")
def update_me(
    body: UpdateProfileRequest,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> PublicProfile:
    if body.bio is not None:
        user.bio = body.bio
    session.commit()
    return PublicProfile(username=user.username or "", bio=user.bio)
