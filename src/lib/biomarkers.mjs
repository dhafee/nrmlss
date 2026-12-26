import { markers, compareResult, sampleReport, extractReport } from "./vision.mjs";
import { metrics, modelReadings } from "./health-signals.mjs";

const categories = {
  Cardiovascular: ["hdl", "ldl", "cholesterol", "non-hdl", "apob", "triglycerides"],
  Metabolic: ["hba1c", "glucose", "fasting-glucose", "insulin"],
  Hormones: ["cortisol", "estradiol", "testosterone", "free-testosterone"],
  Inflammation: ["crp", "hs-crp"],
  Kidney: ["creatinine", "egfr", "bun"],
  Liver: ["alt", "ast", "alp", "bilirubin", "albumin"],
  Nutrition: ["vitamin-d", "b12", "ferritin", "iron", "calcium", "magnesium", "sodium", "potassium"],
  Thyroid: ["tsh", "free-t4"],
  "Blood health": ["hemoglobin", "hematocrit", "wbc", "rbc", "platelets", "mcv", "mch", "mchc"],
};

const weekly = {
  sleepHours: "Hours of sleep entered in your daily check-in.",
  restingHr: "Resting heart rate recorded in your daily snapshot, in beats per minute.",
  hrvMs: "Variation in the time between heartbeats, recorded in milliseconds.",
  steps: "Steps entered in your daily check-in.",
  energy: "Your daily energy rating on a scale of 1 to 10.",
};

export const catalog = Object.entries(categories).flatMap(([category, ids]) =>
  ids.map(id => ({ id, category, ...markers[id] }))
).concat(Object.entries(weekly).map(([id, meaning]) => ({
  id, meaning, name: metrics[id].label, category: "Weekly readings", weekly: true,
})));

export function markerHistory(reports, week) {
  const groups = new Map(catalog.map(item => [item.id, []]));
  for (const report of reports) {
    for (const row of report.rows) {
      groups.get(row.id)?.push({ ...row, report, date: report.date });
    }
  }
  for (const row of modelReadings(week, "one")) {
    if (Object.hasOwn(weekly, row.metric)) groups.get(row.metric).push({ ...row, id: row.metric, value: String(row.value) });
  }
  return catalog.map(item => {
    const history = groups.get(item.id).sort((a,b) => b.date.localeCompare(a.date));
    const latest = history[0];
    const ambiguous = latest && history[1]?.date === latest.date;
    const prior = !latest ? null : ambiguous ? { reason: "Multiple results on the latest date" }
      : compareResult(item.weekly ? history.map(row => ({ date: row.date, rows: [row] })) : reports, latest.date, latest);
    // Avoid connecting points across unit changes, inequalities or duplicate collection dates.
    const series = [];
    for (const [index, row] of history.entries()) {
      if (row.unit !== latest.unit || !Number.isFinite(Number(row.value)) || history[index+1]?.date === row.date) break;
      series.unshift(row);
    }
    return { ...item, latest, history, prior, series, ambiguous };
  }).sort((a,b) => Number(!!b.latest) - Number(!!a.latest));
}

// Separate from Vision imports. These examples never enter saved report history.
export function exampleTrends() {
  return [
    ...[false, true].map(second => extractReport([sampleReport(second).text])),
    ...[["2025-08-14",55,113,5.4],["2025-11-14",61,100,5.2]].map(([date,hdl,tg,a1c]) =>
      extractReport([['Collection date: '+date, 'HDL cholesterol '+hdl+' mg/dL',
        'Triglycerides '+tg+' mg/dL','HbA1c '+a1c+' %'].join('\n')]))
  ].map(r => ({ ...r, sample:true, example:true, id:r.date }));
}
