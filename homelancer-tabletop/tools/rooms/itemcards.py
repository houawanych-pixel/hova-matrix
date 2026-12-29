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
def foe(code,name,art,life,run,hit,mech=False,boss=False,RE=RE,beast=False):
    im=base(RE if RE!=(255,96,88) else (255,70,60),True)
    if beast: a=Image.open(art); a=a.crop(a.getbbox()); a.save('/tmp/_bio.png'); put(im,'/tmp/_bio.png',540,620,1020,1000)
    else: put(im,pic(art),540,600,1000,1150 if not mech else 1080)
    d=panel(im,RE); T(d,X,56,('Bio Lab, S rank' if beast==1 else 'Bio Weapon, S rank') if beast else 'S rank, boss' if boss or life>=50 and not mech else 'Enemy, MECH rooms' if mech else 'Soldier, '+('C' if life<30 else 'B' if life<40 else 'A')+' rank',M(34),RE); s=92 if len(name)<12 else 76
    if not mech: rank(im,life)
    while d.textlength(name,font=B(s))>W*S: s-=2
    T(d,X,104,name,B(s)); y=104+s+40
    T(d,X,y,'Life',M(34),MUT); T(d,X+W,y-14,str(life),B(110),YE,'ra'); y+=128
    T(d,X,y,'Fire your laser',M(34),YE); y=P(d,X,y+46,('Roll the die, times 30, in your mech.' if mech else 'Roll the die, times ten.')+(' Still standing? It hits you: lose 2 lives.' if beast else f' Match their life and it’s over. Still standing? They hit you: lose {hit} {"lives" if hit>1 else "life"}. The damage stays.'),W,33,INK,44)+22
    if not mech: T(d,X,y,'Heavy weapons',M(34),OR); y=P(d,X,y+46,'A rocket does 50, a grenade 30. No roll, and no hit back.',W,33,INK,44)+22
    T(d,X,y,'Back out',M(34),CYN); y=P(d,X,y+46,f'Lose {hit} lives, and it hunts you'+{1:', in its second form.',2:', in its third form.',3:'. It keeps its damage.'}[int(beast)] if beast else f'Lose {hit} {"lives" if hit>1 else "life"}. They heal.' if boss else 'Free, but they heal.',W,33,INK,44)+22
    if beast and beast>1: T(d,X,y,'The hunt',M(34),RE); y=P(d,X,y+46,f'It holds still for a turn. Then it moves {int(beast)} rooms or halls toward you at the end of your turns.',W,33,INK,44)+22
    if not(beast and beast>1): y=P(d,X,y,'Mission above your rank? '+('30' if mech else '10')+' more life for each rank.',W,29,MUT,38)
    assert y<1075,(name,y); foot(d,code,RE); return fin(im,code)
def howto():
    im=base(CYN,False); d=ImageDraw.Draw(im); T(d,60,40,'BOARDING',B(88)); T(d,64,142,'Ships and facilities are the dungeons. Go in, do the job, get out.',M(33),CYN)
    def col(x,y,L):
        for h,t in L: T(d,x,y,h,B(34),YE); y=P(d,x,y+43,t,800,29,INK,38)+15
        return y
    a=col(64,204,(('Your turn','Walk anywhere you’ve been: move room by room, don’t count squares. Halls are free. One new room a turn, and everything in it is free.'),
        ('The colors','You start in yellow, with the yellow key card. Roll its halls, then draw its rooms: a guard with the next key card, something useful, and the next door. See the hall roll card.'),
        ('How deep','Low stops at orange, Medium at red, High goes to purple. On a ship, the mission also sets the troops: Low C or B, Medium B or A, High A.'),
        ('Your pack','8 slots. You carry a care kit and a grenade. In your ship: the Gunnar Rifle, Stealth Gear and a grenade. Go back any time to heal and restock. It takes a turn.')))
    b=col(935,204,(('Fights','You have 4 lives. Fire your laser: roll the die, times ten, and match the enemy’s life. Still standing? It hits you back. The damage stays until you back out.'),
        ('Lasers never run out','Laser: your roll times ten. Gunnar Rifle: 10 more. Rail Rifle: 20 more. In a MECH room, your mech’s laser is your roll times 30.'),
        ('Heavy weapons','The rocket launcher waits in the Armory. A rocket does 50, a grenade 30. They always hit, and nothing hits you back. On foot only.'),
        ('Finish','Do the job, then get back to the green door to get paid. Die and you get no pay.')))
    k=[(YE,'Yellow','Armory'),(OR,'Orange','Safe'),((255,60,60),'Red','Bio Lab'),(PU,'Purple','Boss')]
    for i,(c,n,t) in enumerate(k): x=64+i*205; d.rounded_rectangle([x*S,1066*S,(x+190)*S,1150*S],12*S,fill=c); T(d,x+95,1092,n,B(31),(10,12,18),'mm'); T(d,x+95,1127,t,M(25),(10,12,18),'mm')
    assert a<1062 and b<1100,(a,b); T(d,1760,1128,'HOMELANCER',B(34),INK,'rs'); T(d,1760,1160,'homelancergame.com',M(23),CYN,'rs'); T(d,935,1160,'HL-RUL-02',M(23),MUT,'ls'); return fin(im,'HL-RUL-02')
def search():                                                                     # how to search (owner, Dec 29, 2026): a room holds what that kind of room would hold
    im=base(GR,False); d=ImageDraw.Draw(im); T(d,60,40,'SEARCHING',B(88)); T(d,64,142,'Once in each room, and never in a hall. Roll the die: 1 is an alarm, and most rolls find nothing.',M(33),GR)
    R=(('Mech Workshop, Weapon Control, Machine Shop, Vehicle Bay','5  Stun Grenade','6  Rocket',OR),('Cargo Hold, Cargo Bay, Hangar Bay, Loading Bay, Store Room','5  Stun Grenade','6  Care Kit',CYN),('Barracks, Crew Quarters, Lounge','5  500 Credits','6  Stun Grenade',YE),('Mess Hall, Galley, Canteen, Lobby','5  Nothing','6  Care Kit',GR),('Engineering, Power Plant, Coolant Plant, Sensors Suite, Operations Office, Bio Lab','5  Nothing','6  500 Credits',PU)); y=212
    for n,a,b,c in R:
        d.rounded_rectangle([60*S,y*S,1740*S,(y+104)*S],14*S,fill=(16,30,52)); d.rounded_rectangle([60*S,y*S,72*S,(y+104)*S],5*S,fill=c); P(d,100,y+(11 if len(n)>52 else 31),n,860,33,INK,42); T(d,1000,y+52,a,B(33),MUT if 'Nothing' in a else INK,'lm'); T(d,1390,y+52,b,B(33),c,'lm'); y+=114
    for h,t in(('Medbay, Clinic','Heals you up to 75%, one time only: 3 lives if you have 4. Save it for when you’re hurt.'),('Armory','The Rocket Launcher and two rockets.'),('Your ship, by the green door','Go back any time. It takes your turn: full life, your mech repaired, and one Care Kit and one Stun Grenade waiting, and two rockets if you have the launcher. Go out to a new room before you do it again.')): T(d,64,y+14,h,B(33),YE); y=P(d,620,y+14,t,1110,31,INK,40)+6
    assert y<1120,y; foot(d,'HL-RUL-06',GR); return fin(im,'HL-RUL-06')
def roc(c,k): return one(c,'Rocket',k,'rocket',OR,'Does 50. It always hits, and nothing hits you back.','Takes one slot. You need the Rocket Launcher. On foot only.')
def car(c,k): return one(c,'Care Kit',k,'care',GR,'Gives back one life. Use it any time.','Takes one slot.')
def gre(c,k): return one(c,'Stun Grenade',k,'grenade',CYN,'Does 30. It always hits, and nothing hits you back. Then it’s gone.','Takes one slot. On foot only.')
C=[howto(),search(),one('HL-WPN-03','Laser','Weapon','laser',CYN,'Roll the die, times ten. It never runs out.','You always have it. Takes no slots.'),one('HL-WPN-02','Gunnar Rifle','Laser weapon','gun',CYN,'Your laser does 10 more.','Takes one slot.'),one('HL-WPN-04','Rocket Launcher','Heavy weapon','launcher',OR,'Fires your rockets. You find it in the Armory, with two rockets.','Takes two slots.'),one('HL-GER-01','Stealth Gear','Your gear','stealth',PU,'Add one to your roll when you sneak.','Takes one slot.')]
G=[car('HL-CAR-01','Your gear')]*2+[gre('HL-GRE-01','Your gear')]*2+[roc('HL-RKT-01','Heavy weapon')]*4
SR=[one('HL-SRC-01','Triangle Piece','Key piece','triangle',PU,'Opens the safe with the circle piece.','The yellow guard drops it. Takes no slots.'),one('HL-SRC-02','Circle Piece','Key piece','circle',PU,'Opens the safe with the triangle piece.','The orange guard drops it. Takes no slots.')]+[one('HL-SRC-06','500 Credits','Search','credits',YE,'Yours to keep if you get out.')]*2
AL,NO=one('HL-SRC-07','Alarm','Search','alarm',RE,'Roll for a guard. It’s here now.','It has no key card.'),one('HL-SRC-08','Nothing Here','Search','empty',GY,'The locker is empty.')
RW=[one('HL-REW-01','Rail Rifle','Reward','rifle',CYN,'Your laser does 20 more.','Takes no slots.'),one('HL-REW-02','Breaching Charge','Reward','charge',RE,'Opens one locked door without its key. Then it’s gone.','Takes one slot.'),one('HL-REW-03','Shield Belt','Reward','belt',CYN,'Two more lives.','Takes no slots.')]
E={'sergeant':foe('HL-ENM-01','Sergeant','imperium_sergeant',20,1,1),'officer':foe('HL-ENM-02','Officer','imperium_officer_m',30,1,1),'zealot':foe('HL-ENM-03','Zealot','imperium_zealot',40,1,1),'warlord':foe('HL-ENM-04','Warlord','imperium_warlord',50,2,2),
 'mech1':foe('HL-ENM-05','Imperium Mech 1','mech_imperium_l1',50,0,1,True),'mech2':foe('HL-ENM-06','Imperium Mech 2','mech_imperium_l2',70,0,1,True),'mech3':foe('HL-ENM-07','Imperium Mech 3','mech_imperium_l3',100,0,2,True),'captain':foe('HL-BOS-01','Captain','imperium_captain',80,0,2,False,True),'highlord':foe('HL-BOS-02','High Lord','imperium_highlord',90,0,2,False,True),'kraeg':foe('HL-BOS-03','Lord Kraeg','imperium/imperium_06_kraeg',100,0,2,False,True),'vexa':foe('HL-BOS-04','Vexa Drak','imperium/imperium_02_vexa',50,2,2),'garrik':foe('HL-BOS-05','Garrik Rend','imperium/imperium_03_garrik',50,2,2),'nyx':foe('HL-BOS-06','Nyx Dar’Kesh','imperium/imperium_04_nyx',50,2,2),'bio':foe('HL-BIO-01','Bio Weapon',os.environ.get('HL_BIO','/tmp/cr/bio.png'),100,0,2,boss=True,beast=1,RE=(110,240,120)),'bio2':foe('HL-BIO-02','Second Form',os.environ.get('HL_BIO2','/tmp/cr2/bio2.png'),150,0,2,boss=True,beast=2,RE=(255,160,60)),'bio3':foe('HL-BIO-03','Third Form',os.environ.get('HL_BIO3','/tmp/cr2/bio3.png'),200,0,2,boss=True,beast=3,RE=(255,80,70))}
UB,OG=(110,170,255),(80,225,150)
def side(p,f,n,col,R,boss):                                                     # one ship's crew: names and ranks from the game's roster, same total strength as the Imperium's
    o={}
    for i,(k,nm,art,life,run,hit,c) in enumerate(R): o[f'{f}-{k}']=(foe(f'HL-{p}EN-0{i+1}',nm,f'{f}/{f}_{art}',life,run,hit,RE=col),c)
    for l,(life,hit,c) in enumerate(((50,1,3),(70,1,3),(100,2,2))): o[f'{f}-mech{l+1}']=(foe(f'HL-{p}EN-0{l+6}',f'{n} Mech {l+1}',f'mech_{f}_l{l+1}',life,0,hit,True,RE=col),c)
    o[f'{f}-boss']=(foe(f'HL-{p}BO-01',boss[0],f'{f}/{f}_{boss[1]}',80,0,2,False,True,RE=col),1); return o
UE=side('U','unity','Unity',UB,(('trooper','Alliance Trooper','01_trooper',20,1,1,4),('mira','Mira Dane','02_mira',30,1,1,1),('rowan','Rowan Hale','03_rowan',40,1,1,1),('guard','Unity Elite Guard','05_elite_guard',40,1,1,2),('selene','Selene Ward','04_selene',50,2,2,1)),('Commander Elara Voss','06_elara'))
OE=side('O','orion','Orion',OG,(('trooper','Orion Survey Trooper','01_survey_trooper',20,1,1,4),('ryan','Ryan Solace','02_ryan',30,1,1,1),('syra','Syra N’Tel','03_syra',40,1,1,1),('guard','Orion Vanguard','05_vanguard',40,1,1,2),('korvax','Korvax','04_korvax',50,2,2,1)),('Admiral Caleb Rynn','06_caleb'))
EN=[E[k] for k,n in(('sergeant',3),('officer',3),('zealot',2),('warlord',1),('mech1',3),('mech2',3),('mech3',2),('captain',1),('highlord',1),('kraeg',1),('vexa',1),('garrik',1),('nyx',1),('bio',1),('bio2',1),('bio3',1)) for _ in range(n)]
if __name__=='__main__':
    al=C+G+SR+RW+EN; print(len(al),'cards'); al[0].save(A+'/boarding-extras.pdf',save_all=True,append_images=al[1:],resolution=300,quality=88)
    for n,X_ in(('unity',UE),('orion',OE)): L=[c for c,k in X_.values() for _ in range(k)]; print(n,len(L)); L[0].save(f'{A}/crew-{n}.pdf',save_all=True,append_images=L[1:],resolution=300,quality=88)
    if len(sys.argv)>1:                                                         # small faces for the site
        for k,im in {'rocket':G[4],'care':G[0],'grenade':G[2],'gun':C[3],'launcher':C[4],'stealth':C[5],'triangle':SR[0],'circle':SR[1],'credits':SR[2],'alarm':AL,'empty':NO,'rifle':RW[0],'charge':RW[1],'belt':RW[2],**E,**{k:v[0] for k,v in{**UE,**OE}.items()}}.items(): im.resize((750,500),Image.LANCZOS).save(f'{sys.argv[1]}/rooms/c-{k}.webp',quality=80,method=6)
    u=[*C,G[0],G[4],E['sergeant'],E['zealot'],E['kraeg'],E['vexa'],E['garrik'],E['nyx'],E['captain'],E['bio'],E['mech3']]; s=Image.new('RGB',(4*560,4*378),(20,22,28))
    for i,c in enumerate(u): s.paste(c.resize((552,368),Image.LANCZOS),(4+i%4*560,5+i//4*378))
    s.save('/tmp/ic.jpg',quality=90)
    u=[v[0] for v in[*UE.values(),*OE.values()]]; s=Image.new('RGB',(4*560,5*378),(20,22,28))
    for i,c in enumerate(u): s.paste(c.resize((552,368),Image.LANCZOS),(4+i%4*560,5+i//4*378))
    s.save('/tmp/crew.jpg',quality=88)
