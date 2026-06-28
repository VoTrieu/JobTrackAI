from uuid import UUID

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlmodel import Session

from app.core.config import get_settings
from app.db.session import get_session
from app.models.user import User
from app.repositories.job_application import JobApplicationRepository

# Declares the "Bearer" auth scheme. FastAPI uses it to pull the token out of
# the `Authorization: Bearer <token>` header (and to render the auth box in docs).
bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    session: Session = Depends(get_session),
) -> User:
    """Resolve the authenticated user from the request's Bearer token.

    Raises 401 if the token is missing, malformed, expired, signed with the
    wrong key, or points at a user that no longer exists.
    """
    settings = get_settings()

    # One generic error for every failure mode: never reveal *why* auth failed.
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        # Verifies the signature with our secret AND checks `exp` automatically.
        # Any tampering, wrong key, or expiry raises JWTError.
        payload = jwt.decode(
            credentials.credentials,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        subject = payload.get("sub")
        if subject is None:
            raise credentials_exception
        user_id = UUID(subject)  # ValueError if `sub` isn't a valid UUID
    except (JWTError, ValueError):
        raise credentials_exception

    user = session.get(User, user_id)
    if user is None:
        raise credentials_exception

    return user

def get_application_repository(
    session: Session = Depends(get_session),
) -> JobApplicationRepository:
    return JobApplicationRepository(session)