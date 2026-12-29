"use client";

import { useActionState } from "react";
import { signOut } from "@/lib/auth-client";
import { requestAccess, reviewAccess } from "./actions";

export function SignOut() {
  return <button type="button" className="auth-inline" onClick={async () => {
    await signOut();
    window.location.assign("/login");
  }}>Sign out</button>;
}

export function RequestForm({ name }) {
  const [error, action, pending] = useActionState(requestAccess, "");
  return <form className="auth-form" action={action}>
    <label className="auth-field"><span>Full name</span>
      <input name="name" defaultValue={name} maxLength={100} required autoComplete="name" placeholder="Your name" />
    </label>
    {error && <p role="alert" className="auth-error">{error}</p>}
    <button className="auth-submit" disabled={pending}>{pending ? "Submitting…" : "Request access"}</button>
  </form>;
}

export function ReviewForm({ userId, approved }) {
  const [error, action, pending] = useActionState(reviewAccess, "");
  return <form action={action} className="review-actions">
    <input type="hidden" name="userId" value={userId} />
    {approved ? <button disabled={pending} name="decision" value="revoked"
      onClick={e => { if (!window.confirm("Revoke this member’s app access?")) e.preventDefault(); }}>Revoke access</button> :
      <>
        <button disabled={pending} name="decision" value="approved">Approve</button>
        <button disabled={pending} name="decision" value="declined">Decline</button>
      </>}
    {error && <p role="alert" className="auth-error">{error}</p>}
  </form>;
}
