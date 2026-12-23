import json,time,sys
from faster_whisper import WhisperModel
m=WhisperModel('/home/user/tools/asr/m',device='cpu',compute_type='int8',cpu_threads=2)
C=json.load(open('/home/user/tools/asr/rec.json'));out={}
for c in C:
    t=time.time();s,_=m.transcribe('/home/user/tools/aw/'+c+'.mp3',language='ur',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
    out[c]=[(x.word.strip(),round(x.start,2),round(x.end,2)) for g in s for x in g.words];print(c,len(out[c]),round(time.time()-t),flush=True);json.dump(out,open('/home/user/tools/asr/words.json','w'),ensure_ascii=False)
