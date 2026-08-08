const API_URL = "http://localhost:8080";


async function handleResponse(res) {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      /* ignore non-JSON error bodies */
    }
    throw new Error(detail);
  }
  return res.json();
}

export async function createSession() {
  const res = await fetch(`${API_URL}/api/session`, { method: "POST" });
  return handleResponse(res);
}

export async function uploadPdfs(sessionId, files, settings) {
  const form = new FormData();
  form.append("session_id", sessionId);
  files.forEach((file) => form.append("files", file));
  form.append("llm_provider", settings.llmProvider);
  form.append("api_key", settings.apiKey || "");
  form.append("model_name", settings.modelName || "");
  form.append("embedding_provider", settings.embeddingProvider);
  form.append("enable_ocr", settings.enableOcr ? "true" : "false");
  form.append("chunk_size", String(settings.chunkSize));
  form.append("chunk_overlap", String(settings.chunkOverlap));
  form.append("top_k", String(settings.topK));

  const res = await fetch(`${API_URL}/api/upload`, { method: "POST", body: form });
  return handleResponse(res);
}

export async function sendChat(sessionId, question) {
  const res = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, question }),
  });
  return handleResponse(res);
}

export async function searchPdfs(sessionId, keyword) {
  const res = await fetch(`${API_URL}/api/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, keyword }),
  });
  return handleResponse(res);
}

export async function resetSession(sessionId) {
  const form = new FormData();
  form.append("session_id", sessionId);
  const res = await fetch(`${API_URL}/api/reset`, { method: "POST", body: form });
  return handleResponse(res);
}

export function previewUrl(sessionId, source, page) {
  const params = new URLSearchParams({ session_id: sessionId, source, page: String(page) });
  return `${API_URL}/api/preview?${params.toString()}`;
}
