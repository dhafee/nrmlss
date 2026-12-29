import { useRef, useState } from "react";
import "./HealthOverview.css";
import { FiActivity, FiArrowUpRight, FiMoon, FiSun, FiX } from "react-icons/fi";
import { saveCheckIn } from "@/app/app/actions";
import { average, checkInFields, metrics, parseCheckIn, sourceLabel } from "@/lib/health-signals.mjs";

const icons = { sleepHours: FiMoon, energy: FiSun, steps: FiActivity };
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });

export function CheckIn({ day, onPreviewSave }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const editing = Object.keys(checkInFields).some(key => day.values[key] != null);

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const values = parseCheckIn(fields);
    if (!values) return setError("Enter at least one valid measurement.");
    setBusy(true);
    try {
      if (onPreviewSave) {
        onPreviewSave(values);
      } else {
        const result = await saveCheckIn(day.date, fields);
        if (result.error) return setError(result.error);
      }
      dialog.current?.close();
      setSaved(true);
    } catch {
      setError("Couldn’t save your check-in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="app-btn" onClick={() => {
        dialog.current.querySelector("form").reset();
        setError("");
        setSaved(false);
        dialog.current.showModal();
      }}>{editing ? "Edit check-in" : "Daily check-in"}</button>
      {saved && <span role="status">{onPreviewSave ? "Preview updated" : "Check-in saved"}</span>}
      <dialog ref={dialog} className="check-dialog" aria-labelledby="check-title"
        onCancel={event => { if (busy) event.preventDefault(); }}>
        <form key={JSON.stringify(day.values)} onSubmit={submit}>
          <div className="health-between">
            <h2 id="check-title">Daily check-in</h2>
            <button type="button" aria-label="Close" disabled={busy} onClick={() => dialog.current.close()}><FiX /></button>
          </div>
          <p>{day.date} · UTC · Self-reported</p>
          <p>Enter what you know. Blank fields clear earlier manual entries for today.</p>
          {Object.entries(checkInFields).map(([key, field]) => (
            <label key={key}>
              {field.label} ({field.unit === "/10" ? "1–10" : field.unit})
              <input type="number" name={key} min={field.min} max={field.max} step={field.step}
                defaultValue={day.values[key] ?? ""} placeholder="Optional" />
            </label>
          ))}
          {error && <p role="alert">{error}</p>}
          <button className="app-btn" disabled={busy}>
            {busy ? "Saving…" : onPreviewSave ? "Update preview" : "Save check-in"}
          </button>
        </form>
      </dialog>
    </>
  );
}

export function HealthOverview({ week, openModel }) {
  const today = week.at(-1).values;
  const available = Object.keys(metrics).filter(key =>
    key in checkInFields || week.some(day => day.values[key] != null));
  const [choice, setChoice] = useState("");
  const key = available.includes(choice) ? choice : available.find(id => week.some(day => day.values[id] != null)) || "sleepHours";
  const values = week.map(day => day.values[key]).filter(value => value != null);
  const max = Math.max(1, ...values);
  const days = values.length;
  const model = ["steps", "strain"].includes(key) ? "motion" :
    ["energy", "readiness"].includes(key) ? "one" : "pulse";

  return (
    <>
      <div className="signal-tiles">
        {available.map(id => {
          const Icon = icons[id] ?? FiActivity;
          return (
            <button key={id} aria-pressed={key === id} onClick={() => setChoice(id)}>
              <Icon aria-hidden="true" />
              {metrics[id].label}
              <strong>{today[id]?.toLocaleString("en-US") ?? "—"} <small>{metrics[id].unit}</small></strong>
              <small>{today[id] == null ? "No entry today" : sourceLabel(id)}</small>
            </button>
          );
        })}
      </div>
      <div className="health-columns">
        <article className="health-card week-readings">
          <div className="health-between">
            <h2>{metrics[key].label}</h2>
            <span>Last 7 days · UTC</span>
          </div>
          {days ? (
            <>
              <p>{average(values).toLocaleString("en-US")} {metrics[key].unit} average · {days} of 7 days recorded</p>
              <div className="reading-bars" aria-label={metrics[key].unit} role="list">
                {week.map(({ date, values }) => {
                  const value = values[key];
                  return (
                    <div key={date} role="listitem" title={date}>
                      {value?.toLocaleString("en-US") ?? "—"}
                      <i style={{ height: value == null ? 0 : Math.max(1, 72 * value / max) + "%" }} />
                      {weekday.format(new Date(date))}
                    </div>
                  );
                })}
              </div>
              <p>{sourceLabel(key)} · A dash means no reading.</p>
            </>
          ) : (
            <div className="health-empty">
              <h3>Start with a check-in</h3>
              <p>Record {metrics[key].label.toLowerCase()} to start the weekly preview. Full daily tracking is coming to the mobile apps.</p>
            </div>
          )}
        </article>
        <article className="health-card model-feature">
          <span>NRML · Model workspace</span>
          <h2>Explore your health data</h2>
          <p>Review the readings behind your summary and see what One, Pulse, and Motion can use.</p>
          <button className="app-btn" onClick={() => openModel(model)}>
            Explore NRML <FiArrowUpRight aria-hidden="true" />
          </button>
        </article>
      </div>
    </>
  );
}
