const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
let svg=fs.readFileSync('NRML-Models.svg','utf8').split('<circle')[0]
svg+='<defs><linearGradient id="ink"><stop stop-color="#171321"/><stop offset=".33" stop-color="#2c2238"/><stop offset=".62" stop-color="#ff5b39"/><stop offset=".78" stop-color="#ec6046"/><stop offset="1" stop-color="#302240"/></linearGradient></defs><g transform="translate(0 26) scale(1 .88)" fill="none" stroke="url(#ink)" stroke-width="1.65">'
for(let i=0;i<91;i++){
const t=i/90, s=Math.sin(Math.PI*t)
svg+='<path d="M-30 '+(340+267*t)+' C190 '+(340+280*t-180*s)+' 263 '+(950-920*t)+' 504 '+(536-160*t)+' S785 '+(36+910*t-215*s)+' 1110 '+(440-158*t)+'"/>'
}
svg+='</g>'+fs.readFileSync('NRML-Models.svg','utf8').split('</g>\n<text x="64"').slice(-1).map(x=>'<text x="64"'+x)[0].replace('141','158').replace('y="863"','y="844"').replace('y="941"','y="925"').replace('font-size="47"','font-size="50"').replace('font-size="38"','font-size="40"').replace('y="1246"','y="1234"')
fs.writeFileSync('Signal.svg',svg)
sharp(Buffer.from(svg),{density:216}).resize(1080).png().toFile('Signal.png').then(()=>sharp('Signal.png').resize(432).toFile('/tmp/signal-v2.png'))
