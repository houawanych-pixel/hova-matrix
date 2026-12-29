# Ship battles and the Cybermorph, 4 x 6. HL-RUL-07, HL-RUL-08, HL-ENM-08. Rules: the owner, Dec 29, 2026; the numbers marked first pass in play/battle.js
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cards import *
W=os.environ.get('HL_SITE','/home/claude/hova-matrix/homelancer-tabletop')+'/'; X=X0+38; w=650
def card(code,title,kind,pics,col,L,out):
    im=base(col); t='/tmp/_b.png'
    for p,cx,cy,q in pics: a=Image.open(W+p).convert('RGBA'); a=a.crop(a.getbbox()); a.save(t); put(im,t,cx,cy,q,q)
    d=panel(im,col); T(d,X,46,kind,M(32),col); T(d,X,88,title,B(72)); y=190
    for h,s in L: T(d,X,y,h,B(33),GOLD); y=P(d,X,y+43,s,w,29,INK,37)+15
    assert y<1090,(code,y); foot(d,code,col); return save(im,out)
c=[card('HL-RUL-07','ATTACK','Ship battle, side 1',(('duel/unity-3.webp',540,600,860),),(95,190,255),(
 ('Set it up first','Say what fires before you roll. Your cannons always fire. Missiles, a disruptor, a Super Missile or a nuke only if you call them.'),
 ('Who you can attack','Any pilot within 12 squares, once a turn, but not one who’s docked, aboard, or on your side.'),
 ('Then they answer','Turn this card over. After that you answer, for a third and last attack.'),
 ('Missiles','3d6 each. Half on a shield, all of it on the hull. Clouds and rocks halve all damage.'),
 ('Disruptor','Keep it secret until it fires. It destroys their mines. No mines? It knocks out their boost.'),
 ('Joining in','Only a pilot on the same side as one of the two.')),'battle-1'),
 card('HL-RUL-08','ANSWER','Ship battle, side 2',(('play/art/mech-unity3.webp',540,600,1000),),(92,230,140),(
 ('Drop mines, then one move','One mine destroys two missiles, or one Super Missile.'),
 ('Dodge, once a turn','Roll a 4 or more and every cannon misses.'),
 ('Boost','You get away from everything. It uses a battery: 1,000, 3,000, then 6,000 credits.'),
 ('Mech','Turn once a turn and fire straight back: 2d8, 3d8 or 4d8 by its mark. It can’t dodge or boost until it’s a ship again.'),
 ('Wings','At half your hull you lose one, at a quarter the other. Its weapon goes, and so does the mech’s arm.'),
 ('Each turn','You get back 5, 6 or 8 shield and 1, 2 or 3 hull, by your ship’s mark.')),'battle-2'),
 card('HL-ENM-08','CYBERMORPH','Hunts everybody',(('markers/cybermorph.webp',330,330,520),('play/art/mech-cybermorph2.webp',660,740,800)),(230,150,255),(
 ('When it comes','From round 3, roll a D8 each round. On a 1, put it at the edge of the board. One at a time, two from round 10.'),
 ('It hunts','It flies 10 squares a round toward the nearest pilot who isn’t docked, and attacks within 12. Then it rests for 3 rounds.'),
 ('Shield 30, hull 60','Fires 2d8 and three missiles. It has 24 missiles and one disruptor, and no mines or boosts.'),
 ('It turns too','Once a turn it can turn into a mech and fire back, like any pilot.'),
 ('Destroy it','3,000 credits and a point.')),'battle-3')]
c[0].save(OUT+'/battle-cards.pdf',save_all=True,append_images=c[1:],resolution=300,quality=93); c[0].resize((600,400),Image.LANCZOS).save(OUT+'/battle-cards.webp',quality=86)
s=Image.new('RGB',(900,1820)); [s.paste(i.resize((900,600),Image.LANCZOS),(0,k*610)) for k,i in enumerate(c)]; s.save('/tmp/bc.jpg',quality=90)
