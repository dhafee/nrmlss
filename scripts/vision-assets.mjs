import { cp, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, join } from "node:path";

// Serve workers and language data from this app, not a third-party CDN.
const require = createRequire(import.meta.url);
const output = "public/vision-runtime";
await mkdir(output, { recursive: true });
for (const asset of [
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0/eng.traineddata.gz",
]) {
  await cp(require.resolve(asset), join(output, basename(asset)));
}
for (const folder of ["standard_fonts", "wasm"]) {
  await cp(`node_modules/pdfjs-dist/${folder}`, join(output, folder), { recursive: true });
}
