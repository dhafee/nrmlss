export function publicSiteUrl() {
  const raw = process.env.BETTER_AUTH_URL?.trim();
  if (raw && !/localhost|127\.0\.0\.1/i.test(raw)) return raw.replace(/\/$/, "");
  return "https://nrmlsss.com";
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
}

export function wrapEmail({ preview, heading, bodyHtml, origin = publicSiteUrl() }) {
  const logo = `${origin}/email/logo.png`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NRMLSS</title>
</head>
<body style="margin:0;padding:0;background:#edf1e8;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#edf1e8;">
  <tr>
    <td align="center" style="padding:40px 16px;">
      <table role="presentation" width="560" cellspacing="0" cellpadding="0" style="width:100%;max-width:560px;">
        <tr>
          <td style="padding:0 0 28px;">
            <a href="${origin}" style="text-decoration:none;">
              <img src="${logo}" width="168" alt="nrmlss." style="display:block;width:168px;height:auto;border:0;">
            </a>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;border:1px solid #d7dbd2;padding:32px 28px;">
            <p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#7d807a;">NRMLSS</p>
            <h1 style="margin:0 0 20px;font-family:Arial,Helvetica,sans-serif;font-size:22px;line-height:1.2;font-weight:700;color:#0f0f0f;">${escapeHtml(heading)}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:24px 4px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#7d807a;">
            <a href="${origin}" style="color:#1f1f1f;text-decoration:none;">nrmlsss.com</a>
            · Research and product updates, not medical advice.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

export function emailParagraph(text) {
  return `<p style="margin:0 0 14px;font-family:Georgia,Times,serif;font-size:16px;line-height:1.55;color:#1f1f1f;">${escapeHtml(text)}</p>`;
}

export function emailMeta(rows) {
  const items = rows.filter(([, value]) => value).map(([label, value]) => `
    <tr>
      <td style="padding:8px 0;border-bottom:1px solid #edf1e8;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#7d807a;width:120px;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:8px 0;border-bottom:1px solid #edf1e8;font-family:Georgia,Times,serif;font-size:15px;line-height:1.45;color:#0f0f0f;">${escapeHtml(value)}</td>
    </tr>`).join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0">${items}</table>`;
}

export function emailQuote(text) {
  return `<p style="margin:16px 0 0;padding:14px 16px;background:#edf1e8;font-family:Georgia,Times,serif;font-size:15px;line-height:1.55;color:#1f1f1f;white-space:pre-wrap;">${escapeHtml(text)}</p>`;
}

export function emailCode(code) {
  return `<p style="margin:8px 0 16px;padding:18px 16px;background:#0f0f0f;text-align:center;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:32px;letter-spacing:0.28em;color:#edf1e8;">${escapeHtml(code)}</p>`;
}
