# The search pile, the rewards and the how-to card: 4 x 6 in, 300 dpi, same look as the bounty and status cards.
import sys,os; A=os.path.dirname(os.path.abspath(__file__)); B0=os.environ.get('HL_CARDS','/home/claude/tabletop/bounty'); sys.path.insert(0,B0)
import cards as K; from cards import *; A=os.path.dirname(os.path.abspath(__file__))
OUTR=A+'/out'; W=640; X=X0+38; PU=(180,110,255); YE=(255,212,64); GR=(92,230,140); CYN=(95,215,255); RE=(255,96,88); GY=(170,186,206); OR=(255,150,60)
def one(code,title,kind,pic,col,rule,sub=None):
    im=base(col); a=Image.open(f'{A}/items/{pic}.png'); a=a.crop(a.getbbox()); t=f'/tmp/_{pic}.png'; a.save(t); put(im,t,540,640,820,760); d=panel(im,col); T(d,X,60,kind,M(34),col)
    y=110; s=92 if len(title)<13 else 74; l=''
    for w in title.split():
        q=(l+' '+w).strip()
        if d.textlength(q,font=B(s))>W*S: T(d,X,y,l,B(s)); y+=s*1.06; l=w
        else: l=q
    T(d,X,y,l,B(s)); y+=s+44; y=P(d,X,y,rule,W,40,INK,54)
    if sub: y=P(d,X,y+22,sub,W,32,MUT,43)
    assert y<1060,(code,y); foot(d,code,col); return fin(im,code)
def fin(im,code): im=im.resize((1800,1200),Image.LANCZOS); im.save(f'{OUTR}/{code}.png',dpi=(300,300)); return im
GM='/home/claude/houawanych-pixel/homelancer-digital/assets/crew_standees/'
CH='/home/claude/houawanych-pixel/homelancer-digital/assets/characters/'
def pic(art):                                                                   # a standee, or a full-body character from the game's roster
    if '/' not in art: return GM+art+'.png'
    a=Image.open(CH+art+'_full.webp').convert('RGBA'); al=a.split()[3].point(lambda v:0 if v<24 else v); a.putalpha(al); a=a.crop(al.getbbox()).resize((lambda b:((b[2]-b[0])*2,(b[3]-b[1])*2))(al.getbbox()),Image.LANCZOS); t='/tmp/_foe.png'; a.save(t); return t
def rank(im,life):                                                              # the owner's four ranks: C, B, A, S
    r='C' if life<30 else 'B' if life<40 else 'A' if life<50 else 'S'; c={'C':(96,190,255),'B':(92,230,140),'A':(255,170,70),'S':(255,84,84)}[r]; d=ImageDraw.Draw(im); d.rounded_rectangle([44*S,44*S,224*S,224*S],26*S,outline=c,width=9*S,fill=(9,20,38)); T(d,134,134,r,B(128),c,'mm')
def foe(code,name,art,life,run,hit,mech=False,boss=False,RE=RE):
    im=base(RE if RE!=(255,96,88) else (255,70,60),True); put(im,pic(art),540,600,1000,1150 if not mech else 1080); d=panel(im,RE); T(d,X,56,'S rank, boss' if boss or life>=50 and not mech else 'Enemy, MECH rooms' if mech else 'Soldier, '+('C' if life<30 else 'B' if life<40 else 'A')+' rank',M(34),RE); s=92 if len(name)<12 else 76
    if not mech: rank(im,life)
    while d.textlength(name,font=B(s))>W*S: s-=2
    T(d,X,104,name,B(s)); y=104+s+40
    T(d,X,y,'Life',M(34),MUT); T(d,X+W,y-14,str(life),B(110),YE,'ra'); y+=128
    T(d,X,y,'Take it out' if mech else 'Take them out',M(34),YE); y=P(d,X,y+46,'Your mech does 30 with each ammo card. Play enough to match its life.' if mech else 'Play ammo cards until your weapon matches their life.',W,33,INK,44)+22
    T(d,X,y,'Get away',M(34),CYN); y=P(d,X,y+46,'You can’t. Fall back instead.' if boss else 'Free. Your mech is quicker.' if mech else f'Play {run} ammo card{"s" if run>1 else ""} and go back the way you came.',W,33,INK,44)+22
    T(d,X,y,'Fall back',M(34),RE); y=P(d,X,y+46,f'Lose {hit} {"lives" if hit>1 else "life"} and go back the way you came.',W,33,INK,44)+22
    y=P(d,X,y,'Mission above your rank? '+('30' if mech else '10')+' more life for each rank.',W,29,MUT,38); assert y<1070,(name,y); foot(d,code,RE); return fin(im,code)
def howto():
    im=base(CYN,False); d=ImageDraw.Draw(im); T(d,60,40,'BOARDING',B(88)); T(d,64,142,'Lay the rooms like dominoes. Count your ammo.',M(33),CYN)
    def col(x,y,L):
        for h,t in L: T(d,x,y,h,B(32),YE); y=P(d,x,y+39,t,800,27,INK,34)+11
        return y
    a=col(64,204,(('Pack','You carry 8 slots. Start with the Shell SMG, five ammo, a care kit and a grenade. The rest waits in your ship: the Gunnar Rifle (two slots), four ammo, two care kits and a grenade. Swap any time you’re back in the start room. On High missions your ship pulls away once you leave it.'),
        ('The deck','Start card down. Shuffle two rooms with three or more doors and one GUARDS room on top. Under them, two more GUARDS rooms, two rooms with two doors, the Armory, the SAFE, the BOSS and your job’s purple room.'),
        ('Your turn','Walk anywhere that’s clear. Then one action: open a door, search a room, or do the job. A room card goes any way that fits. If it can’t fit, or would shut your last open door, draw again. No doors left? The lift in the start room goes to the next card.')))
    b=col(935,204,(('Fights','A GUARDS room or an alarm: draw an enemy. MECH rooms use the mech enemies, and you fight in your mech. Elsewhere you’re on foot. Take it out, get away, or fall back. You have 4 lives.'),('Weapons','Sidearm: 10 for each ammo card. Shell SMG: 10 each, plus 10. Gunnar Rifle: 20 each. Rail Rifle: 30 each. Use one at a time. A grenade does 30, on foot.'),
        ('Key cards','The first guards you take out drop yellow, then orange, then red. The boss drops purple. A guard you ran from keeps the key.'),('Search','Each room once. No room in your pack? Leave a card in the room. The Medbay and Clinic have a care kit. The Armory has three ammo and a grenade.'),('Finish','Do the job behind the purple door, then get back to the green door. Die and you get no pay.')))
    k=[(YE,'Yellow','Armory'),(OR,'Orange','Safe'),((255,60,60),'Red','Boss'),(PU,'Purple','Your job')]
    for i,(c,n,t) in enumerate(k): x=64+i*205; d.rounded_rectangle([x*S,1066*S,(x+190)*S,1150*S],12*S,fill=c); T(d,x+95,1092,n,B(31),(10,12,18),'mm'); T(d,x+95,1127,t,M(25),(10,12,18),'mm')
    assert a<1060 and b<1085,(a,b); T(d,1760,1128,'HOMELANCER',B(34),INK,'rs'); T(d,1760,1160,'homelancergame.com',M(23),CYN,'rs'); T(d,935,1160,'HL-RUL-02',M(23),MUT,'ls'); return fin(im,'HL-RUL-02')
def amm(c,k): return one(c,'Ammo',k,'ammo',CYN,'Play it to fire. Your weapon says how much each card does.','Takes one slot.')
def car(c,k): return one(c,'Care Kit',k,'care',GR,'Gives back one life. Use it any time.','Takes one slot.')
def gre(c,k): return one(c,'Stun Grenade',k,'grenade',CYN,'Does 30, on foot. Add ammo if you need more. Then it’s gone.','Takes one slot.')
C=[howto(),one('HL-WPN-01','Shell SMG','Weapon','smg',OR,'10 for each ammo card, plus 10 on the total.','Takes one slot.'),one('HL-WPN-02','Gunnar Rifle','Weapon','gun',OR,'20 for each ammo card.','Takes two slots.')]
G=[amm('HL-AMM-01','Your gear')]*9+[car('HL-CAR-01','Your gear')]*3+[gre('HL-GRE-01','Your gear')]*2
SR=[amm('HL-SRC-03','Search')]*7+[car('HL-SRC-04','Search')]*2+[gre('HL-SRC-05','Search'),one('HL-SRC-01','Triangle Piece','Search','triangle',PU,'Opens the safe with the circle piece.','Takes one slot.'),one('HL-SRC-02','Circle Piece','Search','circle',PU,'Opens the safe with the triangle piece.','Takes one slot.'),one('HL-SRC-06','500 Credits','Search','credits',YE,'Yours to keep if you get out.'),one('HL-SRC-07','Alarm','Search','alarm',RE,'Draw an enemy. It’s here now.','It has no key card.'),one('HL-SRC-07','Alarm','Search','alarm',RE,'Draw an enemy. It’s here now.','It has no key card.'),one('HL-SRC-08','Nothing Here','Search','empty',GY,'The locker is empty.')]
RW=[one('HL-REW-01','Rail Rifle','Reward','rifle',OR,'30 for each ammo card.','Takes no slots.'),one('HL-REW-02','Breaching Charge','Reward','charge',RE,'Opens one locked door without its key. Then it’s gone.','Takes one slot.'),one('HL-REW-03','Shield Belt','Reward','belt',CYN,'Two more lives.','Takes no slots.')]
E={'sergeant':foe('HL-ENM-01','Sergeant','imperium_sergeant',20,1,1),'officer':foe('HL-ENM-02','Officer','imperium_officer_m',30,1,1),'zealot':foe('HL-ENM-03','Zealot','imperium_zealot',40,1,1),'warlord':foe('HL-ENM-04','Warlord','imperium_warlord',50,2,2),
 'mech1':foe('HL-ENM-05','Imperium Mech 1','mech_imperium_l1',30,0,1,True),'mech2':foe('HL-ENM-06','Imperium Mech 2','mech_imperium_l2',60,0,1,True),'mech3':foe('HL-ENM-07','Imperium Mech 3','mech_imperium_l3',90,0,2,True),'captain':foe('HL-BOS-01','Captain','imperium_captain',60,0,2,False,True),'highlord':foe('HL-BOS-02','High Lord','imperium_highlord',70,0,2,False,True)}
UB,OG=(110,170,255),(80,225,150)
def side(p,f,n,col,R,boss):                                                     # one ship's crew: names and ranks from the game's roster, same total strength as the Imperium's
    o={}
    for i,(k,nm,art,life,run,hit,c) in enumerate(R): o[f'{f}-{k}']=(foe(f'HL-{p}EN-0{i+1}',nm,f'{f}/{f}_{art}',life,run,hit,RE=col),c)
    for l,(life,hit,c) in enumerate(((30,1,3),(60,1,3),(90,2,2))): o[f'{f}-mech{l+1}']=(foe(f'HL-{p}EN-0{l+6}',f'{n} Mech {l+1}',f'mech_{f}_l{l+1}',life,0,hit,True,RE=col),c)
    o[f'{f}-boss']=(foe(f'HL-{p}BO-01',boss[0],f'{f}/{f}_{boss[1]}',60,0,2,False,True,RE=col),1); return o
UE=side('U','unity','Unity',UB,(('trooper','Alliance Trooper','01_trooper',20,1,1,4),('mira','Mira Dane','02_mira',30,1,1,1),('rowan','Rowan Hale','03_rowan',40,1,1,1),('guard','Unity Elite Guard','05_elite_guard',40,1,1,2),('selene','Selene Ward','04_selene',50,2,2,1)),('Commander Elara Voss','06_elara'))
OE=side('O','orion','Orion',OG,(('trooper','Orion Survey Trooper','01_survey_trooper',20,1,1,4),('ryan','Ryan Solace','02_ryan',30,1,1,1),('syra','Syra N’Tel','03_syra',40,1,1,1),('guard','Orion Vanguard','05_vanguard',40,1,1,2),('korvax','Korvax','04_korvax',50,2,2,1)),('Admiral Caleb Rynn','06_caleb'))
EN=[E[k] for k,n in(('sergeant',3),('officer',3),('zealot',2),('warlord',1),('mech1',3),('mech2',3),('mech3',2),('captain',1),('highlord',1)) for _ in range(n)]
if __name__=='__main__':
    al=C+G+SR+RW+EN; print(len(al),'cards'); al[0].save(A+'/boarding-extras.pdf',save_all=True,append_images=al[1:],resolution=300,quality=88)
    for n,X_ in(('unity',UE),('orion',OE)): L=[c for c,k in X_.values() for _ in range(k)]; print(n,len(L)); L[0].save(f'{A}/crew-{n}.pdf',save_all=True,append_images=L[1:],resolution=300,quality=88)
    if len(sys.argv)>1:                                                         # small faces for the site
        for k,im in {'ammo':G[0],'care':G[9],'grenade':G[12],'smg':C[1],'gun':C[2],'triangle':SR[10],'circle':SR[11],'credits':SR[12],'alarm':SR[13],'empty':SR[15],'rifle':RW[0],'charge':RW[1],'belt':RW[2],**E,**{k:v[0] for k,v in{**UE,**OE}.items()}}.items(): im.resize((750,500),Image.LANCZOS).save(f'{sys.argv[1]}/rooms/c-{k}.webp',quality=80,method=6)
    u=[C[0],C[1],C[2],G[0],*E.values(),SR[13],G[12],RW[0]]; s=Image.new('RGB',(4*560,4*378),(20,22,28))
    for i,c in enumerate(u): s.paste(c.resize((552,368),Image.LANCZOS),(4+i%4*560,5+i//4*378))
    s.save('/tmp/ic.jpg',quality=90)
    u=[v[0] for v in[*UE.values(),*OE.values()]]; s=Image.new('RGB',(4*560,5*378),(20,22,28))
    for i,c in enumerate(u): s.paste(c.resize((552,368),Image.LANCZOS),(4+i%4*560,5+i//4*378))
    s.save('/tmp/crew.jpg',quality=88)
