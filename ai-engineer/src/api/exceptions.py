"""Custom exceptions and centralized JSON error handlers."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class InvalidInputError(Exception):
    """Raised when business input fails domain validation (HTTP 400)."""

    def __init__(self, message: str, code: str = "INVALID_INPUT") -> None:
        self.message = message
        self.code = code
        super().__init__(message)


class ResourceNotFoundError(Exception):
    """Raised when requested menu or branch does not exist (HTTP 404)."""

    def __init__(self, message: str, code: str = "NOT_FOUND") -> None:
        self.message = message
        self.code = code
        super().__init__(message)


class ServiceUnavailableError(Exception):
    """Raised when a required core service component is unavailable (HTTP 503)."""

    def __init__(self, message: str, code: str = "SERVICE_UNAVAILABLE") -> None:
        self.message = message
        self.code = code
        super().__init__(message)


def _error_payload(request: Request, code: str, message: str) -> dict:
    return {
        "success": False,
        "error": {
            "code": code,
            "message": message,
            "request_id": getattr(request.state, "request_id", None),
        },
    }


def register_exception_handlers(app: FastAPI) -> None:
    """Register centralized exception handlers that never leak tracebacks."""

    @app.exception_handler(InvalidInputError)
    async def handle_invalid_input(request: Request, exc: InvalidInputError) -> JSONResponse:
        return JSONResponse(status_code=400, content=_error_payload(request, exc.code, exc.message))

    @app.exception_handler(ResourceNotFoundError)
    async def handle_not_found(request: Request, exc: ResourceNotFoundError) -> JSONResponse:
        return JSONResponse(status_code=404, content=_error_payload(request, exc.code, exc.message))

    @app.exception_handler(ServiceUnavailableError)
    async def handle_unavailable(request: Request, exc: ServiceUnavailableError) -> JSONResponse:
        return JSONResponse(status_code=503, content=_error_payload(request, exc.code, exc.message))

    @app.exception_handler(RequestValidationError)
    async def handle_validation(request: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content=_error_payload(request, "VALIDATION_ERROR", "Format atau tipe input tidak valid."),
        )

    @app.exception_handler(HTTPException)
    async def handle_http(request: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_payload(request, f"HTTP_{exc.status_code}", str(exc.detail)),
        )

    @app.exception_handler(Exception)
    async def handle_unexpected(request: Request, _exc: Exception) -> JSONResponse:
        return JSONResponse(
            status_code=500,
            content=_error_payload(request, "INTERNAL_ERROR", "Terjadi kesalahan internal pada layanan."),
        )
