"use client";

import { useEffect, useState } from "react";
import { FiPrinter } from "react-icons/fi";

export default function Contents({ items }) {
  const [active, setActive] = useState(items[0].id);

  useEffect(() => {
    const sections = items.map(item => document.getElementById(item.id));
    let threshold;
    function resize() {
      threshold = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 16;
      track();
    }
    function track() {
      const current = sections.findLast(section => section.getBoundingClientRect().top <= threshold);
      setActive(current?.id ?? items[0].id);
    }
    resize();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", resize);
    };
  }, [items]);

  return (
    <nav className="legal-index" aria-label="On this page">
      <strong>On this page</strong>
      <ol>
        {items.map(({ id, title }) => (
          <li key={id}><a href={`#${id}`} data-transition-ignore="true"
            aria-current={active === id ? "location" : undefined}>{title}</a></li>
        ))}
      </ol>
      <select aria-label="Jump to section" value={active} onChange={event => {
        window.location.hash = event.target.value;
      }}>
        {items.map(({ id, title }, i) => (
          <option value={id} key={id}>{String(i+1).padStart(2,"0")} · {title}</option>
        ))}
      </select>
      <button type="button" onClick={() => window.print()} aria-label="Print document">
        <FiPrinter aria-hidden="true" /><span>Print document</span>
      </button>
    </nav>
  );
}
