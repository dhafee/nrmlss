"use client";

import { useEffect, useRef } from "react";
import { useTransitionState } from "next-transition-router";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import "./Scramble.css";

gsap.registerPlugin(ScrambleTextPlugin);

// Keep the real words in the document for line wrapping and assistive tech.
// GSAP writes only to a detached text node. A short band of symbols leads
// the reveal, so even a long title never becomes a wall of random letters.
export default function Scramble({ children, hover = false }) {
  const root = useRef(null);
  const { stage } = useTransitionState();

  useEffect(() => {
    if (stage !== "none") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const element = root.current;
    const trigger = element.parentElement;
    const text = children.replace(/\s+/g, " ").trim();
    const frame = document.createTextNode(text);
    const slots = [...element.querySelectorAll("[aria-hidden]")];
    const words = Array.from(text.matchAll(/\S+/g), (match, i) => ({
      layer: slots[i],
      start: match.index,
      end: match.index + match[0].length,
    }));
    let observer;
    let tween;

    function reset() {
      tween?.kill();
      tween = null;
      for (const layer of slots) layer.removeAttribute("data-frame");
    }

    function play() {
      if (motion.matches || tween) return;
      frame.textContent = text;
      tween = gsap.to(frame, {
        duration: hover ? 0.32 : Math.min(0.88, 0.36 + text.length * 0.012),
        ease: "none",
        scrambleText: { text, chars: "01/·:+×=acert", speed: 0.8 },
        onUpdate() {
          const cursor = Math.round(text.length * this.progress());
          const visible = frame.textContent.slice(0, cursor + 4);
          for (const { layer, start, end } of words) {
            if (cursor >= end) {
              layer.removeAttribute("data-frame");
              continue;
            }
            const word = visible.slice(start, end);
            if (layer.dataset.frame !== word) layer.dataset.frame = word;
          }
        },
        onComplete: reset,
      });
    }

    if (hover) {
      trigger.addEventListener("mouseenter", play);
      trigger.addEventListener("focus", play);
    } else {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      }, { threshold: 0.2 });
      observer.observe(trigger);
    }

    motion.addEventListener("change", reset);
    return () => {
      observer?.disconnect();
      trigger.removeEventListener("mouseenter", play);
      trigger.removeEventListener("focus", play);
      motion.removeEventListener("change", reset);
      reset();
    };
  }, [children, hover, stage]);

  return (
    <span className="decode" ref={root}>
      {children.split(/(\s)/).map((word, i) => {
        if (word === "\n") return <br key={i} />;
        if (!word.trim()) return word;
        return (
          <span className="decode-word" key={i}>
            <span>{word}</span>
            <span aria-hidden="true" />
          </span>
        );
      })}
    </span>
  );
}
