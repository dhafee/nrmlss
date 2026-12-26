"use client";

import { useId, useState } from "react";
import { FiArrowUpRight, FiPlus, FiSearch, FiMessageCircle } from "react-icons/fi";
import { catalog, exampleTrends, markerHistory } from "@/lib/biomarkers.mjs";
import "./Biomarkers.css";

const categories = [...new Set(catalog.map(item => item.category))];
const examples = exampleTrends();
const display = date => new Intl.DateTimeFormat("en-US", { dateStyle:"medium", timeZone:"UTC" }).format(new Date(date));
const unit = row => (/^[%/]/.test(row.unit) ? "" : " ") + row.unit;
const value = row => row.value + unit(row);

function Trend({ series, compact = false }) {
  const gradient = useId();
  const [hover, setHover] = useState(null);
  if (series.length < 2) return compact ? null : <p className="bio-empty">A trend needs two exact results on different dates in the same unit.</p>;
  const numbers = series.map(r => Number(r.value));
  const low = Math.min(...numbers), high = Math.max(...numbers);
  const width = compact ? 80 : 520, height = compact ? 28 : 156;
  const start = Date.parse(series[0].date);
  const span = Date.parse(series.at(-1).date) - start;
  const points = series.map((row, i) => ({
    x: 8 + (width - 16) * (Date.parse(row.date) - start) / span,
    y: high === low ? height/2 : height * (0.85 - 0.7 * (numbers[i] - low) / (high - low)),
  }));
  const line = points.map(p => p.x + "," + p.y).join(" ");
  const active = series[hover] ? hover : series.length - 1;
  const selected = series[active];
  return <div className={compact ? "bio-mini" : "bio-plot"} aria-hidden={compact || undefined}>
    {!compact && <div className="bio-flex"><small>{display(selected.date)}</small><strong>{value(selected)}</strong></div>}
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {!compact && <>
        <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#8374dd" stopOpacity=".3"/><stop offset="1" stopColor="#8374dd" stopOpacity="0"/>
        </linearGradient></defs>
        {[0.15,0.5,0.85].map(n => <path key={n} d={`M8 ${height*n} H512`} stroke="#d8d6e4" strokeDasharray="3 5"/>)}
        <polygon points={`8,${height} ${line} 512,${height}`} fill={`url(#${gradient})`}/>
      </>}
      <polyline points={line} fill="none" stroke="#6755bd" strokeWidth={compact ? 2 : 3} strokeLinejoin="round" strokeLinecap="round"/>
      {!compact && points.map(({x,y},i) => <circle key={i} cx={x} cy={y} r={i===active ? 6 : 4} fill={i===active ? "#47349d" : "white"} stroke="#6755bd" strokeWidth="2"/>)}
    </svg>
    {!compact && <>
      <div className="bio-points" onMouseLeave={() => setHover(null)}>
        {points.map(({x,y},i) => <button key={series[i].date} style={{left:x/width*100+"%",top:y/height*100+"%"}}
          aria-label={display(series[i].date) + ", " + value(series[i])} onFocus={()=>setHover(i)}
          onMouseEnter={()=>setHover(i)} onClick={()=>setHover(i)} />)}
      </div>
      <div className="bio-flex"><small>{display(series[0].date)}</small><small>{display(series.at(-1).date)}</small></div>
    </>}
  </div>;
}

function Detail({ item, reports, ask, openReport, weeklyChat }) {
  const { latest, history, prior, weekly, ambiguous } = item;
  const delta = prior?.change;
  const change = !prior ? "First recorded value" : prior.reason || (delta === 0 ? "Unchanged" :
    (delta > 0 ? "+" : "−") + Math.abs(delta) + (latest.unit === "%" ? " percentage points" : unit(latest)));
  function askAbout() {
    if (weekly) return ask(item.name, null);
    const narrow = report => ({ ...report, rows: report.rows.filter(row=>row.id===item.id) });
    ask("", { topic:item.name, current:narrow(latest.report), reports:reports.map(narrow) });
  }
  return <article className="health-card bio-detail">
    <div className="bio-flex"><small>{item.category}</small>
      {latest && !ambiguous && (!weekly || weeklyChat) &&
        <button className="bio-ask" onClick={askAbout}><FiMessageCircle/> Ask NRML</button>}
    </div>
    <h2>{item.name}</h2>
    <p>{item.meaning}</p>
    {!latest ? <div className="bio-empty">
      {weekly ? "No readings recorded this week." : "No results yet. Add a report in Labs to start tracking this marker."}
    </div> : <>
      <div className="bio-current">
        <div><small>{ambiguous ? "Multiple results" : "Latest"} · {display(latest.date)}</small>
          {!ambiguous && <div className="bio-value">{latest.value}<span>{latest.unit}</span></div>}
        </div>
        <div><small>{prior?.date ? "Since " + display(prior.date) : "Comparison"}</small><strong>{change}</strong></div>
      </div>
      {!ambiguous && !weekly && <p className="bio-range">Lab reference range · {latest.reference ? latest.reference + unit(latest) : "Not provided"}</p>}
      <Trend series={item.series}/>
      {history.length > item.series.length && item.series.length >= 2 && <p>Only consecutive, comparable results are plotted.</p>}
      <h3>Measurement history</h3>
      {history.map((row,i) => <div className="bio-entry" key={row.date+i}>
        <div><strong>{display(row.date)}</strong>
          <small>{row.source && weekly ? row.source : row.report.example ? "Example report" : row.report.ordered ? "Lab order" : row.report.sample ? "Sample report" : "Import"}
            {row.page ? " · Page " + row.page : ""}</small>
          {row.reference && <small>Range · {row.reference + unit(row)}</small>}
        </div>
        <strong>{value(row)}</strong>
        {row.report && !row.report.example && <button onClick={()=>openReport(row.report.id)} aria-label={"View report from "+display(row.date)}><FiArrowUpRight/></button>}
      </div>)}
      {latest.report?.example && <details><summary>View example report</summary><pre>{latest.report.rows.map(r=>r.source).join("\n")}</pre></details>}
    </>}
  </article>;
}

export default function Biomarkers({ reports, week, preview, openReport, ask, weeklyChat }) {
  const [category,setCategory] = useState("");
  const [search,setSearch] = useState("");
  const [picked,setPicked] = useState("");
  const [showAll,setShowAll] = useState(false);
  const [useSample,setUseSample] = useState(false);
  const imports = reports.filter(r=>!r.sample);
  const samples = reports.filter(r=>r.sample);
  const sample = preview && (!imports.length || (useSample && samples.length > 0));
  const source = sample ? (samples.length ? samples : examples) : imports;
  const list = markerHistory(source,week);
  const count = list.filter(item=>item.latest).length;
  const visible = list.filter(item => (!category || item.category === category) &&
    (showAll || item.latest || search.trim() || category) &&
    [item.name,item.id,...(item.aliases || [])].some(s=>s.toLowerCase().includes(search.trim().toLowerCase())));
  const item = visible.find(m=>m.id===picked) || visible[0];
  return <section className="bio" aria-label="Biomarker dashboard">
    <div className="bio-flex bio-head">
      <div><strong>{count} with readings</strong><small>{sample ? "Example lab trends · Sample week" : preview ? "Preview imports · Sample week" : "Lab history · Weekly readings"}</small></div>
      <button className="app-btn" onClick={()=>openReport()}><FiPlus/> Add report</button>
    </div>
    {preview && imports.length>0 && samples.length>0 && <button className="bio-ask" onClick={()=>setUseSample(!useSample)}>Show {sample ? "my imports" : "example reports"}</button>}
    <div className="bio-grid">
      <div className="bio-index health-card">
        <label className="bio-search"><FiSearch/><input type="search" aria-label="Search biomarkers" value={search} placeholder="Search biomarkers" onChange={e=>{setSearch(e.target.value); setPicked("");}}/></label>
        <div className="bio-flex">
          <select aria-label="Filter by category" value={category} onChange={e=>{setCategory(e.target.value);setPicked("");}}>
            <option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}
          </select>
          <button className="bio-toggle" aria-pressed={showAll} onClick={()=>{setShowAll(!showAll);setCategory("");setSearch("");setPicked("");}}>{showAll ? "Tracked" : "Browse all"}</button>
        </div>
        {item && <select className="bio-picker" aria-label="Select biomarker" value={item.id} onChange={e=>setPicked(e.target.value)}>
          {visible.map(m=><option key={m.id} value={m.id}>{m.name} · {m.latest && !m.ambiguous ? value(m.latest) : m.ambiguous ? "Multiple" : "No data"}</option>)}
        </select>}
        <div className="bio-list">{visible.map(m=><button key={m.id} aria-pressed={m.id===item.id} onClick={()=>setPicked(m.id)}>
          <div><strong>{m.name}</strong><small>{m.category}</small></div>
          <Trend compact series={m.series}/>
          <span>{m.latest && !m.ambiguous ? value(m.latest) : m.ambiguous ? "Multiple" : "No data"}</span>
        </button>)}</div>
      </div>
      {item ? <Detail key={item.id} item={item} reports={source} ask={ask} openReport={openReport} weeklyChat={weeklyChat}/> :
        <article className="health-card"><h2>{search ? "No matching markers" : "No measurements yet"}</h2>
          <p>{search ? "Try another name or choose a different category." : "Add a report through Labs or make a check-in to see your first reading."}</p>
          <button className="bio-ask" onClick={()=>{setSearch("");setCategory("");setShowAll(true);}}>Browse all markers</button>
        </article>}
    </div>
  </section>;
}
