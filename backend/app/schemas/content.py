"""Shared pieces for site content (clients, domains, roles, articles, case studies).

Every content item is keyed by a URL-safe `slug` and has an `order` (lower = shown first).
"""

from typing import Annotated

from fastapi import Path
from pydantic import BaseModel, ConfigDict, Field

SLUG_PATTERN = r"^[a-z0-9]+(?:-[a-z0-9]+)*$"

Slug = Field(pattern=SLUG_PATTERN, max_length=120)

# A slug taken from the URL path. Anything else ("..", "$ne", spaces, upper case) is refused with 422 before any
# database query runs, so path values can never carry query operators or reach a different record.
SlugPath = Annotated[str, Path(pattern=SLUG_PATTERN, max_length=120)]


class ContentBase(BaseModel):
    """Fields every content item shares. Unknown keys are ignored so the frontend's objects can be sent as-is."""

    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)

    slug: str = Slug
    order: int = Field(default=100, description="Display order; lower comes first")
