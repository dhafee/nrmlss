import { sendEmail } from "./resend.mjs";
export { emailConfigured as emailLoginEnabled } from "./resend.mjs";

export const loginCodeMinutes = 5;

export function sendLoginEmail(email, otp) {
  return sendEmail({
    to: email,
    subject: "Your NRMLSS sign-in code",
    text: `Your NRMLSS sign-in code is ${otp}. It expires in ${loginCodeMinutes} minutes. Never share this code. If you didn't request it, ignore this email.`,
  }, "sign-in");
}
