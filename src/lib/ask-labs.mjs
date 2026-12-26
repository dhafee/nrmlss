import { compareResult, extractReport, markers } from "./vision.mjs";
import { safetyResponse } from "./ask-nrml.mjs";

const measurement = ({ value, unit }) => `${value}${unit === "%" ? "" : " "}${unit}`;

export async function answerLabQuestion({ current, reports }, question, previous, select) {
  const warning = safetyResponse(question);
  if (warning) return { question, summary: warning, safety: true };
  const available = [...new Set(current.rows.map(row => row.id))];
  const named = extractReport([question]).terms.filter(key => Object.hasOwn(markers, key));
  const overview = /summari[sz]e|overview|all (my )?(results|tests)|what changed|compare (my )?(results|reports)/i.test(question);
  let keys = named.length ? named : overview ? available : [];
  if (!keys.length && /\b(it|that|those|them)\b/i.test(question)) keys = previous?.keys || [];
  let fallback = false;
  if (!keys.length) {
    const selected = await select(available).catch(() => null);
    fallback = !selected;
    keys = selected || [];
  }
  const rows = current.rows.filter(row => keys.includes(row.id));
  if (!rows.length) {
    return { question, fallback, summary: named.length
      ? "That test isn’t in the selected report. Choose another report in Labs."
      : "Try naming a test from this report, or ask “What changed?”" };
  }
  const sources = [];
  const summary = rows.map(row => {
    const marker = markers[row.id];
    const prior = compareResult(reports, current.date, row);
    sources.push({ ...row, date: current.date });
    let line = `${marker.name}: ${measurement(row)} on ${current.date}.`;
    if (prior?.date) {
      sources.push({ ...prior, id: row.id });
      line += ` Previously ${measurement(prior)} on ${prior.date}.`;
    }
    if (!prior) line += " No earlier result available.";
    else if (prior.reason) line += ` No numeric comparison: ${prior.reason.toLowerCase()}.`;
    else if (!prior.change) line += " Unchanged.";
    else line += ` ${prior.change > 0 ? "Up" : "Down"} ${Math.abs(prior.change)} ${row.unit === "%" ? "percentage points" : row.unit}.`;
    return overview && !named.length ? line : `${line}\n${marker.meaning}`;
  });
  return { question, summary: summary.join("\n\n"), sources, keys: rows.map(row => row.id) };
}
