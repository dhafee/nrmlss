// Public card examples only. Never forward dashboard data or freeform SMILES.
import { CELL_EXAMPLES, cellExample } from "./cell-examples.mjs";

export { CELL_EXAMPLES, cellExample } from "./cell-examples.mjs";

const host = "https://google-cellgemma.hf.space";
const api = host + "/gradio_api/call/predict";
const localUrl = process.env.CELL_LOCAL_URL || "http://127.0.0.1:3118/predict";
const geneName = /^[A-Z0-9][A-Z0-9_.-]{0,39}$/;

// Keep each measurement tied to its original index, even when names are skipped.
function pairedList(names, values) {
  const genes = [];
  const changes = [];
  if (Array.isArray(names)) {
    for (const [index, name] of names.entries()) {
      if (typeof name !== "string") continue;
      const gene = name.trim().toUpperCase();
      if (!geneName.test(gene) || genes.includes(gene)) continue;
      genes.push(gene);
      if (Array.isArray(values)) {
        changes.push(Number.isFinite(values[index]) ? values[index] : null);
      }
      if (genes.length === 32) break;
    }
  }
  return { genes, changes };
}

function counts(higher, lower, source, extra = {}) {
  if (![higher, lower].every(v => Number.isSafeInteger(v) && v >= 0)) throw Error("Invalid counts");
  const example = cellExample(extra.example);
  const spec = CELL_EXAMPLES[example];
  if (!spec) throw Error("Unexpected result");
  const { genes: higherGenes, changes: higherChanges } = pairedList(extra.higherGenes, extra.higherChanges);
  const { genes: lowerGenes, changes: lowerChanges } = pairedList(extra.lowerGenes, extra.lowerChanges);
  return {
    higher, lower, source, example,
    kind: spec.kind,
    cell: spec.cell,
    truncated: extra.truncated === true,
    higherGenes,
    lowerGenes,
    higherChanges,
    lowerChanges,
  };
}

// A Gradio stream may finish with a heartbeat or SSE comment.
export function readCellResult(stream, example = "trametinib") {
  const events = stream.trim().split(/\r?\n\r?\n/);
  const terminal = events.findLast(block => /^event: *(complete|error)\s*$/m.test(block));
  if (!terminal) throw Error("Incomplete run");
  const payload = terminal.split(/\r?\n/).filter(line => line.startsWith("data:"))
    .map(line => line.slice(5).trimStart()).join("\n");
  if (/^event: *error\s*$/m.test(terminal)) {
    throw Error(/quota|rate limit/i.test(payload) ? "Quota" : "Provider error");
  }
  const result = JSON.parse(JSON.parse(payload)[0]);
  if (result.type === "error") {
    throw Error(/quota|rate limit/i.test(result.message) ? "Quota" : "Provider error");
  }
  const state = result.state;
  const spec = CELL_EXAMPLES[cellExample(example)];
  if (result.type !== "complete" || state?.dataset !== spec?.dataset || state.cell_idx !== 0) throw Error("Unexpected result");
  return counts(state.count_up, state.count_down, "huggingface", {
    example,
    higherGenes: state.genes_up || state.up_genes,
    lowerGenes: state.genes_down || state.down_genes,
  });
}

async function requestLocalCellDemo(request, example) {
  const spec = CELL_EXAMPLES[example];
  let res;
  try {
    res = await request(localUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ example }),
      signal: AbortSignal.timeout(120000),
      redirect: "error",
      cache: "no-store",
    });
  } catch (error) {
    if (error.name === "TimeoutError") throw Error("Local timeout");
    throw Error("Local offline");
  }
  if (res.status === 503) throw Error("Busy");
  if (!res.ok) throw Error("Local failed");
  const result = await res.json();
  if (result.dataset !== spec.dataset || result.cell_idx !== 0 || result.example !== example) throw Error("Unexpected result");
  return counts(result.higher, result.lower, "local", {
    example,
    truncated: result.truncated,
    higherGenes: result.higher_genes,
    lowerGenes: result.lower_genes,
    higherChanges: result.higher_changes,
    lowerChanges: result.lower_changes,
  });
}

async function requestHostedCellDemo(request, example) {
  const signal = AbortSignal.timeout(90000);
  async function call(url, options) {
    const res = await request(url, { signal, redirect: "error", cache: "no-store", ...options });
    if (res.status === 429) {
      const retry = res.headers.get("Retry-After");
      const retryAt = /^\d+$/.test(retry) ? Date.now() + Number(retry) * 1000 : Date.parse(retry);
      throw Object.assign(Error("Quota"), { retryAt });
    }
    if (res.status === 503) throw Error("Busy");
    if (!res.ok) throw Error("CellGemma unavailable");
    return res;
  }
  const info = await (await call(host + "/api/bootstrap")).json();
  const preset = info.presets.find(p => p.id === example && p.dataset === "tahoe" && p.kind === "drug" && p.cell_idx === 0);
  if (!preset) throw Error("Example unavailable");
  const { dataset, kind, name, cell_idx, smiles, concentration_um } = preset;
  const input = JSON.stringify({ dataset, kind, drug_name: name, cell_idx, smiles, concentration_um });
  const job = await call(api, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: [input] }),
  });
  const { event_id } = await job.json();
  if (!/^[a-f0-9]{32}$/i.test(event_id)) throw Error("Invalid run");
  const stream = await call(api + "/" + event_id);
  return readCellResult(await stream.text(), example);
}

// One cooldown per server process, shared across examples and browser tabs.
// Only the hosted fallback is metered. A local run never clears the deadline.
export function createHostedFallback(now = Date.now) {
  let retryAt = 0;
  return async (request, id) => {
    if (now() < retryAt) throw Object.assign(Error("Quota"), { retryAt });
    try {
      return await requestHostedCellDemo(request, id);
    } catch (error) {
      if (error.message === "Quota") {
        retryAt = Math.max(retryAt, now() + 60000, Number.isFinite(error.retryAt) ? error.retryAt : 0);
        error.retryAt = retryAt;
      }
      throw error;
    }
  };
}

const hostedFallback = createHostedFallback();

export async function requestCellDemo(request = fetch, example = "trametinib", fallback = hostedFallback) {
  const id = cellExample(example);
  if (!id) throw Error("Unknown example");
  try {
    return await requestLocalCellDemo(request, id);
  } catch (error) {
    if (error.message !== "Local offline") throw error;
    if (!CELL_EXAMPLES[id].hosted) throw Error("Local only");
    return fallback(request, id);
  }
}

export function cellFailure(error) {
  if (error.message === "Local timeout") return "The local model did not respond within two minutes. Try again later.";
  if (error.name === "TimeoutError") return "No result arrived within 90 seconds. Try again later.";
  if (error.message === "Quota") return "Hugging Face has reached a usage limit. Wait before trying again.";
  if (error.message === "Busy") return "A CellGemma run is already in progress. Try again in a moment.";
  if (error.message === "Local failed") return "The local CellGemma adapter hit an error. Check the ai:cell terminal and try again.";
  if (error.message === "Local only") return "This example needs the local adapter. Start npm run ai:cell and try again.";
  if (error.message === "Unknown example") return "Choose one of the public examples on this page.";
  if (error.message === "Example unavailable") return "The public example is unavailable. No prediction was requested.";
  if (error.message === "Incomplete run" || error.name === "AbortError") return "The connection closed before the prediction finished.";
  if (error.message === "Provider error") return "Hugging Face stopped the run before returning a result.";
  if (error.message === "fetch failed") return "Couldn’t reach Hugging Face. Check your connection and try again.";
  return "The response couldn’t be verified. No new result is available.";
}
