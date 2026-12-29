const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
const bg=fs.readFileSync('NRML-Arc.svg','utf8').match(/<image[^>]+>/)[0]
const s=fs.readFileSync('NRML-White.svg','utf8').replace('<rect x="84"',`<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset=".79" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${bg}<rect width="1080" height="1350" fill="url(#fade)"/><rect x="84"`).replace('540 1915','540 1815').replace('y="1188" fill="#575753"','y="1238" fill="white"')
fs.writeFileSync('NRML-Dunes.svg',s)
sharp(Buffer.from(s),{density:216}).resize(1080).png().toFile('NRML-Dunes.png').then(()=>sharp('NRML-Dunes.png').resize(432).toFile('/tmp/dunes-ig.png'))
