import test from "node:test";
import assert from "node:assert/strict";
import { jpegPdf } from "../src/app/pitch/export-deck.mjs";

const jpeg = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8Af//Z";

test("jpegPdf writes a PDF with one page per slide image", () => {
  const pdf = jpegPdf([jpeg, jpeg]);
  const text = new TextDecoder().decode(pdf);
  assert.match(text, /^%PDF-1.4/);
  assert.match(text, /\/Count 2/);
  assert.match(text, /\/MediaBox \[0 0 960 540\]/);
  assert.equal((text.match(/\/Subtype \/Image/g) || []).length, 2);
  assert.match(text, /%%EOF$/);
});

test("PDF links keep their destination and scale to the exported slide", () => {
  const url = "https://example.org/research?id=4#page=8";
  const pdf = jpegPdf([jpeg], 960, null, [[{ rect: [0.1, 0.2, 0.4, 0.3], url }]]);
  const text = new TextDecoder().decode(pdf);
  assert.match(text, /\/Subtype \/Link \/Rect \[96.00 192.00 384.00 288.00\]/);
  assert.ok(text.includes("/URI <" + Buffer.from(url).toString("hex") + ">"));
});
