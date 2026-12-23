import json,sys,re,difflib
sys.argv=['x'];src=open('/home/user/Village-life/tools/awaz/cut4.py').read();nz=eval(re.search(r"nz=(lambda.*)",src).group(1))
from faster_whisper import WhisperModel
m=WhisperModel('/home/user/tools/asr/m',device='cpu',compute_type='int8',cpu_threads=2);s=open('/home/user/Village-life/game/src/awaz.js').read();i=s.index('{');man=json.loads(s[i:s.rindex('}')+1]);R=json.load(open('/home/user/tools/asr/rec.json'));F=json.load(open('/home/user/tools/asr/fasih.json'))
J=[(re.sub('_.*','',c),l) for c in R for l in R[c]]+[('fasih',l) for l in F];o=[]
for v,l in J:
    g,_=m.transcribe('/home/user/Village-life/game/assets/awaz/'+man[v][l][0]+'.ogg',language='ur',beam_size=2,condition_on_previous_text=False);h=' '.join(x.text.strip() for x in g);o.append((round(difflib.SequenceMatcher(None,nz(l),nz(h),autojunk=False).ratio(),2),v,l,h));json.dump(o,open('/home/user/tools/asr/chk4.json','w'),ensure_ascii=False)
print('done')
