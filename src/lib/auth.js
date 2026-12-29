import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { emailOTP } from "better-auth/plugins/email-otp";

import { db } from "@/db";
import * as schema from "@/db/schema";
import { emailLoginEnabled, loginCodeMinutes, sendLoginEmail } from "./login-email.mjs";

const loginCodes = emailOTP({
  disableSignUp: false,
  expiresIn: loginCodeMinutes * 60,
  allowedAttempts: 3,
  storeOTP: "hashed",
  async sendVerificationOTP({ email, otp, type }) {
    if (type !== "sign-in") return;
    // Both new and returning users receive a code. Confirm provider acceptance
    // before moving the browser to verification.
    try {
      await sendLoginEmail(email, otp);
    } catch {
      console.error("Resend could not accept the sign-in email.");
      throw new APIError("SERVICE_UNAVAILABLE", {
        code: "CODE_DELIVERY_FAILED", message: "Unable to send the sign-in email.",
      });
    }
  },
});

export const auth = betterAuth({
  // Next dev may run on a different loopback port than BETTER_AUTH_URL.
  trustedOrigins: process.env.NODE_ENV === "development" && process.env.PORT
    ? [`http://127.0.0.1:${process.env.PORT}`, `http://localhost:${process.env.PORT}`]
    : [],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: false,
    disableSignUp: true,
  },
  user: {
    additionalFields: {},
  },
  // Only expose the email-code endpoints needed for verified access requests and sign-in.
  disabledPaths: [
    "/email-otp/check-verification-otp", "/email-otp/verify-email",
    "/email-otp/request-password-reset", "/forget-password/email-otp",
    "/email-otp/reset-password", "/email-otp/request-email-change", "/email-otp/change-email",
  ],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/email-otp/send-verification-otp" && ctx.body?.type !== "sign-in") {
        throw new APIError("BAD_REQUEST", { message: "Only sign-in codes are supported." });
      }
    }),
  },
  plugins: [...(emailLoginEnabled() ? [loginCodes] : []), nextCookies()],
});
