import Scramble from "@/components/Scramble/Scramble";
import Link from "next/link";
import { FiActivity, FiEye, FiMic } from "react-icons/fi";

function ModelArtwork() {
  return (
    <div className="nrml-visual">
      <svg viewBox="-265 -250 530 510" aria-hidden="true" className="nrml-art">
        <defs>
          <linearGradient id="nrml-spectrum" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#171519" />
            <stop offset=".36" stopColor="#49484d" />
            <stop offset=".71" stopColor="#938b8d" />
            <stop offset="1" stopColor="#efb3a5" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#nrml-spectrum)" strokeWidth="0.85">
          {Array.from({ length: 180 }, (_, i) => (
            <ellipse
              key={i}
              rx="105"
              ry="68"
              transform={`rotate(${i * 2}) translate(134 0) rotate(${i * 3})`}
            />
          ))}
        </g>
      </svg>
      <div className="chiron-streams">
        <div aria-hidden="true">
          <FiEye />
          <FiMic />
          <FiActivity />
        </div>
        <p><strong>10 models</strong>5 use cases</p>
      </div>
    </div>
  );
}

export default function NrmlSection() {
  return (
    <section id="nrml" className="platform-section nrml-intro" aria-labelledby="nrml-heading">
      <div>
        <div className="chiron-hero-eyebrow">
          <span>Introducing NRML</span> In development
        </div>
        <h2 id="nrml-heading"><Scramble>{"Intelligence for\nhuman health."}</Scramble></h2>
        <p className="chiron-subtext">
          At NRMLSS, we’re developing a family of AI models that connect
          biological signals, medical records, and scientific research.
          NRML will help people, care teams, and researchers understand
          how health changes over time.
        </p>
        <div className="chiron-hero-actions">
          <Link href="/nrml">Explore NRML</Link>
          <Link href="/developers">Build with NRML</Link>
        </div>
      </div>
      <ModelArtwork />
    </section>
  );
}
