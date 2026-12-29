import numpy as np,wave
sr=48000
t=np.arange(sr*15)/sr
out=np.zeros((len(t),2))
rng=np.random.default_rng(53)
for ch in range(2):
 for start,dur in [(0.95,.56),(3.18,.44),(5.45,.53),(8.2,.85),(11.6,.42)]:
  noise=rng.normal(size=len(t))
  x=(t-start)/dur
  out[:,ch]+=.18*np.exp(-x*x)*(np.convolve(noise,np.ones(33)/33,'same')-np.convolve(noise,np.ones(200)/200,'same'))*(1+(-1)**ch*.5*np.tanh(x))
 for start in [.25,2.55,5.53,5.84,9.04,9.35,11.85]:
  x=np.maximum(0,t-start)
  out[:,ch]+=.39*np.exp(-10*x)*np.sin(2*np.pi*(47*x+1.85*(1-np.exp(-27*x))))*(1-np.exp(-300*x))
  out[:,ch]+=.036*rng.normal(size=len(t))*np.exp(-170*x)*(x>0)
with wave.open('effects.wav','w') as w:
 w.setparams((2,2,sr,0,'NONE','NONE'));w.writeframes((out*48000).astype('<i2').tobytes())
