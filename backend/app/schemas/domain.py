"""Job domains (careers page "Choose your practice domain"). Same fields as `Domain` in frontend/src/data/careers.ts."""

from typing import Literal

from pydantic import AliasChoices, Field

from app.schemas.content import ContentBase

Practice = Literal["ai", "platforms", "cloud", "delivery"]
DomainIcon = Literal["monitor", "layers", "cloud", "bolt", "doc", "shield", "sliders", "server"]


class DomainBase(ContentBase):
    title: str = Field(min_length=1, max_length=120, examples=["AI & GenAI Engineering"])
    practice: Practice
    icon: DomainIcon = "layers"


class DomainIn(DomainBase):
    is_published: bool = True


class DomainOut(DomainBase):
    # The frontend calls the domain's slug `id` (Role.domain points at it); return both.
    id: str = Field(validation_alias=AliasChoices("slug", "id"))
