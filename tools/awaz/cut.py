# split each recording into its lines: pick the N-1 pauses that best fit the expected line lengths
import json,subprocess,numpy as np,imageio_ffmpeg,os,re,hashlib
F=imageio_ffmpeg.get_ffmpeg_exe();A='/home/user/tools/aw/';OUT='/home/user/Village-life/game/assets/awaz/';os.makedirs(OUT,exist_ok=True)
for f in os.listdir(OUT):os.remove(OUT+f)
C=json.load(open('clips.json'));o=json.load(open('lines.json'))
# baba1 holds everything from the second tale on
b=C['baba0']+C['baba1'];i=b.index('میرے دادا کے پاس ایک بیل تھا، نام تھا سلطان۔');C['baba1']=b[i:];del C['baba0']
SR=24000;man={};tot=0
for c,L in C.items():
    raw=subprocess.run([F,'-v','error','-i',A+c+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;x=np.frombuffer(raw,np.float32);h=240
    e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'))[::h];th=max(.004,np.percentile(e,95)*.035);q=e<th;P=[];s=None
    for k,v in enumerate(list(q)+[False]):
        if v and s is None:s=k
        if not v and s is not None:
            if k-s>=10:P.append((s,k))
            s=None
    st=P[0][1] if P and P[0][0]<3 else 0;en=P[-1][0] if P and P[-1][1]>=len(e)-3 else len(e);P=[p for p in P if p[0]>st and p[1]<en]
    w=np.array([len(re.sub(r'[ ۔،!؟:.]','',l))+3.2*len(re.findall('[۔،!؟:]|\\.\\.\\.',l)) for l in L],float);NS=[len(re.findall('(?:[۔!؟:]|\\.\\.\\.) *(?=.)',l)) for l in L];LP=np.array([(p[1]-p[0])>=30 for p in P]+[0]).astype(int);CL=np.r_[0,np.cumsum(LP[:-1])];sil=sum(p[1]-p[0] for p in P);w=w/w.sum()*(en-st);n=len(L);m=len(P)
    # dp over pauses
    INF=1e18;D=np.full((n+1,m+1),INF);B=np.zeros((n+1,m+1),int);D[0,0]=0;beg=[st]+[p[1] for p in P];fin=[None]+[p[0] for p in P]
    for i in range(1,n+1):
        for j in ([m+1] if i==n else range(i,m+1)):
            best=INF;bi=0
            for k in range(i-1,m+1 if j==m+1 else j):
                if D[i-1,k]>=INF:continue
                end=en if j==m+1 else fin[j];d=end-beg[k]
                if d<=0:continue
                r=np.log(d/w[i-1]);jj=m if j==m+1 else j-1;nl=CL[jj]-CL[k];cst=D[i-1,k]+r*r*9+1.2*abs(nl-NS[i-1])-(0 if j==m+1 else np.log((P[j-1][1]-P[j-1][0])/30.)*1.6)
                if cst<best:best=cst;bi=k
            if j==m+1:last=bi;score=best
            else:D[i,j]=best;B[i,j]=bi
    cut=[];k=last
    for i in range(n-1,0,-1):cut.append(k);k=B[i,k]
    cut=cut[::-1];S=[(beg[a],fin[b] if b else en) for a,b in zip([0]+cut,cut+[0])]
    json.dump([[a/100,b/100] for a,b in S],open('/home/user/tools/asr/seg_'+c+'.json','w'));json.dump([[a/100,b/100] for a,b in P],open('/home/user/tools/asr/pau_'+c+'.json','w')) #SEGS
    H='/home/user/tools/asr/al_'+c+'.json' #HEARD: line boundaries from speech recognition win over the guess
    if os.path.exists(H):
        al=json.load(open(H));new=[]
        for i in range(n-1):
            e_=al.get(str(i));s_=al.get(str(i+1));t=s_[0] if s_ else e_[1];t2=e_[1] if e_ else t;best=None
            for k,p in enumerate(P):
                a,b=p[0]/100,p[1]/100
                if new and k+1<=new[-1]:continue
                d=max(0,min(t,t2)-b,a-max(t,t2));sc=min(b-a,1.2)-2.5*d
                if best is None or sc>best[0]:best=(sc,k+1,d)
            new.append(best[1])
            if best[1]!=cut[i]:print('   moved',c,i,'%.1f -> %.1f'%(P[cut[i]-1][0]/100,P[best[1]-1][0]/100),'dist %.2f'%best[2])
        cut=new;S=[(beg[a],fin[b] if b else en) for a,b in zip([0]+cut,cut+[0])]
    for i,t in {'man1':{19:8138}}.get(c,{}).items():S[i]=(S[i][0],t-2);S[i+1]=(t,S[i+1][1] if S[i+1][1]>t else S[i+1][1]) #FORCE: two lines spoken without a pause
    gaps=sorted([(P[k-1][1]-P[k-1][0])*10 for k in cut]);rest=sorted([(p[1]-p[0])*10 for a,p in enumerate(P) if a+1 not in cut])[-3:]
    r=[(b-a)/ww for (a,b),ww in zip(S,w)];print(c,n,'pauses',m,'min cut gap',gaps[:3],'max unused',rest,'ratio %.2f-%.2f'%(min(r),max(r)),'dur %.0fs'%(len(x)/SR));print('   ',' '.join('%.1f/%.2f'%((t-s)/100,z) for (s,t),z in zip(S,r)))
    if os.environ.get('DBG','').find(c)>=0:
        for i,(a,b) in enumerate(S):print(i,L[i],'%.1f-%.1f'%(a/100,b/100),' in:',[(round((p[0]-a)/100,1),round((p[1]-p[0])/100,2)) for p in P if p[0]>a and p[1]<b and p[1]-p[0]>=20],' after:',round((S[i+1][0]-b)/100,2) if i<n-1 else '')
    v=re.sub(r'\d','',c)
    for i,(l,(a,b)) in enumerate(zip(L,S)):
        y=x[max(0,a*h-1200):b*h+2400].copy();pk=np.abs(y).max();y*=.82/pk;f=600;y[:f]*=np.linspace(0,1,f);y[-1500:]*=np.linspace(1,0,1500)
        fn='%s%s'%(v,hashlib.md5(l.encode()).hexdigest()[:5]);subprocess.run([F,'-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libopus','-b:a','28k','-application','voip',OUT+fn+'.ogg'],input=y.astype(np.float32).tobytes(),check=True)
        man.setdefault(v,{})[l]=[fn,round(len(y)/SR,2)];tot+=os.path.getsize(OUT+fn+'.ogg')
open('/home/user/Village-life/game/src/awaz.js','w').write('// made by tools/awaz: spoken line (Urdu) -> [file, seconds]\nexport const AWAZ='+json.dumps(man,ensure_ascii=False,separators=(',',':'))+';\n');print(tot//1024,'KB',sum(len(v) for v in man.values()))
