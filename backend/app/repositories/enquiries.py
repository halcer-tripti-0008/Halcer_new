"""Enquiries from the Contact us form (newest first)."""

from typing import Any

from bson import ObjectId
from bson.errors import InvalidId

from app.db.mongo import ENQUIRIES
from app.repositories.base import Repository, utcnow


def _oid(enquiry_id: str) -> ObjectId | None:
    try:
        return ObjectId(enquiry_id)
    except (InvalidId, TypeError):
        return None


def _out(doc: dict[str, Any]) -> dict[str, Any]:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    created = doc.get("created_at")
    doc["created_at"] = created.isoformat() if hasattr(created, "isoformat") else str(created or "")
    return doc


class EnquiryRepository(Repository):
    collection_name = ENQUIRIES

    def create(self, data: dict[str, Any]) -> str:
        result = self.col.insert_one({**data, "status": "new", "created_at": utcnow()})
        return str(result.inserted_id)

    def list(self, status: str | None = None, limit: int = 500) -> list[dict[str, Any]]:
        query = {"status": status} if status else {}
        return [_out(d) for d in self.col.find(query).sort("created_at", -1).limit(limit)]

    def get(self, enquiry_id: str) -> dict[str, Any] | None:
        oid = _oid(enquiry_id)
        doc = self.col.find_one({"_id": oid}) if oid else None
        return _out(doc) if doc else None

    def set_status(self, enquiry_id: str, status: str) -> bool:
        oid = _oid(enquiry_id)
        return bool(oid) and self.col.update_one({"_id": oid}, {"$set": {"status": status}}).matched_count > 0

    def delete(self, enquiry_id: str) -> bool:
        oid = _oid(enquiry_id)
        return bool(oid) and self.col.delete_one({"_id": oid}).deleted_count > 0

    def count_new(self) -> int:
        return self.col.count_documents({"status": "new"})
