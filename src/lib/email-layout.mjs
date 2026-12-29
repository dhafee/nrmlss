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

const sans = "Arial,Helvetica,sans-serif";
const serif = "Georgia,'Times New Roman',Times,serif";

export function wrapEmail({ preview, heading, bodyHtml, origin = publicSiteUrl(), footer = "Research and product updates. Not medical advice." }) {
  const logo = `${origin}/email/logo-v2.png`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NRMLSS</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ffffff;">
  <tr>
    <td align="center" style="padding:48px 24px 56px;">
      <table role="presentation" width="480" cellspacing="0" cellpadding="0" style="width:100%;max-width:480px;">
        <tr>
          <td style="padding:0 0 36px;border-bottom:1px solid #eeeeee;">
            <a href="${origin}" style="text-decoration:none;">
              <img src="${logo}" width="112" alt="nrmlss." style="display:block;width:112px;height:auto;border:0;background:transparent;">
            </a>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 0 0;">
            <h1 style="margin:0 0 20px;font-family:${sans};font-size:20px;line-height:1.3;font-weight:600;letter-spacing:-0.02em;color:#111111;">${escapeHtml(heading)}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:36px 0 0;border-top:1px solid #eeeeee;font-family:${sans};font-size:12px;line-height:1.6;color:#888888;">
            <a href="${origin}" style="color:#111111;text-decoration:none;">nrmlsss.com</a><br>
            ${escapeHtml(footer)}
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
  return `<p style="margin:0 0 16px;font-family:${serif};font-size:16px;line-height:1.6;color:#333333;">${escapeHtml(text)}</p>`;
}

export function emailMeta(rows) {
  const items = rows.filter(([, value]) => value).map(([label, value]) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:${sans};font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#999999;width:108px;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-family:${serif};font-size:15px;line-height:1.45;color:#111111;">${escapeHtml(value)}</td>
    </tr>`).join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 20px;">${items}</table>`;
}

export function emailQuote(text) {
  return `<p style="margin:0 0 20px;padding:0 0 0 14px;border-left:2px solid #111111;font-family:${serif};font-size:15px;line-height:1.6;color:#333333;white-space:pre-wrap;">${escapeHtml(text)}</p>`;
}

export function emailCode(code) {
  return `<p style="margin:8px 0 20px;padding:16px 0;border-top:1px solid #eeeeee;border-bottom:1px solid #eeeeee;text-align:center;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:28px;letter-spacing:0.32em;color:#111111;">${escapeHtml(code)}</p>`;
}
