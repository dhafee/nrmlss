const sharp=require('../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp'),fs=require('fs')
const d=fs.readFileSync('src/components/BrandIcon/BrandIcon.jsx','utf8').match(/d="(M[^"]+)"/)[1]
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" fill="#101116" font-family="Helvetica Neue, Helvetica, Arial, sans-serif">
<rect width="1080" height="1350" fill="#f9f9f7"/>
<path transform="translate(65 58) scale(.064)" d="${d}"/>
<text x="120" y="93" font-size="38" letter-spacing="-2" font-weight="bold">NRMLSS</text>
<text x="1015" y="88" text-anchor="end" font-size="23" letter-spacing="-.6">Human Signals   /   01</text>
<text x="54" y="291" font-size="149" letter-spacing="-9">What is normal?</text>
<g fill="none" stroke-width="1.65" transform="translate(504 816) scale(.96) rotate(-23)">`
const {sin,cos,PI}=Math
for(let i=0;i<156;i++){
let t=i/156*PI*2,pts=[]
for(let j=0;j<240;j++){
let a=j*PI/120,r=303+134*cos(a)+38*sin(3*t+a)+23*sin(2*t)
let x=r*cos(t), y=.606*r*sin(t)+139*sin(a)+64*sin(2*t+.45)
pts.push(x.toFixed(1)+','+y.toFixed(1))
}
s+='<path stroke="'+(i<78?'#2348fa':'#1229ae')+'" d="M'+pts.join(' ')+'Z"/>\n'
}
s+=`</g>
<path d="M65 1202H1015" stroke="#b7b8b9"/>
<text x="65" y="1275" font-size="38" letter-spacing="-1.6">Start with your own baseline.</text>
<text x="1015" y="1272" text-anchor="end" font-size="23">Sleep, energy, recovery</text></svg>`
fs.writeFileSync(__dirname+'/normal.svg',s)
sharp(Buffer.from(s),{density:216}).resize(1080).png().toFile(__dirname+'/normal.png').then(()=>sharp(__dirname+'/normal.png').resize(432).toFile('/tmp/nrmlpreview.png'))
