const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
;(async()=>{
const logo=await sharp('/Users/ekaygabriel/Downloads/IMG_4738.jpg').extract({left:206,top:508,width:780,height:176}).png().toBuffer()
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><image width="1080" height="1350" preserveAspectRatio="none" href="data:image/png;base64,${fs.readFileSync(__dirname+'/art.png').toString('base64')}"/><image x="825" y="87" width="183" height="42" style="mix-blend-mode:multiply" href="data:image/png;base64,${logo.toString('base64')}"/><g font-family="Helvetica Neue, Helvetica, sans-serif" fill="#080808"><g font-size="113" letter-spacing="-7"><text x="148" y="559">You are never</text><text x="148" y="666">quite the same.</text></g><g font-size="32" letter-spacing="-1"><text x="155" y="754">Every second, your body replaces</text><text x="155" y="793">approximately 3.8 million cells.</text><text x="155" y="832">An invisible process of continuous renewal.</text></g></g></svg>`
fs.writeFileSync(__dirname+'/becoming.svg',svg)
await sharp(Buffer.from(svg),{density:144}).resize(1080).png().toFile(__dirname+'/becoming.png')
await sharp(__dirname+'/becoming.png').resize(432).toFile('/tmp/becoming.png')
})()
