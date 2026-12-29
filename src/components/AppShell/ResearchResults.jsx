import { useEffect, useId, useState } from "react";
import { FiArrowUpRight, FiBookOpen, FiCheck, FiColumns, FiDroplet, FiGlobe, FiMapPin, FiPlus, FiWind } from "react-icons/fi";
import "./ResearchResults.css";

function describeResult(turn) {
  if (turn.papers) {
    const count = turn.papers.length;
    const years = [...new Set(turn.papers.map(p => p.year).filter(Boolean))].sort();
    const period = years.length > 1 ? " from " + years[0] + " to " + years.at(-1)
      : years.length ? " from " + years[0] : "";
    return count === 1
      ? "I found one PubMed paper" + period + ". Open its abstract excerpt or read the original on PubMed."
      : "I found " + count + " PubMed papers" + period + ". Select any two to compare their abstract excerpts.";
  }

  const { places, airFirst } = turn;
  const metric = airFirst ? "pm" : "temperature";
  const readings = places.filter(p => p[metric] != null);
  const label = airFirst ? "Estimated PM2.5" : "The estimated temperature";
  const unit = airFirst ? " µg/m³" : "°C";
  const current = readings.length
    ? label + " is " + readings.map(p => p[metric] + unit + " in " + p.id).join(" and ") + "."
    : label + " is unavailable for " + places.map(p => p.id).join(" and ") + ".";
  const history = airFirst ? "daily PM2.5 averages" : "daily temperature highs";
  return current + (places.some(p => p.coverage[airFirst ? "air" : "heat"])
    ? " Below are the available " + history + " for the past seven days."
    : " No " + history + " are available for the past seven days.");
}

export function ResearchReveal({ turn, description, children }) {
  const text = description ?? describeResult(turn);
  const [length, setLength] = useState(0);
  const typing = length < text.length;

  useEffect(() => {
    if (!typing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLength(text.length);
      return;
    }
    const start = performance.now();
    const timer = window.setInterval(() => {
      setLength(Math.floor((performance.now() - start) / 16));
    }, 32);
    return () => window.clearInterval(timer);
  }, [text, typing]);

  return (
    <>
      <div className="research-intro">
        <p role="status" aria-label={text}>
          <span aria-hidden="true">{text.slice(0, length)}{typing && <span className="ask-caret" />}</span>
        </p>
        {typing && <button type="button" onClick={() => setLength(text.length)}>Show results</button>}
      </div>
      {!typing && children}
    </>
  );
}

function Source({ href, children }) {
  return <a className="research-link" href={href} target="_blank" rel="noopener noreferrer" data-transition-ignore="true">
    {children} <FiArrowUpRight aria-hidden="true" />
  </a>;
}

function Header({ icon: Icon, name, note, children }) {
  return <div className="result-row">
    <div className="result-name">
      <i><Icon aria-hidden="true" /></i>
      <div><h3>NRML {name}</h3><small>{note}</small></div>
    </div>
    {children}
  </div>;
}

function localTime(time) {
  if (!time) return "Unavailable";
  const [date, clock] = time.split("T");
  const day = new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return day + " · " + clock;
}

function Week({ week, metric, range }) {
  const id = useId();
  const [min, max] = range;
  const points = week.map((day, i) => {
    const value = day[metric];
    return value == null ? null : [i * 100 + 50, max === min ? 45 : 75 - 60 * (value - min) / (max - min)];
  });
  return <div className="atlas-week">
    <svg className="week-line" viewBox="0 0 700 90" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#667965" stopOpacity=".25" />
          <stop offset="1" stopColor="#667965" stopOpacity=".01" />
        </linearGradient>
      </defs>
      {points.map((point, i) => {
        const prev = points[i - 1];
        if (!point || !prev) return null;
        return <g key={i}>
          <polygon points={[prev, point, [point[0], 90], [prev[0], 90]].join(" ")} fill={`url(#${id})`} />
          <line x1={prev[0]} y1={prev[1]} x2={point[0]} y2={point[1]} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </g>;
      })}
    </svg>
    {week.map((day, i) => <div key={day.date} aria-label={day.date + ", " + (day[metric]?.toFixed(1) ?? "unavailable")} role="img" title={day.date + (metric === "pm" ? " · " + day.hours + " hourly estimates" : "")}>
      <b>{day[metric]?.toFixed(1) ?? "—"}</b>
      <div>{points[i] && <i style={{top: points[i][1] / 90 * 100 + "%"}} />}</div>
      <time dateTime={day.date}>{day.date.slice(-2)}</time>
    </div>)}
  </div>;
}

export function AtlasResult({ turn }) {
  const [metric, setMetric] = useState(turn.airFirst ? "pm" : "high");
  const air = metric === "pm";
  const values = turn.places.flatMap(p => p.week.map(day => day[metric])).filter(Number.isFinite);
  const range = [Math.min(...values), Math.max(...values)];
  return <section className="research-result">
    <Header icon={FiGlobe} name="Atlas" note="Model estimates · Local city times">
      <div className="atlas-switch" role="group" aria-label="Seven-day chart">
        <button aria-pressed={!air} onClick={() => setMetric("high")}>Daily highs</button>
        <button aria-pressed={air} onClick={() => setMetric("pm")}>PM2.5</button>
      </div>
    </Header>
    {turn.missing.length > 0 && <p>Unavailable for {turn.missing.join(", ")}</p>}
    <div className="result-grid">
      {turn.places.map(p => {
        const count = air ? p.coverage.air : p.coverage.heat;
        return <article className="result-card" key={p.id}>
          <div className="result-row">
            <h4><FiMapPin aria-hidden="true" /> {p.id}, {p.country}</h4>
            <small>{localTime(p.weatherTime)}</small>
          </div>
          <div className="atlas-readings">
            <div><small>Temperature</small><strong>{p.temperature ?? "—"}<sup>°C</sup></strong></div>
            <div><small><FiDroplet aria-hidden="true" /> Humidity</small><strong>{p.humidity ?? "—"}%</strong></div>
            <div><small><FiWind aria-hidden="true" /> PM2.5</small><strong>{p.pm ?? "—"} <small>µg/m³</small></strong></div>
          </div>
          <small>Air quality · {localTime(p.airTime)}</small>
          <div className="result-row atlas-caption">
            <b>{air ? "Daily mean PM2.5 · µg/m³" : "Daily highs · °C"}</b>
            <small>{count}/7 days</small>
          </div>
          {count ? <Week week={p.week} metric={metric} range={range} /> : <small>No history available</small>}
        </article>;
      })}
    </div>
    <small>Last seven completed local days{air ? " · Means use available hourly estimates" : ""} · {turn.fallback ? "Direct retrieval" : "Locally ranked sources"}</small>
    <div className="result-row">
      <Source href="https://open-meteo.com/">Open-Meteo</Source>
      <Source href="https://atmosphere.copernicus.eu/">Copernicus CAMS</Source>
    </div>
    <details>
      <summary>Source passages ({turn.sources.length})</summary>
      {turn.sources.map(source => <blockquote key={source.id}>{source.text}</blockquote>)}
    </details>
  </section>;
}

function Paper({ paper, index, selected, toggle, comparing }) {
  return <article className="result-card scholar-study" data-selected={selected}>
    <div className="result-row">
      <b className="study-index">{comparing ? "Study " + (index + 1) : index === 0 ? "01 · Top match" : "0" + (index + 1)}</b>
      {!comparing && <button aria-pressed={selected} aria-label={"Compare " + paper.title} onClick={() => toggle(paper.id)}>
        {selected ? <FiCheck /> : <FiPlus />} {selected ? "Selected" : "Select"}
      </button>}
    </div>
    <h4>{paper.title}</h4>
    <small>{[paper.year, paper.journal].filter(Boolean).join(" · ")}</small>
    {paper.authors.length > 105 ? <details><summary>Authors</summary><small>{paper.authors}</small></details> : <small>{paper.authors}</small>}
    {comparing ? <blockquote>“{paper.text}”</blockquote> :
      <details><summary>Abstract excerpt</summary><blockquote>“{paper.text}”</blockquote></details>}
    <div className="result-row study-footer">
      <small>PMID {paper.id}</small>
      <Source href={paper.url}>View on PubMed</Source>
    </div>
  </article>;
}

export function ScholarResult({ turn, picked, togglePaper, comparison }) {
  const [openSelection, setOpenSelection] = useState(null);
  const comparing = openSelection === picked && comparison.length === 2;
  const papers = comparing ? comparison : turn.papers;
  return <section className="research-result">
    <Header icon={FiBookOpen} name="Scholar" note={turn.fallback ? "Europe PMC · Direct retrieval" : "Europe PMC · Locally ranked"}>
      <div className="study-controls">
        <span aria-live="polite">{picked.length}/2 selected</span>
        <button disabled={comparison.length !== 2} onClick={() => setOpenSelection(comparing ? null : picked)}>
          <FiColumns aria-hidden="true" /> {comparing ? "Back to results" : "Compare studies"}
        </button>
      </div>
    </Header>
    <div className="result-grid">
      {papers.map((paper, index) => <Paper key={(comparing ? "compare" : "source") + paper.id} paper={paper} index={index}
        selected={picked.includes(paper.id)} toggle={togglePaper} comparing={comparing} />)}
    </div>
    <small>{comparing ? "Abstract excerpts only. Check each publication for methods and limitations." :
      "Select up to two studies across searches. Selecting another replaces the first selection."}</small>
  </section>;
}
