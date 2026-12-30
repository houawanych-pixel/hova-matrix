# What people shout in a fight: starting, hurt, losing, caught. Three ways to say each, so nobody repeats themselves. First draft by Claude, Dec 29, 2026, for the owner to check. Raw recordings: /tmp/story/raw/f-*.wav
import re, json, os, subprocess as S
T = json.load(open('/tmp/story/fight.json')); RAW = '/tmp/story/raw/'
F = {'': '', 'mask': 'highpass=f=260,lowpass=f=3600,aecho=0.8:0.5:9:0.35,', 'deep': 'asetrate=24000*0.86,aresample=24000,atempo=1.1,aecho=0.8:0.6:45|90:0.22|0.12,', 'hall': 'aecho=0.8:0.7:55|120:0.25|0.14,', 'robot': 'asetrate=24000*0.93,aresample=24000,atempo=1.05,aecho=0.8:0.7:7|13:0.45|0.3,'}
DV = {'unity': ['ryan/mask', 'mira', 'ryan', 'selene', 'caleb/mask'], 'imperium': ['garrik', 'vale', 'kael/mask', 'ryan', 'kael'], 'orion': ['kai', 'mira', 'selene', 'garrik', 'korvax'], 'liberator': ['garrik/mask', 'mira', 'korvax', 'kai', 'kael/mask'], 'savagers': ['kael/mask', 'ryan', 'selene', 'kai', 'kael'], 'elyza': ['ryan/mask', 'selene', 'ryan', 'kai', 'caleb/mask'], 'covenant': ['caleb/mask', 'mira', 'kael', 'syra', 'kael/mask'], 'solarion': ['ryan/mask', 'mira', 'garrik', 'selene', 'garrik/mask']}
W = {'hova': 'hova', 'judi': 'mira', 'vexa': 'ryan', 'garrik': 'garrik', 'nyx': 'syra', 'kraeg': 'kael/mask', 'elara-voss': 'vale', 'caleb-rynn': 'caleb', 'ryan-solace': 'ryan', 'syra-ntel': 'syra', 'korvax': 'korvax', 'marcus-vale': 'garrik', 'azrath': 'alien/deep', 'xerathion': 'alien/hall', 'prime': 'prime/robot', 'vorstane': 'alien/hall', 'vorrax': 'alien/deep', 'mother': 'alien/deep', 'omicron': 'prime/deep', 'promethean': 'alien/deep'}
for f, l in DV.items():
    for i, v in enumerate(l): W[f'{f}-f{i + 1}'] = v
CREW = ['ryan/mask', 'garrik/mask', 'kael/mask', 'korvax/mask', 'caleb/mask', 'garrik/mask']
for f in 'unity imperium orion liberator savagers elyza covenant solarion pirates'.split():
    for i in range(6): W[f'{f}-{i + 1}'] = CREW[(i + len(f)) % 6]
for f in 'arctides gadversee kaijurai phenom solrath'.split():
    for i in range(6): W[f'{f}-{i + 1}'] = 'alien/' + ('hall' if f in ('arctides', 'phenom') else 'deep')
for i in range(6): W[f'cybermorph-{i + 1}'] = 'prime/robot'
W = {k: v for k, v in W.items() if not re.search(r'-[2346]$', k) or k.startswith(('pirates', 'cybermorph'))}   # 1 and 5 wear helmets; the others are named people
AS = {'alliance-trooper': 'unity-f1', 'mira-dane': 'unity-f2', 'rowan-hale': 'unity-f3', 'selene-ward': 'unity-f4', 'unity-elite-guard': 'unity-f5', 'liberator-trooper': 'liberator-f1', 'lena-torres': 'liberator-f2', 'brok-tal': 'liberator-f3', 'kai-mori': 'liberator-f4', 'liberator-vanguard': 'liberator-f5', 'orion-survey-trooper': 'orion-1', 'orion-vanguard': 'orion-5',
      # the guards aboard
      'sergeant': 'imperium-f1', 'officer': 'imperium-f3', 'zealot': 'imperium-1', 'warlord': 'imperium-5', 'captain': 'imperium-f5', 'highlord': 'imperium-f2', 'mech1': 'imperium-1', 'mech2': 'imperium-5', 'mech3': 'imperium-1', 'unity-trooper': 'unity-f1', 'unity-mira': 'unity-f2', 'unity-rowan': 'unity-f3', 'unity-guard': 'unity-f5', 'unity-selene': 'unity-f4', 'unity-boss': 'elara-voss', 'unity-mech1': 'unity-1', 'unity-mech2': 'unity-5', 'unity-mech3': 'unity-1', 'orion-trooper': 'orion-1', 'orion-ryan': 'ryan-solace', 'orion-syra': 'syra-ntel', 'orion-guard': 'orion-5', 'orion-korvax': 'korvax', 'orion-boss': 'caleb-rynn', 'orion-mech1': 'orion-1', 'orion-mech2': 'orion-5', 'orion-mech3': 'orion-1'}
n = 0
for v in sorted(set(W.values()) | {'mira'}):
    b, _, x = v.partition('/')
    for k, l in T[b].items():
        for i in range(len(l)):
            r = f'{RAW}f-{b}-{k}{i}.wav'; o = f'voice/f-{b}{"-" + x if x else ""}-{k}{i}.mp3'
            if not os.path.exists(r): print('missing', r); continue
            if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(r): S.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', r, '-af', F[x] + 'loudnorm=I=-16:TP=-1.5:LRA=9,aresample=24000', '-ac', '1', '-b:a', '48k', o], check=True); n += 1
T = {b: {k: [t.replace("'", '’') for t in l] for k, l in d.items()} for b, d in T.items()}
miss = [f for f in W if not (os.path.exists(f'faces/{f}.webp') and os.path.exists(f'faces/{f}-h.webp'))]; print(n, 'new', len(W), 'faces, missing', miss)
[os.remove('faces/' + f) for f in os.listdir('faces') if f[:-5].removesuffix('-h') not in W]
open('fight.js', 'w').write('// made by tools/fight_lines.py: who talks in a fight, with which voice, and what they say\nwindow.FIGHT = ' + json.dumps(dict(who=W, as_=AS, say=T), ensure_ascii=False) + ';\n' + '''(() => {
const F = window.FIGHT, at = document.currentScript.src.replace(/fight\\.js.*$/, 'faces/'), n = {}, V = '?v=0.83';
F.id = k => F.who[k] ? k : F.as_[k] || '';
F.face = (k, hurt) => F.id(k) ? at + F.id(k) + (hurt ? '-h' : '') + '.webp' + V : '';
// the next line of that kind for that person: never the same one twice in a row
F.line = (k, kind) => { const v = F.who[F.id(k)]; if (!v) return null; const [b, x] = v.split('/'), L = F.say[b][kind]; if (!L) return null; const key = F.id(k) + kind, i = n[key] = n[key] === undefined ? Math.floor(Math.random() * L.length) : (n[key] + 1) % L.length; return { t: L[i], v: 'f-' + b + (x ? '-' + x : '') + '-' + kind + i }; };
})();
''')
