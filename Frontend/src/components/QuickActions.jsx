import React from "react";

const ACTIONS = [
  { label: "📝 Summarize", prompt: "Summarize the uploaded document(s) in a few clear paragraphs." },
  { label: "🔑 Key Topics", prompt: "List and briefly explain the key topics covered in the uploaded document(s)." },
  { label: "🧮 Important Formulas", prompt: "List the important formulas, equations, or definitions found in the uploaded document(s), with a one-line explanation of each." },
  { label: "❓ Generate MCQs", prompt: "Generate 5 multiple-choice questions (with 4 options each and the correct answer marked) based on the uploaded document(s)." },
  { label: "📖 Explain Chapter", prompt: "Give a beginner-friendly explanation of the main chapter or section in the uploaded document(s), as if teaching someone new to the topic." },
  { label: "🌐 Translate", prompt: "Translate a concise summary of the uploaded document(s) into Urdu." },
];

export default function QuickActions({ onPick, disabled }) {
  return (
    <div className="section-block">
      <p className="section-title" style={{ marginBottom: "0.3rem" }}>✨ Suggested Questions</p>
      <div className="quick-actions-row">
        {ACTIONS.map((action) => (
          <button
            key={action.label}
            className="quick-action-btn"
            disabled={disabled}
            onClick={() => onPick(action.prompt)}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
