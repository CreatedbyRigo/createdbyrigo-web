"""Cuts the animation frames (fotogramas/NN.webp, captured from the four Flow videos) into one sheet per set: a row per character, a column per drawing. Run inside grabado/, after recortar_marionetas.py.
01-12 costumes walking, 21-32 creatures walking, 41-46 costumes seated, 61-67 creatures resting."""
import cv2, numpy as np, json
from PIL import Image
Q = .7  # stored pixels per scene unit (a standing figure is 412 units tall)
W, H = 1456, 817
# height in units of each creature when it walks
ALTO = [330, 400, 250, 275, 175, 330, 215, 235, 195, 135, 135, 140, 395, 415, 235, 370, 390, 385]
def mascara(im, palidos):
    g = im.min(2).astype(np.uint8); g = cv2.bilateralFilter(g, 5, 18, 3)
    tinta = (g < 246).astype(np.uint8); m = cv2.morphologyEx(tinta, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    ff = np.pad(1 - m, 1, constant_values=1); z = np.zeros((H + 4, W + 4), np.uint8); cv2.floodFill(ff, z, (0, 0), 2); m = (ff[1:-1, 1:-1] != 2).astype(np.uint8)
    n, lb, st, _ = cv2.connectedComponentsWithStats(((g > 247) & (m > 0)).astype(np.uint8), connectivity=4)
    for i in range(1, n):  # paper seen between two legs or behind a staff; cloth is cream, never this white
        if st[i, 4] > 70 and im.min(2)[lb == i].mean() > 250.5: m[cv2.dilate((lb == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    m = cv2.erode(m, np.ones((3, 3), np.uint8))  # and the white rim goes
    return cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
def separa(m, cols, rows):
    """one mask per cell; None where a figure touches its neighbour"""
    m = m.copy()
    for _ in range(4):  # two figures that only touch by a corner are cut at the thinnest column
        n, lb, st, ce = cv2.connectedComponentsWithStats(m); corte = False
        for i in range(1, n):
            if st[i, 2] > W / cols * 1.45:
                x, y, w, h = st[i, :4]; s = (lb[y:y + h, x:x + w] == i).sum(0); q = np.arange(w // 5, w * 4 // 5); j = q[np.argmin(s[q])]
                if s[j] < 26: m[y:y + h, x + j - 1:x + j + 1][lb[y:y + h, x + j - 1:x + j + 1] == i] = 0; corte = True
        if not corte: break
    n, lb, st, ce = cv2.connectedComponentsWithStats(m); out = [np.zeros_like(m) for _ in range(cols * rows)]; mal = set()
    big = [i for i in range(1, n) if st[i, 4] > 2500]; cx0 = lambda i: int(ce[i][0] // (W / cols)) + cols * int(ce[i][1] // (H / rows))
    for i in big:
        k = cx0(i)
        if st[i, 2] > W / cols * 1.45: mal |= {cols * (k // cols) + q for q in range(cols) if min(st[i, 0] + st[i, 2], (q + 1) * W / cols) - max(st[i, 0], q * W / cols) > W / cols * .5}
        out[k] |= (lb == i).astype(np.uint8)
    for i in range(1, n):
        if 25 < st[i, 4] <= 2500:  # loose bits (a sleeve, a wisp) belong to the figure if they are close to it
            k = cx0(i); x, y, w, h = st[i, :4]; v = out[k][max(0, y - 7):y + h + 7, max(0, x - 7):x + w + 7]
            if v.any(): out[k] |= (lb == i).astype(np.uint8)
    return [None if i in mal or not o.any() else o for i, o in enumerate(out)]
def lamina(nombre, nums, cols, rows, unidades, cuello, vaiven):
    ims = [cv2.imread(f'fotogramas/{k:02d}.webp') for k in nums]; ms = [separa(mascara(i, False), cols, rows) for i in ims]
    filas = []
    for c in range(cols * rows):
        fr = [(i, m[c]) for k, i, m in zip(nums, ims, ms) if m[c] is not None and (nombre, c) not in fuera.get(k, ())]
        if len(fr) < len(nums): print(nombre, c, 'dibujos', len(fr), 'de', len(nums))
        cajas = [cv2.boundingRect(m) for _, m in fr]; x0 = min(b[0] for b in cajas) - 1; y0 = min(b[1] for b in cajas) - 1; x1 = max(b[0] + b[2] for b in cajas) + 1; y1 = max(b[1] + b[3] for b in cajas) + 1
        x0, y0 = max(0, x0), max(0, y0); filas.append(dict(fr=fr, caja=(x0, y0, x1, y1), alto=float(np.median([b[3] for b in cajas])), cajas=cajas))
    piezas, hojas, Y = [], [], 0
    for c, f in enumerate(filas):
        e = unidades(c, filas) * Q; x0, y0, x1, y1 = f['caja']; w, h = round((x1 - x0) * e), round((y1 - y0) * e); tiras, info, tops = [], [], []
        for (im, m), b in zip(f['fr'], f['cajas']):
            a = cv2.GaussianBlur(m * 255, (3, 3), 0); p = np.dstack([np.clip(im[y0:y1, x0:x1] * np.array([.9, .96, .99]), 0, 255).astype(np.uint8), a[y0:y1, x0:x1]])
            p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA if e < 1 else cv2.INTER_CUBIC); p[p[..., 3] < 20] = 0; tiras.append(p)
            if cuello:
                t = m[b[1]:b[1] + max(5, b[3] // 26)]; xs = np.where(t.any(0))[0]; hom = np.where(m[b[1]:b[1] + b[3] // 4].any(0))[0]; tops.append([(xs.min() + xs.max()) / 2, hom.mean(), b[1]])
        if cuello:
            t = np.array(tops); c0 = np.median(t[:, 0]); d = np.clip(t[:, 1] - np.median(t[:, 1]), -4, 4)
            info = [[round(float((c0 + d[i] - x0) * e / Q), 1), round(float((t[i, 2] - y0) * e / Q), 1)] for i in range(len(t))]; ax = round(float((c0 - x0) * e / Q), 1)
        else: ax = round((np.median([b[0] + b[2] / 2 for b in f['cajas']]) - x0) * e / Q, 1)
        pies = np.median([b[1] + b[3] for b in f['cajas']]); ay = round(float((pies - y0) * e / Q), 1)
        hoja = np.zeros((h + 2, (w + 2) * len(tiras), 4), np.uint8)
        for i, p in enumerate(tiras): hoja[:h, i * (w + 2):i * (w + 2) + w] = p
        piezas.append(dict(y=Y, w=w, h=h, n=len(tiras), ax=ax, ay=ay, alto=round(f['alto'] * e / Q, 1), **({'cu': info} if cuello else {}))); hojas.append(hoja); Y += h + 2
    A = max(x.shape[1] for x in hojas); todo = np.vstack([np.pad(x, ((0, 0), (0, A - x.shape[1]), (0, 0))) for x in hojas])
    Image.fromarray(cv2.cvtColor(todo, cv2.COLOR_BGRA2RGBA)).save(f'arte/{nombre}.webp', quality=66, alpha_quality=55, method=6); return piezas
fuera = {45: {('sentados', 1), ('sentados', 2)}, 46: {('sentados', 1), ('sentados', 2)}}  # a swinging foot crosses into the neighbour
esc = {}
def cuerpo(tope, clave): return lambda c, fs: tope / max(f['alto'] for f in fs)
def bicho(c, fs): esc.setdefault(c, ALTO[c] / fs[c]['alto']); return esc[c]
P = json.load(open('arte/piezas.json')); P = {k: P[k] for k in ('cabezas', 'cosas')}
P['andan'] = lamina('andan', range(1, 13), 6, 2, cuerpo(330, 0), True, False)
P['sentados'] = lamina('sentados', range(41, 47), 6, 2, cuerpo(301, 0), True, True)
P['criaturas'] = lamina('criaturas', range(21, 33), 6, 3, bicho, False, False)
P['reposo'] = lamina('reposo', range(61, 68), 6, 3, bicho, False, True)
json.dump(P, open('arte/piezas.json', 'w'))
