"""POST /auth/logout: revoke the current session token (AC-007, AC-008).

A separate router from app/auth.py (which owns /auth/login and /auth/me), the same
way app/routers/signup.py is. `current_session` (app/auth.py) already rejected a
token that names a revoked or expired session before this body ever runs; here we
only mark that session revoked, so the same token is rejected by `current_session`
from this moment on (AC-007), on this device and anywhere else it was used.
"""

from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import errors
from app.auth import current_session
from app.database import get_db
from app.models import UserSession
from app.schemas import LogoutResponse

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/logout",
    responses={
        errors.SESSION_EXPIRED.status_code: {
            "description": errors.SESSION_EXPIRED.message,
        },
    },
)
def logout(
    record: Annotated[UserSession, Depends(current_session)],
    session: Annotated[Session, Depends(get_db)],
) -> LogoutResponse:
    record.revoked_at = datetime.now(UTC)
    session.commit()
    return LogoutResponse()
