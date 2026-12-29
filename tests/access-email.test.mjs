import test from "node:test";
import assert from "node:assert/strict";
import { accessEmail } from "../src/lib/access-email.mjs";
import { publicSiteUrl } from "../src/lib/email-layout.mjs";

test("access decisions use branded HTML, safe names and a plain-text alternative", () => {
  for (const status of ["approved", "declined", "revoked"]) {
    const mail = accessEmail(status, "Sam <test>");
    assert.match(mail.html, /email\/logo-v2.png/);
    assert.match(mail.html, /Hi Sam &lt;test&gt;,/);
    assert.doesNotMatch(mail.html, /<test>/);
    assert.match(mail.text, /Hi Sam <test>,/);
    assert.equal(mail.replyTo, "info@nrmlsss.com");
    assert.equal(mail.html.includes('href="' + publicSiteUrl() + '/login"'), status === "approved");
    assert.equal(mail.text.includes(publicSiteUrl() + "/login"), status === "approved");
    assert.doesNotMatch(mail.html, /app\/access/);
  }
});

test("the reviewer gets a review link in both formats", () => {
  const mail = accessEmail("pending");
  assert.ok(mail.html.includes('href="' + publicSiteUrl() + '/app/access"'));
  assert.ok(mail.text.includes(publicSiteUrl() + "/app/access"));
});
