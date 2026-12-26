const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i));

function Artwork({ type }) {
  switch (type) {
    case "merge":
      return <>
        {repeat(7, i => <g key={i} transform={`translate(0 ${(i-3)*18})`}>
          <circle cx="-117" r="3" fill={i === 3 ? "currentColor" : "white"} />
          <path d={`M-114 0 H-86 C-20 0 -35 ${(3-i)*18} 30 ${(3-i)*18}`} opacity={i === 3 ? 1 : .52} />
        </g>)}
        <path d="M30 0H90" />
        {[11,19,29].map(r => <circle key={r} cx="98" r={r} opacity={11/r} />)}
        <circle cx="98" r="5" fill="currentColor" />
      </>;
    case "trend":
      return <>
        {repeat(13, i => <path key={i} d={`M${i*20-120} -51v102`} stroke="#e0e0e0" />)}
        <path d="M-130 0H130" strokeDasharray="3 5" opacity=".35" />
        <path d="M-120 12 Q-92 -8 -71 16 T-21 20 T30 -5 T78 1 T120 -17" strokeWidth="1.6" stroke="#b7b7b7" />
        <path d="M-120 38 C-90 38 -92 4 -60 4 S-24 29 0 2 S24 -29 40 -23 S68 12 100 -37 L120 -49" strokeWidth="2" />
        {[[0,2],[40,-23],[100,-37]].map(([cx,cy]) => <circle key={cx} cx={cx} cy={cy} r="4" fill="white" strokeWidth="2" />)}
        <circle cx="100" cy="-37" r="13" opacity=".25" />
      </>;
    case "dial":
      return <>
        {repeat(72, i => <path key={i} transform={`rotate(${i*5})`} d={i%6 ? "M0 -53v9" : "M0 -58v14"} strokeWidth="2.6" opacity={i<49 ? 1 : .17} />)}
        <circle r="35" strokeDasharray="2 3" />
        <path d="M0 0L-31 15" strokeWidth="2" />
        <circle r="5" fill="white" strokeWidth="2" />
        <path d="M-127 0h58 M69 0h58" opacity=".4" />
        {[-110,110].map(x => <circle cx={x} key={x} r="3" fill="#fff" />)}
      </>;
    case "notes":
      return <>
        {[-1,1].map(i => <rect key={i} x={i*45-80} y="-36" width="160" height="72" rx="9" stroke="#d2d2d2" fill="#f5f5f5" />)}
        <rect x="-89" y="-51" width="178" height="102" rx="11" fill="white" stroke="#aaa" />
        <circle cx="-66" cy="-30" r="4" fill="currentColor" />
        <path d="M-53 -30h50" strokeWidth="5" />
        {[130,95,116,68].map((w,i) => <path key={i} d={`M-68 ${i*13-9}h${w}`} strokeWidth="5" stroke="#d6d6d6" />)}
        <path d="M-38 4h41" strokeWidth="5" />
      </>;
    case "scan":
      return <>
        {repeat(4, i => <path key={i} transform={`rotate(${90*i})`} d="M-55 -35V-55H-35" strokeWidth="2" />)}
        {repeat(10, i => <ellipse key={i} rx={39-i*3} ry={42-i*3} transform={`rotate(${i*18})`} opacity=".55" />)}
        <path d="M-110 0H110" strokeWidth="2" />
        <circle cx="110" r="4" fill="currentColor" />
      </>;
    case "chip":
      return <>
        {repeat(4, i => <g key={i} transform={`rotate(${90*i})`}>
          {repeat(7, j => <path key={j} d={`M${(j-3)*10} -42v-13`} strokeWidth="2" />)}
        </g>)}
        <rect x="-42" y="-42" width="84" height="84" rx="8" />
        <rect x="-33" y="-33" width="66" height="66" rx="4" fill="#eee" />
        {repeat(9, i => <rect key={i} x={(i%3)*14-5} y={Math.floor(i/3)*14-19} width="10" height="10" rx="2" transform="translate(-14 0)" fill={i===4 ? "white" : "currentColor"} />)}
      </>;
    case "layers":
      return repeat(4, i => <g key={i} transform={`translate(0 ${27-18*i})`}>
        <path d="M0 -32L82 0L0 32L-82 0Z" fill={i===3 ? "#fff" : "#eee"} stroke={i===3 ? "#333" : "#aaa"} />
        {i===3 && <path d="M0 -14L37 0L0 14L-37 0Z" fill="currentColor" />}
      </g>);
    case "orbit":
    case "globe":
      return <g transform="rotate(-20)">
        <circle r="54" />
        {repeat(7, i => <ellipse key={i} rx={8+i*7} ry="54" opacity=".45" transform={type==="orbit" ? `rotate(${i*25})` : undefined} />)}
        <ellipse rx="108" ry="16" />
        <circle cx="86" cy="-9.7" r="5" fill="currentColor" />
      </g>;
    case "timeline":
      return <>
        <path d="M-130 0H130" />
        {repeat(51,i => <path key={i} d={`M${i*5-125} 10v${i%5 ? 4 : 10}`} opacity=".55" />)}
        {[-90,-15,50].map((x,i) => <g key={x}>
          <rect x={x} y="-31" width={i===1 ? 48 : 32} height="11" rx="5" fill={i===1 ? "currentColor" : "#ccc"} stroke="none" />
          <circle cx={x} r="4" fill="white" strokeWidth="2" />
        </g>)}
      </>;
    case "wave":
    case "spectrum":
      return repeat(55,i => {
        const h = Math.round(3+Math.sin(i/17)**2*(10+Math.sin(i*.34)**2*39));
        return <path key={i} d={`M${i*5-135} ${type==="wave" ? -h : 30-1.6*h}V${type==="wave" ? h : 30}`} strokeWidth="3" opacity={i<34 ? .9 : .3} />;
      });
  }
}

export default function Diagram({ type }) {
  return <svg viewBox="-150 -70 300 140" aria-hidden="true" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <Artwork type={type} />
  </svg>;
}
