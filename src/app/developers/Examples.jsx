"use client";

import { useState, useEffect, useRef } from "react";
import { FiActivity, FiCheck, FiChevronDown, FiChevronRight, FiCopy, FiDisc, FiEye, FiFileText, FiLayers, FiMic, FiUsers } from "react-icons/fi";

const icons = {
  one: FiDisc, vision: FiEye, audio: FiMic, daily: FiActivity,
  domains: FiLayers, labs: FiFileText, sharing: FiUsers,
};

function CodeSample({ text, title }) {
  const code = useRef(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2400);
    return () => clearTimeout(timer);
  }, [message]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      if (!code.current) return;
      window.getSelection()?.selectAllChildren(code.current);
      setMessage("Selected");
    }
  }

  return (
    <>
      <button className="dev-copy" onClick={copy} aria-live="polite">
        {message === "Copied" ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
        {message || "Copy"}
      </button>
      <pre ref={code} tabIndex={0} aria-label={title}>
        <code>{text.split(/("(?:\\.|[^"\\])*":?)/g).map((token, i) =>
          i % 2 ? <span key={i} className={token.endsWith(":") ? "dev-key" : "dev-value"}>{token}</span> : token
        )}</code>
      </pre>
    </>
  );
}

export default function Examples({ items, api = false }) {
  const [selected, setSelected] = useState(0);
  const [side, setSide] = useState(api ? "input" : "output");
  const example = items[selected];
  const labels = api ? { input: "Request", output: "Response" } : { input: "Input", output: "Output" };
  const title = example.name + " " + labels[side];

  return (
    <div className="dev-examples">
      <div className="dev-choices" role="group" aria-label={api ? "Endpoint" : "Model"}>
        {items.map(({ name, icon, description }, index) => {
          const Icon = icons[icon];
          return (
            <button key={name} aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <Icon aria-hidden="true" />
              <span>{name}<small>{description}</small></span>
              <FiChevronRight aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <div className="dev-picker">
        <select aria-label={api ? "Endpoint" : "Model"} value={selected}
          onChange={event => setSelected(Number(event.target.value))}>
          {items.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
        </select>
        <FiChevronDown aria-hidden="true" />
        <p>{example.description}</p>
      </div>
      <div className="dev-console">
        <div className="dev-switch" role="group" aria-label="Example view">
          {Object.entries(labels).map(([key, label]) =>
            <button key={key} aria-pressed={key === side} onClick={() => setSide(key)}>{label}</button>
          )}
        </div>
        <CodeSample key={title} title={title} text={JSON.stringify(example[side], null, 2)} />
        <div className="dev-filename" aria-live="polite">
          <span>{api ? example.input.method + " " + example.input.path : example.name}</span>
          <span>Sample JSON</span>
        </div>
      </div>
    </div>
  );
}
