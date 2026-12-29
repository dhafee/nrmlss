import test from "node:test";
import assert from "node:assert/strict";
import { visualAllowed, visualInput } from "../src/lib/visual.mjs";

test("Visual accepts only same-origin local development requests", () => {
  const check = (host, origin, mode = "development") =>
    visualAllowed(new Headers({ host, origin }), mode);
  assert.ok(check("127.0.0.1:3015", "http://127.0.0.1:3015"));
  assert.ok(check("localhost", "http://localhost"));
  assert.equal(check("localhost", "http://localhost", "production"), false);
  assert.equal(check("localhost:3015", "http://localhost:3016"), false);
  assert.equal(check("localhost", "https://example.org"), false);
  assert.equal(check("localhost.example.org", "http://localhost.example.org"), false);
});

test("Visual passes only a bounded prompt and a supported style", () => {
  assert.deepEqual(visualInput(" a sphere ", "ink"), { prompt: "a sphere", style: "ink", size: 1024 });
  for (const prompt of [null, "", "  ", "a".repeat(351), ["image"]]) {
    assert.equal(visualInput(prompt, "studio"), null);
  }
  for (const style of [null, "__proto__", "constructor", "unknown", ["paper"]]) {
    assert.equal(visualInput("a sphere", style), null);
  }
});

test("Visual defaults to high resolution and limits local render sizes", () => {
  for (const style of ["studio", "ink", "paper"]) {
    assert.equal(visualInput("subject", style).size, 1024);
    assert.equal(visualInput("subject", style, 512).size, 512);
  }
  for (const size of [null, "1024", 0, 513, 8192]) {
    assert.equal(visualInput("subject", "studio", size), null);
  }
});
