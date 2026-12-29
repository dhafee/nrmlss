"use client";

import { useEffect, useRef, useState } from "react";
import { FiArrowUp, FiGlobe, FiMap, FiSearch } from "react-icons/fi";
import { askAtlas } from "@/app/app/actions";
import { NrmlActions, NrmlSolving, NrmlWelcome } from "./NrmlWelcome";
import { ResearchReveal, AtlasResult } from "./ResearchResults";
import "./AskNrml.css";
import "./NrmlAtlas.css";

const suggestions = [
  { prompt: "Compare Lagos and Accra", title: "Lagos and Accra", body: "Compare temperature and humidity.", icon: FiGlobe },
  { prompt: "Air quality in Abuja and Kumasi", title: "Air quality", body: "Check fine particle estimates for two cities.", icon: FiSearch },
  { prompt: "Heat in Tamale and Kano", title: "Seven-day heat", body: "Explore recent daily highs.", icon: FiMap },
];

export default function NrmlAtlas({ preview, userName }) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const nextId = useRef(0);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const empty = !turns.length && !busy;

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
      const result = await askAtlas({ question: next, preview });
      if (result?.error) {
        setError(result.error);
        setQuestion(next);
        return;
      }
      const turn = { question: next, ...result, key: nextId.current++ };
      setTurns(current => [...current, turn].slice(-12));
    } catch {
      setError("Atlas could not finish that lookup. Try again.");
      setQuestion(next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`ask-stage atlas-stage${empty ? " is-empty" : ""}`} aria-label="NRML Atlas conversation">
      {turns.length > 0 && (
        <button type="button" className="ask-clear" onClick={() => { setTurns([]); setError(""); }} disabled={busy}>
          Clear conversation
        </button>
      )}

      {empty ? (
        <NrmlWelcome userName={userName} title="Which cities should we compare?">
          Explore city-level temperature, humidity and PM2.5 estimates in Lagos, Abuja, Ibadan, Enugu, Port Harcourt, Kano, Accra, Kumasi, Tamale and Cape Coast.
        </NrmlWelcome>
      ) : (
        <div className="ask-messages">
          {turns.map((turn, index) => {
            return (
              <article key={turn.key} ref={!busy && index === turns.length - 1 ? endRef : null} className="ask-thread-item" style={{ scrollMarginTop: "6rem" }}>
                <div className="ask-bubble ask-bubble-user"><p>{turn.question}</p></div>
                {turn.safety || !turn.places?.length ? (
                  <div className={`ask-bubble ask-bubble-assistant${turn.safety ? " is-safety" : ""}`}>
                    <strong>{turn.safety ? "NRML · Safety" : "NRML Atlas"}</strong>
                    <p>{turn.summary}</p>
                  </div>
                ) : (
                  <ResearchReveal turn={turn}>
                    <AtlasResult turn={turn} />
                  </ResearchReveal>
                )}
              </article>
            );
          })}
          {busy && (
            <div className="ask-thread-item" ref={endRef} style={{ scrollMarginTop: "6rem" }}>
              <NrmlSolving label="Thinking… Checking weather and air quality…" />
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
              maxLength={500}
              rows={2}
              placeholder="Enter one or two cities, e.g. Lagos and Accra…"
            />
            <div className="ask-composer-tools">
              <small>Only city coordinates go to Open-Meteo. Estimates may differ from local conditions.</small>
              <button className="ask-send" disabled={busy || !question.trim()} aria-label="Send">
                <FiArrowUp aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>

      {empty && (
        <NrmlActions disabled={busy} items={suggestions.map(item => ({ ...item, onClick: () => send(item.prompt) }))} />
      )}
    </section>
  );
}
