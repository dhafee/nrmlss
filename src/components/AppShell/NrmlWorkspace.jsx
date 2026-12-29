"use client";

import { useId, useState } from "react";
import NrmlAtlas from "./NrmlAtlas";
import NrmlAudio from "./NrmlAudio";
import NrmlScholar from "./NrmlScholar";
import { FiMic, FiActivity, FiBarChart2, FiBookOpen, FiChevronDown, FiGlobe, FiLayers, FiZap } from "react-icons/fi";
import AskNrml from "./AskNrml";
import { average, metrics, modelProfiles, modelReadings } from "@/lib/health-signals.mjs";

const modelIcons = { one: FiLayers, pulse: FiActivity, motion: FiZap };

const researchEnabled = process.env.NODE_ENV === "development";

function ModelChoices({ model, setModel, audioEnabled }) {
  return (
    <div className={`model-switcher${audioEnabled ? " has-audio" : ""}${researchEnabled ? " has-scholar has-atlas" : ""}`} role="group" aria-label="Choose a model">
      {Object.entries(modelProfiles).map(([id, item]) => {
        const Icon = modelIcons[id];
        return (
          <button key={id} type="button" onClick={() => setModel(id)} aria-pressed={id === model}
            aria-label={item.name} title={item.focus}>
            <Icon aria-hidden="true" />
            <span>{item.name}</span>
          </button>
        );
      })}
      {audioEnabled && <button type="button" onClick={() => setModel("audio")} aria-pressed={model === "audio"}>
        <FiMic aria-hidden="true"/> NRML Audio
      </button>}
      {researchEnabled && <button type="button" onClick={() => setModel("scholar")} aria-pressed={model === "scholar"}>
        <FiBookOpen aria-hidden="true"/> NRML Scholar
      </button>}
      {researchEnabled && <button type="button" onClick={() => setModel("atlas")} aria-pressed={model === "atlas"}>
        <FiGlobe aria-hidden="true"/> NRML Atlas
      </button>}
    </div>
  );
}

function WeeklyReadings({ readings }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <>
      <button className="ask-week-toggle" type="button" aria-expanded={open}
        aria-controls={panelId} onClick={() => setOpen(!open)}>
        <FiBarChart2 aria-hidden="true" />
        This week’s readings
        <FiChevronDown aria-hidden="true" />
      </button>
      <div className="ask-week" id={panelId} hidden={!open}>
        <p>Daily averages · Last 7 days (UTC)</p>
        <dl>
          {modelProfiles.one.fields.map(key => {
            const group = readings.filter(item => item.metric === key);
            if (!group.length) return null;
            const value = average(group.map(item => item.value));
            const { label, unit } = metrics[key];
            return (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{value.toLocaleString("en-US")}{unit.startsWith("/") || unit === "%" ? "" : " "}{unit}</dd>
                <dd>{group.length} of 7 days recorded</dd>
              </div>
            );
          })}
        </dl>
      </div>
    </>
  );
}

function LocalComparison({ readings, fields }) {
  const comparisons = fields.flatMap(key => {
    const group = readings.filter(item => item.metric === key);
    if (group.length < 2) return [];
    const first = group[0];
    const last = group.at(-1);
    return (
      <div key={key}>
        <strong>{metrics[key].label}</strong>
        <p>{first.date} to {last.date}</p>
        <p>{first.value.toLocaleString("en-US")} → {last.value.toLocaleString("en-US")} {last.unit}</p>
      </div>
    );
  });
  if (!comparisons.length) {
    return <p>Record the same measure on two days to compare readings here.</p>;
  }
  return (
    <div className="local-comparison">
      <h3>First and latest readings</h3>
      {comparisons}
    </div>
  );
}

function ReportConversation({ labContext, preview, userName, onLeaveReport, onBackToLabs }) {
  const [turns, setTurns] = useState([]);
  const [approved, setApproved] = useState(false);
  return (
    <section className="app-view model-workspace">
      <div className="model-toolbar">
        <button type="button" onClick={onBackToLabs}>← Labs · {labContext.current.date}</button>
        <button type="button" onClick={onLeaveReport}>Switch to weekly readings</button>
      </div>
      <AskNrml lab={labContext} userName={userName} preview={preview} turns={turns} setAskTurns={setTurns}
        approved={approved} setApproved={setApproved} />
    </section>
  );
}

export default function NrmlWorkspace({ active, audioEnabled, askTopic, preview, week, enabledModels, model, setModel, askTurns = [], setAskTurns, askApproved, setAskApproved, userName, labContext, onLeaveReport, onBackToLabs }) {
  if (labContext) return <ReportConversation labContext={labContext} preview={preview} userName={userName}
    onLeaveReport={onLeaveReport} onBackToLabs={onBackToLabs} />;
  if (model === "scholar") return (
    <section className="app-view model-workspace">
      <div className="model-toolbar"><ModelChoices model={model} setModel={setModel} audioEnabled={audioEnabled}/></div>
      {active && (researchEnabled ? <NrmlScholar preview={preview} userName={userName} /> : <p>Scholar requires the local development workspace.</p>)}
    </section>
  );
  if (model === "atlas") return (
    <section className="app-view model-workspace">
      <div className="model-toolbar"><ModelChoices model={model} setModel={setModel} audioEnabled={audioEnabled}/></div>
      {active && (researchEnabled ? <NrmlAtlas preview={preview} userName={userName} /> : <p>Atlas requires the local development workspace.</p>)}
    </section>
  );
  if (model === "audio") return (
    <section className="app-view model-workspace">
      <div className="model-toolbar"><ModelChoices model={model} setModel={setModel} audioEnabled={audioEnabled}/></div>
      {active && (audioEnabled ? <NrmlAudio userName={userName}/> : <p>Audio requires the local development gateway.</p>)}
    </section>
  );
  const profile = modelProfiles[model];
  const readings = modelReadings(week, model);
  const connected = enabledModels.includes(model);
  const askReady = model === "one" && connected && readings.length > 0;

  return (
    <section className="app-view model-workspace">
      <div className="model-toolbar">
        <ModelChoices model={model} setModel={setModel} audioEnabled={audioEnabled} />
        {askReady && <WeeklyReadings readings={readings} />}
      </div>
      {askReady ? (
        <AskNrml key={askTopic} topic={askTopic} preview={preview} readings={readings} turns={askTurns} setAskTurns={setAskTurns} approved={askApproved} setApproved={setAskApproved} userName={userName} />
      ) : (
        <div className="health-columns">
          <article className="health-card">
            <div className="health-between">
              <h2>{profile.focus}</h2>
              <span>7 days · UTC</span>
            </div>
            <p>Local averages from recorded days only. Expand a metric to review its source and dates.</p>
            {profile.fields.map(key => {
              const group = readings.filter(item => item.metric === key);
              if (!group.length) return null;
              return (
                <details key={key}>
                  <summary>{metrics[key].label} · {average(group.map(item => item.value))} {metrics[key].unit} · {group.length}/7 days</summary>
                  <p>{group[0].source}</p>
                  {group.map(row => (
                    <div className="health-between" key={row.date}>
                      <span>{row.date}</span>
                      <strong>{row.value} {row.unit}</strong>
                    </div>
                  ))}
                </details>
              );
            })}
            {!readings.length && <p>No matching readings. Add a check-in to get started.</p>}
          </article>
          <article className="health-card">
            <h2>{profile.name}</h2>
            <p>{connected ? "Waiting for readings" : "Model not connected · Local preview"}</p>
            <LocalComparison readings={readings} fields={profile.fields} />
            <p>No readings sent to a model.</p>
          </article>
        </div>
      )}
    </section>
  );
}
