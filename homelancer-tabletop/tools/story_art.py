# The story's pictures, all from the owner's own art: portraits and talking clips from My Echo Vision, the enemy factions' bases from Homelancer Digital.
import subprocess as S,os
from PIL import Image,ImageFilter
A='/home/claude/houawanych-pixel/myechovision/app/assets/'; D='/home/claude/houawanych-pixel/homelancer-digital/assets/'; O=os.path.dirname(os.path.abspath(__file__))+'/../campaign/play/story/'
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import story_lines as L
for k,(_,_,n,p) in L.VO.items():
    if k=='aurora': continue
    src=A+f'hl-{p}.webp'
    if not os.path.exists(src):                                                  # no portrait of their own yet: waist-up from the full picture, in front of their faction's room
        c=Image.open(D+f'characters/savagers/{p}_full.webp').convert('RGBA'); c=c.crop(c.getbbox()); w,h=c.size; c=c.crop((0,0,w,int(h*.5))); z=min(480/c.width,488/c.height); c=c.resize((int(c.width*z),int(c.height*z)),3)
        b=Image.open(O+'../art/savagers-'+{'jackal':'mission_center','razor':'weapons','dreadmaw':'shipyard'}[k]+'.webp').convert('RGBA'); w,h=b.size; b=b.crop(((w-h)//2,0,(w-h)//2+h,h)).resize((512,512),3).filter(ImageFilter.GaussianBlur(3)); b=Image.eval(b.convert('RGB'),lambda v:int(v*.7)).convert('RGBA'); b.alpha_composite(c,((512-c.width)//2,512-c.height)); b.convert('RGB').save(O+k+'.webp',quality=82,method=6); continue
    im=Image.open(src).convert('RGB'); w,h=im.size; s=min(w,h); im.crop(((w-s)//2,0,(w-s)//2+s,s)).resize((512,512),3).save(O+k+'.webp',quality=80,method=6)
for f in 'solrath phenom cybermorph arctides kaijurai gadversee'.split():
    for a,b in ('bay_',''),('bay_p_','-home'):
        if os.path.exists(D+f'hangars/{a}{f}.jpg'): Image.open(D+f'hangars/{a}{f}.jpg').convert('RGB').resize((1440,810),3).save(O+f+b+'.webp',quality=74,method=6)
for k in 'prime selene mira caleb garrik syra korvax kai'.split(): S.run(['ffmpeg','-y','-loglevel','error','-i',A+f'hl-{k}-talk.mp4','-an','-t','8','-vf','scale=480:480,fps=20','-c:v','libx264','-profile:v','main','-pix_fmt','yuv420p','-crf','29','-preset','veryslow','-movflags','+faststart',O+k+'.mp4'],check=True)
