"use client";

import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { getPreview, posts } from "@/app/research/posts";
import "./ResearchHub.css";

const stories = posts.map(getPreview);

export default function ResearchHub({ openCell }) {
  return (
    <section className="app-view app-research">
      <article className="health-card research-intro">
        <p className="app-label">Research</p>
        <h2>Models, studies, and notes from the work</h2>
        <p>Use this space to follow NRML model work, proposed studies, and the questions behind the dashboard. The journal stays public; the model workspaces stay in this app.</p>
        <div className="app-domain-actions">
          <button type="button" onClick={openCell} className="app-btn">NRML Cell <FiArrowUpRight aria-hidden="true" /></button>
          <Link href="/research" className="app-btn">Open the journal <FiArrowUpRight aria-hidden="true" /></Link>
          <Link href="/nrml" className="app-btn-ghost">Model family</Link>
        </div>
      </article>

      <div className="research-grid">
        {stories.map(story => (
          <article key={story.slug} className="health-card research-card">
            <p className="app-label">{story.topic}</p>
            <h2>{story.title}</h2>
            <p>{story.summary}</p>
            <Link href={`/research/${story.slug}`}>Read note <FiArrowUpRight aria-hidden="true" /></Link>
          </article>
        ))}
      </div>
    </section>
  );
}
