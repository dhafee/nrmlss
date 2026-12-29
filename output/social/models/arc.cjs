const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
let logo=fs.readFileSync('Signal.svg','utf8').match(/<image[^>]+>/)[0].replace('x="68"','x="449"').replace('href=', 'style="mix-blend-mode:multiply" href=')
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" text-anchor="middle" font-family="Helvetica Neue, Helvetica, sans-serif" fill="#141411"><image width="1080" height="1350" preserveAspectRatio="none" href="data:image/png;base64,${fs.readFileSync('silk.png').toString('base64')}"/>${logo}
<text x="540" y="211" font-size="30" letter-spacing="-.9">NRML Models</text>
<g font-size="86" letter-spacing="-5" font-weight="bold">
<text x="540" y="323">Intelligence designed</text>
<text x="540" y="412" fill="#86867c">to understand change.</text></g>
<g font-size="37" letter-spacing="-1.1" fill="#393932">
<text x="540" y="514">We’re developing AI models to interpret health</text>
<text x="540" y="562">signals, understand medical text and imagery,</text>
<text x="540" y="610">process speech and uncover patterns across time.</text></g>
<g transform="translate(540 1805)">`
for(let i=-17;i<=17;i++)s+=`<g transform="rotate(${i*1.55})"><path d="M0 -1025v50" stroke="#10100e" stroke-width="5" opacity="${Math.min(i<=-5?1:.21,(18-Math.abs(i))*.135)}"/>${i===-5?'<circle cy="-1053" r="15"/>':''}</g>`
s+='</g><text x="540" y="1236" fill="white" font-size="35" letter-spacing="-1">Connecting insights to the data behind them.</text></svg>'
fs.writeFileSync('NRML-Arc.svg',s)
sharp(Buffer.from(s),{density:144}).resize(1080).png().toFile('NRML-Arc.png').then(()=>sharp('NRML-Arc.png').resize(432).toFile('/tmp/arc-ig.png'))
