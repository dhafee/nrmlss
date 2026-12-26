import test from "node:test";
import assert from "node:assert/strict";
import { average, buildWeek, modelReadings, parseCheckIn, weekDates } from "../src/lib/health-signals.mjs";
import { gatewayConfig, requestSummary } from "../src/lib/nrml-gateway.mjs";

test("the seven-day UTC window includes leap day, gaps and genuine zeros", () => {
  assert.equal(weekDates("2024-03-05")[0], "2024-02-28");
  const week = buildWeek([
    { date: "2024-02-27", readiness: 50 },
    { date: "2024-02-29", meta: { checkIn: { steps: 0 } } },
    { date: "2024-03-06", readiness: 70 },
  ], "2024-03-05");
  assert.equal(week.length, 7);
  assert.deepEqual(week[6].values, {});
  assert.deepEqual(modelReadings(week, "one"), [
    { date: "2024-02-29", metric: "steps", value: 0, unit: "steps", source: "Self-reported" },
  ]);
  assert.equal(average([]), null);
  assert.equal(average([0, 1, 3]), 1.3);
});

test("check-ins accept partial manual input without allowing snapshot fields", () => {
  assert.deepEqual(parseCheckIn({ sleepHours: "7.5", steps: "0", energy: "", readiness: "90" }),
    { sleepHours: 7.5, steps: 0 });
  for (const input of [{}, { energy: "11" }, { energy: "0" }, { steps: "3.1" },
    { sleepHours: "24.1" }, { sleepHours: "-1" }, { steps: " " }, { energy: ["7"] }]) {
    assert.equal(parseCheckIn(input), null);
  }
});

const week = buildWeek([{
  date: "2026-12-24", userId: "secret", restingHr: 56, hrvMs: 60, strain: 7,
  meta: { checkIn: { energy: 5, sleepHours: 8, steps: 2000 }, notes: "private" },
}], "2026-12-25");

test("each model gets its own dated allowlist, without account details or metadata", () => {
  const keys = id => modelReadings(week, id).map(item => item.metric);
  assert.deepEqual(keys("motion"), ["steps", "strain"]);
  assert.deepEqual(keys("pulse"), ["sleepHours", "hrvMs", "restingHr"]);
  assert.deepEqual(keys("one"), ["sleepHours", "energy", "steps", "restingHr", "hrvMs", "strain"]);
  assert.doesNotMatch(JSON.stringify(modelReadings(week, "one")), /private|secret/);
});

const env = { NRML_MODELS: "motion,unknown", NRML_GATEWAY_URL: "https://gateway.invalid/summary", NRML_API_KEY: "test" };
test("gateway requires explicit configuration and rejects insecure remote destinations", () => {
  assert.equal(gatewayConfig({}), null);
  assert.equal(gatewayConfig({ ...env, NRML_API_KEY: "" }), null);
  assert.equal(gatewayConfig({ ...env, NRML_GATEWAY_URL: "http://gateway.invalid" }), null);
  assert.deepEqual(gatewayConfig(env).models, ["motion"]);
});

test("gateway refuses unsupported models, empty readings and mismatched responses", async t => {
  const config = gatewayConfig(env);
  const rows = modelReadings(week, "motion");
  const fetchMock = t.mock.method(globalThis, "fetch", async (_, options) => {
    assert.equal(options.redirect, "error");
    assert.equal(options.cache, "no-store");
    assert.deepEqual(JSON.parse(options.body), {
      version: 1, task: "summarize_readings", model: "motion", question: "Compare", readings: rows,
    });
    return Response.json({ model: "pulse", summary: "wrong model" });
  });
  await assert.rejects(requestSummary(config, "pulse", "Compare", rows));
  await assert.rejects(requestSummary(config, "motion", "Compare", []));
  assert.equal(fetchMock.mock.callCount(), 0);
  await assert.rejects(requestSummary(config, "motion", "Compare", rows), /Invalid gateway response/);
  fetchMock.mock.mockImplementation(async () => Response.json({ model: "motion", summary: "OK" }));
  assert.equal(await requestSummary(config, "motion", "Compare", rows), "OK");
});
