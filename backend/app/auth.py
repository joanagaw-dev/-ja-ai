"""Firebase ID-token authentication for the JAJa AI API."""

import os
from typing import Any

import firebase_admin
from firebase_admin import auth as firebase_auth
from firebase_admin import exceptions as firebase_exceptions
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from google.auth.exceptions import GoogleAuthError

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


def _firebase_app(project_id: str):
    """Get or initialize an isolated Firebase Admin app for one project."""
    try:
        return firebase_admin.get_app(project_id)
    except ValueError:
        try:
            return firebase_admin.initialize_app(
                options={"projectId": project_id},
                name=project_id,
            )
        except (firebase_exceptions.FirebaseError, GoogleAuthError, ValueError):
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication credentials are unavailable.",
            ) from None


def verify_firebase_token(token: str) -> dict[str, Any]:
    """Verify a token against each explicitly allowlisted Firebase project."""
    project_ids, _ = configured_firebase_projects()
    invalid_token_errors = (
        firebase_auth.InvalidIdTokenError,
        firebase_auth.ExpiredIdTokenError,
        firebase_auth.RevokedIdTokenError,
        firebase_auth.UserDisabledError,
        ValueError,
    )

    for project_id in project_ids:
        app = _firebase_app(project_id)
        if app.project_id != project_id:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication project configuration mismatch.",
            )
        try:
            claims = firebase_auth.verify_id_token(
                token,
                app=app,
                check_revoked=True,
            )
        except invalid_token_errors:
            continue
        except firebase_exceptions.FirebaseError:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication verification is temporarily unavailable.",
            ) from None

        verified_claims = dict(claims)
        verified_claims["firebase_project_id"] = project_id
        return verified_claims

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
