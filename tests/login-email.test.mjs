import test from "node:test";
import assert from "node:assert/strict";
import { emailLoginEnabled, sendLoginEmail } from "../src/lib/login-email.mjs";

test("sign-in delivery uses server configuration and keeps the code out of the subject", async (t) => {
  const env = process.env;
  process.env = { ...env, RESEND_API_KEY: "mock", RESEND_FROM_EMAIL: "NRMLSS <login@example.com>" };
  t.after(() => { process.env = env; });
  const send = t.mock.method(globalThis, "fetch", async () => new Response("{}", { status: 200 }));
  assert.equal(emailLoginEnabled(), true);
  await sendLoginEmail("user@example.com", "012345");
  const [url, req] = send.mock.calls[0].arguments;
  const body = JSON.parse(req.body);
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(req.headers.Authorization, "Bearer mock");
  assert.equal(body.from, process.env.RESEND_FROM_EMAIL);
  assert.deepEqual(body.to, ["user@example.com"]);
  assert.match(body.text, /012345/);
  assert.match(body.html, /012345/);
  assert.match(body.html, /email\/logo-v2\.png/);
  assert.doesNotMatch(body.subject, /012345/);

  send.mock.mockImplementation(async () => new Response("private details", { status: 403 }));
  await assert.rejects(sendLoginEmail("user@example.com", "012345"), {
    message: "Resend rejected sign-in email (HTTP 403).",
  });
  delete process.env.RESEND_API_KEY;
  assert.equal(emailLoginEnabled(), false);
  await assert.rejects(sendLoginEmail("user@example.com", "012345"), /not configured/);
  assert.equal(send.mock.callCount(), 2);
});

test("only a rate limit prompts the user to wait a minute", async () => {
  const { codeRequestError } = await import("../src/lib/code-request.mjs");
  assert.match(codeRequestError({ status: 429 }), /Wait a minute/);
  assert.match(codeRequestError({ status: 503, code: "CODE_DELIVERY_FAILED" }), /send the email/);
  assert.match(codeRequestError({ status: 403 }), /blocked/);
  assert.match(codeRequestError({ status: 500 }), /unavailable/);
});
