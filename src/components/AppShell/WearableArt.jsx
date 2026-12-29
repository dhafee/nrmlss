"use client";

const ink = "#121212";
const mute = "#c9c6bf";
const wash = "#f3f3f3";

function Frame({ children, label }) {
  return (
    <svg className="wearable-art" viewBox="0 0 320 180" role="img" aria-label={label}>
      <rect width="320" height="180" rx="22" fill={wash} />
      {children}
    </svg>
  );
}

export function DomainArt({ id }) {
  switch (id) {
    case "hormones":
      return (
        <Frame label="Hormone rhythm illustration">
          <path d="M28 118 C70 118 78 52 118 52 S166 128 206 128 246 70 292 70" fill="none" stroke={ink} strokeWidth="2.4" />
          <path d="M28 132 C74 132 86 86 124 86 S172 146 214 146 252 98 292 98" fill="none" stroke={mute} strokeWidth="2" />
          {[118, 206, 292].map((x, i) => <circle key={x} cx={x} cy={[52, 128, 70][i]} r="5" fill="#fff" stroke={ink} strokeWidth="2" />)}
        </Frame>
      );
    case "heart":
      return (
        <Frame label="Heart rhythm illustration">
          <path d="M24 96 H78 L92 96 104 58 122 132 138 96 H188 L202 96 214 70 230 118 246 96 H296" fill="none" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="160" cy="96" r="54" fill="none" stroke={mute} strokeWidth="1.5" strokeDasharray="3 6" />
        </Frame>
      );
    case "sleep":
      return (
        <Frame label="Sleep cycle illustration">
          <path d="M196 46 A46 46 0 1 0 196 134 A36 36 0 1 1 196 46" fill="#fff" stroke={ink} strokeWidth="2.2" />
          <path d="M42 128 H118" stroke={mute} strokeWidth="8" strokeLinecap="round" />
          <path d="M42 108 H96" stroke={ink} strokeWidth="8" strokeLinecap="round" opacity=".35" />
          <path d="M42 88 H78" stroke={ink} strokeWidth="8" strokeLinecap="round" />
        </Frame>
      );
    case "inflammation":
      return (
        <Frame label="Inflammation signal illustration">
          {[0, 1, 2, 3, 4].map(i => (
            <rect key={i} x={48 + i * 46} y={118 - [28, 52, 36, 70, 44][i]} width="22" height={[28, 52, 36, 70, 44][i]} rx="8" fill={i === 3 ? ink : "#fff"} stroke={ink} strokeWidth="1.6" />
          ))}
        </Frame>
      );
    case "fitness":
      return (
        <Frame label="Training load illustration">
          <circle cx="160" cy="92" r="58" fill="none" stroke={mute} strokeWidth="10" />
          <circle cx="160" cy="92" r="58" fill="none" stroke={ink} strokeWidth="10" strokeDasharray="250 364" strokeLinecap="round" transform="rotate(-90 160 92)" />
          <path d="M160 58 V92 L184 108" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        </Frame>
      );
    case "metabolic":
      return (
        <Frame label="Metabolic pattern illustration">
          <path d="M30 120 C70 120 78 70 112 78 S150 140 188 118 230 48 290 62" fill="none" stroke={ink} strokeWidth="2.4" />
          <path d="M30 120 H290" stroke={mute} strokeDasharray="4 6" />
          <circle cx="188" cy="118" r="5" fill="#fff" stroke={ink} strokeWidth="2" />
          <circle cx="290" cy="62" r="5" fill={ink} />
        </Frame>
      );
    case "nutrients":
      return (
        <Frame label="Nutrient balance illustration">
          {["Iron", "D", "Omega", "H2O"].map((label, i) => (
            <g key={label} transform={`translate(${46 + i * 64} 0)`}>
              <circle cx="24" cy="78" r="26" fill="#fff" stroke={ink} strokeWidth="1.8" />
              <circle cx="24" cy="78" r={[16, 20, 12, 18][i]} fill={ink} opacity={0.12 + i * 0.08} />
              <text x="24" y="132" textAnchor="middle" fontSize="11" fill={ink}>{label}</text>
            </g>
          ))}
        </Frame>
      );
    default:
      return (
        <Frame label="Cognitive focus illustration">
          <circle cx="160" cy="90" r="18" fill={ink} />
          {[34, 52, 70].map(r => <circle key={r} cx="160" cy="90" r={r} fill="none" stroke={ink} strokeWidth="1.6" opacity={90 / r} />)}
          <path d="M48 90 H92 M228 90 H272" stroke={mute} strokeWidth="2" />
        </Frame>
      );
  }
}

export function CatalogBars({ groups }) {
  const max = 40;
  const width = 320;
  const height = 180;
  const left = 18;
  const right = 18;
  const top = 16;
  const bottom = 36;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const slot = plotW / groups.length;
  const barW = Math.min(28, slot * 0.42);

  return (
    <svg className="wearable-bars" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Catalog biomarker counts by panel">
      {groups.map((group, index) => {
        const barH = Math.max(8, (group.value / max) * plotH);
        const x = left + slot * index + (slot - barW) / 2;
        const y = top + plotH - barH;
        return (
          <g key={group.short}>
            <title>{`${group.value} biomarkers`}</title>
            <rect x={x} y={y} width={barW} height={barH} rx="8" fill={ink} />
            <text x={x + barW / 2} y={height - 12} textAnchor="middle" fontSize="11" fill="#626264">{group.short}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function CatalogRing({ value, total = 122 }) {
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const portion = Math.max(0.08, value / total);
  return (
    <svg className="wearable-ring" viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r={radius} fill="none" stroke={wash} strokeWidth="8" />
      <circle
        cx="36"
        cy="36"
        r={radius}
        fill="none"
        stroke={ink}
        strokeWidth="8"
        strokeDasharray={`${circ * portion} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
      <text x="36" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill={ink}>{value}</text>
    </svg>
  );
}
