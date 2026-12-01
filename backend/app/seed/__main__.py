"""Load the site's current content into MongoDB.

The JSON files in this folder were exported from frontend/src/data/*.ts (clients, careers, articles, projects).
Usage:  python -m app.seed
Safe to re-run: items are upserted by slug, in file order.
"""

import json
from pathlib import Path

from pydantic import BaseModel
from pymongo.database import Database

from app.core.config import get_settings
from app.db.mongo import ensure_indexes, mongo
from app.repositories.catalog import ArticleRepository, CaseStudyRepository, ClientRepository, DomainRepository
from app.repositories.content import ContentRepository
from app.repositories.roles import RoleRepository
from app.schemas.article import ArticleIn
from app.schemas.case_study import CaseStudyIn
from app.schemas.client import ClientIn
from app.schemas.domain import DomainIn
from app.schemas.role import RoleIn

HERE = Path(__file__).parent

# (file, repository, schema)
SOURCES: list[tuple[str, type[ContentRepository], type[BaseModel]]] = [
    ("clients.json", ClientRepository, ClientIn),
    ("domains.json", DomainRepository, DomainIn),
    ("roles.json", RoleRepository, RoleIn),
    ("articles.json", ArticleRepository, ArticleIn),
    ("case_studies.json", CaseStudyRepository, CaseStudyIn),
]


def seed_file(repo: ContentRepository, schema: type[BaseModel], filename: str) -> int:
    data = json.loads((HERE / filename).read_text(encoding="utf-8"))
    for order, raw in enumerate(data):
        repo.upsert(schema.model_validate({**raw, "order": order}).model_dump())
    return len(data)


def seed_all(db: Database) -> dict[str, int]:
    return {repo_cls.collection_name: seed_file(repo_cls(db), schema, f) for f, repo_cls, schema in SOURCES}


def main() -> None:
    settings = get_settings()
    mongo.connect(settings)
    try:
        ensure_indexes(mongo.db)
        for name, count in seed_all(mongo.db).items():
            print(f"{name:<14} {count}")
        print(f"Seeded into {settings.mongodb_db!r}.")
    finally:
        mongo.close()


if __name__ == "__main__":
    main()
