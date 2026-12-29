// Only public research terms or predefined city coordinates go to data providers.
async function fetchData(url, request) {
  const response = await request(url, {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(18000),
  });
  if (!response.ok) throw new Error("Provider unavailable");
  return response.json();
}

// The local model can prioritize evidence, but cannot introduce new claims.
async function rank(question, rows, select) {
  if (!select || rows.length < 2) return [];
  try {
    const { ids } = await select(question, rows.map(row => row.text.slice(0, 400)));
    if (Array.isArray(ids) && ids.every(n => Number.isInteger(n) && n > 0 && n <= rows.length)) {
      return [...new Set(ids)].slice(0, 4).map(n => rows[n - 1]);
    }
  } catch {
    // Source records remain available when the local model is disconnected.
  }
  return [];
}

const noise = new Set("a about among an and are as at between by can compare could did do does effect effects evidence find for from has have how in impact is it latest link literature look me of on or papers published recent relate relates relationship research review show studies study tell the to up what when where which with".split(" "));

export function keywords(question) {
  if (/@|https?:|\d{6}|\b(my|mine|patient|name|email|phone|address|dob|mrn)\b/i.test(question)) return [];
  const words = question.toLowerCase().replace(/\bhrv\b/g, "heart rate variability").match(/[\p{L}\d]+(?:-[\p{L}\d]+)*/gu) || [];
  return [...new Set(words.filter(word => !noise.has(word) && word.length > 1))].slice(0, 8);
}

function plain(value) {
  return typeof value === "string" ? value.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim() : "";
}

function paperFrom(record) {
  const id = String(record?.pmid || "");
  const title = plain(record?.title);
  const abstract = plain(record?.abstractText);
  if (!/^\d+$/.test(id) || !title || !abstract || /retracted publication/i.test(record.pubTypeList?.pubType?.join(" "))) return null;
  const journal = plain(record.journalInfo?.journal?.title || record.journalTitle);
  const authors = plain(record.authorString);
  const meta = [record.pubYear, journal, "PMID " + id].filter(Boolean).join(" · ");
  const excerpt = abstract.split(/(?<=[.!?])\s+/).filter(x => x.length > 35).at(-1) || abstract;
  const text = excerpt.length > 355 ? excerpt.slice(0, 350) + "…" : excerpt;
  return { id, title, meta, year: record.pubYear, journal, authors, text, url: "https://pubmed.ncbi.nlm.nih.gov/" + id + "/" };
}

export async function searchScholar(question, select, request = fetch) {
  const terms = keywords(question);
  if (!terms.length) return { error: "Enter public research keywords only. Leave out personal details." };
  const url = new URL("https://www.ebi.ac.uk/europepmc/webservices/rest/search");
  url.search = new URLSearchParams({
    query: terms.map(term => 'TITLE_ABS:"' + term + '"').join(" AND ") + " AND SRC:MED AND HAS_ABSTRACT:Y",
    format: "json", resultType: "core", pageSize: "6",
  });
  try {
    const data = await fetchData(url, request);
    const records = data?.resultList?.result;
    if (!Array.isArray(records)) throw new Error("Missing results");
    const papers = records.map(paperFrom).filter(Boolean);
    if (!papers.length) return { summary: "No papers with usable abstracts matched. Try fewer keywords.", papers: [] };
    // Keep the local ranking prompt compact. Preserve full records for display.
    const candidates = papers.slice(0, 4).map(p => ({
      id: p.id, text: (p.title + " — " + p.text).slice(0, 90),
    }));
    const picked = await rank(question, candidates, select);
    const ids = new Set(picked.map(row => row.id));
    const ordered = [...picked.map(row => papers.find(p => p.id === row.id)), ...papers.filter(p => !ids.has(p.id))].slice(0, 4);
    return {
      summary: "Top match for “" + terms.join(" ") + "” · Abstract excerpt [1]\n\n“" + ordered[0].text + "”",
      fallback: !picked.length, papers: ordered, sources: ordered,
    };
  } catch {
    return { error: "Europe PMC could not return results. Retry the search in a moment." };
  }
}

const cities = [
  ["Accra", "Ghana", 5.56, -0.19], ["Kumasi", "Ghana", 6.69, -1.62],
  ["Tamale", "Ghana", 9.4, -0.84], ["Cape Coast", "Ghana", 5.1, -1.25],
  ["Lagos", "Nigeria", 6.52, 3.38], ["Abuja", "Nigeria", 9.08, 7.4],
  ["Kano", "Nigeria", 12, 8.52], ["Ibadan", "Nigeria", 7.38, 3.95],
  ["Port Harcourt", "Nigeria", 4.82, 7.05], ["Enugu", "Nigeria", 6.46, 7.55],
];

function endpoint(air, lat, lon) {
  const key = process.env.OPEN_METEO_API_KEY;
  const host = (key ? "customer-" : "") + (air ? "air-quality-api" : "api");
  const url = new URL("https://" + host + ".open-meteo.com/v1/" + (air ? "air-quality" : "forecast"));
  url.search = new URLSearchParams({
    latitude: lat, longitude: lon, timezone: "auto", past_days: "7", forecast_days: "1",
    ...(air ? { current: "pm2_5", hourly: "pm2_5" } :
      { current: "temperature_2m,relative_humidity_2m", daily: "temperature_2m_max" }),
    ...(key ? { apikey: key } : {}),
  });
  return url;
}

function value(n, unit) {
  return Number.isFinite(n) ? n + unit : "unavailable";
}

async function readCity([name, country, lat, lon], request) {
  const [weather, air] = await Promise.all([false, true].map(isAir =>
    fetchData(endpoint(isAir, lat, lon), request).catch(() => null)));
  const w = weather?.current, a = air?.current;
  const weatherOK = Boolean(w?.time && Number.isFinite(w.temperature_2m));
  const airOK = Boolean(a?.time && Number.isFinite(a.pm2_5));
  if (!weatherOK && !airOK) return null;
  const daily = weather?.daily, hourly = air?.hourly;
  // Treat provider dates as local calendar days, independent of the viewer's timezone.
  const today = (weatherOK ? w.time : a.time).slice(0, 10);
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.parse(today) - (7 - index) * 86400000).toISOString().slice(0, 10);
    const high = daily?.temperature_2m_max?.[daily.time?.indexOf(date)];
    const samples = hourly?.time?.flatMap((time, i) =>
      time.startsWith(date) && Number.isFinite(hourly.pm2_5?.[i]) ? [hourly.pm2_5[i]] : []) || [];
    return {
      date, high: Number.isFinite(high) ? high : null, hours: samples.length,
      pm: samples.length ? samples.reduce((sum, n) => sum + n, 0) / samples.length : null,
    };
  });
  const highs = week.map(day => day.high).filter(Number.isFinite);
  const heat = weatherOK ? value(w.temperature_2m, " °C") + " · Humidity " + value(w.relative_humidity_2m, "%") + " · " + w.time.replace("T", " ") : "Weather unavailable";
  const pollution = airOK ? "PM2.5 " + value(a.pm2_5, " µg/m³") + " · " + a.time.replace("T", " ") : "Air quality unavailable";
  const outcome = highs.length ? "Highest daily temperature in the past seven completed days: " + Math.max(...highs) + " °C." : "Temperature history unavailable.";
  return {
    id: name, title: name + ", " + country, heat, pollution, outcome,
    country, week,
    temperature: weatherOK ? w.temperature_2m : null,
    humidity: w?.time && Number.isFinite(w.relative_humidity_2m) ? w.relative_humidity_2m : null,
    weatherTime: w?.time, airTime: a?.time, pm: airOK ? a.pm2_5 : null,
    coverage: { id: name, region: name, heat: highs.length, air: week.filter(day => day.hours).length },
  };
}

export async function searchAtlas(question, select, request = fetch) {
  const matches = cities.filter(([name]) => new RegExp("\\b" + name + "\\b", "i").test(question));
  if (!matches.length || matches.length > 2) return { error: "Choose one or two cities: " + cities.map(city => city[0]).join(", ") + "." };
  if (/\b(sleep|steps|exercise|mortality|disease|recovery|mobility)\b/i.test(question)) {
    return { error: "Atlas only has environmental estimates. Ask about a city’s temperature, humidity or PM2.5. Use Scholar for research on health effects." };
  }
  const results = await Promise.all(matches.map(city => readCity(city, request)));
  const places = results.filter(Boolean);
  if (!places.length) return { error: "Weather and air quality are unavailable. Please retry shortly." };
  const sources = places.flatMap(p => [p.heat, p.pollution, p.outcome].map((text, i) =>
    ({ id: p.id + i, title: p.title, text: p.id + " · " + text })));
  const picked = await rank(question, sources, select);
  const missing = matches.filter((_, i) => !results[i]).map(city => city[0]);
  const airFirst = /pollution|pm2|air quality/i.test(question);
  const summary = places.map(p => p.id + " · " + (airFirst ? p.pollution : p.heat));
  if (missing.length) summary.push("Unavailable: " + missing.join(", "));
  return { summary: summary.join("\n"), places, missing, airFirst, coverage: places.map(p => p.coverage),
    sources: picked.length ? picked : sources, fallback: !picked.length };
}
