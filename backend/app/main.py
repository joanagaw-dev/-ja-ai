"""FastAPI application entry point for JAJa AI."""

from fastapi import Depends, FastAPI

from app.auth import get_current_user

app = FastAPI(
    title="ጃJa AI API",
    version="0.1.0",
    description="Backend foundation for the ጃJa AI platform.",
)


@app.get("/health", tags=["health"])
async def health_check() -> dict[str, str]:
    """Return a lightweight service health response."""
    return {"status": "ok", "service": "jaja-ai-api"}


@app.get("/api/v1/auth/me", tags=["authentication"])
async def current_user(claims: dict = Depends(get_current_user)) -> dict[str, str]:
    """Return the identity established by a verified Firebase ID token."""
    return {"uid": claims["uid"]}
