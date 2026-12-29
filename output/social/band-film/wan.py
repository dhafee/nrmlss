import subprocess,json,urllib.parse,sys
base='https://zerogpu-aoti-wan2-2-fp8da-aoti-faster.hf.space/gradio_api'
def call(path,*args):
 return subprocess.check_output(['curl','-fsS','--max-time','200',base+path,*args])
p=call('/upload','-F','files=@band.png;type=image/png')
path=json.loads(p)[0]
data=[i['parameter_default'] for i in json.load(open('/tmp/nrml-wan-info'))['named_endpoints']['/generate_video']['parameters']]
data[0]={'path':path,'orig_name':'band.png','meta':{'_type':'gradio.FileData'}}
data[1]='Luxury product cinematography. A gentle smooth camera orbit ten degrees around this upright black woven fitness band. A narrow cool blue rim light sweeps across the woven fibers and metal edge. Subtle reflection, dark studio. The entire product stays centered and in frame, rigid and unchanged, display stays exactly 20:35. Single continuous shot.'
data[3]+=', warped strap, distorted display, changing digits, hands, extra objects, camera shake, captions'
data[-1]=False
event=json.loads(call('/call/generate_video','-H','Content-Type: application/json','-d',json.dumps({'data':data})))['event_id']
print('queued',event,flush=True)
r=call('/call/generate_video/'+event).decode()
print(r[-800:])
for line in r.splitlines():
 if line.startswith('data: ['):
  val=json.loads(line[6:])[0]
  if not isinstance(val,dict):continue
  url=val.get('video',val)['url']
  if not url.startswith(base+'/file='):raise ValueError(url)
  call(url[len(base):],'-o','wan-shot.mp4')
