import test from "node:test";
import assert from "node:assert/strict";
import { searchAtlas, searchScholar } from "../src/lib/live-research.mjs";

const json = data => ({ ok: true, json: async () => data });
const records = async url => {
  assert.equal(url.hostname, "www.ebi.ac.uk");
  assert.match(url.searchParams.get("query"), /TITLE_ABS:"sleep"/);
  return json({ resultList: { result: ["24", "72", "invalid"].map(pmid => ({
    pmid, title: "Study " + pmid, abstractText: "<i>Abstract</i> " + pmid,
  })) } });
};

test("Scholar only accepts known citation indexes from the model", async () => {
  const result = await searchScholar("sleep", async () => ({ ids: [2] }), records);
  assert.equal(result.papers[0].url, "https://pubmed.ncbi.nlm.nih.gov/72/");
  assert.equal(result.papers.length, 2);
  assert.match(result.summary, /Abstract 72/);
  const invalid = await searchScholar("sleep", async () => ({ ids: [9] }), records);
  assert.equal(invalid.fallback, true);
  assert.equal(invalid.papers[0].id, "24");
});

test("Scholar bounds the local prompt without truncating displayed titles or excerpts", async () => {
  const title = "Long paper title ".repeat(18).trim();
  const abstractText = "Detailed findings ".repeat(10).trim();
  const result = Array.from({ length: 6 }, (_, i) => ({ pmid: String(i + 1), title, abstractText }));
  let prompt;
  const answer = await searchScholar("sleep", async (_, passages) => {
    prompt = passages;
    return { ids: [3] };
  }, async () => json({ resultList: { result } }));
  assert.deepEqual(prompt.map(p => p.length), [90, 90, 90, 90]);
  assert.equal(answer.papers[0].id, "3");
  assert.equal(answer.papers[0].title, title);
  assert.equal(answer.papers[0].text, abstractText);
});

test("Scholar differentiates no matches from a provider failure", async () => {
  const empty = await searchScholar("sleep", null, async () => json({ resultList: { result: [] } }));
  assert.deepEqual(empty.papers, []);
  assert.ok((await searchScholar("sleep", null, async () => ({ ok: false }))).error);
});

test("Unsupported cities and obvious personal queries make no requests", async () => {
  let calls = 0;
  const request = async () => { calls++; };
  assert.ok((await searchScholar("my sleep a@example.com", null, request)).error);
  assert.ok((await searchAtlas("Unknown city", null, request)).error);
  assert.equal(calls, 0);
});

test("Atlas keeps zero readings, partial availability and actual day counts", async () => {
  const calls = [];
  const result = await searchAtlas("Accra and Lagos weather", null, async url => {
    calls.push(url.href);
    if (url.hostname.includes("air-quality") || url.searchParams.get("latitude") === "6.52") throw Error();
    return json({ current: { time: "2026-05-03T12:00", temperature_2m: 0, relative_humidity_2m: 0 },
      daily: { time: ["2026-05-01", "2026-05-02", "2026-05-03"], temperature_2m_max: [0,null,44] } });
  });
  assert.ok(calls.every(url => !/Accra|Lagos/.test(url)));
  assert.equal(calls.length, 4);
  assert.match(result.summary, /Unavailable: Lagos/);
  assert.match(result.places[0].heat, /0 °C/);
  assert.match(result.places[0].pollution, /unavailable/);
  assert.equal(result.coverage[0].heat, 1);
  assert.equal(result.coverage[0].air, 0);
});

test("No environmental records are fabricated during an outage", async () => {
  const result = await searchAtlas("Abuja", null, async () => ({ ok: false }));
  assert.ok(result.error);
  assert.equal(result.places, undefined);
});

test("Atlas charts use completed local dates and average only reported hours, including zero", async () => {
  const result = await searchAtlas("Air quality in Lagos", null, async url => {
    if (!url.hostname.includes("air-quality")) throw Error();
    return json({
      current: { time: "2026-01-02T02:00", pm2_5: 0 },
      hourly: {
        time: ["2025-12-31T23:00", "2026-01-01T01:00", "2026-01-01T02:00", "2026-01-01T03:00", "2026-01-02T00:00"],
        pm2_5: [null, 0, null, 12, 55],
      },
    });
  });
  assert.equal(result.airFirst, true);
  const [city] = result.places;
  assert.equal(city.pm, 0);
  assert.equal(city.temperature, null);
  assert.equal(city.week.length, 7);
  assert.equal(city.week[0].date, "2025-12-26");
  assert.equal(city.week[5].pm, null);
  assert.deepEqual(city.week[6], { date: "2026-01-01", high: null, pm: 6, hours: 2 });
  assert.equal(city.coverage.air, 1);
});
