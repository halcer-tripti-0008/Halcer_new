"""Halcer API: FastAPI + MongoDB (PyMongo) backend for the Next.js site.

Run locally:  uvicorn app.main:app --reload --port 8000   (docs at http://localhost:8000/docs)
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import admin, content, enquiries, health, media, roles, site
from app.core.config import Settings, get_settings
from app.core.errors import register_error_handlers
from app.db.mongo import ensure_indexes, mongo

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("app")


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        if mongo.db is None:  # tests connect their own (mock) client first
            mongo.connect(settings)
        if mongo.ping():
            ensure_indexes(mongo.db)
            logger.info("Connected to MongoDB database %r", settings.mongodb_db)
        else:
            logger.error("MongoDB is not reachable at startup; requests will return 503 until it is.")
        yield
        mongo.close()

    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description=(
            "REST API for the Halcer website's content: clients, job domains, job openings, articles "
            "and case studies, plus uploaded images."
        ),
        lifespan=lifespan,
        # Hide interactive docs in production.
        docs_url=None if settings.is_production else "/docs",
        redoc_url=None if settings.is_production else "/redoc",
        openapi_url=None if settings.is_production else "/openapi.json",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=False,
        allow_methods=["GET", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "X-API-Key"],
        max_age=600,
    )

    register_error_handlers(app)

    prefix = settings.api_prefix
    for module in (health, roles, content, media, admin, site, enquiries):
        app.include_router(module.router, prefix=prefix)

    return app


app = create_app()
