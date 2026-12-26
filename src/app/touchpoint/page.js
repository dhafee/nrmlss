import Image from "next/image";
import { FiArrowUpRight } from "react-icons/fi";
import Scramble from "@/components/Scramble/Scramble";
import { contactEmail, developerTopic } from "@/lib/inquiry.mjs";
import ContactForm from "./ContactForm";
import "./touchpoint.css";

export const metadata = {
  title: "Get in touch | NRMLSS",
  description: "Contact NRMLSS about research partnerships, NRML, wearable technology and other inquiries.",
};

export default async function Touchpoint({ searchParams }) {
  const developer = (await searchParams).topic === "developers";
  return (
    <main className="contact-page">
      <div className="contact-shell">
        <header className="contact-intro">
          <div className="contact-copy">
            <p className="contact-label">Contact NRMLSS</p>
            <h1><Scramble>Get in touch</Scramble></h1>
            <p>{developer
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
        <ContactForm initialTopic={developer ? developerTopic : ""} />
      </div>
    </main>
  );
}
