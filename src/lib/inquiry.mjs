export const contactEmail = "info@nrmlsss.com";
export const developerTopic = "NRML and developer access";

export const topics = [
  "General inquiry",
  "Research partnership",
  "Clinical collaboration",
  developerTopic,
  "Smart band",
  "Investment",
  "Press and media",
  "Careers",
];

export const limits = { name: 100, email: 254, organization: 150, message: 2000 };

export function parseInquiry(input) {
  if (!input || input.website) return null;
  const fields = {};
  for (const [key, max] of Object.entries(limits)) {
    const value = input[key] ?? "";
    if (typeof value !== "string" || value.length > max || value.includes("\0")) return null;
    if (key !== "message" && /[\r\n]/.test(value)) return null;
    fields[key] = value.trim();
  }
  if (!fields.name || !fields.message || !topics.includes(input.topic)) return null;
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(fields.email)) return null;
  fields.email = fields.email.toLowerCase();
  return { ...fields, organization: fields.organization || null, topic: input.topic };
}
