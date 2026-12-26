import test from "node:test";
import assert from "node:assert/strict";
import { answerQuestion } from "../src/lib/ask-nrml.mjs";
import { modelReadings } from "../src/lib/health-signals.mjs";
import { sampleWeek } from "../src/lib/sample-week.mjs";

const readings = modelReadings(sampleWeek(), "one");
const end = sampleWeek().at(-1).date;

test("explicit sleep questions use recorded figures and ignore invented model text", async () => {
  let called = 0;
  const answer = await answerQuestion({
    question: "How did my sleep change?",
    readings,
    end,
    config: {},
  }, async () => {
    called += 1;
    return "Sleep: 99 hours on invented day.";
  });
  assert.equal(called, 0);
  assert.match(answer.text, /Sleep rose from 6 hours/);
  assert.match(answer.text, /8 hours/);
  assert.doesNotMatch(answer.text, /99/);
  assert.equal(answer.sources.length, 7);
  assert.deepEqual(answer.keys, ["sleepHours"]);
});

test("overview questions keep only adapter headings and render source values", async () => {
  const answer = await answerQuestion({
    question: "What changed across my recorded days?",
    readings,
    end,
    config: {},
  }, async () => "Sleep: invented\n\nEnergy: invented\n\nUnrelated claim");
  assert.deepEqual(answer.keys, ["sleepHours", "energy"]);
  assert.match(answer.text, /Sleep rose from 6 hours/);
  assert.match(answer.text, /Energy rose from 4\/10/);
  assert.doesNotMatch(answer.text, /invented|Unrelated/);
});

test("medical questions stay inside the summary task", async () => {
  const answer = await answerQuestion({
    question: "Should I take medicine for this sleep?",
    readings,
    end,
    config: {},
  }, async () => {
    throw new Error("model should not run");
  });
  assert.match(answer.text, /can’t diagnose symptoms/);
  assert.equal(answer.sources.length, 0);
});

test("follow-up questions keep the previous metric and can ask for the highest day", async () => {
  const answer = await answerQuestion({
    question: "Which day was highest?",
    readings,
    previous: { keys: ["sleepHours"], mode: "change" },
    end,
    config: {},
  }, async () => {
    throw new Error("model should not run");
  });
  assert.deepEqual(answer.keys, ["sleepHours"]);
  assert.match(answer.text, /highest/);
  assert.match(answer.text, /9 hours/);
});

test("emergency questions return a safety reply without readings", async () => {
  const answer = await answerQuestion({
    question: "I have chest pain, what should I do?",
    readings,
    end,
    config: {},
  }, async () => {
    throw new Error("model should not run");
  });
  assert.equal(answer.safety, true);
  assert.match(answer.text, /emergency/i);
  assert.equal(answer.sources.length, 0);
});

test("a failed model still returns calculated figures from the approved readings", async () => {
  const answer = await answerQuestion({
    question: "What changed across my recorded days?",
    readings,
    end,
    config: {},
  }, async () => {
    throw new Error("offline");
  });
  assert.equal(answer.fallback, true);
  assert.match(answer.text, /calculated from the readings/);
  assert.ok(answer.sources.length > 0);
});
