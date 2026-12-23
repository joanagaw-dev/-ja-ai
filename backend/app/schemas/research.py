from typing import Literal

from pydantic import BaseModel, Field, HttpUrl


ResearchTopic = Literal["general", "news", "finance"]


class ResearchRequest(BaseModel):
    query: str = Field(min_length=3, max_length=2000)
    topic: ResearchTopic = "general"
    max_results: int = Field(default=5, ge=1, le=8)
    search_depth: Literal["basic", "advanced"] = "basic"


class ResearchSource(BaseModel):
    title: str
    url: HttpUrl
    content: str
    score: float | None = None
    published_date: str | None = None


class ResearchResponse(BaseModel):
    query: str
    sources: list[ResearchSource]
    source_count: int
