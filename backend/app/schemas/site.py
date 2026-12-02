"""Contact page details (the "Call Us / Visit Us / Email" blocks and the map). Editable from the admin panel."""

from pydantic import BaseModel, ConfigDict, Field


URL_PATTERN = r"^(https?://\S+)?$"


class SocialLinks(BaseModel):
    """Footer "Visit us on" icons. An empty address hides that icon."""

    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)

    discord: str = Field(default="", max_length=300, pattern=URL_PATTERN)
    instagram: str = Field(default="", max_length=300, pattern=URL_PATTERN)
    facebook: str = Field(default="", max_length=300, pattern=URL_PATTERN)
    x: str = Field(default="", max_length=300, pattern=URL_PATTERN)
    linkedin: str = Field(default="https://www.linkedin.com/company/halcer/", max_length=300, pattern=URL_PATTERN)


class ContactDetails(BaseModel):
    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)

    phone: str = Field(min_length=3, max_length=40, description="Shown as written", examples=["+91 98765 43210"])
    email: str = Field(
        min_length=3,
        max_length=200,
        pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$",
        description="Contact email address",
        examples=["hello@halcer.com"],
    )
    address: str = Field(min_length=3, max_length=400, description="Office address, one line")
    map_query: str = Field(default="", max_length=400, description="What the map pins. Empty = use the address")
    socials: SocialLinks | None = Field(default=None, description="Footer social links; null = never set (site shows its defaults)")
