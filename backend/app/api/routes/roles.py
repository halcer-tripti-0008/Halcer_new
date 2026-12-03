from fastapi import APIRouter, Query

from app.api.deps import RolesDep
from app.core.errors import NotFoundError
from app.schemas.common import ErrorResponse
from app.schemas.content import SlugPath
from app.schemas.domain import Practice
from app.schemas.role import RoleOut

router = APIRouter(prefix="/roles", tags=["careers"])


@router.get("", response_model=list[RoleOut], summary="List open roles")
def list_roles(roles: RolesDep, practice: Practice | None = Query(default=None)) -> list[dict]:
    return roles.list_visible({"practice": practice} if practice else None)


@router.get("/{slug}", response_model=RoleOut, summary="Get one open role", responses={404: {"model": ErrorResponse}})
def get_role(slug: SlugPath, roles: RolesDep) -> dict:
    role = roles.get_visible(slug)
    if not role:
        raise NotFoundError("This role is no longer open.")
    return role
