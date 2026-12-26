"use client";

import Scramble from "@/components/Scramble/Scramble";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiActivity, FiHeart, FiMoon, FiArrowLeft, FiArrowRight, FiPlus } from "react-icons/fi";

const stories = [
  { title: "Understand your sleep", image: "n1", detail: "Compare your sleep duration with how rested you felt in the morning. See which nights stand out over a week." },
  { title: "Find your recovery rhythm", image: "n2", detail: "Look at your resting heart rate the morning after a match. Compare it with a day off and note how you feel." },
  { title: "Make room for rest", image: "n3", detail: "Take a quiet moment to check in with yourself. A note about your energy can give context to a busy day." },
  { title: "Make every step count", image: "n4", detail: "See how short walks, errands and training sessions add up to your active time for the day." },
  { title: "Follow your effort", image: "n5", detail: "Ride the same route on two different days. Look back at your heart rate and compare how hard each ride felt." },
];

export function HealthStories() {
  const track = useRef(null);
  const [open, setOpen] = useState(null);
  const [edges, setEdges] = useState({ first: true, last: false });

  useEffect(() => {
    const rail = track.current;
    function checkEdges() {
      const first = rail.scrollLeft <= 1;
      const last = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
      setEdges(prev => prev.first === first && prev.last === last ? prev : { first, last });
    }
    const observer = new ResizeObserver(checkEdges);
    observer.observe(rail);
    rail.addEventListener("scroll", checkEdges);
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", checkEdges);
    };
  }, []);

  function move(direction) {
    const rail = track.current;
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollBy({ left: direction * step });
  }

  function toggleStory(button, image) {
    const rail = track.current;
    const card = button.getBoundingClientRect();
    const bounds = rail.getBoundingClientRect();
    if (card.left < bounds.left || card.right > bounds.right) {
      rail.scrollTo({ left: button.offsetLeft - rail.firstElementChild.offsetLeft });
    }
    setOpen(open === image ? null : image);
  }

  return (
    <section className="health-stories" aria-label="Ways to use Ceramic">
      <div className="story-rail" ref={track}>
        {stories.map(({ title, image, detail }) => (
          <button key={image} type="button" className="story-card" aria-expanded={open === image}
            aria-label={title} aria-describedby={open === image ? image : undefined}
            onClick={event => toggleStory(event.currentTarget, image)}>
            <Image src={`/band/${image}.webp`} alt="" fill unoptimized loading="eager" />
            <span className="story-title">{title}</span>
            <span id={image} className="story-detail" hidden={open !== image}>{detail}</span>
            <span className="story-icon"><FiPlus aria-hidden="true" /></span>
          </button>
        ))}
      </div>
      <div className="ceramic-controls">
        <button type="button" disabled={edges.first} onClick={() => move(-1)} aria-label="Previous story"><FiArrowLeft /></button>
        <button type="button" disabled={edges.last} onClick={() => move(1)} aria-label="Next story"><FiArrowRight /></button>
      </div>
    </section>
  );
}

const signals = [
  {
    name: "Activity", icon: FiActivity, photo: "activity", alt: "A runner wearing Ceramic on a morning run by the water",
    title: "Make time for movement.",
    copy: "Compare active minutes across the week. See how a walk at lunch adds up alongside your morning runs.",
    metric: "Active time", values: [25, 42, 30, 18, 38, 64, 32], unit: "min", color: "#aa4c2f",
  },
  {
    name: "Heart rate", icon: FiHeart, photo: "rest", alt: "An athlete taking a break with the band resting on her knee",
    title: "Find your resting rhythm.",
    copy: "Compare your resting heart rate on training days and days off. Look back at the week to see how much it varies from morning to morning.",
    metric: "Resting heart rate", values: [64, 61, 63, 68, 65, 62, 60], unit: "bpm", color: "#b43958",
  },
  {
    name: "Sleep", icon: FiMoon, photo: "sleep", alt: "A woman wearing Ceramic as she sleeps",
    title: "Look beyond last night.",
    copy: "Trying an earlier bedtime? Compare how long you slept on work nights with the hours you got over the weekend.",
    metric: "Time asleep", values: [395, 465, 430, 372, 450, 518, 490], color: "#5557a5",
  },
];

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function reading(signal, value) {
  if (signal.unit || value < 60) return `${value} ${signal.unit || "min"}`;
  return `${Math.floor(value / 60)}h ${value % 60}m`;
}

export function DailySignals() {
  const [signal, setSignal] = useState(signals[0]);
  const [day, setDay] = useState(5);
  const high = Math.max(...signal.values);
  const average = Math.round(signal.values.reduce((sum, n) => sum + n, 0) / signal.values.length);
  const difference = signal.values[day] - average;
  return (
    <section className="ceramic-block" id="daily-use" aria-labelledby="features-title">
      <p className="ceramic-kicker">Everyday use</p>
      <div className="ceramic-intro">
        <h2 id="features-title"><Scramble>Your week in numbers</Scramble></h2>
        <div className="ceramic-switch" role="group" aria-label="Tracking features">
          {signals.map(item => (
            <button key={item.name} type="button" aria-pressed={signal === item}
              onClick={() => setSignal(item)}>
              <item.icon aria-hidden="true" />{item.name}
            </button>
          ))}
        </div>
      </div>
      <div className="ceramic-story" style={{ "--signal": signal.color }}>
        <div className="ceramic-scene">
          {signals.map(item => (
            <Image key={item.name} src={`/band/${item.photo}.webp`} alt={item.alt} fill unoptimized
              aria-hidden={signal !== item} />
          ))}
        </div>
        <div className="ceramic-example">
          <h3>{signal.title}</h3>
          <p>{signal.copy}</p>
          <div className="ceramic-chart">
            <div className="ceramic-caption">
              <span>{signal.metric}</span><span>Sample data</span>
            </div>
            <div className="ceramic-reading" aria-live="polite" aria-atomic="true">
              <strong>{reading(signal, signal.values[day])}</strong> {weekdays[day]}
              <span>{difference === 0 ? "At the weekly average" :
                `${reading(signal, Math.abs(difference))} ${difference > 0 ? "above" : "below"} the weekly average`}</span>
            </div>
            <div className="ceramic-days" role="group" aria-label="Select a day to inspect a sample reading">
              {signal.values.map((value, i) => (
                <button type="button" key={weekdays[i]} aria-pressed={i === day}
                  aria-label={`${weekdays[i]}, ${reading(signal, value)}`} onClick={() => setDay(i)}>
                  <span style={{ height: `${value / high * 74}%` }} />
                  {weekdays[i].slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const views = [
  {
    name: "Inside Ceramic", src: "/band/design.webp", alt: "Exploded concept view of the frame, electronics and woven strap",
    detail: "The frame holds the electronics close to your wrist. This concept illustration shows how the parts fit together. Final components may vary.",
  },
  {
    name: "On the wrist", src: "/home/band-ceramic-wrist.webp", alt: "The full band on a wrist, showing its scale against the hand",
    detail: "The woven strap follows the curve of your wrist. The narrow display sits across the strap, leaving most of the fabric exposed.",
  },
  {
    name: "The display", src: "/band/rest.webp", alt: "Close view of the digital time display, textured weave and side button",
    detail: "A small digital display shows the time at a glance. A single side button sits along the edge of the smooth ceramic finish.",
  },
];

export function DesignGallery() {
  const [index, setIndex] = useState(0);
  const view = views[index];
  function change(step) {
    setIndex(current => (current + step + views.length) % views.length);
  }
  return (
    <section id="design" className="ceramic-design" aria-labelledby="design-title">
      <div className="ceramic-block">
        <p className="ceramic-kicker">Design</p>
        <h2 id="design-title"><Scramble>A closer look</Scramble></h2>
        <div className="ceramic-gallery">
          <div className="ceramic-frame" data-view={index}>
            <Image key={view.src} src={view.src} alt={view.alt} fill unoptimized />
          </div>
          <div className="ceramic-notes">
            <div className="ceramic-controls">
              <span>0{index + 1} / 0{views.length}</span>
              <button type="button" aria-label="Previous product view" onClick={() => change(-1)}><FiArrowLeft /></button>
              <button type="button" aria-label="Next product view" onClick={() => change(1)}><FiArrowRight /></button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <h3>{view.name}</h3>
              <p>{view.detail}</p>
            </div>
          </div>
        </div>
        <dl className="ceramic-specs" aria-label="Band dimensions">
          <div><dt>Case length</dt><dd>47 mm</dd></div>
          <div><dt>Case width</dt><dd>24.5 mm</dd></div>
          <div><dt>Thickness</dt><dd>9.5 mm</dd></div>
          <div><dt>Strap</dt><dd>Woven fabric</dd></div>
        </dl>
      </div>
    </section>
  );
}
