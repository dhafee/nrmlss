"use client";

import { useEffect, useRef, useState } from "react";
import { FiArrowUp, FiBookOpen, FiLayers, FiSearch } from "react-icons/fi";
import { askScholar } from "@/app/app/actions";
import { NrmlActions, NrmlSolving, NrmlWelcome } from "./NrmlWelcome";
import { ResearchReveal, ScholarResult } from "./ResearchResults";
import "./AskNrml.css";
import "./NrmlScholar.css";

const suggestions = [
  { prompt: "Sleep duration and recovery", title: "Sleep and recovery", body: "Explore how researchers measure recovery.", icon: FiBookOpen },
  { prompt: "Hypertension Nigeria", title: "Studies in Nigeria", body: "Find publications on hypertension.", icon: FiSearch },
  { prompt: "Diabetes Ghana", title: "Studies in Ghana", body: "Compare evidence on diabetes.", icon: FiLayers },
];

export default function NrmlScholar({ preview, userName, initialQuestion = "" }) {
  const [question, setQuestion] = useState(initialQuestion);
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState([]);
  const nextId = useRef(0);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const empty = !turns.length && !busy;
  const papers = turns.flatMap(turn => turn.papers || []);
  const comparison = picked.map(id => papers.find(paper => paper.id === id)).filter(Boolean);

  useEffect(() => {
    if (busy || turns.length) {
      if (!busy) inputRef.current?.focus({ preventScroll: true });
      endRef.current?.scrollIntoView({ block: "start" });
    }
  }, [turns, busy]);

  async function send(text) {
    const next = text.trim();
    if (!next || busy) return;
    setError("");
    setBusy(true);
    setQuestion("");
    try {
      const result = await askScholar({ question: next, preview });
      if (result?.error) {
        setError(result.error);
        setQuestion(next);
        return;
      }
      const turn = { question: next, ...result, key: nextId.current++ };
      setTurns(current => [...current, turn].slice(-12));
      const previous = turns.slice(-11).flatMap(item => item.papers || []);
      const retained = picked.filter(id => previous.some(paper => paper.id === id));
      const defaults = (result.papers || []).slice(0, 2).map(paper => paper.id);
      setPicked(retained.length === 1 || !defaults.length ? retained : defaults);
    } catch {
      setError("Scholar could not finish that search. Try again.");
      setQuestion(next);
    } finally {
      setBusy(false);
    }
  }

  function togglePaper(id) {
    setPicked(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id].slice(-2));
  }

  return (
    <section className={`ask-stage scholar-stage${empty ? " is-empty" : ""}`} aria-label="NRML Scholar conversation">
      {turns.length > 0 && (
        <button type="button" className="ask-clear" onClick={() => { setTurns([]); setPicked([]); setError(""); }} disabled={busy}>
          Clear conversation
        </button>
      )}

      {empty && !initialQuestion ? (
        <NrmlWelcome userName={userName} title="What research should we explore?">
          Search PubMed records through Europe PMC. Choose two papers to compare abstract excerpts and open the original studies.
        </NrmlWelcome>
      ) : (
        <div className="ask-messages" hidden={empty}>
          {turns.map((turn, index) => {
            return (
              <article key={turn.key} ref={!busy && index === turns.length - 1 ? endRef : null} className="ask-thread-item" style={{ scrollMarginTop: "6rem" }}>
                <div className="ask-bubble ask-bubble-user"><p>{turn.question}</p></div>
                {turn.safety || !turn.papers?.length ? (
                  <div className={`ask-bubble ask-bubble-assistant${turn.safety ? " is-safety" : ""}`}>
                    <strong>{turn.safety ? "NRML · Safety" : "NRML Scholar"}</strong>
                    <p>{turn.summary}</p>
                  </div>
                ) : (
                  <ResearchReveal turn={turn}>
                    <ScholarResult turn={turn} picked={picked} togglePaper={togglePaper} comparison={comparison} />
                  </ResearchReveal>
                )}
              </article>
            );
          })}
          {busy && (
            <div className="ask-thread-item" ref={endRef} style={{ scrollMarginTop: "6rem" }}>
              <NrmlSolving label="Thinking… Searching PubMed for matching studies…" />
            </div>
          )}
        </div>
      )}

      <form className="ask-composer" onSubmit={event => { event.preventDefault(); send(question); }}>
        <div className="ask-composer-card">
          <div className="ask-composer-box">
            <textarea
              disabled={busy}
              ref={inputRef}
              value={question}
              onChange={event => setQuestion(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send(question);
                }
              }}
              maxLength={160}
              rows={2}
              placeholder="Search research topics, e.g. heat and sleep…"
            />
            <div className="ask-composer-tools">
              <small>Search terms go to Europe PMC. Omit personal details.</small>
              <button className="ask-send" disabled={busy || !question.trim()} aria-label="Send">
                <FiArrowUp aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>

      {empty && !initialQuestion && (
        <NrmlActions disabled={busy} items={suggestions.map(item => ({ ...item, onClick: () => send(item.prompt) }))} />
      )}
    </section>
  );
}
