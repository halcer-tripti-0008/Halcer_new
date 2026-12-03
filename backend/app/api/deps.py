"""FastAPI dependencies shared by the routes."""

import json
import secrets
from typing import Annotated, Any

from fastapi import Depends, Header, Request
from pymongo.database import Database

from app.core.config import Settings, get_settings
from app.core.errors import AppError, UnauthorizedError
from app.db.mongo import get_db
from app.repositories.catalog import ArticleRepository, CaseStudyRepository, ClientRepository, DomainRepository
from app.repositories.media import MediaRepository
from app.repositories.roles import RoleRepository

SettingsDep = Annotated[Settings, Depends(get_settings)]
DbDep = Annotated[Database, Depends(get_db)]


def get_roles(db: DbDep) -> RoleRepository:
    return RoleRepository(db)


def get_clients(db: DbDep) -> ClientRepository:
    return ClientRepository(db)


def get_domains(db: DbDep) -> DomainRepository:
    return DomainRepository(db)


def get_articles(db: DbDep) -> ArticleRepository:
    return ArticleRepository(db)


def get_case_studies(db: DbDep) -> CaseStudyRepository:
    return CaseStudyRepository(db)


def get_media(db: DbDep) -> MediaRepository:
    return MediaRepository(db)


MediaDep = Annotated[MediaRepository, Depends(get_media)]
RolesDep = Annotated[RoleRepository, Depends(get_roles)]
ClientsDep = Annotated[ClientRepository, Depends(get_clients)]
DomainsDep = Annotated[DomainRepository, Depends(get_domains)]
ArticlesDep = Annotated[ArticleRepository, Depends(get_articles)]
CaseStudiesDep = Annotated[CaseStudyRepository, Depends(get_case_studies)]


def require_admin(settings: SettingsDep, x_api_key: Annotated[str | None, Header()] = None) -> None:
    """Admin routes need `X-API-Key: <ADMIN_API_KEY>`. With no key configured they are switched off."""
    if not settings.admin_api_key:
        raise AppError("Admin API is disabled. Set ADMIN_API_KEY to enable it.", 503)
    if not x_api_key or not secrets.compare_digest(x_api_key, settings.admin_api_key):
        raise UnauthorizedError("Invalid or missing API key.")


async def json_body(request: Request) -> dict[str, Any]:
    """Parse a JSON object body. Done in a dependency so the route itself can be a plain (threadpool) function."""
    try:
        body = await request.json()
    except (json.JSONDecodeError, UnicodeDecodeError, ValueError, RecursionError):
        # RecursionError: deeply nested JSON (e.g. 100,000 "[") would otherwise crash the request with a 500.
        raise AppError("Invalid request.")
    if not isinstance(body, dict):
        raise AppError("Invalid request.")
    return body
