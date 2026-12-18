"""Conversational Hybrid RAG + ML orchestration endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from src.api.dependencies import get_chat_service, verify_service_key
from src.api.schemas import ChatData, ChatRequest, ChatResponse
from src.api.services import ChatService

router = APIRouter(tags=["AI Assistant"])


@router.post(
    "/chat",
    response_model=ChatResponse,
    dependencies=[Depends(verify_service_key)],
)
def chat_assistant(
    payload: ChatRequest,
    service: ChatService = Depends(get_chat_service),
) -> ChatResponse:
    result = service.chat(
        query=payload.query,
        branch_id=payload.branch_id,
        top_k=payload.top_k,
    )
    return ChatResponse(success=True, data=ChatData(**result))
