"use client";

import { ThinkingOrb } from "thinking-orbs";
import "./AskNrml.css";

export function NrmlWelcome({ userName, title, children }) {
  const firstName = userName?.trim().split(/\s+/)[0] || "there";
  return (
    <div className="ask-hero">
      <div className="ask-orb" aria-hidden="true">
        <ThinkingOrb state="solving" size={64} theme="light" style={{ width: "100%", height: "100%" }} />
      </div>
      <p className="ask-hello">Hi, {firstName}</p>
      <h2>{title}</h2>
      <p className="ask-lead">{children}</p>
    </div>
  );
}

export function NrmlSolving({ label = "Thinking…" }) {
  return (
    <div className="ask-solving" role="status">
      <span className="ask-orb" aria-hidden="true">
        <ThinkingOrb state="solving" size={64} theme="light" style={{ width: "100%", height: "100%" }} />
      </span>
      <span>{label}</span>
    </div>
  );
}

export function NrmlActions({ items, disabled }) {
  return (
    <div className="ask-suggestions">
      {items.map(({ title, body, icon: Icon, onClick }) => (
        <button key={title} type="button" disabled={disabled} onClick={onClick}>
          <span><Icon aria-hidden="true" /> {title}</span>
          <small>{body}</small>
        </button>
      ))}
    </div>
  );
}
