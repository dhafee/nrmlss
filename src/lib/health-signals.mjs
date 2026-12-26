// Dashboard days use UTC, like daily_snapshot.date. Missing readings stay missing.
export function weekDates(endDate) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(endDate);
    day.setUTCDate(day.getUTCDate() - 6 + index);
    return day.toISOString().slice(0, 10);
  });
}

export const checkInFields = {
  sleepHours: { label: "Sleep", unit: "hours", min: 0, max: 24, step: 0.1 },
  energy: { label: "Energy", unit: "/10", min: 1, max: 10, step: 1 },
  steps: { label: "Movement", unit: "steps", min: 0, max: 250000, step: 1 },
};

export const metrics = {
  ...checkInFields,
  readiness: { label: "Readiness", unit: "%" },
  recoveryPercent: { label: "Recovery", unit: "%" },
  sleepScore: { label: "Sleep score", unit: "/100" },
  sleepDebtMinutes: { label: "Sleep debt", unit: "min" },
  restingHr: { label: "Resting HR", unit: "bpm" },
  hrvMs: { label: "HRV", unit: "ms" },
  strain: { label: "Strain", unit: "points" },
};

export const modelProfiles = {
  one: {
    name: "NRML One",
    focus: "Health overview",
    question: "What changed across my recorded days?",
    fields: Object.keys(metrics),
  },
  pulse: {
    name: "NRML Pulse",
    focus: "Sleep & recovery",
    question: "Summarize my sleep and recovery readings.",
    fields: ["sleepHours", "sleepScore", "sleepDebtMinutes", "recoveryPercent", "hrvMs", "restingHr"],
  },
  motion: {
    name: "NRML Motion",
    focus: "Activity",
    question: "How did my movement vary this week?",
    fields: ["steps", "strain"],
  },
};

export function parseCheckIn(input) {
  const result = {};
  for (const [key, { min, max, step }] of Object.entries(checkInFields)) {
    const raw = input?.[key];
    if (raw == null || raw === "") continue;
    if (typeof raw !== "string" || !/^\d+(\.\d+)?$/.test(raw)) return null;
    const value = Number(raw);
    if (value < min || value > max || !Number.isInteger(value * (step === 1 ? 1 : 10))) return null;
    result[key] = value;
  }
  return Object.keys(result).length ? result : null;
}

export function buildWeek(snapshots, endDate) {
  return weekDates(endDate).map(date => {
    const row = snapshots.find(item => item.date === date);
    const values = {};
    for (const key of Object.keys(metrics)) {
      const value = key in checkInFields ? row?.meta?.checkIn?.[key] : row?.[key];
      if (Number.isFinite(value)) values[key] = value;
    }
    return { date, values };
  });
}

export function sourceLabel(key) {
  return key in checkInFields ? "Self-reported" : "Daily snapshot";
}

export function modelReadings(week, model) {
  return modelProfiles[model].fields.flatMap(key =>
    week.filter(day => day.values[key] != null).map(day => ({
      date: day.date,
      metric: key,
      value: day.values[key],
      unit: metrics[key].unit,
      source: sourceLabel(key),
    }))
  );
}

export function average(values) {
  if (!values.length) return null;
  return Number((values.reduce((sum, n) => sum + n, 0) / values.length).toFixed(1));
}
