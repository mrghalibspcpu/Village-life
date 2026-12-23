import json,re,sys
from faster_whisper import WhisperModel
from al import nz,sim
import difflib
A='/home/user/Village-life/game/assets/awaz/';s=open('/home/user/Village-life/game/src/awaz.js').read();J=json.loads(s[s.index('{'):s.rindex('}')+1])
m=WhisperModel('m',device='cpu',compute_type='int8',cpu_threads=2);R=[]
for v in J:
    for l,(f,d) in J[v].items():
        g,_=m.transcribe(A+f+'.ogg',language='ur',beam_size=2,condition_on_previous_text=False,without_timestamps=True);t=' '.join(x.text for x in g).strip()
        a=nz(l.replace(' ',''));b=nz(t.replace(' ',''));q=difflib.SequenceMatcher(None,a,b,autojunk=False).ratio();R.append((round(q,2),v,f,d,l,t));print(len(R),round(q,2),flush=True);json.dump(R,open('chk.json','w'),ensure_ascii=False)
print('DONE')
