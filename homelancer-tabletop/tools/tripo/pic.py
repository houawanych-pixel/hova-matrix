# action pictures for the tabletop from the light models: ink line, engine flames, nose to the right
import sys,json,struct,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance,ImageChops
OUT=sys.argv[1]
def verts(f):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:];V=[]
    for nd in j['nodes']:
        a=j['accessors'][j['meshes'][nd['mesh']]['primitives'][0]['attributes']['POSITION']];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);V.append(np.frombuffer(b[o:o+a['count']*12],np.float32).reshape(-1,3)+np.array(nd.get('translation',[0,0,0])))
    V=np.concatenate(V);return np.c_[V[:,0],-V[:,2],V[:,1]]
def cam(V,d,res):
    d=np.array(d,float);d/=np.linalg.norm(d);x=np.cross([0,0,1],d);x/=np.linalg.norm(x);y=np.cross(d,x);lo,hi=V.min(0),V.max(0);c=(lo+hi)/2;B=np.array([[a,b,e] for a in(lo[0],hi[0]) for b in(lo[1],hi[1]) for e in(lo[2],hi[2])])-c;s=max(np.ptp(B@x),np.ptp(B@y)*res[0]/res[1])*1.06;k=res[0]/s
    return lambda p:((np.array(p)-c)@x*k+res[0]/2, res[1]/2-(np.array(p)-c)@y*k),k
def flame(im,p,back,w,L,cols):
    # p: nozzle, back: unit vector on the picture, w half width, L length
    b=np.array(back);b=b/np.linalg.norm(b);n=np.array([-b[1],b[0]])
    for col,ws,ls,bl in cols:
        lay=Image.new('RGBA',im.size,col[:3]+(0,));t=np.linspace(0,1,40);r=np.interp(t,[0,.12,.35,.7,1],[.78,1,.8,.36,0]);A=[tuple(np.array(p)+b*L*ls*q+n*w*ws*z) for q,z in zip(t,r)];C=[tuple(np.array(p)+b*L*ls*q-n*w*ws*z) for q,z in zip(t,r)]
        ImageDraw.Draw(lay).polygon(A+C[::-1],fill=col);im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(bl)))
FL={'blue':[((20,140,255,150),1.5,1.05,14),((40,200,255,255),1.05,1,3),((170,245,255,255),.62,.72,4),((255,255,255,255),.34,.5,4)],'green':[((0,200,140,150),1.5,1.05,14),((60,235,180,255),1.05,1,3),((190,255,230,255),.62,.72,4),((255,255,255,255),.34,.5,4)],'fire':[((255,90,0,150),1.5,1.05,14),((255,150,20,255),1.05,1,3),((255,225,90,255),.62,.72,4),((255,255,235,255),.34,.5,4)]}
def make(name,art,out,noz,col,length,wide=560,d=(1,.38,.42)):
    S=Image.open(art).convert('RGBA');R=S.size;f,k=cam(verts(f'/tmp/tri/out/{name}.glb'),d,R);pad=420;big=Image.new('RGBA',(R[0]+pad,R[1]),(0,0,0,0))
    rgb=ImageEnhance.Color(S.convert('RGB')).enhance(1.35);rgb=ImageEnhance.Contrast(rgb).enhance(1.12);rgb=ImageEnhance.Brightness(rgb).enhance(1.12).filter(ImageFilter.UnsharpMask(3,90,2));S=Image.merge('RGBA',(*rgb.split(),S.split()[3]))
    b=np.array(f([0,-1,0]))-np.array(f([0,0,0]))
    for q,w in sorted(noz,key=lambda z:z[0][0]):
        p=np.array(f(q))+[pad,0];flame(big,p,b,w*k,length*k,FL[col])
    a=S.split()[3];ink=Image.new('RGBA',S.size,(12,14,24,255));ink.putalpha(a.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(.8)));big.alpha_composite(ink,(pad,0));big.alpha_composite(S,(pad,0))
    bb=big.split()[3].point(lambda v:255 if v>24 else 0).getbbox();im=big.crop(bb);h=round(im.height*wide/im.width);im=im.resize((wide,h),Image.LANCZOS);im.save(f'{OUT}/{out}.webp',quality=88)
    al=np.asarray(im.split()[3]);c=np.where(al.max(0)>128)[0].max();r=np.where(al[:,c]>128)[0].mean();print(out,im.size,'tip',[round((c+.5)/wide*100,1),round(r/h*100,1)])
if __name__=='__main__':
    X={('Unity',1):.10,('Unity',2):.12,('Unity',3):.17,('Orion',1):.105,('Orion',2):.125,('Orion',3):.13,('Imperium',1):.1,('Imperium',2):.125,('Imperium',3):.13}
    G=1/17.
    if 'raven' in sys.argv:make('HL_Raven_Gunship','/tmp/tri/art_HL_Raven_Gunship.png','raven',[((s*3.46*G,-4.4*G,.78*G),.062) for s in(1,-1)],'blue',.34)
    for (f,k),x in X.items():
        a=f'/tmp/tri/art_HL_{f}_Fighter_New_L{k}.png'
        if os.path.exists(a) and 'fig' in sys.argv:make(f'HL_{f}_Fighter_New_L{k}',a,f'{f.lower()}{k}',[((s*x,-.455,-.005),.032) for s in(1,-1)],{'Unity':'blue','Orion':'green','Imperium':'fire'}[f],.26)
