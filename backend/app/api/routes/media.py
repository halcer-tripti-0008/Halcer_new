"""Images: the admin panel uploads them, the website shows them.

POST /api/admin/media      (admin key)  multipart `file` -> {"id", "url"}
GET  /api/media/{id}.{ext} (public)     the image, cached for a year (ids never change)
"""

import re

from fastapi import APIRouter, Depends, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.api.deps import MediaDep, SettingsDep, require_admin
from app.core.errors import AppError, NotFoundError
from app.schemas.common import ErrorResponse

router = APIRouter(tags=["media"])

# Recognised by the file's contents, not its name, so a renamed file can't pass as an image.
_SIGNATURES: list[tuple[str, str, bytes]] = [
    ("jpg", "image/jpeg", b"\xff\xd8\xff"),
    ("png", "image/png", b"\x89PNG\r\n\x1a\n"),
    ("gif", "image/gif", b"GIF8"),
]
_EXT_TYPES = {"jpg": "image/jpeg", "png": "image/png", "gif": "image/gif", "webp": "image/webp", "svg": "image/svg+xml"}

# SVG can contain scripts. They never run where the site uses images (<img>, CSS), but a visitor could open the
# file directly, so SVGs are served with a policy that blocks scripts, sandboxes the document and loads nothing.
UTF8_BOM = bytes([0xEF, 0xBB, 0xBF])  # some editors start SVG files with this
SVG_POLICY ="default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox"
_SVG_START = re.compile(rb"^\s*(<\?xml[^>]*>\s*)?(<!--.*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?(<!--.*?-->\s*)*<svg[\s>]", re.S | re.I)


def detect_image(data: bytes) -> tuple[str, str] | None:
    """(extension, content type) for JPG, PNG, GIF or WebP data, else None."""
    for ext, ctype, sig in _SIGNATURES:
        if data.startswith(sig):
            return ext, ctype
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp", "image/webp"
    if _SVG_START.match(data[:4096].removeprefix(UTF8_BOM)):
        return "svg", "image/svg+xml"
    return None


class MediaOut(BaseModel):
    id: str
    url: str  # path to use on the website, e.g. /media/<id>.jpg


@router.post(
    "/admin/media",
    response_model=MediaOut,
    dependencies=[Depends(require_admin)],
    summary="Upload an image",
    responses={400: {"model": ErrorResponse}, 401: {"model": ErrorResponse}},
)
def upload_image(file: UploadFile, media: MediaDep, settings: SettingsDep) -> MediaOut:
    data = file.file.read(settings.max_image_bytes + 1)
    if not data:
        raise AppError("Choose an image to upload.")
    if len(data) > settings.max_image_bytes:
        raise AppError(f"Images must be {settings.max_image_bytes // (1024 * 1024)} MB or smaller.")
    kind = detect_image(data)
    if not kind:
        raise AppError("Please upload an SVG, PNG, JPG, WebP or GIF image.")
    ext, ctype = kind
    name = re.sub(r"[^\w.-]+", "_", (file.filename or "image").encode("ascii", "ignore").decode())[:120] or "image"
    file_id = media.save(data, filename=name, content_type=ctype)
    return MediaOut(id=str(file_id), url=f"/media/{file_id}.{ext}")


@router.get("/media/{name}", summary="An uploaded image", responses={404: {"model": ErrorResponse}})
def get_image(name: str, media: MediaDep) -> StreamingResponse:
    file_id, _, ext = name.partition(".")
    grid_out = media.open(file_id)
    ctype = media.content_type(grid_out) if grid_out else ""
    if not grid_out or _EXT_TYPES.get(ext) != ctype:
        raise NotFoundError("Image not found.")
    headers = {
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": str(grid_out.length),
        "X-Content-Type-Options": "nosniff",
    }
    if ext == "svg":
        headers["Content-Security-Policy"] = SVG_POLICY
    return StreamingResponse(iter(lambda: grid_out.read(256 * 1024), b""), media_type=ctype, headers=headers)
