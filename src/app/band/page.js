import Scramble from "@/components/Scramble/Scramble";
import Link from "next/link";
import { FiArrowDown, FiArrowUpRight, FiPlus, FiClock, FiCpu, FiTrendingUp, FiLayers, FiMessageCircle } from "react-icons/fi";
import { getWaitlistProduct } from "@/data/waitlistProducts";
import { HealthStories, DailySignals, DesignGallery } from "./BandExplorer";
import "./band.css";

const band = getWaitlistProduct("nrmlss-band-ceramic");

export const metadata = {
  title: band.name + " | Sleep, heart rate and activity",
  description: "Explore the design of NRMLSS Band Ceramic, see how sleep, heart rate and activity fit into a day, and check availability.",
};

const capabilities = [
  { icon: FiClock, title: "24/7 tracking", copy: "Follow activity and heart rate during the day, then see how long you slept." },
  { icon: FiCpu, title: "Personal AI", copy: "We’re developing NRML to summarize what changed in your readings each week." },
  { icon: FiTrendingUp, title: "Trend analysis", copy: "Compare today with your usual range. We’re exploring how past patterns could help forecast recovery." },
  { icon: FiLayers, title: "One dashboard", copy: "See your band readings alongside your own notes about energy, stress and rest." },
  { icon: FiMessageCircle, title: "AI coaching", copy: "Our planned coach will help you choose a habit to try and review what changed." },
];

function Monitoring() {
  return (
    <section className="ceramic-block monitoring" id="features" aria-labelledby="monitoring-title">
      <p className="ceramic-kicker">Features</p>
      <h2 id="monitoring-title"><Scramble>Built for continuous monitoring</Scramble></h2>
      <p>The band collects readings throughout the day. We’re building the tools to help you make sense of them over time.</p>
      <div className="monitoring-grid">
        {capabilities.map(({ icon: Icon, title, copy }) => (
          <article key={title}>
            <Icon aria-hidden="true" />
            <h3>{title}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const questions = [
  ["What does Ceramic track?", "Ceramic is designed to track sleep duration, heart rate and daily activity. The examples on this page show how a week of readings could look in NRMLSS."],
  ["Can I use NRMLSS without the band?", "We’re designing the dashboard so you can start with daily check-ins and manual entries. The band adds readings between those check-ins."],
  ["What’s the difference between the waitlist and a preorder?", `The waitlist is for free launch updates. A priority preorder is planned with a ${band.deposit} deposit toward the ${band.price} price. Emailing us won’t reserve a band or take a payment.`],
  ["When will Ceramic ship?", "Ceramic is currently out of stock. We haven’t announced a shipping date. Include your country when you contact us so we can answer questions about your region."],
];

export default function BandPage() {
  return (
    <main className="ceramic">
      <section className="ceramic-hero" aria-labelledby="ceramic-title">
        <p className="ceramic-kicker">Wearable technology</p>
        <h1 id="ceramic-title"><Scramble>NRMLSS Band Ceramic</Scramble></h1>
        <p>Track your sleep, heart rate and activity with a lightweight woven band designed for day and night.</p>
        <div className="ceramic-actions">
          <a className="ceramic-action" href="#features">Explore features <FiArrowDown /></a>
          <a className="ceramic-text-link" href="#availability">{band.price} · Out of stock <FiArrowUpRight /></a>
        </div>
      </section>

      <HealthStories />
      <Monitoring />
      <DailySignals />
      <DesignGallery />

      <section className="ceramic-block ceramic-faq" id="faq" aria-labelledby="faq-title">
        <div>
          <p className="ceramic-kicker">FAQ</p>
          <h2 id="faq-title"><Scramble>Questions about Ceramic</Scramble></h2>
        </div>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<FiPlus aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="availability" className="ceramic-end" aria-labelledby="availability-title">
        <div className="ceramic-block">
          <p className="ceramic-kicker">Availability</p>
          <h2 id="availability-title"><Scramble>{band.name}</Scramble></h2>
          <p>{band.price} · Out of stock</p>
          <p>Ask our team about launch dates, regional availability or priority preorders.</p>
          <div className="ceramic-actions">
            <a className="ceramic-action" data-transition-ignore="true" href="mailto:dispatch@nrmlss.co?subject=NRMLSS%20Band%20Ceramic%20availability">
              Email the team <FiArrowUpRight />
            </a>
            <Link className="ceramic-text-link" href="/waitlist">See both bands <FiArrowUpRight /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
