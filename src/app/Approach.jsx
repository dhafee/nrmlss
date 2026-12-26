import Scramble from "@/components/Scramble/Scramble";
import { FiArrowDownRight } from "react-icons/fi";

// Each illustration uses the same 320 × 156 coordinate system.
function DoubleHelix() {
  return (
    <g transform="translate(160 78) rotate(-10)" strokeLinecap="round">
      {Array.from({ length: 35 }, (_, i) => {
        const x = (i - 17) * 8;
        const height = Math.round(42 * Math.cos(x * Math.PI / 104));
        return <path key={i} d={`M${x} ${-height}V${height}`} opacity=".55" />;
      })}
      {[-1, 1].map(side => (
        <g key={side} transform={`scale(1 ${side})`}>
          {[-4, 0, 4].map(offset => (
            <path key={offset} transform={`translate(${offset} 0)`}
              strokeWidth={offset === 0 ? 2 : 1}
              d="M-138 22 Q-121 42 -104 42 C-61 42 -43 -42 0 -42 S61 42 104 42 Q121 42 138 22" />
          ))}
          {[-104, 0, 104].map(x => (
            <ellipse key={x} cx={x} cy={x === 0 ? -42 : 42} rx="3" ry="3" fill="white" />
          ))}
        </g>
      ))}
      <circle cx="52" r="8" />
    </g>
  );
}

function SmartBand() {
  return (
    <>
      <path d="M25 78H295" strokeDasharray="2 3" opacity=".45" />
      <g transform="translate(160 78) rotate(15)">
        {Array.from({ length: 17 }, (_, i) => (
          <ellipse key={i} cx={i * 2.5 - 20} rx="37" ry="65" fill="white" />
        ))}
        <ellipse cx="20" rx="33" ry="61" />
        <path d="M54 1h-9l-5 8-7-22-7 28-6-14H-12" />
        <rect x="-60" y="-34" width="49" height="68" rx="10" fill="white" />
        <rect x="-56" y="-30" width="41" height="60" rx="7" fill="currentColor" />
        <circle cx="-35.5" cy="10" r="7" />
      </g>
    </>
  );
}

function Network() {
  return (
    <g transform="translate(160 78)">
      {Array.from({ length: 36 }, (_, i) => (
        <ellipse key={i} rx="54" ry="28" transform={`rotate(${i*10}) translate(14 0)`} opacity=".65" />
      ))}
      <path d="M28 0H140M-28 0H-140" strokeDasharray="2 3" />
      <circle r="10" />
    </g>
  );
}

const areas = [
  {
    id: "research",
    title: "Human health research",
    detail: "Our proposed studies ask how work schedules, climate and age shape sleep and recovery.",
    Art: DoubleHelix,
  },
  {
    id: "band",
    title: "NRMLSS Smart Band",
    detail: "We’re designing a lightweight band to track sleep, heart rate and activity throughout the day and night.",
    Art: SmartBand,
  },
  {
    id: "nrml",
    title: "NRML models",
    detail: "We’re developing AI models to summarize changes and point back to the readings behind them.",
    Art: Network,
  },
];

export default function Approach() {
  return (
    <section id="approach" className="platform-section approach" aria-labelledby="approach-title">
      <header>
        <div>
          <p className="section-label">Our approach</p>
          <h2 id="approach-title"><Scramble>Health between visits</Scramble></h2>
        </div>
        <p>
          A blood test captures one moment. We’re building tools to show
          how sleep, activity and energy change between one test and the next.
        </p>
      </header>
      <nav aria-label="Explore our work">
        {areas.map(({ id, title, detail, Art }) => (
          <a key={id} href={`#${id}`} data-transition-ignore="true" aria-labelledby={`area-${id}`}>
            <svg className="approach-art" viewBox="0 0 320 156" fill="none" stroke="currentColor"
              strokeWidth=".9" aria-hidden="true">
              <Art />
            </svg>
            <h3 id={`area-${id}`}>{title}<FiArrowDownRight aria-hidden="true" /></h3>
            <p>{detail}</p>
          </a>
        ))}
      </nav>
    </section>
  );
}
