# pack the crew's short voice sounds into tp/src/voicedata.js. One folder a person, files named kind-number.mp3. Run after changing any: python3 tp/voice/pack.py
import base64,glob,json,os
H=os.path.dirname(os.path.abspath(__file__));V={}
for f in sorted(glob.glob(H+'/*/*.mp3')):V.setdefault(f.split('/')[-2],{}).setdefault(os.path.basename(f).split('-')[0],[]).append(base64.b64encode(open(f,'rb').read()).decode())
open(H+'/../src/voicedata.js','w').write("// made by tp/voice/pack.py: the crew's short voice sounds\nconst VOX="+json.dumps(V,separators=(',',':'))+';\n')
print({w:{k:len(v) for k,v in d.items()} for w,d in V.items()})
