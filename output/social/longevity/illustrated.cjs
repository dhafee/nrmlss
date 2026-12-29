const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
let svg=fs.readFileSync('activities.svg','utf8').replace(/<image[^>]+\/>/,'').replace(/<text x="84" y="1254".*?<\/text>/,'').replace('y="262"','y="172"').replace('y="365"','y="276"')
const icons=[
'M4 47H17V34H30V21H43V8H54 M6 23L21 8 M7 8H21V22',
'M3 47L52 18V47Z M5 28L36 9 M22 6L36 9L33 23',
'M8 18H48L51 51H5Z M19 23V13A9 9 0 0 1 37 13V23',
'M3 15H17 M1 24H12 M5 33H13 M17 33L24 15L30 17Q29 24 36 23L41 21L44 29L52 34Q55 36 54 43H16Z M17 37H53',
'M8 50L22 29L34 35L30 52Z M27 31L40 5 M17 51L21 43 M24 51L26 45 M45 23Q45 31 53 31Q45 31 45 39Q45 31 37 31Q45 31 45 23 M9 9V21 M3 15H15'
]
let i=0
svg=svg.replace(/<g transform="translate\(84 \d+\)">.*?<\/g>/g,m=>{
let j=i++
return m.replace(/translate\(84 \d+\)/,'translate(84 '+(359+133*j)+')').replace(/<circle.*?<\/text>/,'<path transform="translate(0 38)" d="'+icons[j]+'" stroke="#af4025" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>').replace('y="68"','y="82"').replace('x="94"','x="102"')
}).replace('M84 977','M84 1024').replace('y="1066"','y="1117"').replace('y="1110"','y="1163"').replace('y="1154"','y="1209"').replace('than none.', 'than no such activity.')
fs.writeFileSync('slide-02.svg',svg)
sharp(Buffer.from(svg),{density:216}).resize(1080).png().toFile('slide-02.png').then(()=>sharp('slide-02.png').resize(432).toFile('/tmp/nrml-02.png'))
