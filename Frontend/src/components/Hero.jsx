import React from "react";

export default function Hero() {
  return (
    <>
      <div className="hero">
        <div className="hero-emoji">🤖</div>
        <h1>AI PDF Chatbot</h1>
        <p className="tagline">Intelligent Document Question Answering</p>
        <p className="pills">Upload PDFs • Semantic Search • Retrieval-Augmented Generation</p>
      </div>
      <div className="empty-hint">
        👈 Open the menu and upload one or more PDFs, then click <b>Process PDFs</b> to get started.
      </div>
    </>
  );
}
