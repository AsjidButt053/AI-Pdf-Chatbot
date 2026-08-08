import React from "react";
import { useApp } from "../context/AppContext.jsx";
import { previewUrl } from "../api.js";

export default function PdfPreview() {
  const { sessionId, preview, setPreview } = useApp();
  if (!preview) return null;

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <b>📖 PDF Preview</b>
        <button className="icon-btn" onClick={() => setPreview(null)}>✖ Close</button>
      </div>
      <img
        src={previewUrl(sessionId, preview.source, preview.page)}
        alt={`${preview.source} page ${preview.page}`}
      />
      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
        {preview.source} — page {preview.page}
      </p>
    </div>
  );
}
