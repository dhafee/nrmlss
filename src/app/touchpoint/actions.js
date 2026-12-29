"use server";

import { formErrorCode } from "@/lib/form-errors.mjs";
import { after } from "next/server";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { contactInquiry } from "@/db/schema";
import { parseInquiry } from "@/lib/inquiry.mjs";
import { emailConfigured, sendInquiryMail } from "@/lib/resend.mjs";

export async function submitInquiry(input) {
  const inquiry = parseInquiry(input);
  if (!inquiry) return "invalid";

  try {
    const saved = await db.transaction(async (tx) => {
      // Serialize repeat submissions for the same address, including simultaneous clicks.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${inquiry.email}))`);
      const recent = await tx.select({ message: contactInquiry.message }).from(contactInquiry)
        .where(and(eq(contactInquiry.email, inquiry.email),
          gt(contactInquiry.createdAt, sql`now() - interval '10 minutes'`)))
        .limit(3);
      if (recent.length >= 3 || recent.some(row => row.message === inquiry.message)) return false;
      await tx.insert(contactInquiry).values({ id: crypto.randomUUID(), ...inquiry });
      return true;
    });
    if (!saved) return "limited";
  } catch (error) {
    console.error("touchpoint database write failed", formErrorCode(error));
    return "error";
  }

  // A delivery problem must never prompt a second database submission.
  if (emailConfigured()) {
    after(async () => {
      try {
        await sendInquiryMail(inquiry);
      } catch {
        console.error("Contact notification failed. Check the contact_inquiry table.");
      }
    });
  }
  return "received";
}
