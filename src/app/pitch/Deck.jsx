"use client";

import { Children, useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { getFontEmbedCSS, toJpeg } from "html-to-image";
import { FiArrowUpRight, FiArrowLeft, FiArrowRight, FiCheck, FiChevronDown, FiDownload, FiLink, FiX } from "react-icons/fi";
import BrandIcon from "@/components/BrandIcon/BrandIcon";
import { downloadBlob, jpegPdf } from "./export-deck.mjs";

const number = value => String(value).padStart(2, "0");

// PDF annotations use bottom-left coordinates. Store fractions so that the
// links also fit pages that grow taller to accommodate their content.
function linksOnSlide(slide) {
  const box = slide.getBoundingClientRect();
  return Array.from(slide.querySelectorAll("a"), link => {
    const { left, top, right, bottom } = link.getBoundingClientRect();
    return {
      url: link.dataset.exportHref || link.href,
      rect: [(left - box.left) / box.width, (box.bottom - bottom) / box.height,
        (right - box.left) / box.width, (box.bottom - top) / box.height],
    };
  });
}

export default function Deck({ children }) {
  const slides = Children.toArray(children);
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const board = useRef(null);
  const index = useRef(null);
  const count = slides.length;

  const handleKeys = useEffectEvent(event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape" && index.current.open) {
      index.current.open = false;
      index.current.querySelector("summary").focus();
    }
    if (event.key === "ArrowRight") jump(current + 1);
    if (event.key === "ArrowLeft") jump(current - 1);
  });

  useEffect(() => {
    const keydown = event => handleKeys(event);
    document.addEventListener("keydown", keydown);
    const nodes = Array.from(board.current.children);
    const update = () => {
      const active = nodes.findLastIndex(node => node.getBoundingClientRect().top <= innerHeight * .4);
      setCurrent(Math.max(0, active));
    };
    const closeMenu = event => {
      if (!index.current.contains(event.target)) index.current.open = false;
    };
    // The site's route transition resets scroll on mount.
    const frame = requestAnimationFrame(() => {
      if (/^#slide-\d+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      update();
    });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("pointerdown", closeMenu);
    return () => {
      document.removeEventListener("keydown", keydown);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("pointerdown", closeMenu);
    };
  }, []);

  function jump(i) {
    const target = board.current.children[i];
    if (!target) return;
    index.current.open = false;
    history.replaceState(null, "", "#" + target.id);
    target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    target.focus({ preventScroll: true });
  }

  async function downloadDeck() {
    if (progress) return;
    setProgress(1);
    setMessage("");
    // Keep the visible deck and scroll position intact, even on narrow phones.
    const copy = board.current.cloneNode(true);
    copy.classList.add("pitch-export");
    copy.inert = true;
    for (const node of copy.children) node.removeAttribute("id");
    board.current.after(copy);
    try {
      await document.fonts.ready;
      const fontEmbedCSS = await getFontEmbedCSS(copy);
      const images = [], links = [];
      for (const node of copy.children) {
        setProgress(images.length + 1);
        links.push(linksOnSlide(node));
        images.push(await toJpeg(node, {
          fontEmbedCSS, pixelRatio: 1.5, quality: 0.94, backgroundColor: getComputedStyle(node).backgroundColor,
        }));
      }
      downloadBlob(jpegPdf(images, 960, null, links), "NRMLSS-investor-deck.pdf", "application/pdf");
    } catch {
      setMessage("Could not build the PDF. Try again.");
    } finally {
      copy.remove();
      setProgress(0);
    }
  }

  async function copyLink() {
    const url = location.origin + "/pitch";
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const field = document.createElement("textarea");
      field.value = url;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      const success = document.execCommand("copy");
      field.remove();
      if (!success) {
        setMessage("Copy the page address from the browser bar.");
        return;
      }
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main className="pitch" aria-label="NRMLSS investor deck">
      <header className="pitch-bar">
        <Link href="/" className="pitch-logo" aria-label="NRMLSS home"><BrandIcon fill="currentColor" />NRMLSS</Link>
        <span>Investor deck</span>
        <nav aria-label="Slide navigation">
          <button type="button" onClick={() => jump(current - 1)} aria-label="Previous slide" disabled={!current}><FiArrowLeft /></button>
          <details ref={index}>
            <summary aria-label={`Slide ${current + 1} of ${count}. View all slides`}>{number(current + 1)} <span>/ {number(count)}</span> <FiChevronDown /></summary>
            <div className="pitch-index">
              {slides.map((slide, i) => (
                <button type="button" key={i} aria-current={i === current ? "step" : undefined} onClick={() => jump(i)}>
                  <span>{number(i + 1)}</span>{slide.props["aria-label"]}
                </button>
              ))}
            </div>
          </details>
          <button type="button" onClick={() => jump(current + 1)} aria-label="Next slide" disabled={current === count - 1}><FiArrowRight /></button>
        </nav>
        <button className="pitch-tool" type="button" onClick={copyLink} aria-label={copied ? "Link copied" : "Copy share link"} title="Copy share link">
          {copied ? <FiCheck /> : <FiLink />}<span>{copied ? "Link copied" : "Copy link"}</span>
        </button>
        <button className="pitch-tool" type="button" onClick={downloadDeck} disabled={!!progress} aria-label="Download PDF" title="Download PDF">
          <FiDownload /><span>Download PDF</span>
        </button>
        <Link className="pitch-cta" href="/touchpoint?topic=investment">Get in touch <FiArrowUpRight /></Link>
        <div className="pitch-progress" style={{ width: (current + 1) / count * 100 + "%" }} />
      </header>

      <div className="pitch-board" ref={board}>
        {slides.map((slide, i) => (
          <section key={slide.props["aria-label"]} id={`slide-${i + 1}`} aria-label={slide.props["aria-label"]}
            tabIndex={-1} className="pitch-slide">
            <div className="pitch-inner">
              <div className="pitch-folio">
                <span>{number(i + 1)}</span>{slide.props["aria-label"]}
                <span className="pitch-imprint">NRMLSS / Investor deck 2026</span>
              </div>
              {slide}
            </div>
          </section>
        ))}
      </div>

      {(message || progress > 0) && <p className="pitch-status" role="status">
        {progress ? `Preparing PDF… ${progress} / ${count}` : message}
        {!progress && <button type="button" aria-label="Dismiss" onClick={() => setMessage("")}><FiX /></button>}
      </p>}
    </main>
  );
}
