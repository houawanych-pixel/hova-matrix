# The picture of each place, for the start of a boarding: the game's own ship art, and the New Terra map for the facilities. python3 places.py <homelancer-digital> <out folder>
import sys,os
from PIL import Image,ImageFilter,ImageEnhance
G,O=sys.argv[1:]; os.makedirs(O,exist_ok=True); S=os.path.dirname(os.path.abspath(__file__))+'/../..'; W,H=720,270
sky=Image.open(S+'/art/solara-1440.webp').convert('RGB')
for i,(d,f) in enumerate((('ship','imperium'),('unity','unity'),('orion','orion'))):
    for j,(k,w) in enumerate((('frigate',340),('destroyer',420),('cruiser',500),('capital',620))):
        x=60+i*380+j*40; y=120+j*170; b=ImageEnhance.Brightness(sky.crop((x,y,x+360,y+135)).resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))).enhance(.7)
        t=Image.open(f'{G}/assets/fleet_tokens/{f}_{k}.png').convert('RGBA').rotate(-90,expand=True); r=min(w/t.width,236/t.height); t=t.resize((round(t.width*r),round(t.height*r)),Image.LANCZOS); b.paste(t,((W-t.width)//2,(H-t.height)//2-6),t); b.save(f'{O}/{d}{"" if k=="capital" else "-"+k}.webp',quality=86)
a=Image.open(S+'/art/solara-3600.webp').convert('RGB')
for k,x,y,z in (('ship-carrier',2.8,2.6,1.9),('orion-carrier',8.5,2,2.2),('unity-carrier',4.6,6.9,1.2)): u=a.width/10; w=u*z; h=w*H/W; a.crop((round((x-1)*u-w/2),round((y-1)*u-h/2),round((x-1)*u+w/2),round((y-1)*u+h/2))).resize((W,H),Image.LANCZOS).save(O+'/'+k+'.webp',quality=86)
m=Image.open(S+'/new-terra/map.webp').convert('RGB'); print(m.size)
c=Image.open(G+'/assets/rooms/loc/solara_newterra_hangar.jpg').convert('RGB'); w=round(c.height*W/H); c.crop((0,0,w,c.height)).resize((W,H),Image.LANCZOS).save(O+'/city.webp',quality=86)   # New Terra's own landing hall
for k,x,y in (('mine',25.4,14.5),('shaft',43,16),('cold',92,12),('dome',55.8,52.5),('shaft2',75.5,56.5),('relay',21.5,87)):
    w=m.width*.2; h=w*H/W; a=min(max(0,m.width*x/100-w/2),m.width-w); b=min(max(0,m.height*y/100-h/2),m.height-h); m.crop((round(a),round(b),round(a+w),round(b+h))).resize((W,H),Image.LANCZOS).save(f'{O}/{k}.webp',quality=86)
