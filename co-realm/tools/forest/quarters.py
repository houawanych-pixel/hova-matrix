# Cut the 24x24 Whisperwood layout into four 12x12 stage maps for Co Realm (normal move rules).
import layout as L, json
from collections import deque
N=24; g=L.grid
R=lambda p:(23-p[0],23-p[1])
Q={
 'tl':{'ox':0,'oy':0,'dawn':{'king':(1,10),'f':[(1,11),(2,11),(1,9),(2,10)]}},
 'bl':{'ox':0,'oy':12,'dawn':{'king':(1,12),'f':[(1,13),(2,12),(1,14),(2,13)]}},
}
def A(p): return (23-p[1],23-p[0])
def T(p): return (p[1],p[0])
Q['tl']['dusk']={'king':T(Q['tl']['dawn']['king']),'f':[T(p) for p in Q['tl']['dawn']['f']]}
Q['bl']['dusk']={'king':A(Q['bl']['dawn']['king']),'f':[A(p) for p in Q['bl']['dawn']['f']]}
Q['br']={'ox':12,'oy':12,'dawn':{'king':R(Q['tl']['dusk']['king']),'f':[R(p) for p in Q['tl']['dusk']['f']]},'dusk':{'king':R(Q['tl']['dawn']['king']),'f':[R(p) for p in Q['tl']['dawn']['f']]}}
Q['tr']={'ox':12,'oy':0,'dawn':{'king':R(Q['bl']['dusk']['king']),'f':[R(p) for p in Q['bl']['dusk']['f']]},'dusk':{'king':R(Q['bl']['dawn']['king']),'f':[R(p) for p in Q['bl']['dawn']['f']]}}
out={}
for name,q in Q.items():
    ox,oy=q['ox'],q['oy']
    loc=lambda p:(p[0]-ox,p[1]-oy)
    heights=[''.join(str(g[oy+y][ox+x][0]) for x in range(12)) for y in range(12)]
    blocked=[];water=[]
    for y in range(12):
        for x in range(12):
            k=g[oy+y][ox+x][1]
            if k=='block': blocked.append(f'{x},{y}')
            if k=='river': blocked.append(f'{x},{y}'); water.append(f'{x},{y}')
    # dusk must start at the top half of the screen: if dusk's king is lower than dawn's, swap sides
    d,w=q['dusk'],q['dawn']
    if loc(d['king'])[1]>loc(w['king'])[1]: d,w=w,d
    starts={'dusk':[list(loc(p)) for p in d['f']],'dawn':[list(loc(p)) for p in w['f']],'kingdusk':list(loc(d['king'])),'kingdawn':list(loc(w['king']))}
    # respawn: free squares nearest each king
    B=set(blocked)
    def near(k):
        c=sorted(((abs(x-k[0])+abs(y-k[1]),x,y) for y in range(12) for x in range(12) if f'{x},{y}' not in B and [x,y]!=list(k) and [x,y] not in starts['dusk']+starts['dawn']))
        return [[x,y] for _,x,y in c[:3]]
    respawn={'dusk':near(starts['kingdusk']),'dawn':near(starts['kingdawn'])}
    # checks: every start free, everything reachable on foot from dawn king (1 level steps)
    for p in starts['dusk']+starts['dawn']+[starts['kingdusk'],starts['kingdawn']]: assert f'{p[0]},{p[1]}' not in B,(name,p)
    H=[[int(c) for c in r] for r in heights]
    seen={tuple(starts['kingdawn'])};qq=deque(seen)
    while qq:
        x,y=qq.popleft()
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            u,v=x+dx,y+dy
            if 0<=u<12 and 0<=v<12 and f'{u},{v}' not in B and (u,v) not in seen and abs(H[v][u]-H[y][x])<=1: seen.add((u,v));qq.append((u,v))
    free=[(x,y) for y in range(12) for x in range(12) if f'{x},{y}' not in B]
    lost=[p for p in free if p not in seen]
    print(name,'free',len(free),'unreachable',lost,'dusk king',starts['kingdusk'],'dawn king',starts['kingdawn'])
    assert tuple(starts['kingdusk']) in seen
    out[name]={'heights':heights,'blocked':blocked,'water':water,'starts':starts,'respawn':respawn,'ox':ox,'oy':oy}
json.dump(out,open('quarters.json','w'),indent=1)
