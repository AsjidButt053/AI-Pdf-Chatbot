import React, { useRef, useState } from "react";
import {
  UploadCloud, FileText, X, Loader2, CheckCircle2, Circle,
  BookOpen, Scissors, Cpu, Database, Link2, AlertTriangle,
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { uploadPdfs } from "../api.js";

const STAGES = [
  { key: "reading", label: "Reading PDF(s)", icon: BookOpen },
  { key: "chunking", label: "Splitting into chunks", icon: Scissors },
  { key: "embedding", label: "Creating embeddings", icon: Cpu },
  { key: "indexing", label: "Building FAISS index", icon: Database },
  { key: "chain", label: "Setting up the conversational chain", icon: Link2 },
];

function formatBytes(bytes) {
  if (!bytes) return "";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export default function UploadBox() {
  const { sessionId, settings, setProcessedFiles, setStats } = useApp();
  const toast = useToast();
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [stageIndex, setStageIndex] = useState(-1); // -1 = idle
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const timersRef = useRef([]);

  const isProcessing = stageIndex >= 0 && stageIndex < STAGES.length;

  const pickFiles = (fileList) => {
    const pdfFiles = Array.from(fileList).filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name));
      const merged = [...prev, ...pdfFiles.filter((f) => !existingNames.has(f.name))];
      return merged;
    });
    setError("");
  };

  const removeFile = (name) => setFiles((prev) => prev.filter((f) => f.name !== name));

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const runStagedLoading = () => {
    // Simulated staged progress (the actual work happens server-side in one
    // request); mirrors the real pipeline order to keep the user informed.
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
      setStageIndex(STAGES.length);
      setProcessedFiles(res.processed_files);
      setStats({ totalPages: res.total_pages, totalChunks: res.total_chunks });
      toast.success(`Indexed ${files.length} file${files.length > 1 ? "s" : ""} — ${res.total_chunks} chunks ready.`);
      setTimeout(() => setStageIndex(-1), 700);
      setFiles([]);
    } catch (err) {
      clearTimers();
      setStageIndex(-1);
      const message = err.message || "Something went wrong while processing your PDFs.";
      setError(message);
      toast.error(message);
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
        <div className="dz-icon-wrap"><UploadCloud size={20} /></div>
        <div className="dz-text">Drag &amp; drop PDFs, or click to browse</div>
        <div className="dz-subtext">Multiple files supported</div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          hidden
          onChange={(e) => pickFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="file-chip-list">
          {files.map((f) => (
            <div className="file-chip" key={f.name}>
              <FileText size={14} className="file-chip-icon" />
              <span className="file-chip-name" title={f.name}>{f.name}</span>
              <span style={{ color: "var(--text-subtle)", fontSize: "0.71rem", flexShrink: 0 }}>
                {formatBytes(f.size)}
              </span>
              <button className="file-chip-remove" onClick={() => removeFile(f.name)} aria-label={`Remove ${f.name}`}>
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        className="btn btn-primary btn-block"
        style={{ marginTop: "0.7rem" }}
        onClick={handleProcess}
        disabled={isProcessing}
      >
        {isProcessing ? <Loader2 size={15} className="spin" /> : <UploadCloud size={15} />}
        {isProcessing ? "Processing..." : "Process PDFs"}
      </button>

      {isProcessing && (
        <div className="loading-stages">
          {STAGES.map((stage, i) => {
            const StageIcon = stage.icon;
            const isDone = i < stageIndex;
            const isActive = i === stageIndex;
            return (
              <div key={stage.key} className={`loading-stage ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}>
                <span className="stage-icon">
                  {isDone ? <CheckCircle2 size={14} /> : isActive ? <Loader2 size={14} className="spin" /> : <Circle size={14} />}
                </span>
                <StageIcon size={13} style={{ opacity: 0.7 }} />
                {stage.label}
              </div>
            );
          })}
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, (stageIndex / STAGES.length) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="error-banner" style={{ margin: "0.6rem 0 0 0" }}>
          <AlertTriangle size={15} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
