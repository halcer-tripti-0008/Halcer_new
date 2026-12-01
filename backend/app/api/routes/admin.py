"""Internal endpoints for the team to manage site content. Need X-API-Key."""

from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query
from pydantic import BaseModel, Field

from app.api.deps import DbDep, json_body, require_admin
from app.core.errors import NotFoundError
from app.repositories.catalog import ArticleRepository, CaseStudyRepository, ClientRepository, DomainRepository
from app.repositories.content import ContentRepository
from app.repositories.roles import RoleRepository
from app.schemas.article import ArticleIn
from app.schemas.case_study import CaseStudyIn
from app.schemas.client import ClientIn
from app.schemas.common import ErrorResponse, OkResponse
from app.schemas.content import SLUG_PATTERN
from app.schemas.domain import DomainIn
from app.schemas.role import RoleIn

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(require_admin)],
    responses={401: {"model": ErrorResponse}, 503: {"model": ErrorResponse}},
)

# ---------- Site content: the same endpoints for each collection ----------


class Visibility(BaseModel):
    visible: bool


class Reorder(BaseModel):
    slugs: list[Annotated[str, Field(pattern=SLUG_PATTERN, max_length=120)]] = Field(max_length=500)


def _content_admin(path: str, label: str, repo_cls: type[ContentRepository], schema_in: type[BaseModel]) -> None:
    """GET /admin/<path> (all, incl. hidden), PUT /admin/<path>/{slug}, DELETE /admin/<path>/{slug}."""
    tag = f"admin: {label}"

    def repo(db: DbDep) -> ContentRepository:
        return repo_cls(db)

    Repo = Annotated[ContentRepository, Depends(repo)]

    @router.get(f"/{path}", summary=f"List all {label} (including hidden)", tags=[tag])
    def list_all(r: Repo) -> list[dict]:
        return [{**doc, "_id": str(doc["_id"])} for doc in r.list_all()]

    @router.get(f"/{path}/{{slug}}", summary=f"Get one of the {label} (including hidden)", tags=[tag])
    def get_one(slug: str, r: Repo) -> dict:
        doc = r.get(slug)
        if not doc:
            raise NotFoundError("Not found.")
        return {**doc, "_id": str(doc["_id"])}

    @router.put(f"/{path}/{{slug}}/visible", response_model=OkResponse, summary=f"Show or hide one of the {label}", tags=[tag])
    def set_visible(slug: str, body: Visibility, r: Repo) -> OkResponse:
        if not r.set_visible(slug, body.visible):
            raise NotFoundError("Not found.")
        return OkResponse()

    @router.post(f"/{path}/reorder", response_model=OkResponse, summary=f"Set the display order of the {label}", tags=[tag])
    def reorder(body: Reorder, r: Repo) -> OkResponse:
        r.reorder(body.slugs)
        return OkResponse()

    @router.put(f"/{path}/{{slug}}", response_model=OkResponse, summary=f"Create or update one of the {label}", tags=[tag])
    def upsert(
        slug: Annotated[str, Path(pattern=SLUG_PATTERN, max_length=120)],
        body: Annotated[dict, Depends(json_body)],
        r: Repo,
    ) -> OkResponse:
        # Body is validated here (not by FastAPI) so the slug in the URL wins over any slug in the body.
        item = schema_in.model_validate({**body, "slug": slug})
        r.upsert(item.model_dump())
        return OkResponse()

    @router.delete(f"/{path}/{{slug}}", response_model=OkResponse, summary=f"Hide (or permanently delete) one of the {label}", tags=[tag])
    def remove(slug: str, r: Repo, permanent: bool = Query(default=False, description="Delete instead of hiding")) -> OkResponse:
        found = r.delete(slug) if permanent else r.hide(slug)
        if not found:
            raise NotFoundError("Not found.")
        return OkResponse()


_content_admin("clients", "clients", ClientRepository, ClientIn)
_content_admin("domains", "job domains", DomainRepository, DomainIn)
_content_admin("roles", "job openings", RoleRepository, RoleIn)  # hiding a role closes it; applications are kept
_content_admin("articles", "articles", ArticleRepository, ArticleIn)
_content_admin("case-studies", "case studies", CaseStudyRepository, CaseStudyIn)
