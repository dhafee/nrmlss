"use client";

import { markers } from "@/lib/vision.mjs";

export const CHECK_PROMPT = "Double-check these results";

export function isMedGemmaCheck(text) {
  return /double-?check|second (reading|look)|medgemma|re-?read (this )?(page|report)|check (these|the) results|verify (these|the) (results|values)/i.test(text);
}

export function LabCheckPreview({ draft, pending, busy, onPage, onText }) {
  const isText = draft.kind === "text";
  const size = pending.text ? new TextEncoder().encode(pending.text).length : 0;
  return (
    <div className="vision-check">
      <p>Only the {isText ? "text" : "page image"} below, including any visible identifiers, is used for this local check. It isn’t saved. Suggestions can be wrong.</p>
      {draft.pages.length > 1 && (
        <select value={pending.page} aria-label="Page to double-check" disabled={busy} onChange={event => onPage(Number(event.target.value))}>
          {draft.pages.map((_, i) => <option key={i} value={i + 1}>Page {i + 1} of {draft.pages.length}</option>)}
        </select>
      )}
      {isText ? (
        <>
          <textarea aria-label="Text to double-check" value={pending.text} readOnly={busy}
            onChange={event => onText(event.target.value)} />
          <p>Remove identifiers or paste a different excerpt · {size} / 1,200 bytes</p>
        </>
      ) : pending.image ? (
        <div className="vision-page"><img alt={`Page ${pending.page} to double-check`} src={pending.image} /></div>
      ) : null}
    </div>
  );
}

export function LabCheckResult({ result, date, rows, onDate, onUse }) {
  return (
    <div className="vision-check">
      {result.date && <div className="vision-heading">
        <span>Collection date · {result.date}</span>
        {date === result.date ? <small>Matches draft</small> :
          <button type="button" className="vision-link" onClick={() => onDate(result.date)}>Use date</button>}
      </div>}
      {result.rows.map((item, i) => {
        const matches = rows.filter(row => row.id === item.id);
        const same = matches.some(row => row.value === item.value && row.unit === item.unit);
        return (
          <div key={i} className="vision-heading">
            <span>{markers[item.id].name} · {item.value} {item.unit}
              {item.range && <small> · Reference: {item.range}</small>}
            </span>
            {same ? <small>Matches draft</small> : matches.length > 1 ?
              <small>Review duplicates below</small> :
              <button type="button" className="vision-link" disabled={!matches.length && rows.length >= 100}
                onClick={() => onUse(item, matches[0])}>
                {matches.length ? `Replace ${matches[0].value} ${matches[0].unit}` : "Add to draft"}
              </button>}
          </div>
        );
      })}
    </div>
  );
}
