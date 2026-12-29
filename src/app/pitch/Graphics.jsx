const series = (count, draw) => Array.from({ length: count }, (_, index) => draw(index, index / count));
const round = value => Number(value.toFixed(2));
const tau = Math.PI * 2;

// A rotating cross section follows a closed loop. Variations in its tilt
// and radius give the linework its folded, three-dimensional silhouette.
export function Sculpture({ variant }) {
  const cover = variant === "cover";
  const vision = variant === "vision";
  return (
    <svg aria-hidden="true" className="pitch-sculpture" viewBox="-325 -325 650 650" fill="none" stroke="currentColor">
      <g opacity=".25" strokeWidth=".9">
        <circle r="302" strokeDasharray="1 5" />
        <path d="M-292 -285h14m-7 -7v14M278 285h14m-7 -7v14M-292 285h14m-7 -7v14M278 -285h14m-7 -7v14" />
      </g>
      <g transform={cover ? "rotate(-32)" : "rotate(30)"}>
        {series(200, (i, fraction) => {
          const angle = fraction * tau;
          const phase = (cover ? 3 : vision ? 2 : 5) * angle;
          const radius = 165 + 26 * Math.cos(phase);
          const tilt = angle * 180 / Math.PI + 40 * Math.sin(phase) + (vision ? 65 : 28);
          return <ellipse key={i}
            transform={`translate(${round(radius * Math.cos(angle))} ${round(radius * Math.sin(angle))}) rotate(${round(tilt)})`}
            rx={round(112 + 17 * Math.sin(phase))} ry={round(57 + 18 * Math.cos(phase))}
            strokeWidth={cover ? 1.25 : 1} opacity={round(.65 + .3 * Math.cos(phase - .7))}
          />;
        })}
      </g>
      <g stroke="#fc7353">
        <circle r="8" fill="#fc7353" />
        <circle r="17" opacity=".45" />
        <path d="M-46 0h15M31 0h15M0 -46v15M0 31v15" />
      </g>
    </svg>
  );
}

export function Signal({ kind }) {
  return (
    <svg aria-hidden="true" className="pitch-signal" viewBox="-160 -77 320 154" fill="none" stroke="currentColor" strokeWidth=".85">
      {kind === "intelligence" && series(31, (i, t) =>
        <path key={i} d={`M-148 0C-90 0 -75 ${round(-160 + 165 * t)} 0 0 S90 0 148 0`} />)}
      {kind === "health" && series(73, (i, t) => {
        const x = (i - 36) * 4;
        const amplitude = round(4 + 61 * Math.exp(-x*x/4800) * (.56 + .44 * Math.cos(x / 8)));
        return <path key={i} d={`M${x} -${amplitude}v${2 * amplitude}`} strokeWidth="1.6" stroke={Math.abs(t - .5) < .04 ? "#fc7353" : undefined} />;
      })}
      {kind === "science" && series(24, i => <ellipse key={i} rx="65" ry="24" transform={`rotate(${i * 7.5})`} />)}
      {kind === "network" && [-60,-30,0,30,60].map(y => (
        <g key={y}>
          <path d={`M-135 0 C0 0 -40 ${y} 64 ${y} H132`} />
          <circle cx="136" cy={y} r="4" />
        </g>
      ))}
      {kind === "establish" && [-43, 43].map(x => <g key={x}>
        {series(9, i => <circle key={i} cx={x} r={11 + i * 7} />)}
        <circle cx={x} r="5" fill="#fc7353" stroke="none" />
      </g>)}
      {kind === "expand" && series(16, i => <g key={i} transform={`rotate(${i * 22.5})`}>
        <path d="M0 0Q24 -20 0 -62" />
        <circle cy="-62" r="3" />
      </g>)}
      {kind === "global" && <g transform="rotate(28)">
        {series(9, i => <ellipse key={i} rx={7 * (i + 1)} ry="63" />)}
        {series(11, i => {
          const y = (i - 5) * 11;
          const x = round(Math.sqrt(63 ** 2 - y ** 2));
          return <path key={i} d={`M-${x} ${y}h${2 * x}`} />;
        })}
      </g>}
      {!["establish", "health"].includes(kind) && <circle cx={kind === "network" ? -135 : 0} r="5" fill="#fc7353" stroke="none" />}
    </svg>
  );
}

export function Allocation({ funding }) {
  const colors = ["#171719", "#515155", "#79797f", "#a4a4ac", "#c5c5ce", "#fc7353"];
  return (
    <svg className="pitch-allocation" viewBox="0 0 500 22" aria-hidden="true">
      {funding.map(([name, share], i) => {
        const start = funding.slice(0, i).reduce((sum, row) => sum + row[1], 0);
        return <rect key={name} x={start * 5} width={share * 5 - 2} height="22" rx="3" fill={colors[i]} />;
      })}
    </svg>
  );
}
