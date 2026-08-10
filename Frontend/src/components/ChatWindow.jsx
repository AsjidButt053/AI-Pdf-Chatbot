import React, { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { sendChat } from "../api.js";
import ChatMessage from "./ChatMessage.jsx";

export default function ChatWindow({ pendingQuestion, onConsumePending }) {
  const { sessionId, messages, setMessages, processedFiles } = useApp();
  const toast = useToast();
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
      const msg = "Please upload and process at least one PDF before asking questions.";
      setError(msg);
      toast.error(msg);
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
      const msg = err.message || "Something went wrong.";
      setMessages((m) => [...m, { role: "assistant", content: `Error: ${msg}`, sources: [] }]);
      toast.error(msg);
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

      <form className="chat-input-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Ask a question about your uploaded documents..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="send-btn" type="submit" disabled={sending || !input.trim()}>
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}
