import { getWaitlistProduct } from "../data/waitlistProducts.js";
import { normalizeEmail } from "./inquiry.mjs";

export function parseSignup(input) {
  const email = normalizeEmail(input?.email);
  if (!email || input.website) return null;
  const { kind, product = "" } = input;
  if (kind === "newsletter" && product === "") return { email, kind, product };
  if (!["waitlist", "preorder"].includes(kind) || !getWaitlistProduct(product)) return null;
  return { email, kind, product };
}

export function signupNotification({ kind, product, email }) {
  const label = { newsletter: "Newsletter", waitlist: "Waitlist", preorder: "Preorder interest" }[kind];
  const name = getWaitlistProduct(product)?.name;
  return {
    replyTo: email,
    subject: ["NRMLSS", label, name].filter(Boolean).join(" · "),
    text: [label, name, email, kind === "preorder" && "Interest only. No payment or reservation."].filter(Boolean).join("\n"),
  };
}
