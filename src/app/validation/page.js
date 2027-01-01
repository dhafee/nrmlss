import Link from "next/link";
import Image from "next/image";
import { FiArrowUpRight, FiDownload } from "react-icons/fi";
import { report } from "./week.mjs";
import Week from "./Week";
import "./validation.css";

export const metadata = {
  title: "Prototypes & validation | NRMLSS",
  description: "Explore the NRMLSS Smart Band design, test NRML One with a synthetic week and download the software validation results."
};

const checks = [
  ["NRML Vision", "Biomarkers", "We check that the reader keeps values tied to their units and collection dates, and rejects comparisons when units conflict.", "/research/nrml-vision"],
  ["NRML Audio", "Speech", "We check whether time markers stay within the recording and whether a summary uses phrases present in the transcript.", "/research/nrml-audio"],
  ["NRML Atlas", "Environment", "We simulate a weather data outage and check that missing observations stay empty. A recorded zero must still count.", "/research/african-health-atlas"],
  ["NRML Scholar", "Research", "We test whether a suggested citation points to a paper in the retrieved set. The software discards unknown references.", "/nrml#scholar"],
];

export default function Validation() {
  const { passed, csv } = report();
  return <main className="ev">
    <div className="ev-inner">
      <header>
        <small>NRMLSS Research · Engineering review</small>
        <h1>Prototypes &amp; validation</h1>
        <p>Explore the wearable we’re designing and test how our software handles gaps in a person’s health history.</p>
      </header>
      <figure>
        <Image src="/band/inside-ceramic-v2.webp" width={1448} height={1086} sizes="(max-width: 818px) 88vw, 720px" priority
          alt="Exploded view of the NRMLSS Band Ceramic showing the woven strap, frame, circuit board, battery and sensor housing" />
        <figcaption className="ev-row"><small>01 / Band Ceramic · Design render</small>
          <Link href="/band">Explore the band <FiArrowUpRight /></Link>
        </figcaption>
      </figure>
      <div className="ev-grid ev-hardware">
        <h2>From wrist to record</h2>
        <p>We’re developing the Smart Band to capture heart rate, sleep and movement between visits. The illustration shows the proposed assembly. We still need to compare sensor readings with reference equipment across different activities and wear conditions.</p>
      </div>
      <section className="ev-grid">
        <div>
          <small>02 / NRML One · Interactive test</small>
          <h2>What if a night goes missing?</h2>
          <p>Tap a day to remove or restore its sleep entry. The average should reflect only the nights you include. Clear the week and the average disappears.</p>
          <p>This example runs the same weekly calculation functions as NRMLSS Health, using fictional readings. No personal data or AI inference is involved.</p>
          <Link href="/research/nrml-one">Read the research note <FiArrowUpRight /></Link>
        </div>
        <Week />
      </section>
      <section>
        <small>03 / Software test results · December 2026</small>
        <div className="ev-grid ev-results">
          <div><strong>{passed} / 128</strong><h3>Weekly scenarios passed</h3>
            <p>Seven nights, each recorded or missing, give 128 possible combinations. For a fixed set of values from 4 to 10 hours, we check every date, value and average against the expected result.</p>
            <a href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)} download="NRMLSS-sleep-validation.csv" data-transition-ignore="true">Download all results <FiDownload /></a>
          </div>
          <div><strong>92 / 92</strong><h3>Application tests passed</h3>
            <p>In our internal Node.js 22 test run, all 92 automated tests passed. The suite covers measurement handling, research tools, access controls and other application behaviour. The weekly scenarios are a separate check.</p>
          </div>
        </div>
        <p className="ev-note">These results describe software behaviour under controlled conditions. They do not establish clinical effectiveness, wearable accuracy or patient outcomes.</p>
      </section>
      <section>
        <small>04 / Selected test cases</small><h2>Inside the test suite</h2>
        {checks.map(([name, area, body, href]) => <details key={name}>
          <summary>{name}<span>{area}</span></summary>
          <p>{body}</p><Link href={href}>Explore this work <FiArrowUpRight /></Link>
        </details>)}
      </section>
      <aside className="ev-row"><h2>Research partnerships</h2><Link href="/touchpoint">Contact NRMLSS <FiArrowUpRight /></Link></aside>
    </div>
  </main>;
}
