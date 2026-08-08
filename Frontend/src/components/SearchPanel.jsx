import React, { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { searchPdfs } from "../api.js";

export default function SearchPanel() {
  const { sessionId, setPreview } = useApp();
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSearch = async (e) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    setLoading(true);
    try {
      const res = await searchPdfs(sessionId, keyword.trim());
      setResults(res.results);
    } catch (err) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-block">
      <details className="settings-group">
        <summary>🔍 Search inside your PDFs</summary>
        <form onSubmit={runSearch} style={{ display: "flex", gap: "0.5rem", marginTop: "0.6rem" }}>
          <input
            type="text"
            placeholder="Search for a word or phrase"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{
              flex: 1, padding: "0.6rem 0.75rem", borderRadius: 10,
              border: "1px solid var(--border)", background: "var(--panel-solid)", color: "var(--text)",
            }}
          />
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "…" : "Search"}
          </button>
        </form>

        {results !== null && (
          <div style={{ marginTop: "0.6rem" }}>
            {results.length === 0 && <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No matches found.</p>}
            {results.map((r, i) => (
              <div className="search-result-row" key={i}>
                <span>📄 <b>{r.source}</b> — p.{r.page}: {r.snippet}</span>
                <button className="btn btn-pill" onClick={() => setPreview({ source: r.source, page: r.page })}>
                  View
                </button>
              </div>
            ))}
          </div>
        )}
      </details>
    </div>
  );
}
