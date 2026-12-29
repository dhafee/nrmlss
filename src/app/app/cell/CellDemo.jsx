"use client";

import { useEffect, useState } from "react";
import { FiAlertCircle, FiArrowUp, FiDroplet, FiSlash } from "react-icons/fi";
import { NrmlActions, NrmlSolving, NrmlWelcome } from "@/components/AppShell/NrmlWelcome";
import { ResearchReveal } from "@/components/AppShell/ResearchResults";
import { CELL_CELLS, CELL_EXAMPLES, examplesForCell } from "@/lib/cell-examples.mjs";
import { runCellDemo } from "./action";
import "@/components/AppShell/AskNrml.css";

const storageKey = "nrml-cell-demo-v5";
const cells = Object.keys(CELL_CELLS);
const starters = [
  { id: "trametinib", title: "Trametinib", body: "Treat the A549 lung cell with a MEK inhibitor.", icon: FiDroplet },
  { id: "panobinostat", title: "Panobinostat", body: "Treat the A549 lung cell with an HDAC inhibitor.", icon: FiDroplet },
  { id: "myc", title: "MYC knockdown", body: "Turn MYC down in the K562 leukemia cell.", icon: FiSlash },
];

function validResult(saved) {
  return saved && Object.hasOwn(CELL_EXAMPLES, saved.example)
    && [saved.higher, saved.lower, saved.completedAt].every(n => Number.isSafeInteger(n) && n >= 0)
    && saved.completedAt <= Date.now()
    && (saved.source === undefined || saved.source === "local" || saved.source === "huggingface")
    && Array.isArray(saved.higherGenes) && Array.isArray(saved.lowerGenes);
}

function formatChange(value) {
  if (!Number.isFinite(value)) return "";
  return (value > 0 ? "+" : "") + value.toFixed(2);
}

function GeneList({ label, genes, changes }) {
  if (!genes.length) return null;
  return (
    <div>
      <small>{label} · first {genes.length}</small>
      <ul>{genes.map((gene, i) => (
        <li key={label + gene}>
          {gene}
          {Number.isFinite(changes?.[i]) && <small>{formatChange(changes[i])}</small>}
        </li>
      ))}</ul>
    </div>
  );
}

function ResultCard({ result, restored }) {
  const spec = CELL_EXAMPLES[result.example];
  const total = result.higher + result.lower;
  const listed = result.higherGenes.length + result.lowerGenes.length;
  return (
    <article className="ask-thread-item">
      <div className="ask-bubble ask-bubble-user"><p>{spec.question}</p></div>
      <ResearchReveal key={result.completedAt + result.example} description={`CellGemma predicted ${total} residual gene changes for ${spec.name} in ${spec.cell}.`}>
        <div className="research-result">
          <div className="result-card cell-result">
            <small>{restored ? "Last successful run" : "Completed"} · {spec.name} · {spec.cell} · {result.source === "local" ? "Local MLX" : "Hugging Face"} · {new Date(result.completedAt).toLocaleString()}</small>
            <div className="cell-counts">
              <div><strong>{result.higher}</strong><small>Predicted higher</small></div>
              <div><strong>{result.lower}</strong><small>Predicted lower</small></div>
            </div>
            {total > 0 && <div className="cell-split" aria-hidden="true"><div style={{width: result.higher / total * 100 + "%"}} /></div>}
            {(result.higherGenes.length > 0 || result.lowerGenes.length > 0) && <div className="cell-gene-lists">
              <GeneList label="Higher" genes={result.higherGenes} changes={result.higherChanges} />
              <GeneList label="Lower" genes={result.lowerGenes} changes={result.lowerChanges} />
            </div>}
            <small>
              Residual vs a typical response on this assay, not treatment benefit.
              {listed > 0 && listed < total ? ` Showing ${listed} of ${total} named genes.` : ""}
              {result.truncated ? " This was a short preview, so the list is incomplete." : ""}
            </small>
          </div>
        </div>
      </ResearchReveal>
    </article>
  );
}

export default function CellDemo({ preview }) {
  const [busy, setBusy] = useState(false);
  const [turns, setTurns] = useState([]);
  const [error, setError] = useState("");
  const [retryAt, setRetryAt] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const [restored, setRestored] = useState(false);
  const [cell, setCell] = useState("A549");
  const [example, setExample] = useState("trametinib");

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      const list = Array.isArray(saved?.turns) ? saved.turns : validResult(saved) ? [saved] : [];
      const next = list.filter(validResult).slice(-3);
      if (next.length) {
        setTurns(next);
        setExample(next.at(-1).example);
        setCell(CELL_EXAMPLES[next.at(-1).example].cell);
        setRestored(true);
      }
    } catch { /* Storage is optional. */ }
  }, []);

  useEffect(() => {
    if (!retryAt) return;
    function tick() {
      const remaining = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setCooldown(remaining);
      if (!remaining) setRetryAt(0);
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [retryAt]);

  const spec = CELL_EXAMPLES[example];
  const options = examplesForCell(cell);
  const empty = !turns.length && !busy;

  function chooseCell(next) {
    if (busy || next === cell) return;
    setCell(next);
    setExample(examplesForCell(next)[0]);
    setError("");
  }

  function chooseExample(id) {
    if (busy || !Object.hasOwn(CELL_EXAMPLES, id)) return;
    setCell(CELL_EXAMPLES[id].cell);
    setExample(id);
    setError("");
  }

  async function run(id = example) {
    if (busy) return;
    const nextId = Object.hasOwn(CELL_EXAMPLES, id) ? id : example;
    chooseExample(nextId);
    setBusy(true);
    setError("");
    try {
      const next = await runCellDemo(preview, nextId);
      if (next.error) {
        setError(next.retryAt ? "" : next.error);
        if (next.retryAt) setRetryAt(next.retryAt);
        return;
      }
      setRestored(false);
      setTurns(current => {
        const turns = [...current, next].slice(-3);
        try { sessionStorage.setItem(storageKey, JSON.stringify({ turns })); }
        catch { /* Keep the completed result in memory. */ }
        return turns;
      });
    } catch {
      setError("The connection was interrupted. Try again when you’re online.");
    } finally {
      setBusy(false);
    }
  }

  function clearRun() {
    if (busy) return;
    setTurns([]);
    setRestored(false);
    setError("");
    try { sessionStorage.removeItem(storageKey); }
    catch { /* Clearing the run is still local. */ }
  }

  return (
    <section className={`ask-stage cell-stage${empty ? " is-empty" : ""}`} aria-label="CellGemma demonstration">
      {turns.length > 0 && (
        <button type="button" className="ask-clear" onClick={clearRun} disabled={busy}>Clear runs</button>
      )}

      {empty ? (
        <NrmlWelcome userName={preview ? "Demo" : undefined} title="Predict a cell’s gene changes">
          CellGemma is not a chat. Pick an untreated cell and one public change, then send. It lists genes predicted to go up or down, with a residual change for each named gene. Nothing from your dashboard is used.
        </NrmlWelcome>
      ) : (
        <div className="ask-messages">
          {turns.map((turn, index) => (
            <ResultCard key={turn.completedAt + turn.example} result={turn} restored={restored && index === turns.length - 1} />
          ))}
          {busy && !turns.length && (
            <div className="ask-thread-item">
              <div className="ask-bubble ask-bubble-user"><p>{spec.question}</p></div>
              <div className="ask-bubble ask-bubble-assistant">
                <strong>CellGemma</strong>
                <NrmlSolving label="Predicting residual gene changes…" />
              </div>
            </div>
          )}
        </div>
      )}

      <form className="ask-composer" onSubmit={event => { event.preventDefault(); run(); }}>
        <div className="ask-composer-card">
          <div className="cell-picks">
            <div className="cell-switcher" role="group" aria-label="Control cell">
              {cells.map(id => (
                <button key={id} type="button" aria-pressed={cell === id} disabled={busy} onClick={() => chooseCell(id)}>
                  {CELL_CELLS[id].name}
                </button>
              ))}
            </div>
            <div className="cell-switcher" role="group" aria-label="Change">
              {options.map(id => (
                <button key={id} type="button" aria-pressed={example === id} disabled={busy} onClick={() => chooseExample(id)}>
                  {CELL_EXAMPLES[id].label}
                </button>
              ))}
            </div>
          </div>
          <div className="ask-composer-box">
            {busy ? (
              <NrmlSolving label="Predicting residual gene changes…" />
            ) : (
              <>
                <p className="cell-prompt">{spec.question}</p>
                <div className="ask-composer-tools">
                  <small>{CELL_CELLS[cell].tissue} · {spec.dose ? spec.dose + " · " : ""}CellGemma E4B · research only</small>
                  <button className="ask-send" type="submit" aria-label="Predict gene changes">
                    <FiArrowUp aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
        {cooldown > 0 && spec.hosted && <p role="status" className="cell-note">Hugging Face usage limit. Local runs only for the next {cooldown}s.</p>}
        {error && <p role="alert"><FiAlertCircle aria-hidden="true" /> {error}</p>}
      </form>

      {empty && (
        <NrmlActions disabled={busy} items={starters.map(item => ({
          ...item,
          onClick: () => run(item.id),
        }))} />
      )}
    </section>
  );
}
