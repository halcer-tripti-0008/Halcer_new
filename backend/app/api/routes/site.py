"""Contact page details: public read, admin write."""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.deps import DbDep, json_body, require_admin
from app.core.errors import NotFoundError
from app.repositories.site import SiteSettingsRepository
from app.schemas.common import ErrorResponse, OkResponse
from app.schemas.site import ContactDetails

router = APIRouter()
KEY = "contact"


def _repo(db: DbDep) -> SiteSettingsRepository:
    return SiteSettingsRepository(db)


Repo = Annotated[SiteSettingsRepository, Depends(_repo)]


@router.get(
    "/contact-info",
    response_model=ContactDetails,
    tags=["site"],
    summary="Contact page details (404 until the team has saved them)",
    responses={404: {"model": ErrorResponse}},
)
def get_contact_info(r: Repo) -> dict:
    doc = r.get(KEY)
    if not doc:
        raise NotFoundError("Contact details are not set yet.")
    return doc


@router.get("/admin/contact", tags=["admin: contact"], dependencies=[Depends(require_admin)], summary="Contact details (admin)")
def admin_get_contact(r: Repo) -> dict:
    doc = r.get(KEY)
    if not doc:
        raise NotFoundError("Contact details are not set yet.")
    return {**doc, "updated_at": doc["updated_at"].isoformat() if doc.get("updated_at") else None}


@router.put(
    "/admin/contact",
    response_model=OkResponse,
    tags=["admin: contact"],
    dependencies=[Depends(require_admin)],
    summary="Save the contact page details",
)
def admin_put_contact(body: Annotated[dict, Depends(json_body)], r: Repo) -> OkResponse:
    r.put(KEY, ContactDetails.model_validate(body).model_dump())
    return OkResponse()
