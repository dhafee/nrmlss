"use server";

import { formErrorCode } from "@/lib/form-errors.mjs";
import { after } from "next/server";
import { db } from "@/db";
import { siteSignup } from "@/db/schema";
import { contactEmail } from "@/lib/inquiry.mjs";
import { parseSignup, signupNotification } from "@/lib/signup.mjs";
import { emailConfigured, sendEmail } from "@/lib/resend.mjs";

export async function submitSignup(input) {
  const signup = parseSignup(input);
  if (!signup) return "invalid";
  try {
    const [saved] = await db.insert(siteSignup).values({ id: crypto.randomUUID(), ...signup })
      .onConflictDoNothing({ target: [siteSignup.email, siteSignup.kind, siteSignup.product] })
      .returning({ id: siteSignup.id });
    if (saved && emailConfigured()) {
      after(async () => {
        try {
          await sendEmail({ to: contactEmail, ...signupNotification(signup) }, "signup");
        } catch {
          console.error("Signup notification failed. Check site_signup.", saved.id);
        }
      });
    }
    // Same response for repeat requests so visitors can't look up subscribers.
    return "received";
  } catch (error) {
    console.error("waitlist database write failed", formErrorCode(error));
    return "error";
  }
}
