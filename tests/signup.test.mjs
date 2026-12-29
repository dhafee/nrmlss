import test from "node:test";
import assert from "node:assert/strict";
import { parseSignup, signupNotification } from "../src/lib/signup.mjs";
import { notifyTeam, sendEmail } from "../src/lib/resend.mjs";
import { contactEmail } from "../src/lib/inquiry.mjs";

const email = "person@example.com";
const product = "nrmlss-band-ceramic";

test("signup validates kind, product and address before saving", () => {
  const valid = { email, product, kind: "waitlist" };
  assert.deepEqual(parseSignup({ ...valid, email: " PERSON@example.com " }), valid);
  assert.deepEqual(parseSignup({ email, kind: "newsletter" }), { email, product: "", kind: "newsletter" });
  for (const patch of [{ website:"spam" }, { kind:"newsletter" }, { product:"bad" }, { kind:"paid" },
    { email:"a@b" }, {email:email+"\r\nBcc: bad@example.com"}, {email:123}]) {
    assert.equal(parseSignup({...valid,...patch}), null);
  }
});

test("contact and signup notifications use the verified sender and visitor reply address", async t => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(body.from, "NRMLSS <noreply@nrmlsss.com>");
    assert.equal(body.reply_to, email);
    assert.deepEqual(body.to, ["info@nrmlsss.com"]);
    return new Response("{}");
  });
  const env = process.env;
  t.after(() => { process.env = env; });
  process.env = {...env, RESEND_FROM_EMAIL:"", RESEND_API_KEY:"mock"};
  await notifyTeam({ name:"Visitor", email, topic:"General inquiry", message:"Hello" });
  for (const kind of ["waitlist","preorder","newsletter"]) {
    const details = signupNotification({email,kind,product:kind === "newsletter" ? "" : product});
    if (kind !== "newsletter") assert.match(details.subject,/Band Ceramic/);
    await sendEmail({to:contactEmail,...details}, "signup");
  }
});
