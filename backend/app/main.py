from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings

settings = get_settings()

# Keep browser CORS origins aligned with the explicitly approved JA Robot
# Preview origins in the Live token endpoint.
allowed_origins = {
    origin.strip().rstrip("/")
    for origin in (settings.web_origins or settings.web_origin).split(",")
    if origin.strip()
}
allowed_origins.update(
    {
        "https://ja-ai-git-feature-ja-robot-conver-cb3bf2-joanagaw-devs-projects.vercel.app",
        "https://ja-ogcl4qewj-joanagaw-devs-projects.vercel.app",
        "https://ja-k1mb8hst9-joanagaw-devs-projects.vercel.app",
        "https://ja-ai-git-feature-ja-robot-3d-animation-joanagaw-devs-projects.vercel.app",
        "https://ja-duet210dp-joanagaw-devs-projects.vercel.app",
        "https://ja-el80d1tta-joanagaw-devs-projects.vercel.app",
        "https://ja-ai-git-feature-ja-robot-premiu-3f2484-joanagaw-devs-projects.vercel.app",
        "https://ja-64lbk22b6-joanagaw-devs-projects.vercel.app",
    }
)

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="API foundation for the ጃJa AI platform.",
    docs_url="/docs",
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(allowed_origins),
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(api_router, prefix=settings.api_v1_prefix)


@app.get("/", include_in_schema=False)
async def root() -> dict[str, str]:
    return {"service": "jaja-ai-api", "docs": "/docs"}
