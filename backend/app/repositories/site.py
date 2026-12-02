"""Site-wide settings (one document per group, keyed by `key`)."""

from app.db.mongo import SITE_SETTINGS
from app.repositories.base import Repository, utcnow


class SiteSettingsRepository(Repository):
    collection_name = SITE_SETTINGS

    def get(self, key: str) -> dict | None:
        return self.col.find_one({"key": key}, {"_id": 0, "key": 0})

    def put(self, key: str, data: dict) -> None:
        now = utcnow()
        self.col.update_one(
            {"key": key},
            {"$set": {**data, "updated_at": now}, "$setOnInsert": {"key": key, "created_at": now}},
            upsert=True,
        )
