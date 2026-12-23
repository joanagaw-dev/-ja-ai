import httpx
from fastapi import APIRouter, HTTPException

from app.core.config import get_settings
from app.schemas.research import ResearchRequest, ResearchResponse, ResearchSource

router = APIRouter(prefix="/research", tags=["research"])


@router.post(
    "/search",
    response_model=ResearchResponse,
    summary="Search the web and return source-grounded results",
)
async def search_web(request: ResearchRequest) -> ResearchResponse:
    settings = get_settings()
    if not settings.tavily_api_key:
        raise HTTPException(
            status_code=503,
            detail="Web research is not configured on the server.",
        )

    timeout = httpx.Timeout(20.0, connect=5.0)
    payload = {
        "query": request.query,
        "topic": request.topic,
        "search_depth": request.search_depth,
        "max_results": request.max_results,
        "include_answer": False,
        "include_raw_content": False,
        "include_images": False,
    }
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(
                "https://api.tavily.com/search",
                headers={
                    "Authorization": f"Bearer {settings.tavily_api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="Web research request timed out.") from exc
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Web research provider returned HTTP {exc.response.status_code}.",
        ) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Web research provider connection failed.") from exc
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=502, detail="Web research provider returned invalid data.") from exc

    raw_results = data.get("results", [])
    if not isinstance(raw_results, list):
        raise HTTPException(status_code=502, detail="Web research provider returned invalid results.")

    sources: list[ResearchSource] = []
    for item in raw_results:
        if not isinstance(item, dict):
            continue
        title = item.get("title")
        url = item.get("url")
        content = item.get("content")
        if not all(isinstance(value, str) and value.strip() for value in (title, url, content)):
            continue
        try:
            sources.append(
                ResearchSource(
                    title=title[:500],
                    url=url,
                    content=content[:5000],
                    score=item.get("score"),
                    published_date=item.get("published_date"),
                )
            )
        except ValueError:
            continue

    return ResearchResponse(
        query=request.query,
        sources=sources,
        source_count=len(sources),
    )
