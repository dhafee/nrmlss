import { extractReport } from "./vision.mjs";

const runtime = "/vision-runtime/";
const maxPixels = 20_000_000;
const maxText = 500_000;

// PDF drawing order is not necessarily reading order. Reassemble cells on
// the same baseline before looking for a test name, number and unit.
export function pageLines(items) {
  const cells = items.filter(item => item.str?.trim())
    .sort((a, b) => b.transform[5] - a.transform[5]);
  const lines = [];
  for (const cell of cells) {
    const last = lines.at(-1);
    if (!last || last.y - cell.transform[5] > 2) {
      lines.push({ y: cell.transform[5], cells: [cell] });
    } else {
      last.cells.push(cell);
    }
  }
  return lines.map(line => {
    let end = 0;
    return line.cells.sort((a, b) => a.transform[4] - b.transform[4]).map(cell => {
      const space = cell.transform[4] - end > 1 ? " " : "";
      end = cell.transform[4] + cell.width;
      return space + cell.str;
    }).join("").trim();
  }).join("\n");
}

async function openPdf(data) {
  const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const base = new URL(runtime, location.origin).href;
  pdf.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.mjs`;
  return pdf.getDocument({
    data, maxImageSize: maxPixels, isEvalSupported: false, enableXfa: false,
    standardFontDataUrl: `${base}standard_fonts/`, wasmUrl: `${base}wasm/`,
  });
}

// Re-render only the page the user selects. PNG re-encoding drops the original
// file metadata. Show this exact image before authorizing the local reader.
export async function labPageImage(file, page, isPdf) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });
  let task, bitmap;
  try {
    if (isPdf) {
      task = await openPdf(new Uint8Array(await file.arrayBuffer()));
      const pdfPage = await (await task.promise).getPage(page);
      const bounds = pdfPage.getViewport({ scale: 1 });
      const viewport = pdfPage.getViewport({ scale: 1280 / Math.max(bounds.width, bounds.height) });
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await pdfPage.render({ canvas, viewport }).promise;
    } else {
      bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      context.fillStyle = "white";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    }
    let image = canvas.toDataURL("image/png");
    while (image.length > 720022 && Math.max(canvas.width, canvas.height) > 512) {
      const copy = await createImageBitmap(canvas);
      canvas.width = Math.round(canvas.width * 0.8);
      canvas.height = Math.round(canvas.height * 0.8);
      context.drawImage(copy, 0, 0, canvas.width, canvas.height);
      copy.close();
      image = canvas.toDataURL("image/png");
    }
    if (!image.startsWith("data:image/png;base64,") || image.length > 720022) throw new Error();
    return image;
  } finally {
    canvas.width = canvas.height = 0;
    bitmap?.close();
    await task?.destroy();
  }
}

// MedGemma localization was trained on square chest images. Pad, then keep the
// original frame so the overlay can be mapped back onto the visible image.
export async function squarePadImage(source) {
  const bitmap = await createImageBitmap(typeof source === "string"
    ? await fetch(source).then(response => {
      if (!response.ok) throw new Error();
      return response.blob();
    })
    : source);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });
  try {
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const size = Math.max(width, height);
    const left = Math.floor((size - width) / 2);
    const top = Math.floor((size - height) / 2);
    canvas.width = canvas.height = size;
    context.fillStyle = "black";
    context.fillRect(0, 0, size, size);
    context.drawImage(bitmap, left, top, width, height);
    let image = canvas.toDataURL("image/png");
    let pad = { left, top, width, height, size };
    while (image.length > 720022 && canvas.width > 512) {
      const copy = await createImageBitmap(canvas);
      const next = Math.round(canvas.width * 0.8);
      const ratio = next / canvas.width;
      canvas.width = canvas.height = next;
      context.drawImage(copy, 0, 0, next, next);
      copy.close();
      pad = {
        left: Math.round(pad.left * ratio), top: Math.round(pad.top * ratio),
        width: Math.round(pad.width * ratio), height: Math.round(pad.height * ratio), size: next,
      };
      image = canvas.toDataURL("image/png");
    }
    if (!image.startsWith("data:image/png;base64,") || image.length > 720022) throw new Error();
    return { image: image.split(",")[1], pad };
  } finally {
    canvas.width = canvas.height = 0;
    bitmap.close();
  }
}

async function pdfPages(data, recognize, progress, signal) {
  const task = await openPdf(data);
  const stop = () => task.destroy();
  signal.addEventListener("abort", stop);
  try {
    const doc = await task.promise;
    if (doc.numPages > 20) throw new RangeError("Choose a PDF with up to 20 pages.");
    const pages = [];
    let length = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      signal.throwIfAborted();
      progress(`Reading page ${n} of ${doc.numPages}…`);
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      let text = pageLines(content.items);
      if (text.length < 80 && !extractReport([text]).rows.length) {
        const bounds = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(3, 2400 / Math.max(bounds.width, bounds.height)) });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, viewport }).promise;
        const scanned = await recognize(canvas, `page ${n} of ${doc.numPages}`);
        if (scanned.trim()) text = scanned;
        canvas.width = canvas.height = 0;
      }
      length += text.length;
      if (length > maxText) throw new RangeError("Too much text. Choose just the pages with your results.");
      pages.push(text);
      page.cleanup();
    }
    return pages;
  } finally {
    signal.removeEventListener("abort", stop);
    await task.destroy();
  }
}

export async function readReport(file, progress, signal) {
  if (!file.size || file.size > 10 * 1024 * 1024) throw new Error("Choose a non-empty report up to 10 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const magic = String.fromCharCode(...bytes.subarray(0, 8));
  const pdf = magic.startsWith("%PDF-");
  const image = magic.startsWith("\xff\xd8\xff") || magic === "\x89PNG\r\n\x1a\n";
  const plain = /\.txt$/i.test(file.name) && !bytes.includes(0);
  if (!pdf && !image && !plain) throw new Error("Choose a PDF, PNG, JPEG or plain text report.");

  let worker;
  const stop = () => worker?.terminate();
  signal.addEventListener("abort", stop);
  async function recognize(source, label) {
    signal.throwIfAborted();
    progress(`Reading scan · ${label}…`);
    if (!worker) {
      const { createWorker } = await import("tesseract.js");
      worker = await createWorker("eng", 1, {
        workerPath: `${runtime}worker.min.js`,
        corePath: `${runtime}tesseract-core-lstm.wasm.js`,
        langPath: runtime.slice(0, -1),
        workerBlobURL: false,
        cacheMethod: "none",
        errorHandler: () => {}, // Errors are handled below, without logging report contents.
      });
    }
    signal.throwIfAborted();
    const result = await worker.recognize(source);
    return result.data.text;
  }

  try {
    signal.throwIfAborted();
    let pages;
    if (pdf) {
      pages = await pdfPages(bytes, recognize, progress, signal);
    } else if (image) {
      const bitmap = await createImageBitmap(file);
      try {
        if (bitmap.width * bitmap.height > maxPixels) throw new RangeError("Resize the image to 20 megapixels or less.");
        const canvas = document.createElement("canvas");
        const scale = Math.min(2, 2400 / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        const context = canvas.getContext("2d");
        context.fillStyle = "white";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        pages = [await recognize(canvas, "image")];
      } finally {
        bitmap.close();
      }
    } else {
      if (bytes.length > maxText) throw new RangeError("Choose a text report up to 500 KB.");
      pages = [new TextDecoder("utf-8", { fatal: true }).decode(bytes)];
    }
    return { ...extractReport(pages), pages, scanned: Boolean(worker), kind: pdf ? "pdf" : image ? "image" : "text" };
  } catch (error) {
    if (error?.name === "PasswordException") throw new Error("This PDF is locked. Choose an unlocked copy.");
    if (error instanceof RangeError) throw error;
    throw new Error("Couldn’t read this file. Try a clearer scan, a text PDF or a plain text export.");
  } finally {
    signal.removeEventListener("abort", stop);
    await stop();
  }
}
