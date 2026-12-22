"""Processes the source surface photos (AI-generated from our own prompts) into seamless, colour-matched, mobile-sized maps + normal maps,
and paints folk textiles / wall motifs / weave procedurally."""
import numpy as np, os, math
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
SRC='/home/user/tools/img/';OUT=os.path.dirname(os.path.abspath(__file__))+'/../game/assets/tex/'
ld=lambda n:np.asarray(Image.open(SRC+n+'.png').convert('RGB')).astype(float)/255
def sv(a,n,s=None,q=84):
    im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)); im=im.resize((s,s) if isinstance(s,int) else s,Image.LANCZOS) if s else im
    im.save(OUT+n,quality=q)
def seamless(a,b=.12):
    h,w=a.shape[:2]
    for ax in(0,1):
        n=a.shape[ax];k=int(n*b);r=np.roll(a,n//2,ax);# blend original centre over the rolled seam
        x=np.abs(np.arange(n)-n/2);m=np.clip((x-k*.2)/(k*.8),0,1);m=m*m*(3-2*m);sh=[1,1,1];sh[ax]=n;m=m.reshape(sh);a=r*m+a*(1-m)
    return a
def flat(a,s=90): # remove low-frequency tone differences so tiling does not show
    l=nd.gaussian_filter(a,(s,s,0),mode='wrap');return np.clip(a/l*a.mean((0,1)),0,1)
def tone(a,rgb,c=1.): m=a.mean((0,1));return np.clip((a/m-1)*c+1,0,3)*np.array(rgb)
def nrm(a,k,n,s=512,sig=.8):
    g=nd.gaussian_filter(a.mean(2),sig,mode='wrap');g=g-nd.gaussian_filter(g,30,mode='wrap');dx=(np.roll(g,-1,1)-np.roll(g,1,1))*k;dy=(np.roll(g,-1,0)-np.roll(g,1,0))*k
    N=np.stack([-dx,dy,np.ones_like(g)],2);N/=np.linalg.norm(N,axis=2,keepdims=True);sv(N*.5+.5,n,s,90)
os.makedirs(OUT,exist_ok=True)
T=dict(mud=((.66,.52,.37),1.5,1024,9),dirt=((.60,.49,.36),1.15,1024,8),grass=((.27,.36,.12),1.0,1024,6),brick=((.62,.36,.25),1.05,1024,7),thatch=((.62,.49,.28),1.,1024,6),wood=((.55,.40,.28),1.6,512,8),bark=((.42,.35,.28),1.05,512,7))
for n,(c,k,s,nk) in T.items():
    a=flat(seamless(ld(n)));a=tone(a,c,k);sv(a,n+'.jpg',s);
    if n in('mud','dirt','brick','bark','thatch'):nrm(a,nk,n+'_n.jpg')
a=flat(seamless(ld('soil')));sv(tone(a,(.33,.23,.155),1.1),'soil.jpg',1024)
d=ld('door');d=d[:,:];sv(d,'door.jpg',(512,768));
rng=np.random.default_rng(1)
def noise(h,w,s): return nd.gaussian_filter(rng.random((h,w)),s,mode='wrap')
def nz(h,w,s): a=noise(h,w,s);return (a-a.min())/(a.max()-a.min())
# weave: diagonal herringbone rope
S=512;y,x=np.mgrid[0:S,0:S];cell=64;cx=(x//cell+y//cell)%2;u=np.where(cx==0,(x+y),(x-y));st=(np.sin(u/8*np.pi)*.5+.5);tw=np.sin((np.where(cx==0,x-y,x+y))/3.2)*.5+.5
c=np.array([.80,.68,.48])*(.38+.62*st**.6+.10*(tw-.5))[...,None];band=((x//cell)%4==1)[...,None];c=c*np.where(band,np.array([.82,.62,.5]),1)*(.85+.3*nz(S,S,6))[...,None];sv(c,'weave.jpg');nrm(c,5,'weave_n.jpg',256)
# clay / stone / dark small
sv(tone(flat(seamless(ld('mud'))),(.80,.74,.68),1.3),'clay.jpg',256);sv(tone(flat(seamless(ld('dirt'))),(.62,.6,.57),2.2),'stone.jpg',256)
wl=tone(flat(seamless(ld('mud'))),(.86,.84,.78),.8)*(.86+.2*nz(1024,1024,40))[...,None];sv(wl,'lime.jpg',512)
r=ld('mud');Y,X=np.mgrid[-1:1:256j,-1:1:256j];R=np.hypot(X,Y);base=np.array([.86,.70,.44])*(1-.25*np.clip((R-.6)/.4,0,1))[...,None];sp=np.clip((nz(256,256,7)-.56)*7,0,1)*np.clip(1.05-R,0,1);ro=base*(1-sp[...,None]*.75)+np.array([.25,.12,.05])*sp[...,None]*.75;sv(ro,'roti.jpg')
# ---- textiles atlas 2x2 (phulkari, ajrak / khes, ralli), drawn at 512 each
def canvas(bg): im=Image.new('RGB',(1024,1024),bg);return im,ImageDraw.Draw(im)
def rhomb(d,cx,cy,w,h,f): d.polygon([(cx,cy-h),(cx+w,cy),(cx,cy+h),(cx-w,cy)],fill=f)
def flower(d,cx,cy,r,c1,c2,n=8):
    for i in range(n):
        a=i/n*6.283;x,y_=cx+r*.62*math.cos(a),cy+r*.62*math.sin(a);d.ellipse([x-r*.32,y_-r*.32,x+r*.32,y_+r*.32],fill=c1)
    d.ellipse([cx-r*.3,cy-r*.3,cx+r*.3,cy+r*.3],fill=c2)
def phul():
    im,d=canvas((142,18,32))
    for j in range(9):
        for i in range(9):
            cx,cy=i*128+(j%2)*64,j*128
            rhomb(d,cx,cy,60,60,(236,160,30));rhomb(d,cx,cy,42,42,(200,40,90));rhomb(d,cx,cy,26,26,(250,215,90));rhomb(d,cx,cy,11,11,(40,120,70))
    for k in(0,1024-90):
        d.rectangle([0,k,1024,k+90],fill=(110,10,28))
        for i in range(12):flower(d,42+i*86,k+45,34,(250,200,60),(230,60,110))
    return im
def ajrak():
    im,d=canvas((26,34,78))
    for j in range(8):
        for i in range(8):
            cx,cy=64+i*128,64+j*128;d.ellipse([cx-58,cy-58,cx+58,cy+58],fill=(150,30,34));flower(d,cx,cy,50,(232,220,196),(26,34,78),10);d.ellipse([cx-11,cy-11,cx+11,cy+11],fill=(232,220,196));rhomb(d,cx+64,cy+64,22,22,(232,220,196));rhomb(d,cx+64,cy+64,12,12,(150,30,34))
    for k in(0,1024-70):d.rectangle([0,k,1024,k+70],fill=(150,30,34));[rhomb(d,32+i*64,k+35,24,26,(232,220,196)) for i in range(16)]
    return im
def khes():
    im,d=canvas((222,205,170));pal=[(30,110,80),(222,170,40),(180,40,80),(240,230,205),(40,70,130),(222,100,40)];y_=0;i=0;r=np.random.default_rng(5)
    while y_<1024:
        h=int(r.choice([10,16,26,44]));d.rectangle([0,y_,1024,y_+h],fill=pal[i%6]);
        if h>=44:[rhomb(d,k*48+24,y_+h//2,20,17,pal[(i+3)%6]) for k in range(22)]
        y_+=h;i+=1+int(r.random()>.6)
    return im
def ralli():
    im,d=canvas((240,225,200));pal=[(200,40,50),(240,180,40),(30,110,90),(50,60,140),(230,110,40),(250,240,220),(150,40,110)];r=np.random.default_rng(7);s=128
    for j in range(8):
        for i in range(8):
            a,b=pal[(i+j)%7],pal[(i*2+j*3+2)%7];x0,y0=i*s,j*s;d.rectangle([x0,y0,x0+s,y0+s],fill=a);d.polygon([(x0,y0),(x0+s,y0),(x0+s/2,y0+s/2)],fill=b);d.polygon([(x0,y0+s),(x0+s,y0+s),(x0+s/2,y0+s/2)],fill=b);rhomb(d,x0+64,y0+64,26,26,pal[(i+j+4)%7])
    return im
at=np.zeros((1024,1024,3));yy,xx=np.mgrid[0:512,0:512];th=(1+.10*np.sin(xx*1.57)*np.sin(yy*1.57))[...,None]
for (j,i),f in(((0,0),phul),((0,1),ajrak),((1,0),khes),((1,1),ralli)):
    q=np.asarray(f().resize((512,512),Image.LANCZOS)).astype(float)/255;q=q*th*(.80+.3*nz(512,512,14))[...,None];at[j*512:j*512+512,i*512:i*512+512]=q*.92+.02
sv(at,'textile.jpg',q=86)
# ---- wall motif band: transparent, tileable in x (1024x512)
S4=2;W,H=1024*S4,512*S4;im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);wh=(238,230,212,235);rd=(168,52,36,235);bl=(44,70,120,235);gr=(46,104,70,235);ye=(226,160,44,235);L=lambda p,f,w:d.line([(a*S4,b*S4) for a,b in p],fill=f,width=int(w*S4),joint='curve');E=lambda x,y,r,f,r2=None:d.ellipse([(x-r)*S4,(y-(r2 or r))*S4,(x+r)*S4,(y+(r2 or r))*S4],fill=f);Pg=lambda p,f:d.polygon([(a*S4,b*S4) for a,b in p],fill=f)
for y0 in(20,478):
    d.rectangle([0,(y0-12)*S4,W,(y0-6)*S4],fill=rd);d.rectangle([0,(y0+6)*S4,W,(y0+12)*S4],fill=rd)
    for i in range(64):E(8+i*16,y0,4,wh)
for i in range(16):x0=i*64;Pg([(x0,440),(x0+32,400),(x0+64,440)],bl if i%2 else rd);Pg([(x0+14,440),(x0+32,417),(x0+50,440)],wh);Pg([(x0,58),(x0+32,98),(x0+64,58)],rd if i%2 else bl);Pg([(x0+14,58),(x0+32,81),(x0+50,58)],wh)
for i in range(2):
    cx=256+i*512
    L([(cx,392),(cx,300),(cx,215)],gr,7)
    for s in(1,-1):
        for k,(yy_,ln) in enumerate(((350,75),(300,95),(250,70))):
            pts=[(cx+s*ln*t,yy_-45*math.sin(t*2.4)) for t in np.linspace(0,1,14)];L(pts,gr,5);ex,ey=pts[-1]
            for a in range(7):E(ex+13*math.cos(a*.9),ey+13*math.sin(a*.9),7,rd if k%2 else ye)
            E(ex,ey,7,wh)
            for t in(.35,.65):E(cx+s*ln*t,yy_-45*math.sin(t*2.4)-10,9,gr,5)
    for a in range(12):E(cx+30*math.cos(a*.524),175+30*math.sin(a*.524),13,rd)
    for a in range(10):E(cx+16*math.cos(a*.63),175+16*math.sin(a*.63),7,ye)
    E(cx,175,9,wh)
for i in range(2):
    cx=0+i*512
    for ox in((0,1024) if i==0 else (0,)):
        c=cx+ox
        for s in(1,-1): # peacocks facing the flower pot
            bx=c+s*88;L([(bx-s*18,300),(bx+s*4,250),(bx+s*18,212)],bl,20);E(bx-s*22,310,34,bl,24);E(bx+s*22,205,12,bl);Pg([(bx+s*32,201),(bx+s*46,207),(bx+s*32,211)],ye);E(bx+s*25,203,3,wh)
            for k in range(3):L([(bx+s*(18+k*4),194),(bx+s*(14+k*7),176)],bl,2.5);E(bx+s*(14+k*7),174,4,ye)
            for k in range(6):
                a=2.75+k*.17;L([(bx-s*45,312),(bx-s*45+s*95*math.cos(a)*.62,312-95*math.sin(a)+58)],gr,8)
                E(bx-s*45+s*100*math.cos(a)*.62,312-100*math.sin(a)+58,8,ye);E(bx-s*45+s*100*math.cos(a)*.62,312-100*math.sin(a)+58,4,bl)
            for q in(-12,6):L([(bx-s*22+q,332),(bx-s*22+q,372)],rd,4)
        Pg([(c-22,390),(c+22,390),(c+30,340),(c-30,340)],rd);Pg([(c-24,355),(c+24,355),(c+26,347),(c-26,347)],wh)
        for k in range(5):a=(k-2)*.42;L([(c,340),(c+75*math.sin(a),340-95*math.cos(a))],gr,4);[E(c+75*math.sin(a)+9*math.cos(z),340-95*math.cos(a)+9*math.sin(z),6,wh if k%2 else ye) for z in np.linspace(0,5.4,6)];E(c+75*math.sin(a),340-95*math.cos(a),5,rd)
im=im.resize((1024,512),Image.LANCZOS);a=np.asarray(im).astype(float);w=nz(512,1024,2.2);w2=nz(512,1024,20);a[...,3]*=np.clip(.35+1.1*w+.7*(w2-.4),0,1);a[...,3]=np.where(a[...,3]>4,a[...,3],0);Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(OUT+'motif.png')
# ---- cloth fold normal + noise/cloud data
S=512;f=np.zeros((S,S));y,x=np.mgrid[0:S,0:S]/S
for k,(fx,fy,am) in enumerate(((3,1,1.),(5,-1,.8),(8,2,.45),(13,1,.25),(2,-2,.7))):f+=am*np.abs(np.sin(np.pi*(fx*x+fy*y)*1+1.2*np.sin(2*np.pi*(y+k*.21))+k))**1.5
wv=np.sin(x*np.pi*2*128)*np.sin(y*np.pi*2*128)*.03;g=nd.gaussian_filter(f,3,mode='wrap')+wv;dx=(np.roll(g,-1,1)-np.roll(g,1,1))*9;dy=(np.roll(g,-1,0)-np.roll(g,1,0))*9;N=np.stack([-dx,dy,np.ones_like(g)],2);N/=np.linalg.norm(N,axis=2,keepdims=True);sv(N*.5+.5,'fold_n.jpg',q=88)
def fbm(S,o,b,seed):
    r=np.random.default_rng(seed);s=0;am=1
    for i in range(o):
        n=b*2**i;g=r.random((n,n));s=s+am*nd.zoom(np.pad(g,2,mode='wrap'),S/n,order=3,mode='grid-wrap',grid_mode=True)[int(2*S/n):int(2*S/n)+S,int(2*S/n):int(2*S/n)+S] if n<S else s+am*g[:S,:S];am*=.5
    return (s-s.min())/(s.max()-s.min())
nn=np.stack([fbm(512,6,4,1),fbm(512,5,8,2),fbm(512,7,3,3)],2);sv(nn,'noise.png')
# mango leaf cutout from its photo
a=ld('leaf_mango');mg=np.clip((np.minimum(a[...,0],a[...,2])-a[...,1])*2.2,0,1);al=np.clip(1-mg*1.6,0,1);al=nd.gaussian_filter(al,.8);g=a.copy();ex=np.clip(np.minimum(a[...,0],a[...,2])-a[...,1],0,1);g[...,0]-=ex;g[...,2]-=ex;g=np.clip(g*1.25,0,1);ix=nd.distance_transform_edt(al<.7,return_distances=False,return_indices=True);g=g[ix[0],ix[1]];Image.fromarray((np.dstack([g,al])*255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(OUT+'leaf_mango.png')
print(sorted((f,os.path.getsize(OUT+f)//1024) for f in os.listdir(OUT)))
