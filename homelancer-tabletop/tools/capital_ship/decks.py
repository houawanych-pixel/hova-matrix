"""Imperium Capital Ship: the game's five traced decks (plan_<deck>.json, metres) snapped to a quarter-inch board.
48 x 24 squares = 12 x 6 in = three 4 x 6 cards per deck, one scale and one origin for all, so lifts line up."""
import json, collections, heapq
from shapely.geometry import shape, box, Point
SRC='/home/claude/houawanych-pixel/homelancer-digital/tools/trace/fleet_imperium_capital/decks_v2/plan_%s.json'
M=14.0; Y0=-48.0; C,Rw=48,24
DECKS=[('upper2','UPPER DECK 2'),('upper','UPPER DECK'),('main','MAIN DECK'),('lower','LOWER DECK'),('lower2','LOWER DECK 2')]
# names: the owner's dungeon route map (dungeon_route_map_v3), then the game's own labels
NAMES={'upper2':{0:'ENGINE ROOM',1:'ENGINE ROOM',4:'COMMAND BRIDGE',11:'OPERATIONS CENTER',10:'MEDICAL BAY',14:'BRIEFING ROOM',15:'WARDROOM',20:'CREW QUARTERS'},
 'upper':{3:'GALLEY',4:'BRIEFING ROOM',5:'MESS HALL',7:'ARMORY',8:'CREW QUARTERS',9:'COMMS ROOM'},
 'main':{0:'MECH HALL',1:'HANGAR BAY',2:'THRONE HALL',3:'MECH HALL',4:'MECH HALL',5:'BOARDING BAY',41:'STAGING BAY'},
 'lower':{0:'VEHICLE BAY',1:'CARGO HOLD',2:'MECH HALL',3:'MECH HALL',4:'MECH HALL',7:'DETENTION BLOCK',8:'DETENTION BLOCK',27:'REACTOR RING'},
 'lower2':{0:'LAUNCH BAY',2:'CARGO HOLD',3:'MAGAZINE',24:'GENERATOR ROOM',**{i:'ESCAPE POD' for i in range(6,14)}}}
KEY={('main',2):'R',('lower',7):'Y',('lower',8):'Y',('lower2',24):'O'}
START=('main',5); EXIT=('lower2',0)
def cellbox(c,r): x1=(12-r)*M; return box(x1-M,Y0+c*M,x1,Y0+c*M+M)
def build(n):
    d=json.load(open(SRC%n)); ids=[int(r['id'].split('_')[1]) for r in d['rooms']]
    P={i:shape(r['poly']).buffer(0) for i,r in zip(ids,d['rooms'])}; K={i:r['kind'] for i,r in zip(ids,d['rooms'])}
    byi=ids
    mir={}
    for i in ids:
        c=P[i].centroid; mir[i]=min((j for j in ids if K[j]==K[i]),key=lambda j:abs(P[j].centroid.x+c.x)+abs(P[j].centroid.y-c.y)+abs(P[j].area-P[i].area)/50)
    ov={}
    for i in ids:
        x0,y0,x1,y1=P[i].bounds
        for c in range(max(0,int((y0-Y0)//M)),min(C,int((y1-Y0)//M)+1)):
            for r in range(Rw):
                a=P[i].intersection(cellbox(c,r)).area/M/M
                if a>.02: ov[i,c,r]=a
    G={}
    lifts={i for i in ids if K[i]=='lift'}
    LC={}
    for i in lifts:                                                   # every lift: the same 2 x 2 squares on every deck
        nm=d['lifts'][str(i)][-1]; LC[i]=nm
        c0={'A':27,'B':27,'C':18,'D':18}[nm]; r0={'B':6,'A':16,'D':8,'C':14}[nm]
        for c in(c0,c0+1):
            for r in(r0,r0+1): G[c,r]=i
    top={}
    for c in range(C):
        for r in range(12):
            if (c,r) in G: continue
            best=None
            for i in ids:
                a=ov.get((i,c,r),0)
                if i in lifts or a<(.22 if K[i]=='hall' else .33): continue
                s=a*(1.9 if K[i]=='hall' else 1)
                if best is None or s>best[0]: best=(s,i)
            if best: G[c,r]=best[1]
    for (c,r),i in list(G.items()):
        if r<12 and i not in lifts: 
            j=mir[i]
            if P[i].centroid.x<-1: G[c,r]=mir[i]; j=i                  # (a square over the middle line keeps its own side's room)
            G.setdefault((c,23-r),j) if (c,23-r) in G else G.__setitem__((c,23-r),j)
    for c in range(C):                                                # nothing on the outer row: every wall is printed whole
        for q in((c,0),(c,23)): G.pop(q,None)
    def comps(i):
        left={q for q in G if G[q]==i}; out=[]
        while left:
            s=left.pop(); st=[s]; k={s}
            while st:
                c,r=st.pop()
                for q in((c+1,r),(c-1,r),(c,r+1),(c,r-1)):
                    if q in left: left.remove(q); st.append(q); k.add(q)
            out.append(k)
        return sorted(out,key=len,reverse=True)
    for i in ids:                                                     # halls stay in one piece; a stray square of a room goes back
        k=comps(i)
        while len(k)>1 and K[i]=='hall':
            pq=[(0,q,[]) for q in k[0]]; heapq.heapify(pq); seen=set(); done=False
            goal=set().union(*k[1:])
            while pq:
                w,q,path=heapq.heappop(pq)
                if q in seen: continue
                seen.add(q)
                if q in goal:
                    for t in path+[q]: G[t]=i
                    done=True; break
                c,r=q
                for t in((c+1,r),(c-1,r),(c,r+1),(c,r-1)):
                    if ov.get((i,)+t,0)>.02 and G.get(t) not in lifts: heapq.heappush(pq,(w+(0.01 if G.get(t)==i else 1.2-ov[(i,)+t]),t,path+[q]))
            if not done: break
            k=comps(i)
        if K[i]!='hall':
            for s in comps(i)[1:]:
                for q in s: del G[q]
    doors={}
    dead={i for i in ids if i not in G.values()}
    def edges(a,b):
        out=[]
        for (c,r),i in G.items():
            if i!=a: continue
            for q in((c+1,r),(c-1,r),(c,r+1),(c,r-1)):
                if G.get(q)==b: out.append(((c,r),q))
        return out
    def mid(e): (c,r),(c2,r2)=e; return ((c+c2+1)/2,(r+r2+1)/2)
    miss=[]
    for D in d['doors']:
        a,b=byi[D['rooms'][0]],byi[D['rooms'][1]]
        if a in dead or b in dead: continue
        ax,ay=D['at']; bc,br=(ay-Y0)/M,12-ax/M
        E=edges(a,b)
        if not E: miss.append((a,b)); continue
        E.sort(key=lambda e:(round(abs(mid(e)[0]-bc)+abs(mid(e)[1]-br),3),mid(e)))
        take=E[:2] if abs(ax)<1 and D['w']>=8 and len(E)>1 else E[:1]
        for e in take: doors[tuple(sorted(e))]=tuple(sorted((a,b)))
    return dict(n=n,G=G,K=K,P=P,doors=doors,LC=LC,miss=miss,dead=dead,ids=ids,edges=edges,comps=comps,mir=mir,plan=d)
def reach(B,have=0,start=START):
    """rooms you can get to with key level `have` (Y1 O2 R3; a higher card opens the lower doors), lifts joining decks"""
    lv={'Y':1,'O':2,'R':3}; seen={start}; st=[start]
    while st:
        n,i=st.pop(); b=B[n]; nx=[]
        for (a,c) in set(b['doors'].values()):
            if i in(a,c): nx.append((n,c if i==a else a))
        if i in b['LC']: nx+=[(m,j) for m in B for j,l in B[m]['LC'].items() if l==b['LC'][i]]
        for q in nx:
            if q in seen or lv.get(KEY.get(q),0)>have: continue
            seen.add(q); st.append(q)
    return seen
if __name__=='__main__':
    B={n:build(n) for n,_ in DECKS}; ch='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOP'
    for n,b in B.items():
        print('==',n,'no shared edge for doors:',b['miss'],'dropped:',sorted(b['dead']),'split:',[i for i in b['ids'] if len(b['comps'](i))>1])
        for r in range(24): print(''.join(ch[b['G'][c,r]] if (c,r) in b['G'] else '.' for c in range(48)))
    for k in range(4):
        s=reach(B,k); print('key',k,{n:[i for i in b['ids'] if i not in b['dead'] and (n,i) not in s] for n,b in B.items()})
