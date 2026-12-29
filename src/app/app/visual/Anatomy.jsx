"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FiMinus, FiPlus, FiRotateCcw, FiArrowLeft, FiArrowRight } from "react-icons/fi";

import { atlas } from "./atlas";

const groups = [
  { label: "Heart", file: "Heart", source: "heart-male", parts: [
    ["Left ventricle", "left_ventricle", "#b6483b"],
    ["Right ventricle", "right_ventricle", "#9e4554"],
    ["Left atrium", "left_cardiac_atrium", "#dc8262"],
    ["Right atrium", "right_cardiac_atrium", "#88445a"],
    ["Septum", "interventricular_septum", "#d39678"],
    ["Valves", "valve", "#f3c692"],
    ["Papillary muscles", "papillary", "#b86950"],
  ] },
  { label: "Lungs", file: "Lung", source: "lung-male", parts: [
    ["Left upper lobe", "lungs_L_upper", "#da927e"],
    ["Left lower lobe", "lungs_L_lower", "#aa5551"],
    ["Right upper lobe", "lungs_R_upper", "#ce8274"],
    ["Right middle lobe", "lungs_R_middle", "#bd6b5e"],
    ["Right lower lobe", "lungs_R_lower", "#984c50"],
    ["Airways and cartilage", "tracheobronchial_tree", "#cdab8c"],
    ["Hila", "hilum", "#915550"],
  ] },
  { label: "Left kidney", file: "Kidney_L", source: "kidney-male-left", parts: [
    ["Renal capsule", "capsule", "#a24539"],
    ["Outer cortex", "outer_cortex", "#b55a4c"],
    ["Renal columns", "renal_column", "#e59a72"],
    ["Renal pyramids", "pyramid", "#94433b"],
    ["Renal papillae", "papilla", "#eba881"],
    ["Hilum", "hilum", "#edc8a6"],
  ] },
];

export default function Anatomy() {
  const [sex, setSex] = useState("male");
  const body = useMemo(() => atlas(sex), [sex]);
  const [detail, open] = useState(null);
  const organ = detail || body;
  const [query, search] = useState("");
  const [system, filter] = useState("");
  const [parts, setParts] = useState([]);
  const [skin, showSkin] = useState(true);
  const [part, pick] = useState(null);
  const [status, setStatus] = useState("Loading model…");
  const [solo, isolate] = useState(false);
  const canvas = useRef(null);
  const viewer = useRef(null);
  useEffect(() => {
    let disposed = false;
    const abort = new AbortController();
    setStatus("Loading model…");
    import("./viewer").then(async ({ createViewer }) => {
      const view = await createViewer(canvas.current, organ, pick, abort.signal);
      if (disposed) return view.dispose();
      setParts(view.parts);
      viewer.current = view;
      setStatus("");
    }).catch(() => {
      if (!disposed) setStatus("Unable to open the model. Check WebGL support and reload.");
    });
    return () => {
      disposed = true;
      abort.abort();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [organ]);
  useEffect(() => { viewer.current?.highlight(part, solo, system, skin); }, [part, solo, status, system, skin]);
  function select(next) {
    pick(next);
    isolate(false);
  }
  function control(key) {
    if (key === "Home") select(null);
    viewer.current?.move(key);
  }
  function change(next) {
    select(null);
    search("");
    setParts([]);
    setStatus("Loading model…");
    open(next);
  }
  const selected = !detail && body.items[part];
  const current = selected || detail;
  const matches = parts.map(([label,,color], i) => ({ label, color, i }))
    .filter(({label,i}) => (detail || !system || system === body.items[i].system) &&
      (label + " " + (detail ? "" : body.items[i].system + " " + body.items[i].description))
        .toLowerCase().includes(query.trim().toLowerCase()));
  const controls = [["ArrowLeft", "Rotate left", FiArrowLeft], ["ArrowRight", "Rotate right", FiArrowRight],
    ["+", "Zoom in", FiPlus], ["-", "Zoom out", FiMinus], ["Home", "Reset view", FiRotateCcw]];
  return <section className="anatomy" aria-label="NRML Anatomy">
    <div className="atlas-bar">
      <div className="visual-choices" role="group" aria-label="Reference body">
        {["male","female"].map(value => <button type="button" key={value} aria-pressed={sex===value}
          onClick={()=>{if(sex!==value){change(null);filter("");setSex(value);}}}>{value === "male" ? "Male" : "Female"}</button>)}
      </div>
      {detail ? <button type="button" onClick={()=>change(null)}>← Full body</button> : <>
        <select aria-label="Anatomical system" value={system} onChange={e=>{filter(e.target.value);select(null);search("");}}>
          <option value="">All systems</option>
          {[...new Set(body.items.map(i=>i.system))].sort().map(value=><option key={value}>{value}</option>)}
        </select>
        <label><input type="checkbox" checked={skin} onChange={e=>showSkin(e.target.checked)}/> Body outline</label>
      </>}
    </div>
    <div className="anatomy-layout">
      <div className="anatomy-stage">
        <canvas key={organ.file} ref={canvas} tabIndex={0} aria-label={organ.label + " 3D model. Arrow keys rotate, plus and minus zoom, Home resets."}
          onKeyDown={e => {
            if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","+","-"].includes(e.key)) {
              e.preventDefault(); control(e.key);
            }
          }} />
        {status && <span role="status">{status}</span>}
        <div className="anatomy-controls">{controls.map(([key, label, Icon]) =>
          <button type="button" disabled={!!status} aria-label={label} title={label} key={key} onClick={() => control(key)}><Icon /></button>)}</div>
      </div>
      <div className="anatomy-info">
        <small>{current?.system || system || "Interactive anatomy"}</small>
        <h2>{selected?.label || organ.label}</h2>
        <p>{current?.description || "Rotate the body and select a structure. Open its detailed model to explore individual parts."}</p>
        {detail && part !== null && <strong className="atlas-part" role="status">{parts[part]?.[0]}</strong>}
        <div className="visual-choices atlas-actions">
          {selected && <button type="button" className="atlas-open" onClick={()=>change({...selected,parts:groups.find(g=>g.source.startsWith(selected.key+"-"))?.parts})}>Explore {selected.label.toLowerCase()} ↗</button>}
          <button type="button" disabled={part === null} aria-pressed={solo} onClick={() => isolate(!solo)}>{solo ? "Show context" : "Isolate selection"}</button>
          <button type="button" disabled={part === null && !query && (!!detail || !system)} onClick={() => {select(null);search("");if (!detail) filter("");}}>Show all</button>
        </div>
        <input type="search" aria-label="Search structures" placeholder={detail?"Search parts":"Search organs and systems"} value={query}
          onChange={e=>search(e.target.value)}/>
        <div className="anatomy-parts" key={organ.file+system}>
          {!matches.length && !status && <p>No match in this view.</p>}
          {matches.map(({label,color,i}) => <button type="button" key={i} disabled={!!status} aria-pressed={part === i}
            onClick={() => select(part === i ? null : i)}><i style={{background:color}} />{label}</button>)}
        </div>
      </div>
    </div>
    <footer>Educational reference only · <a href={"https://github.com/hubmapconsortium/ccf-releases/" + (current ? "blob" : "tree") + "/main/v1.2/markdown/ref-organs/" + (current ? current.source + ".md" : "")} target="_blank" rel="noreferrer">HuBMAP Human Reference Atlas v1.2</a> · {current?.authors || "Kristen Browne and Heidi Schlehlein"} · Simplified and recolored under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></footer>
  </section>;
}
