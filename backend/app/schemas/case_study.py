"""Case studies ("Our Case Studies" on home, /projects/[slug]). Same fields as `CaseStudy` in frontend/src/data/projects.ts."""

from pydantic import BaseModel, Field

from app.schemas.content import ContentBase


Lines = list[str]  # module-level alias: the `list` field below would shadow the builtin inside the class


class CaseSection(BaseModel):
    heading: str = Field(min_length=1, max_length=200)
    text: Lines | None = None
    list: Lines | None = None
    after: Lines | None = None


class CaseFlow(BaseModel):
    heading: str
    intro: str = ""
    steps: Lines = []


class CaseResult(BaseModel):
    heading: str = "Result"
    text: str


class CaseStudyBase(ContentBase):
    n: int = Field(ge=1, description="Case study number shown on the card")
    title: str = Field(min_length=1, max_length=200)
    tag: str = Field(default="", max_length=60, examples=["LLM evaluation"])
    summary: str = Field(default="", max_length=1000)


class CaseStudySummary(CaseStudyBase):
    """Tile in the home page bento (no body)."""


class CaseStudyIn(CaseStudyBase):
    sections: list[CaseSection] = []
    flow: CaseFlow | None = None
    result: CaseResult
    is_published: bool = True


class CaseStudyOut(CaseStudyBase):
    sections: list[CaseSection] = []
    flow: CaseFlow | None = None
    result: CaseResult
