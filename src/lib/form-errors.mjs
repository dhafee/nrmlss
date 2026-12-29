// Drizzle error messages can contain the full query and visitor data.
export function formErrorCode(error) {
  const code = error?.cause?.code ?? error?.code;
  return typeof code === "string" && /^[A-Z0-9_]{5,40}$/.test(code) ? code : "UNKNOWN";
}
