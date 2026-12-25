# The hall deck and the colored doors (owner, Dec 25, 2026): halls are shuffled and drawn to map your own dungeon; a colored door ends a layer.
import copy
p='plain'; AM=(255,190,120); m={'Y':(255,205,40),'O':(255,120,20),'R':(255,50,40),'P':(160,70,255)}
C=lambda *a,**k: dict(k,id=a[0],name=a[1],kind=a[2],doors=a[3],shape=a[4],props=a[5],lamps=a[6])
# Tiles are two inches square: the middle of a full card, squares 8 to 16 across and 4 to 12 down. A hall is four squares wide with a door in the middle of each open side.
A_={'W':(8,6,14,10,0),'E':(10,6,16,10,0),'N':(10,4,14,10,0),'S':(10,6,14,12,0)}
def T_(i,n,sides,props,lamps,k=None,col=None):
    sh=[]
    for s in sides:                                                             # each arm stops one square short of the edge; the door passage does the rest
        x0,y0,x1,y1,c=A_[s]; sh.append({'W':(9,y0,x1,y1,0),'E':(x0,y0,15,y1,0),'N':(x0,5,x1,y1,0),'S':(x0,y0,x1,11,0)}[s])
    d={s:p for s in sides}
    if k: d['E']=k
    e=dict(tile=1,reach=dict(W=10,E=10,N=6,S=6))
    if col: e['glow']=col
    return C(i,n,'gate' if k else 'hall',d,sh,props,lamps,**e)
H=[
T_('21','T Hall','WES',[('pipe',10,6.02,4,.8),('crate',10,10,1,1),('servers',9,9.2,1.6,.7,180)],[(12,8),(12,11)]),
T_('22','Cross Hall','NSWE',[('crate',10,5,1,1),('ammo',13,10,1,.8,-90),('term',13.1,5,.8,1,-90)],[(12,8)]),
T_('23','Straight Hall','WE',[('servers',9.3,6.05,2.4,.8),('crates',12.8,6.1,2,1),('locker',10.4,9.1,3,.85,180)],[(10.5,8),(13.8,8)]),
T_('28','Dead End','W',[('crates',12.9,6.1,1,2),('locker',9.2,6.05,2.4,.85),('ammo',11.6,9.1,2,.85,180)],[(11.5,8)]),
]
for i,(k,n) in enumerate((('Y','Yellow Door'),('O','Orange Door'),('R','Red Door'),('P','Purple Door'))):
    H.append(T_(('25','26','27','29')[i],n,'WE',[('servers',9.2,6.05,2.2,.8),('locker',9.2,9.1,2.2,.85,180),('term2',13.9,6.1,.9,1)],[(10.5,8),(13.6,8,m[k],130),(15.4,8,m[k],60)],k,m[k]))
# owner, Dec 25: "how about like a bio lab"
LAB=C('30','Bio Lab','room',dict(W=p,E=p,S=p),[(3,1,21,14,2)],[('vat',4,2.2,2.8,2.8,0,dict(g='Lgreen')),('vat',7.4,1.6,2.8,2.8,0,dict(g='Lgreen')),('broken',13.8,1.6,2.8,2.8,0),('vat',17.2,2.2,2.8,2.8,0,dict(g='Lgreen')),('scan',11.3,1.5,1.4,1.5,0),('claw',14.6,7.9,2.6,1.3,-62),('claw',11.4,8.9,2.4,1.2,-100),('claw',16.4,4.75,2,1,-35),('bed',7,5.6,3.2,1.6,0),('bed',13.8,5.6,3.2,1.6,0),('counter',4.4,10.9,4.2,1.1,180,dict(m='white')),('counter',15.4,10.9,4.2,1.1,180,dict(m='white')),('scope',4.2,9.4,1.3,1.4,90),('scope',18.5,9.4,1.3,1.4,-90),('servers',8.8,12.95,2,1,180),('term2',14,12.6,1.1,1.3,180)],[(5.4,3.6,(90,255,120),130),(18.6,3.6,(90,255,120),130),(12,3,(110,255,150),110),(12,8,(200,255,215),80),(6,10.5),(18,10.5)],guard=1,glow=(70,255,120))
H.append(LAB)
def halls(deck,letter,**k):
    o=[]
    for c in H:
        d=copy.deepcopy(c); d.update(id=letter+c['id'],deck=deck,**k); o.append(d)
    return o
HALLS=halls('ship','S')+halls('base','F')+halls('unity','U')+halls('orion','O')
