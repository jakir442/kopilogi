"""Pydantic v2 request and response schemas for Kopilogi AI Service."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    service: str
    environment: str


class ReadyResponse(BaseModel):
    status: str
    classification: str
    recommendation: str
    knowledge_base: str
    retrieval_backend: str
    embedding_backend: str
    generation_mode: str
    live_llm_available: bool


class ClassifyRequest(BaseModel):
    menu_name: str = Field(..., min_length=1, max_length=150)
    description: str = Field(default="", max_length=1000)


class ClassifyData(BaseModel):
    menu_name: str
    predicted_category_suggestion: str | None
    manual_review_required: bool = True
    input_status: str
    warning: str | None = None
    supported_categories: list[str] = Field(default_factory=list)


class ClassifyResponse(BaseModel):
    success: bool = True
    data: ClassifyData


class RecommendRequest(BaseModel):
    menu_id: str | None = Field(default=None, max_length=20)
    menu_name: str | None = Field(default=None, max_length=150)
    branch_id: str = Field(..., min_length=3, max_length=10)
    top_k: int = Field(default=3, ge=1, le=10)


class RecommendationItem(BaseModel):
    menu_id: str
    menu_name: str
    category: str
    product_type: str
    description: str
    price: float | None
    currency: str
    branch_id: str
    similarity_score: float
    availability_status: str


class RecommendData(BaseModel):
    query_menu: dict[str, Any]
    branch_id: str
    requested_top_k: int
    returned_count: int
    recommendations: list[RecommendationItem]
    insufficient_candidates: bool


class RecommendResponse(BaseModel):
    success: bool = True
    data: RecommendData


class ChatRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500)
    branch_id: str | None = Field(default=None, max_length=10)
    top_k: int = Field(default=3, ge=1, le=10)


class ChatData(BaseModel):
    answer: str
    intent: str
    branch_id: str | None
    recommended_menus: list[dict[str, Any]] = Field(default_factory=list)
    sources: list[dict[str, Any]] = Field(default_factory=list)
    retrieval_method: str
    generation_mode: str
    needs_clarification: bool
    warnings: list[str] = Field(default_factory=list)


class ChatResponse(BaseModel):
    success: bool = True
    data: ChatData
