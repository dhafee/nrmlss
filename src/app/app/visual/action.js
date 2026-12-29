"use server";

import { execFile } from "node:child_process";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { visualAllowed, visualInput } from "@/lib/visual.mjs";

let running = false;

export async function generateVisual(preview, prompt, style, size) {
  const h = await headers();
  if (!visualAllowed(h, process.env.NODE_ENV)) return { error: "Open NRML Visual on localhost." };
  if (preview !== true && !(await auth.api.getSession({ headers: h }))) return { error: "Sign in again to continue." };
  const input = visualInput(prompt, style, size);
  if (!input) return { error: "Enter a subject of up to 350 characters and choose a style." };
  if (running) return { error: "Another image is rendering. Try again once it finishes." };

  running = true;
  try {
    // One short-lived worker releases its GPU memory after each image.
    return await new Promise(resolve => {
      const child = execFile(process.execPath, [
        "scripts/ai-storage.mjs", "run", ".visual-runtime/bin/python", "-B", "scripts/visual_local.py",
      ], { maxBuffer: 6 * 1024 * 1024 }, (failure, stdout, stderr) => {
        if (/AI storage launcher:.*(Connect|drive|volume|mounted|permission)/i.test(stderr)) {
          return resolve({ error: "Reconnect the AI drive and try again." });
        }
        if (stderr.includes("VISUAL_NOT_READY") || stderr.includes("ENOENT")) {
          return resolve({ error: "Local files are missing. Finish npm run ai:visual:setup before generating." });
        }
        const peak = stderr.match(/MLX peak \d+ MiB/)?.[0];
        if (peak) console.info("NRML Visual", peak);
        const image = stdout.trim();
        if (failure || !/^iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(image)) {
          console.warn("NRML Visual worker", failure?.code, stderr.match(/\w+(?:Error|Exception):/)?.[0], stdout.length);
          return resolve({ error: "Rendering stopped. Check the external drive and free up memory before retrying." });
        }
        resolve({ image: "data:image/png;base64," + image });
      });
      // Keep prompts out of command-line arguments and logs.
      child.stdin.on("error", () => {}); // Drive preflight can exit before reading.
      child.stdin.end(JSON.stringify(input));
    });
  } finally {
    running = false;
  }
}
