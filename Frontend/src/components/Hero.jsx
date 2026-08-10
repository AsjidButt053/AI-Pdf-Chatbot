import React from "react";
import { Bot, MousePointerClick } from "lucide-react";

export default function Hero() {
  return (
    <>
      <div className="hero">
        <div className="hero-icon-wrap"><Bot size={30} /></div>
        <h1>AI PDF Chatbot</h1>
        <p className="tagline">Intelligent document question answering</p>
        <p className="pills">Upload PDFs · Semantic search · Retrieval-augmented generation</p>
      </div>
      <div className="empty-hint">
        <MousePointerClick size={17} />
        <span>Open the menu and upload one or more PDFs, then click <b>Process PDFs</b> to get started.</span>
      </div>
    </>
  );
}
