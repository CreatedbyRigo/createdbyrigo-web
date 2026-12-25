"""Cuts the three paintings into layers: sky, land, and the houses that appear one by one. Run inside mirador/."""
import cv2, numpy as np
W, H = 640, 360; F = 640 / 861
L = lambda n: cv2.resize(cv2.imread('originales/' + n + '.png'), (W, H), interpolation=cv2.INTER_AREA)
S = lambda p: (np.array(p) * F).round().astype(np.int32)
a, b, c = L('aldea'), L('pueblo'), L('ciudad')
# the wind pump's blades go out (code draws them turning)
m = np.zeros((H, W), np.uint8); m[67:97, 176:208] = 255
a, b, c = [cv2.inpaint(i, m, 3, cv2.INPAINT_TELEA) for i in (a, b, c)]
R = [(0,148),(18,148),(60,158),(80,168),(100,146),(112,140),(113,74),(200,74),(204,132),(236,127),(244,150),(312,160),(312,137),(334,136),(336,118),(378,103),(382,120),(376,140),(380,156),(440,148),(470,150),(520,172),(560,182),(600,173),(645,172),(700,162),(760,166),(830,158),(861,160)]
r = np.interp(range(W), [p[0] * F for p in R], [p[1] * F for p in R]); g = np.zeros((H, W), np.uint8)
for x in range(W):
    g[:int(r[x]) - 8, x] = 1; g[int(r[x]) - 8:int(r[x]), x] = 3; g[int(r[x]):int(r[x]) + 8, x] = 2
cv2.fillPoly(g, [S([(312,150),(312,112),(340,104),(384,98),(384,150)])], 3); g[int(139*F):, int(314*F):int(376*F)] = 0
bg, fg = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(a, g, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
sky = ((g == 1) | (g == 3)).astype(np.uint8) * 255
sky[67:97, 176:208] = 255; cv2.fillPoly(sky, [S([(253,131),(271,131),(273,164),(250,164)])], 0)
n, lab, st, _ = cv2.connectedComponentsWithStats(sky); sky = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8) * 255
SH = 146; s = a[:SH].astype(float).copy()
for y in range(SH):
    ok = np.where(cv2.erode(sky, np.ones((3, 3)))[y] > 0)[0]
    if len(ok) < 8: s[y] = s[y - 1]; continue
    ok = ok[(ok < 174) | (ok > 210)] if 65 <= y < 99 else ok; bad = np.setdiff1d(np.arange(W), ok)
    for k in range(3): s[y, bad, k] = np.interp(bad, ok, s[y, ok, k])
cv2.imwrite('arte/cielo.webp', s.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
cv2.imwrite('arte/base.webp', np.dstack([a, 255 - sky]), [cv2.IMWRITE_WEBP_QUALITY, 93])
# leaves and grass that the wind can move: green pixels of the near ground
h = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); v = ((h[..., 0] > 22) & (h[..., 0] < 80) & (h[..., 1] > 70)).astype(np.uint8)
cerca = np.zeros((H, W), np.uint8)
for p in ([(0,180),(100,180),(125,300),(110,484),(0,484)], [(80,375),(290,375),(330,484),(80,484)], [(230,180),(300,180),(300,250),(230,250)], [(285,235),(420,190),(420,240),(300,300)], [(355,325),(475,325),(475,392),(355,380)], [(560,425),(861,395),(861,484),(560,484)]): cv2.fillPoly(cerca, [S(p)], 1)
v = cv2.morphologyEx(v * cerca, cv2.MORPH_CLOSE, np.ones((3, 3))); cv2.imwrite('arte/viento.png', v * 255)
valle = np.zeros((H, W), np.uint8); cv2.fillPoly(valle, [S([(376,205),(480,195),(640,215),(861,240),(861,335),(668,350),(530,392),(470,385),(440,310),(400,240)])], 1)
def capa(p, q, name):
    k = (cv2.absdiff(p, q).max(2) > 26).astype(np.uint8) * valle
    k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((5, 5))); k = cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((3, 3)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(k)
    for i in range(1, n):
        if st[i, 4] < 30: k[lb == i] = 0
    k = cv2.dilate(k, np.ones((3, 3))) * valle; h = cv2.cvtColor(q, cv2.COLOR_BGR2HSV)
    roof = ((h[..., 0] < 14) & (h[..., 1] > 95) & (h[..., 2] > 100) & (k > 0)).astype(np.uint8)
    n, lb, st, ce = cv2.connectedComponentsWithStats(roof); seeds = [tuple(ce[i]) for i in range(1, n) if st[i, 4] >= 9]
    seeds.sort(key=lambda p: np.hypot(p[0] - 368, (p[1] - 224) * 1.3)); seeds = seeds[:250]
    yy, xx = np.mgrid[:H, :W]; best = np.full((H, W), 1e9); idx = np.zeros((H, W), np.uint8)
    for i, (x, y) in enumerate(seeds):
        dy = yy - y; D = np.abs(xx - x) + np.where(dy > 0, dy * .8, -dy * 2.2); w = D < best; best[w] = D[w]; idx[w] = i + 1
    idx[k == 0] = 0; cv2.imwrite(f'arte/{name}.webp', np.dstack([q, k * 255]), [cv2.IMWRITE_WEBP_QUALITY, 92]); cv2.imwrite(f'arte/{name}_id.png', idx); return len(seeds)
print('N1', capa(a, b, 'capa1'), 'N2', capa(b, c, 'capa2'))
t = a.copy(); t[sky > 0] = (255, 0, 255); t2 = a.copy(); t2[v > 0] = (0, 0, 255); cv2.imwrite('/tmp/r/masc.png', np.hstack([t, t2]))
