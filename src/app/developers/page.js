import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight, FiBox, FiCode, FiActivity } from "react-icons/fi";
import Scramble from "@/components/Scramble/Scramble";
import Examples from "./Examples";

export const metadata = {
  title: "Developers | NRMLSS",
  description: "Explore NRML model inputs and outputs, preview planned health APIs and request developer access.",
};

const models = [
  {
    name: "NRML One", icon: "one",
    description: "Summarize a week of daily check-ins.",
    input: {
      question: "How did my sleep change this week?",
      sleep_hours: [6, 7, 8, 6.8, 7, 9, 8],
      previous_average_hours: 6.5,
    },
    output: {
      model: "one",
      average_hours: 7.4,
      change_hours: 0.9,
      summary: "You averaged 54 minutes more sleep per night than last week.",
    },
  },
  {
    name: "NRML Vision", icon: "vision",
    description: "Extract a measurement from a lab report.",
    input: { document: "sample-report.pdf", page: 2, field: "Ferritin" },
    output: { model: "vision", marker: "Ferritin", value: 48, unit: "ng/mL", source_page: 2, review_required: true },
  },
  {
    name: "NRML Audio", icon: "audio",
    description: "Turn a spoken note into a transcript.",
    input: { audio: "sample-note.wav", sample_rate_hz: 16000, language: "en" },
    output: { model: "audio", language: "en", transcript: "I went for a walk after breakfast and logged my steps." },
  },
];

const resources = [
  { Icon: FiBox, title: "Model family", body: "Compare the capabilities and use cases of all ten NRML models.", href: "/nrml" },
  { Icon: FiCode, title: "API plans", body: "Browse proposed endpoints for daily readings, lab orders and care sharing.", href: "/developers/api" },
  { Icon: FiActivity, title: "NRMLSS Lab", body: "Explore the biomarkers and health signals behind our research.", href: "/nrmlss-lab" },
];

// Trace the printed circuits and front bevels in the artwork’s native coordinates.
const lightPaths = [
  "M32 498 H148 L253 561 H421",
  "M102 696 H136 L227 632 H324",
  "M87 835 L256 723 H368",
  "M1433 473 L1376 514 H1327 L1262 560 H1109",
  "M1508 600 H1353 L1295 644 H1207",
  "M1412 853 L1242 743 H1133",
  "M333 243 Q333 258 353 269 L720 478 Q765 499 810 478 L1178 268 Q1198 257 1198 243",
  "M1205 439 Q1205 453 1186 465 L812 688 Q766 710 721 688 L345 464 Q325 453 325 439",
];

function ModelStack() {
  return (
    <div className="dev-stack" aria-hidden="true">
      <Image src="/home/nrml-stack.webp" alt="" width={1536} height={1024}
        sizes="(max-width: 760px) min(59vw, 19rem), min(32vw, 37.5rem)" preload />
      <svg viewBox="0 0 1536 1024" fill="none" strokeLinecap="round">
        {lightPaths.map((d, i) => (
          <path key={d} d={d} pathLength="100" style={{ animationDelay: `-${i * 1.25}s` }} />
        ))}
      </svg>
    </div>
  );
}

export default function DevelopersPage() {
  return (
    <>
      <header className="dev-hero">
        <div>
          <p className="dev-kicker">Developers</p>
          <h1><Scramble>Build with NRML</Scramble></h1>
          <p>We’re developing APIs to help you bring health summaries, lab results and voice notes into your app with NRML.</p>
          <div className="dev-actions">
            <Link className="dev-primary" href="/touchpoint?topic=developers">Request access <FiArrowUpRight aria-hidden="true" /></Link>
            <Link href="/developers/api">API preview <FiArrowRight aria-hidden="true" /></Link>
          </div>
        </div>
        <ModelStack />
      </header>

      <section className="dev-section" aria-labelledby="model-examples">
        <h2 id="model-examples"><Scramble>Model examples</Scramble></h2>
        <p>Compare sample inputs and outputs using fictional data.</p>
        <Examples items={models} />
      </section>

      <nav aria-label="Developer resources" className="dev-resources">
        {resources.map(({ Icon, title, body, href }) => (
          <Link key={title} href={href}>
            <div><Icon aria-hidden="true" /><FiArrowUpRight aria-hidden="true" /></div>
            <h3>{title}</h3>
            <p>{body}</p>
          </Link>
        ))}
      </nav>
    </>
  );
}
