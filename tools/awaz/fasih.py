import json,os,wave,numpy as np,hashlib,time
from piper import PiperVoice,SynthesisConfig
v=PiperVoice.load('/home/user/tools/pv/fasih.onnx');L=json.load(open('/home/user/tools/asr/fasih.json'));O='/home/user/tools/fs/';os.makedirs(O,exist_ok=True);t=time.time()
for l in L:
    fn=O+hashlib.md5(l.encode()).hexdigest()[:5]+'.wav'
    with wave.open(fn,'wb') as w:v.synthesize_wav(l,w,syn_config=SynthesisConfig(length_scale=1.02,noise_scale=.6,noise_w_scale=.75))
print('done',len(L),round(time.time()-t))
