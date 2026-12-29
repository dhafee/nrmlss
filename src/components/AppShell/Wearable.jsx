"use client";

import { useState } from "react";
import Link from "next/link";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import {
  FiActivity, FiDroplet, FiHeart, FiMoon, FiShield, FiSmartphone, FiSun, FiTarget, FiZap,
} from "react-icons/fi";
import { CatalogRing, DomainArt } from "./WearableArt";
import "./Wearable.css";

const clinicalGroups = [
  {
    title: "Hormones & thyroid",
    short: "Hormones",
    value: 16,
    icon: FiDroplet,
    count: "16 Biomarkers",
    tests: [
      "Thyroxine (T4) Free",
      "Testosterone, Total",
      "Cortisol",
      "Estradiol",
      "Thyroid Stimulating Hormone (TSH)",
      "DHEA-Sulfate",
      "Sex Hormone Binding Globulin (SHBG)",
      "Free Testosterone",
    ],
  },
  {
    title: "Cancer & other silent risks",
    short: "Risks",
    value: 34,
    icon: FiShield,
    count: "34 Biomarkers",
    tests: [
      "PSA",
      "Mercury",
      "Lead",
      "hs-CRP",
      "CA-125 Trend Proxy",
      "AFP Signal",
      "Environmental Toxins Panel",
      "Inflammatory Load Index",
    ],
  },
  {
    title: "Heart & metabolic",
    short: "Heart",
    value: 18,
    icon: FiHeart,
    count: "18 Biomarkers",
    tests: [
      "LDL Small",
      "Omega-3 Total",
      "Insulin",
      "Apolipoprotein B (ApoB)",
      "Triglycerides",
      "HbA1c",
      "HDL Cholesterol",
      "Resting Heart Rate Trend",
    ],
  },
  {
    title: "Aging",
    short: "Aging",
    value: 34,
    icon: FiSun,
    count: "34 Biomarkers",
    tests: [
      "SHBG",
      "DHEA-Sulfate",
      "Biological Age Proxy",
      "Telomere Load Index",
      "NAD+ Pathway Score",
      "Oxidative Stress Marker",
      "Muscle Mass Trend",
      "Recovery Capacity",
    ],
  },
  {
    title: "Mental health & focus",
    short: "Focus",
    value: 20,
    icon: FiTarget,
    count: "20 Biomarkers",
    tests: [
      "Cortisol Rhythm",
      "HRV Focus Index",
      "Sleep Debt Impact",
      "Stress Load Score",
      "Vitamin D Trend",
      "Magnesium Status",
      "Dopamine Pathway Proxy",
      "Cognitive Fatigue Index",
    ],
  },
];

const impactDomains = [
  {
    id: "hormones",
    icon: FiDroplet,
    title: "Hormones",
    description: "Uncover how hormones impact how you feel",
    markers: ["Cortisol", "Estradiol", "Testosterone", "Thyroid Stimulating Hormone (TSH)"],
  },
  {
    id: "heart",
    icon: FiHeart,
    title: "Heart health",
    description: "Connect the dots to long-term heart health",
    markers: ["Triglycerides", "Apolipoprotein (ApoB)", "Cholesterol", "Resting Heart Rate"],
  },
  {
    id: "sleep",
    icon: FiMoon,
    title: "Sleep",
    description: "See how recovery nights shape next-day performance",
    markers: ["Sleep Score", "REM Balance", "HRV Overnight", "Sleep Debt"],
  },
  {
    id: "inflammation",
    icon: FiShield,
    title: "Inflammation",
    description: "Track inflammation signals before they become noise",
    markers: ["CRP Trend", "Recovery Load", "Strain Residue", "Immune Load"],
  },
  {
    id: "fitness",
    icon: FiActivity,
    title: "Fitness",
    description: "Measure training impact across every session and rest day",
    markers: ["VO2 Proxy", "Strain Score", "Readiness", "Muscle Load"],
  },
  {
    id: "metabolic",
    icon: FiZap,
    title: "Metabolic health",
    description: "Understand energy, glucose patterns, and metabolic resilience",
    markers: ["Glucose Variability", "Fasting Window", "Metabolic Load", "Energy Score"],
  },
  {
    id: "nutrients",
    icon: FiSun,
    title: "Nutrient status",
    description: "Spot nutrient gaps that quietly drain recovery",
    markers: ["Iron Status", "Vitamin D Trend", "Omega Balance", "Hydration"],
  },
  {
    id: "cognitive",
    icon: FiTarget,
    title: "Cognitive performance",
    description: "Link focus, stress, and sleep into clearer mental readiness",
    markers: ["Focus Score", "Stress Load", "Reaction Proxy", "Mental Fatigue"],
  },
];

export default function Wearable({ openLabs, openBiomarkers }) {
  const [activeId, setActiveId] = useState(impactDomains[0].id);
  const active = impactDomains.find(item => item.id === activeId) || impactDomains[0];
  const ActiveIcon = active.icon;
  const catalogTotal = clinicalGroups.reduce((sum, group) => sum + group.value, 0);

  return (
    <section className="app-view app-wearable">
      <article className="health-card wearable-soon">
        <div className="wearable-soon-copy">
          <p className="app-label">Mobile companion</p>
          <h2>Daily tracking is moving to the phone</h2>
          <p>Full daily logging, notifications, and wearable sync are coming soon to the Play Store and App Store. This page keeps the catalog of signals and lab markers the companion app will use.</p>
          <div className="wearable-stores" aria-label="Mobile apps coming soon">
            <span><FaGooglePlay aria-hidden="true" /> Play Store · Coming soon</span>
            <span><FaApple aria-hidden="true" /> App Store · Coming soon</span>
          </div>
        </div>
        <div className="wearable-soon-art" aria-hidden="true">
          <FiSmartphone />
          <svg viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="62" fill="none" stroke="#ddd8cf" strokeWidth="10" />
            <circle cx="80" cy="80" r="62" fill="none" stroke="#121212" strokeWidth="10" strokeDasharray="250 390" strokeLinecap="round" transform="rotate(-90 80 80)" />
            <circle cx="80" cy="80" r="38" fill="none" stroke="#121212" strokeWidth="1.5" strokeDasharray="3 6" />
          </svg>
        </div>
      </article>

      <section className="wearable-impact" aria-labelledby="wearable-impact-title">
        <div className="wearable-section-head">
          <h2 id="wearable-impact-title">Every biomarker chosen for impact</h2>
          <div className="wearable-tabs" role="tablist" aria-label="Biomarker domains">
            {impactDomains.map(item => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active.id === item.id}
                className={active.id === item.id ? "is-active" : ""}
                onClick={() => setActiveId(item.id)}
              >
                <item.icon aria-hidden="true" />
                {item.title}
              </button>
            ))}
          </div>
        </div>

        <article className="wearable-impact-stage" role="tabpanel">
          <div className="wearable-impact-copy">
            <p className="app-label">Selected domain</p>
            <div className="wearable-impact-title">
              <span className="wearable-icon-badge"><ActiveIcon aria-hidden="true" /></span>
              <h3>{active.title}</h3>
            </div>
            <p>{active.description}</p>
            <p className="wearable-marker-label">Key biomarkers</p>
            <div className="wearable-pills">
              {active.markers.map(marker => <span key={marker}>{marker}</span>)}
              <span className="is-more">+ more</span>
            </div>
          </div>
          <DomainArt id={active.id} />
        </article>
      </section>

      <section className="wearable-clinical" aria-labelledby="wearable-clinical-title">
        <div className="wearable-section-head">
          <h2 id="wearable-clinical-title">100+ biomarkers chosen for clinical impact</h2>
        </div>
        <div className="wearable-clinical-grid">
          {clinicalGroups.map(group => (
            <article key={group.title} className="wearable-clinical-cell">
              <div className="wearable-clinical-top">
                <span className="wearable-icon-badge"><group.icon aria-hidden="true" /></span>
                <CatalogRing value={group.value} total={catalogTotal} />
              </div>
              <h3>{group.title}</h3>
              <p className="wearable-clinical-count">
                <span aria-hidden="true">✦</span>
                {group.count}
              </p>
              <ul>
                {group.tests.map(test => <li key={test}>{test}</li>)}
              </ul>
            </article>
          ))}
          <button type="button" className="wearable-clinical-cell wearable-clinical-more" onClick={openLabs}>
            <FiActivity aria-hidden="true" />
            <em>+ More</em>
            <strong>All-in-one continuous testing</strong>
            <span>Open Labs</span>
          </button>
        </div>
      </section>

      <div className="app-domain-actions">
        <button type="button" className="app-btn" onClick={openBiomarkers}>View biomarkers</button>
        <button type="button" className="app-btn-ghost" onClick={openLabs}>Open Labs</button>
      </div>

      <p className="wearable-band-link">
        Looking for the band itself? <Link href="/band">Explore Band Ceramic</Link>
      </p>
    </section>
  );
}
