import { weekDates, modelProfiles } from "./health-signals.mjs";

export const sampleQuestions = [
  modelProfiles.one.question,
  "How did my sleep change?",
  "How did my energy change?",
  "How did my step count change?",
];

export const askPrompts = [
  "Summarize my week",
  "How did my sleep change?",
  "Which day had the most steps?",
  "What about my energy?",
];

export function sampleWeek() {
  const dates = weekDates(new Date().toISOString().slice(0, 10));
  return dates.map((date, i) => ({
    date,
    values: {
      sleepHours: [6, 7, 8, 6.5, 7, 9, 8][i],
      energy: [4, 6, 8, 5, 7, 9, 8][i],
      steps: [4200, 6500, 8100, 5300, 7200, 9100, 5800][i],
    },
  }));
}
