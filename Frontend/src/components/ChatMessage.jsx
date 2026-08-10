import React, { useState } from "react";
import { Bot, User, Copy, Check, ThumbsUp, ThumbsDown, FileText } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function ChatMessage({ message }) {
  const { setPreview } = useApp();
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(null); // "up" | "down" | null

  const isUser = message.role === "user";

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      toast.success("Copied to clipboard.", 2000);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy — clipboard access is unavailable.");
    }
  };

  const handleFeedback = (value) => {
    const next = feedback === value ? null : value;
    setFeedback(next);
    if (next) toast.info(next === "up" ? "Thanks for the feedback." : "Thanks — we'll use this to improve.", 2200);
  };

  return (
    <div className={`msg-row ${isUser ? "user" : "assistant"}`}>
      <div className="msg-meta">
        {!isUser && <span className="msg-avatar"><Bot size={12} /></span>}
        <span>{isUser ? "You" : "AI PDF Chatbot"}</span>
        {isUser && <span className="msg-avatar"><User size={12} /></span>}
      </div>

      <div className={`msg ${isUser ? "user" : "assistant"}`}>{message.content}</div>

      {message.sources && message.sources.length > 0 && (
        <div className="source-pill-row">
          {message.sources.map((s, i) => (
            <button key={i} className="source-pill" onClick={() => setPreview({ source: s.source, page: s.page })}>
              <FileText size={11} /> {s.source} · p.{s.page}
            </button>
          ))}
        </div>
      )}

      {!isUser && (
        <div className="msg-actions">
          <button className="icon-btn" onClick={copyText} title="Copy answer">
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy"}
          </button>
          <button
            className={`icon-btn ${feedback === "up" ? "active-up" : ""}`}
            onClick={() => handleFeedback("up")}
            title="Helpful"
          >
            <ThumbsUp size={13} />
          </button>
          <button
            className={`icon-btn ${feedback === "down" ? "active-down" : ""}`}
            onClick={() => handleFeedback("down")}
            title="Not helpful"
          >
            <ThumbsDown size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
