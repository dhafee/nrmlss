import { sendEmail } from "./resend.mjs";
import {
  emailCode,
  emailParagraph,
  publicSiteUrl,
  wrapEmail,
} from "./email-layout.mjs";
export { emailConfigured as emailLoginEnabled } from "./resend.mjs";

export const loginCodeMinutes = 5;

export function sendLoginEmail(email, otp) {
  const origin = publicSiteUrl();
  return sendEmail({
    to: email,
    subject: "Your NRMLSS sign-in code",
    text: `Your NRMLSS sign-in code is ${otp}. It expires in ${loginCodeMinutes} minutes. Never share this code. If you didn't request it, ignore this email.`,
    html: wrapEmail({
      origin,
      preview: `Your sign-in code expires in ${loginCodeMinutes} minutes.`,
      heading: "Sign-in code",
      bodyHtml: emailParagraph(`Use this code to sign in. It expires in ${loginCodeMinutes} minutes. Never share it.`)
        + emailCode(otp)
        + emailParagraph("If you didn’t request this, ignore the email."),
    }),
  }, "sign-in");
}
