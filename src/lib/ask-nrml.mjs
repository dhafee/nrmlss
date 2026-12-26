import { metrics, average } from "./health-signals.mjs";

const topics = {
  sleepScore: /sleep score/i, sleepDebtMinutes: /sleep debt/i,
  sleepHours: /\b(sleep(?! score| debt)|slept|sleeping|nights?|rested)\b/i,
  energy: /\b(energy|tired|fatigue)\b/i, steps: /\b(steps?|walk\w*|movement|activity|active)\b/i,
  readiness: /readiness/i, recoveryPercent: /recover/i,
  hrvMs: /\bhrv\b|variability/i, restingHr: /heart rate(?! variability)|\bpulse\b|\brhr\b/i,
  strain: /strain/i,
};
const labels = { steps: "Step count", restingHr: "Resting heart rate", hrvMs: "Heart rate variability" };
const name = key => labels[key] || metrics[key].label;
const dayName = date => new Date(date).toLocaleDateString("en-US", { weekday:"short", month:"short", day:"numeric", timeZone:"UTC" });
const fmt = (value, unit) => value.toLocaleString("en-US") + (/^[%/]/.test(unit) ? "" : " ") + unit;
const read = row => fmt(row.value, row.unit);
const noAdvice = "I can describe your recorded measurements, but I can’t diagnose symptoms or recommend treatment. Please discuss medical concerns with a qualified clinician.";

function intent(q, previous) {
  if (/highest|most|peak|max\w*|best|longest/i.test(q)) return "high";
  if (/lowest|least|minim\w*|worst|shortest/i.test(q)) return "low";
  if (/average|mean\b/i.test(q)) return "average";
  if (/total|sum\b/i.test(q)) return "total";
  if (/latest|last reading|most recent/i.test(q)) return "latest";
  if (/first|earliest/i.test(q)) return "first";
  if (/^\s*(and|what about|how about)\b/i.test(q)) return previous || "change";
  return "change";
}

function describe(key, rows, mode, question, end) {
  const values = rows.map(r => r.value);
  const title = name(key);
  const first = rows[0], last = rows.at(-1);
  const count = rows.length === 1 ? "1 recorded day" : rows.length + " recorded days";
  const weekday = question.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i)?.[0];
  const relative = question.match(/\b(today|yesterday)\b/i)?.[0].toLowerCase();
  const specific = question.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
  if (weekday || relative || specific) {
    const target = specific || (relative && new Date(Date.parse(end) - (relative === "yesterday" ? 86400000 : 0)).toISOString().slice(0,10));
    const row = rows.find(r => target ? r.date === target : dayName(r.date).slice(0,3).toLowerCase() === weekday.slice(0,3).toLowerCase());
    return row ? title + " on " + dayName(row.date) + " was " + read(row) + "." : "No " + title.toLowerCase() + " entry for that day in this week.";
  }
  if (mode === "total") {
    return ["steps","sleepHours"].includes(key)
      ? title + " totaled " + fmt(Number(values.reduce((a,b)=>a+b,0).toFixed(2)), first.unit) + " across " + count + "."
      : title + " is a score or measurement, so a total would be misleading.";
  }
  if (mode === "average") return title + " averaged " + fmt(average(values), first.unit) + " across " + count + ".";
  if (mode === "first" || mode === "latest") {
    const row = mode === "first" ? first : last;
    return title + " · " + mode + " entry was " + read(row) + " on " + dayName(row.date) + ".";
  }
  if (rows.length === 1) return title + " was " + read(first) + " on " + dayName(first.date) + ". One entry isn’t enough to compare days.";
  if (mode === "high" || mode === "low") {
    const n = mode === "high" ? Math.max(...values) : Math.min(...values);
    const days = rows.filter(r => r.value === n).map(r => dayName(r.date));
    return title + " was " + (mode === "high" ? "highest" : "lowest") + " at " + fmt(n,first.unit) + " on " + days.join(" · ") + ".";
  }
  return title + " " + (last.value > first.value ? "rose" : last.value < first.value ? "fell" : "had the same value") +
    " from " + read(first) + " on " + dayName(first.date) + " to " + read(last) + " on " + dayName(last.date) +
    ". The average was " + fmt(average(values),first.unit) + " across " + count + ".";
}

function heading(key) {
  return (key === "steps" ? "Movement" : name(key)) + ":";
}

function renderAnswer(keys, readings, mode, question, end, missing, fallback = false) {
  const sources = readings.filter(r => keys.includes(r.metric));
  const lines = keys.map(key => describe(key, sources.filter(r => r.metric === key), mode, question, end));
  if (missing.length) lines.push("No entries for " + missing.map(name).join(", ") + ".");
  if (fallback) lines.push("These figures were calculated from the readings shown here.");
  return { text: lines.join("\n\n"), keys, sources, mode, fallback, safety: false };
}

export function safetyResponse(question) {
  if (/suicid|self.harm|kill myself|chest pain|can.t breathe|trouble breathing|overdose/i.test(question))
    return "I can’t assess an emergency. If you may be in immediate danger, contact local emergency services now and ask someone nearby for help.";
  if (/diagnos|medicin|medicat|dose|dosage|treat|prescri|disease|symptom|should i|is it safe|is this normal|pain|cause|why\b|\badvice\b/i.test(question)) return noAdvice;
}

export async function answerQuestion({ question, readings, previous, end, config, model = "one" }, select) {
  const reply = (text, safety = false) => ({ text, sources: [], keys: [], mode: "change", safety });
  const warning = safetyResponse(question);
  if (warning) return reply(warning, true);
  if (/last week|last month|previous week|this month|last year/i.test(question)) return reply("I only have the seven days shown here. I can’t compare them with earlier weeks.");
  const explicit = Object.keys(topics).filter(key => topics[key].test(question));
  const prior = previous?.keys?.filter(k => Object.hasOwn(metrics, k)) || [];
  const overview = /overview|all metrics|summarize my week|across my recorded/i.test(question);
  const follow = !explicit.length && prior.length && (!overview || /which day|what about|how about|highest|lowest|average|total|latest/i.test(question));
  const focus = explicit.length ? explicit : follow ? prior : [];
  const available = [...new Set(readings.map(r => r.metric))];
  const missing = focus.filter(k => !available.includes(k));
  if (missing.length && missing.length === focus.length) return reply("No entries for " + missing.map(name).join(", ") + " in the current week.");
  const mode = intent(question, previous?.mode);
  const focused = focus.filter(k => available.includes(k));
  // Explicit metric questions can be answered from the approved readings alone.
  if (focused.length) return renderAnswer(focused, readings, mode, question, end, missing);
  // Only the preceding topic is carried forward. No earlier messages go to inference.
  const prompt = follow ? ("About " + prior.map(name).join(", ") + ": " + question).slice(0, 500) : question;
  let summary;
  try {
    summary = await select(config, model, prompt, readings);
  } catch {
    return renderAnswer(available, readings, mode, question, end, missing, true);
  }
  // Use only recognized headings from the adapter. Never render model-supplied numbers or prose.
  const selected = available.filter(key => summary.split("\n").some(line => line.startsWith(heading(key))));
  if (!selected.length) return reply("I can help with this week’s readings. Try asking which day had the most steps.");
  return renderAnswer(selected, readings, mode, question, end, missing);
}
