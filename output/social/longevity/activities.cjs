const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
;(async()=>{
const logo=await sharp('/Users/ekaygabriel/Downloads/IMG_4738.jpg').extract({left:206,top:508,width:780,height:176}).png().toBuffer()
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" fill="#211c19">
<rect width="1080" height="1350" fill="#faf6ef"/>
<image x="442" y="68" width="196" height="45" style="mix-blend-mode:multiply" href="data:image/png;base64,${logo.toString('base64')}"/>
<g font-size="108" letter-spacing="-6">
<text x="76" y="262">Small bursts.</text>
<text x="76" y="365" fill="#ad4025">Long-term impact.</text></g>`
;['Take the stairs.','Walk briskly uphill.','Carry heavy groceries.','Pick up the pace while walking.','Do vigorous household chores.'].forEach((t,i)=>{
svg+=`<g transform="translate(84 ${462+103*i})"><path d="M0 0H912" stroke="#c9bfb5" stroke-width="1.5"/><circle cx="28" cy="52" r="27" stroke="#b44426" stroke-width="1.6" fill="none"/><text x="28" y="61" font-size="26" text-anchor="middle" fill="#a73b20">0${i+1}</text><text x="94" y="68" font-size="46" letter-spacing="-1.75">${t}</text></g>`
})
svg+=`<path d="M84 977H996" stroke="#c9bfb5" stroke-width="1.5"/>
<g font-size="34" letter-spacing="-.85">
<text x="84" y="1066">Among non-exercisers, three daily bursts of vigorous</text>
<text x="84" y="1110">activity lasting 1–2 minutes each were associated with</text>
<text x="84" y="1154">approximately 40% lower mortality risk than none.</text>
</g><text x="84" y="1254" font-size="26" fill="#716459" letter-spacing="-.4">Stamatakis et al., Nature Medicine (2022)</text></svg>`
fs.writeFileSync('activities.svg',svg)
await sharp(Buffer.from(svg),{density:216}).resize(1080).png().toFile('activities.png')
let files=await Promise.all(['cover','activities'].map(n=>sharp(n+'.png').resize(392,490).png().toBuffer()))
await sharp({create:{width:792,height:490,channels:3,background:'#fff'}}).composite(files.map((input,i)=>({input,left:i*400,top:0}))).png().toFile('preview.png')
})()
