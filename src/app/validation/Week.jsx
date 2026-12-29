"use client";

import { useState } from "react";
import { hours, nights, runWeek } from "./week.mjs";

export default function Week() {
  const [mask, setMask] = useState(85);
  const { actual, count } = runWeek(mask);
  return (
    <div className="ev-demo">
      <div className="ev-row"><small>Sleep · synthetic week</small>
        <button type="button" onClick={() => setMask(85)}>Reset</button>
      </div>
      <div aria-live="polite">
        <strong>{actual == null ? "No average" : actual + " h"}</strong>
        <p>{count ? "Average across " + count + " of 7 nights" : "No recorded nights"}</p>
      </div>
      <div className="ev-chart" role="group" aria-label="Include nights in the average">
        {hours.map((h, i) => {
          const on = Boolean(mask & (1 << i));
          return <button type="button" key={i} aria-pressed={on}
            aria-label={nights[i] + ", " + h + " hours"}
            onClick={() => setMask(value => value ^ (1 << i))}>
            <span>{on ? h + "h" : "–"}</span>
            <i style={{height: h * 6.8 + "%"}} />
            {nights[i]}
          </button>;
        })}
      </div>
      <div className="ev-row"><button type="button" onClick={() => setMask(0)}>Clear week</button>
        <button type="button" onClick={() => setMask(127)}>Include all nights</button>
      </div>
    </div>
  );
}
