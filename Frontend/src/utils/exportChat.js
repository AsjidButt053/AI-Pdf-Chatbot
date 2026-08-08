export function exportChatText(messages) {
  const lines = [];
  for (const m of messages) {
    const speaker = m.role === "user" ? "You" : "Assistant";
    lines.push(`${speaker}: ${m.content}`);
    if (m.sources && m.sources.length > 0) {
      const srcStr = m.sources.map((s) => `${s.source} (p.${s.page})`).join(", ");
      lines.push(`Sources: ${srcStr}`);
    }
    lines.push("");
  }

  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  a.href = url;
  a.download = `chat_${timestamp}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
