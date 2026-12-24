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
def howto():
    im=base(CYN,False); d=ImageDraw.Draw(im); T(d,60,44,'BOARDING',B(92)); T(d,64,150,'Join the room cards door to door, like dominoes.',M(34),CYN)
    def col(x,y,L):
        for h,t in L: T(d,x,y,h,B(34),YE); y=P(d,x,y+42,t,790,30,INK,39)+14
        return y
    a=col(64,220,(('The deck','Put the start card down. Shuffle two rooms with three or more doors and one GUARDS room on top. Under them, shuffle two more GUARDS rooms, two rooms with two doors, the Armory, the SAFE, the BOSS and your job’s purple room. Leave the rest in the box.'),
        ('Your turn','Walk anywhere you’ve been. You stop when you step into a new room. Then take one action: open a door, search a room, or do the job.'),('Open a door','Draw a card and turn it any way that fits. If it can’t fit, or it would shut your last open door, put it under the deck and draw again. No open doors left? Lay the next card on its own. The start room’s lift goes there.'),
        ('Life','You have 4 lives and two care kits.')))
    b=col(930,220,(('Guards and the boss','Roll 1D6 twice a turn. The same rank hits on 4+, one above on 5+, two above on 6. One hit clears guards. The boss takes two. Each miss costs a life.'),('Key cards','The first guards you beat drop yellow, the next orange, then red. The boss drops purple.'),
        ('Search','Each room once. Draw one search card. The Medbay and Clinic give you a care kit instead.'),('The safe','Bring the triangle and the circle. Draw one reward card.'),('Finish','Do the job behind the purple door, then get back to the green door. Die and you get no pay.')))
    k=[(YE,'Yellow','Armory'),(OR,'Orange','Safe'),((255,60,60),'Red','Boss'),(PU,'Purple','Your job')]
    for i,(c,n,t) in enumerate(k): x=64+i*205; d.rounded_rectangle([x*S,1050*S,(x+190)*S,1140*S],12*S,fill=c); T(d,x+95,1078,n,B(32),(10,12,18),'mm'); T(d,x+95,1114,t,M(26),(10,12,18),'mm')
    assert a<1040 and b<1040,(a,b); T(d,1760,1118,'HOMELANCER',B(38),INK,'rs'); T(d,1760,1156,'homelancergame.com',M(25),CYN,'rs'); T(d,930,1156,'HL-RUL-02',M(25),MUT,'ls'); return fin(im,'HL-RUL-02')
C=[howto(),one('HL-SRC-01','Triangle Piece','Search','triangle',PU,'Opens the safe with the circle piece.','Keep it with your status cards.'),one('HL-SRC-02','Circle Piece','Search','circle',PU,'Opens the safe with the triangle piece.','Keep it with your status cards.'),
 one('HL-SRC-03','Care Kit','Search','care',GR,'Gives back one life. Use it any time.'),one('HL-SRC-04','Care Kit','Search','care',GR,'Gives back one life. Use it any time.'),one('HL-SRC-05','Stun Grenade','Search','grenade',CYN,'One sure hit on guards or the boss. Then it’s gone.'),
 one('HL-SRC-06','500 Credits','Search','credits',YE,'Yours to keep if you get out.'),one('HL-SRC-07','Alarm','Search','alarm',RE,'Guards rush in. Beat them before you go on.','These guards have no key card.'),one('HL-SRC-08','Nothing Here','Search','empty',GY,'The locker is empty.'),
 one('HL-REW-01','Rail Rifle','Reward','rifle',OR,'Your rolls hit on one lower. A 4+ becomes a 3+.'),one('HL-REW-02','Breaching Charge','Reward','charge',RE,'Opens one locked door without its key. Then it’s gone.'),one('HL-REW-03','Shield Belt','Reward','belt',CYN,'Two more lives.')]
if __name__=='__main__':
    C[0].save(A+'/boarding-extras.pdf',save_all=True,append_images=C[1:],resolution=300,quality=93); s=Image.new('RGB',(1840,1640),(20,22,28))
    for i,c in enumerate(C): s.paste(c.resize((600,400),Image.LANCZOS),(10+i%3*610,10+i//3*408))
    s.save('/tmp/ic.jpg',quality=90)
