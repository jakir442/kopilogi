"""Branch-aware and product-type-refined menu recommendation endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from src.api.config import APISettings
from src.api.dependencies import (
    get_recommendation_service,
    get_settings,
    verify_service_key,
)
from src.api.schemas import RecommendData, RecommendRequest, RecommendResponse
from src.api.services import RecommendationService

router = APIRouter(tags=["Recommendation"])


@router.post(
    "/recommend",
    response_model=RecommendResponse,
    dependencies=[Depends(verify_service_key)],
)
def recommend_menu(
    payload: RecommendRequest,
    service: RecommendationService = Depends(get_recommendation_service),
    settings: APISettings = Depends(get_settings),
) -> RecommendResponse:
    result = service.recommend(
        branch_id=payload.branch_id,
        menu_id=payload.menu_id,
        menu_name=payload.menu_name,
        top_k=payload.top_k,
        max_top_k=settings.max_top_k,
    )
    return RecommendResponse(success=True, data=RecommendData(**result))
