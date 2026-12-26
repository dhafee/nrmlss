export const models = {
  One: "Reason about health information in context and personalize insights.",
  Vision: "Interpret medical images, extract information from documents, and support visual health research.",
  Audio: "Transcribe medical conversations, interpret speech, and study acoustic patterns in health.",
  Pulse: "Analyze physiological signals to track sleep, recovery, and cardiovascular trends.",
  Motion: "Analyze human movement, track mobility, and assess physical performance.",
  Atlas: "Explore how climate and environmental conditions relate to human health.",
  Nutrition: "Recognize foods, analyze nutrients, and identify dietary patterns.",
  Scholar: "Find scientific literature and synthesize evidence for biomedical research.",
  Edge: "Run lightweight models on devices with limited computing power or no internet connection.",
  Pro: "Combine text, images, and signals to reason through complex health and research questions.",
};

export const uses = [
  {
    name: "Personal health",
    goal: "Understand health records, biomarkers, and lifestyle patterns.",
    models: ["One", "Vision", "Pulse", "Nutrition"],
  },
  {
    name: "Healthcare professionals",
    goal: "Simplify documentation and summarize patient histories.",
    models: ["One", "Audio", "Vision", "Pro"],
  },
  {
    name: "Scientific research",
    goal: "Explore medical literature and discover patterns in health data.",
    models: ["Scholar", "Atlas", "Vision", "Audio", "Pro"],
  },
  {
    name: "Developers",
    goal: "Integrate health intelligence into applications through APIs and SDKs.",
    models: ["One", "Edge", "Pro"],
  },
  {
    name: "Human performance",
    goal: "Explore sleep, recovery, movement, and physiological trends.",
    models: ["Pulse", "Motion", "Nutrition"],
  },
];

export const features = {
  One: [
    ["merge", "Connected records", "Bring lab results, daily check-ins and wearable readings into one timeline."],
    ["trend", "Personal trends", "Compare sleep, energy and movement against your usual patterns."],
    ["dial", "Biomarker context", "See how each measurement has changed across lab visits."],
    ["notes", "Weekly summaries", "Trace each observation back to the readings behind it."],
  ],
  Vision: [
    ["scan", "Image review", "Focus on a region of interest within a medical image."],
    ["notes", "Document extraction", "Identify test names, values and units in a scanned report."],
    ["layers", "Image comparison", "Review the same region across two images taken at different times."],
    ["merge", "Visual context", "Connect an image with the accompanying report and observations."],
  ],
  Audio: [
    ["wave", "Speech recognition", "Turn a spoken health note into a written transcript."],
    ["timeline", "Time markers", "Find the moment a topic came up in a recording."],
    ["notes", "Visit summaries", "Organize a conversation into topics and follow-up questions."],
    ["spectrum", "Acoustic research", "Explore changes in rhythm, pauses and pitch across recordings."],
  ],
  Pulse: [
    ["wave", "Heart signals", "Explore changes in resting heart rate and heart rate variability."],
    ["timeline", "Sleep timing", "Compare sleep duration and timing across nights."],
    ["dial", "Recovery patterns", "Compare daily energy with recent sleep and activity."],
    ["trend", "Personal baseline", "See how a new reading compares with your typical range."],
  ],
  Motion: [
    ["orbit", "Range of motion", "Compare joint angles across repeated movements."],
    ["spectrum", "Walking rhythm", "Explore variations in step timing and cadence."],
    ["timeline", "Activity periods", "Distinguish periods of movement from rest throughout the day."],
    ["trend", "Performance trends", "Compare pace and distance across training sessions."],
  ],
  Atlas: [
    ["globe", "Geographic patterns", "Compare health observations across regions and communities."],
    ["merge", "Environmental context", "Pair daily activity with local heat and air quality readings."],
    ["trend", "Seasonal changes", "Explore how sleep and mobility vary with the seasons."],
    ["scan", "Data coverage", "Identify locations where environmental observations are sparse."],
  ],
  Nutrition: [
    ["scan", "Food recognition", "Identify possible ingredients in a meal photograph."],
    ["dial", "Nutrient breakdown", "Explore the estimated composition of a recorded meal."],
    ["timeline", "Meal timing", "Compare eating schedules across days and weeks."],
    ["merge", "Dietary patterns", "Connect food logs with daily activity and energy check-ins."],
  ],
  Scholar: [
    ["orbit", "Literature discovery", "Find papers related to a biomedical research question."],
    ["layers", "Study comparison", "Compare methods, sample sizes and outcomes across studies."],
    ["merge", "Evidence synthesis", "Identify where findings agree and where they differ."],
    ["notes", "Source tracing", "Follow a summary back to the relevant passage in a paper."],
  ],
  Edge: [
    ["chip", "On-device processing", "Run selected health tasks directly on a phone or wearable."],
    ["layers", "Compact models", "Fit smaller models into devices with limited memory."],
    ["wave", "Offline signals", "Process a stream of readings without a continuous connection."],
    ["timeline", "Deferred sync", "Queue local updates for when a connection returns."],
  ],
  Pro: [
    ["merge", "Multimodal reasoning", "Explore a question across images, text and sensor readings."],
    ["timeline", "Longitudinal review", "Follow changes across visits, reports and daily observations."],
    ["layers", "Cross-checks", "Surface differences between a written report and recorded values."],
    ["orbit", "Research workflows", "Connect related findings and identify questions for further study."],
  ],
};
