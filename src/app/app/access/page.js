import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { appAccess } from "@/db/schema";
import { currentSession } from "@/lib/app-access";
import { isReviewer } from "@/lib/access-policy.mjs";
import { ReviewForm, SignOut } from "./Forms";
import "../../(auth)/auth.css";

export const metadata = { title: "Access requests | NRMLSS", robots: { index: false } };

export default async function ReviewPage() {
  const session = await currentSession();
  if (!session) redirect("/login?review=1");
  if (!isReviewer(session.user)) notFound();
  const rows = await db.select().from(appAccess).orderBy(desc(appAccess.requestedAt));
  return <main className="auth-page">
    <div className="auth-card access-review">
      <p className="auth-kicker">NRMLSS / Review</p>
      <h1>App access</h1>
      <div className="access-links"><Link href="/app">Dashboard ↗</Link><SignOut /></div>
      {["pending","approved","declined","revoked"].map(status => {
        const list = rows.filter(row => row.status === status);
        if (!list.length && status !== "pending") return null;
        return <section key={status}>
          <h2>{status} ({list.length})</h2>
          {!list.length && <p className="auth-hint">No requests awaiting review.</p>}
          {list.map(row => <article key={row.userId}>
            <div><strong>{row.name}</strong><p className="auth-hint">{row.email}</p>
              <p className="auth-hint">Requested {row.requestedAt.toLocaleDateString("en-GB")}</p></div>
            {["pending","approved"].includes(status) && <ReviewForm userId={row.userId} approved={status === "approved"} />}
          </article>)}
        </section>;
      })}
    </div>
  </main>;
}
