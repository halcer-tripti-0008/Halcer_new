"""Client logos (home page "Clients" strip). Same fields as `Client` in frontend/src/data/clients.ts."""

from pydantic import Field

from app.schemas.content import ContentBase


class ClientBase(ContentBase):
    name: str = Field(min_length=1, max_length=120, examples=["NEC"])
    file: str = Field(min_length=1, max_length=200, description="Logo file in public/assets/logos", examples=["nec.svg"])
    ratio: float = Field(gt=0, le=50, description="Logo width / height")
    url: str = Field(default="", max_length=300, pattern=r"^(https?://\S+)?$", description="Company website")


class ClientIn(ClientBase):
    is_published: bool = True


class ClientOut(ClientBase):
    pass
