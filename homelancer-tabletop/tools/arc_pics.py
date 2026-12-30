# The pictures for the big story moments: one per spoken line, <faction>-<chapter>-<line>. arc_pics.py key=screenshot ... then it lists what is there in campaign/play/arcs.js
import sys, os, json
from PIL import Image
D = 'campaign/play/story/arc/'
for a in sys.argv[1:]: k, f = a.split('='); Image.open(f).convert('RGB').crop((2, 0, 1278, 718)).save(D + k + '.webp', quality=84, method=6)
L = sorted(f[:-5] for f in os.listdir(D)); open('campaign/play/arcs.js', 'w').write('// made by tools/arc_pics.py: the story moments that have their own picture\nwindow.ARC_PICS = ' + json.dumps(L) + ';\n'); print(len(L), 'of 120')
