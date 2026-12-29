import test from "node:test";
import assert from "node:assert/strict";
import { parseInquiry, limits } from "../src/lib/inquiry.mjs";
import { notifyTeam, sendInquiryMail } from "../src/lib/resend.mjs";

const sample = {
  name: "  A. Example ", email: "Test@Example.org ",
  topic: "Research partnership", message: " A new study.\nCan we talk? ",
};

test("inquiries trim whitespace and keep only supported fields", () => {
  assert.deepEqual(parseInquiry({ ...sample, to: "another@example.org" }), {
    name: "A. Example", email: "test@example.org", organization: null,
    topic: sample.topic, message: sample.message.trim(),
  });
  assert.equal(parseInquiry({ ...sample, organization: "  Example Lab " }).organization, "Example Lab");
});

test("invalid, oversized and spam submissions fail validation", () => {
  for (const values of [
    { name: " " }, { email: "invalid" }, { email: "a@example.com,b@example.com" },
    { email: "a@example.com\nb@example.com" }, { topic: "unknown" }, { message: "\t\n " },
    { website: "spam" }, { organization: {} }, { message: "a".repeat(limits.message + 1) },
  ]) {
    assert.equal(parseInquiry({ ...sample, ...values }), null);
  }
});

test("inquiries notify the appropriate alias with a reply address and a plain text body", async (t) => {
  const env = process.env;
  process.env = { ...env, RESEND_API_KEY: "mock" };
  t.after(() => { process.env = env; });
  const send = t.mock.method(globalThis, "fetch", async () => new Response("{}"));
  await notifyTeam(parseInquiry({ ...sample, topic: "Investment" }));
  const body = JSON.parse(send.mock.calls[0].arguments[1].body);
  assert.deepEqual(body.to, ["divine@nrmlsss.com"]);
  for (const topic of ["Research partnership", "Clinical collaboration"]) {
    await notifyTeam(parseInquiry({ ...sample, topic }));
    assert.deepEqual(JSON.parse(send.mock.calls.at(-1).arguments[1].body).to, ["research@nrmlsss.com"]);
  }
  assert.equal(body.reply_to, "test@example.org");
  assert.ok(body.subject.includes("Investment"));
  assert.ok(body.text.includes(sample.message.trim()));
  assert.match(body.html, /email\/logo-v2\.png/);
  assert.match(body.html, /A new study/);
});

test("contact submissions email the desk and send the visitor a receipt", async (t) => {
  const env = process.env;
  process.env = { ...env, RESEND_API_KEY: "mock", BETTER_AUTH_URL: "https://nrmlsss.com" };
  t.after(() => { process.env = env; });
  const send = t.mock.method(globalThis, "fetch", async () => new Response("{}"));
  const inquiry = parseInquiry({ ...sample, topic: "General inquiry" });
  await sendInquiryMail(inquiry);
  const bodies = send.mock.calls.map(call => JSON.parse(call.arguments[1].body));
  assert.deepEqual(bodies.map(body => body.to), [["info@nrmlsss.com"], [inquiry.email]]);
  assert.equal(bodies[1].reply_to, "info@nrmlsss.com");
  assert.match(bodies[1].subject, /received/i);
  assert.match(bodies[1].html, /We received your note/);
});
