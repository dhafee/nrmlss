const TOPICS = [
  { id: "sleep", label: "Sleep", pattern: /\b(sleep|slept|woke|night|bedtime)\b/i },
  { id: "energy", label: "Energy", pattern: /\b(energy|tired|fatigue)\b/i },
  { id: "movement", label: "Movement", pattern: /\b(walk|walked|walking|steps|activity)\b/i },
  { id: "follow-up", label: "Follow-up", pattern: /\b(review|question|follow[- ]?up|can we)\b/i },
];

const STOP = new Set("a an the of to in on for and or how does do what is are was were with from about when where which this that these those can could should would my our your their than then them they who whom why been being have has had not no yes any all more most least mention mentioned say said clip recording note visit".split(" "));

export function formatTime(seconds) {
  const value = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(value / 60);
  const rest = value - minutes * 60;
  return `${minutes}:${rest.toFixed(1).padStart(4, "0")}`;
}

function rms(samples, start, end) {
  let sum = 0;
  for (let i = start; i < end; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / Math.max(1, end - start)) / 32768;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function pitchHz(samples, start, end, sampleRate) {
  const size = end - start;
  if (size < 64) return 0;
  const minLag = Math.floor(sampleRate / 400);
  const maxLag = Math.min(size - 2, Math.floor(sampleRate / 80));
  let bestLag = 0;
  let best = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    for (let i = 0; i < size - lag; i++) corr += samples[start + i] * samples[start + i + lag];
    if (corr > best) {
      best = corr;
      bestLag = lag;
    }
  }
  return bestLag ? sampleRate / bestLag : 0;
}

export function analyzePcm(samples, sampleRate = 16000) {
  const pcm = samples instanceof Int16Array ? samples : Int16Array.from(samples || []);
  const duration = pcm.length / sampleRate;
  const hop = Math.round(sampleRate * 0.02);
  const frames = [];
  for (let start = 0; start < pcm.length; start += hop) {
    const end = Math.min(pcm.length, start + hop);
    frames.push({ start: start / sampleRate, end: end / sampleRate, rms: rms(pcm, start, end) });
  }
  const peak = Math.max(...frames.map(frame => frame.rms), 0);
  const threshold = Math.max(0.012, peak * 0.18);
  const pauses = [];
  const voiced = [];
  let run = null;
  for (const frame of frames) {
    const silent = frame.rms < threshold;
    if (!run || run.silent !== silent) {
      if (run) (run.silent ? pauses : voiced).push(run);
      run = { silent, start: frame.start, end: frame.end };
    } else {
      run.end = frame.end;
    }
  }
  if (run) (run.silent ? pauses : voiced).push(run);
  const keptPauses = pauses.filter(item => item.end - item.start >= 0.18 && item.start > 0.04 && item.end < duration - 0.04);
  const keptVoiced = voiced.filter(item => item.end - item.start >= 0.08);
  const pitches = [];
  for (const region of keptVoiced) {
    const start = Math.floor(region.start * sampleRate);
    const end = Math.min(pcm.length, Math.floor(region.end * sampleRate));
    for (let offset = start; offset + Math.round(sampleRate * 0.04) <= end; offset += hop * 2) {
      const hz = pitchHz(pcm, offset, offset + Math.round(sampleRate * 0.04), sampleRate);
      if (hz >= 80 && hz <= 400) pitches.push(hz);
    }
  }
  const voicedSeconds = keptVoiced.reduce((sum, item) => sum + (item.end - item.start), 0);
  const energy = Array.from({ length: 72 }, (_, index) => {
    const from = Math.floor(index * frames.length / 72);
    const to = Math.max(from + 1, Math.floor((index + 1) * frames.length / 72));
    return Math.max(...frames.slice(from, to).map(frame => frame.rms), 0);
  });
  const energyPeak = Math.max(...energy, 0.0001);
  return {
    duration,
    voicedSeconds,
    pauseCount: keptPauses.length,
    longestPause: keptPauses.reduce((max, item) => Math.max(max, item.end - item.start), 0),
    medianPitchHz: Math.round(median(pitches)),
    pauses: keptPauses.map(item => ({ start: item.start, end: item.end })),
    voiced: keptVoiced.map(item => ({ start: item.start, end: item.end })),
    energy: energy.map(value => value / energyPeak),
  };
}

export function splitTranscript(text) {
  return String(text || "")
    .split(/(?<=[.!?])\s+/)
    .map(part => part.trim())
    .filter(Boolean);
}

function speechClock(analysis) {
  const voiced = analysis.voiced.length ? analysis.voiced : [{ start: 0, end: analysis.duration }];
  const spans = [];
  let cursor = 0;
  for (const region of voiced) {
    const length = Math.max(0, region.end - region.start);
    spans.push({ from: cursor, to: cursor + length, start: region.start, end: region.end });
    cursor += length;
  }
  return { spans, total: cursor || analysis.duration };
}

function timeAt(clock, offset) {
  const point = Math.min(clock.total, Math.max(0, offset));
  const span = clock.spans.find(item => point <= item.to) || clock.spans.at(-1);
  if (!span) return 0;
  const ratio = span.to === span.from ? 0 : (point - span.from) / (span.to - span.from);
  return span.start + ratio * (span.end - span.start);
}

export function alignSegments(text, analysis) {
  const phrases = splitTranscript(text);
  if (!phrases.length) return [];
  const clock = speechClock(analysis);
  const weights = phrases.map(phrase => Math.max(1, phrase.replace(/\s+/g, "").length));
  const total = weights.reduce((sum, value) => sum + value, 0);
  let cursor = 0;
  return phrases.map((phrase, index) => {
    const start = timeAt(clock, clock.total * cursor / total);
    cursor += weights[index];
    const end = timeAt(clock, clock.total * cursor / total);
    return { id: index + 1, text: phrase, start, end: Math.max(end, start + 0.05) };
  });
}

const ALIASES = {
  sleep: ["sleep", "slept", "asleep"],
  slept: ["sleep", "slept"],
  walk: ["walk", "walked", "walking"],
  walked: ["walk", "walked", "walking"],
  walking: ["walk", "walked", "walking"],
  energy: ["energy", "tired", "fatigue"],
};

function tokens(text) {
  return (String(text).toLowerCase().match(/[a-z0-9]+/g) || []).filter(token => token.length > 2 && !STOP.has(token));
}

function matchesToken(segment, token) {
  const bag = new Set(tokens(segment.text));
  return (ALIASES[token] || [token]).some(alias => bag.has(alias) || segment.text.toLowerCase().includes(alias));
}

export function findSegments(question, segments) {
  const query = tokens(question);
  if (!query.length) return [];
  return segments.filter(segment => query.some(token => matchesToken(segment, token)));
}

export function speakingRate(text, analysis) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
  if (!analysis.voicedSeconds) return 0;
  return Math.round(words / analysis.voicedSeconds * 60);
}

export function visitSummary(segments) {
  const groups = TOPICS.map(topic => ({
    ...topic,
    segments: segments.filter(segment => topic.pattern.test(segment.text)),
  })).filter(topic => topic.segments.length);
  const leftover = segments.filter(segment => !TOPICS.some(topic => topic.pattern.test(segment.text)));
  return {
    groups,
    leftover,
    review: "Replay each timed phrase and check names and numbers against the recording.",
    followUps: groups.map(topic => topic.label),
  };
}

export function markerAnswer(question, segments, ids) {
  const picked = (ids?.length ? ids.map(id => segments.find(segment => segment.id === id)).filter(Boolean) : findSegments(question, segments));
  if (!picked.length) {
    return {
      summary: "No timed phrase in this clip matched that question. Try a word that appears in the transcript.",
      markers: [],
    };
  }
  return {
    summary: picked.map(segment => `${formatTime(segment.start)}–${formatTime(segment.end)} · ${segment.text}`).join("\n"),
    markers: picked,
  };
}

export function compareAcoustics(current, previous) {
  if (!current || !previous) return null;
  return [
    { label: "Duration", current: `${current.duration.toFixed(1)} s`, previous: `${previous.duration.toFixed(1)} s` },
    { label: "Pauses", current: String(current.pauseCount), previous: String(previous.pauseCount) },
    { label: "Longest pause", current: `${current.longestPause.toFixed(1)} s`, previous: `${previous.longestPause.toFixed(1)} s` },
    { label: "Voiced time", current: `${current.voicedSeconds.toFixed(1)} s`, previous: `${previous.voicedSeconds.toFixed(1)} s` },
    { label: "Median pitch", current: current.medianPitchHz ? `${current.medianPitchHz} Hz` : "Not estimated", previous: previous.medianPitchHz ? `${previous.medianPitchHz} Hz` : "Not estimated" },
  ];
}

export function acousticCards(analysis, text) {
  return [
    { label: "Duration", value: `${analysis.duration.toFixed(1)} s` },
    { label: "Pauses", value: String(analysis.pauseCount) },
    { label: "Longest pause", value: `${analysis.longestPause.toFixed(1)} s` },
    { label: "Voiced time", value: `${analysis.voicedSeconds.toFixed(1)} s` },
    { label: "Median pitch", value: analysis.medianPitchHz ? `${analysis.medianPitchHz} Hz` : "Not estimated" },
    { label: "Speaking rate", value: `${speakingRate(text, analysis)} words/min` },
  ];
}
