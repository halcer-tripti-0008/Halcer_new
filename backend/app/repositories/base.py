"""Thin base class for collection access. Routes never touch PyMongo directly; repositories do."""

from datetime import datetime, timezone

from pymongo.collection import Collection
from pymongo.database import Database


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Repository:
    collection_name: str

    def __init__(self, db: Database) -> None:
        self.db = db
        self.col: Collection = db[self.collection_name]
