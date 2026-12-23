"""1.0.3: sharper surfaces. Turns the source photos (AI-generated from our own prompts) into seamless 1024 px maps with 1024 px normal maps,
plus a small grain map that keeps walls and ground crisp when the camera is right next to them. Usage: python textures_hd.py <folder with the source png files>"""
import numpy as np, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
SRC=(sys.argv[1] if len(sys.argv)>1 else '/home/user/tools/img').rstrip('/')+'/';OUT=os.path.dirname(os.path.abspath(__file__))+'/../game/assets/tex/'
ld=lambda n:np.asarray(Image.open(SRC+n+'.png').convert('RGB')).astype(float)/255
def sv(a,n,s=None,q=88):
    im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8));im=im.resize((s,s),Image.LANCZOS) if s else im;im.save(OUT+n,quality=q)
def seamless(a,b=.12):
    for ax in(0,1):
        n=a.shape[ax];k=int(n*b);r=np.roll(a,n//2,ax);x=np.abs(np.arange(n)-n/2);m=np.clip((x-k*.2)/(k*.8),0,1);m=m*m*(3-2*m);sh=[1,1,1];sh[ax]=n;m=m.reshape(sh);a=r*m+a*(1-m)
    return a
def flat(a,s=90): l=nd.gaussian_filter(a,(s,s,0),mode='wrap');return np.clip(a/l*a.mean((0,1)),0,1)
def tone(a,rgb,c=1.,sat=.55):
    m=a.mean((0,1));r=a/m-1;g=r.mean(2,keepdims=True);return np.clip((g+(r-g)*sat)*c+1,0,3)*np.array(rgb)
def crisp(a,k=.7): return np.clip(a+(a-nd.gaussian_filter(a,(1.2,1.2,0),mode='wrap'))*k,0,1)
def nrm(a,k,n,sig=.9):
    g=a.mean(2);g=nd.gaussian_filter(g,sig,mode='wrap')*.6+nd.gaussian_filter(g,sig*3,mode='wrap')*.9;g=g-nd.gaussian_filter(g,34,mode='wrap');dx=(np.roll(g,-1,1)-np.roll(g,1,1))*k;dy=(np.roll(g,-1,0)-np.roll(g,1,0))*k
    N=np.stack([-dx,dy,np.ones_like(g)],2);N/=np.linalg.norm(N,axis=2,keepdims=True);sv(N*.5+.5,n,None,88)
T=dict(mud=((.67,.53,.38),1.35,9),dirt=((.62,.51,.38),1.1,8),grass=((.27,.37,.12),1.0,0),brick=((.60,.33,.24),1.0,7),thatch=((.64,.50,.29),1.,6),wood=((.52,.38,.27),1.35,7),bark=((.44,.38,.31),.95,7),soil=((.35,.25,.17),1.1,8),farsh=((.86,.82,.73),1.1,4))
for n,(c,k,nk) in T.items():
    a=ld(n);a=seamless(a) if n not in('farsh','brick') else a
    if n=='brick':  # the photo tiles across but not down: fold the joint in at a course boundary
        a=seamless(a,.05)
    if n=='farsh': # one clean khatam pattern instead of the photo's uneven one, with the photo's marble in it
        S=1024;mb=flat(seamless(a[300:812,300:812] if False else np.asarray(Image.fromarray((nd.gaussian_filter(a,(9,9,0))*255).astype(np.uint8))).astype(float)/255));im=Image.new('L',(S*2,S*2),255);d=ImageDraw.Draw(im);q=S*2//4
        for j in range(4):
            for i in range(4):
                x,y=i*q,j*q;d.rectangle([x,y,x+q,y+q],outline=150,width=7);c0=(x+q/2,y+q/2);r=q*.30
                for t in(0,np.pi/4):d.polygon([(c0[0]+r*np.cos(t+k_*np.pi/2+np.pi/4),c0[1]+r*np.sin(t+k_*np.pi/2+np.pi/4)) for k_ in range(4)],outline=60,width=9)
                d.ellipse([c0[0]-r*.36,c0[1]-r*.36,c0[0]+r*.36,c0[1]+r*.36],fill=110)
        g=np.asarray(im.resize((S,S),Image.LANCZOS)).astype(float)/255;r_=np.random.default_rng(4);n_=nd.gaussian_filter(r_.random((S,S)),3,mode='wrap');n_=(n_-n_.mean())/n_.std();cell=np.kron(r_.random((8,8)),np.ones((128,128)));a=np.dstack([g]*3)*(.93+.03*n_+.07*cell)[...,None];a=a*np.array([1,.965,.90]);sv(a*.88,n+'.jpg');nrm(a,2.5,n+'_n.jpg');continue
    a=crisp(tone(flat(a),c,k));sv(a,n+'.jpg');
    if nk and n!='soil':nrm(a,nk,n+'_n.jpg')
# whitewash: brighter and cleaner than before, with faint brush marks
r=np.random.default_rng(2);S=1024
def nz(sy,sx):a=nd.gaussian_filter(r.random((S,S)),(sy,sx),mode='wrap');return (a-a.mean())/a.std()
w=tone(flat(seamless(ld('mud'))),(.93,.915,.87),.28)*(1+.012*nz(2,26)+.018*nz(60,60)+.012*nz(1.2,1.2))[...,None];sv(w,'lime.jpg');nrm(w,5,'lime_n.jpg')
sv(tone(flat(seamless(ld('mud'))),(.80,.74,.68),1.2),'clay.jpg',512);sv(tone(flat(seamless(ld('dirt'))),(.62,.6,.57),1.9),'stone.jpg',512)
# grain: neutral grey high-frequency detail, multiplied over everything seen from close by
g=ld('dirt').mean(2);g=g-nd.gaussian_filter(g,5,mode='wrap');b=ld('bark').mean(2)*.0+ld('mud').mean(2);b=b-nd.gaussian_filter(b,4,mode='wrap');x=seamless(np.dstack([g/g.std(),b/b.std(),(g/g.std()+b/b.std())/1.4]));sv(.5+x*.13,'grain.jpg',512,90)
# grass tuft card, drawn large
W,H=1024,922;im=Image.new('RGBA',(W*2,H*2),(0,0,0,0));d=ImageDraw.Draw(im);L=[]
for i in range(210):
    x0=W*2*(.5+r.normal(0,.17));h=H*2*r.uniform(.28,.95)*(1-abs(x0/W/2-.5)*.7);ln=r.uniform(-.55,.55)*h;wd=r.uniform(9,19);c=np.array([(92,132,46),(112,150,58),(78,118,40),(134,160,72),(156,154,84)][r.integers(5)])*r.uniform(.85,1.12);L.append((r.random(),x0,h,ln,wd,c))
for _,x0,h,ln,wd,c in sorted(L,key=lambda q:q[0]):
    n=16
    for k in range(n):
        t,u=k/n,(k+1)/n;f=lambda t:(x0+ln*t**1.9,H*2-h*(t-.13*abs(ln)/h*t*t*1.4));a,b=f(t),f(u);wa,wb=wd*(1-t**1.6),wd*(1-u**1.6);sh=.55+.55*t;cl=tuple(int(min(255,q*sh)) for q in c)
        d.polygon([(a[0]-wa,a[1]),(b[0]-wb,b[1]),(b[0],b[1]),(a[0],a[1])],fill=(*cl,255));cd=tuple(int(q*.82) for q in cl);d.polygon([(a[0]+wa,a[1]),(b[0]+wb,b[1]),(b[0],b[1]),(a[0],a[1])],fill=(*cd,255))
im=im.resize((512,461),Image.LANCZOS);a=np.asarray(im).astype(float);al=a[...,3];ix=nd.distance_transform_edt(al<128,return_distances=False,return_indices=True);a[...,:3]=a[...,:3][ix[0],ix[1]];Image.fromarray(a.astype(np.uint8)).save(OUT+'ghaas.png',optimize=True)
