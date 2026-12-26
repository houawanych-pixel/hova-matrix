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
def floor(card):
    P=[cc(*s) for s in card['shape']]
    for d in card['doors']:                                                     # a two-square passage from the door to the room
        x0,y0,x1,y1=DOORS[d]; k=card.get('reach',{}).get(d,8)
        P.append({'N':box(11,0,13,k),'S':box(11,16-k,13,16),'W':box(0,7,k,9),'E':box(24-k,7,24,9)}[d])
    return unary_union(P)
from cards_ship import SHIP
try: from cards_base import BASE
except ImportError: BASE=[]
from cards_fleet import UNITY, ORION
from cards_halls import HALLS
from cards_station import STATIONS
CARDS=SHIP+BASE+UNITY+ORION+HALLS+STATIONS

FLAT={'claw','way','hazard','pad','liftpad','hazard'}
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
