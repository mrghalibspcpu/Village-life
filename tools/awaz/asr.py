import json,re,os,time
from faster_whisper import WhisperModel
m=WhisperModel('m',device='cpu',compute_type='int8',cpu_threads=2)
A=json.load(open('../web/lines.json'));C=json.load(open('../web/clips.json'))
out={}
for c in ['man0','man1','baba1','woman0','woman1','dadi0','boy0','girl0']:
    t=time.time();s,_=m.transcribe('../aw/'+c+'.mp3',language='ur',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
    w=[(x.word.strip(),round(x.start,2),round(x.end,2)) for g in s for x in g.words];out[c]=w;print(c,len(w),round(time.time()-t));json.dump(out,open('words.json','w'),ensure_ascii=False)
