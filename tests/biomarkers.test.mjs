import test from "node:test";
import assert from "node:assert/strict";
import { catalog, markerHistory, exampleTrends } from "../src/lib/biomarkers.mjs";
import { markers, reviewedReport } from "../src/lib/vision.mjs";
import { sampleWeek } from "../src/lib/sample-week.mjs";
import { answerLabQuestion } from "../src/lib/ask-labs.mjs";

const report = (date, value, unit = "mg/dL") => ({
  date, rows: [{ id: "glucose", value, unit, page: 2 }],
});
const glucose = reports => markerHistory(reports, []).find(row => row.id === "glucose");

test("each supported lab test appears exactly once in the directory", () => {
  assert.deepEqual(catalog.filter(item=>!item.weekly).map(item=>item.id).sort(), Object.keys(markers).sort());
});

test("chart and change use collection date and suppress ambiguous or incompatible values", () => {
  const last = report("2025-03-21","90");
  const before = report("2025-02-10","96");
  const item = glucose([before,last]);
  assert.equal(item.latest.report,last);
  assert.equal(item.prior.change,-6);
  assert.deepEqual(item.series.map(r=>r.value),["96","90"]);
  for (const reports of [[before,last,last], [before,before,last], [before,report(last.date,"5","mmol/L")], [before,report(last.date,"<90")]]) {
    const row = glucose(reports);
    assert.equal(row.prior.change,undefined);
    assert.ok(row.series.length<2);
  }
});

test("reviewed numeric ranges persist, OCR suggestions and free text never do", () => {
  const input = report("2025-01-01","90");
  const row = input.rows[0];
  row.range = "60-90";
  assert.equal(reviewedReport(input).rows[0].reference, undefined);
  row.reference = "70–99";
  assert.equal(reviewedReport(input).rows[0].reference, "70-99");
  for(const invalid of ["free text","100-40",">20 mg/dL","1-2-3"]){
    row.reference = invalid;
    assert.equal(reviewedReport(input),null);
  }
});

test("sample trends match lab chat, and self-reported zeros stay visible",async()=>{
  const reports = exampleTrends();
  const week = sampleWeek();
  week.at(-1).values.steps=0;
  const items = markerHistory(reports,week);
  assert.equal(items.find(m=>m.id==="steps").latest.value,"0");
  const hdl = items.find(m=>m.id==="hdl");
  assert.equal(hdl.series.length,4);
  const answer = await answerLabQuestion({current:hdl.latest.report,reports},"What is HDL?");
  assert.match(answer.summary,/Up 6 mg\/dL/);
});
