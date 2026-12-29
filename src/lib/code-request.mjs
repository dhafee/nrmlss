export function codeRequestError({ status, code }) {
  if (status === 429) return "Too many requests. Wait a minute before requesting another code.";
  if (code === "CODE_DELIVERY_FAILED") return "We couldn’t send the email. Try again or contact info@nrmlsss.com.";
  if (status === 403) return "The sign-in request was blocked. Reload this page and try again.";
  if (status === 400) return "Check your email address and try again.";
  return "Sign-in is unavailable right now. Try again or contact info@nrmlsss.com.";
}
