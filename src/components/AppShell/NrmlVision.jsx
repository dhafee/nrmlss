"use client";

import { useEffect, useRef, useState } from "react";
import { FiActivity, FiArrowUp, FiBookOpen, FiCamera, FiChevronDown, FiClock, FiFileText, FiCircle, FiImage, FiLock, FiMaximize2, FiPlus, FiUploadCloud, FiX } from "react-icons/fi";
import { checkLabPage, compareMedicalImages, locateAnatomy, readMedicalImage, removeVisionReport, saveVisionReport, selectLabTests } from "@/app/app/actions";
import { answerLabQuestion } from "@/lib/ask-labs.mjs";
import { safetyResponse } from "@/lib/ask-nrml.mjs";
import { combineReadings, compareResult, glossary, mapAnatomyBox, markers, reviewedReport, sampleReport, validDate } from "@/lib/vision.mjs";
import { labPageImage, readReport, squarePadImage } from "@/lib/vision-reader.mjs";
import { CHECK_PROMPT, isMedGemmaCheck, LabCheckPreview, LabCheckResult } from "./LabCheck";
import { NrmlActions, NrmlSolving, NrmlWelcome } from "./NrmlWelcome";
import VisualStudio from "@/app/app/visual/VisualStudio";
import CellExplorer from "@/app/app/cell/CellExplorer";
import "./NrmlVision.css";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const displayDate = date => dateFormat.format(new Date(date));
const measurement = ({ value, unit }) => `${value}${unit === "%" ? "" : " "}${unit}`;
const markerOptions = Object.entries(markers).sort(([, a], [, b]) => a.name.localeCompare(b.name));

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

function askableReport(date, rows) {
  const checked = reviewedReport({ date: validDate(date) ? date : "2000-01-01", rows });
  if (!checked) return null;
  return { date: validDate(date) ? date : "this report", rows: checked.rows };
}

function Glossary({ terms = [], standalone = false }) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = glossary.filter(term => term.aliases.some(alias => alias.toLowerCase().includes(query)))
    .sort((a, b) => Number(terms.includes(b.id)) - Number(terms.includes(a.id)) || a.name.localeCompare(b.name));
  const contents = (
    <>
      <input type="search" autoFocus={standalone} aria-label="Find a medical term" placeholder="Search terms, e.g. HbA1c or fasting"
        value={search} onChange={event => setSearch(event.target.value)} />
      <dl>
        {matches.map(term => (
          <div key={term.id}>
            <dt>{term.name}{terms.includes(term.id) && <small>In report</small>}</dt>
            <dd>{term.meaning}</dd>
          </div>
        ))}
      </dl>
      {!matches.length && <p>No matching term. Try the full name or ask your clinician.</p>}
    </>
  );
  if (standalone) return <div className="vision-glossary">{contents}</div>;
  return (
    <details className="vision-glossary">
      <summary><FiBookOpen aria-hidden="true" /> Medical terms {terms.length > 0 && `· ${terms.length} in this report`}<FiChevronDown aria-hidden="true" /></summary>
      {contents}
    </details>
  );
}

function Review({ draft, preview, localVision, reports, saving, onCancel, onSave }) {
  const canLocalRead = localVision && (draft.sample || Boolean(draft.file));
  const [date, setDate] = useState(draft.date);
  const [rows, setRows] = useState(canLocalRead ? [] : draft.rows);
  const [confirmed, setConfirmed] = useState(false);
  const [question, setQuestion] = useState("");
  const [approved, setApproved] = useState(false);
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [askError, setAskError] = useState("");
  const [pendingCheck, setPendingCheck] = useState(null);
  const [phase, setPhase] = useState(canLocalRead ? (draft.sample ? "checking" : "awaiting") : "ready");
  const [localDate, setLocalDate] = useState("");
  const inputRef = useRef(null);
  const endRef = useRef(null);
  const started = useRef(false);
  const duplicate = new Set(rows.map(row => row.id)).size !== rows.length;
  const report = reviewedReport({ date, rows });
  const current = askableReport(date, rows);
  const waiting = busy || typing || saving;
  const showDraft = phase === "ready" || phase === "fallback";
  const comparable = reports.filter(item => Boolean(item.sample) === Boolean(draft.sample));

  const finishTyping = useRef(() => {
    setTyping(false);
    inputRef.current?.focus();
  }).current;

  function change(next) {
    setRows(next);
    setConfirmed(false);
  }

  function edit(index, updates) {
    change(rows.map((row, i) => i === index ? { ...row, browser: null, ...("unit" in updates ? { range: "", reference: "" } : {}), ...updates } : row));
  }

  function updateDate(value) {
    setDate(value);
    setConfirmed(false);
  }

  function useSuggestion(item, previous) {
    const row = { ...item, source: "Second reading · Verify against the original", browser: null };
    change(previous ? rows.map(original => original === previous ? row : original) : [...rows, row]);
  }

  function useBrowser(index) {
    const row = rows[index];
    if (!row?.browser) return;
    edit(index, { value: row.browser.value, unit: row.browser.unit, page: row.browser.page, source: row.browser.source, browser: null });
  }

  function showBrowserDraft() {
    setRows(draft.rows);
    setDate(draft.date);
    setLocalDate("");
    setPendingCheck(null);
    setPhase("fallback");
    setAskError("");
  }

  function applyLocalReading(response) {
    setRows(combineReadings(draft.rows, response.rows));
    setLocalDate(response.date || "");
    if (response.date) setDate(response.date);
    setPhase("ready");
    setPendingCheck(null);
  }

  useEffect(() => {
    if (!turns.length && !busy) return;
    endRef.current?.scrollIntoView({ block: "end" });
  }, [turns, busy, typing]);

  useEffect(() => {
    if (!typing) return;
    const timer = window.setInterval(() => endRef.current?.scrollIntoView({ block: "end" }), 80);
    return () => window.clearInterval(timer);
  }, [typing]);

  function addTurn(turn) {
    setTyping(!prefersReducedMotion());
    setTurns(existing => [...existing, turn].slice(-20));
  }

  async function finishCheck(label, page, content, initial = false) {
    setBusy(true);
    setAskError("");
    try {
      const response = await checkLabPage({ page, consent: true, ...content });
      if (response.error) {
        if (initial) {
          setRows(draft.rows);
          setDate(draft.date);
          setPhase("fallback");
          setAskError(response.error);
        } else addTurn({ question: label, summary: response.error });
        return;
      }
      if (initial) {
        applyLocalReading(response);
        return;
      }
      addTurn({
        question: label,
        summary: response.rows.length
          ? `I found ${response.rows.length} matching ${response.rows.length === 1 ? "result" : "results"}. Check each against the original.`
          : "No supported measurements returned. Check the original and add missing results manually.",
        check: response,
      });
    } catch {
      if (initial) {
        setRows(draft.rows);
        setDate(draft.date);
        setPhase("fallback");
        setAskError("Couldn’t finish the local reading. These values come from the browser.");
      } else addTurn({ question: label, summary: "Couldn’t check this page. Your draft hasn’t changed." });
    } finally {
      setBusy(false);
      setPendingCheck(null);
    }
  }

  async function prepareCheck(page = pendingCheck?.page || 1) {
    const isText = draft.kind === "text";
    if (draft.sample) {
      await finishCheck(pendingCheck?.label || CHECK_PROMPT, page, { example: draft.example }, phase !== "ready");
      return;
    }
    setBusy(true);
    setAskError("");
    try {
      if (isText) {
        const text = (pendingCheck?.text ?? draft.pages[page - 1] ?? "").slice(0, 1200);
        setPendingCheck({ label: pendingCheck?.label || CHECK_PROMPT, page, text, image: "" });
        return;
      }
      if (!draft.file) {
        setAskError("Sign in locally to double-check this page.");
        return;
      }
      const image = await labPageImage(draft.file, page, draft.kind === "pdf");
      setPendingCheck({ label: pendingCheck?.label || CHECK_PROMPT, page, text: "", image });
    } catch {
      setAskError("Couldn’t preview this page. Try a smaller scan.");
    } finally {
      setBusy(false);
    }
  }

  async function startCheck(label = CHECK_PROMPT) {
    if (waiting) return;
    if (!draft.sample && !approved) {
      setAskError("Approve this report to send the page for a local reading.");
      inputRef.current?.focus();
      return;
    }
    setQuestion("");
    setAskError("");
    if (draft.sample) {
      setPendingCheck(null);
      await finishCheck(label, 1, { example: draft.example }, phase !== "ready");
      return;
    }
    setPendingCheck({ label, page: 1, text: "", image: "" });
    await prepareCheck(1);
  }

  async function confirmCheck() {
    if (!pendingCheck || waiting) return;
    const isText = draft.kind === "text";
    const size = pendingCheck.text ? new TextEncoder().encode(pendingCheck.text).length : 0;
    if (isText && (!pendingCheck.text.trim() || size > 1200)) {
      setAskError("Choose a smaller text excerpt to double-check.");
      return;
    }
    if (!isText && !draft.sample && !pendingCheck.image) {
      setAskError("Wait for the page preview, then send it to double-check.");
      return;
    }
    const content = draft.sample ? { example: draft.example }
      : isText ? { text: pendingCheck.text }
      : { image: pendingCheck.image.split(",")[1] };
    await finishCheck(pendingCheck.label, pendingCheck.page, content, phase !== "ready");
  }

  useEffect(() => {
    if (!canLocalRead || !draft.sample || started.current) return;
    started.current = true;
    finishCheck(CHECK_PROMPT, 1, { example: draft.example }, true);
  }, []);

  async function ask(text) {
    const next = text.trim();
    if (waiting || (!showDraft && !pendingCheck)) return;
    if (pendingCheck) {
      if (!draft.sample && !approved) return;
      if (!next || isMedGemmaCheck(next)) return confirmCheck();
      setPendingCheck(null);
    }
    if (!showDraft) return;
    if (!next) return;
    if (isMedGemmaCheck(next)) return startCheck(next);
    setAskError("");
    setBusy(true);
    setQuestion("");
    try {
      if (!current) {
        setTurns(existing => [...existing, {
          question: next,
          summary: "Finish checking the values and units, then ask about this report.",
        }].slice(-20));
        return;
      }
      const previous = turns.at(-1);
      const result = await answerLabQuestion({ current, reports: comparable }, next, previous, keys =>
        selectLabTests({ question: next, keys, consent: true, preview }));
      if (result?.summary) addTurn(result);
    } catch {
      setAskError("Request failed. Please try again.");
      setQuestion(next);
    } finally {
      setBusy(false);
    }
  }

  function onAskKey(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      ask(question);
    }
  }

  return (
    <div className="ask-stage vision-review">
      <fieldset disabled={saving}>
        <button type="button" className="ask-clear" onClick={onCancel}>Discard</button>
        <div className="ask-messages">
          <article className="ask-thread-item">
            <div className="ask-bubble ask-bubble-user">
              <p>{draft.name}</p>
            </div>
            <div className="ask-bubble ask-bubble-assistant vision-reply">
              <strong>NRML Vision</strong>
              {phase === "checking" || (phase === "awaiting" && busy && !pendingCheck) ? (
                <NrmlSolving label="Checking this report…" />
              ) : phase === "awaiting" ? (
                <>
                  <p>Approve this report below to finish reading it on this Mac. The page stays on this computer.</p>
                  <button type="button" className="vision-link" onClick={showBrowserDraft}>Review browser results</button>
                </>
              ) : (
                <p>{rows.length
                  ? phase === "ready" && canLocalRead
                    ? `I checked this report and found ${rows.length} ${rows.length === 1 ? "measurement" : "measurements"}. The first values are from the local reading. Check each against the original.`
                    : `I found ${rows.length} ${rows.length === 1 ? "measurement" : "measurements"}. Check each value against the original.`
                  : "No supported measurements detected. Review the text and medical terms, or add results below."}
                  {phase === "fallback" && canLocalRead ? " The local reading was unavailable, so these values come from the browser." : ""}
                  {draft.scanned ? " Scan recognition can misread decimal points and units." : ""}</p>
              )}
              {showDraft && !rows.length && (
                <p role="status">Add any missing supported markers before you confirm.</p>
              )}
              {showDraft && <div className="vision-results">
                {rows.map((row, index) => {
                  const marker = markers[row.id];
                  return (
                    <div className="vision-entry" key={index} style={{ "--result-delay": `${index * 80}ms` }}>
                      <div className="vision-result-card">
                        <label className="vision-marker">
                          <span>Biomarker</span>
                          <select value={row.id} aria-label={`Biomarker ${index + 1}`}
                            onWheel={event => event.currentTarget.blur()}
                            onChange={event => {
                            const id = event.target.value;
                            edit(index, { id, unit: "", value: "", source: "", page: null });
                          }}>
                            {markerOptions.map(([id, item]) => <option value={id} key={id}>{item.name}</option>)}
                          </select>
                        </label>
                        <div className="vision-measure">
                          <label>
                            <span>Result</span>
                            <input value={row.value} maxLength={16} required autoComplete="off"
                              aria-label={`${marker.name} result`}
                              onChange={event => edit(index, { value: event.target.value })} />
                          </label>
                          <label>
                            <span>Unit</span>
                            <select value={row.unit} required aria-label={`${marker.name} unit`}
                              onWheel={event => event.currentTarget.blur()}
                              onChange={event => edit(index, { unit: event.target.value })}>
                              <option value="">Unit</option>
                              {marker.units.map(unit => <option key={unit}>{unit}</option>)}
                            </select>
                          </label>
                        </div>
                        <button type="button" className="vision-remove" aria-label={`Remove ${marker.name}`}
                          onClick={() => change(rows.filter((_, i) => i !== index))}><FiX aria-hidden="true" /></button>
                      </div>
                      <div className="vision-entry-meta">
                        {row.source && <p className="vision-source">Page {row.page} · {row.source}</p>}
                        {row.browser && (
                          <p className="vision-source">Browser read {row.browser.value} {row.browser.unit}.
                            <button type="button" className="vision-link" onClick={() => useBrowser(index)}>Use browser value</button>
                          </p>
                        )}
                        <label className="bio-reference">Lab reference range (optional)
                          <input aria-label={marker.name + " reference range"} value={row.reference || ""}
                            placeholder={row.range || "As printed on report"} maxLength={30}
                            onChange={event => edit(index, { reference: event.target.value })} />
                        </label>
                        {row.range && <small>Suggested range {row.range}. Enter it only if it matches the report.</small>}
                        <details><summary>About {marker.name}</summary><p>{marker.meaning}</p></details>
                      </div>
                    </div>
                  );
                })}
              </div>}
              {showDraft && <>
              <div className="vision-review-tools">
                <button type="button" className="vision-link" disabled={rows.length >= markerOptions.length}
                  onClick={() => {
                    const [id] = markerOptions.find(([key]) => !rows.some(row => row.id === key));
                    change([...rows, { id, value: "", unit: "", page: null }]);
                  }}><FiPlus aria-hidden="true" /> Add measurement</button>
                <details>
                  <summary>Extracted text</summary>
                  {draft.pages.map((text, i) => (
                    <div key={i}><strong>Page {i + 1}</strong><pre>{text || "No text detected."}</pre></div>
                  ))}
                </details>
              </div>
              <Glossary terms={draft.terms} />
              <div className="vision-save">
                <p>Collection date is needed to save this report. You can ask about the values below before saving.</p>
                {localDate && draft.date && localDate !== draft.date && (
                  <p role="status">Browser read collection date {draft.date}. The date above is from the local reading.</p>
                )}
                {duplicate && <p role="alert">Keep one result per biomarker. Remove duplicates or results from other dates.</p>}
                {!duplicate && rows.length > 0 && !report && (
                  <p role="status">Check the date, numeric results, units and any ranges (e.g. 10–20 or &lt;20). Keep any &lt; or &gt; sign.</p>
                )}
                <label className="vision-date">Collection date
                  <input type="date" value={date} min="1900-01-01" max={new Date().toISOString().slice(0, 10)}
                    onChange={event => updateDate(event.target.value)} required />
                </label>
                <label className="ask-consent vision-confirm">
                  <input type="checkbox" checked={confirmed} disabled={!report} onChange={event => setConfirmed(event.target.checked)} />
                  I checked these results, units and date against my report.
                </label>
                <button type="button" className="app-btn" disabled={!report || !confirmed || saving}
                  onClick={() => { if (confirmed && report) onSave(report); }}>
                  {preview ? "Add to preview" : "Save results"}
                </button>
              </div>
              </>}
            </div>
          </article>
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
                  <small>Local MedGemma was unavailable.</small>
                )}
                {!(index === turns.length - 1 && typing) && turn.check && (
                  <LabCheckResult result={turn.check} date={date} rows={rows} onDate={updateDate} onUse={useSuggestion} />
                )}
              </div>
            </article>
          ))}
          {pendingCheck && !busy && (
            <article className="ask-thread-item">
              <div className="ask-bubble ask-bubble-user">
                <p>{pendingCheck.label}</p>
              </div>
              <div className="ask-bubble ask-bubble-assistant">
                <strong>NRML One</strong>
                <p>Send this {draft.kind === "text" ? "excerpt" : "page"} from the composer to finish reading this report.</p>
                <LabCheckPreview draft={draft} pending={pendingCheck} busy={waiting}
                  onPage={page => prepareCheck(page)}
                  onText={text => setPendingCheck(current => current ? { ...current, text } : current)} />
                <button type="button" className="vision-link" onClick={() => {
                  setPendingCheck(null);
                  if (phase === "awaiting") showBrowserDraft();
                }}>{phase === "awaiting" ? "Review browser results" : "Cancel check"}</button>
              </div>
            </article>
          )}
          {busy && showDraft && (
            <div className="ask-bubble ask-bubble-assistant">
              <strong>NRML One</strong>
              <NrmlSolving label="Solving…" />
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form className="ask-composer vision-review-composer" onSubmit={event => {
          event.preventDefault();
          ask(question);
        }}>
          <div className="ask-composer-card">
            {askError && <p role="alert">{askError}</p>}
            {phase === "awaiting" ? (
              <label className="ask-consent">
                <input type="checkbox" checked={approved} disabled={waiting}
                  onChange={event => {
                    const next = event.target.checked;
                    setApproved(next);
                    if (next && !draft.sample) prepareCheck(1);
                    if (!next) setPendingCheck(null);
                  }} />
                A local model on this Mac may receive this page or excerpt to finish reading the report. It isn’t saved.
              </label>
            ) : (
              <p className="vision-review-note">Questions stay on this Mac.</p>
            )}
            {localVision && showDraft && phase === "fallback" && (preview && !draft.sample
              ? <p className="vision-review-note">Preview can finish reading example reports only. Sign in locally to check your own files.</p>
              : canLocalRead && <div className="vision-review-actions">
                  <button type="button" disabled={waiting} onClick={() => startCheck()}>Try the local reading again</button>
                </div>)}
            <div className="ask-composer-box">
              {saving || (busy && showDraft) ? (
                <NrmlSolving label={saving ? "Saving…" : "Solving…"} />
              ) : busy ? (
                <p className="vision-review-note">Checking this report…</p>
              ) : (
                <>
                  <textarea
                    ref={inputRef}
                    value={question}
                    onChange={event => setQuestion(event.target.value)}
                    onKeyDown={onAskKey}
                    maxLength={500}
                    rows={2}
                    disabled={typing || (!showDraft && !(pendingCheck && (draft.sample || approved)))}
                    placeholder={phase === "awaiting" && !approved ? "Approve this report to finish reading"
                      : pendingCheck ? `Send this ${draft.kind === "text" ? "excerpt" : "page"} to finish reading`
                      : "Ask about a test…"}
                  />
                  <div className="ask-composer-tools">
                    <small>NRML reads recorded measurements. It does not diagnose or treat.</small>
                    <button className="ask-send" disabled={typing || (!showDraft && !(pendingCheck && (draft.sample || approved))) || (!pendingCheck && !question.trim())} aria-label="Send">
                      <FiArrowUp aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </form>
      </fieldset>
    </div>
  );
}

function ImageReview({ draft, preview, localVision, saving, onCancel }) {
  const canLocalRead = localVision && (draft.sample || Boolean(draft.file));
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState([]);
  const [reading, setReading] = useState("");
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [askError, setAskError] = useState("");
  const [phase, setPhase] = useState(canLocalRead ? "checking" : "ready");
  const [image, setImage] = useState("");
  const [prior, setPrior] = useState(null);
  const [priorImage, setPriorImage] = useState("");
  const [comparison, setComparison] = useState("");
  const [comparing, setComparing] = useState(false);
  const [regions, setRegions] = useState([]);
  const [locating, setLocating] = useState(false);
  const [activeRegion, setActiveRegion] = useState("");
  const [hiddenRegions, setHiddenRegions] = useState([]);
  const [enlarged, setEnlarged] = useState(false);
  const inputRef = useRef(null);
  const priorInput = useRef(null);
  const enlargeDialog = useRef(null);
  const endRef = useRef(null);
  const started = useRef(false);
  const located = useRef(false);
  const waiting = busy || typing || saving;
  const showReading = phase === "ready" || phase === "fallback";

  const finishTyping = useRef(() => {
    setTyping(false);
    inputRef.current?.focus();
  }).current;

  useEffect(() => {
    if (!turns.length && !busy && !reading && !comparison && !regions.length) return;
    endRef.current?.scrollIntoView({ block: "end" });
  }, [turns, busy, typing, reading, comparison, regions]);

  useEffect(() => () => {
    if (prior?.preview?.startsWith("blob:")) URL.revokeObjectURL(prior.preview);
  }, [prior]);

  useEffect(() => {
    if (!typing) return;
    const timer = window.setInterval(() => endRef.current?.scrollIntoView({ block: "end" }), 80);
    return () => window.clearInterval(timer);
  }, [typing]);

  function addTurn(turn) {
    setTyping(!prefersReducedMotion());
    setTurns(existing => [...existing, turn].slice(-20));
  }

  async function encodeImage() {
    if (draft.sample) return "";
    if (image) return image;
    if (!draft.file) throw new Error();
    const next = (await labPageImage(draft.file, 1, false)).split(",")[1];
    setImage(next);
    return next;
  }

  async function encodePrior() {
    if (!prior) throw new Error();
    if (prior.sample) return "";
    if (priorImage) return priorImage;
    if (!prior.file) throw new Error();
    const next = (await labPageImage(prior.file, 1, false)).split(",")[1];
    setPriorImage(next);
    return next;
  }

  async function comparePayload(question) {
    const payload = { consent: true };
    if (draft.sample) payload.example = 1;
    else payload.image = await encodeImage();
    if (prior?.sample) payload.priorExample = 1;
    else payload.prior = await encodePrior();
    if (question) payload.question = question;
    return payload;
  }

  async function finishRead(initial = false) {
    setBusy(true);
    setAskError("");
    try {
      const payload = draft.sample ? { example: 1, consent: true } : { image: await encodeImage(), consent: true };
      const response = await readMedicalImage(payload);
      if (response.error) {
        setPhase("fallback");
        setAskError(response.error);
        return;
      }
      setReading(response.reading);
      setTyping(!prefersReducedMotion());
      setPhase("ready");
    } catch {
      setPhase("fallback");
      setAskError(initial ? "Couldn’t finish the local reading. The image is still here." : "Couldn’t read this image.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!canLocalRead || started.current) return;
    started.current = true;
    finishRead(true);
  }, []);

  async function startLocate() {
    if (!canLocalRead || waiting) return;
    setLocating(true);
    setBusy(true);
    setAskError("");
    try {
      const padded = await squarePadImage(draft.sample ? draft.preview : draft.file);
      const response = await locateAnatomy({
        consent: true, example: draft.sample ? 1 : undefined, image: padded.image,
      });
      if (response.error) {
        setAskError(response.error);
        return;
      }
      setRegions(response.regions.map(region => ({
        ...region, box: mapAnatomyBox(region.box, padded.pad),
      })).filter(region => region.box[2] - region.box[0] >= 10 && region.box[3] - region.box[1] >= 10));
      setActiveRegion("");
      setHiddenRegions([]);
    } catch {
      setAskError("Couldn’t locate anatomy on this image. The image is still here.");
    } finally {
      setBusy(false);
      setLocating(false);
    }
  }

  useEffect(() => {
    if (phase !== "ready" || !reading || typing || busy || locating || regions.length || located.current) return;
    located.current = true;
    startLocate();
  }, [phase, reading, typing, busy, locating, regions]);

  async function startCompare(nextPrior) {
    if (!canLocalRead || waiting || !nextPrior) return;
    if (prior?.preview?.startsWith("blob:") && prior !== nextPrior) URL.revokeObjectURL(prior.preview);
    setPrior(nextPrior);
    setPriorImage("");
    setComparison("");
    setComparing(true);
    setBusy(true);
    setAskError("");
    try {
      const payload = { consent: true };
      if (draft.sample) payload.example = 1;
      else payload.image = await encodeImage();
      if (nextPrior.sample) payload.priorExample = 1;
      else payload.prior = (await labPageImage(nextPrior.file, 1, false)).split(",")[1];
      if (payload.prior) setPriorImage(payload.prior);
      const response = await compareMedicalImages(payload);
      if (response.error) {
        setAskError(response.error);
        return;
      }
      setComparison(response.comparison);
      setTyping(!prefersReducedMotion());
    } catch {
      setAskError("Couldn’t compare these images. Both images are still here.");
    } finally {
      setBusy(false);
      setComparing(false);
    }
  }

  async function openPrior(file) {
    if (!file || waiting) return;
    if (!file.size || file.size > 10 * 1024 * 1024) {
      setAskError("Choose a non-empty JPG or PNG up to 10 MB.");
      return;
    }
    const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    if (!jpeg && !png) {
      setAskError("Choose a JPG or PNG prior image.");
      return;
    }
    await startCompare({
      name: file.name, sample: false, preview: URL.createObjectURL(file), file,
    });
  }

  function trySamplePrior() {
    startCompare({
      name: "Sample prior chest image.png", sample: true,
      preview: "/vision-samples/sample-chest-prior.png", file: null,
    });
  }

  async function ask(text) {
    const next = text.trim();
    if (waiting || !showReading || !next) return;
    setAskError("");
    const warning = safetyResponse(next);
    if (warning) {
      setQuestion("");
      addTurn({ question: next, summary: warning, safety: true });
      return;
    }
    if (!canLocalRead || phase !== "ready") {
      setQuestion("");
      addTurn({
        question: next,
        summary: "The local reading is needed before I can answer questions about this image.",
      });
      return;
    }
    setBusy(true);
    setQuestion("");
    try {
      const response = comparison && prior
        ? await compareMedicalImages(await comparePayload(next))
        : await readMedicalImage(draft.sample
          ? { example: 1, consent: true, question: next }
          : { image: await encodeImage(), consent: true, question: next });
      if (response.error) addTurn({ question: next, summary: response.error, fallback: true });
      else addTurn({ question: next, summary: response.summary, safety: Boolean(response.safety) });
    } catch {
      setAskError("Request failed. Please try again.");
      setQuestion(next);
    } finally {
      setBusy(false);
    }
  }

  function onAskKey(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      ask(question);
    }
  }

  const visibleRegions = regions.filter(region => !hiddenRegions.includes(region.label));

  function toggleRegion(label) {
    setHiddenRegions(current => current.includes(label)
      ? current.filter(item => item !== label)
      : [...current, label]);
    setActiveRegion(current => current === label ? "" : current);
  }

  function openEnlarge() {
    setEnlarged(true);
    enlargeDialog.current?.showModal();
  }

  function closeEnlarge() {
    enlargeDialog.current?.close();
    setEnlarged(false);
  }

  return (
    <div className="ask-stage vision-review">
      <fieldset disabled={saving}>
        <button type="button" className="ask-clear" onClick={onCancel}>Discard</button>
        <div className="ask-messages">
          <article className="ask-thread-item">
            <div className="ask-bubble ask-bubble-user">
              <p>{draft.name}</p>
            </div>
            <div className="ask-bubble ask-bubble-assistant vision-reply">
              <strong>NRML Vision</strong>
              {prior ? (
                <div className="vision-compare">
                  <figure>
                    <img src={prior.preview} alt={prior.sample ? "Sample prior chest image" : "Prior medical image"} />
                    <figcaption>Prior · {prior.name}</figcaption>
                  </figure>
                  <figure>
                    <AnatomyImage src={draft.preview} alt={draft.sample ? "Sample chest image" : "Current medical image"}
                      regions={visibleRegions} active={activeRegion} onSelect={setActiveRegion} onEnlarge={openEnlarge} />
                    <figcaption>Current · {draft.name}</figcaption>
                  </figure>
                </div>
              ) : (
                <AnatomyImage src={draft.preview}
                  alt={draft.sample ? "Sample chest image" : "Uploaded medical image"}
                  regions={visibleRegions} active={activeRegion} onSelect={setActiveRegion} onEnlarge={openEnlarge} />
              )}
              {draft.sample && <p className="vision-source">Public-domain sample images. These are not a patient series.</p>}
              {phase === "checking" ? (
                <NrmlSolving label="Reading this image…" />
              ) : comparing ? (
                <NrmlSolving label="Comparing these images…" />
              ) : (
                <>
                  {reading ? (
                    typing && !turns.length && !comparison ? (
                      <TypedAnswer text={reading} active onDone={finishTyping} />
                    ) : (
                      <p>{reading}</p>
                    )
                  ) : (
                    <p>{canLocalRead
                      ? "The local reading was unavailable. You can still look at the image."
                      : "A local model on this Mac is needed to interpret this image."}</p>
                  )}
                  {reading && <p>This describes what is visible. It is not a diagnosis.</p>}
                  {comparison && (
                    typing && !turns.length ? (
                      <TypedAnswer text={comparison} active onDone={finishTyping} />
                    ) : (
                      <p>{comparison}</p>
                    )
                  )}
                  {comparison && <p>This compares what is visible. It is not a diagnosis.</p>}
                  {locating && <NrmlSolving label="Locating anatomy…" />}
                  {regions.length > 0 && (
                    <>
                      <AnatomyToggles regions={regions} hidden={hiddenRegions} onToggle={toggleRegion} />
                      <p>Boxes mark visible anatomy. Left and right follow the patient’s side. This is not a diagnosis.</p>
                    </>
                  )}
                </>
              )}
            </div>
          </article>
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
                  <small>The local reader was unavailable.</small>
                )}
              </div>
            </article>
          ))}
          {busy && showReading && !comparing && !locating && (
            <div className="ask-bubble ask-bubble-assistant">
              <strong>NRML One</strong>
              <NrmlSolving label="Solving…" />
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form className="ask-composer vision-review-composer" onSubmit={event => {
          event.preventDefault();
          ask(question);
        }}>
          <div className="ask-composer-card">
            {askError && <p role="alert">{askError}</p>}
            <p className="vision-review-note">Questions stay on this Mac. The images are not saved.</p>
            <input ref={priorInput} type="file" hidden accept="image/jpeg,image/png" aria-label="Prior medical image"
              onChange={event => { openPrior(event.target.files[0]); event.target.value = ""; }} />
            {canLocalRead && phase === "ready" && !comparing && !locating && (
              <div className="vision-review-actions">
                <button type="button" disabled={waiting} onClick={() => { located.current = true; startLocate(); }}>
                  {regions.length ? "Show anatomy again" : "Show anatomy"}
                </button>
                {draft.sample && <button type="button" disabled={waiting} onClick={trySamplePrior}>
                  {prior?.sample ? "Compare the sample pair again" : "Compare with a sample prior"}
                </button>}
                <button type="button" disabled={waiting} onClick={() => priorInput.current.click()}>
                  {prior && !prior.sample ? "Choose another prior image" : "Compare with a prior image"}
                </button>
              </div>
            )}
            {canLocalRead && phase === "fallback" && (
              <div className="vision-review-actions">
                <button type="button" disabled={waiting} onClick={() => finishRead(true)}>Try the local reading again</button>
              </div>
            )}
            {canLocalRead && prior && !comparison && !comparing && phase === "ready" && (
              <div className="vision-review-actions">
                <button type="button" disabled={waiting} onClick={() => startCompare(prior)}>Try the comparison again</button>
              </div>
            )}
            <div className="ask-composer-box">
              {busy && !showReading ? (
                <NrmlSolving label="Reading this image…" />
              ) : comparing ? (
                <NrmlSolving label="Comparing these images…" />
              ) : locating ? (
                <NrmlSolving label="Locating anatomy…" />
              ) : busy ? (
                <NrmlSolving label="Solving…" />
              ) : (
                <>
                  <textarea
                    ref={inputRef}
                    value={question}
                    onChange={event => setQuestion(event.target.value)}
                    onKeyDown={onAskKey}
                    maxLength={500}
                    rows={2}
                    disabled={typing || phase === "checking" || comparing || locating}
                    placeholder={comparison ? "Ask about these images…" : "Ask about this image…"}
                  />
                  <div className="ask-composer-tools">
                    <small>NRML describes visible findings. It does not diagnose or treat.</small>
                    <button className="ask-send" disabled={typing || phase === "checking" || comparing || locating || !question.trim()} aria-label="Send">
                      <FiArrowUp aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </form>
      </fieldset>
      <dialog ref={enlargeDialog} className="vision-enlarge" aria-labelledby="vision-enlarge-title"
        onClose={() => setEnlarged(false)}>
        <div className="vision-enlarge-bar">
          <h2 id="vision-enlarge-title">{draft.name}</h2>
          <button type="button" aria-label="Close enlarged image" onClick={closeEnlarge}><FiX /></button>
        </div>
        {enlarged && (
          <AnatomyImage src={draft.preview}
            alt={draft.sample ? "Sample chest image" : "Uploaded medical image"}
            regions={visibleRegions} active={activeRegion} onSelect={setActiveRegion} enlarged />
        )}
        {regions.length > 0 && (
          <>
            <p className="vision-enlarge-note">Visible parts</p>
            <AnatomyToggles regions={regions} hidden={hiddenRegions} onToggle={toggleRegion} />
          </>
        )}
      </dialog>
    </div>
  );
}

function AnatomyToggles({ regions, hidden, onToggle }) {
  return (
    <div className="vision-anatomy-list" role="group" aria-label="Visible anatomy">
      {regions.map(region => (
        <button key={region.label} type="button"
          aria-pressed={!hidden.includes(region.label)}
          onClick={() => onToggle(region.label)}>
          {region.label}
        </button>
      ))}
    </div>
  );
}

function AnatomyImage({ src, alt, regions, active, onSelect, onEnlarge, enlarged }) {
  return (
    <div className={`vision-anatomy${enlarged ? " is-enlarged" : ""}`}>
      <img src={src} alt={alt} />
      {onEnlarge && (
        <button type="button" className="vision-enlarge-open" aria-label="Enlarge image" onClick={onEnlarge}>
          <FiMaximize2 aria-hidden="true" />
        </button>
      )}
      {regions.map(region => {
        const [y0, x0, y1, x1] = region.box;
        return (
          <button key={region.label} type="button"
            className={`vision-anatomy-box is-${region.label.replace(" ", "-")}${active === region.label ? " is-active" : ""}`}
            style={{ top: `${y0 / 10}%`, left: `${x0 / 10}%`, width: `${(x1 - x0) / 10}%`, height: `${(y1 - y0) / 10}%` }}
            aria-pressed={active === region.label} aria-label={region.label}
            onClick={() => onSelect(current => current === region.label ? "" : region.label)}>
            <span>{region.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function History({ reports, selected, setSelected, remove, saving, panelRef, onAsk, onBiomarkers }) {
  const current = reports.find(report => report.id === selected) ?? reports[0];
  if (!current) return (
    <div className="vision-card">
      <h3>Result history</h3>
      <p>Your first reviewed report sets a baseline. Add a second collection date to see changes.</p>
    </div>
  );
  const comparable = reports.filter(report => Boolean(report.sample) === Boolean(current.sample));
  return (
    <div className="vision-card" ref={panelRef} tabIndex={-1}>
      <div className="vision-heading">
        <h3>Result history</h3>
        <select aria-label="View report" value={current.id} onChange={event => setSelected(event.target.value)} disabled={saving}>
          {reports.map((report, index) => (
            <option key={report.id} value={report.id}>
              {displayDate(report.date)} · {report.ordered ? "Lab order" : report.sample ? "Example" : "Import"} {reports.length - index}
            </option>
          ))}
        </select>
      </div>
      <p>Compared with the previous collection date for each test. Changes are not diagnoses.</p>
      {current.rows.map(row => {
        const marker = markers[row.id];
        const previous = compareResult(comparable, current.date, row);
        const changeUnit = row.unit === "%" ? "percentage points" : row.unit;
        return (
          <div key={row.id} className="vision-result">
            <details>
              <summary>{marker.name}</summary>
              <p>{marker.meaning}</p>
              <p>{current.ordered ? "Ordered lab" : row.page ? `Report page ${row.page}` : "Manually entered"} · {displayDate(current.date)}</p>
            </details>
            <strong>{measurement(row)}</strong>
            <div className="vision-delta">
              {previous?.date && <small>{displayDate(previous.date)} · {measurement(previous)}</small>}
              {!previous ? "First result" : previous.reason || (previous.change === 0 ? "Unchanged" :
                `${previous.change > 0 ? "+" : ""}${previous.change} ${changeUnit}`)}
            </div>
          </div>
        );
      })}
      <div className="vision-heading">
        <button type="button" className="vision-link" onClick={onBiomarkers}>View biomarkers</button>
        {onAsk && <button type="button" className="vision-link" disabled={saving}
          onClick={() => onAsk({ current, reports: comparable })}>Ask NRML about this report</button>}
        {!current.ordered && <button type="button" className="vision-delete" disabled={saving}
          onClick={() => remove(current)}>Remove report</button>}
      </div>
    </div>
  );
}

// Examples go through the same reader and review flow as an uploaded file.
function exampleFile(second) {
  const { date, text } = sampleReport(second);
  return new File([text], `Example ${date}.txt`, { type: "text/plain" });
}

export default function NrmlVision({ preview, active, localVision, onAsk, userName, onBiomarkers, reports, setReports, selected, setSelected, view, setView }) {
  const [privacy, setPrivacy] = useState(false);

  const [draft, setDraft] = useState(null);
  const [progress, setProgress] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);
  const photoInput = useRef(null);
  const imageInput = useRef(null);
  const reader = useRef(null);
  const reviewPanel = useRef(null);
  const historyPanel = useRef(null);
  const nextFocus = useRef(null);
  const example = preview && [1, 2].find(n => !reports.some(report => report.sample && report.date === sampleReport(n === 2).date));

  function show(next) {
    setView(next);
    setPrivacy(false);
    window.scrollTo(0, 0);
  }

  useEffect(() => () => reader.current?.abort(), []);

  useEffect(() => {
    const panel = nextFocus.current?.current;
    nextFocus.current = null;
    if (!active || !panel) return;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: "start" });
  }, [draft, active]);

  async function upload(file, sample = false) {
    if (!file || reader.current || saving || !reports || draft) return;
    setView("upload");
    const controller = new AbortController();
    reader.current = controller;
    setError("");
    setProgress("Reading report…");
    try {
      const result = await readReport(file, message => {
        if (!controller.signal.aborted) setProgress(message);
      }, controller.signal);
      if (!controller.signal.aborted) {
        nextFocus.current = reviewPanel;
        setDraft({ ...result, name: file.name, sample, example,
          file: localVision && !preview ? file : null });
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      if (reader.current === controller) {
        reader.current = null;
        setProgress("");
      }
    }
  }

  async function save(report) {
    if (saving || !reports) return;
    setSaving(true);
    setError("");
    try {
      const result = preview
        ? { report: { ...report, id: crypto.randomUUID(), sample: draft.sample } }
        : await saveVisionReport({ ...report, confirmed: true });
      if (result.error) return setError(result.error);
      setReports([result.report, ...reports].sort((a, b) => b.date.localeCompare(a.date)));
      setSelected(result.report.id);
      nextFocus.current = historyPanel;
      setView("history");
      if (draft?.preview?.startsWith("blob:")) URL.revokeObjectURL(draft.preview);
      setDraft(null);
    } catch {
      setError("Couldn’t save results. Your review is still here.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(report) {
    if (saving || !window.confirm(`Remove the report collected ${displayDate(report.date)} and its results?`)) return;
    setSaving(true);
    setError("");
    try {
      if (!preview) {
        const result = await removeVisionReport(report.id);
        if (result.error) return setError(result.error);
      }
      setReports(reports.filter(item => item.id !== report.id));
      setSelected("");
    } catch {
      setError("Couldn’t remove this report. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function choose(event) {
    upload(event.target.files[0]);
    event.target.value = "";
  }

  async function openMedicalImage(file) {
    if (!file || reader.current || saving || !reports || draft) return;
    setView("upload");
    setError("");
    if (!file.size || file.size > 10 * 1024 * 1024) return setError("Choose a non-empty JPG or PNG up to 10 MB.");
    const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    if (!jpeg && !png) return setError("Choose a JPG or PNG medical image.");
    nextFocus.current = reviewPanel;
    setDraft({
      kind: "medical-image", name: file.name, sample: false,
      preview: URL.createObjectURL(file), file,
    });
  }

  function trySampleImage() {
    if (saving || !reports || draft) return;
    nextFocus.current = reviewPanel;
    setView("upload");
    setError("");
    setDraft({
      kind: "medical-image", name: "Sample chest image.png", sample: true,
      preview: "/vision-samples/sample-chest.png", file: null,
    });
  }

  function discardDraft() {
    if (draft?.preview?.startsWith("blob:")) URL.revokeObjectURL(draft.preview);
    nextFocus.current = reviewPanel;
    setDraft(null);
    setError("");
  }

  const standalone = view === "cell" || view === "visual";
  const tabs = [
    ["upload", draft ? "Review" : "Upload", FiUploadCloud],
    ["history", "History", FiClock],
    ["cell", "NRML Cell", FiCircle],
    ...(process.env.NODE_ENV === "development" ? [["visual", "NRML Visual", FiImage]] : []),
  ];
  const tryExample = () => upload(exampleFile(example === 2), true);
  const actions = [
    example
      ? { title: example === 1 ? "Try an example report" : "Try a second example", icon: FiFileText,
        body: localVision ? "Read a sample with the local model first." : "Review sample lab results.", onClick: tryExample }
      : { title: "Photo or scan", icon: FiCamera, body: "Choose a JPG or PNG.", onClick: () => photoInput.current.click() },
    preview
      ? { title: "Try a sample image", icon: FiCamera,
        body: localVision ? "Read a public chest image on this Mac." : "View a sample medical image.", onClick: trySampleImage }
      : { title: "Medical image", icon: FiCamera, body: "Choose a JPG or PNG.", onClick: () => imageInput.current.click() },
    preview
      ? { title: "Medical image", icon: FiCamera, body: "Choose a JPG or PNG.", onClick: () => imageInput.current.click() }
      : { title: "Compare results", icon: FiActivity, body: "See changes across reports.", onClick: () => show("history") },
    { title: "Medical terms", icon: FiBookOpen, body: "Look up a test or abbreviation.", onClick: () => show("terms") },
  ].filter(Boolean);

  return (
    <section aria-label="Labs" className="app-view model-workspace">
      <div className="model-toolbar">
        <div className={tabs.length === 4 ? "model-switcher visual-tabs" : "model-switcher"} role="group" aria-label="Labs workspace">
          {tabs.map(([id, title, Icon]) => (
            <button key={id} type="button" aria-pressed={view === id} disabled={saving || Boolean(progress)}
              onClick={() => show(id)}><Icon aria-hidden="true" />{title}</button>
          ))}
        </div>
        {!standalone && !draft && <button className="ask-week-toggle" type="button" aria-expanded={privacy}
          aria-controls="vision-privacy" onClick={() => setPrivacy(!privacy)}>
          <FiLock aria-hidden="true" /> Reading &amp; privacy <FiChevronDown aria-hidden="true" />
        </button>}
        <div className="ask-week" id="vision-privacy" hidden={standalone || !privacy || Boolean(draft)}>
          <p>Reports are read in your browser. PDFs can have up to 20 pages. Review each result before confirming.</p>
          {localVision && <p>{preview ? "Example reports, sample images, and medical images are read on this Mac. A current image can be compared with a prior one, and visible chest anatomy can be marked."
            : "Reports and medical images are read on this Mac. The local model reads first, then you confirm lab values."}</p>}
          <p>{preview ? "Preview results clear on reload. Medical images are not saved."
            : "Only confirmed measurements, entered ranges, collection dates and page numbers are saved. Medical images are not saved."}</p>
        </div>
      </div>
      {!standalone && error && <p role="alert">{error}</p>}
      <div hidden={view !== "upload"} ref={reviewPanel} tabIndex={-1}>
        {draft ? (
          <div className="vision vision-review-shell">
            {draft.kind === "medical-image"
              ? <ImageReview draft={draft} preview={preview} localVision={localVision} saving={saving} onCancel={discardDraft} />
              : <Review draft={draft} preview={preview} localVision={localVision} reports={reports || []} saving={saving} onSave={save}
                onCancel={discardDraft} />}
          </div>
        ) : active && view === "upload" && (
          <div className="ask-stage is-empty">
            <NrmlWelcome userName={userName} title="What would you like to review?">
              Upload a lab report or a medical image to review it on this Mac.
            </NrmlWelcome>
            <div className="ask-composer">
              <div className={`ask-composer-card vision-drop${dragging ? " is-dragging" : ""}`}
                onDragOver={event => { event.preventDefault(); setDragging(true); }}
                onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
                onDrop={event => {
                  event.preventDefault();
                  setDragging(false);
                  if (event.dataTransfer.files.length !== 1) return setError("Choose one report at a time.");
                  upload(event.dataTransfer.files[0]);
                }}>
                <div className="ask-consent">
                  <FiLock aria-hidden="true" />
                  {preview ? "Preview only. Results clear when you reload." : "Read in your browser. You decide what to save."}
                </div>
                <input ref={input} type="file" hidden accept=".pdf,.png,.jpg,.jpeg,.txt" aria-label="Lab report" onChange={choose} />
                <input ref={photoInput} type="file" hidden accept="image/jpeg,image/png" aria-label="Report photo" onChange={choose} />
                <input ref={imageInput} type="file" hidden accept="image/jpeg,image/png" aria-label="Medical image"
                  onChange={event => { openMedicalImage(event.target.files[0]); event.target.value = ""; }} />
                {progress ? (
                  <div className="ask-composer-box vision-reading">
                    <NrmlSolving label={progress} />
                    <button type="button" className="app-btn-ghost" onClick={() => {
                      reader.current?.abort();
                      reader.current = null;
                      setProgress("");
                    }}>Cancel</button>
                  </div>
                ) : (
                  <button type="button" className="ask-composer-box vision-choose" aria-label="Choose report"
                    disabled={!reports || saving} onClick={() => input.current.click()}>
                    <span>{!reports ? "Loading report history…" : dragging ? "Drop your report here" : "Choose a report or drop it here"}</span>
                    <span className="ask-composer-tools">
                      <small>PDF, JPG or PNG up to 10 MB · TXT up to 500 KB</small>
                      <span className="ask-send"><FiArrowUp aria-hidden="true" /></span>
                    </span>
                  </button>
                )}
              </div>
            </div>
            <NrmlActions items={actions} disabled={Boolean(progress) || saving || !reports} />
          </div>
        )}
      </div>
      {view === "history" && (
        <div className="vision">
          {reports ? <History onBiomarkers={onBiomarkers} panelRef={historyPanel} reports={reports} selected={selected} setSelected={setSelected}
            remove={remove} saving={saving} onAsk={localVision ? onAsk : null} />
            : !error && <p role="status">Loading report history…</p>}
          <div className="vision-heading">
            <button className="app-btn" disabled={saving} onClick={() => show("upload")}>
              {draft ? "Return to review" : "Upload a report"}
            </button>
            {example && !draft && <button className="vision-link" disabled={saving} onClick={tryExample}>
              {example === 1 ? "Try an example report" : "Try a second example to compare"}
            </button>}
          </div>
        </div>
      )}
      {view === "terms" && (
        <div className="vision">
          <div className="vision-card">
            <div className="vision-heading">
              <h3>Medical terms</h3>
              <button className="vision-link" onClick={() => show("upload")}>Back to upload</button>
            </div>
            <Glossary standalone />
          </div>
        </div>
      )}
      {process.env.NODE_ENV === "development" && <VisualStudio preview={preview} visible={view === "visual"} />}
      {view === "cell" && <CellExplorer preview={preview} />}
    </section>
  );
}
