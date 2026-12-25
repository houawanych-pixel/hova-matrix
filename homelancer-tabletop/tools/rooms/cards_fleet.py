# The Unity and Orion capital ships: the same class layout as the Imperium ship, reskinned (Bible, Dec 14, 2026: "7 class layouts, reskinned for each of the factions").
# Room names come from the Unity capital ship plan in the game. Colours come from the Bible's faction style guide.
import copy
from cards_ship import SHIP
NAMES={'S07':'Engineering Deck','S09':'Crew Quarters','S11':'Sensors Suite','S20':'CIC'}
def fleet(deck,letter):
    out=[]
    for c in SHIP:
        d=copy.deepcopy(c); d['id']=letter+c['id'][1:]; d['deck']=deck; d['name']=NAMES.get(c['id'],c['name'])
        if d.get('floor')!='imperial_mech_floor.png': d.pop('tint',None)
        if c.get('glow')==(255,60,40): d.pop('glow',None)
        out.append(d)
    return out
UNITY=fleet('unity','U'); ORION=fleet('orion','O')
