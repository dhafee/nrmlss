"use client";

import { useState } from "react";
import { average } from "@/lib/health-signals.mjs";

const week = [6, null, 7, null, 8, null, null];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function Week() {
  const [complete, setComplete] = useState(false);
  const values = complete ? [6, 5, 7, 6, 8, 6, 4] : week;
  const readings = values.filter(value => value !== null);
  return (
    <figure className="pitch-week">
      <figcaption>Sleep <small>Illustrative week</small></figcaption>
      <div className="pitch-bars">
        {values.map((hours, i) => <div key={i}>
          <b>{hours ? hours + "h" : "–"}</b>
          <div style={{ height: hours ? hours * 9 + "%" : "3%" }} />
          {days[i]}
        </div>)}
      </div>
      <p aria-live="polite"><b>{average(readings)} hours per night</b> across {readings.length} of 7 nights recorded.</p>
      <button onClick={() => setComplete(!complete)}>{complete ? "Show the original three nights" : "Reveal the four missing nights"}</button>
    </figure>
  );
}

export function Scenario() {
  const [sites, setSites] = useState(10);
  const [members, setMembers] = useState(250);
  const [fee, setFee] = useState(10);
  return (
    <figure className="pitch-scenario">
      <figcaption>Illustrative annual revenue</figcaption>
      <output>GH₵{(sites * members * fee * 12).toLocaleString("en-US")}</output>
      {[
        ["Paying sites", sites, setSites, 1, 100, 1],
        ["Active members per site", members, setMembers, 50, 1000, 50],
        ["Monthly fee per member (GH₵)", fee, setFee, 1, 30, 1],
      ].map(([label, value, change, min, max, step]) =>
        <label key={label}>{label}<b>{value}</b>
          <input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e => change(e.target.valueAsNumber)} />
        </label>
      )}
      <small>Assumes 12 months at the selected levels. All inputs are hypothetical.</small>
    </figure>
  );
}
