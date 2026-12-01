"""Error handling. Every error response has the shape the frontend already reads: {"error": "<message>"}."""

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import ValidationError
from pymongo.errors import PyMongoError
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger(__name__)


class AppError(Exception):
    """An expected error with a message that is safe to show to the visitor."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class NotFoundError(AppError):
    def __init__(self, message: str = "Not found.") -> None:
        super().__init__(message, 404)


class UnauthorizedError(AppError):
    def __init__(self, message: str = "Unauthorized.") -> None:
        super().__init__(message, 401)


def _error(status: int, message: str, details: list | None = None) -> JSONResponse:
    body: dict = {"error": message}
    if details:
        body["details"] = details
    return JSONResponse(status_code=status, content=body)


def validation_details(exc: ValidationError | RequestValidationError) -> list[dict]:
    """Field-level errors as [{"field": "email", "message": "..."}] (no echo of the submitted input)."""
    out = []
    for err in exc.errors():
        loc = [str(p) for p in err.get("loc", ()) if p not in ("body", "query", "path", "form")]
        msg = str(err.get("msg", "Invalid value."))
        out.append({"field": ".".join(loc) or None, "message": msg.removeprefix("Value error, ")})
    return out


def validation_response(exc: ValidationError | RequestValidationError) -> JSONResponse:
    details = validation_details(exc)
    first = details[0]["message"] if details else "Invalid request."
    return _error(400, first, details)


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def _app_error(_: Request, exc: AppError) -> JSONResponse:
        return _error(exc.status_code, exc.message)

    @app.exception_handler(RequestValidationError)
    async def _request_validation(_: Request, exc: RequestValidationError) -> JSONResponse:
        return validation_response(exc)

    @app.exception_handler(ValidationError)
    async def _model_validation(_: Request, exc: ValidationError) -> JSONResponse:
        return validation_response(exc)

    @app.exception_handler(StarletteHTTPException)
    async def _http(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        message = exc.detail if isinstance(exc.detail, str) else "Request failed."
        return _error(exc.status_code, message)

    @app.exception_handler(PyMongoError)
    async def _db(_: Request, exc: PyMongoError) -> JSONResponse:
        logger.exception("Database error: %s", exc)
        return _error(503, "The service is temporarily unavailable. Please try again shortly.")

    @app.exception_handler(Exception)
    async def _unhandled(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled error: %s", exc)
        return _error(500, "Something went wrong. Please try again.")
