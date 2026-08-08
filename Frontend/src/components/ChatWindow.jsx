import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { sendChat } from "../api.js";
import ChatMessage from "./ChatMessage.jsx";

export default function ChatWindow({ pendingQuestion, onConsumePending }) {
  const { sessionId, messages, setMessages, processedFiles } = useApp();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const ask = async (question) => {
    if (!question.trim()) return;
    if (processedFiles.length === 0) {
      setError("Please upload and process at least one PDF before asking questions.");
      return;
    }
    setError("");
    setMessages((m) => [...m, { role: "user", content: question, sources: [] }]);
    setInput("");
    setSending(true);
    try {
      const res = await sendChat(sessionId, question);
      setMessages((m) => [...m, { role: "assistant", content: res.answer, sources: res.sources }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `⚠️ ${err.message || "Something went wrong."}`, sources: [] },
      ]);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (pendingQuestion) {
      ask(pendingQuestion);
      onConsumePending();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuestion]);

  const handleSubmit = (e) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className="chat-window">
      <div className="chat-messages">
      {(messages || []).map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {sending && (
          <div className="typing-indicator">
            <span /><span /><span />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <div className="error-banner" style={{ margin: "0 0 0.6rem 0" }}>{error}</div>}

      <form className="chat-input-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Ask a question about your uploaded documents..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="send-btn" type="submit" disabled={sending || !input.trim()}>
          ➤
        </button>
      </form>
    </div>
  );
}

