"""FastAPI application entry point for JAJa AI."""

from fastapi import FastAPI

app = FastAPI(
    title="ጃJa AI API",
    version="0.1.0",
    description="Backend foundation for the ጃJa AI platform.",
)


@app.get("/health", tags=["health"])
async def health_check() -> dict[str, str]:
    """Return a lightweight service health response."""
    return {"status": "ok", "service": "jaja-ai-api"}
