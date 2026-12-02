"""GET /feed/following: the signed-in user's home feed (AC-001), reached right after
signup to prove the new account is actually signed in. Nobody follows anyone yet this
sprint, so it is always empty; a later story fills it in.
"""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.auth import current_user
from app.models import User

router = APIRouter(prefix="/feed", tags=["Feed"])


@router.get("/following")
def following_feed(user: Annotated[User, Depends(current_user)]) -> list[dict]:
    return []
