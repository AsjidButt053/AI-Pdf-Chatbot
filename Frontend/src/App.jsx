import React, { useState } from "react";
import { useApp } from "./context/AppContext.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Hero from "./components/Hero.jsx";
import StatCards from "./components/StatCards.jsx";
import QuickActions from "./components/QuickActions.jsx";
import SearchPanel from "./components/SearchPanel.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import PdfPreview from "./components/PdfPreview.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
  const { processedFiles, preview, sidebarOpen, setSidebarOpen } = useApp();
  const [pendingQuestion, setPendingQuestion] = useState(null);

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="main-area">
        <div className="topbar">
          <button className="hamburger" onClick={() => setSidebarOpen(true)}>☰</button>
          <span className="title">🤖 AI PDF Chatbot</span>
        </div>

        {processedFiles.length === 0 ? (
          <Hero />
        ) : (
          <>
            <StatCards />
            <QuickActions onPick={setPendingQuestion} disabled={!!pendingQuestion} />
            <SearchPanel />
            <div className="section-block" style={{ paddingBottom: 0 }}>
              <p className="indexed-caption" style={{ padding: 0 }}>
                Currently indexed: {processedFiles.join(", ")}
              </p>
            </div>
          </>
        )}

        <div className={`chat-layout ${preview ? "with-preview" : ""}`}>
          <ChatWindow
            pendingQuestion={pendingQuestion}
            onConsumePending={() => setPendingQuestion(null)}
          />
          {preview && <PdfPreview />}
        </div>

        <Footer />
      </div>
    </div>
  );
}
