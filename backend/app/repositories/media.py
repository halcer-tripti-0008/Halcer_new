"""Uploaded images, stored in MongoDB GridFS (bucket "media")."""

from bson import ObjectId
from bson.errors import InvalidId
from gridfs import GridFS, GridOut
from gridfs.errors import NoFile
from pymongo.database import Database

from app.db.mongo import MEDIA_BUCKET
from app.repositories.base import utcnow


class MediaRepository:
    def __init__(self, db: Database) -> None:
        self.fs = GridFS(db, collection=MEDIA_BUCKET)

    def save(self, data: bytes, *, filename: str, content_type: str) -> ObjectId:
        return self.fs.put(data, filename=filename, metadata={"content_type": content_type}, uploaded_at=utcnow())

    @staticmethod
    def content_type(grid_out: GridOut) -> str:
        return (grid_out.metadata or {}).get("content_type", "application/octet-stream")

    def open(self, file_id: str) -> GridOut | None:
        try:
            return self.fs.get(ObjectId(file_id))
        except (InvalidId, TypeError, NoFile):
            return None
