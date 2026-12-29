import Image from "next/image";
import Link from "next/link";
import { FiActivity, FiArrowDown, FiArrowUpRight, FiPlus } from "react-icons/fi";
import { LuMicroscope } from "react-icons/lu";
import Scramble from "@/components/Scramble/Scramble";
import { roles } from "./roles";
import "./careers.css";

export const metadata = {
  title: "Careers | NRMLSS",
  description: "Meet the work behind NRMLSS in Ghana and Nigeria and introduce yourself to our team.",
};

const interests = [
  {
    id: "clinical",
    field: "Medicine",
    icon: FiActivity,
    description: "We’d like to meet a medical doctor who can help us decide which changes in a person’s health are worth highlighting. You’d review how we explain results and help design studies around the questions patients and clinicians ask.",
    prompt: "Tell us about your clinical background and one challenge you’ve seen in follow-up care.",
  },
  {
    id: "research",
    field: "Research",
    icon: LuMicroscope,
    description: "Help us study how sleep, movement and lab results relate to recovery. You’d work with clinicians and engineers to choose biomarkers, design studies and assess how reliably our tools capture change over time.",
    prompt: "Share a study you’ve worked on and the question you’d like to investigate next.",
  },
];

export default function CareersPage() {
  return (
    <main className="careers-page">
      <header className="careers-hero">
        <Image src="/pitch/lab.webp" alt="" fill priority sizes="(max-width: 740px) 100vw, 64vw" />
        <div className="careers-copy">
          <p className="careers-label">Careers at NRMLSS</p>
          <h1><Scramble>Build the future of</Scramble><br /><em>human health.</em></h1>
          <p>We’re bringing clinicians, scientists and engineers together in Ghana and Nigeria to help people understand how their health changes over time.</p>
          <a className="careers-button" href="#roles" data-transition-ignore="true">Explore roles <FiArrowDown aria-hidden="true" /></a>
        </div>
      </header>
      <section id="roles" className="careers-roles" aria-labelledby="roles-title">
        <div>
          <h2 id="roles-title">Who we’re looking for</h2>
          <p>We’re welcoming introductions in two areas. These are expressions of interest for future roles.</p>
        </div>
        <div>
          {interests.map(({ id, field, icon: Icon, description, prompt }) => (
            <details key={id}>
              <summary>
                <Icon aria-hidden="true" />
                <span><small>{field}</small>{roles[id]}</span>
                <FiPlus aria-hidden="true" />
              </summary>
              <div className="careers-detail">
                <p>{description}</p>
                <p>{prompt}</p>
                <Link href={`/touchpoint?topic=careers&role=${id}`} aria-label={`Express interest in ${roles[id]}`}>Express interest <FiArrowUpRight aria-hidden="true" /></Link>
              </div>
            </details>
          ))}
        </div>
      </section>
      <aside className="careers-note">
        <div>
          <h2>Have something else in mind?</h2>
          <p>Tell us about your work and what you’d like to build at NRMLSS.</p>
        </div>
        <Link className="careers-button" href="/touchpoint?topic=careers">Introduce yourself <FiArrowUpRight aria-hidden="true" /></Link>
      </aside>
    </main>
  );
}
