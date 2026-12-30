# Recorded lines (WAV, from the voice cloner) to small MP3s in voice/, with a mask, a hall or a deeper throat where a character needs one. voices.py raw_folder fx.json
import sys,os,json,subprocess as S,glob
raw,fx=sys.argv[1],json.load(open(sys.argv[2])); out=os.path.dirname(os.path.abspath(__file__))+'/../voice/'
F={'':'','mask':'highpass=f=260,lowpass=f=3600,aecho=0.8:0.5:9:0.35,','deep':'asetrate=24000*0.86,aresample=24000,atempo=1.1,aecho=0.8:0.6:45|90:0.22|0.12,','titan':'asetrate=24000*0.74,aresample=24000,atempo=1.2,aecho=0.8:0.7:70|160:0.35|0.22,','hall':'aecho=0.8:0.7:55|120:0.25|0.14,','robot':'asetrate=24000*0.93,aresample=24000,atempo=1.05,aecho=0.8:0.7:7|13:0.45|0.3,'}
n=0
for w in sorted(glob.glob(raw+'/*.wav')):
    k=os.path.basename(w)[:-4]; o=out+k+'.mp3'
    if k not in fx or os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(w): continue
    S.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af',F[fx[k]]+'loudnorm=I=-16:TP=-1.5:LRA=9,aresample=24000','-ac','1','-b:a','48k',o],check=True); n+=1
print(n,'new,',len(glob.glob(out+'*.mp3')),'of',len(fx))
