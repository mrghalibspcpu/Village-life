# align script words to heard words; report for every line boundary where it truly lies vs the cut
import json,re,difflib,sys
W=json.load(open('words.json'));C=json.load(open('../web/clips.json'))
b=C['baba0']+C['baba1'];i=b.index('میرے دادا کے پاس ایک بیل تھا، نام تھا سلطان۔');C['baba1']=b[i:]
nz=lambda s:re.sub('[^ء-ۿ]','',re.sub('[ۂہھة]','ہ',s.replace('ي','ی').replace('ك','ک').replace('ئ','ی').replace('ے','ی').replace('ں','ن').replace('آ','ا')).translate({ord(c):None for c in '۔،؟ًٌٍَُِّْٰ'}))
def sim(a,b):
    return difflib.SequenceMatcher(None,a,b).ratio()
def align(c):
    S=[(nz(w),k) for k,l in enumerate(C[c]) for w in re.split(r'[ .]+',l) if nz(w)];H=[(nz(w[0]),w[1],w[2]) for w in W[c] if nz(w[0])]
    n,m=len(S),len(H);D=[[0]*(m+1) for _ in range(n+1)];B=[[0]*(m+1) for _ in range(n+1)];g=-.35
    for i in range(1,n+1):D[i][0]=i*g;B[i][0]=1
    for j in range(1,m+1):D[0][j]=j*g;B[0][j]=2
    for i in range(1,n+1):
        for j in range(1,m+1):
            o=[D[i-1][j-1]+sim(S[i-1][0],H[j-1][0])*2-.8,D[i-1][j]+g,D[i][j-1]+g];k=max(range(3),key=lambda q:o[q]);D[i][j]=o[k];B[i][j]=k
    i,j=n,m;P=[]
    while i or j:
        k=B[i][j]
        if k==0:P.append((S[i-1],H[j-1]));i-=1;j-=1
        elif k==1:i-=1
        else:j-=1
    R={}
    for s,h in P[::-1]:
        q=sim(s[0],h[0])
        if q>=.5:R.setdefault(s[1],[]).append((h[1],h[2],q))
    return {k:(min(x[0] for x in v),max(x[1] for x in v),len(v),sum(1 for s in S if s[1]==k)) for k,v in R.items()}
if __name__=='__main__':
    for c in W:
        r=align(c);print(c,len(C[c]),'lines; weak:',[(k,r[k][2:] if k in r else None) for k in range(len(C[c])) if k not in r or r[k][2]<r[k][3]*.5])
        json.dump(r,open('al_'+c+'.json','w'))
