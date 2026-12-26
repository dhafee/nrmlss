// Canonical IDs also match the lab catalog where an ordered test exists.
// Keep specimen types and different assays separate, even when their units match.
export const markers = {};
function marker(id, name, aliases, units, meaning) {
  markers[id] = { name, aliases: [name, ...aliases], units, meaning };
}

const lipids = ["mg/dL", "mmol/L"];
const count = ["10^3/µL", "10^9/L", "/µL"];
marker("glucose", "Glucose", ["Blood glucose", "Glucose, serum", "Glucose, plasma"], lipids,
  "The amount of sugar in your blood at the time of the test. Meals and timing can affect it.");
marker("fasting-glucose", "Fasting glucose", ["Fasting blood glucose", "Glucose, fasting", "FBS"], lipids,
  "Blood sugar measured after a period without food. It is different from a random glucose measurement.");
marker("hba1c", "HbA1c", ["Hemoglobin A1c", "Haemoglobin A1c", "Hb A1c", "A1c", "Glycated hemoglobin"], ["%", "mmol/mol"],
  "The share of hemoglobin with glucose attached. It reflects blood sugar over roughly the past two to three months.");
marker("insulin", "Insulin", [], ["µIU/mL", "mIU/L", "pmol/L"], "A hormone that helps cells take up glucose from the blood.");
marker("cholesterol", "Total cholesterol", ["Cholesterol, total", "Cholesterol"], lipids,
  "Cholesterol carried in the blood by all types of lipoproteins combined.");
marker("hdl", "HDL cholesterol", ["HDL-C", "HDL", "Cholesterol, HDL"], lipids,
  "High-density lipoprotein carries cholesterol from tissues back toward the liver.");
marker("ldl", "LDL cholesterol", ["LDL", "LDL-C", "Cholesterol, LDL", "LDL chol calc", "LDL cholesterol calculated"], lipids,
  "Low-density lipoprotein carries cholesterol to tissues. This test measures the cholesterol it carries.");
marker("non-hdl", "Non-HDL cholesterol", ["Non HDL cholesterol", "Non-HDL"], lipids,
  "Total cholesterol minus HDL cholesterol. This includes cholesterol carried by LDL and several other particles.");
marker("apob", "ApoB", ["Apolipoprotein B", "Apo B"], ["mg/dL", "g/L"],
  "A protein on several types of particles that carry fats in the blood. It helps estimate their number.");
marker("triglycerides", "Triglycerides", ["Triglyceride", "TG"], lipids, "A form of fat that the body uses to store energy.");
marker("hemoglobin", "Hemoglobin", ["Haemoglobin", "Hgb", "Hb"], ["g/dL", "g/L", "mmol/L"],
  "A protein in red blood cells that carries oxygen.");
marker("hematocrit", "Hematocrit", ["HCT", "Haematocrit", "PCV"], ["%", "L/L"], "The fraction of your blood volume made up of red blood cells.");
marker("wbc", "White blood cells", ["White blood cell count", "WBC", "Leukocytes"], count, "Cells that help the immune system fight infections.");
marker("rbc", "Red blood cells", ["Red blood cell count", "RBC", "Erythrocytes"], ["10^6/µL", "10^12/L"], "Cells that carry oxygen around the body.");
marker("platelets", "Platelets", ["Platelet count", "PLT", "Platelet"], count, "Small cell fragments that help form blood clots.");
marker("mcv", "MCV", ["Mean corpuscular volume"], ["fL"], "The average size of a red blood cell.");
marker("mch", "MCH", ["Mean corpuscular hemoglobin"], ["pg"], "The average amount of hemoglobin in each red blood cell.");
marker("mchc", "MCHC", ["Mean corpuscular hemoglobin concentration"], ["g/dL", "g/L"], "The average concentration of hemoglobin inside red blood cells.");
marker("ferritin", "Ferritin", ["Serum ferritin"], ["ng/mL", "µg/L"], "A protein that stores iron. Its blood level can also change with inflammation.");
marker("iron", "Serum iron", ["Iron, total", "Iron"], ["µg/dL", "µmol/L"], "Iron circulating in blood serum, distinct from stored iron.");
marker("vitamin-d", "Vitamin D (25-OH)", ["Vitamin D", "Vitamin D, 25-hydroxy", "25-OH Vitamin D", "25-Hydroxyvitamin D"], ["ng/mL", "nmol/L"],
  "The 25-hydroxy form is commonly measured to estimate vitamin D stores. Check the form on your report.");
marker("b12", "Vitamin B12", ["B12", "Vitamin B-12"], ["pg/mL", "pmol/L", "ng/L"], "A vitamin involved in nerve function and red blood cell production.");
marker("creatinine", "Creatinine", ["Serum creatinine", "Creatinine, serum"], ["mg/dL", "µmol/L"], "A waste product from muscles that the kidneys filter out of blood.");
marker("egfr", "eGFR", ["Estimated glomerular filtration rate"], ["mL/min/1.73m²"], "An estimate of kidney filtration adjusted to a standard body surface area.");
marker("bun", "Blood urea nitrogen", ["BUN", "Urea nitrogen"], ["mg/dL", "mmol/L"], "Nitrogen in urea, a waste product from protein breakdown.");
marker("sodium", "Sodium", ["Na"], ["mmol/L", "mEq/L"], "An electrolyte that helps regulate fluid balance and nerve signals.");
marker("potassium", "Potassium", ["K"], ["mmol/L", "mEq/L"], "An electrolyte used by nerves and muscles, including the heart.");
marker("calcium", "Calcium", [], lipids, "A mineral involved in bones, muscle contraction and nerve signals.");
marker("magnesium", "Magnesium", [], lipids, "A mineral involved in muscle, nerve and enzyme function.");
marker("albumin", "Albumin", [], ["g/dL", "g/L"], "A protein made by the liver that helps keep fluid in the bloodstream.");
marker("alt", "ALT", ["SGPT", "Alanine aminotransferase"], ["U/L", "IU/L"], "Alanine aminotransferase, an enzyme found mainly in liver cells.");
marker("ast", "AST", ["SGOT", "Aspartate aminotransferase"], ["U/L", "IU/L"], "Aspartate aminotransferase, an enzyme found in the liver, muscles and other tissues.");
marker("alp", "Alkaline phosphatase", ["ALP"], ["U/L", "IU/L"], "An enzyme found in bones, bile ducts and other tissues.");
marker("bilirubin", "Total bilirubin", ["Bilirubin, total"], ["mg/dL", "µmol/L"], "A pigment produced when the body breaks down red blood cells.");
marker("crp", "C-reactive protein", ["CRP"], ["mg/L", "mg/dL"], "A protein that can rise with inflammation. It does not identify the cause.");
marker("hs-crp", "hs-CRP", ["High sensitivity CRP", "High sensitivity C-reactive protein"], ["mg/L", "mg/dL"], "A high-sensitivity test that measures small amounts of C-reactive protein.");
marker("tsh", "TSH", ["Thyroid stimulating hormone", "Thyrotropin"], ["mIU/L", "µIU/mL"], "Thyroid-stimulating hormone signals the thyroid to make thyroid hormones.");
marker("free-t4", "Free T4", ["FT4", "Thyroxine (T4) Free", "T4, free"], ["ng/dL", "pmol/L"], "Thyroxine that is not bound to proteins in the blood.");
marker("cortisol", "Cortisol", [], ["µg/dL", "nmol/L"], "A hormone involved in the stress response. Levels change throughout the day.");
marker("estradiol", "Estradiol", ["E2"], ["pg/mL", "pmol/L"], "A form of estrogen involved in reproductive and bone health.");
marker("testosterone", "Total testosterone", ["Testosterone, total", "Testosterone"], ["ng/dL", "nmol/L"], "Both protein-bound and unbound testosterone measured together.");
marker("free-testosterone", "Free testosterone", ["Testosterone, free"], ["pg/mL", "pmol/L", "ng/dL"], "The portion of testosterone that is not attached to proteins.");

export const glossary = [
  ...Object.entries(markers).map(([id, item]) => ({ id, ...item })),
  { id: "range", name: "Reference range", aliases: ["Reference range", "Reference interval", "Normal range"], meaning: "The comparison interval supplied by the lab. It can vary by lab, age and method. Outside the interval does not by itself mean disease." },
  { id: "fasting", name: "Fasting", aliases: ["Fasting"], meaning: "A period without food before collection. The exact instructions depend on the test." },
  { id: "cbc", name: "Complete blood count", aliases: ["CBC", "Complete blood count"], meaning: "A panel that counts blood cells and measures features such as their size and hemoglobin content." },
  { id: "serum", name: "Serum", aliases: ["Serum"], meaning: "The liquid remaining after blood clots and the cells and clot are removed." },
  { id: "plasma", name: "Plasma", aliases: ["Plasma"], meaning: "The liquid part of blood, including clotting proteins." },
  { id: "lipid", name: "Lipid panel", aliases: ["Lipid panel", "Lipid profile"], meaning: "A group of tests for fats in blood, often including cholesterol and triglycerides." },
];

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const labels = glossary.flatMap(term => term.aliases.map(alias => [alias, term.id]))
  .sort(([a], [b]) => b.length - a.length);
const byLabel = new Map(labels.map(([label, id]) => [label.toLowerCase(), id]));
const termPattern = new RegExp(`(?<![\\w-])(${labels.map(([label]) => escape(label)).join("|")})(?![\\w-])`, "gi");
const number = /^(?:[<>]=?)?(?:\d{1,7}(?:\.\d{1,6})?|\.\d{1,6})$/;

export function sampleReport(second) {
  const date = second ? "2025-05-14" : "2025-02-14";
  const text = `Sample lab report\nCollection date: ${date}\nLipid panel\nHDL cholesterol ${second ? 58 : 52} mg/dL\nTriglycerides ${second ? 105 : 120} mg/dL\nHbA1c ${second ? 5.3 : 5.4} %`;
  return { date, text };
}

// Treat all model output as untrusted. Never display arbitrary prose or turn
// a range, missing unit or previous result column into a measurement.
export function labSuggestions(transcript, page) {
  const rows = [];
  const dates = new Set();
  const normalize = s => s.replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/^([<>]=?)\s+/, "$1");
  for (const line of transcript.split("\n")) {
    const date = line.trim().match(/^Collection date:\s*(\d{4}-\d\d-\d\d)$/i)?.[1];
    if (validDate(date)) dates.add(date);
    const cells = line.trim().replace(/^\||\|$/g, "").split("|").map(s => s.trim());
    if (cells.length !== 3 && cells.length !== 4) continue;
    const [name, result, rawUnit, reference = ""] = cells;
    const id = byLabel.get(name.toLowerCase());
    const unit = canonicalUnit(id, rawUnit);
    if (!unit) continue;
    // On inline reports MedGemma may echo the unit in both cells. Accept it
    // only if the echoed unit agrees; never collapse two adjacent numbers.
    const [value, ...suffix] = normalize(result).split(/\s+/);
    if (!number.test(value) || (suffix.length && canonicalUnit(id, suffix.join(" ")) !== unit)) continue;
    const interval = normalize(reference).replace(/\s*[-–—]\s*/g, "-");
    const range = /^(?:[<>]=?\d+(?:\.\d+)?|\d+(?:\.\d+)?-\d+(?:\.\d+)?)$/.test(interval)
      && interval.length <= 30 ? interval : "";
    rows.push({ id, value, unit, page, range });
  }
  return { date: dates.size === 1 ? [...dates][0] : "", rows };
}

function unitKey(unit) {
  return unit.toLowerCase().replace(/\s+/g, "").replace(/[μµ]/g, "u")
    .replace(/²|\^2/g, "2").replace(/^x10/, "10")
    .replace(/^k\/ul$/, "10^3/ul").replace(/^m\/ul$/, "10^6/ul");
}

export function canonicalUnit(id, unit) {
  if (!Object.hasOwn(markers, id) || typeof unit !== "string" || unit.length > 32) return;
  return markers[id].units.find(candidate => unitKey(candidate) === unitKey(unit));
}

export function validDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < "1900-01-01") return false;
  const today = new Date().toISOString().slice(0, 10);
  const parsed = new Date(date);
  return date <= today && Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === date;
}

function collectionDate(line) {
  const label = line.match(/\b(?:date collected|collected(?: on)?|collection date|specimen date|date of collection|draw date)\s*:?\s*(.*)/i);
  if (!label) return;
  const match = label[1].match(/^(\d{1,4})[-/](\d{1,2})[-/](\d{1,4})\b/);
  if (!match) return "";
  let [, year, month, day] = match;
  if (day.length === 4) {
    // Do not infer a locale for dates like 04/05/2025.
    if (+year > 12) [day, year] = [year, day];
    else if (+month > 12) [month, day, year] = [year, month, day];
    else return "";
  }
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  return validDate(date) ? date : "";
}

// Require a recognizable label immediately followed by a result and compatible
// unit. Never guess a missing unit, interpret a reference interval as a result,
// or strip a less-than / greater-than qualifier.
function resultAfterLabel(id, text) {
  const result = text.replace(/^[\s:|=]*/, "")
    .replace(/^\((?:calc(?:ulated)?|nih|serum|plasma|hba1c|tsh|sgpt|sgot|apob)\)\s*:?\s*/i, "")
    .replace(/^(?:HIGH|LOW|[HL]) /i, "");
  const match = result.match(/^([<>]=?\s*)?(\d{1,7}(?:\.\d{1,6})?|\.\d{1,6})\s*(?:\*|HIGH\b|LOW\b|[HL]\b)?[\s|]*(x\s*10\^\d+\/[µμu]?L|[a-zµμ%0-9/^².]+(?:\s*\/\s*[a-zµμ0-9.²]+)*)(?=\s|$|[|,;(*)])/i);
  if (!match) return;
  const unit = canonicalUnit(id, match[3]);
  if (!unit) return;
  const value = (match[1]?.trim() || "") + match[2];
  return { id, value, unit };
}

export function extractReport(pages) {
  const dates = new Set();
  const terms = new Set();
  const rows = [];
  pages.forEach((page, index) => {
    for (const raw of page.split(/\r?\n/)) {
      const line = raw.replace(/[‐‑–]/g, "-").replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/\s+/g, " ").trim();
      if (!line || line.length > 1200) continue;
      const date = collectionDate(line);
      if (date !== undefined) dates.add(date);
      for (const match of line.matchAll(termPattern)) {
        const id = byLabel.get(match[0].toLowerCase());
        terms.add(id);
        if (!Object.hasOwn(markers, id)) continue;
        const prefix = line.slice(0, match.index);
        if (/\b(?:reference|range|target|goal|previous|prior|urine|urinary|ratio|example|normal|below|above|desired)\b/i.test(prefix)) continue;
        const row = resultAfterLabel(id, line.slice(match.index + match[0].length));
        if (row && rows.length < 100) rows.push({ ...row, page: index + 1, source: line });
      }
    }
  });
  return { date: dates.size === 1 ? [...dates][0] : "", rows, terms: [...terms] };
}

// Local reading comes first. Browser rows fill gaps and stay available when the
// two readings disagree, so review still has one draft to confirm.
export function combineReadings(browserRows, localRows) {
  const used = new Set();
  const rows = [];
  for (const item of Array.isArray(localRows) ? localRows : []) {
    if (!item || used.has(item.id) || rows.length >= 100) continue;
    used.add(item.id);
    const browser = (browserRows || []).find(row => row.id === item.id);
    const same = Boolean(browser && browser.value === item.value && browser.unit === item.unit);
    rows.push({
      id: item.id,
      value: item.value,
      unit: item.unit,
      page: item.page ?? browser?.page ?? null,
      source: browser?.source || "Local reading",
      range: item.range || "",
      browser: browser && !same ? { value: browser.value, unit: browser.unit, page: browser.page, source: browser.source } : null,
    });
  }
  for (const row of browserRows || []) {
    if (!row || used.has(row.id) || rows.length >= 100) continue;
    used.add(row.id);
    rows.push({ ...row, browser: null });
  }
  return rows;
}

// Rebuild the payload on both sides of the server action. File names, OCR
// snippets, identifiers and arbitrary strings are never part of stored history.
export function reviewedReport(input) {
  if (!validDate(input?.date) || !Array.isArray(input.rows) || !input.rows.length || input.rows.length > 100) return null;
  const seen = new Set();
  const rows = [];
  for (const row of input.rows) {
    if (!row || typeof row.id !== "string" || seen.has(row.id) || !Object.hasOwn(markers, row.id)) return null;
    if (typeof row.value !== "string" || !number.test(row.value) || !markers[row.id].units.includes(row.unit)) return null;
    if (row.page !== null && (!Number.isInteger(row.page) || row.page < 1 || row.page > 20)) return null;
    seen.add(row.id);
    const saved = { id: row.id, value: row.value, unit: row.unit, page: row.page };
    if (row.reference) {
      if (typeof row.reference !== "string" || row.reference.length > 30) return null;
      const range = row.reference.trim().replace(/[–—]/g, "-").replace(/≤/g, "<=").replace(/≥/g, ">=");
      const bounds = range.match(/^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)$/);
      if (bounds ? Number(bounds[1]) > Number(bounds[2]) : !/^[<>]=?\s*\d+(?:\.\d+)?$/.test(range)) return null;
      saved.reference = range;
    }
    rows.push(saved);
  }
  return { date: input.date, rows };
}

export function cleanReading(text, limit = 4000) {
  if (typeof text !== "string") return "";
  const cleaned = text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/\*\*/g, "").trim();
  return cleaned && cleaned.length <= limit ? cleaned : "";
}

const anatomyLabels = new Set(["right lung", "left lung", "heart", "mediastinum"]);

export function anatomyRegions(regions) {
  if (!Array.isArray(regions) || !regions.length || regions.length > 8) return null;
  const seen = new Set();
  const parsed = [];
  for (const region of regions) {
    const label = typeof region?.label === "string" ? region.label : "";
    const box = region?.box;
    if (!anatomyLabels.has(label) || seen.has(label) || !Array.isArray(box) || box.length !== 4
        || !box.every(n => Number.isInteger(n) && n >= 0 && n <= 1000)
        || box[2] - box[0] < 10 || box[3] - box[1] < 10) return null;
    seen.add(label);
    parsed.push({ label, box: [...box] });
  }
  return parsed;
}

export function mapAnatomyBox(box, pad) {
  if (!pad || pad.size === pad.width && pad.size === pad.height) return box;
  const project = (value, offset, length) => Math.max(0, Math.min(1000,
    Math.round((value / 1000 * pad.size - offset) / length * 1000)));
  return [
    project(box[0], pad.top, pad.height),
    project(box[1], pad.left, pad.width),
    project(box[2], pad.top, pad.height),
    project(box[3], pad.left, pad.width),
  ];
}

export function compareResult(reports, date, row) {
  const earlier = reports.filter(report => report.date < date && report.rows.some(item => item.id === row.id))
    .sort((a, b) => b.date.localeCompare(a.date));
  if (!earlier.length) return null;
  const previous = earlier[0];
  if (earlier[1]?.date === previous.date) return { reason: "Multiple prior results on the same day" };
  const before = previous.rows.find(item => item.id === row.id);
  const result = { date: previous.date, value: before.value, unit: before.unit };
  if (before.unit !== row.unit) return { ...result, reason: "Different units" };
  if (![before.value, row.value].every(value => number.test(value) && Number.isFinite(Number(value)))) {
    return { ...result, reason: "Not exact values" };
  }
  return { ...result, change: Number((Number(row.value) - Number(before.value)).toFixed(6)) };
}
