"use client";

import { useEffect, useRef, useState } from "react";
import { FiMic, FiUpload, FiPlay, FiSquare, FiCopy, FiTrash2, FiLock } from "react-icons/fi";
import { transcribeVoice } from "@/app/app/actions";
import "./NrmlAudio.css";

// Decode on device and send mono audio only. Discard container metadata.
async function prepare(blob) {
  if (!blob.size || blob.size > 10 * 1024 * 1024) throw Error("Choose a nonempty audio file under 10 MB.");
  const context = new OfflineAudioContext(1, 1, 16000);
  const decoded = await context.decodeAudioData(await blob.arrayBuffer())
    .catch(() => { throw Error("This audio format couldn’t be decoded. Try a WAV or MP3."); });
  if (decoded.duration > 20.1 || decoded.duration < 0.25) throw Error("Use a clip between 0.25 and 20 seconds.");
  const length = Math.min(decoded.length,320000);
  const data = new DataView(new ArrayBuffer(length * 2));
  const channels = Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));
  const bars = Array(72).fill(0);
  for (let i=0; i<length; i++) {
    let sample=0;
    for (const channel of channels) sample += channel[i];
    sample = Math.max(-1, Math.min(1, sample / channels.length));
    data.setInt16(i*2, Math.round(sample*32767), true);
    const index = Math.floor(i*bars.length/length);
    bars[index] = Math.max(bars[index], Math.abs(sample));
  }
  const peak = Math.max(...bars);
  if (peak < 0.004) throw Error("That clip sounds silent. Try speaking closer to the microphone.");
  let bytes = "";
  for (let i=0; i<data.byteLength; i+=16384) {
    bytes += String.fromCharCode(...new Uint8Array(data.buffer, i, Math.min(16384,data.byteLength-i)));
  }
  return { pcm:btoa(bytes), bars:bars.map(n=>n/peak) };
}

export default function NrmlAudio() {
  const [status,setStatus] = useState("idle");
  const [clip,setClip] = useState(null);
  const [text,setText] = useState("");
  const [error,setError] = useState("");
  const [seconds,setSeconds] = useState(0);
  const [copied,setCopied] = useState(false);
  const file = useRef(null);
  const session = useRef(null);
  const url = useRef("");
  const mounted = useRef(false);
  const recording = status === "recording";
  const busy = status !== "idle";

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
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setText(""); setClip(null); setError(""); setCopied(false);
  }

  async function transcribe(blob, name) {
    clear();
    setStatus("preparing");
    try {
      if (!blob) {
        const response = await fetch("/audio/example.wav");
        if (!response.ok) throw Error("The sample is unavailable.");
        blob = await response.blob();
      }
      const {pcm,bars} = await prepare(blob);
      if (!mounted.current) return;
      url.current = URL.createObjectURL(blob);
      setClip({ name, bars, url:url.current, blob });
      setStatus("transcribing");
      const result = await transcribeVoice(pcm);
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
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (!mounted.current) return stream.getTracks().forEach(track=>track.stop());
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      session.current = {stream, recorder};
      recorder.ondataavailable = event => chunks.push(event.data);
      recorder.onstop = () => {
        release();
        if (mounted.current) transcribe(new Blob(chunks,{type:recorder.mimeType}),"Voice note");
      };
      recorder.start();
      session.current.clock = setInterval(()=>setSeconds(n=>n+1),1000);
      session.current.limit = setTimeout(stop,19800);
      setStatus("recording");
    } catch {
      stream?.getTracks().forEach(track=>track.stop());
      release();
      setStatus("idle");
      setError("Microphone unavailable. Allow microphone access in your browser or upload a clip.");
    }
  }

  return <section className="voice" aria-label="Voice transcription">
    <div className="voice-panel">
      <div className="voice-wave" aria-hidden="true">
        {(clip?.bars || Array.from({length:72},(_,i)=>.06+Math.abs(Math.cos(i*.24)*Math.sin(i*1.8)*Math.sin(i*Math.PI/72)))).map((n,i)=>
          <i key={i} style={{height:Math.max(5,n*100)+"%"}}/>)}
      </div>
      <h2>{recording ? "Recording · "+seconds+"s" : clip ? clip.name : "Turn speech into text"}</h2>
      {clip && <audio src={clip.url} controls aria-label="Play recording"/>}
      {!clip && <p>Record or upload up to 20 seconds of speech. Short English voice notes work best.</p>}
      <div className="voice-tools">
        {recording ? <button className="app-btn" onClick={stop}><FiSquare/> Stop &amp; transcribe</button> :
          !clip && !busy && <>
            <button className="app-btn" onClick={record}><FiMic/> Record</button>
            <button onClick={()=>file.current.click()}><FiUpload/> Upload audio</button>
            <button onClick={()=>transcribe(null,"Sample voice note")}><FiPlay/> Try a sample</button>
          </>}
        <input ref={file} type="file" accept="audio/*" hidden onChange={event=>{
          const audio = event.target.files[0];
          event.target.value = "";
          if (audio) transcribe(audio,audio.name);
        }}/>
        {busy && !recording && <p role="status">{{requesting:"Waiting for microphone access…",preparing:"Preparing audio…",transcribing:"Transcribing on this Mac…"}[status]}</p>}
      </div>
      <small><FiLock/> Processed on this Mac. Audio and text clear when you leave.</small>
    </div>
    {error && <p role="alert">{error}</p>}
    {clip && !busy && <div className="voice-result">
      <label>Transcript<textarea value={text} rows={5} onChange={e=>{setText(e.target.value);setCopied(false)}}/></label>
      <p>Check the transcript against the recording, especially names and numbers.</p>
      <div className="voice-tools">
        {error && !text && <button onClick={()=>transcribe(clip.blob,clip.name)}>Retry</button>}
        <button disabled={!text.trim()} onClick={async()=>{
          try { await navigator.clipboard.writeText(text); setCopied(true); }
          catch { setError("Select the text and copy it manually."); }
        }}><FiCopy/> {copied ? "Copied" : "Copy text"}</button>
        <button onClick={clear}><FiTrash2/> Clear</button>
      </div>
    </div>}
  </section>;
}
