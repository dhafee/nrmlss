"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { FiArrowUpRight, FiCheckCircle, FiChevronDown, FiLock } from "react-icons/fi";
import { contactEmail, limits, parseInquiry, topics } from "@/lib/inquiry.mjs";
import { submitInquiry } from "./actions";

const errors = {
  invalid: "Check your name, email address, topic and message, then try again.",
  limited: "You’ve already sent this message or reached the limit. For a new inquiry, try again in 10 minutes.",
  error: `We couldn’t confirm your submission. Please try again or email ${contactEmail}.`,
};

export default function ContactForm({ initialTopic = "", model = "", roleName = "" }) {
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();
  const feedback = useRef(null);
  const nameField = useRef(null);

  useEffect(() => {
    if (!status || pending) return;
    feedback.current?.focus({ preventScroll: true });
    feedback.current?.scrollIntoView({ block: "center" });
  }, [status, pending]);

  function send(event) {
    event.preventDefault();
    if (pending) return;
    const input = Object.fromEntries(new FormData(event.currentTarget));
    if (!parseInquiry(input)) {
      setStatus("invalid");
      return;
    }
    setStatus("");
    startTransition(async () => {
      try {
        setStatus(await submitInquiry(input));
      } catch {
        setStatus("error");
      }
    });
  }

  if (status === "received") {
    return (
      <section className="contact-panel contact-received">
        <FiCheckCircle aria-hidden="true" />
        <h2 tabIndex={-1} ref={feedback}>Message received</h2>
        <p>Thank you for reaching out. We’ll use the email address you provided to follow up.</p>
        <button type="button" onClick={() => {
          setStatus("");
          requestAnimationFrame(() => nameField.current?.focus());
        }}>Send another message <FiArrowUpRight aria-hidden="true" /></button>
      </section>
    );
  }

  return (
    <form className="contact-panel" onSubmit={send} method="post" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title">Send a message</h2>
      <fieldset disabled={pending}>
        <input hidden name="website" autoComplete="off" tabIndex={-1} aria-hidden="true" />
        <label>
          Full name
          <input ref={nameField} name="name" autoComplete="name" required pattern=".*\S.*"
            maxLength={limits.name} placeholder="Your full name" />
        </label>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" required
            maxLength={limits.email} placeholder="you@example.com" />
        </label>
        <label className="contact-wide">
          <span>Organization <span className="contact-muted">(optional)</span></span>
          <input name="organization" autoComplete="organization"
            maxLength={limits.organization} placeholder="Company or institution" />
        </label>
        <label className="contact-wide">
          Topic
          <span className="contact-select">
            <select name="topic" defaultValue={initialTopic} required>
              <option value="" disabled>Select a topic</option>
              {topics.map(topic => <option key={topic}>{topic}</option>)}
            </select>
            <FiChevronDown aria-hidden="true" />
          </span>
        </label>
        <label className="contact-wide">
          Message
          <textarea name="message" rows={4} defaultValue={roleName ? `I’m interested in the ${roleName} role. ` : model ? `I’m requesting access to NRML ${model}. ` : ""} required maxLength={limits.message}
            data-lenis-prevent="" aria-describedby="contact-privacy" placeholder="How can we help?" />
        </label>
      </fieldset>
      <p id="contact-privacy">
        <FiLock aria-hidden="true" />
        <span>Please leave out personal health information. <Link href="/privacy" target="_blank" rel="noopener">Privacy policy</Link></span>
      </p>
      {errors[status] && (
        <p className="contact-error" role="alert" tabIndex={-1} ref={feedback}>{errors[status]}</p>
      )}
      <button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"} <FiArrowUpRight aria-hidden="true" />
      </button>
    </form>
  );
}
