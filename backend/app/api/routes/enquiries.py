"""Contact form enquiries. All admin-only: the website's own server saves them (with the admin key), so there is
no public endpoint for spam bots to post to directly.

POST   /api/admin/enquiries               save one (website)          -> {"id"}
GET    /api/admin/enquiries?status=new    list, newest first          (admin panel)
GET    /api/admin/enquiries/{id}          one enquiry
PUT    /api/admin/enquiries/{id}/status   {"status": "new" | "handled"}
DELETE /api/admin/enquiries/{id}          delete for good
"""

from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query

from app.api.deps import DbDep, json_body, require_admin
from app.core.errors import NotFoundError
from app.repositories.enquiries import EnquiryRepository
from app.schemas.common import ErrorResponse, OkResponse
from app.schemas.enquiry import EnquiryCreated, EnquiryIn, EnquiryOut, EnquiryStatusIn

router = APIRouter(prefix="/admin/enquiries", tags=["admin: enquiries"], dependencies=[Depends(require_admin)])


def _repo(db: DbDep) -> EnquiryRepository:
    return EnquiryRepository(db)


Repo = Annotated[EnquiryRepository, Depends(_repo)]
NOT_FOUND = "Enquiry not found."


@router.post("", response_model=EnquiryCreated, summary="Save a contact form enquiry", responses={400: {"model": ErrorResponse}})
def create_enquiry(body: Annotated[dict, Depends(json_body)], r: Repo) -> EnquiryCreated:
    return EnquiryCreated(id=r.create(EnquiryIn.model_validate(body).model_dump()))


@router.get("", response_model=list[EnquiryOut], summary="Enquiries, newest first")
def list_enquiries(r: Repo, status: Annotated[Literal["new", "handled"] | None, Query()] = None) -> list[dict]:
    return r.list(status)


@router.get("/{enquiry_id}", response_model=EnquiryOut, summary="One enquiry", responses={404: {"model": ErrorResponse}})
def get_enquiry(enquiry_id: str, r: Repo) -> dict:
    doc = r.get(enquiry_id)
    if not doc:
        raise NotFoundError(NOT_FOUND)
    return doc


@router.put("/{enquiry_id}/status", response_model=OkResponse, summary="Mark as new or handled", responses={404: {"model": ErrorResponse}})
def set_enquiry_status(enquiry_id: str, body: Annotated[dict, Depends(json_body)], r: Repo) -> OkResponse:
    if not r.set_status(enquiry_id, EnquiryStatusIn.model_validate(body).status):
        raise NotFoundError(NOT_FOUND)
    return OkResponse()


@router.delete("/{enquiry_id}", response_model=OkResponse, summary="Delete an enquiry for good", responses={404: {"model": ErrorResponse}})
def delete_enquiry(enquiry_id: str, r: Repo) -> OkResponse:
    if not r.delete(enquiry_id):
        raise NotFoundError(NOT_FOUND)
    return OkResponse()
