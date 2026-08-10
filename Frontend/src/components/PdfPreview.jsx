import React from "react";
import { FileText, X, ExternalLink } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { previewUrl } from "../api.js";

export default function PdfPreview() {
  const { sessionId, preview, setPreview } = useApp();
  if (!preview) return null;

  const url = previewUrl(sessionId, preview.source, preview.page);

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <span className="preview-title"><FileText size={15} /> PDF Preview</span>
        <div className="preview-actions">
          <button className="icon-btn" onClick={() => window.open(url, "_blank")} title="Open in new tab">
            <ExternalLink size={14} />
          </button>
          <button className="icon-btn" onClick={() => setPreview(null)} title="Close preview">
            <X size={14} />
          </button>
        </div>
      </div>
      <img src={url} alt={`${preview.source} page ${preview.page}`} />
      <p className="preview-caption">
        <FileText size={13} /> {preview.source} — page {preview.page}
      </p>
    </div>
  );
}
