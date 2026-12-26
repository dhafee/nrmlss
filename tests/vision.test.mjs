import test from "node:test";
import assert from "node:assert/strict";
import { anatomyRegions, cleanReading, combineReadings, compareResult, extractReport, glossary, labSuggestions, mapAnatomyBox, reviewedReport, sampleReport } from "../src/lib/vision.mjs";
import { answerLabQuestion } from "../src/lib/ask-labs.mjs";
import { localVisionEnabled, requestVision } from "../src/lib/nrml-gateway.mjs";
import { pageLines, readReport } from "../src/lib/vision-reader.mjs";

const glucose = { id: "glucose", value: "91", unit: "mg/dL", page: 1 };
const baseline = { date: "2024-01-12", rows: [glucose] };

test("MedGemma supplies draft suggestions only, never prose, mismatched units or stored ranges", () => {
  const draft = labSuggestions(`Collection date: 2024-01-12
Glucose | 91 | mg/dL | 70 - 99
TSH | <0.02 | mIU/L | 0.4–4.5
Previous Glucose | 75 | mg/dL | -
LDL | 100 | 104 | mg/dL | <100
Glucose | 92 97 | mg/dL | 70-99
Glucose | 92 mmol/L | mg/dL | 70-99
HbA1c | 4.0-5.6 | % | -
HbA1c | 91 | mg/dL | -
Invented | 77 | % | -
Some advice`, 1);
  assert.deepEqual(draft.rows, [
    { ...glucose, range: "70-99" },
    { id: "tsh", value: "<0.02", unit: "mIU/L", page: 1, range: "0.4-4.5" },
  ]);
  assert.deepEqual(reviewedReport(draft).rows[0], glucose);
  assert.equal(labSuggestions("Collection date: 2024-01-01\nCollection date: 2024-01-02", 2).date, "");
  assert.equal(labSuggestions("Glucose | 91 | mg/dL | arbitrary text", 2).rows[0].range, "");
  const inline = labSuggestions("Collection date: 2025-03-11\nGlucose | 91 mg/dL | mg/dL | 70-99\nTSH | <0.02 mIU/L | mIU/L | 0.4-4.5", 1);
  assert.equal(inline.date, "2025-03-11");
  assert.deepEqual(inline.rows, draft.rows);
});

test("combined review keeps the local reading first and retains browser-only or conflicting values", () => {
  const browser = [
    { id: "hdl", value: "52", unit: "mg/dL", page: 1, source: "HDL cholesterol 52 mg/dL" },
    { id: "triglycerides", value: "120", unit: "mg/dL", page: 1, source: "Triglycerides 120 mg/dL" },
    { id: "hba1c", value: "5.4", unit: "%", page: 1, source: "HbA1c 5.4 %" },
  ];
  const local = [
    { id: "triglycerides", value: "118", unit: "mg/dL", page: 1, range: "" },
    { id: "hdl", value: "52", unit: "mg/dL", page: 1, range: "" },
    { id: "glucose", value: "91", unit: "mg/dL", page: 1, range: "70-99" },
  ];
  const rows = combineReadings(browser, local);
  assert.deepEqual(rows.map(row => row.id), ["triglycerides", "hdl", "glucose", "hba1c"]);
  assert.equal(rows[0].value, "118");
  assert.deepEqual(rows[0].browser, { value: "120", unit: "mg/dL", page: 1, source: "Triglycerides 120 mg/dL" });
  assert.equal(rows[1].browser, null);
  assert.equal(rows[1].source, "HDL cholesterol 52 mg/dL");
  assert.equal(rows[2].source, "Local reading");
  assert.equal(rows[3].value, "5.4");
});

test("lab chat compares only confirmed measurements and never uses generated figures", async () => {
  const reports = [true, false].map(second => extractReport([sampleReport(second).text]));
  const context = { current: reports[0], reports };
  const explicit = await answerLabQuestion(context, "What changed for HbA1c?", null, assert.fail);
  assert.match(explicit.summary, /Down 0.1 percentage points/);
  assert.deepEqual(explicit.sources.map(row => row.value), ["5.3", "5.4"]);
  const indirect = await answerLabQuestion(context, "What measures longer term blood sugar?", null,
    async keys => { assert.deepEqual(keys, ["hdl", "triglycerides", "hba1c"]); return ["hba1c", "invented"]; });
  assert.match(indirect.summary, /two to three months/);
  assert.equal(indirect.sources.length, 2);
  assert.equal((await answerLabQuestion(context, "Should I change my dose?", null, assert.fail)).safety, true);
  assert.equal((await answerLabQuestion(context, "Unknown", null, async () => null)).fallback, true);
  const limited = { ...glucose, value: "<91" };
  const answer = await answerLabQuestion({ current: { rows: [limited], date: "2025-01-01" }, reports: [baseline] },
    "Compare glucose", null, assert.fail);
  assert.match(answer.summary, /No numeric comparison/);
});

test("medical image readings stay plain text and reject empty or oversized output", () => {
  assert.equal(cleanReading("  **Image type**\nchest radiograph\nVisible findings: clear  "),
    "Image type\nchest radiograph\nVisible findings: clear");
  assert.equal(cleanReading("\u0000hidden"), "hidden");
  assert.equal(cleanReading("   "), "");
  assert.equal(cleanReading("x".repeat(4001)), "");
  assert.equal(cleanReading(null), "");
});

test("anatomy boxes stay on known structures and map back from a square pad", () => {
  assert.deepEqual(anatomyRegions([
    { label: "right lung", box: [120, 80, 640, 470] },
    { label: "heart", box: [400, 420, 780, 700] },
  ]), [
    { label: "right lung", box: [120, 80, 640, 470] },
    { label: "heart", box: [400, 420, 780, 700] },
  ]);
  assert.equal(anatomyRegions([{ label: "tumor", box: [120, 80, 640, 470] }]), null);
  assert.equal(anatomyRegions([{ label: "heart", box: [400, 420, 405, 700] }]), null);
  assert.deepEqual(mapAnatomyBox([100, 200, 500, 800], {
    left: 0, top: 100, width: 1000, height: 800, size: 1000,
  }), [0, 200, 500, 800]);
});

test("a remote summary gateway cannot receive lab pages", async t => {
  const old = process.env;
  process.env = { ...old };
  t.after(() => { process.env = old; });
  Object.assign(process.env, { NODE_ENV: "development", NRML_MODELS: "one", NRML_API_KEY: "synthetic",
    NRML_GATEWAY_URL: "https://example.invalid/summarize" });
  const send = t.mock.method(globalThis, "fetch", async () => Response.json({ model: "one", transcript: "" }));
  await assert.rejects(requestVision({ text: "example" }), /not configured/);
  assert.equal(send.mock.callCount(), 0);
  process.env.NRML_GATEWAY_URL = "http://127.0.0.1:3117/summarize";
  assert.equal(localVisionEnabled(new Headers({ host: "example.invalid" })), false);
  assert.equal(localVisionEnabled(new Headers({ host: "127.0.0.1:3015" })), true);
  await requestVision({ task: "read_lab_page", text: "example" });
  const [url, options] = send.mock.calls[0].arguments;
  assert.equal(url, "http://127.0.0.1:3117/vision");
  assert.equal(options.redirect, "error");
  assert.equal(options.cache, "no-store");
});

test("reconstructs a PDF table by baseline and retains the correct page and evidence", () => {
  const cell = (str, x, y) => ({ str, width: 25, transform: [1, 0, 0, 1, x, y] });
  const text = pageLines([
    cell("5.30", 90, 510), cell("Glucose", 8, 538), cell("%", 150, 511),
    cell("91", 90, 539), cell("Hemoglobin A1c", 8, 510), cell("mg/dL", 150, 538),
    cell("70-99", 210, 538), { type: "beginMarkedContent" },
  ]);
  const draft = extractReport(["Date collected: 2024-01-12", text]);
  assert.equal(draft.date, baseline.date);
  assert.deepEqual(draft.rows, [
    { ...glucose, page: 2, source: "Glucose 91 mg/dL 70-99" },
    { id: "hba1c", value: "5.30", unit: "%", page: 2, source: "Hemoglobin A1c 5.30 %" },
  ]);
});

test("preserves limits, handles alternate labels and distinguishes related analytes", () => {
  const report = extractReport([`LDL-C 121 H mg/dL
    Non-HDL cholesterol 3.7 mmol/L
    TSH ≤ 0.01 uIU/mL
    WBC 8.4 x 10^9/L
    Fasting glucose | 80 | mg/dL
    hs-CRP <1 mg/L
    Creatinine 76 μmol/L`]);
  assert.deepEqual(report.rows.map(row => [row.id, row.value, row.unit]), [
    ["ldl", "121", "mg/dL"], ["non-hdl", "3.7", "mmol/L"], ["tsh", "<=0.01", "µIU/mL"],
    ["wbc", "8.4", "10^9/L"], ["fasting-glucose", "80", "mg/dL"], ["hs-crp", "<1", "mg/L"],
    ["creatinine", "76", "µmol/L"],
  ]);
});

test("does not invent values from reference ranges, other specimens, missing or wrong units", () => {
  const report = extractReport([`Reference range: glucose 70 mg/dL
    Glucose 70–99 mg/dL
    Urine glucose 40 mg/dL
    Glucose (urine) 40 mg/dL
    LDL 120
    HbA1c 5.3 mg/dL
    Serum glucose not tested
    Fasting required`]);
  assert.deepEqual(report.rows, []);
  for (const key of ["range", "glucose", "fasting", "serum"]) {
    assert.ok(report.terms.includes(key));
    assert.ok(glossary.find(term => term.id === key)?.meaning.length > 20);
  }
});

test("only suggests unambiguous collection dates, never the patient's birth date or an invalid day", () => {
  for (const text of ["Date of birth: 1970-01-01", "Collected: 04/05/2024", "Collected: 2023-02-29",
    "Collected: 2023-01-02\nCollected: 2024-02-03"]) {
    assert.equal(extractReport([text]).date, "");
  }
  assert.equal(extractReport(["Collection date: 29/02/2024"]).date, "2024-02-29");
});

test("revalidates a minimal report and strips source text and metadata before persistence", () => {
  assert.deepEqual(reviewedReport({
    ...baseline, userId: "untrusted", name: "not stored", pages: ["private"],
    rows: [{ ...glucose, source: "not stored" }],
  }), baseline);
  for (const rows of [[], [glucose, glucose], [null], ...[
    { id: "__proto__" }, { id: "other" }, { unit: "mmHg" }, { value: "1e8" },
    { value: "-2" }, { value: "NaN" }, { value: "75-95" }, { page: 21 }, { page: 0 },
  ].map(patch => [{ ...glucose, ...patch }])]) {
    assert.equal(reviewedReport({ ...baseline, rows }), null);
  }
  assert.equal(reviewedReport({ ...baseline, date: "9999-01-01" }), null);
});

test("compares the most recent earlier draw, not file order, same-day or future draws", () => {
  const later = { date: "2024-04-20", rows: [{ ...glucose, value: "102.1" }] };
  const reports = [baseline, { ...baseline, date: "2024-10-01" }, later];
  assert.deepEqual(compareResult(reports, "2024-05-01", { ...glucose, value: "102.3" }),
    { date: later.date, value: "102.1", unit: "mg/dL", change: 0.2 });
  assert.equal(compareResult(reports, baseline.date, glucose), null);
  assert.equal(compareResult(reports, "2024-05-01", { ...glucose, id: "hdl" }), null);
  assert.equal(compareResult([baseline], later.date, glucose).change, 0);
});

test("no numeric change for censored values, incompatible units or conflicting prior draws", () => {
  for (const row of [{ ...glucose, value: ">100" }, { ...glucose, unit: "mmol/L" }]) {
    const result = compareResult([baseline], "2024-02-01", row);
    assert.ok(result.reason);
    assert.equal(result.change, undefined);
  }
  assert.ok(compareResult([baseline, baseline], "2024-02-01", glucose).reason);
});

test("reads text locally and rejects invalid file signatures and size before parsing", async () => {
  const read = file => readReport(file, () => {}, new AbortController().signal);
  const report = await read(new File(["Collected: 2024-01-12\nGlucose 91 mg/dL"], "lab.txt"));
  assert.deepEqual(reviewedReport(report), baseline);
  await assert.rejects(read(new File(["invalid"], "fake.pdf", { type: "application/pdf" })), /Choose a PDF/);
  await assert.rejects(read({ size: 11 * 1024 * 1024 }), /10 MB/);
  await assert.rejects(read(new File([], "empty.txt")), /non-empty/);
});
