import { modelProfiles } from "./health-signals.mjs";

// Server-only configuration. Each deployment explicitly enables supported models.
export function gatewayConfig(env = process.env) {
  const enabled = env.NRML_MODELS?.split(",").map(id => id.trim()) ?? [];
  const models = Object.keys(modelProfiles).filter(id => enabled.includes(id));
  if (!models.length || !env.NRML_API_KEY || !URL.canParse(env.NRML_GATEWAY_URL)) return null;
  const url = new URL(env.NRML_GATEWAY_URL);
  const local = url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if ((!local && url.protocol !== "https:") || url.username || url.password) return null;
  return { url, models, key: env.NRML_API_KEY };
}

export async function requestSummary(config, model, question, readings) {
  if (!config?.models.includes(model) || !readings.length) throw new Error("Unavailable");
  const response = await fetch(config.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.key}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ version: 1, task: "summarize_readings", model, question, readings }),
  });
  if (!response.ok) throw new Error("Gateway unavailable");
  const result = await response.json();
  if (result?.model !== model || typeof result.summary !== "string" ||
      !result.summary.trim() || result.summary.length > 4000) {
    throw new Error("Invalid gateway response");
  }
  return result.summary.trim();
}

export function localDemoEnabled() {
  const config = gatewayConfig();
  return process.env.NODE_ENV === "development" &&
    config?.url.href === "http://127.0.0.1:3117/summarize" &&
    config.models.includes("one");
}

// The regular gateway may be hosted elsewhere. Never derive a lab destination
// from a remote summary endpoint or follow a redirect with a report attached.
export function localVisionEnabled(headers) {
  const host = headers.get("host");
  return localDemoEnabled() && /^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(host);
}

export function requestVision(payload) {
  return localInference("vision", payload);
}

export function requestAudio(pcm) {
  return localInference("audio", { task: "transcribe_audio", pcm });
}

export function requestAudioTask(payload) {
  return localInference("audio", payload);
}

export function requestScholar(payload) {
  return localInference("scholar", payload);
}

export function requestAtlas(payload) {
  return localInference("atlas", payload);
}

async function localInference(route, payload) {
  if (!localDemoEnabled()) throw new Error("Local model not configured");
  const response = await fetch(`http://127.0.0.1:3117/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${gatewayConfig().key}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(180000),
    body: JSON.stringify({ ...payload, version: 1, model: "one" }),
  });
  if (!response.ok) throw new Error("Local reader unavailable");
  const result = await response.json();
  if (result?.model !== "one") throw new Error("Invalid model");
  return result;
}
