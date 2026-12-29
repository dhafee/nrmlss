"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { codeRequestError } from "@/lib/code-request.mjs";
import { authClient, signIn } from "@/lib/auth-client";

export default function AuthForm({ mode = "login", allowCode = false, codeMinutes }) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [step, setStep] = useState("request");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function changeStep(next) {
    setError("");
    setOtp("");
    setStep(next);
  }

  async function submit(action) {
    if (loading) return;
    setError("");
    setLoading(true);
    const address = email.trim();
    try {
      if (action === "request") {
        if (address.toLowerCase().endsWith(".test")) {
          setError("Test addresses can’t receive email. Use your account email.");
          return;
        }
        const result = await authClient.emailOtp.sendVerificationOtp({ email: address, type: "sign-in" });
        if (result.error) {
          setError(codeRequestError(result.error));
          return;
        }
        changeStep("verify");
        setCooldown(60);
        return;
      }

      const result = await signIn.emailOtp({ email: address, otp });
      if (result.error) {
        setError(result.error.status === 429
          ? "Too many attempts. Wait a minute before trying again."
          : "That code is invalid or expired. Check your latest email or request a new code.");
        return;
      }
      router.replace(mode === "review" ? "/app/access" : isSignup ? "/signup" : "/app");
      router.refresh();
    } catch {
      setError("Couldn’t reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!allowCode) return <p role="alert" className="auth-error">Email verification is unavailable. Please contact info@nrmlsss.com.</p>;

  return (
    <form className="auth-form" onSubmit={(event) => {
      event.preventDefault();
      submit(step);
    }}>
      {step === "verify" ? (
        <>
          <p className="auth-hint" role="status">
            Check <strong>{email.trim()}</strong> for your code.
            It expires in {codeMinutes} minutes.{" "}
            <button className="auth-inline" type="button" disabled={loading} onClick={() => changeStep("request")}>
              Change email
            </button>
          </p>
          <label className="auth-field">
            <span>6-digit code</span>
            <input type="text" name="otp" inputMode="numeric" autoComplete="one-time-code"
              autoFocus required pattern="[0-9]{6}" placeholder="000000" value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
          </label>
        </>
      ) : (
        <label className="auth-field">
          <span>Email</span>
          <input type="email" name="email" autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} required readOnly={loading} placeholder="you@email.com" />
        </label>
      )}

      {error && <p className="auth-error" role="alert">{error}</p>}

      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? "Please wait…" : step === "request" ? "Email me a code" : "Verify code"}
      </button>

      {step === "request" && (
        <button className="auth-inline" type="button" disabled={loading}
          onClick={event => {
            if (event.currentTarget.form.reportValidity()) changeStep("verify");
          }}>
          I already have a code
        </button>
      )}
      {step === "verify" && (
        <button className="auth-inline" type="button" disabled={loading || cooldown > 0}
          onClick={() => submit("request")}>
          {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
        </button>
      )}
      <p className="auth-switch">
        {isSignup ? <>Already requested access? <Link href="/login">Sign in</Link></>
          : <>New to NRMLSS? <Link href="/signup">Request access</Link></>}
      </p>
    </form>
  );
}
