"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient, signIn, signUp } from "@/lib/auth-client";

export default function AuthForm({ mode = "login", allowCode = false, codeMinutes }) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [step, setStep] = useState(allowCode ? "request" : "password");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    setPassword("");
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
          setError("Test addresses can’t receive email. Use your account email or open the demo preview.");
          return;
        }
        const result = await authClient.emailOtp.sendVerificationOtp({ email: address, type: "sign-in" });
        if (result.error) {
          setError("Couldn’t request a code. Please wait a minute and try again.");
          return;
        }
        changeStep("verify");
        setCooldown(60);
        return;
      }

      let result;
      if (isSignup) {
        result = await signUp.email({ name: name.trim(), email: address, password });
      } else if (action === "verify") {
        result = await signIn.emailOtp({ email: address, otp });
      } else {
        result = await signIn.email({ email: address, password });
      }
      if (result.error) {
        if (action === "verify") {
          setError(result.error.status === 429
            ? "Too many attempts. Wait a minute before trying again."
            : "That code is invalid or expired. Check your latest email or request a new code.");
        } else {
          setError(result.error.message || "Could not sign in.");
        }
        return;
      }
      router.replace("/app");
      router.refresh();
    } catch {
      setError("Couldn’t reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={(event) => {
      event.preventDefault();
      submit(step);
    }}>
      {isSignup && (
        <label className="auth-field">
          <span>Name</span>
          <input type="text" name="name" autoComplete="name" value={name}
            onChange={(e) => setName(e.target.value)} required placeholder="Your name" />
        </label>
      )}

      {step === "verify" ? (
        <>
          <p className="auth-hint" role="status">
            If <strong>{email.trim()}</strong> has an account, check its inbox for a code.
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
          <p className="auth-hint">
            If your email was unverified, signing in with a code removes the old password
            and signs out other sessions. Use email codes for future sign-ins.
          </p>
        </>
      ) : (
        <label className="auth-field">
          <span>Email</span>
          <input type="email" name="email" autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} required readOnly={loading} placeholder="you@email.com" />
        </label>
      )}

      {step === "password" && (
        <label className="auth-field">
          <span>Password</span>
          <input type="password" name="password" autoComplete={isSignup ? "new-password" : "current-password"}
            value={password} onChange={(e) => setPassword(e.target.value)}
            required minLength={8} placeholder="At least 8 characters" />
        </label>
      )}

      {error && <p className="auth-error" role="alert">{error}</p>}

      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? "Please wait…" : isSignup ? "Create account" : step === "request" ? "Email me a code" : "Sign in"}
      </button>

      {step === "verify" && (
        <button className="auth-inline" type="button" disabled={loading || cooldown > 0}
          onClick={() => submit("request")}>
          {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
        </button>
      )}
      {allowCode && (
        <button className="auth-inline" type="button" disabled={loading}
          onClick={() => changeStep(step === "password" ? "request" : "password")}>
          {step === "password" ? "Use an email code instead" : "Use a password instead"}
        </button>
      )}

      <p className="auth-switch">
        {isSignup ? (
          <>Already have an account? <Link href="/login">Sign in</Link></>
        ) : (
          <>New to NRMLSS? <Link href="/signup">Create an account</Link></>
        )}
      </p>
    </form>
  );
}
