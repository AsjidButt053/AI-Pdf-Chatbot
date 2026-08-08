"""
text_splitter.py
-----------------
Splits page-level Documents into smaller overlapping chunks for embedding
and retrieval, using LangChain's RecursiveCharacterTextSplitter.
"""

from __future__ import annotations

from typing import List

from langchain.schema import Document
from langchain.text_splitter import RecursiveCharacterTextSplitter


def split_documents(
    documents: List[Document],
    chunk_size: int = 1000,
    chunk_overlap: int = 150,
) -> List[Document]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
        length_function=len,
    )

    chunks: List[Document] = []
    chunk_counter = 0

    for doc in documents:
        for text in splitter.split_text(doc.page_content):
            chunk_counter += 1
            chunks.append(
                Document(
                    page_content=text,
                    metadata={**doc.metadata, "chunk_id": chunk_counter},
                )
            )

    return chunks
