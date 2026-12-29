import test from "node:test";
import assert from "node:assert/strict";
import { isReviewer, mayEnter } from "../src/lib/access-policy.mjs";

const user = { id: "a", email: "applicant@example.org", emailVerified: true };
const approved = { userId: "a", email: user.email, status: "approved" };

test("only the verified reviewer can manage access", () => {
  const reviewer = { ...user, email: "info@nrmlsss.com" };
  assert.equal(isReviewer(reviewer), true);
  assert.equal(mayEnter(reviewer), true);
  assert.equal(isReviewer({ ...reviewer, emailVerified: false }), false);
  assert.equal(isReviewer({ ...user, email: "divine@nrmlsss.com" }), false);
  assert.equal(isReviewer(user), false);
});

test("approval belongs to one verified account and address", () => {
  assert.equal(mayEnter(user, approved), true);
  for (const candidate of [null, { ...user, id: "b" }, { ...user, email: "other@example.org" }, { ...user, emailVerified: false }]) {
    assert.equal(mayEnter(candidate, approved), false);
  }
  assert.equal(mayEnter(user), false);
  for (const status of ["pending", "revoked", "declined", "unknown"]) {
    assert.equal(mayEnter(user, { ...approved, status }), false);
  }
});
