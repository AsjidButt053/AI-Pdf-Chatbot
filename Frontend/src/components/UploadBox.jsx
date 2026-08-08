import React, { useRef, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { uploadPdfs } from "../api.js";

const STAGES = [
  { key: "reading", label: "📖 Reading PDF(s)..." },
  { key: "chunking", label: "✂️ Splitting into chunks..." },
  { key: "embedding", label: "🧬 Creating embeddings..." },
  { key: "indexing", label: "🗂️ Building FAISS index..." },
  { key: "chain", label: "🔗 Setting up the conversational chain..." },
];

export default function UploadBox() {
  const { sessionId, settings, setProcessedFiles, setStats } = useApp();
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [stageIndex, setStageIndex] = useState(-1); // -1 = idle
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const timersRef = useRef([]);

  const isProcessing = stageIndex >= 0 && stageIndex < STAGES.length;

  const pickFiles = (fileList) => {
    const pdfFiles = Array.from(fileList).filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    setFiles(pdfFiles);
    setError("");
  };

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const runStagedLoading = () => {
    // Simulated staged progress (the actual work happens server-side in one
    // request; these stages give the user a sense of what's happening while
    // they wait, mirroring the real pipeline order).
    setStageIndex(0);
    const delays = [600, 900, 1400, 900, 500];
    let elapsed = 0;
    delays.forEach((d, i) => {
      elapsed += d;
      const t = setTimeout(() => setStageIndex((prev) => (prev < STAGES.length ? i + 1 : prev)), elapsed);
      timersRef.current.push(t);
    });
  };

  const handleProcess = async () => {
    if (files.length === 0) {
      setError("Please select at least one PDF first.");
      return;
    }
    if (settings.llmProvider !== "ollama" && !settings.apiKey) {
      setError(`Please enter your ${settings.llmProvider} API key in the Model settings above.`);
      return;
    }
    if (settings.embeddingProvider === "openai" && !settings.apiKey) {
      setError("OpenAI embeddings need an OpenAI API key above.");
      return;
    }

    setError("");
    runStagedLoading();

    try {
      const res = await uploadPdfs(sessionId, files, settings);
      clearTimers();
      setStageIndex(STAGES.length); // mark all done
      setProcessedFiles(res.processed_files);
      setStats({ totalPages: res.total_pages, totalChunks: res.total_chunks });
      setTimeout(() => setStageIndex(-1), 900);
      setFiles([]);
    } catch (err) {
      clearTimers();
      setStageIndex(-1);
      setError(err.message || "Something went wrong while processing your PDFs.");
    }
  };

  return (
    <div className="upload-box-wrapper">
      <div
        className={`dropzone ${dragActive ? "drag-active" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          pickFiles(e.dataTransfer.files);
        }}
      >
        <div className="dz-emoji">📂</div>
        <div className="dz-text">Drag &amp; drop your PDFs, or click to browse</div>
        {files.length > 0 && (
          <div className="dz-files">
            {files.map((f) => f.name).join(", ")}
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          hidden
          onChange={(e) => pickFiles(e.target.files)}
        />
      </div>

      <button
        className="btn btn-primary btn-block"
        style={{ marginTop: "0.6rem" }}
        onClick={handleProcess}
        disabled={isProcessing}
      >
        {isProcessing ? "Processing..." : "🚀 Process PDFs"}
      </button>

      {isProcessing && (
        <div className="loading-stages">
          {STAGES.map((stage, i) => (
            <div
              key={stage.key}
              className={`loading-stage ${i === stageIndex ? "active" : ""} ${i < stageIndex ? "done" : ""}`}
            >
              {i < stageIndex ? "✅" : i === stageIndex ? "⏳" : "⬜"} {stage.label}
            </div>
          ))}
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, (stageIndex / STAGES.length) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {error && <div className="error-banner" style={{ margin: "0.6rem 0 0 0" }}>{error}</div>}
    </div>
  );
}
