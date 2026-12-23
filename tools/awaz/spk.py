import parselmouth,numpy as np,subprocess,imageio_ffmpeg,glob,sys
from sklearn.mixture import GaussianMixture
F=imageio_ffmpeg.get_ffmpeg_exe()
def fr(q):
    # everything through the same opus codec first, so that the format plays no part
    if not q.endswith('.ogg'):
        subprocess.run([F,'-v','error','-y','-i',q,'-ac','1','-ar','24000','-c:a','libopus','-b:a','28k','/tmp/q.ogg'],check=True);q='/tmp/q.ogg'
    x=np.frombuffer(subprocess.run([F,'-v','error','-i',q,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
    s=parselmouth.Sound(x,16000);p=s.to_pitch(.01,70,500);f0=p.selected_array['frequency'];m=s.to_mfcc(14,.025,.01);M=m.to_array()[1:].T;t=m.xs();fi=np.array([p.get_value_at_time(a) for a in t]);ok=~np.isnan(fi);return np.c_[M[ok]/20,np.log2(fi[ok]/150)*2]
V=('baba','man','woman','dadi','boy','girl');D={v:[fr(q) for q in sorted(glob.glob(f'/home/user/Village-life/game/assets/awaz/{v}?????.ogg'))] for v in V}
def tr(D):return {v:GaussianMixture(16,covariance_type='diag',reg_covar=.02,random_state=0).fit(np.vstack(D[v])) for v in V}
G=tr({v:D[v][::2] for v in V});ok=n=0
for v in V:
    for q in D[v][1::2]:
        s={w:G[w].score(q) for w in V};n+=1;ok+=max(s,key=s.get)==v
print('held-out accuracy',ok,n);G=tr(D)
for q in sys.argv[1:]:
    x=fr(q);w=[{v:G[v].score(c) for v in V} for c in np.array_split(x,10)];print(q.split('/')[-1],[max(s,key=s.get) for s in w],{v:round(G[v].score(x),2) for v in V})
