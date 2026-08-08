"""Pydantic schemas for the API's request/response bodies."""

from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field


class SessionResponse(BaseModel):
    session_id: str


class UploadResponse(BaseModel):
    processed_files: List[str]
    total_pages: int
    total_chunks: int
    llm_provider: str
    llm_model: str
    embedding_provider: str


class ChatRequest(BaseModel):
    session_id: str
    question: str = Field(..., min_length=1)


class SourceItem(BaseModel):
    source: str
    page: int


class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceItem]


class SearchRequest(BaseModel):
    session_id: str
    keyword: str = Field(..., min_length=1)


class SearchResultItem(BaseModel):
    source: str
    page: int
    snippet: str


class SearchResponse(BaseModel):
    results: List[SearchResultItem]


class StatsResponse(BaseModel):
    processed_files: List[str]
    total_pages: int
    total_chunks: int
    llm_model: Optional[str] = None


class ErrorResponse(BaseModel):
    detail: str
