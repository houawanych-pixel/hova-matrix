# The room cards. x runs right and y runs down, in quarter-inch squares on a 24 x 16 card. Doors sit in the middle of an edge,
# two squares wide, so any two cards join door to door whichever way round they lie.
from shapely.geometry import box, Polygon
from shapely.ops import unary_union
DOORS={'N':(11,0,13,2),'S':(11,14,13,16),'W':(0,7,2,9),'E':(22,7,24,9)}
THEME={'unity':dict(floor='clean_floor.png',fscale=8,tint=(70,80,96),hull=(64,86,132),hulltex='ceiling.png',wall=(206,214,226),glow=(60,190,255),lamp=(226,238,255),sheet=(36,70,150),fighter=('ships/fighters/HL_Unity_Fighter_L2','ships/fighters/HL_Unity_Fighter_L3')),
       'orion':dict(floor='imperial_floor.png',fscale=8,tint=(136,158,144),hull=(58,96,72),hulltex='imperial_mech_ceiling.png',wall=(204,214,206),glow=(60,240,130),lamp=(255,226,184),sheet=(34,96,62),fighter=('ships/fighters/HL_Orion_Fighter_L2','ships/fighters/HL_Orion_Fighter_L3')),
       'station':dict(floor='clean_floor.png',fscale=8,tint=(74,84,100),hull=(64,86,132),hulltex='ceiling.png',wall=(214,220,230),glow=(255,205,90),lamp=(255,240,220),sheet=(36,70,150),fighter=('ships/fighters/HL_Unity_Fighter_L2','ships/fighters/HL_Unity_Fighter_L3')),
       'freeport':dict(floor='clean_floor.png',fscale=8,tint=(92,90,88),hull=(132,92,58),hulltex='ceiling.png',wall=(214,210,204),glow=(255,130,40),lamp=(255,228,196),sheet=(190,96,34),fighter=('ships/fighters/HL_Liberator_Fighter_L2','ships/fighters/HL_Liberator_Fighter_L3')),
       'ship':dict(floor='imperial_floor.png',fscale=8,tint=(150,146,150),hull=(120,112,116),hulltex='imperial_mech_ceiling.png',wall=(150,150,158),glow=(255,60,48),lamp=(255,206,150)),
       'base':dict(floor='clean_floor.png',fscale=8,tint=(66,72,80),hull=(84,96,108),hulltex='ceiling.png',wall=(176,184,192),glow=(80,205,255),lamp=(214,232,255))}
def cc(x0,y0,x1,y1,c=1):
    return Polygon([(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)]) if c else box(x0,y0,x1,y1)
def bay(card,d,B=None):
    """Owner, Dec 27, 2026: no more long, skinny necks. On a wide card the room itself runs out to the door, so two rooms side by side share a wall.
    Gives where the old wall stood and how far the bay reaches either side of the door."""
    B=B or unary_union([cc(*s) for s in card['shape']]); x0,y0,x1,y1=B.bounds; ns=d in'NS'; m=12 if ns else 8
    ray=box(11,0,13,16).intersection(B).bounds if ns else box(0,7,24,9).intersection(B).bounds; e={'N':ray[1],'S':ray[3],'W':ray[0],'E':ray[2]}[d]; i=.05 if d in'NW' else -.05
    s=(box(0,e+min(i,0),24,e+max(i,0)) if ns else box(e+min(i,0),0,e+max(i,0),16)).intersection(B).bounds; h=min(m-s[0 if ns else 1],s[2 if ns else 3]-m,5 if ns else 4); return e,round(max(2.5,h),1)
def floor(card):
    P=[cc(*s) for s in card['shape']]
    if card.get('wide'):
        if card.get('tile'): P=[unary_union(P).intersection(cc(8.5,4.5,15.5,11.5,1))]
        else:
            B=unary_union(P)
            for d in card['doors']:
                e,h=bay(card,d,B); P.append({'N':lambda:box(12-h,.5,12+h,e+.6),'S':lambda:box(12-h,e-.6,12+h,15.5),'W':lambda:box(.5,8-h,e+.6,8+h),'E':lambda:box(e-.6,8-h,23.5,8+h)}[d]())
            P=[unary_union(P).intersection(box(.5,.5,23.5,15.5))]
    for d in card['doors']:                                                     # a two-square passage from the door to the room
        x0,y0,x1,y1=DOORS[d]; k=card.get('reach',{}).get(d,8) if not card.get('wide') or card.get('tile') else 1
        P.append({'N':box(11,0,13,k),'S':box(11,16-k,13,16),'W':box(0,7,k,9),'E':box(24-k,7,24,9)}[d])
    return unary_union(P)
def widen(card):
    """what stood against the old wall moves out to the new one"""
    card['wide']=1
    if card.get('tile'): return card
    B=unary_union([cc(*s) for s in card['shape']]); out=[]
    for p in card['props']:
        p=list(p); n,x,y,w,h=p[:5]
        for d in card['doors']:
            e,k=bay(card,d,B); ns=d in'NS'; m=12 if ns else 8; near={'N':y-e,'S':e-y-h,'W':x-e,'E':e-x-w}[d]; a,l=(x,w) if ns else (y,h)
            if n in FLAT or abs(near)>.4 or a+l<=m-k+.2 or a>=m+k-.2: continue
            lo,hi=(m-k+.05,m-1.35-l) if a+l/2<m else (m+1.35,m+k-.05-l)            # beside the door, never in front of it
            if hi<lo: continue
            a=min(max(a,lo),hi); t={'N':e-.5,'S':15.5-e,'W':e-.5,'E':23.5-e}[d]
            if ns: x=a; y+=-t if d=='N' else t
            else: y=a; x+=-t if d=='W' else t
            p[1],p[2]=round(x,2),round(y,2); break
        out.append(tuple(p))
    card['props']=out; return card
FLAT={'claw','way','hazard','pad','liftpad'}
from cards_ship import SHIP
try: from cards_base import BASE
except ImportError: BASE=[]
from cards_fleet import UNITY, ORION
from cards_halls import HALLS
from cards_station import STATIONS
CARDS=SHIP+BASE+UNITY+ORION+HALLS+STATIONS
for c in CARDS:                                                                 # the Imperium ship deck first; the other decks follow once the owner likes it
    if c['deck']=='ship': widen(c)

def cells(card):
    """playable squares: '.' free, '#' furniture (cover), ' ' wall"""
    from shapely import affinity
    F=floor(card); g=[[ '.' if F.intersection(box(x,y,x+1,y+1)).area>.6 else ' ' for x in range(24)] for y in range(16)]
    for p in card['props']:
        if p[0] in FLAT: continue
        n,x,y,w,h=p[:5]; r=p[5] if len(p)>5 else 0; b=box(x,y,x+w,y+h)
        if r%90: q=max(w,h),min(w,h); b=affinity.rotate(box(x+w/2-q[0]/2,y+h/2-q[1]/2,x+w/2+q[0]/2,y+h/2+q[1]/2),r)
        for j in range(16):
            for i in range(24):
                if g[j][i]=='.' and b.intersection(box(i,j,i+1,j+1)).area>.4: g[j][i]='#'
    return g
def check(card):
    g=cells(card); at={'N':(11,0),'S':(11,15),'W':(0,7),'E':(23,7)}; D=list(card['doors']); seen={at[D[0]]}; Q=list(seen)
    for x,y in Q:
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            k=(x+a,y+b)
            if 0<=k[0]<24 and 0<=k[1]<16 and k not in seen and g[k[1]][k[0]]=='.': seen.add(k); Q.append(k)
    free=sum(r.count('.') for r in g); return all(at[d] in seen for d in D),len(seen),free
if __name__=='__main__':
    for c in CARDS: print(c['id'],c['name'],check(c))
