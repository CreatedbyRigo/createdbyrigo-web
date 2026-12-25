"""Cuts the engravings into layers. Run inside grabado/. The village grows from aldea to ciudad: every house is first a pencil line, then ink."""
import cv2, numpy as np
W, H = 1344, 756
a, c = [cv2.imread(f'originales/{n}.png') for n in ('aldea', 'ciudad')]
q = [cv2.IMWRITE_WEBP_QUALITY, 82]
# wind pump: blades out, drawn by code
m = np.zeros((H, W), np.uint8); m[144:206, 372:434] = 255; m[196:, 398:414] = 0
limpio = a.copy()
for y in range(144, 206):  # sky lines run across, so each row is filled with the row beside it
    fila = a[y, 436:498]; limpio[y, 372:434] = np.where(m[y, 372:434, None] > 0, fila, a[y, 372:434])
suave = cv2.GaussianBlur(m, (0, 0), 1.6)[..., None] / 255.; a2 = (a * (1 - suave) + limpio * suave).astype(np.uint8)
cv2.imwrite('arte/base.webp', a2, q)
d = cv2.absdiff(a, c).max(2); k = cv2.morphologyEx((d > 26).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))); k = cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((5, 5)))
k[:300] = 0; k[:, :600] = 0
n, lb, st, _ = cv2.connectedComponentsWithStats(k)
for i in range(1, n):
    if st[i, 4] < 260: k[lb == i] = 0
k = cv2.dilate(k, np.ones((3, 3)))
red = cv2.cvtColor(c, cv2.COLOR_BGR2LAB)[..., 1].astype(int); roof = ((red > 137) & (k > 0)).astype(np.uint8); roof = cv2.morphologyEx(roof, cv2.MORPH_OPEN, np.ones((2, 3)))
f = cv2.GaussianBlur(roof.astype(np.float32), (0, 0), 2.2); pico = (f == cv2.dilate(f, np.ones((11, 15)))) & (f > .3)
seeds = [(x, y) for y, x in zip(*np.where(pico))]
seeds.sort(key=lambda p: np.hypot(p[0] - 775, (p[1] - 425) * 1.5)); seeds = seeds[:250]
yy, xx = np.mgrid[:H, :W]; best = np.full((H, W), 1e9); idx = np.zeros((H, W), np.uint8)
for i, (x, y) in enumerate(seeds):
    dy = yy - y; D = np.abs(xx - x) + np.where(dy > 0, dy * .8, -dy * 2.); w = D < best; best[w] = D[w]; idx[w] = i + 1
idx[k == 0] = 0
x0, x1, y0, y1 = 600, 1344, 300, 620
cv2.imwrite('arte/ciudad.webp', c[y0:y1, x0:x1], q); cv2.imwrite('arte/ciudad_id.png', idx[y0:y1, x0:x1])
# foreground pieces that can hide a walker keep their own mask in escena.js
print('casas', len(seeds), 'mascara', int(k.sum()))
cv2.imwrite('/tmp/r/g1.png', np.hstack([a2[100:330, 250:700], np.dstack([k * 200, roof * 255, k * 0])[300:530, 600:1050]]))
# the city that does not exist yet, as graphite: only its lines, no fill
g = cv2.cvtColor(c[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY).astype(np.float32); tinta = np.clip((cv2.GaussianBlur(g, (0, 0), 5) - g - 7) * 4.5, 0, 255) * k[y0:y1, x0:x1]
cv2.imwrite('arte/lapiz.webp', np.dstack([np.full(g.shape + (3,), (92, 84, 84), np.uint8), tinta.astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 60])
v = a[y0:y1, x0:x1].astype(np.float32); al = tinta[..., None] / 255 * .5; cv2.imwrite('/tmp/r/lz.png', (v * (1 - al) + np.array([92, 84, 84]) * al).astype(np.uint8))
import json; json.dump([[int(x), int(y)] for x, y in seeds], open('arte/casas.json', 'w'))
