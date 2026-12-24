"""Firebase ID-token authentication without service-account credentials.

This verifier validates Firebase ID tokens with Google's rotating public
certificates. It intentionally does not perform Admin-SDK revocation or
disabled-user checks; see the authentication notes in the backend README.
"""

import os
import time
from typing import Any

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from google.auth import exceptions as google_auth_exceptions
from google.auth.transport.requests import Request
from google.oauth2 import id_token as google_id_token

bearer_scheme = HTTPBearer(auto_error=False)


def configured_firebase_projects() -> tuple[list[str], str]:
    """Return the allowlisted Firebase projects and the legacy-data primary project."""
    raw_projects = os.getenv("FIREBASE_PROJECT_IDS") or os.getenv("FIREBASE_PROJECT_ID", "")
    project_ids = list(dict.fromkeys(
        item.strip() for item in raw_projects.split(",") if item.strip()
    ))
    if not project_ids:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured.",
        )

    primary_project_id = os.getenv("FIREBASE_PRIMARY_PROJECT_ID", project_ids[0]).strip()
    if primary_project_id not in project_ids:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Primary authentication project must be in the allowed project list.",
        )
    return project_ids, primary_project_id


def _verify_for_project(token: str, project_id: str) -> dict[str, Any]:
    """Verify signature, expiry, issuer, audience, and Firebase auth_time."""
    claims = dict(google_id_token.verify_firebase_token(
        token,
        Request(),
        audience=project_id,
        clock_skew_in_seconds=0,
    ))

    # Firebase ID tokens include auth_time. Reject malformed or future values.
    auth_time = claims.get("auth_time")
    if isinstance(auth_time, bool) or not isinstance(auth_time, (int, float)):
        raise ValueError("Invalid Firebase auth_time claim.")
    if auth_time <= 0 or auth_time > time.time():
        raise ValueError("Invalid Firebase auth_time claim.")

    return claims


def verify_firebase_token(token: str) -> dict[str, Any]:
    """Verify a token against each explicitly allowlisted Firebase project."""
    project_ids, _ = configured_firebase_projects()
    for project_id in project_ids:
        try:
            claims = _verify_for_project(token, project_id)
        except (google_auth_exceptions.InvalidValue, ValueError):
            # Wrong audience/project, malformed claims, expired token, or bad signature.
            continue
        except google_auth_exceptions.GoogleAuthError:
            # Public certificate service/network failure is not an invalid user token.
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication verification is temporarily unavailable.",
            ) from None

        uid = claims.get("sub")
        if not isinstance(uid, str) or not uid.strip():
            continue
        claims["uid"] = uid
        claims["firebase_project_id"] = project_id
        return claims

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired authentication token.",
        headers={"WWW-Authenticate": "Bearer"},
    )


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict[str, Any]:
    """Return claims from a verified Firebase ID token with a namespaced identity."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    claims = verify_firebase_token(credentials.credentials)
    uid = claims.get("uid")
    project_id = claims.get("firebase_project_id")
    if (
        not isinstance(uid, str) or not uid.strip()
        or not isinstance(project_id, str) or not project_id.strip()
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication identity.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    claims["identity_key"] = f"{project_id}:{uid}"
    return claims
