"use client";

import Scramble from "@/components/Scramble/Scramble";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight, FiChevronLeft, FiChevronRight, FiSearch } from "react-icons/fi";
import Cover from "./Cover";
import PostDate from "./PostDate";

function FeaturedStory({ post }) {
  return (
    <article className="journal-feature">
      <Link href={`/research/${post.slug}`} aria-labelledby={post.slug}>
        <div className="journal-art"><Cover post={post} large /></div>
        <div className="journal-copy">
          <div className="journal-meta">
            <span>Featured</span> {post.topic} <i aria-hidden="true" /> {post.minutes} min read
          </div>
          <h2 id={post.slug}>{post.title}</h2>
          <p>{post.summary}</p>
          <span className="journal-read">Read article <FiArrowRight aria-hidden="true" /></span>
        </div>
      </Link>
    </article>
  );
}

function StoryCard({ post }) {
  return (
    <article className="journal-card">
      <Link href={`/research/${post.slug}`} aria-labelledby={post.slug}>
        <div className="journal-art">
          <Cover post={post} />
          <span className="journal-tag">{post.topic}</span>
        </div>
        <div className="journal-copy">
          <h3 id={post.slug}>{post.title}</h3>
          <p>{post.summary}</p>
          <div className="journal-card-foot">
            <div>
              <span>{post.minutes} min read</span>
              <PostDate post={post} />
            </div>
            <span className="journal-explore">Explore <FiArrowUpRight aria-hidden="true" /></span>
          </div>
        </div>
      </Link>
    </article>
  );
}

function StoryList({ posts, browsing }) {
  const track = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const carousel = browsing && !expanded;

  useEffect(() => {
    if (!carousel) return;
    const row = track.current;
    function update() {
      const start = row.scrollLeft < 2;
      const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
      setEdges(old => old.start === start && old.end === end ? old : { start, end });
    }
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [carousel]);

  function move(direction) {
    const row = track.current;
    const step = row.children[1].offsetLeft - row.children[0].offsetLeft;
    row.scrollBy({ left: direction * step });
  }

  return (
    <section className="journal-collection" aria-labelledby="collection-heading">
      <header>
        <h2 id="collection-heading"><Scramble>{browsing ? "More research" : "Results"}</Scramble></h2>
        {browsing && (
          <div>
            <button className="journal-view" aria-controls="journal-cards"
              aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? "Show less" : "View all"} <FiArrowUpRight aria-hidden="true" />
            </button>
            {carousel && <>
              <button aria-label="Previous article" disabled={edges.start} onClick={() => move(-1)}><FiChevronLeft /></button>
              <button aria-label="Next article" disabled={edges.end} onClick={() => move(1)}><FiChevronRight /></button>
            </>}
          </div>
        )}
      </header>
      <div id="journal-cards" ref={track} className={carousel ? "journal-track" : "journal-grid"}
        data-start={edges.start} data-end={edges.end}>
        {posts.map(post => <StoryCard key={post.slug} post={post} />)}
      </div>
    </section>
  );
}

export default function Journal({ stories }) {
  const [topic, setTopic] = useState("All posts");
  const [query, setQuery] = useState("");
  const topics = ["All posts", ...new Set(stories.map(story => story.topic))];
  const term = query.trim().toLowerCase();
  const showCover = topic === "All posts" && !term;
  const matches = stories.filter(post =>
    (topic === "All posts" || post.topic === topic) &&
    [post.title, post.summary, post.topic].join(" ").toLowerCase().includes(term)
  );

  return (
    <>
      <div className="journal-tools">
        <div role="group" aria-label="Filter by topic">
          {topics.map(label => (
            <button key={label} aria-pressed={label === topic} onClick={() => setTopic(label)}>
              {label}
            </button>
          ))}
        </div>
        <label>
          <FiSearch aria-hidden="true" />
          <input type="search" placeholder="Search articles" aria-label="Search articles"
            value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      <div className="journal-count" role="status">{matches.length} {matches.length === 1 ? "article" : "articles"}</div>
      {showCover && <FeaturedStory post={stories[0]} />}
      {matches.length ? (
        <StoryList key={showCover ? "browse" : "results"} browsing={showCover}
          posts={showCover ? matches.slice(1) : matches} />
      ) : (
        <div className="journal-empty">
          <h2>No articles found</h2>
          <button onClick={() => { setTopic("All posts"); setQuery(""); }}>Clear search and filters</button>
        </div>
      )}
    </>
  );
}
