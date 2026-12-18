"""Menu category classification endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from src.api.dependencies import get_classification_service, verify_service_key
from src.api.schemas import ClassifyData, ClassifyRequest, ClassifyResponse
from src.api.services import ClassificationService

router = APIRouter(tags=["Classification"])


@router.post(
    "/classify",
    response_model=ClassifyResponse,
    dependencies=[Depends(verify_service_key)],
)
def classify_menu(
    payload: ClassifyRequest,
    service: ClassificationService = Depends(get_classification_service),
) -> ClassifyResponse:
    result = service.classify(menu_name=payload.menu_name, description=payload.description)
    return ClassifyResponse(success=True, data=ClassifyData(**result))
