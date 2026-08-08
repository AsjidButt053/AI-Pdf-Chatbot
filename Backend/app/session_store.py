"""
session_store.py
-----------------
Very small in-memory store keyed by session_id (a UUID the frontend
generates and keeps in localStorage). Holds each browser session's FAISS
index, extracted page documents, raw PDF bytes (for page-preview
rendering), and running chat history.

This is intentionally simple for a learning project: state lives only in
this process's memory and is lost on server restart. For a real multi-user
deployment you'd swap this for Redis (vector store metadata + chat history)
plus object storage (S3/GCS) for the raw PDF bytes - the API surface below
(`get_session`, `reset_session`) is written so that swap wouldn't require
touching main.py.
"""

from __future__ import annotations

import time
import uuid
from threading import Lock
from typing import Dict

_sessions: Dict[str, dict] = {}
_lock = Lock()


def _default_session() -> dict:
    return {
        "vector_store": None,
        "qa_chain": None,
        "raw_docs": [],  # List[Document], page-level (for stats + search)
        "chunks_count": 0,
        "pdf_bytes": {},  # filename -> raw bytes (for page preview)
        "processed_files": [],
        "chat_history": [],  # List[Tuple[question, answer]]
        "llm_provider": None,
        "llm_model": None,
        "embedding_provider": None,
        "created_at": time.time(),
    }


def create_session() -> str:
    session_id = str(uuid.uuid4())
    with _lock:
        _sessions[session_id] = _default_session()
    return session_id


def get_session(session_id: str) -> dict:
    with _lock:
        if session_id not in _sessions:
            _sessions[session_id] = _default_session()
        return _sessions[session_id]


def reset_session(session_id: str) -> None:
    with _lock:
        _sessions[session_id] = _default_session()


def session_exists(session_id: str) -> bool:
    with _lock:
        return session_id in _sessions
