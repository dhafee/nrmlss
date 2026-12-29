import { getWaitlistProduct } from "../data/waitlistProducts.js";
import { contactEmail, normalizeEmail } from "./inquiry.mjs";
import {
  emailParagraph,
  emailMeta,
  publicSiteUrl,
  wrapEmail,
} from "./email-layout.mjs";

const kindLabel = {
  newsletter: "Newsletter",
  waitlist: "Waitlist",
  preorder: "Preorder interest",
};

export function parseSignup(input) {
  const email = normalizeEmail(input?.email);
  if (!email || input.website) return null;
  const { kind, product = "" } = input;
  if (kind === "newsletter" && product === "") return { email, kind, product };
  if (!["waitlist", "preorder"].includes(kind) || !getWaitlistProduct(product)) return null;
  return { email, kind, product };
}

function signupCopy({ kind, product }) {
  const label = kindLabel[kind];
  const name = getWaitlistProduct(product)?.name;
  const note = kind === "preorder" ? "Interest only. No payment or reservation." : "";
  return { label, name, note };
}

export function signupNotification({ kind, product, email }) {
  const { label, name, note } = signupCopy({ kind, product });
  const origin = publicSiteUrl();
  return {
    email,
    team: {
      replyTo: email,
      subject: ["NRMLSS", label, name].filter(Boolean).join(" · "),
      text: [label, name, email, note].filter(Boolean).join("\n"),
      html: wrapEmail({
        origin,
        preview: `${label} signup from ${email}.`,
        heading: label,
        bodyHtml: emailMeta([
          ["Type", label],
          ["Product", name],
          ["Email", email],
        ]) + (note ? emailParagraph(note) : ""),
      }),
    },
    receipt: {
      replyTo: contactEmail,
      subject: name ? `You’re on the NRMLSS ${label.toLowerCase()} — ${name}` : "You’re on the NRMLSS list",
      text: [
        `We recorded your ${label.toLowerCase()} signup${name ? ` for ${name}` : ""}.`,
        note,
        `We will write to ${email} when there is news.`,
        origin,
      ].filter(Boolean).join("\n"),
      html: wrapEmail({
        origin,
        preview: `You’re on the NRMLSS ${label.toLowerCase()}.`,
        heading: "You’re on the list",
        bodyHtml: emailParagraph(`This confirms your ${label.toLowerCase()} signup${name ? ` for ${name}` : ""}. We will write to ${email} when there is something to share.`)
          + emailMeta([
            ["Type", label],
            ["Product", name],
          ])
          + (note ? emailParagraph(note) : "")
          + emailParagraph("If you did not request this, you can ignore the email."),
      }),
    },
  };
}
