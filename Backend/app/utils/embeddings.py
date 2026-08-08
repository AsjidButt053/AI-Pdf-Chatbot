"""
embeddings.py
-------------
Embedding model factory. HuggingFace Sentence Transformers (local, free) is
the default; OpenAI Embeddings is available when the caller supplies a key.

`lru_cache` stands in for Streamlit's `st.cache_resource` here - it just
means the (potentially large) local model is only loaded into memory once
per backend process, not once per request.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Optional


@lru_cache(maxsize=2)
def _huggingface_embeddings(model_name: str):
    from langchain_huggingface import HuggingFaceEmbeddings

    return HuggingFaceEmbeddings(
        model_name=model_name,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )


def get_embedding_model(provider: str = "huggingface", api_key: Optional[str] = None):
    if provider == "openai":
        from langchain_openai import OpenAIEmbeddings

        if not api_key:
            raise ValueError("An OpenAI API key is required for OpenAI embeddings.")
        return OpenAIEmbeddings(model="text-embedding-3-small", api_key=api_key)

    return _huggingface_embeddings("sentence-transformers/all-MiniLM-L6-v2")
