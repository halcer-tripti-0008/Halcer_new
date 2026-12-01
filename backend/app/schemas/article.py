"""Insights articles (/insights and /insights/[slug]). Same fields as `Article` in frontend/src/data/articles.ts."""

from pydantic import BaseModel, Field

from app.schemas.content import ContentBase


class ArticleSection(BaseModel):
    heading: str = Field(min_length=1, max_length=200)
    paragraphs: list[str] = []


class ArticleBase(ContentBase):
    title: str = Field(min_length=1, max_length=200)
    summary: str = Field(default="", max_length=1000)
    kind: str = Field(default="", max_length=60, examples=["Client story"])
    topic: str = Field(default="", max_length=60, examples=["Delivery"])
    date: str = Field(default="", max_length=40, examples=["30 July 2026"])
    read: str = Field(default="", max_length=20, examples=["8 min"])
    image: str = Field(default="", max_length=300)


class ArticleSummary(ArticleBase):
    """Card on the Insights page (no body)."""


class ArticleIn(ArticleBase):
    intro: list[str] = []
    sections: list[ArticleSection] = []
    closing: str | None = None
    is_published: bool = True


class ArticleOut(ArticleBase):
    intro: list[str] = []
    sections: list[ArticleSection] = []
    closing: str | None = None
