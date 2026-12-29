"use client";

import Scramble from "@/components/Scramble/Scramble";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiActivity, FiArrowLeft, FiArrowRight, FiArrowUpRight, FiBookOpen,
  FiBox, FiCpu, FiDisc, FiEye, FiGlobe, FiLayers,
  FiMic, FiSun, FiZap,
} from "react-icons/fi";
import Diagram from "./Diagram";
import { features, models, uses } from "./catalog";

const names = Object.keys(models);
const icons = [FiDisc, FiEye, FiMic, FiActivity, FiZap, FiGlobe, FiSun, FiBookOpen, FiCpu, FiLayers];


function Mark({ name }) {
  const i = names.indexOf(name);
  const Icon = icons[i];
  return <span className="pg-mark" aria-hidden="true"><Icon /></span>;
}

export default function ModelExplorer({ local }) {
  const [name, setName] = useState("One");
  const demo = local && { One: "nrml", Vision: "labs", Audio: "audio", Scholar: "scholar", Atlas: "atlas" }[name];

  useEffect(() => {
    function sync() {
      setName(names.find(n => n.toLowerCase() === location.hash.slice(1)) || "One");
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function select(next) {
    location.hash = next.toLowerCase();
    setName(next);
    window.scrollTo(0, 0);
  }

  return <main className="pg">
    <div className="pg-shell">
      <aside>
        <div className="pg-caption">Model family</div>
        <nav aria-label="NRML models">
          {names.map(n => <button key={n} aria-pressed={name === n} onClick={() => select(n)}>
            <Mark name={n} /> NRML {n}
          </button>)}
        </nav>
        <select aria-label="Choose model" value={name} onChange={e => select(e.target.value)}>
          {names.map(n => <option key={n} value={n}>NRML {n}</option>)}
        </select>
        <Link href="/developers"><FiBox /> Build with NRML <FiArrowUpRight /></Link>
      </aside>
      <section aria-labelledby="model-name">
        <div className="pg-head">
          <div className="pg-status">In development</div>
          {[-1, 1].map(step => <button key={step} aria-label={step < 0 ? "Previous model" : "Next model"}
            onClick={() => select(names[(names.indexOf(name)+step+names.length)%names.length])}>
            {step < 0 ? <FiArrowLeft /> : <FiArrowRight />}
          </button>)}
        </div>
        <h1 id="model-name" aria-live="polite"><Scramble>{`NRML ${name}`}</Scramble></h1>
        <p className="pg-description">{models[name]}</p>
        <div className="pg-cards" key={name}>
          {features[name].map(([art, title, detail], i) => (
            <article key={title}>
              <h2>{title}</h2>
              <span aria-hidden="true">0{i+1}</span>
              <p>{detail}</p>
              <Diagram type={art} />
            </article>
          ))}
        </div>
        <div className="pg-uses">
          <h2>Use cases</h2>
          {uses.filter(use => use.models.includes(name)).map(use => (
            <div key={use.name}>
              <strong>{use.name}</strong>
              <p>{use.goal}</p>
            </div>
          ))}
        </div>
        <div className="pg-links">
          <Link href={`/touchpoint?topic=developers&model=${encodeURIComponent(name)}`}>
            Request access <FiArrowUpRight />
          </Link>
          <Link href="/developers">Build with NRML <FiArrowRight /></Link>
          {demo && <Link href={`/app/preview?tab=${demo}`}>Local workspace <FiArrowUpRight /></Link>}
        </div>
      </section>
    </div>
  </main>;
}
