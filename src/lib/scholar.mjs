const STOP = new Set("a an the of to in on for and or how does do what is are was were with from about into over after before this that these those can could should would my our your their than then them they who whom which when where why been being have has had not no yes any all more most least into across between among using used use study studies paper papers research question".split(" "));

export const papers = [
  {
    id: "sleep-duration-recovery",
    title: "Sleep duration and next-morning recovery in a sample adult cohort",
    authors: "NRML sample library",
    year: 2024,
    venue: "Sample study",
    topic: "sleep recovery duration morning",
    methods: "Seven-night sleep logs paired with next-morning recovery scores",
    sampleSize: 48,
    outcome: "Nights longer than 7 hours were followed by higher next-morning recovery when bedtime stayed within one hour.",
    stance: "duration-helps-when-timing-stable",
    abstract: "This sample study asked whether longer sleep predicted better next-morning recovery. Participants recorded sleep duration and a morning recovery score for seven nights.",
    passages: [
      { id: "sleep-duration-recovery-1", text: "Among 48 adults, nights longer than 7 hours were followed by higher next-morning recovery scores." },
      { id: "sleep-duration-recovery-2", text: "The association weakened when bedtime moved by more than one hour from the person's usual time." },
    ],
  },
  {
    id: "sleep-timing-shift",
    title: "Sleep timing and recovery in a sample shift-work group",
    authors: "NRML sample library",
    year: 2025,
    venue: "Sample study",
    topic: "sleep timing shift work recovery bedtime",
    methods: "Fourteen days of sleep timing, duration, and morning recovery in rotating-shift workers",
    sampleSize: 36,
    outcome: "Recovery tracked sleep timing more closely than duration when shifts rotated.",
    stance: "timing-over-duration",
    abstract: "This sample study compared sleep duration and sleep timing in people whose work hours rotated across day and night.",
    passages: [
      { id: "sleep-timing-shift-1", text: "In 36 shift workers, recovery scores followed sleep timing more closely than total sleep duration." },
      { id: "sleep-timing-shift-2", text: "Two nights of equal length produced different morning scores when one sleep period started after midnight." },
    ],
  },
  {
    id: "hrv-sleep-baseline",
    title: "Overnight HRV against a personal sleep baseline",
    authors: "NRML sample library",
    year: 2024,
    venue: "Sample study",
    topic: "hrv sleep baseline heart variability overnight",
    methods: "Overnight heart-rate variability compared with each person's 14-day baseline",
    sampleSize: 52,
    outcome: "HRV below the personal baseline clustered on nights shorter than 6 hours.",
    stance: "hrv-tracks-short-sleep",
    abstract: "This sample study asked whether overnight heart-rate variability moved with short sleep.",
    passages: [
      { id: "hrv-sleep-baseline-1", text: "In 52 adults, overnight HRV below the personal baseline clustered on nights shorter than 6 hours." },
      { id: "hrv-sleep-baseline-2", text: "A single low HRV night was not treated as a trend unless the short sleep repeated." },
    ],
  },
  {
    id: "heat-outdoor-activity",
    title: "Afternoon heat and outdoor step counts in a sample Accra week",
    authors: "NRML sample library",
    year: 2025,
    venue: "Sample study",
    topic: "heat outdoor activity steps climate accra ghana",
    methods: "Hourly heat readings paired with outdoor step counts across one week",
    sampleSize: 40,
    outcome: "Outdoor steps fell on afternoons above 33 C, while indoor steps stayed similar.",
    stance: "heat-reduces-outdoor-steps",
    abstract: "This sample study paired local afternoon heat with outdoor and indoor step counts.",
    passages: [
      { id: "heat-outdoor-activity-1", text: "Across 40 adults in a sample Accra week, outdoor steps fell on afternoons above 33 C." },
      { id: "heat-outdoor-activity-2", text: "Indoor step counts stayed similar on the same hot afternoons." },
    ],
  },
  {
    id: "air-quality-sleep",
    title: "Night air quality and sleep duration in a sample urban group",
    authors: "NRML sample library",
    year: 2023,
    venue: "Sample study",
    topic: "air quality sleep duration pollution night",
    methods: "Night-time air-quality readings paired with sleep duration for 10 nights",
    sampleSize: 44,
    outcome: "Nights with poorer air quality had slightly shorter sleep, with wide person-to-person spread.",
    stance: "air-quality-modest-sleep-effect",
    abstract: "This sample study asked whether poorer night air quality lined up with shorter sleep.",
    passages: [
      { id: "air-quality-sleep-1", text: "In 44 adults, nights with poorer air quality had slightly shorter sleep duration." },
      { id: "air-quality-sleep-2", text: "The spread between people was wide, so a group average did not describe every night." },
    ],
  },
  {
    id: "lab-report-extraction",
    title: "Checking extracted lab values against the printed report",
    authors: "NRML sample library",
    year: 2025,
    venue: "Sample study",
    topic: "lab report extraction values units page review",
    methods: "Human review of extracted test names, values, and units from sample lab pages",
    sampleSize: 30,
    outcome: "Review caught unit mismatches that automatic extraction had copied from the wrong column.",
    stance: "review-needed-for-extraction",
    abstract: "This sample study measured how often extracted lab values matched the printed page after review.",
    passages: [
      { id: "lab-report-extraction-1", text: "On 30 sample lab pages, review caught unit mismatches copied from the wrong column." },
      { id: "lab-report-extraction-2", text: "Values that matched the printed page were kept only after the reviewer confirmed the unit." },
    ],
  },
  {
    id: "meal-timing-energy",
    title: "Meal timing and afternoon energy in a sample workweek",
    authors: "NRML sample library",
    year: 2024,
    venue: "Sample study",
    topic: "meal timing nutrition energy afternoon food",
    methods: "Meal logs and afternoon energy scores across five workdays",
    sampleSize: 41,
    outcome: "Later first meals lined up with lower afternoon energy on workdays, not on rest days.",
    stance: "late-first-meal-workday-energy",
    abstract: "This sample study compared meal timing with afternoon energy scores.",
    passages: [
      { id: "meal-timing-energy-1", text: "In 41 adults, a later first meal lined up with lower afternoon energy on workdays." },
      { id: "meal-timing-energy-2", text: "The same timing pattern was not clear on rest days." },
    ],
  },
  {
    id: "step-cadence-sessions",
    title: "Walking cadence across repeated sample training sessions",
    authors: "NRML sample library",
    year: 2023,
    venue: "Sample study",
    topic: "cadence walking steps training motion sessions",
    methods: "Cadence and distance recorded across six walking sessions",
    sampleSize: 28,
    outcome: "Cadence rose with session count, while distance varied more from day to day.",
    stance: "cadence-more-stable-than-distance",
    abstract: "This sample study compared walking cadence and distance across repeated sessions.",
    passages: [
      { id: "step-cadence-sessions-1", text: "Across 28 adults, walking cadence rose over six sessions." },
      { id: "step-cadence-sessions-2", text: "Distance varied more from day to day than cadence did." },
    ],
  },
];

const paperById = Object.fromEntries(papers.map(paper => [paper.id, paper]));

export function getPaper(id) {
  return paperById[id] || null;
}

function tokens(text) {
  return (String(text).toLowerCase().match(/[a-z0-9]+/g) || []).filter(token => token.length > 2 && !STOP.has(token));
}

function rankPapers(question) {
  const query = [...new Set(tokens(question))];
  if (!query.length) return [];
  const querySet = new Set(query);
  const scored = papers
    .map(paper => {
      const titleTokens = new Set(tokens(paper.title));
      const topicTokens = tokens(paper.topic);
      const topicSet = new Set(topicTokens);
      const rest = new Set(tokens([paper.abstract, paper.methods, paper.outcome, ...paper.passages.map(item => item.text)].join(" ")));
      const matched = query.reduce((sum, token) => {
        if (titleTokens.has(token) || topicSet.has(token)) return sum + 3;
        if (rest.has(token)) return sum + 1;
        return sum;
      }, 0);
      const unmatchedTopic = topicTokens.filter(token => !querySet.has(token)).length;
      return { paper, score: matched - unmatchedTopic };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.paper.title.localeCompare(b.paper.title));
  const top = scored[0]?.score || 0;
  const floor = Math.max(1, Math.ceil(top * 0.5));
  return scored.filter(item => item.score >= floor).map(item => item.paper);
}

export function findPapers(question, limit = 4) {
  const compared = String(question).match(/\bcompare\b(.+?)\band\b(.+)/i);
  if (compared && limit > 1) {
    const left = rankPapers(compared[1])[0];
    const right = rankPapers(compared[2])[0];
    if (left && right && left.id !== right.id) return [left, right];
  }
  return rankPapers(question).slice(0, limit);
}

export function passagesFor(selected) {
  return selected.flatMap(paper => paper.passages.map(passage => ({ ...passage, paperId: paper.id, title: paper.title })));
}

export function comparePapers(leftId, rightId) {
  const left = getPaper(leftId);
  const right = getPaper(rightId);
  if (!left || !right || left.id === right.id) return null;
  const shared = tokens(left.topic).filter(token => tokens(right.topic).includes(token));
  const sameTopic = shared.length >= 2;
  return {
    left,
    right,
    sameTopic,
    agreements: sameTopic
      ? [`Both sample studies look at overlapping topics: ${left.topic.split(" ").slice(0, 3).join(", ")}.`]
      : ["These sample studies do not share a primary topic, so they answer different questions."],
    differences: [
      `${left.title} used ${left.methods.toLowerCase()} with n=${left.sampleSize}.`,
      `${right.title} used ${right.methods.toLowerCase()} with n=${right.sampleSize}.`,
      left.outcome,
      right.outcome,
    ],
  };
}

function synthesis(question, selected, cited) {
  if (!selected.length) {
    return "No sample study in the local Scholar library matched that question. Try sleep, heat, HRV, lab review, meals, or cadence.";
  }
  const lines = [
    `I found ${selected.length} sample ${selected.length === 1 ? "study" : "studies"} in the local Scholar library. These are labeled sample records, not a live literature index.`,
    ...selected.map(paper => `${paper.title} (${paper.year}, n=${paper.sampleSize}): ${paper.outcome}`),
  ];
  if (selected.length > 1) {
    lines.push("Select two papers below to compare methods, sample sizes, and outcomes.");
  }
  if (cited.length) {
    lines.push("Open a source below to check the passage against the sample study.");
  }
  return lines.join("\n\n");
}

export function answerFromLibrary(question, selectedIds) {
  const selected = (selectedIds?.length ? selectedIds.map(getPaper).filter(Boolean) : findPapers(question));
  const cited = passagesFor(selected).slice(0, 4);
  return {
    summary: synthesis(question, selected, cited),
    papers: selected.map(paper => ({
      id: paper.id,
      title: paper.title,
      year: paper.year,
      sampleSize: paper.sampleSize,
      methods: paper.methods,
      outcome: paper.outcome,
    })),
    sources: cited,
    fallback: true,
  };
}

export function answerFromSelection(question, passageIds) {
  const catalog = passagesFor(papers);
  const cited = passageIds.map(id => catalog.find(passage => passage.id === id)).filter(Boolean);
  if (!cited.length) return answerFromLibrary(question);
  const selected = [...new Map(cited.map(passage => [passage.paperId, getPaper(passage.paperId)])).values()];
  return {
    ...answerFromLibrary(question, selected.map(paper => paper.id)),
    sources: cited,
    fallback: false,
  };
}
