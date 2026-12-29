import { contactEmail } from "./inquiry.mjs";
import {
  emailMeta,
  emailParagraph,
  emailQuote,
  publicSiteUrl,
  wrapEmail,
} from "./email-layout.mjs";

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendEmail({ to, subject, text, html, replyTo }, purpose) {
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
      html,
      reply_to: replyTo,
    }),
  });
  if (!response.ok) throw new Error(`Resend rejected ${purpose} email (HTTP ${response.status}).`);
}

async function sendAll(jobs) {
  const results = await Promise.allSettled(jobs);
  if (results.every(result => result.status === "rejected")) throw results[0].reason;
}

const inquiryRecipients = new Map([
  ["Investment", "divine@nrmlsss.com"],
  ["Research partnership", "research@nrmlsss.com"],
  ["Clinical collaboration", "research@nrmlsss.com"],
]);

export function inquiryRecipient(topic) {
  return inquiryRecipients.get(topic) ?? contactEmail;
}

function inquiryText({ name, email, organization, topic, message }) {
  return [name, organization, email, topic, "", message].filter(line => line != null && line !== "").join("\n");
}

export function notifyTeam({ name, email, organization, topic, message }) {
  const origin = publicSiteUrl();
  return sendEmail({
    to: inquiryRecipient(topic),
    replyTo: email,
    subject: `NRMLSS contact form — ${topic}`,
    text: inquiryText({ name, email, organization, topic, message }),
    html: wrapEmail({
      origin,
      preview: `${name} wrote about ${topic}.`,
      heading: topic,
      bodyHtml: emailMeta([
        ["Name", name],
        ["Email", email],
        ["Organization", organization],
        ["Topic", topic],
      ]) + emailQuote(message),
    }),
  }, "contact");
}

export function confirmInquiry({ name, email, organization, topic, message }) {
  const origin = publicSiteUrl();
  const desk = inquiryRecipient(topic);
  return sendEmail({
    to: email,
    replyTo: desk,
    subject: `We received your NRMLSS note — ${topic}`,
    text: [
      `Hi ${name},`,
      "",
      `We received your ${topic} message. We will reply to ${email}.`,
      organization && `Organization: ${organization}`,
      "",
      message,
      "",
      origin,
    ].filter(Boolean).join("\n"),
    html: wrapEmail({
      origin,
      preview: `We received your ${topic} message.`,
      heading: "We received your note",
      bodyHtml: emailParagraph(`Hi ${name}, thanks for writing to NRMLSS. This confirms we have your ${topic} message and will reply to ${email}.`)
        + emailMeta([
          ["Topic", topic],
          ["Organization", organization],
        ])
        + emailQuote(message)
        + emailParagraph("If you did not send this, you can ignore the email."),
    }),
  }, "contact-receipt");
}

export function sendInquiryMail(inquiry) {
  return sendAll([notifyTeam(inquiry), confirmInquiry(inquiry)]);
}

export function sendSignupMail(details) {
  return sendAll([
    sendEmail({ to: contactEmail, ...details.team }, "signup"),
    sendEmail({ to: details.email, ...details.receipt }, "signup-receipt"),
  ]);
}
