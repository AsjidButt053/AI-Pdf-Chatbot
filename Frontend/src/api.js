const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

async function handleResponse(res) {
  if (!res.ok) {
    let detail = res.statusText;

    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      // Ignore non-JSON error bodies
    }

    throw new Error(detail);
  }

  return res.json();
}

// --------------------------------------------------
// Session
// --------------------------------------------------

export async function createSession() {
  const res = await fetch(`${API_URL}/api/session`, {
    method: "POST",
  });

  return handleResponse(res);
}

// --------------------------------------------------
// Upload PDFs
// --------------------------------------------------

export async function uploadPdfs(sessionId, files, settings) {
  const form = new FormData();

  form.append("session_id", sessionId);

  files.forEach((file) => {
    form.append("files", file);
  });

  form.append("llm_provider", settings.llmProvider);
  form.append("api_key", settings.apiKey || "");
  form.append("model_name", settings.modelName || "");

  form.append(
    "embedding_provider",
    settings.embeddingProvider || "huggingface"
  );

  form.append(
    "enable_ocr",
    settings.enableOcr ? "true" : "false"
  );

  form.append(
    "chunk_size",
    String(settings.chunkSize || 1000)
  );

  form.append(
    "chunk_overlap",
    String(settings.chunkOverlap || 150)
  );

  form.append(
    "top_k",
    String(settings.topK || 4)
  );

  const res = await fetch(`${API_URL}/api/upload`, {
    method: "POST",
    body: form,
  });

  return handleResponse(res);
}

// --------------------------------------------------
// Chat
// --------------------------------------------------

export async function sendChat(sessionId, question) {
  const res = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      session_id: sessionId,
      question,
    }),
  });

  return handleResponse(res);
}

// --------------------------------------------------
// Search
// --------------------------------------------------

export async function searchPdfs(sessionId, keyword) {
  const res = await fetch(`${API_URL}/api/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      session_id: sessionId,
      keyword,
    }),
  });

  return handleResponse(res);
}

// --------------------------------------------------
// Reset
// --------------------------------------------------

export async function resetSession(sessionId) {
  const form = new FormData();

  form.append("session_id", sessionId);

  const res = await fetch(`${API_URL}/api/reset`, {
    method: "POST",
    body: form,
  });

  return handleResponse(res);
}

// --------------------------------------------------
// PDF Preview
// --------------------------------------------------

export function previewUrl(sessionId, source, page) {
  const params = new URLSearchParams({
    session_id: sessionId,
    source,
    page: String(page),
  });

  return `${API_URL}/api/preview?${params.toString()}`;
}