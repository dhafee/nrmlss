const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
;(async()=>{
const logo=await sharp('/Users/ekaygabriel/Downloads/IMG_4738.jpg').extract({left:206,top:508,width:780,height:176}).png().toBuffer()
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" font-family="Helvetica Neue,Helvetica,Arial,sans-serif" fill="#111113">
<rect width="1080" height="1350" fill="white"/>
<image x="68" y="64" width="183" height="42" href="data:image/png;base64,${logo.toString('base64')}"/>
<circle cx="796" cy="87" r="8" fill="#ff9e8c"/><text x="1010" y="97" text-anchor="end" font-size="29" letter-spacing="-1">In development</text>
<defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse" x="12" y="1"><circle cx="16" cy="16" r="2.15" fill="#dddde0"/></pattern></defs>
<rect x="68" y="164" width="944" height="539" fill="url(#grid)"/>
<g transform="translate(540 433) scale(3.65)" fill="none" stroke="#39393e" stroke-width=".72">
${Array.from({length:36},(_,i)=>`<ellipse rx="54" ry="28" transform="rotate(${i*10}) translate(14 0)" opacity=".65"/>`).join('')}
<path d="M28 0H119M-28 0H-119" stroke-dasharray="2 3"/><circle r="9.5" fill="#ffa391" stroke="white"/></g>
<text x="64" y="863" font-size="141" letter-spacing="-9">NRML Models</text>
<text x="71" y="941" font-size="47" letter-spacing="-2.1">Intelligence designed to understand change.</text>
<g font-size="38" letter-spacing="-1.1" fill="#55555c">
<text x="72" y="1041">We’re developing AI models to interpret health</text>
<text x="72" y="1092">signals, understand medical text and imagery,</text>
<text x="72" y="1143">process speech and uncover patterns across time.</text>
<text x="72" y="1246">Connecting insights to the data behind them.</text></g></svg>`
fs.writeFileSync('NRML-Models.svg',svg)
await sharp(Buffer.from(svg),{density:216}).resize(1080).png().toFile('NRML-Models.png')
await sharp('NRML-Models.png').resize(432).toFile('/tmp/nrml-models-preview.png')
})()
