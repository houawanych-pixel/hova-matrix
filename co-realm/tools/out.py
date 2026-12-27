import json,numpy as np,sys; sys.path.insert(0,'.')
from gl import *; from bake import INV
H=json.load(open('/home/claude/hova-matrix/evertail/play/a/clips.json')); bones=H['bones']
sj,sb=load('/tmp/ual2/ual2.glb'); sn=[n['name'] for n in sj['nodes']]; P=sn.index('pelvis')
out={'bones':bones,'hip':H['hip'],'clips':{}}; data=[]
for src,name,loop in [('ClimbUp_1m','Climb_Loop',1)]:
    ch=anim(sj,sb,src); L=max(tr[0][-1] for tr in ch.values()); n=int(round(L*24))+1; o=len(data)
    for f in range(n):
        t=L*f/(n-1)
        for bn in bones:
            q=None
            if bn in INV and INV[bn] in sn:
                si=sn.index(INV[bn]); tr=ch.get((si,'rotation')); q=sample(tr,t) if tr else np.array(sj['nodes'][si].get('rotation',[0,0,0,1]))
            else: q=np.array([0,0,0,1.])
            q=q/np.linalg.norm(q); data.extend(np.round(q*32767).astype(int).tolist())
        hy=sample(ch[(P,'translation')],t)[2]; data.append(int(round(hy*10000)))
    out['clips'][name]={'len':round(L,4),'n':n,'loop':loop,'hit':0,'o':o}
    missing=[b for b in bones if not (b in INV and INV[b] in sn)]
    print(name,L,n,'unmapped',missing)
np.array(data,dtype='<i2').tofile('/home/claude/hova-matrix/co-realm/play/roam/clips_extra.bin'); json.dump(out,open('/home/claude/hova-matrix/co-realm/play/roam/clips_extra.json','w'))
