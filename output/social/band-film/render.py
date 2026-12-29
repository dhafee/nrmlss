from PIL import Image,ImageDraw,ImageFont,ImageOps,ImageFilter
import numpy as np,subprocess as sp,math
from pathlib import Path
W,H=1080,1920
src=Image.open('band.png').convert('RGB')
clip=np.frombuffer(sp.check_output('ffmpeg -loglevel error -i wan-shot.mp4 -f rawvideo -pix_fmt rgb24 -'.split()),np.uint8).reshape(-1,640,640,3)
logo=ImageOps.invert(Image.open(Path.home()/'Downloads/IMG_4738.jpg').convert('L').crop((206,508,986,684)))
black=Image.new('RGB',(W,H),(2,4,7))
def label(im,txt,size,y,a=1):
 f=ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc',size)
 layer=Image.new('L',(W,130));d=ImageDraw.Draw(layer);d.text((540,65),txt,font=f,fill=int(255*a),anchor='mm')
 im.paste((247,248,250),(0,y-65,W,y+65),layer)
def brand(im,w,y,a):
 h=round(w*176/780);x=(W-w)//2
 im.paste((255,255,255),(x,y,x+w,y+h),logo.resize((w,h)).point(lambda z:z*a))
def sat(t):return min(1,max(0,t))
def ease(t):return sat(t)**2*(3-2*sat(t))
def fix(i):
 im=Image.fromarray(clip[i]);x=round(np.interp(i,[0,6,24,33,42,48,56],[97,101,116,124,134,141,151]))
 y=round(392+i*.15)
 patch=src.resize((640,640),Image.Resampling.LANCZOS).crop((110,366,225,418))
 patch=patch.resize((115+round(i*.3),52),Image.Resampling.LANCZOS)
 im.paste((4,4,5),(x+16,y-21,x+20+patch.width,y+24))
 mask=Image.new('L',patch.size);ImageDraw.Draw(mask).rectangle((2,2,patch.width-3,49),255);mask=mask.filter(ImageFilter.GaussianBlur(1))
 im.paste(patch,(x+13,y-26),mask)
 return im
frames=[fix(i) for i in range(len(clip))]
def hero(t):
 v=min(t*16,55.99);i=int(v)
 im=Image.blend(frames[i],frames[i+1],v-i).resize((W,W),Image.Resampling.LANCZOS)
 out=black.copy();out.paste(im,(0,420))
 for top in (True,False):
  strip=im.crop((0,0,W,12) if top else (0,W-12,W,W))
  strip=strip.resize((W,420))
  g=np.linspace(0,1,420)**2
  if not top:g=g[::-1]
  out.paste(strip,(0,0 if top else 1500),Image.fromarray(np.tile((g*255).astype('uint8')[:,None],(1,W))))
 brand(out,200,216,ease(t*3))
 label(out,'Intelligence. Worn.',58,1650,ease((t-.5)*2))
 return out
p=sp.Popen('ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 32 -i - -i effects.wav -t 12 -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart NRMLSS-Band.mp4'.split(),stdin=sp.PIPE)
for n in range(384):
 t=n/32
 if t<5.5:
  if t<2.5:
   u=t/2.5;w=244+45*u;cx=313-30*u;cy=252+89*u;a=ease(t*2)*ease((2.5-t)*3);b=.2+.8*np.exp(-((t-1.2)/.69)**2)
  else:
   u=(t-2.5)/3;w=329+135*u;cx=240+44*u;cy=544-76*u;a=ease(u*5)*ease((1-u)*6);b=.88
  im=src.resize((W,H),Image.Resampling.BICUBIC,box=(cx-w/2,cy-w*8/9,cx+w/2,cy+w*8/9))
  im=im.point(lambda z:z*b)
  im=Image.composite(im,black,Image.fromarray(np.tile((np.clip(1.5-abs(np.linspace(-1,1,H))*1.45,0,1)*255).astype('uint8')[:,None],(1,W))))
 elif t<9.0625:
  im=hero(t-5.5);a=ease((t-5.5)*3)*ease((9.0625-t)*2)
 else:
  im=black.copy();brand(im,460,862,1);label(im,'S M A R T   B A N D',29,1040,ease((t-9.35)*3));a=ease((t-9)*2.5)*ease((12-t)*2)
 p.stdin.write(Image.blend(black,im,a).tobytes())
p.stdin.close();assert p.wait()==0
