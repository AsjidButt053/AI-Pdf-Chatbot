"""
chatbot.py
----------
Builds the Retrieval-Augmented Generation (RAG) chain that ties the FAISS
retriever to the chosen LLM (Gemini / OpenAI / local Ollama).

Unlike a Streamlit app (one long-lived process per user), a REST API is
stateless between requests, so this version does NOT use LangChain's
built-in ConversationBufferMemory. Instead, `answer_question()` takes the
prior turns explicitly as `chat_history` (a list of (question, answer)
tuples) which the caller (session_store.py) persists between requests.
"""

from __future__ import annotations

from typing import List, Tuple

from langchain.chains import ConversationalRetrievalChain
from langchain.prompts import PromptTemplate

QA_PROMPT_TEMPLATE = """You are a helpful study assistant. Use ONLY the following
pieces of context extracted from the user's uploaded PDF documents to answer
the question at the end. If the answer cannot be found in the context, say
"I couldn't find that in the uploaded documents" instead of making something up.
Be concise and clear, and use simple language suitable for a student.

Context:
{context}

Question: {question}

Helpful, well-structured answer:"""

QA_PROMPT = PromptTemplate(template=QA_PROMPT_TEMPLATE, input_variables=["context", "question"])

# Canned prompts for the frontend's "Quick Actions" buttons.
QUICK_ACTIONS = {
    "summarize": "Summarize the uploaded document(s) in a few clear paragraphs.",
    "key_topics": "List and briefly explain the key topics covered in the uploaded document(s).",
    "formulas": "List the important formulas, equations, or definitions found in the uploaded document(s), with a one-line explanation of each.",
    "mcqs": "Generate 5 multiple-choice questions (with 4 options each and the correct answer marked) based on the uploaded document(s).",
    "explain_chapter": "Give a beginner-friendly explanation of the main chapter or section in the uploaded document(s), as if teaching someone new to the topic.",
    "translate": "Translate a concise summary of the uploaded document(s) into Urdu.",
}


def get_llm(provider: str, api_key: str = "", model_name: str = ""):
    provider = provider.lower()

    if provider == "gemini":
        from langchain_google_genai import ChatGoogleGenerativeAI

        if not api_key:
            raise ValueError("A Google API key is required to use Gemini.")
        return ChatGoogleGenerativeAI(
            model=model_name or "gemini-3.1-flash-lite",
            google_api_key=api_key,
            temperature=0.2,
            convert_system_message_to_human=True,
        )

    if provider == "openai":
        from langchain_openai import ChatOpenAI

        if not api_key:
            raise ValueError("An OpenAI API key is required to use GPT models.")
        return ChatOpenAI(model=model_name or "gpt-4o-mini", api_key=api_key, temperature=0.2)

    if provider == "ollama":
        from langchain_ollama import ChatOllama

        return ChatOllama(model=model_name or "llama3", temperature=0.2)

    raise ValueError(f"Unknown LLM provider: '{provider}'")


def build_qa_chain(vector_store, provider: str, api_key: str = "", model_name: str = "", k: int = 4):
    """Build a (stateless) conversational RAG chain. Chat history is passed at invoke time."""
    llm = get_llm(provider, api_key=api_key, model_name=model_name)
    retriever = vector_store.as_retriever(search_kwargs={"k": k})

    return ConversationalRetrievalChain.from_llm(
        llm=llm,
        retriever=retriever,
        return_source_documents=True,
        combine_docs_chain_kwargs={"prompt": QA_PROMPT},
    )


def answer_question(qa_chain, question: str, chat_history: List[Tuple[str, str]]):
    """
    Run one turn of the conversation.

    Parameters
    ----------
    qa_chain : ConversationalRetrievalChain
    question : str
    chat_history : List[Tuple[str, str]]
        Prior (question, answer) turns, oldest first.

    Returns
    -------
    dict with "answer" (str) and "sources" (list of {"source", "page"})
    """
    result = qa_chain.invoke({"question": question, "chat_history": chat_history})
    answer = result.get("answer", "I couldn't generate an answer.")

    seen = set()
    sources = []
    for doc in result.get("source_documents", []):
        source = doc.metadata.get("source", "unknown")
        page = doc.metadata.get("page", 0)
        key = (source, page)
        if key not in seen:
            seen.add(key)
            sources.append({"source": source, "page": page})

    return {"answer": answer, "sources": sources}
