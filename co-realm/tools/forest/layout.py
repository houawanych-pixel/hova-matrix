# Co Realm Whisperwood forest stage layout: 24x24, symmetric under R (point), T (transpose), A (anti-diagonal)
import json
N=24
def canon(x,y):
    c=[(x,y),(N-1-x,N-1-y),(y,x),(N-1-y,N-1-x)]
    # left wedge: x<=y and x+y<=N-1
    for a,b in c:
        if a<=b and a+b<=N-1: return (a,b)
    return (x,y)
# features drawn in the left wedge only
B=set()      # blocked (big trees, boulders)
SLOW=set()   # thick undergrowth / thickets (walkers stop)
for y in range(N): B.add((0,y))   # border wall of trees/cliff (mirrors to all 4 edges)
B|={(1,1),(1,2),(2,2),(1,3)}      # rocks where the river leaves the map
B|={(1,7),(1,8)}                  # rock spur from the border
B|={(4,9),(5,9)}                  # old oak pair
B|={(8,12),(8,13)}                # big tree by the bank
B|={(2,17)}                       # boulder below the ledge
SLOW|={(2,10),(3,10),(3,11),(6,13),(7,14),(6,14),(1,16),(9,14),(3,6),(4,6),(2,6)}
H={}
def height(x,y):
    d=y-x
    if d<=1: return 0                 # river bed / centre clearing
    if d<=3: return 0 if d==2 else 1  # low bank, then up to the forest floor
    return 1
LEDGE={(2,13),(3,13),(4,13),(2,14),(3,14),(4,14),(3,12),(4,12)}  # high ground, level 3
RAMP={(5,14)}  # level 2 step up onto the ledge
def tile(x,y):
    cx,cy=canon(x,y)
    h=height(cx,cy)
    if (cx,cy) in LEDGE: h=3
    if (cx,cy) in RAMP: h=2
    river = (cy-cx)<=1
    centre = ((x-11.5)**2+(y-11.5)**2)**.5<=3.3
    ford = river and 4<=cx<=6 and cy<=7
    kind='floor'
    if (cx,cy) in B: kind='block'
    elif (cx,cy) in SLOW: kind='slow'
    elif river and not centre and not ford: kind='river'
    elif river and ford: kind='ford'
    elif centre: kind='clearing'
    return h,kind
grid=[[tile(x,y) for x in range(N)] for y in range(N)]
heights=[''.join(str(grid[y][x][0]) for x in range(N)) for y in range(N)]
blocked=[f'{x},{y}' for y in range(N) for x in range(N) if grid[y][x][1]=='block']
slow=[f'{x},{y}' for y in range(N) for x in range(N) if grid[y][x][1] in ('slow','river')]
river=[f'{x},{y}' for y in range(N) for x in range(N) if grid[y][x][1] in ('river','ford','clearing') and (min(abs(y-x),9)<=1)]
CH={'floor':'.','block':'#','slow':'t','river':'~','ford':'=','clearing':'o'}
if __name__=='__main__':
    for y in range(N): print(''.join(CH[grid[y][x][1]] for x in range(N)),'  ',heights[y])
