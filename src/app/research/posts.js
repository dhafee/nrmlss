// First entry is the cover story. Keep the full copy on the article route.
export const posts = [
  {
    slug: "nrml-one",
    cardImage: "/research/nrml-one.webp",
    published: "2026-12",
    topic: "AI models",
    title: "How NRML One reads a week of health data",
    summary: "Inside our first health AI prototype, from a simple question about sleep to an answer you can check against your own readings.",
    image: "/home/human-health.png",
    position: "center 39%",
    link: ["Explore the NRML family", "/nrml"],
    sections: [
      {
        title: "A week with four missing nights",
        paragraphs: [
          "Imagine opening your dashboard on Sunday and asking, “How did my sleep change this week?” You logged six hours on Monday, seven on Wednesday and eight on Friday. Those are the only three entries.",
          "An answer like “Your sleep improved this week” skips over two questions. What happened on the other four nights? And did sleeping longer leave you feeling more rested?",
          "For NRML One, we started with a narrower task. Show the difference between the first and last recorded nights, give the dates and say how much information was available. In this example, Friday’s entry was two hours longer than Monday’s. Wednesday is the only recorded night in between.",
        ],
      },
      {
        title: "Where the numbers come from",
        paragraphs: [
          "The prototype separates choosing what to discuss from doing the arithmetic. When a question names a measurement, such as steps, the app can calculate the answer directly. For a broader question, the model can suggest which measurements to summarize.",
          "The app checks those suggestions against the available readings. It then calculates the figures and attaches the source entries. A number that appears only in the model’s response has no route into the calculation.",
        ],
      },
      {
        title: "What we want to test next",
        paragraphs: [
          "Our first test cases use fictional weeks. We can remove a night, change one reading or leave an entire week blank and check exactly how the answer changes. We also want to compare the model with a simple written template. If both answers are accurate, which one makes it easier to spot what’s missing?",
        ],
      },
    ],
  },
  {
    slug: "african-health-atlas",
    cardImage: "/research/african-health-atlas.webp",
    published: "2026-12",
    topic: "Proposed studies",
    title: "Why we want to start the African Health Atlas in Ghana",
    summary: "A proposal to study how heat, work schedules and place relate to sleep and movement.",
    image: "/home/study-atlas.png",
    position: "center 32%",
    link: ["Explore NRML Atlas", "/nrml#atlas"],
    sections: [
      {
        title: "What a weather reading leaves out",
        paragraphs: [
          "Imagine two people living on the same street. One spends the afternoon working outdoors. The other works indoors through the night and sleeps during the day. A single daily temperature for their neighbourhood would give us the same number for two very different experiences.",
          "That is the starting question for the African Health Atlas. How much context would we need to understand the relationship between heat, movement and sleep?",
        ],
      },
      {
        title: "Following the same person over time",
        paragraphs: [
          "We propose beginning in Ghana with a comparison of each participant’s routines on different days. Alongside local temperature records, we would ask about work hours, time spent outdoors and when people slept. A short daily check-in could help explain a change that might otherwise look like a gap in activity.",
          "We would also need to understand where the measurements fall short. For instance, outdoor temperatures tell us little about the room where someone slept. We would keep that distinction visible in any analysis.",
        ],
      },
      {
        title: "Before a study begins",
        paragraphs: [
          "The Atlas is a proposal. We want to work with local researchers and communities on the questions, the amount of location detail required and how participants could see the results. Participation would be voluntary and the study would require ethics approval before recruitment.",
        ],
      },
    ],
  },
  {
    slug: "band-ceramic",
    cardImage: "/research/band-ceramic.webp",
    published: "2026-12",
    topic: "Wearables",
    title: "Designing the NRMLSS Smart Band for day and night",
    summary: "How a woven strap, a ceramic finish and a daily check-in fit together.",
    image: "/band/design.webp",
    link: ["Explore Band Ceramic", "/band"],
    sections: [
      {
        title: "The hours between check-ins",
        paragraphs: [
          "A morning check-in can capture how rested you feel in a few seconds. Reconstructing the previous day is harder. When did you go for a walk? Was it one long stretch or a series of short trips?",
          "We’re designing Band Ceramic to add a timeline of activity, heart rate and sleep to the observations you record yourself. Each source has a different job. The band can record movement. Only you can tell us what that walk felt like.",
        ],
      },
      {
        title: "A design question for the wrist",
        paragraphs: [
          "The design pairs a woven strap with a smooth ceramic finish. The fit we want has to work in two very different situations, from the movement of a busy afternoon to the pressure of resting a wrist against a pillow.",
          "One question for wear testing is when people choose to remove the band. If a strap feels uncomfortable at night, the very hours we hoped to understand could disappear from the record.",
        ],
      },
      {
        title: "Showing the gaps",
        paragraphs: [
          "In the dashboard, we want people to be able to distinguish a quiet afternoon from an afternoon when the band was off. A blank interval should remain visible, and someone who only uses check-ins should still be able to review their week.",
        ],
      },
    ],
  },
  {
    slug: "nrml-vision",
    cardImage: "/research/nrml-vision.webp",
    published: "2026-12",
    topic: "AI models",
    title: "What NRML Vision looks for in a lab report",
    summary: "Keeping a biomarker value connected to its test name, unit and original page.",
    image: "/home/research-lab.png",
    link: ["Explore NRML Vision", "/nrml#vision"],
    sections: [
      {
        title: "A number needs its neighbours",
        paragraphs: [
          "A lab report might contain a test result, two ends of a reference range and a previous result on the same line. A reader that recognises every digit can still pick up the wrong number.",
          "Our first task for the lab reader is to keep a measurement together with the words around it. The test label, unit, date and page give someone reviewing an import a way to check the entry.",
        ],
      },
      {
        title: "A second look at a page",
        paragraphs: [
          "The prototype starts in the browser. It reads embedded text from a PDF or uses optical character recognition for a scan. In our local development version, a reviewer can ask for a second reading of a selected page or excerpt.",
          "The review step matters most when two names look similar. For example, the catalog keeps fasting glucose and glucose under separate labels. If an import loses a word, a person can compare the suggestion with the original before saving.",
        ],
      },
      {
        title: "What makes a useful test",
        paragraphs: [
          "We want to test the same fictional report as a clean PDF, a phone photograph and a scan with a cropped column. When the unit disappears, the useful behaviour is to make the gap obvious and leave the decision to the reviewer.",
        ],
      },
    ],
  },
  {
    slug: "human-recovery",
    cardImage: "/research/human-recovery.webp",
    published: "2026-12",
    topic: "Proposed studies",
    title: "Eight hours of sleep, two very different mornings",
    summary: "Our proposed Human Recovery study asks what changes when sleep duration stays the same.",
    image: "/home/study-recovery.png",
    position: "center 36%",
    link: ["Explore NRML Pulse", "/nrml#pulse"],
    sections: [
      {
        title: "Start with the morning",
        paragraphs: [
          "Think of two mornings after eight hours of sleep. On one you’re ready to start the day. On the other you want to stay in bed. If the only number in a record is the length of the night, the two mornings look identical.",
          "For the Human Recovery study, we want to start with a question people can answer themselves. How rested did you feel when you woke up?",
        ],
      },
      {
        title: "Comparing similar nights",
        paragraphs: [
          "We would look for pairs of nights of similar length for the same person. We could then ask what else differed. Did sleep start later? Was the previous day a workday? How much movement did the person record?",
          "A shift worker might sleep across a different part of the day each week. We would need to connect the check-in to the sleep period that preceded it, even when someone wakes up in the afternoon.",
        ],
      },
      {
        title: "A question still open",
        paragraphs: [
          "This study is at the proposal stage. Before collecting data, we would need ethics approval and a voluntary participation process. We also want to learn whether the check-in is simple enough to complete on the very mornings people feel most tired.",
        ],
      },
    ],
  },
  {
    slug: "nrml-audio",
    cardImage: "/research/nrml-audio.webp",
    published: "2026-12",
    topic: "AI models",
    title: "A first listen to NRML Audio",
    summary: "Why we started our speech prototype with a single 20-second voice note.",
    image: null,
    link: ["Explore NRML Audio", "/nrml#audio"],
    sections: [
      {
        title: "One sentence worth getting right",
        paragraphs: [
          "“I slept for six hours, woke up twice and went for a walk at seven.” A short note like this gives us a surprisingly useful test for a transcript. There are three numbers, and each refers to a different part of the sentence.",
          "If a transcript swaps six and seven, the sentence can still sound perfectly natural. Listening back to the original makes that error easier to catch.",
        ],
      },
      {
        title: "Inside the local prototype",
        paragraphs: [
          "The current development tool accepts a recording or an uploaded clip up to 20 seconds long. The browser decodes the sound and sends a single audio channel to the local transcription service. The original clip stays available for playback while you review the text.",
          "We chose a short limit so we can replay the entire example quickly. The first task is transcription. Turning a transcript into a saved health entry would require a separate review of what each number means.",
        ],
      },
      {
        title: "What we want to hear next",
        paragraphs: [
          "Our next test would keep the wording constant while changing the recording conditions. We want to know which words go missing in background noise, especially small words like “no” that can change the meaning of an entire sentence.",
        ],
      },
    ],
  },
  {
    slug: "human-longevity",
    cardImage: "/research/human-longevity.webp",
    published: "2026-12",
    topic: "Proposed studies",
    title: "What could we learn from years of everyday readings?",
    summary: "The Human Longevity proposal brings long-term changes in mobility and sleep alongside periodic blood tests.",
    image: "/home/study-longevity.png",
    position: "center 30%",
    link: ["Explore NRMLSS Lab", "/nrmlss-lab"],
    sections: [
      {
        title: "Two dates on a calendar",
        paragraphs: [
          "Imagine a person with two lab reports a year apart. The reports give us two dates. A daily record of movement and sleep could help us ask more precise questions about the months between them.",
          "Did the person’s walking routine change gradually, or was there one short interval of lower activity? Did their sleep schedule change around the same time?",
        ],
      },
      {
        title: "Keeping comparisons meaningful",
        paragraphs: [
          "We propose following volunteers over several years and comparing each person with their earlier readings. Lab dates would anchor the timeline. We would keep track of the source and unit of each measurement, as well as any changes in how it was recorded.",
          "A new device, a change in work schedule or several months without check-ins could all change what we see in the record. We would need to mark those events before trying to describe a long-term pattern.",
        ],
      },
      {
        title: "What the proposal can address",
        paragraphs: [
          "The question is whether changes in mobility, sleep and selected biomarkers tend to appear together over time. Even a consistent pattern would leave the cause open. The study would require ethics approval and voluntary participation before any follow-up could begin.",
        ],
      },
    ],
  },
];

export function getPost(slug) {
  return posts.find(post => post.slug === slug);
}

export function getPreview({ sections, ...preview }) {
  const words = sections.flatMap(s => s.paragraphs).join(" ").split(/\s+/).length;
  return { ...preview, minutes: Math.max(1, Math.ceil(words / 220)) };
}
