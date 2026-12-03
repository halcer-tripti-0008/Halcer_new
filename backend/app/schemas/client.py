"""Client logos (home page "Clients" strip). Same fields as `Client` in frontend/src/data/clients.ts."""

from pydantic import Field

from app.schemas.content import ContentBase


class ClientBase(ContentBase):
    name: str = Field(min_length=1, max_length=120, examples=["NEC"])
    # A bare file name from public/assets/logos, or an uploaded image (/media/<id>.<ext>). Nothing else: the value is
    # placed in a CSS url(), so quotes, "..", "//host" or "javascript:" must never get through.
    file: str = Field(
        min_length=1,
        max_length=200,
        pattern=r"^(?:[A-Za-z0-9][\w-]*(?:\.[\w-]+)*\.(?:svg|png|jpe?g|webp|gif)|/media/[a-f0-9]{24}\.(?:svg|png|jpg|webp|gif))$",
        description="Logo file in public/assets/logos, or /media/<id>.<ext>",
        examples=["nec.svg"],
    )
    ratio: float = Field(gt=0, le=50, description="Logo width / height")
    url: str = Field(default="", max_length=300, pattern=r"^(https?://\S+)?$", description="Company website")


class ClientIn(ClientBase):
    is_published: bool = True


class ClientOut(ClientBase):
    pass
