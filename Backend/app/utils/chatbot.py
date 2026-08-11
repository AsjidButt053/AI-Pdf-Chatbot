"""
chatbot.py
----------

Retrieval-Augmented Generation (RAG) for the AI PDF Chatbot.

Supported LLM providers:
    - Google Gemini
    - OpenAI
    - Local Ollama

LangChain is used for retrieval/FAISS-related functionality, while Ollama
generation uses the official Ollama Python client directly. This avoids the
ChatOllama/langchain-ollama compatibility problem in the older LangChain 0.2.x
dependency stack.

The REST API is stateless between requests. Chat history is passed explicitly
as a list of (question, answer) tuples.
"""

import os
from typing import List, Tuple

import ollama
from langchain_core.documents import Document


# ============================================================
# Prompt
# ============================================================

QA_PROMPT_TEMPLATE = """You are a helpful study assistant.

Use ONLY the following pieces of context extracted from the user's uploaded
PDF documents to answer the question.

If the answer cannot be found in the context, say:
"I couldn't find that in the uploaded documents"

Do not make up information.

Be concise and clear.
Use simple language suitable for a student.

Context:
{context}

{history}

Question:
{question}

Helpful, well-structured answer:
"""


# ============================================================
# Quick Actions
# ============================================================

QUICK_ACTIONS = {
    "summarize": "Summarize the uploaded document(s) in a few clear paragraphs.",
    "key_topics": "List and briefly explain the key topics covered in the uploaded document(s).",
    "formulas": (
        "List the important formulas, equations, or definitions found in the "
        "uploaded document(s), with a one-line explanation of each."
    ),
    "mcqs": (
        "Generate 5 multiple-choice questions with 4 options each and "
        "mark the correct answer based only on the uploaded document(s)."
    ),
    "explain_chapter": (
        "Give a beginner-friendly explanation of the main chapter or section "
        "in the uploaded document(s), as if teaching someone new to the topic."
    ),
    "translate": "Translate a concise summary of the uploaded document(s) into Urdu.",
}


# ============================================================
# LLM Configuration
# ============================================================

def get_llm(provider: str, api_key: str = "", model_name: str = ""):
    """
    Return an LLM configuration.

    Gemini/OpenAI use their LangChain integrations.

    Ollama deliberately does NOT use ChatOllama. It returns a simple
    configuration dictionary and generation is performed with the official
    ollama.Client.
    """

    provider = (provider or "").lower().strip()

    # --------------------------------------------------------
    # Google Gemini
    # --------------------------------------------------------

    if provider in {"gemini", "google"}:
        from langchain_google_genai import ChatGoogleGenerativeAI

        if not api_key:
            raise ValueError("A Google API key is required to use Gemini.")

        return {
            "provider": "gemini",
            "llm": ChatGoogleGenerativeAI(
                model=model_name or "gemini-1.5-flash",
                google_api_key=api_key,
                temperature=0.2,
            ),
        }

    # --------------------------------------------------------
    # OpenAI
    # --------------------------------------------------------

    if provider == "openai":
        from langchain_openai import ChatOpenAI

        if not api_key:
            raise ValueError("An OpenAI API key is required to use GPT models.")

        return {
            "provider": "openai",
            "llm": ChatOpenAI(
                model=model_name or "gpt-4o-mini",
                api_key=api_key,
                temperature=0.2,
            ),
        }

    # --------------------------------------------------------
    # Ollama
    # --------------------------------------------------------

    if provider == "ollama":
        base_url = (
            os.getenv("OLLAMA_BASE_URL") or "http://ollama:11434"
        ).strip().rstrip("/")

        # Prevent accidental /api/api URLs.
        if base_url.endswith("/api"):
            base_url = base_url[:-4].rstrip("/")

        model = (
            model_name
            or os.getenv("OLLAMA_MODEL")
            or "qwen2.5:0.5b"
        ).strip()

        print(f"[OLLAMA] Configured model={model}, base_url={base_url}")

        return {
            "provider": "ollama",
            "base_url": base_url,
            "model": model,
        }

    raise ValueError(f"Unknown LLM provider: '{provider}'")


# ============================================================
# Context formatting
# ============================================================

def format_documents(documents: List[Document]) -> str:
    """Convert retrieved LangChain documents into prompt context."""

    if not documents:
        return ""

    parts = []

    for i, doc in enumerate(documents, start=1):
        text = getattr(doc, "page_content", "") or ""
        metadata = getattr(doc, "metadata", {}) or {}

        source = metadata.get("source", "unknown")
        page = metadata.get("page", 0)

        parts.append(
            f"[Document {i}]\n"
            f"Source: {source}\n"
            f"Page: {page}\n"
            f"{text}"
        )

    return "\n\n".join(parts)


# ============================================================
# Ollama generation
# ============================================================

def create_ollama_client(base_url: str):
    """
    Create the official Ollama Python client.

    This intentionally bypasses langchain-ollama/ChatOllama.
    """

    base_url = (base_url or "http://ollama:11434").strip().rstrip("/")

    if base_url.endswith("/api"):
        base_url = base_url[:-4].rstrip("/")

    print(f"[OLLAMA] Creating client: {base_url}")

    return ollama.Client(host=base_url)


def generate_with_ollama(prompt: str, model: str, base_url: str) -> str:
    """Generate an answer using the official Ollama Python client."""

    model = (model or "").strip()
    base_url = (base_url or "http://ollama:11434").strip().rstrip("/")

    if not model:
        raise ValueError("Ollama model name is empty.")

    if base_url.endswith("/api"):
        base_url = base_url[:-4].rstrip("/")

    print(f"[OLLAMA] Connecting to {base_url}")
    print(f"[OLLAMA] Generating with model: {model}")

    try:
        client = create_ollama_client(base_url)

        # Explicit non-streaming response.
        response = client.chat(
            model=model,
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
            stream=False,
        )

    except Exception as exc:
        print(f"[OLLAMA ERROR] {type(exc).__name__}: {exc}")

        raise RuntimeError(
            f"Could not connect to Ollama at {base_url} "
            f"using model '{model}': {exc}"
        ) from exc

    # ollama==0.3.x returns a dict-like response.
    if hasattr(response, "get"):
        message = response.get("message", {}) or {}
        answer = message.get("content", "")
    else:
        message = getattr(response, "message", None)
        answer = getattr(message, "content", "") if message else ""

    if not answer:
        raise RuntimeError(
            f"Ollama returned an empty response for model '{model}'."
        )

    return str(answer).strip()


# ============================================================
# Generic LLM generation
# ============================================================

def generate_answer(llm_config, prompt: str) -> str:
    """Generate text using the configured provider."""

    provider = llm_config["provider"]

    if provider == "ollama":
        return generate_with_ollama(
            prompt=prompt,
            model=llm_config["model"],
            base_url=llm_config["base_url"],
        )

    llm = llm_config["llm"]
    response = llm.invoke(prompt)

    if hasattr(response, "content"):
        return str(response.content)

    return str(response)


# ============================================================
# Build RAG configuration
# ============================================================

def build_qa_chain(
    vector_store,
    provider: str,
    api_key: str = "",
    model_name: str = "",
    k: int = 4,
):
    """
    Build the RAG configuration.

    Retrieval is handled by the vector store. LLM generation is handled
    separately so Ollama can use the official Python client.
    """

    llm_config = get_llm(
        provider=provider,
        api_key=api_key,
        model_name=model_name,
    )

    retriever = vector_store.as_retriever(
        search_kwargs={"k": k}
    )

    return {
        "retriever": retriever,
        "llm_config": llm_config,
    }


# ============================================================
# Answer Question
# ============================================================

def answer_question(
    qa_chain,
    question: str,
    chat_history: List[Tuple[str, str]],
):
    """Run one turn of the conversation."""

    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    retriever = qa_chain["retriever"]
    llm_config = qa_chain["llm_config"]

    # --------------------------------------------------------
    # Retrieve relevant PDF chunks
    # --------------------------------------------------------

    documents = retriever.invoke(question.strip())

    # --------------------------------------------------------
    # Format context
    # --------------------------------------------------------

    context = format_documents(documents)

    # --------------------------------------------------------
    # Format history
    # --------------------------------------------------------

    history_text = ""

    if chat_history:
        history_parts = []

        for previous_question, previous_answer in chat_history:
            history_parts.append(
                f"Previous Question: {previous_question}\n"
                f"Previous Answer: {previous_answer}"
            )

        history_text = (
            "Conversation history:\n"
            + "\n\n".join(history_parts)
        )

    # --------------------------------------------------------
    # Build final prompt
    # --------------------------------------------------------

    prompt = QA_PROMPT_TEMPLATE.format(
        context=context or "No relevant context was retrieved.",
        history=history_text,
        question=question.strip(),
    )

    # --------------------------------------------------------
    # Generate
    # --------------------------------------------------------

    try:
        answer = generate_answer(
            llm_config=llm_config,
            prompt=prompt,
        )

    except Exception as exc:
        print(f"[LLM ERROR] {type(exc).__name__}: {exc}")

        raise RuntimeError(
            f"LLM generation failed: {exc}"
        ) from exc

    # --------------------------------------------------------
    # Sources
    # --------------------------------------------------------

    seen = set()
    sources = []

    for doc in documents:
        metadata = getattr(doc, "metadata", {}) or {}

        source = metadata.get("source", "unknown")
        page = metadata.get("page", 0)

        key = (source, page)

        if key not in seen:
            seen.add(key)

            sources.append(
                {
                    "source": source,
                    "page": page,
                }
            )

    return {
        "answer": answer,
        "sources": sources,
    }