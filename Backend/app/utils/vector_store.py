"""
vector_store.py
----------------
Thin wrapper around LangChain's FAISS vector store: build, add, and search.
Each browser session gets its own in-memory FAISS index (see session_store.py).
"""

from __future__ import annotations

from typing import List

from langchain.schema import Document
from langchain_community.vectorstores import FAISS


def build_vector_store(chunks: List[Document], embedding_model) -> FAISS:
    if not chunks:
        raise ValueError("No text chunks were provided to build the vector store.")
    return FAISS.from_documents(chunks, embedding_model)


def add_documents(vector_store: FAISS, chunks: List[Document]) -> FAISS:
    if chunks:
        vector_store.add_documents(chunks)
    return vector_store
