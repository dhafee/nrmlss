"use client";

import { useState } from "react";
import { submitSignup } from "@/app/waitlist/actions";
import { contactEmail } from "@/lib/inquiry.mjs";

export function useSignup(kind, product) {
  const [status, setStatus] = useState("");
  const pending = status === "pending";
  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    setStatus("pending");
    try {
      setStatus(await submitSignup({ kind, product, email: fields.get("email"), website: fields.get("website") }));
    } catch {
      setStatus("error");
    }
  }
  const error = status === "invalid" ? "Check your email address and try again."
    : status === "error" ? `We couldn’t save your request. Try again or email ${contactEmail}.` : "";
  return { pending, submitted: status === "received", error, handleSubmit };
}
