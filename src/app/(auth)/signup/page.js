import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm/AuthForm";
import { currentSession, accessRecord } from "@/lib/app-access";
import { isReviewer, mayEnter, reviewerEmail } from "@/lib/access-policy.mjs";
import { emailLoginEnabled, loginCodeMinutes } from "@/lib/login-email.mjs";
import { RequestForm, SignOut } from "../../app/access/Forms";
import "../auth.css";

export const metadata = { title: "Request access | NRMLSS" };

export default async function SignupPage() {
  const user = (await currentSession())?.user;
  if (isReviewer(user)) redirect("/app");
  const record = user?.emailVerified ? await accessRecord(user.id) : null;
  if (mayEnter(user, record)) redirect("/app");
  const pending = record?.status === "pending";
  return <main className="auth-page">
    <div className="auth-card">
      <Link href="/" className="auth-brand">NRMLSS</Link>
      <p className="auth-kicker">Private access</p>
      <h1>{pending ? "Request received" : record ? "Access unavailable" : "Request access"}</h1>
      {!user?.emailVerified ? <>
        <p className="auth-lead">Verify your email, then send a request. Our team reviews each request before opening the dashboard.</p>
        <AuthForm mode="signup" allowCode={emailLoginEnabled()} codeMinutes={loginCodeMinutes} />
      </> : <>
        <p className="auth-lead">{pending ? "Your request is under review. We’ll email you when there’s a decision."
          : record ? `Access hasn’t been granted. For questions, contact ${reviewerEmail}.`
          : "Your email is verified. Add your name so our team can review your request."}</p>
        <p className="auth-hint">{user.email}</p>
        {!record && <RequestForm name={user.name} />}
        <div className="access-links">{pending && <a href="/app">Check status</a>}<SignOut /></div>
      </>}
    </div>
  </main>;
}
