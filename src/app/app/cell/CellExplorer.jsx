"use client";

import { useEffect, useState } from "react";
import { FiArrowUpRight, FiChevronDown, FiBookmark, FiSearch } from "react-icons/fi";
import NrmlScholar from "@/components/AppShell/NrmlScholar";
import CellDemo from "./CellDemo";
import CellDiagram from "./CellDiagram";
import "./cell.css";

const topics = [
  {
    name: "Nucleus", role: "Genetic information",
    description: "The nucleus holds most of a cell’s DNA. Its surrounding envelope separates that DNA from the rest of the cell and controls what passes through.",
    question: "How does the nuclear envelope change as cells age?",
    query: "nuclear envelope aging",
    papers: [
      ["29413891", "Loss of Nuclear Envelope Integrity in Aging and Disease"],
      ["28120913", "Mechanisms and functions of nuclear envelope remodelling"],
    ],
  },
  {
    name: "Mitochondria", role: "Energy production",
    description: "Mitochondria convert energy from nutrients into ATP, a molecule cells use to power their activities.",
    question: "How does mitochondrial function change with age?",
    query: "mitochondria aging",
    papers: [
      ["30059016", "The role of mitochondria in aging"],
      ["29315229", "The Aging Mitochondria"],
    ],
  },
  {
    name: "Lysosomes", role: "Cellular recycling",
    description: "Lysosomes break down worn-out cell components. The cell can reuse the resulting building blocks.",
    question: "How do lysosomes help maintain balance inside a cell?",
    query: "lysosome cellular homeostasis",
    papers: [
      ["36502521", "Lysosome signaling in cell survival and programmed cell death for cellular homeostasis"],
      ["33950241", "Lysosome biogenesis: Regulation and functions"],
    ],
  },
];
const library = topics.flatMap(topic => topic.papers);
const storageKey = "nrml-cell-reading-list";
const local = process.env.NODE_ENV === "development";

export default function CellExplorer({ preview }) {
  const [active, setActive] = useState(0);
  const [panel, setPanel] = useState("reading");
  const [saved, setSaved] = useState([]);
  const [temporary, setTemporary] = useState(false);
  const topic = topics[active];
  const papers = panel === "saved" ? library.filter(([id]) => saved.includes(id)) : topic.papers;

  useEffect(() => {
    try {
      const ids = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
      if (Array.isArray(ids)) setSaved(library.map(([id]) => id).filter(id => ids.includes(id)));
    } catch { setTemporary(true); }
  }, []);

  function bookmark(id) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    try { sessionStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { setTemporary(true); }
  }

  function choose(index) {
    setActive(index);
    setPanel("reading");
  }

  return <section className="cell-page" aria-label="Cell explorer">
    {local && <CellDemo preview={preview} />}
    <div className="cell-wrap">
      <details className="cell-library" open={!local}>
        <summary>Cell anatomy &amp; literature <FiChevronDown aria-hidden="true" /></summary>
        <section className="cell-hero">
          <div className="cell-figure">
            <CellDiagram topics={topics} active={active} choose={choose} />
            <small>Human cell · Schematic illustration</small>
          </div>
          <div className="cell-info">
            <div className="cell-choices" role="group" aria-label="Cell structures">
              {topics.map(({name}, i) => <button key={name} aria-pressed={active===i} onClick={() => choose(i)}>{name}</button>)}
            </div>
            <div aria-live="polite">
              <small>0{active+1} / {topic.role}</small>
              <h2>{topic.name}</h2>
              <p>{topic.description}</p>
            </div>
            <div className="cell-question">
              <small>Research question</small>
              <p>{topic.question}</p>
            </div>
            <a href="https://medlineplus.gov/genetics/understanding/basics/cell/" target="_blank" rel="noopener noreferrer" data-transition-ignore="true">Cell basics on MedlinePlus <FiArrowUpRight /></a>
          </div>
        </section>
        <div className="cell-tabs" role="group" aria-label="Literature">
          <button aria-pressed={panel==="reading"} onClick={() => setPanel("reading")}>Selected papers</button>
          <button aria-pressed={panel==="saved"} onClick={() => setPanel("saved")}><FiBookmark /> Saved ({saved.length})</button>
          {local ? <button aria-pressed={panel==="scholar"} onClick={() => setPanel("scholar")}><FiSearch /> Search Scholar</button> :
            <a href={"https://pubmed.ncbi.nlm.nih.gov/?term="+encodeURIComponent(topic.query)} target="_blank" rel="noopener noreferrer" data-transition-ignore="true">Search PubMed <FiArrowUpRight /></a>}
        </div>
        <div hidden={panel==="scholar"}>
          {panel==="saved" && <p className="cell-note">{!papers.length && "Bookmark a paper to read it here. "}{temporary ? "Bookmarks last until you leave this page." : "Bookmarks stay in this browser tab until you close it."}</p>}
          <div className="cell-papers">
            {papers.map(([id,title]) => <article key={id}>
              <div>
                <small>PubMed · PMID {id}</small>
                <button aria-label={"Save "+title} aria-pressed={saved.includes(id)} onClick={() => bookmark(id)}><FiBookmark fill={saved.includes(id) ? "currentColor" : "none"}/></button>
              </div>
              <h3>{title}</h3>
              <a href={"https://pubmed.ncbi.nlm.nih.gov/"+id+"/"} target="_blank" rel="noopener noreferrer" data-transition-ignore="true">Read on PubMed <FiArrowUpRight /></a>
            </article>)}
          </div>
        </div>
        {local && <div hidden={panel!=="scholar"}>
          {topics.map(({name,query},i) => <div hidden={active!==i} key={name}>
            <p className="cell-note">Search public research on {name.toLowerCase()} with NRML Scholar. Edit the keywords or send them as written.</p>
            <NrmlScholar preview={preview} initialQuestion={query}/>
          </div>)}
        </div>}
      </details>
      <footer>Research only. Not for patient care.
        {local && <a href="https://huggingface.co/google/cellgemma-e4b" target="_blank" rel="noopener noreferrer" data-transition-ignore="true">Google model card <FiArrowUpRight /></a>}
      </footer>
    </div>
  </section>;
}
