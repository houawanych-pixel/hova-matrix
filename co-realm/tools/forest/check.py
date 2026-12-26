import layout as L, heapq, json
N=24
g=L.grid
def walk_ok(a,b):
    (x,y),(u,v)=a,b
    return g[v][u][1]!='block' and abs(g[v][u][0]-g[y][x][0])<=1
def cost(u,v): return 2 if g[v][u][1] in ('slow','river') else 1
def dist(src):
    D={src:0}; q=[(0,src)]
    while q:
        d,(x,y)=heapq.heappop(q)
        if d>D[(x,y)]: continue
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            u,v=x+dx,y+dy
            if 0<=u<N and 0<=v<N and walk_ok((x,y),(u,v)):
                nd=d+cost(u,v)
                if nd<D.get((u,v),1e9): D[(u,v)]=nd; heapq.heappush(q,(nd,(u,v)))
    return D
dawnK=(2,21); duskK=(21,2)
D=dist(dawnK)
open_cells=[(x,y) for y in range(N) for x in range(N) if g[y][x][1]!='block']
unreach=[c for c in open_cells if c not in D]
print('open',len(open_cells),'unreachable',unreach)
print('king to king cost',D[duskK])
# symmetry check
for y in range(N):
    for x in range(N):
        for (u,v) in [(N-1-x,N-1-y),(y,x),(N-1-y,N-1-x)]:
            assert g[y][x]==g[v][u],(x,y,u,v)
print('symmetry ok')
# cliffs: count cliff edges
cl=sum(1 for y in range(N) for x in range(N-1) if abs(g[y][x][0]-g[y][x+1][0])>=2)+sum(1 for y in range(N-1) for x in range(N) if abs(g[y][x][0]-g[y+1][x][0])>=2)
print('cliff edges',cl)
