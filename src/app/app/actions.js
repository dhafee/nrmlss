"use server";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { dailySnapshot } from "@/db/schema";
import { deleteVisionReport, insertVisionReport, readVisionHistory } from "@/db/vision.mjs";
import { auth } from "@/lib/auth";
import { clearAskTurns, getAskTurns, getWeeklySnapshots, saveAskTurn } from "@/lib/app-data";
import { buildWeek, metrics, modelReadings, parseCheckIn } from "@/lib/health-signals.mjs";
import { sampleWeek } from "@/lib/sample-week.mjs";
import { localDemoEnabled, localVisionEnabled, gatewayConfig, requestSummary, requestVision, requestAudio, requestAudioTask, requestScholar, requestAtlas } from "@/lib/nrml-gateway.mjs";
import { searchScholar, searchAtlas } from "@/lib/live-research.mjs";
import { markerAnswer } from "@/lib/audio-analysis.mjs";
import { answerQuestion, safetyResponse } from "@/lib/ask-nrml.mjs";
import { anatomyRegions, cleanReading, labSuggestions, markers, sampleReport } from "@/lib/vision.mjs";

async function localPermission(consent, preview) {
  const h = await headers();
  if (consent !== true || !localVisionEnabled(h) || h.get("origin") !== `http://${h.get("host")}`) return false;
  return preview || Boolean(await auth.api.getSession({ headers: h }));
}

export async function checkLabPage(input) {
  const sample = [1, 2].includes(input?.example);
  const page = input?.page;
  if (!await localPermission(input?.consent, sample) || !Number.isInteger(page) || page < 1 || page > 20) {
    return { error: "Sign in locally and approve this page to use MedGemma." };
  }
  let content;
  if (sample) {
    content = { text: sampleReport(input.example === 2).text };
  } else if (typeof input.image === "string" && input.image.length <= 720000 && input.image.startsWith("iVBORw0KGgo")) {
    content = { image: input.image };
  } else if (typeof input.text === "string" && input.text.trim() && Buffer.byteLength(input.text) <= 1200) {
    content = { text: input.text };
  } else {
    return { error: "Choose a smaller page or text excerpt." };
  }
  try {
    const { transcript } = await requestVision({ task: "read_lab_page", ...content });
    if (typeof transcript !== "string" || transcript.length > 8000) throw new Error();
    return labSuggestions(transcript, page);
  } catch {
    return { error: "MedGemma is busy or offline. Retry or continue with the browser results." };
  }
}

function pngPayload(image) {
  return typeof image === "string" && image.length <= 720000 && image.startsWith("iVBORw0KGgo");
}

async function sampleMedicalImage(name = "sample-chest.png") {
  const bytes = await readFile(path.join(process.cwd(), "public/vision-samples", name));
  if (bytes.length < 33 || bytes.length > 540000 || bytes[0] !== 0x89 || bytes[1] !== 0x50) throw new Error();
  return bytes.toString("base64");
}

export async function readMedicalImage(input) {
  const sample = input?.example === 1;
  // Local Vision already requires development on this Mac. The image stays on
  // this computer and is not saved.
  if (!await localPermission(input?.consent, sample || process.env.NODE_ENV === "development")) {
    return { error: "The local reader is unavailable for this image." };
  }
  const question = typeof input?.question === "string" ? input.question.trim() : "";
  if (question.length > 500) return { error: "Ask a shorter question." };
  if (question) {
    const warning = safetyResponse(question);
    if (warning) return { summary: warning, safety: true };
  }
  let image;
  try {
    image = sample ? await sampleMedicalImage() : pngPayload(input?.image) ? input.image : null;
  } catch {
    return { error: "The sample image is unavailable." };
  }
  if (!image) return { error: "Choose a smaller JPG or PNG." };
  try {
    const { transcript } = await requestVision(question
      ? { task: "ask_medical_image", image, question }
      : { task: "read_medical_image", image });
    const text = cleanReading(transcript);
    if (!text) throw new Error();
    return question ? { summary: text } : { reading: text };
  } catch {
    return { error: "The local reader is busy or offline. Try again shortly." };
  }
}

export async function locateAnatomy(input) {
  const sample = input?.example === 1;
  if (!await localPermission(input?.consent, sample || process.env.NODE_ENV === "development")) {
    return { error: "The local reader is unavailable for this image." };
  }
  if (!pngPayload(input?.image)) return { error: "Choose a smaller JPG or PNG." };
  try {
    const { regions } = await requestVision({ task: "locate_anatomy", image: input.image });
    const parsed = anatomyRegions(regions);
    if (!parsed) throw new Error();
    return { regions: parsed };
  } catch {
    return { error: "Anatomy could not be located on this image. Try again shortly." };
  }
}

export async function compareMedicalImages(input) {
  const sample = input?.example === 1;
  const samplePrior = input?.priorExample === 1;
  if (!await localPermission(input?.consent, (sample && samplePrior) || process.env.NODE_ENV === "development")) {
    return { error: "The local reader is unavailable for this comparison." };
  }
  const question = typeof input?.question === "string" ? input.question.trim() : "";
  if (question.length > 500) return { error: "Ask a shorter question." };
  if (question) {
    const warning = safetyResponse(question);
    if (warning) return { summary: warning, safety: true };
  }
  let image, prior;
  try {
    image = sample ? await sampleMedicalImage() : pngPayload(input?.image) ? input.image : null;
    prior = samplePrior ? await sampleMedicalImage("sample-chest-prior.png") : pngPayload(input?.prior) ? input.prior : null;
  } catch {
    return { error: "The sample images are unavailable." };
  }
  if (!image || !prior) return { error: "Choose a smaller JPG or PNG for both images." };
  try {
    const { transcript } = await requestVision(question
      ? { task: "ask_compared_images", image, prior, question }
      : { task: "compare_medical_images", image, prior });
    const text = cleanReading(transcript);
    if (!text) throw new Error();
    return question ? { summary: text } : { comparison: text };
  } catch {
    return { error: "The local reader is busy or offline. Try again shortly." };
  }
}

// Only choose among known test names. Values and the lab conversation stay in
// the browser; the model never writes the figures or the medical explanation.
export async function selectLabTests({ consent, preview, question, keys }) {
  if (!await localPermission(consent, preview === true) || typeof question !== "string"
      || !question.trim() || question.length > 500 || !Array.isArray(keys)
      || !keys.length || keys.length > Object.keys(markers).length
      || !keys.every(key => typeof key === "string" && Object.hasOwn(markers, key))) return null;
  try {
    const { ids } = await requestVision({
      task: "select_lab_tests", question, names: keys.map(key => markers[key].name),
    });
    if (!Array.isArray(ids) || ids.length > 3 ||
        !ids.every(id => Number.isInteger(id) && id > 0 && id <= keys.length)) return null;
    return [...new Set(ids.map(id => keys[id - 1]))];
  } catch {
    return null;
  }
}

function previousTurn(turns) {
  const last = Array.isArray(turns) ? turns.at(-1) : null;
  if (!last) return null;
  return {
    keys: Array.isArray(last.keys) ? last.keys.filter(key => Object.hasOwn(metrics, key)) : [],
    mode: typeof last.mode === "string" ? last.mode : "change",
  };
}

function publicTurn(question, answer) {
  return {
    question,
    summary: answer.text,
    sources: answer.sources,
    keys: answer.keys,
    mode: answer.mode,
    fallback: Boolean(answer.fallback),
    safety: Boolean(answer.safety),
  };
}

function cleanQuestion(question) {
  return typeof question === "string" ? question.trim() : "";
}

export async function loadVisionHistory() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in again to view your reports." };
  return { reports: await readVisionHistory(db, session.user.id) };
}

export async function saveVisionReport(input) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in again to save results." };
  if (input?.confirmed !== true) return { error: "Review your results first." };
  const report = await insertVisionReport(db, session.user.id, input);
  return report ? { report } : { error: "Check the date, measurements and units before saving." };
}

export async function removeVisionReport(id) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in again to remove results." };
  if (typeof id !== "string" || id.length !== 36 || !await deleteVisionReport(db, session.user.id, id)) {
    return { error: "Report unavailable. Refresh and try again." };
  }
  return { ok: true };
}

export async function saveCheckIn(date, fields) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in again to save your check-in." };
  if (date !== new Date().toISOString().slice(0, 10)) {
    return { error: "The day changed. Refresh before saving." };
  }
  const checkIn = parseCheckIn(fields);
  if (!checkIn) return { error: "Enter at least one valid measurement." };

  // Merge only the check-in key, preserving device measurements and other metadata.
  await db.insert(dailySnapshot).values({
    id: crypto.randomUUID(), userId: session.user.id, date, meta: { checkIn },
  }).onConflictDoUpdate({
    target: [dailySnapshot.userId, dailySnapshot.date],
    set: {
      meta: sql`coalesce(${dailySnapshot.meta}, '{}'::jsonb) || ${JSON.stringify({ checkIn })}::jsonb`,
    },
  });
  revalidatePath("/app");
  return { ok: true };
}

export async function askNrml({ model, question, approvedReadings, consent }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in again to request a summary." };
  const config = gatewayConfig();
  const text = cleanQuestion(question);
  if (!config?.models.includes(model) || consent !== true || !text || text.length > 500) {
    return { error: "Check your question, model selection and permission." };
  }
  const date = new Date().toISOString().slice(0, 10);
  const rows = await getWeeklySnapshots(session.user.id, date);
  const readings = modelReadings(buildWeek(rows, date), model);
  if (!readings.length || JSON.stringify(readings) !== JSON.stringify(approvedReadings)) {
    return { error: "Your readings changed. Refresh and review them before sending." };
  }
  try {
    if (model !== "one") {
      return { summary: await requestSummary(config, model, text, readings) };
    }
    const answer = await answerQuestion({
      question: text,
      readings,
      previous: previousTurn(await getAskTurns(session.user.id)),
      end: date,
      config,
      model,
    }, requestSummary);
    const turn = publicTurn(text, answer);
    await saveAskTurn(session.user.id, turn);
    revalidatePath("/app");
    return turn;
  } catch {
    return { error: "The model could not return a summary. Your recorded values are still available." };
  }
}

export async function clearAskHistory() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in again to clear this conversation." };
  await clearAskTurns(session.user.id);
  revalidatePath("/app");
  return { ok: true };
}

// The development demo uses only the original server-generated sample week.
export async function askSample(question, consent, previous) {
  const text = cleanQuestion(question);
  if (!localDemoEnabled() || consent !== true || !text || text.length > 500) {
    return { error: "Sample request unavailable." };
  }
  try {
    const week = sampleWeek();
    const readings = modelReadings(week, "one");
    const answer = await answerQuestion({
      question: text,
      readings,
      previous: previousTurn(previous ? [previous] : []),
      end: week.at(-1).date,
      config: gatewayConfig(),
      model: "one",
    }, requestSummary);
    return publicTurn(text, answer);
  } catch {
    return { error: "The local model is busy or offline. Try again shortly." };
  }
}

// Local development only. No file name, account ID or chat history is forwarded.
export async function askScholar({ question, preview }) {
  const h = await headers();
  const text = cleanQuestion(question);
  if (process.env.NODE_ENV !== "development" || !text || text.length > 500) {
    return { error: "Ask a shorter research question." };
  }
  if (h.get("origin") !== `http://${h.get("host")}`) return { error: "Open Scholar on the local development server." };
  if (!preview && !await auth.api.getSession({ headers: h })) return { error: "Sign in locally to use Scholar." };
  const warning = safetyResponse(text);
  if (warning) return { summary: warning, safety: true, papers: [], sources: [] };
  return searchScholar(text, localVisionEnabled(h) ? (question, passages) =>
    requestScholar({ task: "select_scholar_passages", question, passages }) : null);
}

// Local development only. Only fixed city coordinates are used for external requests.
export async function askAtlas({ question, preview }) {
  const h = await headers();
  const text = cleanQuestion(question);
  if (process.env.NODE_ENV !== "development" || !text || text.length > 500) {
    return { error: "Ask a shorter Atlas question." };
  }
  if (h.get("origin") !== `http://${h.get("host")}`) return { error: "Open Atlas on the local development server." };
  if (!preview && !await auth.api.getSession({ headers: h })) return { error: "Sign in locally to use Atlas." };
  const warning = safetyResponse(text);
  if (warning) return { summary: warning, safety: true, places: [], coverage: [], sources: [] };
  return searchAtlas(text, localVisionEnabled(h) ? (question, passages) =>
    requestAtlas({ task: "select_atlas_passages", question, passages }) : null);
}

export async function transcribeVoice(pcm) {
  const h = await headers();
  if (!localVisionEnabled(h) || h.get("origin") !== "http://" + h.get("host")) {
    return { error: "Open NRML Audio on the local development server." };
  }
  if (typeof pcm !== "string" || pcm.length < 10668 || pcm.length > 853336) {
    return { error: "Use a short voice clip of up to 20 seconds." };
  }
  try {
    const { transcript } = await requestAudio(pcm);
    if (typeof transcript === "string" && transcript.trim() && transcript.length <= 2000) {
      return { transcript: transcript.trim() };
    }
  } catch {
    return { error: "Local transcription failed. Check that NRML is running and try again." };
  }
  return { error: "No transcript returned. Try a clearer recording." };
}

export async function askAudio({ question, segments }) {
  const h = await headers();
  const text = cleanQuestion(question);
  if (!localVisionEnabled(h) || h.get("origin") !== "http://" + h.get("host")) {
    return { error: "Open NRML Audio on the local development server." };
  }
  if (!text || text.length > 500) return { error: "Ask a shorter question about this clip." };
  if (!Array.isArray(segments) || !segments.length || segments.length > 16
      || !segments.every(item => item && Number.isInteger(item.id) && typeof item.text === "string"
        && item.text.trim() && item.text.length <= 400
        && Number.isFinite(item.start) && Number.isFinite(item.end))) {
    return { error: "Transcribe a clip before asking about a time marker." };
  }
  const warning = safetyResponse(text);
  if (warning) return { summary: warning, safety: true, markers: [] };
  const clean = segments.map(item => ({
    id: item.id, text: item.text.trim(), start: item.start, end: item.end,
  }));
  try {
    const { ids } = await requestAudioTask({
      task: "select_audio_segments",
      question: text,
      segments: clean.map(item => item.text),
    });
    if (Array.isArray(ids) && ids.every(id => Number.isInteger(id) && id > 0 && id <= clean.length)) {
      return { ...markerAnswer(text, clean, [...new Set(ids)]), fallback: false };
    }
  } catch {
    // Keep the transcript match if the local model is busy or still on the previous adapter.
  }
  return { ...markerAnswer(text, clean), fallback: true };
}
