"use client";

import { useEffect, useState } from "react";
import { FiArrowUpRight, FiDownload, FiLock, FiRefreshCw } from "react-icons/fi";
import { visualStyles } from "@/lib/visual.mjs";
import { generateVisual } from "./action";
import Anatomy from "./Anatomy";
import "./visual.css";

const subjects = {
  "Red blood cells": "A small cluster of deep red blood cells drifting in plasma, soft side lighting and a pale ivory background",
  "Neuron": "A single silver neuron with branching dendrites, fine luminous connections on a charcoal background",
  "Heart": "An anatomical heart in muted terracotta and graphite on a warm white background",
};

export default function VisualStudio({ visible, preview }) {
  const [anatomy, setAnatomy] = useState(false);
  const [prompt, setPrompt] = useState(subjects["Red blood cells"]);
  const [size, setSize] = useState(1024);
  const [style, setStyle] = useState("studio");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!busy) return;
    const start = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [busy]);

  async function render(event) {
    event.preventDefault();
    if (busy || !prompt.trim()) return;
    setBusy(true);
    setElapsed(0);
    setError("");
    try {
      const response = await generateVisual(preview, prompt, style, size);
      if (response.error) setError(response.error);
      else setResult({ image: response.image, prompt, style, size });
    } catch {
      setError("Lost the connection to the local server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!visible) return null;
  return (
    <>
    <div className="visual-choices visual-modes" role="group" aria-label="Visual tools">
      <button type="button" aria-pressed={!anatomy} onClick={() => setAnatomy(false)}>{busy ? "Generating…" : "Image generator"}</button>
      <button type="button" aria-pressed={anatomy} onClick={() => setAnatomy(true)}>3D anatomy</button>
    </div>
    {anatomy ? <Anatomy /> : <section className="visual-studio" aria-label="NRML Visual">
      <form onSubmit={render}>
        <small><FiLock aria-hidden="true" /> On this Mac · FLUX.1 Schnell</small>
        <h2>NRML Visual</h2>
        <p>Create an educational illustration. Leave out personal details and patient information.</p>
        <label htmlFor="visual-prompt">Describe the image</label>
        <textarea id="visual-prompt" maxLength={350} rows={4} disabled={busy} value={prompt}
          onChange={event => setPrompt(event.target.value)} required />
        <div className="visual-choices" role="group" aria-label="Example prompts">
          {Object.entries(subjects).map(([label, value]) => (
            <button key={label} type="button" disabled={busy} onClick={() => setPrompt(value)}>{label}</button>
          ))}
        </div>
        <fieldset disabled={busy}>
          <legend>Style</legend>
          <div className="visual-choices">
            {Object.entries(visualStyles).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={style === id} onClick={() => setStyle(id)}>{label}</button>
            ))}
          </div>
          {style === "studio" && <p className="visual-hint">A still image with depth, texture and studio lighting.</p>}
        </fieldset>
        <fieldset disabled={busy}>
          <legend>Resolution</legend>
          <div className="visual-choices">
            {[512, 1024].map(n => <button key={n} type="button" aria-pressed={size === n}
              onClick={() => setSize(n)}>{n} × {n}</button>)}
          </div>
        </fieldset>
        <button className="visual-render" disabled={busy || !prompt.trim()}>
          {busy ? "Generating…" : result ? "Generate again" : "Generate image"}
          {busy ? <FiRefreshCw aria-hidden="true" /> : <FiArrowUpRight aria-hidden="true" />}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      <figure>
        <div className="visual-frame" aria-busy={busy}>
          {result && !busy ? <img width={result.size} height={result.size} src={result.image} alt={"AI illustration requested for " + result.prompt} /> :
            <>
              <svg viewBox="-150 -150 300 300" aria-hidden="true">
                {Array.from({ length: 48 }, (_, i) => (
                  <ellipse key={i} rx="112" ry="54" cx="14" transform={`rotate(${i * 7.5})`}/>
                ))}
              </svg>
              <span>{busy ? `Rendering locally · ${elapsed}s` : "Image preview"}</span>
            </>}
        </div>
        <figcaption>
          <span role="status">{busy ? "Keep this page open while the model runs." : result
            ? `${visualStyles[result.style]} · ${result.size} × ${result.size}` : `${size} × ${size} · PNG`}</span>
          {result && !busy && <a href={result.image} download={`nrml-${result.style}-${result.size}.png`}><FiDownload aria-hidden="true" /> Download</a>}
        </figcaption>
        <p>Generated images may contain anatomical errors. For education only.</p>
      </figure>
    </section>}
    </>
  );
}
