"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { appAccess } from "@/db/schema";
import { currentSession } from "@/lib/app-access";
import { isReviewer, reviewerEmail } from "@/lib/access-policy.mjs";
import { sendEmail } from "@/lib/resend.mjs";
import { publicSiteUrl } from "@/lib/email-layout.mjs";

function notify(to, subject, text) {
  after(async () => {
    try {
      await sendEmail({ to, subject, text }, "app access");
    } catch {
      console.error("Access notification failed. Check the access dashboard.");
    }
  });
}

export async function requestAccess(previous, form) {
  const session = await currentSession();
  const user = session?.user;
  if (!user?.emailVerified || isReviewer(user)) return "Please verify your email again.";
  const name = form.get("name")?.trim();
  if (!name || name.length > 100 || /[\x00-\x1f]/.test(name)) return "Enter your full name.";
  try {
    const [created] = await db.insert(appAccess).values({ userId: user.id, email: user.email, name })
      .onConflictDoNothing().returning({ id: appAccess.userId });
    if (created) notify(reviewerEmail, "New NRMLSS access request",
      `A verified member has requested app access. Review the request at ${publicSiteUrl()}/app/access`);
  } catch {
    return "We couldn’t save your request. Please try again.";
  }
  revalidatePath("/signup");
  return "";
}

export async function reviewAccess(previous, form) {
  const session = await currentSession();
  if (!isReviewer(session?.user)) return "Reviewer sign-in required.";
  const userId = form.get("userId");
  const status = form.get("decision");
  if (!userId || !["approved", "declined", "revoked"].includes(status)) return "Invalid decision.";
  try {
    const [changed] = await db.update(appAccess).set({ status, reviewedAt: new Date() })
      .where(and(eq(appAccess.userId, userId), eq(appAccess.status, status === "revoked" ? "approved" : "pending")))
      .returning({ email: appAccess.email });
    if (!changed) return "Already reviewed. Refresh this page.";
    const message = status === "approved" ? `Your request was approved. Sign in at ${publicSiteUrl()}/login`
      : status === "revoked" ? "Your NRMLSS app access has been revoked." : "Your NRMLSS access request was declined.";
    notify(changed.email, "NRMLSS app access update", message);
  } catch {
    return "Couldn’t save this decision. Please try again.";
  }
  revalidatePath("/app/access");
  return "";
}
