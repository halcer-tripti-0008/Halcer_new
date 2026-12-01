from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.db.mongo import mongo

router = APIRouter(tags=["health"])


@router.get("/health", summary="Liveness and database status")
def health() -> JSONResponse:
    db_up = mongo.ping()
    return JSONResponse(
        status_code=200 if db_up else 503,
        content={"status": "ok" if db_up else "degraded", "database": "up" if db_up else "down"},
    )
