import React, { createContext, useContext, useEffect, useState } from "react";
import { createSession } from "../api.js";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [sessionId, setSessionId] = useState(null);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark"
  );

  const [settings, setSettings] = useState({
    llmProvider: "gemini",
    apiKey: "",
    modelName: "gemini-3.1-flash-lite",
    embeddingProvider: "huggingface",
    enableOcr: false,
    chunkSize: 1000,
    chunkOverlap: 150,
    topK: 4,
  });

  const [processedFiles, setProcessedFiles] = useState([]);
  const [stats, setStats] = useState({
    totalPages: 0,
    totalChunks: 0,
  });

  const [messages, setMessages] = useState([]);
  const [preview, setPreview] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Always create a fresh session when the app starts
  useEffect(() => {
    // Remove any old session ID
    localStorage.removeItem("session_id");

    createSession()
      .then((res) => {
        console.log("New Session ID:", res.session_id);

        setSessionId(res.session_id);
        localStorage.setItem("session_id", res.session_id);
      })
      .catch((err) => {
        console.error("Failed to create session:", err);
      });
  }, []);

  const value = {
    sessionId,

    theme,
    toggleTheme: () =>
      setTheme((prev) => (prev === "dark" ? "light" : "dark")),

    settings,
    setSettings,

    processedFiles,
    setProcessedFiles,

    stats,
    setStats,

    messages,
    setMessages,

    preview,
    setPreview,

    sidebarOpen,
    setSidebarOpen,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);

  if (!ctx) {
    throw new Error("useApp must be used within an AppProvider");
  }

  return ctx;
}