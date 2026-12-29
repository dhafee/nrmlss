import Image from "next/image";
import { FiArrowUpRight } from "react-icons/fi";
import Scramble from "@/components/Scramble/Scramble";
import { contactEmail, developerTopic } from "@/lib/inquiry.mjs";
import { models } from "../nrml/catalog";
import { roles } from "../careers/roles";
import ContactForm from "./ContactForm";
import "./touchpoint.css";

export const metadata = {
  title: "Get in touch | NRMLSS",
  description: "Contact NRMLSS about research partnerships, NRML, wearable technology and other inquiries.",
};

export default async function Touchpoint({ searchParams }) {
  const { topic, model, role } = await searchParams;
  const choices = new Map([
    ["developers", developerTopic], ["investment", "Investment"], ["band", "Smart band"],
    ["clinical", "Clinical collaboration"], ["research", "Research partnership"],
    ["press", "Press and media"], ["careers", "Careers"],
  ]);
  const selectedModel = topic === "developers" && typeof model === "string" && Object.hasOwn(models, model) ? model : "";
  const selectedRole = topic === "careers" && typeof role === "string" && Object.hasOwn(roles, role) ? roles[role] : "";
  const developer = topic === "developers";
  const investor = topic === "investment";
  return (
    <main className="contact-page">
      <div className="contact-shell">
        <header className="contact-intro">
          <div className="contact-copy">
            <p className="contact-label">Contact NRMLSS</p>
            <h1><Scramble>Get in touch</Scramble></h1>
            <p>{topic === "careers"
              ? "Tell us which role interests you, what you’ve worked on and what you’d like to contribute. You can include a link to your profile or portfolio."
              : investor
              ? "Interested in investing in NRMLSS? Introduce yourself and tell us what you’d like to explore with the team."
              : developer
              ? "Tell us what you’re building and which models or data you’d like to work with. We’ll follow up about developer access."
              : "Tell us about your research, ask about NRML or the smart band, or share an idea for working together."}</p>
            <a href={`mailto:${contactEmail}`} data-transition-ignore="true">
              {contactEmail} <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
          <Image src="/home/partnerships.webp" width={1536} height={1024}
            sizes="(max-width: 760px) 96vw, (max-width: 1867px) 44vw, 790px"
            alt="" loading="eager" />
        </header>
        <ContactForm key={[topic, selectedModel, selectedRole].join("-")} roleName={selectedRole} initialTopic={choices.get(topic)} model={selectedModel} />
      </div>
    </main>
  );
}
