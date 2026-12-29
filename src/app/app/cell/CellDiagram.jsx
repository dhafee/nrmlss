const positions = [[206, 164], [349, 251], [320, 107]];

function Mitochondrion({ x, y, angle }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} fill="none" stroke="#e5f2df">
    <path d="M-47 0C-47-30 1-28 31-18S48 25 12 18S-47 34-47 0Z" fill="#46534b" />
    <path d="M-40 3 Q-38-16-26-13 T-20 6 Q-14 18-10-8 T0-2 T11-2 T20 3 T31-4 Q39 0 31 8" strokeWidth="2" />
  </g>;
}

export default function CellDiagram({ topics, active, choose }) {
  return <div className="cell-art">
    <svg viewBox="0 0 520 380" role="img" aria-label="Illustration of a human cell with a nucleus, mitochondria and lysosomes">
      <defs>
        <radialGradient id="cytoplasm" cx=".4" cy=".36" r=".64">
          <stop stopColor="#65786e"/><stop offset=".75" stopColor="#25302c"/><stop offset=".96" stopColor="#4c5e56"/><stop offset="1" stopColor="#b0c9bd"/>
        </radialGradient>
        <radialGradient id="nuclear" cx=".3" cy=".25" r=".78">
          <stop stopColor="#b2c2b2"/><stop offset=".55" stopColor="#64796a"/><stop offset=".93" stopColor="#283a33"/><stop offset="1" stopColor="#a6baa8"/>
        </radialGradient>
        <path id="boundary" d="M61 166 C73 65 183 15 254 29 C340 47 450 49 463 165 C482 294 344 368 213 346 C110 329 40 271 61 166Z"/>
        <clipPath id="cell-mask"><use href="#boundary"/></clipPath>
      </defs>
      <use href="#boundary" fill="url(#cytoplasm)" stroke="#dae8da" strokeWidth="1.8"/>
      <use href="#boundary" transform="translate(260 190) scale(1.034) translate(-260 -190)" fill="none" stroke="#b7cec0" strokeDasharray="1 3" strokeWidth="3"/>
      <g clipPath="url(#cell-mask)">
        {Array.from({ length: 1200 }, (_, i) => <circle key={i} cx={50 + (i * 97 % 431)} cy={15 + (i * i * 37 % 347)} r={i % 5 === 0 ? 1.6 : .7} fill="#fff" opacity={.08 + (i % 7) * .045} />)}
        {Array.from({length: 7}, (_, i) => <path key={i} d={`M${109-i*5} 169 C95 290 294 ${302+i*12} ${297+i*6} 159`} stroke="#b2cabf" opacity=".65" strokeWidth="2" fill="none" transform={`translate(0 ${i*6})`}/>)}
        <circle cx="206" cy="164" r="79" fill="url(#nuclear)" stroke="#c6d8c6" strokeWidth="2"/>
        <circle cx="206" cy="164" r="73" stroke="#dbe5d8" strokeDasharray="1 5" strokeWidth="3" fill="none"/>
        {Array.from({length: 24}, (_,i) => <ellipse key={i} cx="206" cy="164" rx="64" ry={20+i} transform={`rotate(${i*17} 206 164)`} fill="none" stroke="#e7f4e6" opacity=".17"/>)}
        <circle cx="188" cy="151" r="26" fill="url(#nuclear)" />
        <Mitochondrion x={349} y={251} angle={-31}/>
        <Mitochondrion x={379} y={148} angle={54}/>
        <Mitochondrion x={178} y={294} angle={22}/>
        {[[320,107,21],[300,78,10],[310,311,10],[420,201,13],[96,197,10],[340,186,16]].map(([x,y,r]) =>
          <circle key={x} cx={x} cy={y} r={r} fill="url(#nuclear)" stroke="#dfecd9"/>)}
      </g>
      <circle cx={positions[active][0]} cy={positions[active][1]} r={[88,56,30][active]} fill="none" stroke="white" strokeDasharray="3 4"/>
    </svg>
    {positions.map(([x,y], i) => <button key={i} style={{left:x/520*100+"%",top:y/380*100+"%"}}
      onClick={() => choose(i)} aria-label={topics[i].name} aria-pressed={active===i}>0{i+1}</button>)}
  </div>;
}
