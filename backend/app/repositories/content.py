"""Slug-keyed site content (clients, domains, roles, articles, case studies)."""

from typing import Any

from pymongo import ASCENDING

from app.repositories.base import Repository, utcnow


class ContentRepository(Repository):
    """Items are unique by `slug`; `visible_field` hides an item from the public site without deleting it."""

    visible_field = "is_published"

    def get_visible(self, slug: str) -> dict[str, Any] | None:
        return self.col.find_one({"slug": slug, self.visible_field: True})

    def list_visible(self, query: dict[str, Any] | None = None, projection: dict[str, int] | None = None) -> list[dict]:
        cursor = self.col.find({**(query or {}), self.visible_field: True}, projection)
        return list(cursor.sort([("order", ASCENDING), ("slug", ASCENDING)]))

    def list_all(self) -> list[dict]:
        return list(self.col.find().sort([("order", ASCENDING), ("slug", ASCENDING)]))

    def upsert(self, item: dict[str, Any]) -> bool:
        """Create or replace by slug. Returns True if it was created."""
        now = utcnow()
        result = self.col.update_one(
            {"slug": item["slug"]},
            {"$set": {**item, "updated_at": now}, "$setOnInsert": {"created_at": now}},
            upsert=True,
        )
        return result.upserted_id is not None

    def get(self, slug: str) -> dict[str, Any] | None:
        """Any item, visible or hidden (for the admin)."""
        return self.col.find_one({"slug": slug})

    def set_visible(self, slug: str, visible: bool) -> bool:
        """Show or hide an item on the site (hidden items stay in the database). False if the slug doesn't exist."""
        update = {"$set": {self.visible_field: visible, "updated_at": utcnow()}}
        return self.col.update_one({"slug": slug}, update).matched_count > 0

    def hide(self, slug: str) -> bool:
        return self.set_visible(slug, False)

    def reorder(self, slugs: list[str]) -> None:
        """Set `order` from the position of each slug in the list. Not counted as an edit (updated_at is kept)."""
        for i, slug in enumerate(slugs):  # lists are short (tens of items)
            self.col.update_one({"slug": slug}, {"$set": {"order": i}})

    def delete(self, slug: str) -> bool:
        return self.col.delete_one({"slug": slug}).deleted_count > 0
