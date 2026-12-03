"""Enquiries: messages sent through the website's Contact us form."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

EnquiryStatus = Literal["new", "handled"]
EMAIL_PATTERN = r"^[^\s@]+@[^\s@]+\.[^\s@]+$"


class EnquiryIn(BaseModel):
    """What the website saves when someone sends the contact form."""

    name: str = Field(min_length=1, max_length=120)
    email: str = Field(max_length=200, pattern=EMAIL_PATTERN)
    interest: str = Field(default="", max_length=120, description="What they're interested in (the form's dropdown)")
    phone: str = Field(default="", max_length=60)
    message: str = Field(default="", max_length=5000)
    emailed: bool = Field(default=False, description="Whether the website also emailed it to the team")

    @field_validator("name", "email", "interest", "phone", "message", mode="before")
    @classmethod
    def _strip(cls, v: object) -> object:
        return v.strip() if isinstance(v, str) else v


class EnquiryOut(BaseModel):
    id: str
    name: str
    email: str
    interest: str = ""
    phone: str = ""
    message: str = ""
    emailed: bool = False
    status: EnquiryStatus = "new"
    created_at: str


class EnquiryStatusIn(BaseModel):
    status: EnquiryStatus


class EnquiryCreated(BaseModel):
    id: str
