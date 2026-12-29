const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
;(async()=>{
const logo=await sharp('/Users/ekaygabriel/Downloads/IMG_4738.jpg').extract({left:206,top:508,width:780,height:176}).png().toBuffer()
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><image width="1080" height="1350" preserveAspectRatio="none" href="data:image/png;base64,${fs.readFileSync(__dirname+'/art.png').toString('base64')}"/><image x="825" y="87" width="183" height="42" style="mix-blend-mode:multiply" href="data:image/png;base64,${logo.toString('base64')}"/><g font-family="Helvetica Neue, Helvetica, sans-serif" fill="#080808"><g font-size="152" letter-spacing="-10"><text x="198" y="596">Know your</text><text x="198" y="729">normal.</text></g><g font-size="30" letter-spacing="-1"><text x="207" y="812">How do you sleep, move and recover?</text><text x="207" y="849">Track all three for a week. What stands out?</text></g></g></svg>`
fs.writeFileSync(__dirname+'/within.svg',svg)
await sharp(Buffer.from(svg),{density:144}).resize(1080).png().toFile(__dirname+'/within.png')
await sharp(__dirname+'/within.png').resize(432).toFile('/tmp/within.png')
})()
