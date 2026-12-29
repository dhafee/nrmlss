"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { appAccess } from "@/db/schema";
import { currentSession } from "@/lib/app-access";
import { isReviewer, reviewerEmail } from "@/lib/access-policy.mjs";
import { sendEmail } from "@/lib/resend.mjs";
import { accessEmail } from "@/lib/access-email.mjs";

function notify(to, status, name) {
  after(async () => {
    try {
      await sendEmail({ to, ...accessEmail(status, name) }, "app access");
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
    if (created) notify(reviewerEmail, "pending");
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
      .returning({ email: appAccess.email, name: appAccess.name });
    if (!changed) return "Already reviewed. Refresh this page.";
    notify(changed.email, status, changed.name);
  } catch {
    return "Couldn’t save this decision. Please try again.";
  }
  revalidatePath("/app/access");
  return "";
}
