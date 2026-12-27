# The ship pictures with a wing torn off, cut from the owner's own slot sheets. python3 torn.py  (writes gear/ship<mark>-<l|r|x>.webp)
import cv2, numpy as np, os
G = os.path.dirname(os.path.abspath(__file__)) + '/../../gear/'
CX = [204, 213, 211]; W = [   # first the outside of the left wing, then the break along the hull, top to bottom
 ([(40, 470), (0, 470), (0, 305), (90, 300)], [(126, 286), (150, 300), (143, 330), (152, 350), (140, 378), (137, 408)]),
 ([(60, 505), (0, 522), (0, 335), (105, 335)], [(143, 338), (160, 352), (150, 372), (160, 392), (148, 412), (150, 432)]),
 ([(30, 527), (0, 527), (0, 330), (84, 330)], [(122, 303), (137, 328), (138, 352), (136, 392), (122, 406), (137, 428), (124, 455), (127, 480)])]
r = np.random.default_rng(4)
def jag(p, amp):
    o = []
    for a, b in zip(p, p[1:]):
        for t in np.arange(0, 1, .2): o.append((a[0] + (b[0] - a[0]) * t + r.uniform(-amp, amp), a[1] + (b[1] - a[1]) * t + r.uniform(-amp, amp) * .5))
    return o + [p[-1]]
def tear(im, m, side):
    h, w = im.shape[:2]; out, br = W[m]; f = (lambda p: [(2 * CX[m] - x, y) for x, y in p]) if side else (lambda p: p); br = jag(br, 4); P = np.array(f(out + br), np.float32)
    if side: P[P[:, 0] > 2 * CX[m] - 6, 0] = w
    mask = np.zeros((h, w), np.uint8); cv2.fillPoly(mask, [np.round(P * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); al = cv2.GaussianBlur(mask, (0, 0), .6)[..., None] / 255.
    bg = np.full_like(im, 0, np.float32); bg[:] = np.median(im[180:300, 6:70].reshape(-1, 3), 0); bg[::20] += 7; bg[:, ::20] += 7
    o = im * (1 - al) + bg * al; b = np.round(np.array(f(br)) * 16).astype(np.int32)
    g = np.zeros((h, w), np.float32); cv2.polylines(g, [b], False, 1, 5, cv2.LINE_AA, 4); glow = cv2.GaussianBlur(g, (0, 0), 7) * 2.2 + cv2.GaussianBlur(g, (0, 0), 2)
    o = o + np.clip(glow, 0, 1)[..., None] * np.array([20, 105, 255]); c = np.zeros((h, w), np.float32); cv2.polylines(c, [b], False, 1, 2, cv2.LINE_AA, 4); o = o * (1 - c[..., None]) + c[..., None] * np.array([170, 225, 255])
    mx, my = np.mean(br, 0)
    for _ in range(16):                                    # bits of hull drifting off
        d = r.uniform(8, 85); x, y = mx - d, my + r.uniform(-45, 60) + d * .35; x = 2 * CX[m] - x if side else x; q = r.uniform(1.2, 5) * (1 - d / 130); a = r.uniform(0, 6.3, 1)
        p = np.array([(x + np.cos(a[0] + k) * q * r.uniform(.6, 1.3), y + np.sin(a[0] + k) * q * r.uniform(.6, 1.3)) for k in (0, 1.4, 2.7, 4.4)]); cv2.fillPoly(o, [np.round(p * 16).astype(np.int32)], (225, 215, 200) if r.random() < .7 else (60, 140, 255), cv2.LINE_AA, 4)
    return np.clip(o, 0, 255)
for m in range(3):
    im = cv2.imread(G + f'ship{m}.webp').astype(np.float32)
    L, R = tear(im.copy(), m, 0), tear(im.copy(), m, 1)
    for n, o in (('l', L), ('r', R), ('x', tear(L.copy(), m, 1))): cv2.imwrite(G + f'ship{m}-{n}.webp', o.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
