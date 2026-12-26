# Haven: the owner's own Haven card, its map cropped out, the old grid lines taken off, sharpened four times. Two 4 x 6 cards that make an 8 x 6 inch sheet.
import cv2,numpy as np,sys,os,time
from PIL import Image,ImageDraw
from terra import B,M,INK,CY,MUT,wrap
A=os.path.dirname(os.path.abspath(__file__)); O=A+'/out'
def clean():
    im=cv2.imread(os.environ.get('HL_HAVEN','/tmp/cards_haven.webp.png'))[95:932,353:1203]; m=np.zeros(im.shape[:2],np.uint8)
    for x in(110,111,215,216,320,425,530,531,636,742): m[:,x-1:x+2]=255                # his grid lines
    for y in(93,188,285,383,480,577,674,675,771): m[y-1:y+2,:]=255
    big=cv2.dilate(((im.min(2)>225)).astype(np.uint8),np.ones((3,3))); m[big>0]=0; print('masked',round((m>0).mean(),3)); out=cv2.inpaint(im,m,2,cv2.INPAINT_TELEA)[2:-1,3:-3]; cv2.imwrite(A+'/haven-clean.png',out); return out
def big():
    import upscale; im=Image.open(A+'/haven-clean.png'); W,H=im.size; o=Image.new('RGB',(W*4,H*4)); N=150; P=12
    for y in range(0,H,N):
        for x in range(0,W,N):
            x0,y0,x1,y1=max(0,x-P),max(0,y-P),min(W,x+N+P),min(H,y+N+P); u=upscale.run(im.crop((x0,y0,x1,y1))); X,Y=min(W,x+N),min(H,y+N); o.paste(u.crop(((x-x0)*4,(y-y0)*4,(X-x0)*4,(Y-y0)*4)),(x*4,y*4)); print(x,y,flush=True)
    o.save(A+'/haven-big.png')
def cards():
    im=Image.open(A+'/haven-big.png').convert('RGB'); s=im.height; x=(im.width-s)//2; im=im.crop((x,0,x+s,s)); im.resize((1810,1810),Image.LANCZOS).save(O+'/haven.webp',quality=82); a=im.resize((1800,1800),Image.LANCZOS); g=Image.new('RGBA',a.size,(0,0,0,0)); d=ImageDraw.Draw(g)
    for v in range(75,1800,75): d.line([v,0,v,1800],fill=(255,255,255,56 if v%300==0 else 32),width=2); d.line([0,v,1800,v],fill=(255,255,255,56 if v%300==0 else 32),width=2)
    a.paste(g,(0,0),g); S=Image.new('RGB',(2400,1800),(9,20,38)); S.paste(a,(300,0)); d=ImageDraw.Draw(S); d.rectangle([294,0,300,1800],fill=CY); d.rectangle([2100,0,2106,1800],fill=CY)
    d.text((30,40),'HAVEN',font=B(72),fill=INK); d.text((30,128),'Moon map',font=M(34),fill=CY); y=230
    for t,b in(('Haven Landing','Unity dock. Land here.'),('Selene Habitat','Unity facility, level 1'),('Regolith Mine','Unity facility, level 2')): y=wrap(d,30,y,t,250,B(36),(96,190,255),42); y=wrap(d,30,y+4,b,250,M(28),INK,36)+34
    d.text((30,1752),'HL-HAV-1',font=M(25),fill=MUT,anchor='ls'); y=wrap(d,2130,46,'Rival bases stay hidden until somebody finds them.',240,M(30),INK,40); wrap(d,2130,y+40,'Two cards side by side make the whole moon, six inches across.',240,M(28),MUT,38)
    d.text((2130,1712),'HOMELANCER',font=B(34),fill=INK,anchor='ls'); d.text((2130,1752),'HL-HAV-2',font=M(25),fill=MUT,anchor='ls')
    C=[S.crop((0,0,1200,1800)),S.crop((1200,0,2400,1800))]; C[0].save(O+'/haven-map.pdf',save_all=True,append_images=C[1:],resolution=300,quality=92); S.resize((1600,1200),Image.LANCZOS).save(O+'/haven-laid.jpg',quality=88); t=Image.new('RGB',(600,400),(6,11,22)); t.paste(S.resize((520,390),Image.LANCZOS),(40,5)); t.save(O+'/haven-map.webp',quality=84)
if __name__=='__main__': [globals()[k]() for k in sys.argv[1:]]
