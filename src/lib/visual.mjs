export const visualStyles = {
  studio: "3D render",
  ink: "Line art",
  paper: "Watercolor",
};

export function visualInput(prompt, style, size = 1024) {
  if (![512, 1024].includes(size)) return null;
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 350 ||
      typeof style !== "string" || !Object.hasOwn(visualStyles, style)) return null;
  return { prompt: prompt.trim(), style, size };
}

export function visualAllowed(headers, mode) {
  const host = headers.get("host");
  return mode === "development" && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
    && headers.get("origin") === "http://" + host;
}
