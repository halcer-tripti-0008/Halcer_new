"""MongoDB connection (PyMongo). One client per process, shared by all requests (PyMongo pools connections)."""

import logging

from pymongo import ASCENDING, DESCENDING, MongoClient
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.core.config import Settings

logger = logging.getLogger(__name__)

# Collection names in one place.
ROLES = "roles"  # job openings
CLIENTS = "clients"
DOMAINS = "job_domains"
ARTICLES = "articles"
CASE_STUDIES = "case_studies"  # "Our Case Studies" projects
SITE_SETTINGS = "site_settings"  # one document per setting group, keyed by `key` (e.g. "contact")
MEDIA_BUCKET = "media"  # uploaded images (GridFS: media.files + media.chunks)
ENQUIRIES = "enquiries"  # messages sent through the Contact us form


class Mongo:
    """Holds the client and database for the lifetime of the app."""

    def __init__(self) -> None:
        self.client: MongoClient | None = None
        self.db: Database | None = None

    def connect(self, settings: Settings, client: MongoClient | None = None) -> None:
        self.client = client or MongoClient(
            settings.mongodb_uri,
            serverSelectionTimeoutMS=settings.mongodb_timeout_ms,
            appname=settings.app_name,
            tz_aware=True,
        )
        self.db = self.client[settings.mongodb_db]

    def close(self) -> None:
        if self.client is not None:
            self.client.close()
        self.client = None
        self.db = None

    def ping(self) -> bool:
        try:
            assert self.client is not None
            self.client.admin.command("ping")
            return True
        except (PyMongoError, AssertionError):
            return False


mongo = Mongo()


def get_db() -> Database:
    """FastAPI dependency: the application database."""
    if mongo.db is None:
        raise RuntimeError("MongoDB is not connected")
    return mongo.db


def ensure_indexes(db: Database) -> None:
    """Create indexes (idempotent). Called on startup; failures are logged, not fatal."""
    try:
        db[ROLES].create_index([("slug", ASCENDING)], unique=True)
        db[ROLES].create_index([("is_open", ASCENDING), ("practice", ASCENDING)])
        for name in (CLIENTS, DOMAINS, ARTICLES, CASE_STUDIES):
            db[name].create_index([("slug", ASCENDING)], unique=True)
            db[name].create_index([("is_published", ASCENDING), ("order", ASCENDING)])
        db[ARTICLES].create_index([("topic", ASCENDING)])
        db[SITE_SETTINGS].create_index([("key", ASCENDING)], unique=True)
        db[ENQUIRIES].create_index([("created_at", DESCENDING)])
        db[ENQUIRIES].create_index([("status", ASCENDING), ("created_at", DESCENDING)])
    except PyMongoError as exc:  # pragma: no cover - depends on a live server
        logger.error("Could not create MongoDB indexes: %s", exc)
