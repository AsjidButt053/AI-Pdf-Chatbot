import React from "react";
import {
  Bot, Sun, Moon, Brain, SlidersHorizontal, FolderOpen,
  FileText, CheckCircle2, History, Trash2, ChevronRight,
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import UploadBox from "./UploadBox.jsx";

const LLM_MODEL_DEFAULTS = {
  gemini: "gemini-3.1-flash-lite",
  openai: "gpt-4o-mini",
  ollama: "llama3",
};

export default function Sidebar() {
  const { theme, toggleTheme, settings, setSettings, sidebarOpen, setSidebarOpen, processedFiles, messages, setMessages } = useApp();

  const updateSetting = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  const onProviderChange = (provider) => {
    setSettings((s) => ({ ...s, llmProvider: provider, modelName: LLM_MODEL_DEFAULTS[provider] }));
  };

  const userQuestions = messages.filter((m) => m.role === "user");

  return (
    <>
      <div className={`sidebar-backdrop ${sidebarOpen ? "open" : ""}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="logo"><Bot size={20} /></div>
          <div>
            <div className="title">AI PDF Chatbot</div>
            <div className="subtitle">Ask questions, get grounded answers</div>
          </div>
        </div>

        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>

        <details className="settings-group" open>
          <summary>
            <span className="summary-label"><Brain size={15} /> Model</span>
            <ChevronRight size={15} className="chevron" />
          </summary>
          <div className="field">
            <label>LLM Provider</label>
            <select value={settings.llmProvider} onChange={(e) => onProviderChange(e.target.value)}>
              <option value="gemini">Google Gemini (recommended)</option>
              <option value="openai">OpenAI GPT</option>
              <option value="ollama">Ollama (local Llama 3 / Mistral)</option>
            </select>
          </div>

          {settings.llmProvider !== "ollama" && (
            <div className="field">
              <label>{settings.llmProvider === "gemini" ? "Google API Key" : "OpenAI API Key"}</label>
              <input
                type="password"
                value={settings.apiKey}
                onChange={(e) => updateSetting("apiKey", e.target.value)}
                placeholder="Paste your API key"
              />
            </div>
          )}

          <div className="field">
            <label>Model name</label>
            <input
              type="text"
              value={settings.modelName}
              onChange={(e) => updateSetting("modelName", e.target.value)}
            />
          </div>
        </details>

        <details className="settings-group">
          <summary>
            <span className="summary-label"><SlidersHorizontal size={15} /> Embeddings &amp; chunking</span>
            <ChevronRight size={15} className="chevron" />
          </summary>
          <div className="field">
            <label>Embeddings</label>
            <select value={settings.embeddingProvider} onChange={(e) => updateSetting("embeddingProvider", e.target.value)}>
              <option value="huggingface">HuggingFace (local, free)</option>
              <option value="openai">OpenAI Embeddings (needs API key)</option>
            </select>
          </div>

          <div className="checkbox-row">
            <input
              type="checkbox"
              id="ocr"
              checked={settings.enableOcr}
              onChange={(e) => updateSetting("enableOcr", e.target.checked)}
            />
            <label htmlFor="ocr" style={{ margin: 0 }}>Enable OCR for scanned PDFs</label>
          </div>

          <div className="field">
            <label>Chunk size: <span className="range-value">{settings.chunkSize}</span></label>
            <input type="range" min="300" max="2000" step="100" value={settings.chunkSize}
                   onChange={(e) => updateSetting("chunkSize", Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Chunk overlap: <span className="range-value">{settings.chunkOverlap}</span></label>
            <input type="range" min="0" max="500" step="50" value={settings.chunkOverlap}
                   onChange={(e) => updateSetting("chunkOverlap", Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Chunks retrieved (k): <span className="range-value">{settings.topK}</span></label>
            <input type="range" min="1" max="10" step="1" value={settings.topK}
                   onChange={(e) => updateSetting("topK", Number(e.target.value))} />
          </div>
        </details>

        <div>
          <p className="section-title"><FolderOpen size={13} /> Upload PDF</p>
          <UploadBox />
        </div>

        {processedFiles.length > 0 && (
          <div>
            <p className="section-title"><FileText size={13} /> Indexed documents</p>
            {processedFiles.map((name) => (
              <div className="doc-badge" key={name}>
                <span className="doc-badge-name"><FileText size={14} /><span>{name}</span></span>
                <span className="doc-status"><CheckCircle2 size={13} /> Indexed</span>
              </div>
            ))}
          </div>
        )}

        {userQuestions.length > 0 && (
          <details className="settings-group">
            <summary>
              <span className="summary-label"><History size={15} /> History ({userQuestions.length})</span>
              <ChevronRight size={15} className="chevron" />
            </summary>
            <div style={{ maxHeight: 220, overflowY: "auto", marginTop: "0.4rem" }}>
              {userQuestions.slice().reverse().slice(0, 15).map((m, i) => (
                <div key={i} className="doc-badge" title={m.content} style={{ cursor: "default" }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {m.content}
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}

        {messages.length > 0 && (
          <button className="btn btn-block btn-danger-ghost" onClick={() => setMessages([])}>
            <Trash2 size={15} /> Clear chat
          </button>
        )}

        <div className="sidebar-dev-credit">
          Developed by <b>Muhammad Asjid Butt</b>
        </div>
      </aside>
    </>
  );
}
