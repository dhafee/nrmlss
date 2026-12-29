function decodeJpeg(dataUrl) {
  const match = String(dataUrl).match(/^data:image\/jpeg;base64,(.+)$/);
  if (!match) throw new Error("Expected a JPEG data URL");
  if (typeof Buffer !== "undefined") return Uint8Array.from(Buffer.from(match[1], "base64"));
  const binary = atob(match[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function jpegSize(bytes) {
  let offset = 2;
  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    const size = (bytes[offset + 2] << 8) + bytes[offset + 3];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: (bytes[offset + 5] << 8) + bytes[offset + 6], width: (bytes[offset + 7] << 8) + bytes[offset + 8] };
    }
    offset += 2 + size;
  }
  throw new Error("Could not read JPEG size");
}

function encoder() {
  const chunks = [];
  const offsets = [0];
  let length = 0;
  const push = value => {
    const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
    chunks.push(bytes);
    length += bytes.length;
  };
  return {
    push,
    startObject() {
      offsets.push(length);
    },
    finish(root) {
      const xref = length;
      push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
      for (let i = 1; i < offsets.length; i += 1) {
        push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
      }
      push(`trailer\n<< /Size ${offsets.length} /Root ${root} 0 R >>\nstartxref\n${xref}\n%%EOF`);
      const out = new Uint8Array(length);
      let cursor = 0;
      for (const chunk of chunks) {
        out.set(chunk, cursor);
        cursor += chunk.length;
      }
      return out;
    },
  };
}

export function jpegPdf(dataUrls, pageWidth = 960, pageHeight = 540, links = []) {
  if (!Array.isArray(dataUrls) || !dataUrls.length) throw new Error("Add at least one slide image");
  const images = dataUrls.map(url => {
    const bytes = decodeJpeg(url);
    return { bytes, ...jpegSize(bytes) };
  });
  const pdf = encoder();
  pdf.push("%PDF-1.4\n");
  const pageIds = images.map((_, i) => 3 + i * 3);
  pdf.startObject();
  pdf.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  pdf.startObject();
  pdf.push(`2 0 obj\n<< /Type /Pages /Count ${images.length} /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] >>\nendobj\n`);
  images.forEach((image, i) => {
    const pageId = pageIds[i];
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    const height = pageHeight ?? Math.max(1, Math.round(pageWidth * image.height / image.width));
    const annotations = (links[i] ?? []).map(({ rect, url }) => {
      const bounds = rect.map((value, axis) => (value * (axis % 2 ? height : pageWidth)).toFixed(2));
      const uri = Array.from(new TextEncoder().encode(url), byte => byte.toString(16).padStart(2, "0")).join("");
      return `<< /Type /Annot /Subtype /Link /Rect [${bounds.join(" ")}] /Border [0 0 0] /A << /S /URI /URI <${uri}> >> >>`;
    });
    const content = `q ${pageWidth} 0 0 ${height} 0 0 cm /Im${i} Do Q`;
    pdf.startObject();
    pdf.push(`${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${height}] /Annots [${annotations.join(" ")}] /Contents ${contentId} 0 R /Resources << /XObject << /Im${i} ${imageId} 0 R >> >> >>\nendobj\n`);
    pdf.startObject();
    pdf.push(`${contentId} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
    pdf.startObject();
    pdf.push(`${imageId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`);
    pdf.push(image.bytes);
    pdf.push("\nendstream\nendobj\n");
  });
  return pdf.finish(1);
}

export function downloadBlob(bytes, filename, type) {
  const blob = new Blob([bytes], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
