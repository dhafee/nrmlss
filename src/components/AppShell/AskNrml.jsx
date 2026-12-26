"use client";

import { useEffect, useRef, useState } from "react";
import { FiArrowUp, FiMoon, FiSun, FiActivity, FiFileText, FiBookOpen } from "react-icons/fi";
import { NrmlActions, NrmlSolving, NrmlWelcome } from "./NrmlWelcome";
import { askNrml, askSample, clearAskHistory, selectLabTests } from "@/app/app/actions";
import { metrics } from "@/lib/health-signals.mjs";
import { answerLabQuestion } from "@/lib/ask-labs.mjs";
import { markers } from "@/lib/vision.mjs";

const suggestions = [
  {
    prompt: "Summarize my week",
    title: "Summarize my week",
    body: "A reading of sleep, energy, and movement.",
    icon: FiSun,
  },
  {
    prompt: "How did my sleep change?",
    title: "Sleep this week",
    body: "See how your recorded nights changed.",
    icon: FiMoon,
  },
  {
    prompt: "Which day had the most steps?",
    title: "Most active day",
    body: "Find the highest recorded step count.",
    icon: FiActivity,
  },
];

function reportSuggestions({ current }) {
  const name = markers[current.rows[0].id].name;
  return [
    { prompt: "Summarize my report", title: "My report", body: "See the recorded measurements.", icon: FiFileText },
    { prompt: "What changed?", title: "Compare results", body: "Check earlier collection dates.", icon: FiActivity },
    { prompt: `What is ${name}?`, title: `Explain ${name}`, body: "What this test measures.", icon: FiBookOpen },
  ];
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function TypedAnswer({ text, active, onDone }) {
  const [shown, setShown] = useState(active && !prefersReducedMotion() ? "" : text);
  const done = useRef(false);

  useEffect(() => {
    if (!active || prefersReducedMotion()) {
      setShown(text);
      if (!done.current) {
        done.current = true;
        onDone?.();
      }
      return;
    }
    done.current = false;
    setShown("");
    let index = 0;
    const step = text.length > 220 ? 3 : 1;
    const timer = window.setInterval(() => {
      index = Math.min(text.length, index + step);
      setShown(text.slice(0, index));
      if (index >= text.length) {
        window.clearInterval(timer);
        if (!done.current) {
          done.current = true;
          onDone?.();
        }
      }
    }, 22);
    return () => window.clearInterval(timer);
  }, [active, text, onDone]);

  function finish() {
    if (!active || shown.length >= text.length) return;
    setShown(text);
    if (!done.current) {
      done.current = true;
      onDone?.();
    }
  }

  const typing = active && shown.length < text.length;
  return (
    <p onClick={finish}>
      {shown}
      {typing && <span className="ask-caret" aria-hidden="true" />}
    </p>
  );
}

function SourceList({ sources, lab }) {
  if (!sources?.length) return null;
  return (
    <details className="ask-sources">
      <summary>Evidence · {sources.length} {sources.length === 1 ? "reading" : "readings"}</summary>
      {sources.map((row, index) => (
        <div className="health-between" key={index}>
          <span>{row.date} · {lab ? markers[row.id].name : `${metrics[row.metric].label} · ${row.source}`}</span>
          <strong>{row.value} {row.unit}</strong>
        </div>
      ))}
    </details>
  );
}

export default function AskNrml({ topic, preview, readings = [], turns, setAskTurns, approved, setApproved, userName, lab }) {
  const [question, setQuestion] = useState(topic ? "How did my " + topic + " change?" : "");
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const readingKey = JSON.stringify(readings);
  const waiting = busy || typing;
  const empty = !turns.length && !busy;

  useEffect(() => {
    setApproved(false);
  }, [readingKey]);

  useEffect(() => {
    if (!empty) endRef.current?.scrollIntoView({ block: "end" });
  }, [turns, busy, typing, empty]);

  useEffect(() => {
    if (!typing) return;
    const timer = window.setInterval(() => endRef.current?.scrollIntoView({ block: "end" }), 80);
    return () => window.clearInterval(timer);
  }, [typing]);

  const finishTyping = useRef(() => {
    setTyping(false);
    inputRef.current?.focus();
  }).current;

  async function send(text) {
    const next = text.trim();
    if (!next || waiting || !approved) return;
    setError("");
    setBusy(true);
    setQuestion("");
    try {
      const previous = turns.at(-1);
      const result = lab
        ? await answerLabQuestion(lab, next, previous, keys =>
          selectLabTests({ question: next, keys, consent: true, preview }))
        : preview
          ? await askSample(next, true, previous)
          : await askNrml({ model: "one", question: next, approvedReadings: readings, consent: true });
      if (result?.error) {
        setError(result.error);
        setQuestion(next);
        return;
      }
      if (result?.summary) {
        setTyping(!prefersReducedMotion());
        setAskTurns(current => [...current, result].slice(-20));
      }
    } catch {
      setError("Request failed. Please try again.");
      setQuestion(next);
    } finally {
      setBusy(false);
    }
  }

  async function clearHistory() {
    if (waiting) return;
    if (!preview && !lab) {
      const result = await clearAskHistory();
      if (result?.error) {
        setError(result.error);
        return;
      }
    }
    setAskTurns([]);
    setTyping(false);
    setError("");
  }

  function onSubmit(event) {
    event.preventDefault();
    send(question);
  }

  function onKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(question);
    }
  }

  return (
    <section className={`ask-stage${empty ? " is-empty" : ""}`} aria-label="Ask NRML conversation">
      {turns.length > 0 && (
        <button type="button" className="ask-clear" onClick={clearHistory} disabled={waiting}>
          Clear conversation
        </button>
      )}

      {empty ? (
        <NrmlWelcome userName={userName} title={lab ? (lab.topic ? "Ask about " + lab.topic : "What would you like to know about your report?") : "How can I help today?"}>
          {lab
            ? `${lab.current.date} · ${lab.current.rows.length} ${lab.current.rows.length === 1 ? "measurement" : "measurements"}. Ask about a test or compare earlier results. This chat clears when you leave.`
            : "I’m here to help — from weekly summaries to questions about your recorded readings."}
        </NrmlWelcome>
      ) : (
        <div className="ask-messages">
          {turns.map((turn, index) => (
            <article key={index} className="ask-thread-item">
              <div className="ask-bubble ask-bubble-user">
                <p>{turn.question}</p>
              </div>
              <div className={`ask-bubble ask-bubble-assistant${turn.safety ? " is-safety" : ""}`}>
                <strong>{turn.safety ? "NRML · Safety" : "NRML One"}</strong>
                {index === turns.length - 1 && typing ? (
                  <TypedAnswer text={turn.summary} active onDone={finishTyping} />
                ) : (
                  <p>{turn.summary}</p>
                )}
                {!(index === turns.length - 1 && typing) && turn.fallback && (
                  <small>{lab ? "Local MedGemma was unavailable." : "The model was unavailable, so this answer uses the calculated readings only."}</small>
                )}
                {!(index === turns.length - 1 && typing) && <SourceList sources={turn.sources} lab={lab} />}
              </div>
            </article>
          ))}
          {busy && (
            <div className="ask-bubble ask-bubble-assistant">
              <strong>NRML One</strong>
              <NrmlSolving label={lab ? "Solving…" : "Thinking…"} />
            </div>
          )}
          <div ref={endRef} />
        </div>
      )}

      <form className="ask-composer" onSubmit={onSubmit}>
        <div className="ask-composer-card">
          <label className="ask-consent">
            <input
              type="checkbox"
              checked={approved}
              disabled={waiting}
              onChange={event => setApproved(event.target.checked)}
            />
            {lab ? "Use this report and prior results. Local MedGemma may receive my question and test names to identify relevant tests."
              : approved
              ? "Using this week’s recorded readings for this conversation."
              : `Approve the ${readings.length} readings from this week to start.`}
          </label>
          <div className="ask-composer-box">
            {busy ? (
              <NrmlSolving label={lab ? "Solving…" : "Thinking…"} />
            ) : (
              <>
                <textarea
                  ref={inputRef}
                  value={question}
                  onChange={event => setQuestion(event.target.value)}
                  onKeyDown={onKeyDown}
                  maxLength={500}
                  rows={2}
                  disabled={!approved || typing}
                  placeholder={lab ? (approved ? "Ask about a test or change…" : "Approve this report to start")
                    : approved ? "Ask about sleep, energy, steps, or a follow-up…" : "Approve this week’s readings to start"}
                />
                <div className="ask-composer-tools">
                  <small>NRML describes recorded measurements. It does not diagnose or treat.</small>
                  <button className="ask-send" disabled={!approved || typing || !question.trim()} aria-label="Send">
                    <FiArrowUp aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>

      {empty && (
        <NrmlActions disabled={!approved || waiting} items={(lab ? reportSuggestions(lab) : suggestions)
          .map(item => ({ ...item, onClick: () => send(item.prompt) }))} />
      )}
    </section>
  );
}
