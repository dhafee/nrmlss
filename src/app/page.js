"use client";
import Scramble from "@/components/Scramble/Scramble";
import "./home.css";
import Link from "next/link";
import Approach from "./Approach";
import NrmlSection from "./NrmlSection";
import Image from "next/image";
import { FiActivity, FiArrowUpRight, FiCode, FiGlobe, FiHeart, FiMoon, FiPlus, FiUsers, FiZoomIn, FiZoomOut } from "react-icons/fi";
import { useState } from "react";

import {
  getWaitlistProductHref,
  waitlistProducts,
} from "@/data/waitlistProducts";

function Hero() {
  return (
    <section className="chiron-hero" aria-labelledby="hero-title">
      <div className="chiron-hero-shell">
        <div className="chiron-hero-copy">
          <p className="chiron-hero-eyebrow">
            <span>NRMLSS</span> Health technology research
          </p>
          <h1 id="hero-title"><Scramble>Advancing human health through intelligence.</Scramble></h1>
          <p className="bodyCopy chiron-subtext">
            We study how sleep, recovery, and biomarkers change with age
            and build AI tools to help people and care teams interpret those changes.
          </p>
          <div className="chiron-hero-actions">
            <Link href="/research">Explore research</Link>
            <Link href="/technologies">Our technologies</Link>
          </div>
        </div>
        <div className="chiron-hero-visual">
          <Image
            className="chiron-hero-portrait"
            src="/home/research-portrait.png"
            alt=""
            width={1122}
            height={1402}
            sizes="(max-width: 760px) 100vw, 43vw"
            preload
          />
          <Link className="chiron-lab-card" href="/nrmlss-lab">
            <Image
              src="/home/research-lab.png"
              width={320}
              height={240}
              alt=""
              sizes="(max-width: 760px) 34vw, 16vw"
            />
            <strong>NRMLSS Lab <FiArrowUpRight aria-hidden="true" /></strong>
            Explore biomarkers
          </Link>
          <div className="chiron-streams">
            <div aria-hidden="true">
              <FiHeart />
              <FiMoon />
              <FiActivity />
            </div>
            <p><strong>5</strong>Biometric streams</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const studies = [
  {
    title: "Human Recovery",
    article: "/research/human-recovery",
    icon: FiMoon,
    image: "/home/study-recovery.png",
    question: "Why do we wake up feeling rested on some mornings and tired on others?",
    detail: "We want to compare sleep timing, movement, and work schedules with how rested people feel the next morning.",
  },
  {
    title: "African Health Atlas",
    article: "/research/african-health-atlas",
    icon: FiGlobe,
    image: "/home/study-atlas.png",
    question: "How does the environment shape daily health across Africa?",
    detail: "Starting in Ghana, we propose studying how heat, occupation, and where people live relate to sleep and movement. Participation would be voluntary and subject to ethics approval.",
  },
  {
    title: "Human Longevity",
    article: "/research/human-longevity",
    icon: FiActivity,
    image: "/home/study-longevity.png",
    question: "How do changes in sleep and mobility relate to blood biomarkers as we age?",
    detail: "We plan to track these measures over several years, comparing each person’s results with their own earlier readings.",
  },
];

function Research() {
  const [selected, setSelected] = useState(1);
  const [expanded, setExpanded] = useState(true);

  function toggleStudy(index) {
    setSelected(index);
    setExpanded(index !== selected || !expanded);
  }

  return (
    <section id="research" className="platform-section study-layout" aria-labelledby="study-title">
      <header>
        <div className="chiron-hero-eyebrow">
          <span>Research</span> {studies.length} proposed studies
        </div>
        <h2 id="study-title"><Scramble>Questions we’re exploring</Scramble></h2>
      </header>

      <div className="study-photos" aria-hidden="true">
        {studies.map(({ image }, index) => (
          <Image
            key={image}
            className={selected === index ? "is-selected" : ""}
            src={image}
            alt=""
            fill
            sizes="(max-width: 760px) 88vw, (max-width: 1866px) 43vw, 800px"
          />
        ))}
      </div>

      <div className="study-list">
        {studies.map(({ title, article, question, detail, icon: Icon }, index) => {
          const open = expanded && selected === index;
          return (
            <div className="study-item" key={title}>
              <h3>
                <button
                  aria-expanded={open}
                  aria-controls={`study-${index}`}
                  onClick={() => toggleStudy(index)}
                >
                  <Icon className="study-icon" aria-hidden="true" />
                  {title}
                  <FiPlus className="study-toggle" aria-hidden="true" />
                </button>
              </h3>
              <div id={`study-${index}`} hidden={!open}>
                <p className="study-question">{question}</p>
                <p>{detail}</p>
                <Link href={article} aria-label={`Read about ${title}`}>
                  Read about the study <FiArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="chiron-hero-actions">
        <Link href="/research">Research journal <FiArrowUpRight aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

const sampleWeek = [
  {
    name: "Sleep", unit: "hours", source: "Daily check-ins",
    values: [6, 7, 8, 6, 7, 9, 8],
    summary: "You reported your longest sleep on Saturday, three hours more than on Thursday.",
  },
  {
    name: "Energy", unit: "out of 10", source: "Morning check-ins",
    values: [4, 6, 8, 5, 7, 9, 8],
    summary: "On all three mornings after eight or more hours of sleep, you rated your energy at least 8 out of 10.",
  },
  {
    name: "Movement", unit: "steps", source: "Phone",
    values: [4200, 6500, 8100, 5300, 7200, 9100, 5800],
    summary: "Saturday was your most active day. Your phone recorded 1,000 more steps than on Wednesday.",
  },
];

function HealthPreview() {
  const [metric, setMetric] = useState(sampleWeek[0]);
  const average = metric.values.reduce((sum, value) => sum + value, 0) / 7;
  return (
    <section id="dashboard" className="platform-section health-layout" aria-labelledby="dashboard-title">
      <div>
        <p className="section-label">Personal health dashboard</p>
        <h2 id="dashboard-title">Start with what you know</h2>
        <p>How long did you sleep? How did you feel when you woke up? We’re designing a dashboard that starts with a daily check-in and the phone you already carry. You won’t need a wearable.</p>
        <p>Over time, you’ll be able to add lab results, manual measurements, and readings from connected devices to the same timeline.</p>
        <PlatformLink href="/app">Open the app</PlatformLink>
      </div>
      <div className="week-wrap">
        <div className="week-panel">
          <div className="week-title">Your week <span>Sample data</span></div>
          <div className="week-options" role="group" aria-label="Weekly metric">
            {sampleWeek.map(item => (
              <button key={item.name} aria-pressed={metric === item} onClick={() => setMetric(item)}>
                {item.name}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <p><b>{average.toLocaleString("en-US", { maximumFractionDigits: 1 })}</b> {metric.unit} on average</p>
            <div className="week-chart" role="list" aria-label={`Daily ${metric.name} in ${metric.unit}`}>
              {metric.values.map((value, i) => (
                <div key={i} role="listitem">
                  {value.toLocaleString("en-US")}
                  <i style={{ height: `${value / Math.max(...metric.values) * 70}%` }} />
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                </div>
              ))}
            </div>
            <p className="week-summary"><strong>Example AI summary · {metric.source}</strong>{metric.summary}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function PlatformLink({ href, children }) {
  return <Link className="platform-link" href={href}>{children}<FiArrowUpRight aria-hidden="true" /></Link>;
}

function Intelligence() {
  return (
    <section className="platform-section intelligence">
      <p className="section-label">Professional applications</p>
      <h2><Scramble>What changed since your last visit?</Scramble></h2>
      <p>We’re designing NRML to compare health records, lab results, and daily observations, show where each reading came from, and flag gaps in the data.</p>
      <div className="partner-grid">
        <article>
          <FiUsers aria-hidden="true" />
          <h3>For care teams</h3>
          <p>With permission, a care team could review a person’s sleep history, recent blood tests, and reported fatigue in one summary before a visit.</p>
          <PlatformLink href="/organizations">Explore team workflows</PlatformLink>
        </article>
        <article>
          <FiCode aria-hidden="true" />
          <h3>For developers</h3>
          <p>Our planned APIs will let developers bring daily health summaries, biomarker trends, and lab updates into their own applications.</p>
          <PlatformLink href="/developers/api">Explore API plans</PlatformLink>
        </article>
      </div>
    </section>
  );
}

function BandSection() {
  const band = waitlistProducts.find(product => product.id === "nrmlss-band-ceramic");
  const bandHref = getWaitlistProductHref(band.id);
  const [zoomed, setZoomed] = useState(false);

  return (
    <section id="band" className="platform-section band-layout" aria-labelledby="band-title">
      <div className="band-heading">
        <p className="section-label">Wearable technology</p>
        <h2 id="band-title"><Scramble>{band.name}</Scramble></h2>
      </div>
      <button
        type="button"
        className="band-photo"
        data-zoomed={zoomed}
        aria-label={zoomed ? "Show full wrist" : "Zoom in on the band"}
        onClick={() => setZoomed(!zoomed)}
      >
        <Image
          src="/home/band-ceramic-wrist.webp"
          alt={`${band.name} with a black woven strap worn on the wrist`}
          width={1024}
          height={1536}
          unoptimized
        />
        <span aria-hidden="true">{zoomed ? <FiZoomOut /> : <FiZoomIn />}</span>
      </button>
      <div className="band-info">
        <p>A soft woven strap and smooth ceramic finish keep the band comfortable day and night.</p>
        <ul className="band-signals" aria-label="What the band tracks">
          <li><FiMoon aria-hidden="true" />Sleep</li>
          <li><FiHeart aria-hidden="true" />Heart rate</li>
          <li><FiActivity aria-hidden="true" />Activity</li>
        </ul>
        <div className="band-price">
          <strong>{band.price}</strong>
          <span>Out of stock</span>
        </div>
        <div className="band-links">
          <PlatformLink href="/band">Explore the band</PlatformLink>
          <PlatformLink href={`${bandHref}?mode=preorder`}>Preorder</PlatformLink>
        </div>
      </div>
    </section>
  );
}

export default function Index() {
  return (
    <main className="chiron-home">
      <Hero />
      <div className="platform">
        <Approach />
        <NrmlSection />
        <BandSection />
        <Research />
        <Intelligence />
        <section id="partnerships" className="platform-section collaborate" aria-labelledby="partnerships-title">
          <div className="collaborate-copy">
            <p className="section-label">Partnerships</p>
            <h2 id="partnerships-title"><Scramble>Work with NRMLSS</Scramble></h2>
            <p>
              We’re looking for researchers, care teams, and developers
              to help design studies and test NRML integrations.
            </p>
            <PlatformLink href="/touchpoint">Get in touch</PlatformLink>
          </div>
          <div className="collaborate-art">
            <Image src="/home/partnerships.webp" alt="" width={1536} height={1024}
              sizes="(max-width: 760px) 96vw, (max-width: 1867px) 55vw, 1024px" />
          </div>
        </section>
      </div>
    </main>
  );
}
