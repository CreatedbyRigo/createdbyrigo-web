"""Cuts the puppet sheets (heads, bodies, resting bodies, luggage) into one sprite sheet each, with transparent background, and writes where the neck joins. Run inside grabado/."""
import cv2, numpy as np, json, os
def lamina(n, cols, rows, alto, sat=1.):
    im = cv2.imread(f'originales/{n}.png'); im = cv2.resize(im, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    g = im.min(2); fondo = (g > 243).astype(np.uint8); H, W = g.shape
    # white reached from outside is background; white caught inside a cage or a sleeve only if it is a big hole
    ff = np.pad(fondo, 1, constant_values=1); m = np.zeros((H + 4, W + 4), np.uint8); cv2.floodFill(ff, m, (0, 0), 2); fuera = (ff[1:-1, 1:-1] == 2).astype(np.uint8)
    dentro = ((fondo == 1) & (fuera == 0)).astype(np.uint8); k, lb, st, _ = cv2.connectedComponentsWithStats(dentro)
    for i in range(1, k):
        if st[i, 4] > 90: fuera[lb == i] = 1  # gaps between arm and body, handles, the birdcage
    a = cv2.GaussianBlur(((1 - fuera) * 255).astype(np.uint8), (3, 3), 0); a[a < 90] = 0
    solido = cv2.morphologyEx((a > 0).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))); k, lb, st, ce = cv2.connectedComponentsWithStats(solido)
    cajas = [[None] * cols for _ in range(rows)]
    for i in range(1, k):
        if st[i, 4] < 500: continue
        c, r = int(ce[i][0] // (W / cols)), int(ce[i][1] // (H / rows)); x, y, w, h = st[i, :4]; b = cajas[r][c]
        cajas[r][c] = (x, y, x + w, y + h) if b is None else (min(b[0], x), min(b[1], y), max(b[2], x + w), max(b[3], y + h))
    planas = [b for f in cajas for b in f]; assert all(planas), planas
    e = alto / max(b[3] - b[1] for b in planas); piezas, X = [], 0
    for b in planas:
        x0, y0, x1, y1 = b; rgb = im[y0:y1, x0:x1].astype(np.float32); al = a[y0:y1, x0:x1]
        if sat < 1: gr = cv2.cvtColor(im[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY)[..., None] * np.array([.86, .95, 1.03]); rgb = np.clip(rgb * sat + gr * (1 - sat), 0, 255)
        rgb *= np.array([.9, .96, .99]); w, h = round((x1 - x0) * e), round((y1 - y0) * e)
        p = np.dstack([cv2.resize(rgb.astype(np.uint8), (w, h), interpolation=cv2.INTER_AREA), cv2.resize(al, (w, h), interpolation=cv2.INTER_AREA)])
        al = p[..., 3]; filas = al[-max(4, h // 28):] if n == 'cabezas' else al[:max(4, h // 28)]; xs = np.where(filas.max(0) > 120)[0]
        piezas.append(dict(x=X, w=w, h=h, c=round(float(xs.min() + xs.max()) / 2, 1), img=p)); X += w + 2
    hoja = np.zeros((max(p['h'] for p in piezas), X, 4), np.uint8)
    for p in piezas: hoja[:p['h'], p['x']:p['x'] + p['w']] = p.pop('img')
    cv2.imwrite(f'arte/{n}.webp', hoja, [cv2.IMWRITE_WEBP_QUALITY, 84]); return piezas
fuentes = [('cabezas', 6, 3, 150, .5), ('cuerpos', 6, 2, 330, 1.), ('sentados', 6, 2, 324, 1.), ('cosas', 6, 1, 110, .5)]
json.dump({n: lamina(n, c, r, h, s) for n, c, r, h, s in fuentes if os.path.exists(f'originales/{n}.png')}, open('arte/piezas.json', 'w'))
