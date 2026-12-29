import test from "node:test";
import assert from "node:assert/strict";
import { answerFromLibrary, answerFromSelection, coverageRows, findPlaces, places } from "../src/lib/atlas.mjs";

test("Accra heat questions stay with the Accra heat record", () => {
  const found = findPlaces("How does afternoon heat relate to outdoor steps in Accra?");
  assert.equal(found[0].id, "accra-heat-steps");
  const answer = answerFromLibrary("How does afternoon heat relate to outdoor steps in Accra?");
  assert.match(answer.summary, /n=40/);
  assert.match(answer.summary, /33 C/);
  assert.match(answer.summary, /sample records/);
  assert.doesNotMatch(answer.summary, /n=999/);
});

test("coverage questions return places with missing environmental days", () => {
  const found = findPlaces("Where is environmental coverage sparse?");
  assert.ok(found.every(place => place.coverage.heatDays < 7 || place.coverage.airDays < 7));
  assert.ok(found.some(place => place.id === "savannah-coverage"));
  const rows = coverageRows(found);
  assert.equal(rows.find(row => row.id === "savannah-coverage").air, "0 of 7 days");
});

test("compare questions return the two named regions", () => {
  const found = findPlaces("Compare Accra heat and Tamale sleep");
  assert.deepEqual(found.map(place => place.id), ["accra-heat-steps", "tamale-dry-sleep"]);
});

test("seasonal Accra questions return dry and rainy sleep records", () => {
  const found = findPlaces("How does sleep change between dry and rainy seasons in Accra?");
  assert.deepEqual(found.map(place => place.id).sort(), ["accra-air-sleep", "accra-rain-sleep"]);
});

test("compare Accra and Kumasi returns one place from each region", () => {
  const found = findPlaces("Compare Accra and Kumasi mobility");
  assert.equal(found.length, 2);
  assert.deepEqual(found.map(place => place.region).sort(), ["Ashanti", "Greater Accra"]);
});

test("heat and air activity questions stay with Accra environmental records", () => {
  const found = findPlaces("Pair daily activity with local heat and air quality");
  assert.ok(found.some(place => place.id === "accra-heat-steps"));
  assert.ok(found.every(place => place.region === "Greater Accra"));
});

test("unrelated questions do not invent places", () => {
  assert.deepEqual(findPlaces("quantum basket weaving"), []);
  assert.match(answerFromLibrary("quantum basket weaving").summary, /No sample place/);
});

test("model passage IDs can only cite library text", () => {
  const answer = answerFromSelection("accra heat", ["accra-heat-steps-1", "not-a-passage"]);
  assert.equal(answer.fallback, false);
  assert.equal(answer.sources.length, 1);
  assert.equal(answer.sources[0].text, places[0].passages[0].text);
});
