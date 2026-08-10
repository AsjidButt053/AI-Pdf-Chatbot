import React from "react";
import { Download } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { exportChatText } from "../utils/exportChat.js";

export default function Footer() {
  const { messages } = useApp();
  const toast = useToast();

  const handleExport = () => {
    exportChatText(messages);
    toast.success("Chat downloaded.");
  };

  return (
    <div className="app-footer">
      {messages.length > 0 && (
        <button className="btn btn-pill" style={{ marginBottom: "0.9rem" }} onClick={handleExport}>
          <Download size={14} /> Download chat (.txt)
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
      <div style={{ marginTop: "0.5rem" }}>Developed by Muhammad Asjid Butt</div>
    </div>
  );
}
