import test from "node:test";
import assert from "node:assert/strict";
import {
  alignSegments, analyzePcm, compareAcoustics, findSegments, markerAnswer, speakingRate, visitSummary,
} from "../src/lib/audio-analysis.mjs";

function tone(seconds, hz, sampleRate = 16000, amplitude = 9000) {
  const length = Math.round(seconds * sampleRate);
  return Int16Array.from({ length }, (_, i) => Math.round(Math.sin(2 * Math.PI * hz * i / sampleRate) * amplitude));
}

function silence(seconds, sampleRate = 16000) {
  return new Int16Array(Math.round(seconds * sampleRate));
}

function concat(...parts) {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Int16Array(length);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

test("acoustic analysis finds pauses and a stable pitch", () => {
  const pcm = concat(silence(0.3), tone(0.8, 180), silence(0.4), tone(0.8, 180), silence(0.2));
  const analysis = analyzePcm(pcm);
  assert.ok(analysis.duration > 2.4);
  assert.ok(analysis.pauseCount >= 1);
  assert.ok(analysis.longestPause >= 0.3);
  assert.ok(Math.abs(analysis.medianPitchHz - 180) < 20);
  assert.ok(analysis.voicedSeconds > 1.2);
});

test("timed segments stay inside the clip and keep transcript wording", () => {
  const pcm = concat(silence(0.2), tone(1.2, 160), silence(0.3), tone(1.2, 160));
  const analysis = analyzePcm(pcm);
  const segments = alignSegments("I slept for six hours. I walked after breakfast.", analysis);
  assert.equal(segments.length, 2);
  assert.equal(segments[0].text, "I slept for six hours.");
  assert.ok(segments[0].start >= 0);
  assert.ok(segments[1].end <= analysis.duration + 0.01);
  assert.ok(segments[1].start >= segments[0].start);
});

test("time-marker lookup uses transcript words only", () => {
  const segments = [
    { id: 1, text: "I slept for six hours.", start: 0.2, end: 1.4 },
    { id: 2, text: "I walked after breakfast.", start: 1.8, end: 3.1 },
  ];
  assert.deepEqual(findSegments("When was sleep mentioned?", segments).map(item => item.id), [1]);
  const answer = markerAnswer("When was walking mentioned?", segments);
  assert.match(answer.summary, /walked after breakfast/);
  assert.doesNotMatch(answer.summary, /slept/);
  assert.equal(markerAnswer("quantum basket weaving", segments).markers.length, 0);
});

test("visit summary groups only phrases that appear in the transcript", () => {
  const segments = alignSegments(
    "I slept for six hours and woke up twice. Energy was low this morning. I walked after breakfast. Can we review sleep this week?",
    { duration: 8, voiced: [{ start: 0, end: 8 }] },
  );
  const summary = visitSummary(segments);
  assert.deepEqual(summary.groups.map(group => group.id), ["sleep", "energy", "movement", "follow-up"]);
  assert.deepEqual(summary.followUps, ["Sleep", "Energy", "Movement", "Follow-up"]);
  assert.match(summary.review, /recording/);
  assert.equal(speakingRate(segments.map(item => item.text).join(" "), { voicedSeconds: 6 }) > 0, true);
});

test("acoustic comparison reports stored figures from both clips", () => {
  const current = analyzePcm(concat(tone(1, 200), silence(0.4), tone(1, 200)));
  const previous = analyzePcm(tone(1.5, 140));
  const rows = compareAcoustics(current, previous);
  assert.equal(rows.find(row => row.label === "Pauses").current, String(current.pauseCount));
  assert.match(rows.find(row => row.label === "Median pitch").previous, /Hz|Not estimated/);
});
