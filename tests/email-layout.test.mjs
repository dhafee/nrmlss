import test from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, publicSiteUrl, wrapEmail } from "../src/lib/email-layout.mjs";

test("email markup escapes visitor text and uses the public origin for the mark", () => {
  assert.equal(escapeHtml(`<img src="x" onerror="alert(1)">`), "&lt;img src=&quot;x&quot; onerror=&quot;alert(1)&quot;&gt;");
  const env = process.env;
  process.env = { ...env, BETTER_AUTH_URL: "http://localhost:3000" };
  try {
    assert.equal(publicSiteUrl(), "https://nrmlsss.com");
    const html = wrapEmail({ preview: "Hi", heading: "Note", bodyHtml: "<p>ok</p>" });
    assert.match(html, /https:\/\/nrmlsss.com\/email\/logo-v2\.png/);
    assert.match(html, /alt="nrmlss\."/);
  } finally {
    process.env = env;
  }
});
