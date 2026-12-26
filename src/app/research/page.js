import Scramble from "@/components/Scramble/Scramble";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import Journal from "./Journal";
import { getPreview, posts } from "./posts";
import "./research.css";

export const metadata = {
  title: "Research journal | NRMLSS",
  description: "Read about the health AI models, wearable technology and proposed studies taking shape at NRMLSS.",
};

export default function ResearchPage() {
  return (
    <main className="journal">
      <div className="journal-shell">
        <header className="journal-intro">
          <h1><Scramble>Research journal</Scramble></h1>
          <p>Notes from NRMLSS on the technology we’re building and the questions behind our research.</p>
        </header>
        <Journal stories={posts.map(getPreview)} />
        <aside className="journal-contact">
          <h2><Scramble>Research partnerships</Scramble></h2>
          <div>
            <Link href="/clinical-brief">Clinical brief <FiArrowUpRight /></Link>
            <Link href="/touchpoint">Get in touch <FiArrowUpRight /></Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
