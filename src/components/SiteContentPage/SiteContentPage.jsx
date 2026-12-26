import Scramble from "@/components/Scramble/Scramble";
import Link from "next/link";
import "./SiteContentPage.css";

export default function SiteContentPage({
  kicker = "NRMLSS",
  title,
  lead,
  sections = [],
  cta = null,
}) {
  return (
    <main className="site-content-page">
      <section className="site-content-hero">
        <div className="container">
          <p className="site-content-kicker">{kicker}</p>
          <h1><Scramble>{title}</Scramble></h1>
          {lead ? <p className="site-content-lead">{lead}</p> : null}
        </div>
      </section>

      {sections.length ? (
        <section className="site-content-body">
          <div className="container">
            <div className="site-content-grid">
              {sections.map((section) => (
                <article key={section.title} className="site-content-card">
                  <h2>{section.title}</h2>
                  {section.body ? <p>{section.body}</p> : null}
                  {section.bullets?.length ? (
                    <ul>
                      {section.bullets.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                  {section.href ? (
                    <Link href={section.href} className="site-content-link">
                      {section.linkLabel || "Learn more"}
                    </Link>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {cta ? (
        <section className="site-content-cta">
          <div className="container">
            <h2><Scramble>{cta.title}</Scramble></h2>
            {cta.body ? <p>{cta.body}</p> : null}
            {cta.href ? (
              <Link href={cta.href} className="site-content-cta-btn">
                {cta.label || "Continue"}
              </Link>
            ) : null}
          </div>
        </section>
      ) : null}
    </main>
  );
}
