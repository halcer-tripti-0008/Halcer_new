"""Job openings. Card fields match `Role` in frontend/src/data/careers.ts; the detail fields match `JobDetail`."""

from pydantic import Field

from app.schemas.content import ContentBase
from app.schemas.domain import Practice


class RoleBase(ContentBase):
    title: str = Field(min_length=1, max_length=200)
    domain: str = Field(max_length=80, description="Domain slug, e.g. ai-genai")
    practice: Practice
    tag: str = ""
    posted: str = ""
    text: str = ""
    location: str = ""
    type: str = ""
    tier: str = ""
    # Job page (/careers/[slug])
    about: list[str] = []
    responsibilities: list[str] = []
    requirements: list[str] = []
    nice_to_have: list[str] = []


class RoleIn(RoleBase):
    is_open: bool = True


class RoleOut(RoleBase):
    pass
