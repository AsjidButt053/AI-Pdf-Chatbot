import React, { useState } from "react";
import { Search, ChevronRight, FileSearch, Loader2, Eye } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { searchPdfs } from "../api.js";

export default function SearchPanel() {
  const { sessionId, setPreview } = useApp();
  const toast = useToast();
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
      toast.error(err.message || "Search failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-block">
      <details className="settings-group">
        <summary>
          <span className="summary-label"><Search size={15} /> Search inside your PDFs</span>
          <ChevronRight size={15} className="chevron" />
        </summary>
        <form onSubmit={runSearch} className="search-input-row">
          <input
            type="text"
            placeholder="Search for a word or phrase"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button className="btn" type="submit" disabled={loading}>
            {loading ? <Loader2 size={15} className="spin" /> : <Search size={15} />}
          </button>
        </form>

        {results !== null && (
          <div style={{ marginTop: "0.6rem" }}>
            {results.length === 0 && (
              <p className="search-empty"><FileSearch size={15} /> No matches found.</p>
            )}
            {results.map((r, i) => (
              <div className="search-result-row" key={i}>
                <span><b>{r.source}</b> — p.{r.page}: {r.snippet}</span>
                <button className="btn btn-pill" onClick={() => setPreview({ source: r.source, page: r.page })}>
                  <Eye size={14} /> View
                </button>
              </div>
            ))}
          </div>
        )}
      </details>
    </div>
  );
}
