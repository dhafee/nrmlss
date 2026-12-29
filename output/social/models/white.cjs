const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
let original=fs.readFileSync('NRML-Arc.svg','utf8')
let logo=original.match(/<image[^>]+>/g)[1].replace('x="449"','x="221"').replace('y="64"','y="103"')
let s=original.slice(0,original.indexOf('<image'))+`<rect width="1080" height="1350" fill="white"/>
<rect x="84" y="76" width="912" height="96" rx="25" fill="#f0f0ed"/>
<rect x="539" y="83" width="452" height="86" rx="21" fill="#dededb"/>
<rect x="540" y="81" width="451" height="85" rx="20" fill="white" stroke="#e6e6e3"/>
${logo}<text x="765" y="135" font-size="34" letter-spacing="-1.2">NRML Models</text>
`+original.slice(original.indexOf('<g font-size="86"')).replace('540 1805','540 1915').replace('fill="white"','fill="#575753"').replace('1236','1188').replace('r="15"','r="15" fill="#ff8d75"')
fs.writeFileSync('NRML-White.svg',s)
sharp(Buffer.from(s),{density:216}).resize(1080).png().toFile('NRML-White.png').then(()=>sharp('NRML-White.png').resize(432).toFile('/tmp/white-ig.png'))
