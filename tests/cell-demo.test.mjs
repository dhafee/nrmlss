import test from "node:test";
import assert from "node:assert/strict";
import { readCellResult, requestCellDemo, createHostedFallback, cellFailure } from "../src/lib/cell-demo.mjs";

const emptyLists = { higherGenes: [], lowerGenes: [], higherChanges: [], lowerChanges: [] };
const trametinibMeta = { example: "trametinib", kind: "drug", cell: "A549", truncated: false, ...emptyLists };

test("Local adapter is used when it returns the trametinib example", async () => {
  const urls = [];
  const result = await requestCellDemo(async (url, options = {}) => {
    urls.push([url, options.method || "GET"]);
    assert.equal(url, "http://127.0.0.1:3118/predict");
    assert.equal(JSON.parse(options.body).example, "trametinib");
    return Response.json({
      higher: 4, lower: 7, dataset: "tahoe", cell_idx: 0, example: "trametinib",
      higher_genes: ["EGFR", "egfr", "not a gene!"], lower_genes: ["DUSP6"],
      higher_changes: [0.4, 0.4], lower_changes: [-0.2],
    });
  });
  assert.deepEqual(result, {
    higher: 4, lower: 7, source: "local", example: "trametinib",
    kind: "drug", cell: "A549", truncated: false,
    higherGenes: ["EGFR"], lowerGenes: ["DUSP6"],
    higherChanges: [0.4], lowerChanges: [-0.2],
  });
  assert.deepEqual(urls, [["http://127.0.0.1:3118/predict", "POST"]]);
});

test("Local adapter runs the selected public panobinostat example", async () => {
  const result = await requestCellDemo(async (url, options = {}) => {
    assert.equal(JSON.parse(options.body).example, "panobinostat");
    return Response.json({ higher: 2, lower: 1, dataset: "tahoe", cell_idx: 0, example: "panobinostat" });
  }, "Panobinostat");
  assert.deepEqual(result, { higher: 2, lower: 1, source: "local", example: "panobinostat", kind: "drug", cell: "A549", truncated: false, ...emptyLists });
});

test("Local adapter runs the MYC knockdown example on K562", async () => {
  const result = await requestCellDemo(async (url, options = {}) => {
    assert.equal(JSON.parse(options.body).example, "myc");
    return Response.json({ higher: 5, lower: 3, dataset: "k562", cell_idx: 0, example: "myc", truncated: true });
  }, "myc");
  assert.deepEqual(result, {
    higher: 5, lower: 3, source: "local", example: "myc",
    kind: "knockdown", cell: "K562", truncated: true, ...emptyLists,
  });
});

test("Local adapter runs a TP53 knockdown example on K562", async () => {
  const result = await requestCellDemo(async (url, options = {}) => {
    assert.equal(JSON.parse(options.body).example, "tp53");
    return Response.json({ higher: 1, lower: 1, dataset: "k562", cell_idx: 0, example: "tp53" });
  }, "tp53");
  assert.equal(result.example, "tp53");
  assert.equal(result.kind, "knockdown");
});

test("Unknown examples are rejected before a request is sent", async () => {
  await assert.rejects(requestCellDemo(async () => { throw new Error("should not run"); }, "cisplatin"), /Unknown example/);
});

test("Hosted Space is used when the local adapter is offline", async () => {
  const urls = [];
  const result = await requestCellDemo(async (url, options = {}) => {
    urls.push(String(url));
    if (String(url).includes("127.0.0.1")) throw Object.assign(new Error("fetch failed"), { name: "TypeError" });
    if (url.endsWith("/api/bootstrap")) {
      return Response.json({ presets: [{ id: "trametinib", dataset: "tahoe", kind: "drug", name: "Trametinib", cell_idx: 0, smiles: "C", concentration_um: 0.5 }] });
    }
    if (options.method === "POST") return Response.json({ event_id: "a".repeat(32) });
    return new Response(event({ count_up: 1, count_down: 2 }));
  });
  assert.deepEqual(result, { higher: 1, lower: 2, source: "huggingface", ...trametinibMeta });
  assert.equal(urls[0], "http://127.0.0.1:3118/predict");
  assert.match(urls[1], /hf\.space/);
});

test("MYC knockdown does not fall back to Hugging Face", async () => {
  await assert.rejects(requestCellDemo(async url => {
    if (String(url).includes("127.0.0.1")) throw new Error("connect ECONNREFUSED");
    throw new Error("should not run");
  }, "myc"), /Local only/);
});

function event(state, type = "complete") {
  const result = { type, state: { dataset: "tahoe", cell_idx: 0, ...state } };
  return "event: complete\ndata: " + JSON.stringify([JSON.stringify(result)]) + "\n\n";
}

test("Cell demo returns only aggregate counts from the final response", () => {
  const stream = "event: generating\ndata: []\n\n" + event({ count_up: 0, count_down: 5, all_genes: ["extra"] });
  assert.deepEqual(readCellResult(stream), { higher: 0, lower: 5, source: "huggingface", ...trametinibMeta });
});

test("Cell demo rejects partial, mismatched and malformed predictions", () => {
  const state = { count_up: 2, count_down: 3 };
  for (const stream of ["event: error", event(state,"partial"), event({...state,cell_idx: 1}), event({...state,count_up:-1}), event({})]) {
    assert.throws(() => readCellResult(stream));
  }
});

test("Missing hosted example stops before a job is submitted", async () => {
  let calls = 0;
  await assert.rejects(requestCellDemo(async url => {
    if (String(url).includes("127.0.0.1")) throw new Error("connect ECONNREFUSED");
    calls++;
    return Response.json({ presets: [] });
  }), /Example unavailable/);
  assert.equal(calls, 1);
});

test("A final heartbeat does not hide a completed prediction", () => {
  const stream = event({ count_up: 3, count_down: 0 }) + "event: heartbeat\ndata: null\n\n: close\n";
  assert.deepEqual(readCellResult(stream.replaceAll("\n", "\r\n")), { higher: 3, lower: 0, source: "huggingface", ...trametinibMeta });
  assert.throws(() => readCellResult(stream + "\nevent: error\ndata: null\n\n"), /Provider error/);
});

test("A local adapter error does not fall back to Hugging Face", async () => {
  const urls = [];
  await assert.rejects(requestCellDemo(async url => {
    urls.push(String(url));
    return new Response(null, { status: 502 });
  }), /Local failed/);
  assert.deepEqual(urls, ["http://127.0.0.1:3118/predict"]);
});

test("Provider limits stop the request without automatically submitting again", async () => {
  let calls = 0;
  await assert.rejects(requestCellDemo(async url => {
    if (String(url).includes("127.0.0.1")) throw new Error("connect ECONNREFUSED");
    calls++;
    return new Response(null, { status: 429 });
  }, "trametinib", createHostedFallback()), /Quota/);
  assert.equal(calls, 1);
  assert.throws(() => readCellResult("event: error\ndata: \"quota exceeded\""), /Quota/);
});

test("Skipped labels preserve original values and missing values stay distinct from zero", async () => {
  const result = await requestCellDemo(async () => Response.json({
    higher: 4, lower: 3, dataset: "tahoe", cell_idx: 0, example: "trametinib",
    higher_genes: ["a", "A", "bad !", "B"], higher_changes: [1, 9, 8, 2],
    lower_genes: ["C", "D", "E"], lower_changes: [null, 0],
  }));
  assert.deepEqual(result.higherGenes, ["A", "B"]);
  assert.deepEqual(result.higherChanges, [1, 2]);
  assert.deepEqual(result.lowerChanges, [null, 0, null]);
  assert.equal(result.higher, 4);
});

test("A hosted limit applies across examples but still permits local runs", async () => {
  let now = 1000;
  let online = false;
  let calls = 0;
  const fallback = createHostedFallback(() => now);
  const request = async url => {
    if (String(url).includes("127.0.0.1")) {
      if (!online) throw Error("offline");
      return Response.json({ higher: 1, lower: 1, dataset: "tahoe", cell_idx: 0, example: "trametinib" });
    }
    calls++;
    return new Response(null, { status: 429 });
  };
  const run = (id = "trametinib") => requestCellDemo(request, id, fallback);
  const limited = { message: "Quota", retryAt: 61000 };
  await assert.rejects(run(), limited);
  now += 1000;
  await assert.rejects(run("panobinostat"), limited);
  online = true;
  assert.equal((await run()).source, "local");
  online = false;
  await assert.rejects(run(), limited);
  assert.equal(calls, 1);
  now = 61000;
  await assert.rejects(run(), /Quota/);
  assert.equal(calls, 2);
});

test("Longer Retry-After delays are respected", async () => {
  const start = Date.now();
  await assert.rejects(requestCellDemo(async url => {
    if (String(url).includes("127.0.0.1")) throw Error("offline");
    return new Response(null, { status: 429, headers: { "Retry-After": "180" } });
  }, "trametinib", createHostedFallback()), error => error.retryAt >= start + 180000);
});

test("Local timeout reports the local deadline and skips hosted fallback", async () => {
  let calls = 0;
  await assert.rejects(requestCellDemo(async () => {
    calls++;
    throw new DOMException("", "TimeoutError");
  }), error => cellFailure(error).includes("two minutes"));
  assert.equal(calls, 1);
});
