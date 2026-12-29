import { emailParagraph, escapeHtml, publicSiteUrl, wrapEmail } from "./email-layout.mjs";
import { contactEmail } from "./inquiry.mjs";

const templates = {
  approved: {
    subject: "Your NRMLSS app access is approved",
    heading: "Welcome to NRMLSS",
    message: "Your request was approved. You can now open your health dashboard.",
    next: "Sign in with this email address. We’ll send you a six-digit code to enter on the sign-in page.",
    button: "Sign in to NRMLSS",
    path: "/login",
  },
  pending: {
    subject: "New NRMLSS access request",
    heading: "Access request awaiting review",
    message: "Someone has verified their email and requested access to the NRMLSS app.",
    next: "Sign in with your reviewer account to see the request and make a decision.",
    button: "Review requests",
    path: "/app/access",
  },
  declined: {
    subject: "An update on your NRMLSS access request",
    heading: "Your access request",
    message: "Thank you for your interest in NRMLSS. We’re unable to approve your request for app access at this time.",
    next: "If you have questions about this decision, reply to this email to reach our team.",
  },
  revoked: {
    subject: "Your NRMLSS app access has changed",
    heading: "App access removed",
    message: "You no longer have access to the NRMLSS dashboard.",
    next: "If you think this was a mistake, reply to this email so our team can look into it.",
  },
};

export function accessEmail(status, name) {
  const { subject, heading, message, next, button, path } = templates[status];
  const origin = publicSiteUrl();
  const url = path && origin + path;
  const greeting = name?.trim() ? `Hi ${name.trim()},` : "";
  const copy = [greeting, message, next].filter(Boolean);
  const action = url ? `
    <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 32px;">
      <tr><td bgcolor="#111111" style="border-radius:32px;mso-padding-alt:15px 24px;">
        <a href="${escapeHtml(url)}" style="display:inline-block;padding:15px 24px;color:#ffffff;text-decoration:none;font:600 15px/20px Arial,Helvetica,sans-serif;">${escapeHtml(button)} &nbsp;↗</a>
      </td></tr>
    </table>` : "";
  const footer = status === "pending" ? "NRMLSS · Access management" : `Questions? Contact ${contactEmail}`;
  return {
    subject,
    replyTo: contactEmail,
    text: [...copy, url && `${button} — ${url}`, footer].filter(Boolean).join("\n\n"),
    html: wrapEmail({
      origin, heading, preview: message, footer,
      bodyHtml: `<div style="overflow-wrap:anywhere;word-break:break-word;">${copy.map(emailParagraph).join("")}</div>${action}`,
    }),
  };
}
