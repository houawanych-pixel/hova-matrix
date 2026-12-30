# The faces that talk in a fight: a calm one and a hurt one (-h) each. Crew and leaders from the ChatGPT sheets, helmeted pilots from the Homelancer game's own clean and damaged pairs
import os, glob
from PIL import Image
T = '/tmp/claude-tool-results/4fa03812-1828-52f4-85dd-e33f0222f043/mcp-remote-devices-blob-'; P = '/home/claude/houawanych-pixel/homelancer-digital/assets/enemy_pilots/'; A = 'campaign/play/art/'
put = lambda im, n: im.convert('RGB').resize((240, 240), Image.LANCZOS).save('faces/' + n + '.webp', quality=82, method=6)
def cells(f):
    im = Image.open(T + f + '.jpg')
    for i in range(8): x, y = (i % 4) * 320 + 8, 46 + (i // 4) * 321; yield im.crop((x + 12, y, x + 292, y + 280))
fs = [f'{f}-f{i}' for f in 'unity imperium orion liberator savagers elyza covenant solarion'.split() for i in range(1, 6)]
for k, f in enumerate(['1798590466308-839h3g-ca62dd51', '1798590426752-alam6g-da6f99ce', '1798590503668-tyysuk-d59b19ec', '1798590541371-6gi5ma-8a257844', '1798590591164-zmdzmr-0cf9fb28']):
    for i, c in enumerate(cells(f)): put(c, fs[k * 8 + i] + '-h')
for n in fs:
    im = Image.open(A + n + '.webp').convert('RGBA'); im = im.crop((int(im.width * .19), 0, int(im.width * .81), int(im.width * .62))) if n.startswith(('orion', 'imperium')) else im; bg = Image.new('RGBA', im.size, '#0d2a4d'); bg.alpha_composite(im); put(bg, n)
for f, l in {'1798590629059-ch48mj-48e6f6e6': 'hova judi vexa garrik', '1798590666944-2fef53-95364540': 'nyx kraeg elara-voss caleb-rynn', '1798590695708-1enn80-e8abf566': 'ryan-solace syra-ntel korvax marcus-vale'}.items():
    for i, c in enumerate(cells(f)): put(c, l.split()[i % 4] + ('-h' if i > 3 else ''))
for f in glob.glob(P + '*.jpg'):
    b = os.path.basename(f)[:-4]; h = b.endswith('damaged'); n = b.replace('_clean', '').replace('_damaged', '').replace('_normal', ''); n = 'pirates-' + str(int(n[2:])) if n.startswith('ax') else n.split('_')[0] + '-' + str(int(n.split('_')[1])); put(Image.open(f), n + ('-h' if h else ''))
L = 'azrath xerathion prime vorstane vorrax mother dreadmaw aurelia'.split()
for i, c in enumerate(cells('1798590934296-tjv1fe-41d87d5e')): put(c, L[i] + '-h')
for n in L: im = Image.open('campaign/play/story/' + n + '.webp'); k = min(im.size); put(im.crop(((im.width - k) // 2, 0, (im.width + k) // 2, k)), n)
print(len(os.listdir('faces')))
