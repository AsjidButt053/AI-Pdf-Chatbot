import React from "react";

import {
  Bot,
  Sun,
  Moon,
  Brain,
  SlidersHorizontal,
  FolderOpen,
  FileText,
  CheckCircle2,
  History,
  Trash2,
  ChevronRight,
} from "lucide-react";

import { useApp } from "../context/AppContext.jsx";
import UploadBox from "./UploadBox.jsx";

const LLM_MODEL_DEFAULTS = {
  gemini: "gemini-3.1-flash-lite",
  openai: "gpt-4o-mini",
  ollama: "qwen2.5:0.5b",
};

const PROVIDER_LABELS = {
  gemini: "Google Gemini",
  openai: "OpenAI GPT",
  ollama: "Ollama (Local)",
};

export default function Sidebar() {
  const {
    theme,
    toggleTheme,
    settings,
    setSettings,
    sidebarOpen,
    setSidebarOpen,
    processedFiles,
    messages,
    setMessages,
  } = useApp();

  const updateSetting = (key, value) => {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const onProviderChange = (provider) => {
    setSettings((current) => ({
      ...current,
      llmProvider: provider,
      modelName: LLM_MODEL_DEFAULTS[provider],
      apiKey: provider === "ollama" ? "" : current.apiKey,
    }));
  };

  const userQuestions = messages.filter(
    (message) => message.role === "user"
  );

  return (
    <>
      <div
        className={`sidebar-backdrop ${
          sidebarOpen ? "open" : ""
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside
        className={`sidebar ${
          sidebarOpen ? "open" : ""
        }`}
      >
        {/* --------------------------------------------- */}
        {/* BRAND */}
        {/* --------------------------------------------- */}

        <div className="brand">
          <div className="logo">
            <Bot size={20} />
          </div>

          <div>
            <div className="title">
              AI PDF Chatbot
            </div>

            <div className="subtitle">
              Ask questions, get grounded answers
            </div>
          </div>
        </div>

        {/* --------------------------------------------- */}
        {/* THEME */}
        {/* --------------------------------------------- */}

        <button
          className="theme-toggle"
          onClick={toggleTheme}
        >
          {theme === "dark" ? (
            <Sun size={15} />
          ) : (
            <Moon size={15} />
          )}

          {theme === "dark"
            ? "Light mode"
            : "Dark mode"}
        </button>

        {/* --------------------------------------------- */}
        {/* MODEL SETTINGS */}
        {/* --------------------------------------------- */}

        <details
          className="settings-group"
          open
        >
          <summary>
            <span className="summary-label">
              <Brain size={15} />
              Model
            </span>

            <ChevronRight
              size={15}
              className="chevron"
            />
          </summary>

          {/* Provider */}

          <div className="field">
            <label>
              LLM Provider
            </label>

            <select
              value={settings.llmProvider}
              onChange={(event) =>
                onProviderChange(
                  event.target.value
                )
              }
            >
              <option value="gemini">
                Google Gemini
              </option>

              <option value="openai">
                OpenAI GPT
              </option>

              <option value="ollama">
                Ollama (Local)
              </option>
            </select>
          </div>

          {/* API Key */}

          {settings.llmProvider !== "ollama" && (
            <div className="field">
              <label>
                {settings.llmProvider === "gemini"
                  ? "Google API Key"
                  : "OpenAI API Key"}
              </label>

              <input
                type="password"
                value={settings.apiKey || ""}
                onChange={(event) =>
                  updateSetting(
                    "apiKey",
                    event.target.value
                  )
                }
                placeholder="Paste your API key"
              />
            </div>
          )}

          {/* Model */}

          <div className="field">
            <label>
              Model name
            </label>

            <input
              type="text"
              value={settings.modelName || ""}
              onChange={(event) =>
                updateSetting(
                  "modelName",
                  event.target.value
                )
              }
            />
          </div>

          {/* Current provider information */}

          <div
            style={{
              marginTop: "0.5rem",
              padding: "0.6rem",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.04)",
              fontSize: "12px",
              opacity: 0.8,
            }}
          >
            Using{" "}
            <strong>
              {PROVIDER_LABELS[
                settings.llmProvider
              ]}
            </strong>
            <br />

            Model:{" "}
            <strong>
              {settings.modelName}
            </strong>
          </div>
        </details>

        {/* --------------------------------------------- */}
        {/* EMBEDDINGS */}
        {/* --------------------------------------------- */}

        <details className="settings-group">
          <summary>
            <span className="summary-label">
              <SlidersHorizontal size={15} />
              Embeddings &amp; chunking
            </span>

            <ChevronRight
              size={15}
              className="chevron"
            />
          </summary>

          <div className="field">
            <label>
              Embeddings
            </label>

            <select
              value={
                settings.embeddingProvider
              }
              onChange={(event) =>
                updateSetting(
                  "embeddingProvider",
                  event.target.value
                )
              }
            >
              <option value="huggingface">
                HuggingFace (local, free)
              </option>

              <option value="openai">
                OpenAI Embeddings
              </option>
            </select>
          </div>

          {/* OCR */}

          <div className="checkbox-row">
            <input
              type="checkbox"
              id="ocr"
              checked={
                settings.enableOcr
              }
              onChange={(event) =>
                updateSetting(
                  "enableOcr",
                  event.target.checked
                )
              }
            />

            <label
              htmlFor="ocr"
              style={{ margin: 0 }}
            >
              Enable OCR for scanned PDFs
            </label>
          </div>

          {/* Chunk size */}

          <div className="field">
            <label>
              Chunk size:{" "}
              <span className="range-value">
                {settings.chunkSize}
              </span>
            </label>

            <input
              type="range"
              min="300"
              max="2000"
              step="100"
              value={settings.chunkSize}
              onChange={(event) =>
                updateSetting(
                  "chunkSize",
                  Number(event.target.value)
                )
              }
            />
          </div>

          {/* Chunk overlap */}

          <div className="field">
            <label>
              Chunk overlap:{" "}
              <span className="range-value">
                {settings.chunkOverlap}
              </span>
            </label>

            <input
              type="range"
              min="0"
              max="500"
              step="50"
              value={settings.chunkOverlap}
              onChange={(event) =>
                updateSetting(
                  "chunkOverlap",
                  Number(event.target.value)
                )
              }
            />
          </div>

          {/* Top K */}

          <div className="field">
            <label>
              Chunks retrieved (k):{" "}
              <span className="range-value">
                {settings.topK}
              </span>
            </label>

            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={settings.topK}
              onChange={(event) =>
                updateSetting(
                  "topK",
                  Number(event.target.value)
                )
              }
            />
          </div>
        </details>

        {/* --------------------------------------------- */}
        {/* UPLOAD */}
        {/* --------------------------------------------- */}

        <div>
          <p className="section-title">
            <FolderOpen size={13} />
            Upload PDF
          </p>

          <UploadBox />
        </div>

        {/* --------------------------------------------- */}
        {/* INDEXED DOCUMENTS */}
        {/* --------------------------------------------- */}

        {processedFiles.length > 0 && (
          <div>
            <p className="section-title">
              <FileText size={13} />
              Indexed documents
            </p>

            {processedFiles.map((name) => (
              <div
                className="doc-badge"
                key={name}
              >
                <span className="doc-badge-name">
                  <FileText size={14} />

                  <span>
                    {name}
                  </span>
                </span>

                <span className="doc-status">
                  <CheckCircle2 size={13} />
                  Indexed
                </span>
              </div>
            ))}
          </div>
        )}

        {/* --------------------------------------------- */}
        {/* HISTORY */}
        {/* --------------------------------------------- */}

        {userQuestions.length > 0 && (
          <details className="settings-group">
            <summary>
              <span className="summary-label">
                <History size={15} />
                History ({userQuestions.length})
              </span>

              <ChevronRight
                size={15}
                className="chevron"
              />
            </summary>

            <div
              style={{
                maxHeight: 220,
                overflowY: "auto",
                marginTop: "0.4rem",
              }}
            >
              {userQuestions
                .slice()
                .reverse()
                .slice(0, 15)
                .map((message, index) => (
                  <div
                    key={index}
                    className="doc-badge"
                    title={message.content}
                    style={{
                      cursor: "default",
                    }}
                  >
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {message.content}
                    </span>
                  </div>
                ))}
            </div>
          </details>
        )}

        {/* --------------------------------------------- */}
        {/* CLEAR CHAT */}
        {/* --------------------------------------------- */}

        {messages.length > 0 && (
          <button
            className="btn btn-block btn-danger-ghost"
            onClick={() => setMessages([])}
          >
            <Trash2 size={15} />
            Clear chat
          </button>
        )}

        {/* --------------------------------------------- */}
        {/* CREDIT */}
        {/* --------------------------------------------- */}

        <div className="sidebar-dev-credit">
          Developed by{" "}
          <b>
            Muhammad Asjid Butt
          </b>
        </div>
      </aside>
    </>
  );
}