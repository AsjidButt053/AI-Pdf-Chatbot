import React from "react";
import { useApp } from "../context/AppContext.jsx";

export default function StatCards() {
  const { processedFiles, stats, settings } = useApp();

  const docLabel =
    processedFiles.length === 1 ? processedFiles[0] : `${processedFiles.length} documents`;

  const items = [
    { label: "📄 PDF", value: docLabel },
    { label: "📃 Pages", value: stats.totalPages },
    { label: "🧩 Chunks", value: stats.totalChunks },
    { label: "🧠 LLM", value: settings.modelName || "-" },
  ];

  return (
    <div className="stat-cards-row">
      {items.map((item, i) => (
        <div className="stat-card" key={item.label} style={{ animationDelay: `${i * 0.05}s` }}>
          <div className="stat-label">{item.label}</div>
          <div className="stat-value" title={String(item.value)}>{item.value}</div>
        </div>
      ))}
    </div>
  );
}
