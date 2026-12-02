"""Case studies (home page tiles, /case-studies, /projects/[slug]). Same fields as `CaseStudy` in frontend/src/data/projects.ts.

Each page has fixed sections: overview, challenges, tailored transformation, transformative solutions,
an optional step-by-step flow, ongoing partnership, then the technology stack and project facts.
"""

import re

from pydantic import BaseModel, Field, field_validator

from app.schemas.content import ContentBase


Lines = list[str]  # module-level alias: the `list` field below would shadow the builtin inside the class


class CaseBlock(BaseModel):
    """A section body: paragraphs, bullet points, then paragraphs after the bullets (all optional)."""

    text: Lines | None = None
    list: Lines | None = None
    after: Lines | None = None


class CaseFlow(BaseModel):
    heading: str
    intro: str = ""
    steps: Lines = []


class CaseFact(BaseModel):
    label: str = Field(min_length=1, max_length=60, examples=["Geolocation"])
    value: str = Field(min_length=1, max_length=200, examples=["UK"])


class CaseStudyBase(ContentBase):
    n: int = Field(ge=1, description="Case study number shown on the card")
    title: str = Field(min_length=1, max_length=200)
    tag: str = Field(default="", max_length=60, examples=["LLM evaluation"])
    summary: str = Field(default="", max_length=1000)
    image: str = Field(default="", max_length=300, description="Picture: a site path (/media/... upload or /assets/...) or an https:// link")
    bg: str = Field(default="#0a0a0a", description="Frame colour around the picture, #rrggbb")

    @field_validator("image")
    @classmethod
    def _image_address(cls, v: str) -> str:
        v = v.strip()
        if v and not re.fullmatch(r"(/(?!/)|https?://)\S+", v):
            raise ValueError("Upload a picture, or use an address starting with / or https://")
        return v

    @field_validator("bg")
    @classmethod
    def _hex_colour(cls, v: str) -> str:
        v = v.strip().lower() or "#0a0a0a"
        if not re.fullmatch(r"#[0-9a-f]{6}", v):
            raise ValueError("Use a colour like #0a0a0a")
        return v


class CaseStudySummary(CaseStudyBase):
    """Tile on the home page and the Case Studies page (no body)."""


class CaseStudyBody(BaseModel):
    overview: Lines = []
    challenges: CaseBlock = CaseBlock()
    transformation: CaseBlock = CaseBlock()
    solutions: CaseBlock = CaseBlock()
    flow: CaseFlow | None = None
    partnership: Lines = []
    stack: Lines = Field(default=[], description="Technologies, one per item, e.g. Python")
    facts: list[CaseFact] = []


class CaseStudyIn(CaseStudyBase, CaseStudyBody):
    is_published: bool = True


class CaseStudyOut(CaseStudyBase, CaseStudyBody):
    pass
