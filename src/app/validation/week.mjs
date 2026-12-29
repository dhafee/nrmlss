import { average, buildWeek, modelReadings } from "../../lib/health-signals.mjs";

export const nights = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const hours = [4, 5, 6, 7, 8, 9, 10];

export function runWeek(mask) {
  const entries = hours.map((sleepHours, i) => ({
    date: "2026-12-" + (21 + i), meta: { checkIn: { sleepHours } }
  })).filter((_, i) => mask & (1 << i));
  const readings = modelReadings(buildWeek(entries, "2026-12-27"), "one");
  const actual = average(readings.map(r => r.value));
  const total = entries.reduce((sum, row) => sum + row.meta.checkIn.sleepHours, 0);
  const expected = entries.length ? Math.round(total * 10 / entries.length) / 10 : null;
  const matches = entries.length === readings.length && entries.every((row, i) =>
    row.date === readings[i].date && row.meta.checkIn.sleepHours === readings[i].value
  );
  return { mask, count: entries.length, expected, actual, pass: matches && expected === actual };
}

export function report() {
  const rows = Array.from({ length: 128 }, (_, mask) => runWeek(mask));
  const csv = [
    [...nights, "Nights recorded", "Expected mean (h)", "Actual mean (h)", "Dates, values and mean match"],
    ...rows.map(row => [...hours.map((h, i) => row.mask & (1 << i) ? h : ""),
      row.count, row.expected, row.actual, row.pass ? "Pass" : "Fail"])
  ].map(row => row.join(",")).join("\r\n");
  return { passed: rows.filter(row => row.pass).length, csv };
}
