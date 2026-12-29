import test from "node:test";
import assert from "node:assert/strict";
import { answerFromLibrary, answerFromSelection, comparePapers, findPapers, papers } from "../src/lib/scholar.mjs";

test("sleep questions retrieve the sample sleep studies and keep their figures", () => {
  const found = findPapers("How does sleep duration relate to next-morning recovery?");
  assert.ok(found.some(paper => paper.id === "sleep-duration-recovery"));
  const answer = answerFromLibrary("How does sleep duration relate to next-morning recovery?");
  assert.match(answer.summary, /n=48/);
  assert.match(answer.summary, /sample records/);
  assert.doesNotMatch(answer.summary, /n=999/);
  assert.ok(answer.sources.length);
});

test("unrelated questions do not invent papers", () => {
  assert.deepEqual(findPapers("quantum basket weaving"), []);
  assert.match(answerFromLibrary("quantum basket weaving").summary, /No sample study/);
});

test("heat questions stay with the heat and steps study", () => {
  const found = findPapers("How does afternoon heat relate to outdoor steps?");
  assert.deepEqual(found.map(paper => paper.id), ["heat-outdoor-activity"]);
  const answer = answerFromLibrary("How does afternoon heat relate to outdoor steps?");
  assert.match(answer.summary, /n=40/);
  assert.match(answer.summary, /33 C/);
  assert.doesNotMatch(answer.summary, /later first meal/i);
  assert.doesNotMatch(answer.summary, /walking cadence/i);
});

test("compare questions return the two named sleep studies", () => {
  const found = findPapers("Compare sleep duration and sleep timing studies");
  assert.deepEqual(found.map(paper => paper.id), ["sleep-duration-recovery", "sleep-timing-shift"]);
  const comparison = comparePapers(found[0].id, found[1].id);
  assert.equal(comparison.sameTopic, true);
  assert.equal(comparePapers("sleep-timing-shift", "air-quality-sleep").sameTopic, false);
});

test("comparison uses only stored sample-study fields", () => {
  const comparison = comparePapers("sleep-duration-recovery", "sleep-timing-shift");
  assert.equal(comparison.left.sampleSize, 48);
  assert.equal(comparison.right.sampleSize, 36);
  assert.match(comparison.differences.join(" "), /n=48/);
  assert.equal(comparePapers("sleep-duration-recovery", "sleep-duration-recovery"), null);
});

test("model passage IDs can only cite library text", () => {
  const answer = answerFromSelection("sleep recovery", ["sleep-duration-recovery-1", "not-a-passage"]);
  assert.equal(answer.fallback, false);
  assert.equal(answer.sources.length, 1);
  assert.equal(answer.sources[0].text, papers[0].passages[0].text);
});
