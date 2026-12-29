"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FiCopy, FiMic, FiPlay, FiSearch, FiSquare, FiTrash2, FiUpload, FiActivity } from "react-icons/fi";
import { askAudio, transcribeVoice } from "@/app/app/actions";
import {
  acousticCards, alignSegments, analyzePcm, compareAcoustics, formatTime, visitSummary,
} from "@/lib/audio-analysis.mjs";
import { NrmlSolving, NrmlWelcome } from "./NrmlWelcome";
import "./AskNrml.css";
import "./NrmlAudio.css";

async function prepare(blob) {
  if (!blob.size || blob.size > 10 * 1024 * 1024) throw Error("Choose a nonempty audio file under 10 MB.");
  const context = new OfflineAudioContext(1, 1, 16000);
  const decoded = await context.decodeAudioData(await blob.arrayBuffer())
    .catch(() => { throw Error("This audio format couldn’t be decoded. Try a WAV or MP3."); });
  if (decoded.duration > 20.1 || decoded.duration < 0.25) throw Error("Use a clip between 0.25 and 20 seconds.");
  const length = Math.min(decoded.length, 320000);
  const samples = new Int16Array(length);
  const channels = Array.from({ length: decoded.numberOfChannels }, (_, i) => decoded.getChannelData(i));
  const bars = Array(72).fill(0);
  for (let i = 0; i < length; i++) {
    let sample = 0;
    for (const channel of channels) sample += channel[i];
    sample = Math.max(-1, Math.min(1, sample / channels.length));
    samples[i] = Math.round(sample * 32767);
    const index = Math.floor(i * bars.length / length);
    bars[index] = Math.max(bars[index], Math.abs(sample));
  }
  const peak = Math.max(...bars);
  if (peak < 0.004) throw Error("That clip sounds silent. Try speaking closer to the microphone.");
  let bytes = "";
  const view = new Uint8Array(samples.buffer);
  for (let i = 0; i < view.length; i += 16384) {
    bytes += String.fromCharCode(...view.subarray(i, Math.min(view.length, i + 16384)));
  }
  return { pcm: btoa(bytes), bars: bars.map(n => n / peak), samples, analysis: analyzePcm(samples) };
}

function EnergyChart({ analysis }) {
  const width = 640;
  const height = 92;
  return (
    <svg className="audio-energy" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Clip energy over time">
      {analysis.pauses.map(pause => (
        <rect key={`${pause.start}-${pause.end}`} x={pause.start / analysis.duration * width} y="8"
          width={Math.max(2, (pause.end - pause.start) / analysis.duration * width)} height="76" fill="#f1f1f1" />
      ))}
      {analysis.energy.map((value, index) => {
        const barWidth = width / analysis.energy.length - 2;
        const barHeight = Math.max(4, value * 68);
        return <rect key={index} x={index * (width / analysis.energy.length) + 1} y={height - 12 - barHeight}
          width={barWidth} height={barHeight} rx="2" fill="#121212" />;
      })}
    </svg>
  );
}

export default function NrmlAudio({ userName }) {
  const [status, setStatus] = useState("idle");
  const [clip, setClip] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [copied, setCopied] = useState(false);
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState([]);
  const [asking, setAsking] = useState(false);
  const [previous, setPrevious] = useState(null);
  const file = useRef(null);
  const session = useRef(null);
  const url = useRef("");
  const player = useRef(null);
  const mounted = useRef(false);
  const recording = status === "recording";
  const busy = status !== "idle";
  const segments = useMemo(() => clip?.analysis && text ? alignSegments(text, clip.analysis) : [], [clip, text]);
  const summary = segments.length ? visitSummary(segments) : null;
  const comparison = clip?.analysis && previous ? compareAcoustics(clip.analysis, previous) : null;

  function release() {
    const current = session.current;
    if (!current) return;
    clearInterval(current.clock);
    clearTimeout(current.limit);
    current.stream.getTracks().forEach(track => track.stop());
    session.current = null;
  }

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (session.current) session.current.recorder.onstop = null;
      release();
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, []);

  function clear() {
    if (clip?.analysis) setPrevious(clip.analysis);
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setText(""); setClip(null); setError(""); setCopied(false); setTurns([]); setQuestion("");
  }

  function seek(start) {
    if (!player.current) return;
    player.current.currentTime = start;
    player.current.play().catch(() => {});
  }

  async function transcribe(blob, name) {
    if (clip?.analysis) setPrevious(clip.analysis);
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setText(""); setClip(null); setError(""); setCopied(false); setTurns([]); setQuestion("");
    setStatus("preparing");
    try {
      if (!blob) {
        const response = await fetch("/audio/example-visit.wav");
        if (!response.ok) throw Error("The sample is unavailable.");
        blob = await response.blob();
      }
      const prepared = await prepare(blob);
      if (!mounted.current) return;
      url.current = URL.createObjectURL(blob);
      setClip({ name, bars: prepared.bars, url: url.current, blob, analysis: prepared.analysis });
      setStatus("transcribing");
      const result = await transcribeVoice(prepared.pcm);
      if (result.error) setError(result.error);
      else setText(result.transcript);
    } catch (err) {
      setError(err.message || "Couldn’t transcribe the clip. Try again.");
    } finally {
      setStatus("idle");
    }
  }

  function stop() {
    const current = session.current;
    if (!current) return;
    if (current.recorder.state !== "inactive") current.recorder.stop();
    release();
    setStatus("preparing");
  }

  async function record() {
    setStatus("requesting"); setError(""); setSeconds(0);
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) return stream.getTracks().forEach(track => track.stop());
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      session.current = { stream, recorder };
      recorder.ondataavailable = event => chunks.push(event.data);
      recorder.onstop = () => {
        release();
        if (mounted.current) transcribe(new Blob(chunks, { type: recorder.mimeType }), "Voice note");
      };
      recorder.start();
      session.current.clock = setInterval(() => setSeconds(n => n + 1), 1000);
      session.current.limit = setTimeout(stop, 19800);
      setStatus("recording");
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      release();
      setStatus("idle");
      setError("Microphone unavailable. Allow microphone access in your browser or upload a clip.");
    }
  }

  async function ask(nextQuestion) {
    const next = nextQuestion.trim();
    if (!next || asking || !segments.length) return;
    setAsking(true);
    setError("");
    setQuestion("");
    try {
      const result = await askAudio({ question: next, segments });
      if (result?.error) {
        setError(result.error);
        setQuestion(next);
        return;
      }
      setTurns(current => [...current, { question: next, ...result }].slice(-8));
      if (result.markers?.[0]) seek(result.markers[0].start);
    } catch {
      setError("Audio could not finish that lookup. Try again.");
      setQuestion(next);
    } finally {
      setAsking(false);
    }
  }

  const empty = !clip && !busy && !recording;

  return (
    <section className={`ask-stage audio-stage${empty ? " is-empty" : ""}`} aria-label="NRML Audio conversation">
      {empty ? (
        <NrmlWelcome userName={userName} title="What should I listen to?">
          Record or upload up to 20 seconds. Audio can transcribe the clip, mark when a topic came up, organize a visit note, and measure pauses and pitch.
        </NrmlWelcome>
      ) : (
        <div className="ask-messages">
          <article className="audio-panel">
            <div className="voice-wave" aria-hidden="true">
              {(clip?.bars || Array.from({ length: 72 }, (_, i) => 0.06 + Math.abs(Math.cos(i * 0.24) * Math.sin(i * 1.8) * Math.sin(i * Math.PI / 72)))).map((n, i) =>
                <i key={i} style={{ height: Math.max(5, n * 100) + "%" }} />)}
            </div>
            <h2>{recording ? `Recording · ${seconds}s` : clip ? clip.name : "Listening"}</h2>
            {clip && <audio ref={player} src={clip.url} controls aria-label="Play recording" />}
            {recording && <p>Stop when the note is finished. The clip stays on this Mac.</p>}
            {(busy && !recording) || asking ? <NrmlSolving label={asking ? "Finding the moment…" : status === "transcribing" ? "Transcribing…" : "Preparing audio…"} /> : null}
          </article>

          {clip && !busy && (
            <>
              <article className="audio-card">
                <p className="app-label">Transcript</p>
                <label>
                  <textarea value={text} rows={4} onChange={event => { setText(event.target.value); setCopied(false); }} />
                </label>
                <p>Check the transcript against the recording, especially names and numbers.</p>
                <div className="audio-tools">
                  {error && !text && <button type="button" onClick={() => transcribe(clip.blob, clip.name)}>Retry</button>}
                  <button type="button" disabled={!text.trim()} onClick={async () => {
                    try { await navigator.clipboard.writeText(text); setCopied(true); }
                    catch { setError("Select the text and copy it manually."); }
                  }}><FiCopy /> {copied ? "Copied" : "Copy text"}</button>
                  <button type="button" onClick={clear}><FiTrash2 /> Clear</button>
                </div>
              </article>

              {!!segments.length && (
                <article className="audio-card">
                  <p className="app-label">Time markers</p>
                  <div className="audio-markers">
                    {segments.map(segment => (
                      <button key={segment.id} type="button" onClick={() => seek(segment.start)}>
                        <strong>{formatTime(segment.start)}–{formatTime(segment.end)}</strong>
                        <span>{segment.text}</span>
                      </button>
                    ))}
                  </div>
                </article>
              )}

              {summary && (
                <article className="audio-card">
                  <p className="app-label">Visit summary</p>
                  {summary.groups.map(group => (
                    <div key={group.id} className="audio-topic">
                      <h3>{group.label}</h3>
                      {group.segments.map(segment => (
                        <button key={segment.id} type="button" onClick={() => seek(segment.start)}>
                          <strong>{formatTime(segment.start)}</strong>
                          <span>{segment.text}</span>
                        </button>
                      ))}
                    </div>
                  ))}
                  {!!summary.leftover.length && (
                    <div className="audio-topic">
                      <h3>Other notes</h3>
                      {summary.leftover.map(segment => <p key={segment.id}>{segment.text}</p>)}
                    </div>
                  )}
                  <div className="audio-review">
                    <p>{summary.review}</p>
                    <div className="audio-review-topics">
                      {summary.followUps.map(label => <span key={label}>{label}</span>)}
                    </div>
                  </div>
                </article>
              )}

              {clip.analysis && (
                <article className="audio-card">
                  <p className="app-label">Acoustic research</p>
                  <EnergyChart analysis={clip.analysis} />
                  <dl className="audio-stats">
                    {acousticCards(clip.analysis, text).map(card => (
                      <div key={card.label}><dt>{card.label}</dt><dd>{card.value}</dd></div>
                    ))}
                  </dl>
                  {comparison && (
                    <table className="audio-compare">
                      <caption>Compared with the previous clip in this session</caption>
                      <thead><tr><th>Measure</th><th>This clip</th><th>Previous</th></tr></thead>
                      <tbody>
                        {comparison.map(row => (
                          <tr key={row.label}><td>{row.label}</td><td>{row.current}</td><td>{row.previous}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </article>
              )}

              {turns.map((turn, index) => (
                <article key={index} className="ask-thread-item">
                  <div className="ask-bubble ask-bubble-user"><p>{turn.question}</p></div>
                  <div className={`ask-bubble ask-bubble-assistant${turn.safety ? " is-safety" : ""}`}>
                    <strong>{turn.safety ? "NRML · Safety" : "NRML Audio"}</strong>
                    <p>{turn.summary}</p>
                    {turn.fallback && !turn.safety && <small>Matched against the transcript on this Mac.</small>}
                  </div>
                </article>
              ))}
            </>
          )}
        </div>
      )}

      {error && <p role="alert">{error}</p>}

      {empty && (
        <>
          <div className="audio-start">
            <button type="button" className="audio-record" onClick={record}><FiMic /> Record</button>
            <button type="button" onClick={() => file.current.click()}><FiUpload /> Upload audio</button>
            <button type="button" onClick={() => transcribe(null, "Sample visit note")}><FiPlay /> Try a sample</button>
          </div>
          <div className="audio-features">
            <button type="button" onClick={() => transcribe(null, "Sample visit note")}>
              <FiPlay aria-hidden="true" />
              <strong>Sample visit note</strong>
              <small>Transcribe sleep, walking, and the review question.</small>
            </button>
            <article>
              <FiSearch aria-hidden="true" />
              <strong>Time markers</strong>
              <small>After a transcript, ask when a topic came up.</small>
            </article>
            <article>
              <FiActivity aria-hidden="true" />
              <strong>Pauses and pitch</strong>
              <small>Measure rhythm, pauses, and pitch from the clip.</small>
            </article>
          </div>
        </>
      )}

      {recording && (
        <div className="audio-tools audio-start">
          <button type="button" className="app-btn" onClick={stop}><FiSquare /> Stop &amp; transcribe</button>
        </div>
      )}

      {clip && !busy && (
        <form className="ask-composer" onSubmit={event => { event.preventDefault(); ask(question); }}>
          <div className="ask-composer-card">
            <div className="ask-composer-box">
              {asking ? <NrmlSolving label="Finding the moment…" /> : (
                <>
                  <textarea
                    value={question}
                    onChange={event => setQuestion(event.target.value)}
                    onKeyDown={event => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        ask(question);
                      }
                    }}
                    maxLength={500}
                    rows={2}
                    placeholder="When was sleep mentioned?"
                  />
                  <div className="ask-composer-tools">
                    <small>Audio marks phrases from this clip. It does not diagnose or treat.</small>
                    <button className="ask-send" disabled={!question.trim() || !segments.length} aria-label="Send">
                      <FiSearch aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </form>
      )}

      <input ref={file} type="file" accept="audio/*" hidden onChange={event => {
        const audio = event.target.files[0];
        event.target.value = "";
        if (audio) transcribe(audio, audio.name);
      }} />
      <small className="audio-lock">Processed on this Mac. Audio and text clear when you leave.</small>
    </section>
  );
}
