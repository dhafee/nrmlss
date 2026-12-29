import { contactEmail } from "./inquiry.mjs";

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendEmail({ to, subject, text, replyTo }, purpose) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) throw new Error("Resend is not configured.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL?.trim() || "NRMLSS <noreply@nrmlsss.com>",
      to: [to],
      subject,
      text,
      reply_to: replyTo,
    }),
  });
  if (!response.ok) throw new Error(`Resend rejected ${purpose} email (HTTP ${response.status}).`);
}

const inquiryRecipients = new Map([
  ["Investment", "divine@nrmlsss.com"],
  ["Research partnership", "research@nrmlsss.com"],
  ["Clinical collaboration", "research@nrmlsss.com"],
]);

export function notifyTeam({ name, email, organization, topic, message }) {
  return sendEmail({
    to: inquiryRecipients.get(topic) ?? contactEmail,
    replyTo: email,
    subject: `NRMLSS contact form — ${topic}`,
    text: [name, organization, email, "", message].filter(line => line != null).join("\n"),
  }, "contact");
}
