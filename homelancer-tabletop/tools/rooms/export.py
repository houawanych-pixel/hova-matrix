# Write rooms/cards.js for the site: every card's doors, kind and squares.
import json,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import layouts as L
o=[dict(id=c['id'],deck=c['deck'],name=c['name'],kind=c['kind'],doors=c['doors'],cells=[''.join(r) for r in(L.cells(c) if not c.get('tile') else [q[8:16] for q in L.cells(c)[4:12]])],**{k:1 for k in('guard','kitroom','mech','tile') if c.get(k)},**({'svc':c['svc']} if c.get('svc') else {})) for c in L.CARDS]
open(sys.argv[1],'w').write('// Made by tools/rooms/export.py from layouts.py. "." is floor, "#" is furniture, " " is wall.\nwindow.ROOM_CARDS = '+json.dumps(o,separators=(',',':')).replace('},{"id"','},\n{"id"')+';\nif (typeof module !== "undefined") module.exports = window.ROOM_CARDS;\n')
