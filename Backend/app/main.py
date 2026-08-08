"""
main.py
-------
FastAPI backend for the AI PDF Chatbot (RAG). Serves a small REST API that
the React frontend talks to.

Endpoints
---------
POST /api/session            -> create a new session_id
POST /api/upload              -> upload + process PDF(s) for a session
POST /api/chat                 -> ask a question, get a grounded answer + sources
POST /api/search                -> keyword search across a session's PDFs
GET  /api/preview               -> render a PDF page as a PNG (for the preview panel)
POST /api/reset                 -> clear a session's documents & chat history
GET  /api/health                -> liveness check

Run with:
    uvicorn app.main:app --reload --port 8000
"""

from __future__ import annotations

import os

from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from typing import List, Optional

from app import session_store
from app.models import (
    ChatRequest,
    ChatResponse,
    SearchRequest,
    SearchResponse,
    SessionResponse,
    StatsResponse,
    UploadResponse,
)
from app.utils.chatbot import QUICK_ACTIONS, answer_question, build_qa_chain
from app.utils.embeddings import get_embedding_model
from app.utils.pdf_loader import (
    get_pdf_page_count,
    load_pdf_from_bytes,
    render_page_image,
    search_in_documents,
)
from app.utils.text_splitter import split_documents
from app.utils.vector_store import add_documents, build_vector_store

app = FastAPI(title="AI PDF Chatbot API", version="1.0.0")

# ---------------------------------------------------------------------------
# CORS - allow the Vite dev server (and any origins listed in ALLOWED_ORIGINS)
# ---------------------------------------------------------------------------
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_session_or_404(session_id: str) -> dict:
    if not session_store.session_exists(session_id):
        raise HTTPException(status_code=404, detail="Unknown session_id. Call POST /api/session first.")
    return session_store.get_session(session_id)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/quick-actions")
def quick_actions():
    """Returns the canned prompt templates that power the frontend's Quick Action buttons."""
    return QUICK_ACTIONS


@app.post("/api/session", response_model=SessionResponse)
def create_session():
    session_id = session_store.create_session()
    return SessionResponse(session_id=session_id)


@app.post("/api/reset")
def reset_session(session_id: str = Form(...)):
    session_store.reset_session(session_id)
    return {"status": "reset"}


@app.post("/api/upload", response_model=UploadResponse)
async def upload_pdfs(
    session_id: str = Form(...),
    files: List[UploadFile] = File(...),
    llm_provider: str = Form("gemini"),
    api_key: str = Form(""),
    model_name: str = Form(""),
    embedding_provider: str = Form("huggingface"),
    enable_ocr: bool = Form(False),
    chunk_size: int = Form(1000),
    chunk_overlap: int = Form(150),
    top_k: int = Form(4),
):
    if not files:
        raise HTTPException(status_code=400, detail="No files were uploaded.")
    if llm_provider in ("gemini", "openai") and not api_key:
        raise HTTPException(status_code=400, detail=f"An API key is required for {llm_provider}.")
    if embedding_provider == "openai" and not api_key:
        raise HTTPException(status_code=400, detail="OpenAI embeddings need an OpenAI API key.")

    session = _get_session_or_404(session_id)

    all_raw_docs = []
    for upload in files:
        file_bytes = await upload.read()
        session["pdf_bytes"][upload.filename] = file_bytes
        docs = load_pdf_from_bytes(file_bytes, upload.filename, enable_ocr=enable_ocr)
        all_raw_docs.extend(docs)

    if not all_raw_docs:
        raise HTTPException(
            status_code=422,
            detail="No extractable text was found. Try enabling OCR if these are scanned PDFs.",
        )

    chunks = split_documents(all_raw_docs, chunk_size=chunk_size, chunk_overlap=chunk_overlap)

    try:
        embedding_model = get_embedding_model(
            provider=embedding_provider,
            api_key=api_key if embedding_provider == "openai" else None,
        )

        if session["vector_store"] is None:
            session["vector_store"] = build_vector_store(chunks, embedding_model)
        else:
            add_documents(session["vector_store"], chunks)

        session["qa_chain"] = build_qa_chain(
            session["vector_store"],
            provider=llm_provider,
            api_key=api_key,
            model_name=model_name,
            k=top_k,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to initialize the LLM/embeddings: {e}")

    session["raw_docs"].extend(all_raw_docs)
    session["chunks_count"] += len(chunks)
    session["processed_files"] = sorted(set(session["processed_files"]) | {f.filename for f in files})
    session["llm_provider"] = llm_provider
    session["llm_model"] = model_name
    session["embedding_provider"] = embedding_provider

    return UploadResponse(
        processed_files=session["processed_files"],
        total_pages=len(session["raw_docs"]),
        total_chunks=session["chunks_count"],
        llm_provider=llm_provider,
        llm_model=model_name,
        embedding_provider=embedding_provider,
    )


@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
    session = _get_session_or_404(payload.session_id)

    if session["qa_chain"] is None:
        raise HTTPException(status_code=400, detail="Please upload and process at least one PDF first.")

    try:
        result = answer_question(session["qa_chain"], payload.question, session["chat_history"])
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Something went wrong while generating the answer: {e}")

    session["chat_history"].append((payload.question, result["answer"]))
    return ChatResponse(answer=result["answer"], sources=result["sources"])


@app.post("/api/search", response_model=SearchResponse)
def search(payload: SearchRequest):
    session = _get_session_or_404(payload.session_id)
    results = search_in_documents(session["raw_docs"], payload.keyword)
    return SearchResponse(results=results)


@app.get("/api/preview")
def preview(session_id: str = Query(...), source: str = Query(...), page: int = Query(...)):
    session = _get_session_or_404(session_id)
    pdf_bytes = session["pdf_bytes"].get(source)
    if pdf_bytes is None:
        raise HTTPException(status_code=404, detail=f"No uploaded PDF named '{source}' in this session.")

    try:
        image_bytes = render_page_image(pdf_bytes, page)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not render page {page}: {e}")

    return Response(content=image_bytes, media_type="image/png")


@app.get("/api/stats", response_model=StatsResponse)
def stats(session_id: str = Query(...)):
    session = _get_session_or_404(session_id)
    return StatsResponse(
        processed_files=session["processed_files"],
        total_pages=len(session["raw_docs"]),
        total_chunks=session["chunks_count"],
        llm_model=session["llm_model"],
    )
