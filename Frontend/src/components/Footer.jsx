import React from "react";
import { useApp } from "../context/AppContext.jsx";
import { exportChatText } from "../utils/exportChat.js";

export default function Footer() {
  const { messages } = useApp();

  return (
    <div className="app-footer">
      {messages.length > 0 && (
        <button
          className="btn btn-pill"
          style={{ marginBottom: "0.8rem" }}
          onClick={() => exportChatText(messages)}
        >
          ⬇ Download chat (.txt)
        </button>
      )}
      <div>Powered by</div>
      <div className="badges">
        <span className="badge">Gemini AI</span>
        <span className="badge">FastAPI</span>
        <span className="badge">LangChain</span>
        <span className="badge">FAISS</span>
        <span className="badge">React</span>
      </div>
      <div style={{ marginTop: "0.4rem" }}>Developed by Muhammad Asjid Butt</div>
    </div>
  );
}
