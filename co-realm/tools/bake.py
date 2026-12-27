import json,numpy as np,sys; sys.path.insert(0,'.')
from gl import *
def mat_world(j):
    nodes=j['nodes']; par={}
    for i,n in enumerate(nodes):
        for c in n.get('children',[]): par[c]=i
    return par
def qrot(n): return np.array(n.get('rotation',[0,0,0,1]),float)
def worldq(j,par,i,loc):
    q=loc[i]; p=par.get(i)
    while p is not None: q=qmul(loc[p],q); p=par.get(p)
    return q
MAP={'pelvis':'DEF-hips','spine_01':'DEF-spine.001','spine_02':'DEF-spine.002','spine_03':'DEF-spine.003','neck_01':'DEF-neck','Head':'DEF-head'}
for s,S in (('l','L'),('r','R')):
    MAP.update({f'clavicle_{s}':f'DEF-shoulder.{S}',f'upperarm_{s}':f'DEF-upper_arm.{S}',f'lowerarm_{s}':f'DEF-forearm.{S}',f'hand_{s}':f'DEF-hand.{S}',f'thigh_{s}':f'DEF-thigh.{S}',f'calf_{s}':f'DEF-shin.{S}',f'foot_{s}':f'DEF-foot.{S}',f'ball_{s}':f'DEF-toe.{S}'})
    for f in ('index','middle','ring','pinky','thumb'):
        for k in (1,2,3): MAP[f'{f}_0{k}_{s}']=f'DEF-{f}.0{k}.{S}' if f=='thumb' else f'DEF-f_{f}.0{k}.{S}'
INV={v:k for k,v in MAP.items()}
def bake(src_glb,clip,fps=30):
    tj,tb=load('/tmp/ual_src/u1/glTF/AnimationLibrary_Godot_Standard.gltf'); sj,sb=load(src_glb)
    tn=[n['name'] for n in tj['nodes']]; sn=[n['name'] for n in sj['nodes']]; tp=mat_world(tj); sp=mat_world(sj)
    tloc={i:qrot(n) for i,n in enumerate(tj['nodes'])}; srest={i:qrot(n) for i,n in enumerate(sj['nodes'])}
    # source rest = its A_TPose frame 0 if present else node rest; target rest = target A_TPose frame 0
    def pose_of(j,b,name,base):
        try: ch=anim(j,b,name)
        except IndexError: return dict(base)
        L=dict(base)
        for (ni,p),tr in ch.items():
            if p=='rotation': L[ni]=sample(tr,0)
        return L
    tR=pose_of(tj,tb,'A_TPose',tloc); sR=pose_of(sj,sb,'A_TPose',srest)
    tRW={i:worldq(tj,tp,i,tR) for i in range(len(tn))}; sRW={i:worldq(sj,sp,i,sR) for i in range(len(sn))}
    ch=anim(sj,sb,clip); T=max(tr[0][-1] for tr in ch.values()); n=int(round(T*fps))+1
    H=json.load(open('/home/claude/hova-matrix/evertail/play/a/clips.json')); bones=H['bones']
    pel=sn.index('pelvis'); hip_src_rest=None
    frames=[];hipy=[]
    for f in range(n):
        t=T*f/(n-1); L=dict(srest)
        for (ni,p),tr in ch.items():
            if p=='rotation': L[ni]=sample(tr,t)
        SW={i:worldq(sj,sp,i,L) for i in range(len(sn))}
        TW={}
        # target world for mapped bones; unmapped keep rest-relative to parent
        def tw(i):
            if i in TW: return TW[i]
            nm=tn[i]; inv=INV
            if nm in inv and inv[nm] in sn:
                si=sn.index(inv[nm]); q=qmul(qmul(SW[si],qinv(sRW[si])),tRW[i])
            else:
                p=tp.get(i); q=qmul(tw(p),tR[i]) if p is not None else tR[i]
            TW[i]=q/np.linalg.norm(q); return TW[i]
        row=[]
        for bn in bones:
            i=tn.index(bn); p=tp.get(i); w=tw(i); loc=qmul(qinv(tw(p)),w) if p is not None else w
            if loc[3]<0: loc=-loc
            row.append(loc)
        frames.append(row)
        # hip height: source pelvis translation y scaled
        tr=ch.get((pel,'translation'))
        hipy.append(sample(tr,t)[1] if tr else sj['nodes'][pel].get('translation',[0,0,0])[1])
    return bones,frames,np.array(hipy),T,n
if __name__=='__main__':
    bones,fr,hy,T,n=bake('/tmp/ual2/ual2.glb','Sword_Regular_A')
    H=json.load(open('/home/claude/hova-matrix/evertail/play/a/clips.json')); d=np.fromfile('/home/claude/hova-matrix/evertail/play/a/clips.bin',dtype='<i2'); nb=len(H['bones']); st=nb*4+1
    c=H['clips']['SlashA']; print('ours',T,n,'evertail',c['len'],c['n'])
    for f in (0,c['n']//2):
        ff=round(f*(n-1)/(c['n']-1)); base=c['o']+f*st; err=[]
        for bi,bn in enumerate(H['bones'][:30]):
            e=d[base+bi*4:base+bi*4+4]/32767; o=fr[ff][bi]; err.append(min(np.linalg.norm(e-o),np.linalg.norm(e+o)))
        print('frame',f,'max err',round(max(err),3),'mean',round(float(np.mean(err)),3), [H['bones'][i] for i in np.argsort(err)[-4:]])
    print('hipY ours',hy[:3],'ev',[d[c['o']+k*st+st-1]/10000 for k in range(3)])
