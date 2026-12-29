const STOP = new Set("a an the of to in on for and or how does do what is are was were with from about into over after before this that these those can could should would my our your their than then them they who whom which when where why been being have has had not no yes any all more most least into across between among using used use study studies paper papers research question place places region regions".split(" "));

export const places = [
  {
    id: "accra-heat-steps",
    title: "Accra afternoon heat and outdoor steps",
    region: "Greater Accra",
    season: "Dry season",
    topic: "accra heat outdoor steps climate ghana",
    sampleSize: 40,
    coverage: { heatDays: 7, airDays: 7, expectedDays: 7 },
    outcome: "Outdoor steps fell on afternoons above 33 C, while indoor steps stayed similar.",
    passages: [
      { id: "accra-heat-steps-1", text: "Across 40 adults in Greater Accra, outdoor steps fell on afternoons above 33 C." },
      { id: "accra-heat-steps-2", text: "Indoor step counts stayed similar on the same hot afternoons." },
    ],
  },
  {
    id: "accra-air-sleep",
    title: "Accra night air quality and sleep duration",
    region: "Greater Accra",
    season: "Dry season",
    topic: "accra air quality sleep duration pollution night",
    sampleSize: 44,
    coverage: { heatDays: 7, airDays: 7, expectedDays: 7 },
    outcome: "Nights with poorer air quality had slightly shorter sleep, with wide person-to-person spread.",
    passages: [
      { id: "accra-air-sleep-1", text: "In 44 adults in Greater Accra, nights with poorer air quality had slightly shorter sleep." },
      { id: "accra-air-sleep-2", text: "The spread between people was wide, so a group average did not describe every night." },
    ],
  },
  {
    id: "kumasi-rain-steps",
    title: "Kumasi rainy-season mobility",
    region: "Ashanti",
    season: "Rainy season",
    topic: "kumasi rain mobility steps season ashanti",
    sampleSize: 28,
    coverage: { heatDays: 5, airDays: 4, expectedDays: 7 },
    outcome: "Daily steps stayed close to the dry-season average, while outdoor time fell on heavy-rain days.",
    passages: [
      { id: "kumasi-rain-steps-1", text: "In 28 adults in Ashanti, daily steps stayed close to the dry-season average during the rainy season." },
      { id: "kumasi-rain-steps-2", text: "Outdoor time fell on heavy-rain days even when total steps did not." },
    ],
  },
  {
    id: "tamale-dry-sleep",
    title: "Tamale dry-season sleep and heat",
    region: "Northern",
    season: "Dry season",
    topic: "tamale dry season sleep heat northern",
    sampleSize: 22,
    coverage: { heatDays: 6, airDays: 2, expectedDays: 7 },
    outcome: "Sleep was shorter on nights after afternoons above 35 C.",
    passages: [
      { id: "tamale-dry-sleep-1", text: "In 22 adults in Northern Region, sleep was shorter on nights after afternoons above 35 C." },
      { id: "tamale-dry-sleep-2", text: "Air-quality readings were present for 2 of 7 sample days." },
    ],
  },
  {
    id: "savannah-coverage",
    title: "Savannah environmental coverage gap",
    region: "Savannah",
    season: "Dry season",
    topic: "savannah coverage sparse missing observations",
    sampleSize: 12,
    coverage: { heatDays: 2, airDays: 0, expectedDays: 7 },
    outcome: "Heat readings covered 2 of 7 days, and no air-quality readings were stored.",
    passages: [
      { id: "savannah-coverage-1", text: "In the Savannah sample of 12 adults, heat readings covered 2 of 7 days." },
      { id: "savannah-coverage-2", text: "No air-quality readings were stored for that sample week." },
    ],
  },
  {
    id: "accra-rain-sleep",
    title: "Accra rainy-season sleep timing",
    region: "Greater Accra",
    season: "Rainy season",
    topic: "accra rain sleep timing season",
    sampleSize: 40,
    coverage: { heatDays: 6, airDays: 5, expectedDays: 7 },
    outcome: "Bedtime moved later on rainy nights, while total sleep stayed near the dry-season average.",
    passages: [
      { id: "accra-rain-sleep-1", text: "In 40 adults in Greater Accra, bedtime moved later on rainy nights." },
      { id: "accra-rain-sleep-2", text: "Total sleep stayed near the dry-season average." },
    ],
  },
];

const placeById = Object.fromEntries(places.map(place => [place.id, place]));

export function getPlace(id) {
  return placeById[id] || null;
}

const ALIASES = {
  activity: "steps",
  mobility: "steps",
  walking: "steps",
  pollution: "air",
  climate: "heat",
};

function tokens(text) {
  return (String(text).toLowerCase().match(/[a-z0-9]+/g) || [])
    .map(token => ALIASES[token] || token)
    .filter(token => token.length > 2 && !STOP.has(token));
}

function coverageGap(place) {
  return place.coverage.heatDays < place.coverage.expectedDays || place.coverage.airDays < place.coverage.expectedDays;
}

function rankPlaces(question) {
  const query = [...new Set(tokens(question))];
  if (!query.length) return [];
  const querySet = new Set(query);
  const scored = places
    .map(place => {
      const titleTokens = new Set(tokens(`${place.title} ${place.region}`));
      const topicTokens = tokens(place.topic);
      const topicSet = new Set(topicTokens);
      const rest = new Set(tokens([place.season, place.outcome, ...place.passages.map(item => item.text)].join(" ")));
      const matched = query.reduce((sum, token) => {
        if (titleTokens.has(token) || topicSet.has(token)) return sum + 3;
        if (rest.has(token)) return sum + 1;
        return sum;
      }, 0);
      const unmatchedTopic = query.length >= 3 ? topicTokens.filter(token => !querySet.has(token)).length : 0;
      return { place, score: matched ? matched - unmatchedTopic : 0 };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.place.title.localeCompare(b.place.title));
  const top = scored[0]?.score || 0;
  const floor = Math.max(1, Math.ceil(top * 0.5));
  return scored.filter(item => item.score >= floor).map(item => item.place);
}

export function findPlaces(question, limit = 4) {
  if (/\b(coverage|sparse|missing|gap)\b/i.test(question)) {
    return places
      .filter(coverageGap)
      .sort((a, b) => (a.coverage.heatDays + a.coverage.airDays) - (b.coverage.heatDays + b.coverage.airDays))
      .slice(0, limit);
  }
  const compared = String(question).match(/\bcompare\b(.+?)\band\b(.+)/i);
  if (compared && limit > 1) {
    const left = rankPlaces(compared[1])[0];
    const right = rankPlaces(compared[2])[0];
    if (left && right && left.id !== right.id) return [left, right];
  }
  const ranked = rankPlaces(question);
  if (/\b(season|seasonal|dry|rainy)\b/i.test(question) && ranked[0]) {
    const region = ranked[0].region;
    const query = new Set(tokens(question));
    const generic = new Set(["accra", "kumasi", "tamale", "ghana", "season", "seasons", "dry", "rainy", "change", "changes"]);
    const seasonal = places.filter(place => {
      if (place.region !== region || !/\b(dry|rainy)\b/i.test(`${place.season} ${place.topic}`)) return false;
      const placeTokens = new Set(tokens(`${place.title} ${place.topic} ${place.outcome}`));
      return [...query].some(token => !generic.has(token) && placeTokens.has(token));
    });
    if (seasonal.length > 1) return seasonal.slice(0, limit);
  }
  return ranked.slice(0, limit);
}

export function passagesFor(selected) {
  return selected.flatMap(place => place.passages.map(passage => ({ ...passage, placeId: place.id, title: place.title })));
}

export function coverageRows(selected) {
  return selected.map(place => ({
    id: place.id,
    title: place.title,
    region: place.region,
    heat: `${place.coverage.heatDays} of ${place.coverage.expectedDays} days`,
    air: `${place.coverage.airDays} of ${place.coverage.expectedDays} days`,
    sparse: coverageGap(place),
  }));
}

function synthesis(selected, cited) {
  if (!selected.length) {
    return "No sample place in the local Atlas library matched that question. Try Accra heat, Kumasi rain, Tamale sleep, or coverage gaps.";
  }
  const lines = [
    `I found ${selected.length} sample ${selected.length === 1 ? "place" : "places"} in the local Atlas library. These are labeled sample records, not a live climate feed.`,
    ...selected.map(place => `${place.title} (${place.region}, ${place.season}, n=${place.sampleSize}): ${place.outcome}`),
  ];
  const gaps = selected.filter(coverageGap);
  if (gaps.length) {
    lines.push(gaps.map(place => `${place.region} has heat on ${place.coverage.heatDays} of ${place.coverage.expectedDays} days and air quality on ${place.coverage.airDays} of ${place.coverage.expectedDays} days.`).join(" "));
  }
  if (cited.length) lines.push("Open a source below to check the passage against the sample place.");
  return lines.join("\n\n");
}

export function answerFromLibrary(question, selectedIds) {
  const selected = selectedIds?.length ? selectedIds.map(getPlace).filter(Boolean) : findPlaces(question);
  const cited = passagesFor(selected).slice(0, 4);
  return {
    summary: synthesis(selected, cited),
    places: selected.map(place => ({
      id: place.id,
      title: place.title,
      region: place.region,
      season: place.season,
      sampleSize: place.sampleSize,
      outcome: place.outcome,
    })),
    coverage: coverageRows(selected),
    sources: cited,
    fallback: true,
  };
}

export function answerFromSelection(question, passageIds) {
  const catalog = passagesFor(places);
  const cited = passageIds.map(id => catalog.find(passage => passage.id === id)).filter(Boolean);
  if (!cited.length) return answerFromLibrary(question);
  const selected = [...new Map(cited.map(passage => [passage.placeId, getPlace(passage.placeId)])).values()];
  return {
    ...answerFromLibrary(question, selected.map(place => place.id)),
    sources: cited,
    fallback: false,
  };
}
