import React from "react";
import { FileStack, Layers, Blocks, Cpu } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";

export default function StatCards() {
  const { processedFiles, stats, settings } = useApp();

  const docLabel =
    processedFiles.length === 1 ? processedFiles[0] : `${processedFiles.length} documents`;

  const items = [
    { label: "Documents", value: docLabel, icon: FileStack },
    { label: "Pages", value: stats.totalPages, icon: Layers },
    { label: "Chunks", value: stats.totalChunks, icon: Blocks },
    { label: "LLM", value: settings.modelName || "-", icon: Cpu },
  ];

  return (
    <div className="stat-cards-row">
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <div className="stat-card" key={item.label} style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="stat-icon-wrap"><Icon size={17} /></div>
            <div>
              <div className="stat-label">{item.label}</div>
              <div className="stat-value" title={String(item.value)}>{item.value}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
