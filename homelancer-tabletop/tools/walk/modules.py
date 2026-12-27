# Every room card as data, so any game can build the same room: python3 modules.py <out.json>   (run with HL_ROOMS pointing at tools/rooms)
import sys, os, json
sys.path.insert(0, os.environ.get('HL_ROOMS', os.path.dirname(os.path.abspath(__file__)) + '/../rooms'))
import layouts as L
MECH = {c['id'] for c in json.loads(open(os.path.dirname(os.path.abspath(__file__)) + '/../../rooms/cards.js').read().split('window.ROOM_CARDS = ')[1].split(';\n')[0].rstrip().rstrip(';')) if c.get('mech')}
KEY = {'Y': 'yellow', 'O': 'orange', 'R': 'red', 'P': 'purple', 'plain': None, 'start': 'exit'}; GOAL = {'destroy': 'destroy the generator', 'rescue': 'free the hostage', 'capture': 'capture the target', 'loot': 'armory', 'safe': 'safe', 'boss': 'boss', 'start': 'way in and out'}
AT = {'N': (12, 0, 0), 'E': (24, 8, 90), 'S': (12, 16, 180), 'W': (0, 8, 270)}; out = []
for c in L.CARDS:
    m = c['id'] in MECH; F = L.floor(c); g = L.cells(c); room = [round(v, 2) for v in F.bounds]
    out.append(dict(id=c['id'], name=c['name'], category=c['kind'], model=f"walk/rooms/{c['id']}.gltf" if os.path.exists(os.path.dirname(os.path.abspath(__file__)) + f"/../../walk/rooms/{c['id']}.gltf") else None, faction_set=c['deck'], art=f"rooms/{c['id']}.webp", size=[24, 16], wall_height=5.2 if m else 2.3, ceiling='flat, at wall height',
        floor=[[round(x, 2), round(y, 2)] for x, y in list(F.exterior.coords)[:-1]], walls='pulled straight up from the floor outline, except where a door is',
        doors=[dict(side=d, at=AT[d][:2], turn=AT[d][2], width=2, height=1.55, key=KEY.get(k)) for d, k in c['doors'].items()],
        furniture=[dict(kind=p[0], x=p[1], y=p[2], w=p[3], h=p[4], turn=p[5] if len(p) > 5 else 0) for p in c['props']], lights=[dict(x=l[0], y=l[1], color=l[2] if len(l) > 2 else L.THEME[c['deck']]['lamp'], power=l[3] if len(l) > 3 else 90) for l in c.get('lamps', [])],
        walkable=[''.join(r) for r in g], pilot=True, mech=m, objective=GOAL.get(c['kind']), objective_at=[round((room[0] + room[2]) / 2, 1), round((room[1] + room[3]) / 2, 1)] if c['kind'] in GOAL else None))
json.dump(dict(about='Homelancer room modules. One unit is one quarter-inch square on the card, 1.5 meters in 3D. x runs right, y runs down. Doors sit in the middle of an edge, two units wide, so any two rooms join whichever way they are turned. model is the finished 3D piece: its own middle is the middle of the card at x 12, y 8, and its textures are in walk/rooms/tex. Rooms without one still have the old narrow doorways. In walkable, "." is floor, "#" is furniture, " " is wall.', status='First pass, not yet approved: wall heights, door height and the 1.5 meter scale.', rooms=out), open(sys.argv[1], 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(out), 'rooms,', sum(r['mech'] for r in out), 'for mechs,', os.path.getsize(sys.argv[1]) // 1024, 'KB')
