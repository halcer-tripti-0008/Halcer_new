"""Test setup: the app runs against an in-memory MongoDB (mongomock), so no server is needed."""

import mongomock
import mongomock.gridfs
import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.db.mongo import mongo
from app.main import create_app
from app.seed.__main__ import seed_all

mongomock.gridfs.enable_gridfs_integration()

ADMIN_KEY = "test-admin-key"


@pytest.fixture
def settings() -> Settings:
    return Settings(
        _env_file=None,
        mongodb_db="halcer_test",
        cors_origins="http://localhost:3000,https://halcer.example",
        admin_api_key=ADMIN_KEY,
    )


@pytest.fixture
def client(settings: Settings):
    mongo.connect(settings, client=mongomock.MongoClient(tz_aware=True))
    seed_all(mongo.db)
    app = create_app(settings)
    app.dependency_overrides[get_settings] = lambda: settings
    with TestClient(app) as c:
        c.app_db = mongo.db  # handy for assertions
        yield c
    mongo.close()


@pytest.fixture
def admin_headers() -> dict[str, str]:
    return {"X-API-Key": ADMIN_KEY}

