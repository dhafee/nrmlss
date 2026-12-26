import Link from "next/link";
import { FiArrowUp } from "react-icons/fi";
import Contents from "./Contents";
import "./LegalPage.css";

function Signal() {
  return (
    <svg className="legal-signal" aria-hidden="true" viewBox="0 0 640 320" fill="none">
      <defs>
        <linearGradient id="signal-ink">
          <stop stopColor="#fff" />
          <stop offset=".28" stopColor="#eb8e76" />
          <stop offset=".66" stopColor="#716bad" />
          <stop offset="1" stopColor="#bac4ec" />
        </linearGradient>
      </defs>
      <g stroke="url(#signal-ink)" strokeWidth=".9">
        {Array.from({ length: 56 }, (_, i) => (
          <path key={i} d={`M0 190 C180 ${190-i*2} 190 ${-190+i*12} 360 ${160+i*1.4} S530 ${235-i*8} 670 ${90+i*3}`} />
        ))}
      </g>
    </svg>
  );
}

export default function LegalPage({ title, summary, sections, updated }) {
  return (
    <main className="legal" id="legal-top">
      <div className="legal-shell">
        <header className="legal-intro">
          <Signal />
          <nav aria-label="Legal documents">
            {["Privacy Policy", "Terms of Service"].map(label => (
              <Link key={label} href={label === "Privacy Policy" ? "/privacy" : "/terms"}
                aria-current={title === label ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <h1>{title}</h1>
          <p>{summary}</p>
          <div className="legal-date">Last updated <time dateTime={updated}>
            {new Date(updated).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" })}
          </time></div>
        </header>
        <div className="legal-body">
          <Contents items={sections.map(({ id, title }) => ({ id, title }))} />
          <article>
            {sections.map(({ id, title, body }, i) => (
              <section id={id} key={id} tabIndex={-1}>
                <h2><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>{title}</h2>
                {body}
              </section>
            ))}
            <a data-transition-ignore="true" className="legal-up" href="#legal-top">Back to top <FiArrowUp /></a>
          </article>
        </div>
      </div>
    </main>
  );
}
