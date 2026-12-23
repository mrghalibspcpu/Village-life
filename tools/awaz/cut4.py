# adds clips: cuts recordings (rec.json, words.json from asr4) in the pause nearest to the heard line border; takes fasih wavs whole
import json,re,difflib,subprocess,numpy as np,imageio_ffmpeg,os,hashlib,sys
F=imageio_ffmpeg.get_ffmpeg_exe();T='/home/user/tools/';OUT='/home/user/Village-life/game/assets/awaz/';JS='/home/user/Village-life/game/src/awaz.js'
W=json.load(open(T+'asr/words.json'));C=json.load(open(T+'asr/rec.json'));SR=24000;h=240
nz=lambda s:re.sub('[^ء-ۿ]','',re.sub('[ۂہھة]','ہ',s.replace('ي','ی').replace('ك','ک').replace('ئ','ی').replace('ے','ی').replace('ں','ن').replace('آ','ا')).translate({ord(c):None for c in '۔،؟ًٌٍَُِّْٰ'}))
sim=lambda a,b:difflib.SequenceMatcher(None,a,b).ratio()
def align(L,H):
    S=[(nz(w),k) for k,l in enumerate(L) for w in re.split(r'[ .\-]+',l) if nz(w)];H=[(nz(w[0]),w[1],w[2]) for w in H if nz(w[0])];n,m=len(S),len(H);g=-.35
    D=np.zeros((n+1,m+1));B=np.zeros((n+1,m+1),int);D[1:,0]=np.arange(1,n+1)*g;B[1:,0]=1;D[0,1:]=np.arange(1,m+1)*g;B[0,1:]=2
    for i in range(1,n+1):
        for j in range(1,m+1):
            o=[D[i-1,j-1]+sim(S[i-1][0],H[j-1][0])*2-.8,D[i-1,j]+g,D[i,j-1]+g];k=int(np.argmax(o));D[i,j]=o[k];B[i,j]=k
    i,j=n,m;R={}
    while i or j:
        k=B[i,j]
        if k==0:
            i-=1;j-=1
            if sim(S[i][0],H[j][0])>=.5:R.setdefault(S[i][1],[]).append((H[j][1],H[j][2]))
        elif k==1:i-=1
        else:j-=1
    return {k:(min(a for a,_ in v),max(b for _,b in v)) for k,v in R.items()}
rd=lambda q:np.frombuffer(subprocess.run([F,'-v','error','-i',q,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
s=open(JS).read();i=s.index('{');man=json.loads(s[i:s.rindex('}')+1]);tot=0
def out(v,l,y):
    global tot
    y=y*(.82/np.abs(y).max());f=600;y[:f]*=np.linspace(0,1,f);y[-1500:]*=np.linspace(1,0,1500);fn=v+hashlib.md5(l.encode()).hexdigest()[:5]
    subprocess.run([F,'-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libopus','-b:a','28k','-application','voip',OUT+fn+'.ogg'],input=y.astype(np.float32).tobytes(),check=True);man.setdefault(v,{})[l]=[fn,round(len(y)/SR,2)];tot+=os.path.getsize(OUT+fn+'.ogg')
def rms(x):return np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'))[::h]
for c,L in C.items():
    x=rd(T+'aw/'+c+'.mp3');e=rms(x);q=e<max(.004,np.percentile(e,95)*.035);P=[];st=None
    for k,v in enumerate(list(q)+[False]):
        if v and st is None:st=k
        if not v and st is not None:
            if k-st>=12:P.append((st/100,k/100))
            st=None
    beg=P[0][1] if P and P[0][0]<.03 else 0;end=P[-1][0] if P[-1][1]*100>=len(e)-3 else len(e)/100;P=[p for p in P if p[0]>beg and p[1]<end];A=align(L,W[c]);n=len(L)
    wt=np.array([len(nz(l))+3.2*len(re.findall('[۔،!؟:]',l)) for l in L],float);cum=np.r_[0,np.cumsum(wt)]
    # best pause for every border, in order: long, and close to where the words change
    m=len(P);I=1e9;D=np.full((n,m+1),I);B=np.zeros((n,m+1),int);D[0,0]=0
    ends=[A[k][1] if k in A else None for k in range(n)];begs=[A[k][0] if k in A else None for k in range(n)]
    known=[(cum[k],begs[k]) for k in range(n) if begs[k] is not None];kx,ky=zip(*known)
    for k in range(1,n):
        t0=ends[k-1];t1=begs[k];g_=np.interp(cum[k],kx,ky);t0=t0 if t0 is not None else (t1 if t1 is not None else g_);t1=t1 if t1 is not None else t0
        for j in range(k,m+1):
            a,b=P[j-1];d=max(0,min(t0,t1)-b,a-max(t0,t1));c_=2.5*d-1.3*min(b-a,1.2);p=int(np.argmin(D[k-1,:j]));D[k,j]=D[k-1,p]+c_;B[k,j]=p
    j=int(np.argmin(D[n-1]));cut=[]
    for k in range(n-1,0,-1):cut.append(P[j-1]);j=B[k,j]
    cut=cut[::-1]
    for k,a,b in {'man_n0':[(0,5.02,5.7),(9,42.5,42.6)]}.get(c,[]):t=a+int(np.argmin(e[int(a*100):int(b*100)]))/100;cut[k]=(t,t+.01);print('forced',c,k,round(t,2),'level',e[int(t*100)]) # borders seen wrong in chk
    S=list(zip([beg]+[b for a,b in cut],[a for a,b in cut]+[end]));v=re.sub('_.*','',c);r=[(b-a)/w for (a,b),w in zip(S,wt)];md=np.median(r)
    print(c,n,'pauses',m,'shortest gap %.2f'%min(b-a for a,b in cut),'odd:',[(k,round(z/md,2),L[k][:24]) for k,z in enumerate(r) if z/md>1.8 or z/md<.5],'unheard',[k for k in range(n) if k not in A])
    for l,(a,b) in zip(L,S):out(v,l,x[max(0,int(a*SR)-1200):int(b*SR)+2400].copy())
for l in [] if '-r' in sys.argv else json.load(open(T+'asr/fasih.json')):
    x=rd(T+'fs/'+hashlib.md5(l.encode()).hexdigest()[:5]+'.wav');e=rms(x);k=np.where(e>np.percentile(e,95)*.04)[0];out('fasih',l,x[max(0,k[0]*h-1200):k[-1]*h+2600].copy())
open(JS,'w').write(s[:i]+json.dumps(man,ensure_ascii=False,separators=(',',':'))+';\n');print(tot//1024,'KB new,',{v:len(q) for v,q in man.items()})
