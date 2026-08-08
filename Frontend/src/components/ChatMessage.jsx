import React, { useState } from "react";
import { useApp } from "../context/AppContext.jsx";

export default function ChatMessage({ message }) {
  const { setPreview } = useApp();
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(null); // "up" | "down" | null

  const isUser = message.role === "user";

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be unavailable; fail silently */
    }
  };

  return (
    <div className={`msg-row ${isUser ? "user" : "assistant"}`}>
      <div className="msg-meta">
        {!isUser && <span className="msg-avatar">🤖</span>}
        <span>{isUser ? "You" : "AI PDF Chatbot"}</span>
      </div>

      <div className={`msg ${isUser ? "user" : "assistant"}`}>{message.content}</div>

      {message.sources && message.sources.length > 0 && (
        <div className="source-pill-row">
          {message.sources.map((s, i) => (
            <button key={i} className="source-pill" onClick={() => setPreview({ source: s.source, page: s.page })}>
              📄 {s.source} · p.{s.page}
            </button>
          ))}
        </div>
      )}

      {!isUser && (
        <div className="msg-actions">
          <button className="icon-btn" onClick={copyText} title="Copy answer">
            {copied ? "✅ Copied" : "📋 Copy"}
          </button>
          <button
            className={`icon-btn ${feedback === "up" ? "active-up" : ""}`}
            onClick={() => setFeedback(feedback === "up" ? null : "up")}
            title="Helpful"
          >
            👍
          </button>
          <button
            className={`icon-btn ${feedback === "down" ? "active-down" : ""}`}
            onClick={() => setFeedback(feedback === "down" ? null : "down")}
            title="Not helpful"
          >
            👎
          </button>
        </div>
      )}
    </div>
  );
}
