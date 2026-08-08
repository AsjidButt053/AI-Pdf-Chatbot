"""
pdf_loader.py
-------------
Extracts text from PDF bytes, renders page previews, and provides simple
in-document keyword search. Framework-agnostic (no Streamlit dependency) so
it can be used from the FastAPI backend.
"""

from __future__ import annotations

import io
from typing import List

import fitz  # PyMuPDF
from langchain.schema import Document


def _extract_page_text_with_ocr(page: "fitz.Page") -> str:
    """OCR fallback for scanned pages. Requires pytesseract + tesseract binary."""
    try:
        import pytesseract
        from PIL import Image
    except ImportError:
        return ""

    pix = page.get_pixmap(dpi=200)
    image = Image.open(io.BytesIO(pix.tobytes("png")))
    try:
        return pytesseract.image_to_string(image)
    except Exception:
        return ""


def load_pdf_from_bytes(file_bytes: bytes, filename: str, enable_ocr: bool = False) -> List[Document]:
    """Extract one Document per page (with source/page metadata) from raw PDF bytes."""
    documents: List[Document] = []
    with fitz.open(stream=file_bytes, filetype="pdf") as pdf:
        for page_index in range(len(pdf)):
            page = pdf[page_index]
            text = page.get_text("text").strip()

            if not text and enable_ocr:
                text = _extract_page_text_with_ocr(page).strip()

            if not text:
                continue

            documents.append(
                Document(
                    page_content=text,
                    metadata={"source": filename, "page": page_index + 1},
                )
            )
    return documents


def render_page_image(pdf_bytes: bytes, page_number: int, zoom: float = 1.8) -> bytes:
    """Render a single 1-indexed PDF page to PNG bytes, for the preview panel."""
    with fitz.open(stream=pdf_bytes, filetype="pdf") as pdf:
        index = max(0, min(page_number - 1, len(pdf) - 1))
        page = pdf[index]
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
        return pix.tobytes("png")


def get_pdf_page_count(file_bytes: bytes) -> int:
    with fitz.open(stream=file_bytes, filetype="pdf") as pdf:
        return len(pdf)


def search_in_documents(documents: List[Document], keyword: str, max_results: int = 15):
    """Case-insensitive keyword search across page Documents, with a highlighted snippet."""
    keyword = keyword.strip()
    if not keyword:
        return []

    keyword_lower = keyword.lower()
    results = []

    for doc in documents:
        text = doc.page_content
        idx = text.lower().find(keyword_lower)
        if idx == -1:
            continue

        start = max(0, idx - 60)
        end = min(len(text), idx + len(keyword) + 60)
        snippet = text[start:end].replace("\n", " ").strip()
        snippet = ("…" if start > 0 else "") + snippet + ("…" if end < len(text) else "")

        results.append(
            {
                "source": doc.metadata.get("source", "unknown"),
                "page": doc.metadata.get("page", 0),
                "snippet": snippet,
            }
        )
        if len(results) >= max_results:
            break

    return results
