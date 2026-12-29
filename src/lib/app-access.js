import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { appAccess } from "@/db/schema";
import { auth } from "./auth";
import { isReviewer, mayEnter } from "./access-policy.mjs";

export async function currentSession() {
  return auth.api.getSession({ headers: await headers(), query: { disableCookieCache: true } });
}

export async function accessRecord(userId) {
  const [row] = await db.select().from(appAccess).where(eq(appAccess.userId, userId));
  return row;
}

export async function approvedSession() {
  const session = await currentSession();
  if (!session?.user.emailVerified) return null;
  if (isReviewer(session.user)) return session;
  return mayEnter(session.user, await accessRecord(session.user.id)) ? session : null;
}

export async function requireAccess() {
  const session = await approvedSession();
  if (!session) redirect("/signup");
  return session;
}
