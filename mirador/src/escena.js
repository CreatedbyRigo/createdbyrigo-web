const W = 640, H = 360, lienzo = document.getElementById('escena'), cx = lienzo.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
cx.imageSmoothingEnabled = false;
const carga = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
const pixeles = (img, h = H) => { const c = document.createElement('canvas'); c.width = W; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); return g.getImageData(0, 0, W, h); };
// height of a standing visitor for each depth of the picture
const PROF = [[190, 25], [212, 29], [250, 38], [285, 47], [312, 54], [335, 61], [360, 70], [390, 80]];
const talla = y => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) { const [a, b] = PROF[i - 1], [c, d] = PROF[i]; return b + (d - b) * Math.max(0, y - a) / (c - a); } return 80; };
// one path from the castle gate to the arches; the steps at the bottom join it halfway
const SENDA = [[101, 191], [108, 200], [86, 226], [92, 252], [130, 282], [180, 308], [240, 332], [320, 344], [380, 340], [440, 320], [505, 292], [530, 276], [552, 258], [572, 247]];
const ESCALERA = [[390, 392], [387, 356]];
// where people rest: how they sit, where they get to on foot, where they end up
const SITIOS = [['muro', 270, 316, 264, 275], ['mira', 291, 330], ['suelo', 190, 336], ['muro', 400, 322, 402, 283], ['mira', 438, 306], ['suelo', 452, 344], ['mira', 144, 210], ['muro', 326, 336, 326, 292], ['suelo', 334, 354], ['muro', 456, 304, 462, 268], ['mira', 362, 329], ['suelo', 120, 300], ['mira', 226, 306], ['suelo', 548, 268], ['muro', 216, 300, 216, 260], ['suelo', 260, 352]];
const POSE = { muro: 1, suelo: 2, mira: 3 };
// what stands in front of a walker whose feet are higher up than its base line
const DELANTE = [[360, [[49, 226], [90, 238], [92, 292], [66, 296], [62, 360], [49, 360]]], [219, [[122, 178], [128, 178], [129, 219], [124, 219]]]];
const FAROLES = [[78, 275, 46], [117, 186, 20], [483, 204, 26]];

const paisDe = c => { try { return new Intl.DisplayNames(['es'], { type: 'region' }).of(c); } catch { return 'país desconocido'; } };
const OFICIO = { entrena: 'Recoge textos para entrenar', busca: 'Trabaja para un buscador', encargo: 'Viene por encargo de alguien', persona: 'Persona de paseo', otro: 'No dice a qué viene' };
const BOTS = [['GPTBot', 'entrena', 'US', 0], ['ClaudeBot', 'entrena', 'US', 4], ['ChatGPT-User', 'encargo', 'US', 2], ['Googlebot', 'busca', 'US', 8], ['PerplexityBot', 'busca', 'DE', 1], ['Claude-User', 'encargo', 'IE', 3], ['Bytespider', 'entrena', 'SG', 6], ['Bot sin nombre', 'otro', 'BR'], ['Bingbot', 'busca', 'NL', 5], ['MistralAI-User', 'encargo', 'FR', 7], ['Amazonbot', 'otro', 'US', 9], ['Applebot', 'busca', 'US', 8], ['Visitante de España', 'persona', 'ES'], ['Visitante de El Salvador', 'persona', 'SV'], ['Visitante de Argentina', 'persona', 'AR'], ['Visitante de Cuba', 'persona', 'CU']];

let gente = [], fase = 0, hora = null, marcado = null, numero = 0, T = 0;
const azar = a => a[Math.floor(Math.random() * a.length)];
function largo(c) { const s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); return s; }
function enCamino(c, s, d) { let i = 1; while (i < c.length - 1 && s[i] < d) i++; const k = Math.min(1, Math.max(0, (d - s[i - 1]) / (s[i] - s[i - 1] || 1))); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * k, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * k]; }
const LS = largo(SENDA);
function pegado(x, y) { let m = [1e9, 0]; for (let d = 0; d <= LS.at(-1); d += 4) { const [a, b] = enCamino(SENDA, LS, d), r = Math.hypot(a - x, (b - y) * 1.4); if (r < m[0]) m = [r, d]; } return m[1]; }
function tramo(a, b) { const i = SENDA.filter((_, k) => LS[k] > Math.min(a, b) && LS[k] < Math.max(a, b)); if (a > b) i.reverse(); return [enCamino(SENDA, LS, a), ...i, enCamino(SENDA, LS, b)]; }
function ruta(puerta, sitio) { const d = pegado(sitio[1], sitio[2]), e = puerta === 'arcos' ? LS.at(-1) : puerta === 'castillo' ? 0 : pegado(387, 340); return [...(puerta === 'abajo' ? ESCALERA : []), ...tramo(e, d), [sitio[1], sitio[2]]]; }
// machines come in through the arches, people on foot; anyone may leave anywhere
const puertas = { persona: ['castillo', 'abajo'], otro: ['arcos', 'abajo'] };
function entra(v, por) {
  const libres = SITIOS.map((_, i) => i).filter(i => !gente.some(g => g.sitio === i)); if (!libres.length) return;
  const sitio = v.sitio ?? azar(libres.slice(0, 7)), en = por || (v.oficio === 'persona' ? azar(puertas.persona) : 'arcos'), c = ruta(en, SITIOS[sitio]);
  const g = { ...v, id: ++numero, f: ficha(v.clave, v.oficio, v.cabeza), sitio, en, c, s: largo(c), d: 0, est: 'llega', x: c[0][0], y: c[0][1], izq: false, sube: 0, alfa: en === 'abajo' ? 1 : 0 };
  gente.push(g); lista(); return g;
}
function sale(g) { if (g.est !== 'descansa') return; g.est = 'baja'; }
function mueve(dt) {
  for (const g of gente) {
    if (g.est === 'descansa') { g.sube = Math.min(1, g.sube + dt * 3.2); if (!g.tu && T > g.hasta) sale(g); continue; }
    if (g.est === 'baja') { g.sube -= dt * 3.2; if (g.sube <= 0) { g.sube = 0; g.por = azar(['castillo', 'arcos', 'abajo'].filter(p => p !== g.en)); g.c = ruta(g.por, SITIOS[g.sitio]).reverse(); g.s = largo(g.c); g.d = 0; g.est = 'sale'; } continue; }
    const px = g.x, resta = g.s.at(-1) - g.d; g.d += dt * talla(g.y) * (g.tu ? 1.1 : .85); [g.x, g.y] = enCamino(g.c, g.s, g.d); if (Math.abs(g.x - px) > .02) g.izq = g.x < px;
    g.alfa = g.est === 'llega' ? Math.min(1, g.alfa + dt * .8) : g.por !== 'abajo' && resta < 24 ? Math.max(0, resta / 24) : 1;
    if (g.d >= g.s.at(-1)) { if (g.est === 'sale') g.fuera = true; else { g.est = 'descansa'; g.hasta = T + 22 + Math.random() * 30; } }
  }
  if (gente.some(g => g.fuera)) { gente = gente.filter(g => !g.fuera); lista(); }
}

let cielo, base, viento, C1, C2, I1, I2, suelo, recorte, ventanas = [];
function levanta() { // the valley with as many houses as the town has earned
  const d = new ImageData(new Uint8ClampedArray(base.data), W, H), q = d.data;
  for (const [cap, id, n] of [[C1, I1, fase], [C2, I2, fase - N1]]) for (let i = 0; i < W * H; i++) { const k = id.data[i * 4]; if (k && k <= n) { q[i * 4] = cap.data[i * 4]; q[i * 4 + 1] = cap.data[i * 4 + 1]; q[i * 4 + 2] = cap.data[i * 4 + 2]; q[i * 4 + 3] = 255; } }
  suelo = d; const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(d, 0, 0); recorte = c;
  ventanas = []; const luz = i => (q[i * 4] + q[i * 4 + 1] + q[i * 4 + 2]) / 3, visto = new Uint8Array(W * H);
  for (let y = 160; y < 286; y++) for (let x = 300; x < 480; x++) { const i = y * W + x; if (visto[i] || luz(i) > 150) continue; let a = 0, b = 0; for (let k = 1; k < 4; k++) { a = Math.max(a, luz(i - k)); b = Math.max(b, luz(i + k)); } if (a > 190 && b > 190) { ventanas.push([x, y]); for (let u = -2; u < 3; u++) for (let w = -3; w < 4; w++) visto[(y + u) * W + x + w] = 1; } }
}
const HORAS = [[0, 62, 70, 124, 1], [5.5, 78, 82, 132, .9], [7.5, 226, 190, 186, .3], [9.5, 252, 248, 244, 0], [17, 255, 253, 248, 0], [19, 255, 214, 184, .15], [20.5, 156, 130, 166, .7], [22, 74, 80, 132, 1], [24, 62, 70, 124, 1]];
function luzDe(h) { for (let i = 1; i < HORAS.length; i++) if (h <= HORAS[i][0]) { const a = HORAS[i - 1], b = HORAS[i], k = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * k); } }
const ahora = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
let cuadro;
function paisaje(t) {
  const o = cuadro.data, s = suelo.data, c = cielo.data, CH = cielo.height, mov = Math.floor(t * .9);
  for (let y = 0; y < CH; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (s[i + 3] > 128) continue; let u = (x + mov) % (2 * W); if (u >= W) u = 2 * W - 1 - u; const j = (y * W + u) * 4; o[i] = c[j]; o[i + 1] = c[j + 1]; o[i + 2] = c[j + 2]; o[i + 3] = 255; }
  for (let y = 50; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, i = p * 4; if (s[i + 3] <= 128) continue; let j = i, br = 1;
    if (viento[p]) { const am = .8 + Math.max(0, y - 200) / 130, r = Math.sin(x * .025 + y * .03 - t * 1.2) + .5 * Math.sin(x * .06 - t * 2), of = Math.round(am * .8 * (Math.sin(x * .13 + y * .35 - t * 2.4) * .5 + r * .6)), xx = x + of; if (xx >= 0 && xx < W && viento[y * W + xx]) j = (y * W + xx) * 4; if (r > .95) br = 1 + (r - .95) * .22; }
    o[i] = s[j] * br; o[i + 1] = s[j + 1] * br; o[i + 2] = s[j + 2] * br; o[i + 3] = 255;
  }
  cx.putImageData(cuadro, 0, 0);
}
function bomba(t) { // the wind pump: mast, tail and copper blades
  const X = 195, Y = 82; cx.fillStyle = '#4a3020'; cx.fillRect(X, Y, 1, 17); cx.fillRect(X - 9, Y, 9, 1);
  cx.fillStyle = '#9a5a35'; cx.beginPath(); cx.moveTo(X - 7, Y); cx.lineTo(X - 15, Y - 7); cx.lineTo(X - 11, Y); cx.lineTo(X - 15, Y + 7); cx.fill();
  for (let k = 0; k < 6; k++) { const a = t * .6 + k * Math.PI / 3, u = Math.cos(a) * .85, v = Math.sin(a); cx.fillStyle = '#4a3020'; for (let d = 1; d < 5; d++) cx.fillRect(Math.round(X + u * d), Math.round(Y + v * d), 1, 1); cx.fillStyle = k % 2 ? '#b8703f' : '#99572f'; cx.beginPath(); cx.moveTo(X + .5 + u * 4 - v, Y + .5 + v * 4 + u); cx.lineTo(X + .5 + u * 12 - v * 2.6, Y + .5 + v * 12 + u * 2.6); cx.lineTo(X + .5 + u * 12 + v * 2.6, Y + .5 + v * 12 - u * 2.6); cx.lineTo(X + .5 + u * 4 + v, Y + .5 + v * 4 - u); cx.fill(); } cx.fillStyle = '#e6b75c'; cx.fillRect(X, Y, 1, 1);
}
// characters at twice the detail (Scale2x), with the sunset on their right side
const finos = new Map();
function fino(f, paso, pose) {
  const k = f.clave + f.oficio + paso + '/' + pose; if (finos.has(k)) return finos.get(k);
  const e = sprite(f, paso, pose).getContext('2d').getImageData(0, 0, AN, AL).data, p = new Uint32Array(e.buffer.slice(0)), P = (x, y) => x < 0 || y < 0 || x >= AN || y >= AL ? 0 : p[y * AN + x], A = AN * 2, B = AL * 2, o = new Uint32Array(A * B);
  for (let y = 0; y < AL; y++) for (let x = 0; x < AN; x++) { const c = P(x, y), u = P(x, y - 1), r = P(x + 1, y), l = P(x - 1, y), d = P(x, y + 1), i = y * 2 * A + x * 2; o[i] = l === u && l !== d && u !== r ? u : c; o[i + 1] = u === r && u !== l && r !== d ? r : c; o[i + A] = d === l && d !== r && l !== u ? l : c; o[i + A + 1] = r === d && r !== u && d !== l ? d : c; }
  const c = document.createElement('canvas'); c.width = A; c.height = B; const g = c.getContext('2d'), im = g.createImageData(A, B), q = im.data; new Uint32Array(q.buffer).set(o);
  const borde = i => !q[i * 4 + 3] || (q[i * 4] === 43 && q[i * 4 + 1] === 33 && q[i * 4 + 2] === 28), luz = new Float32Array(A * B).fill(1);
  for (let y = 0; y < B; y++) for (let x = 3; x < A - 3; x++) { const i = y * A + x; if (borde(i)) continue; if (borde(i + 1) || borde(i + 2)) luz[i] = 1.22; else if (borde(i - 1) || borde(i - 2) || borde(i - 3)) luz[i] = .78; if (y > 42) luz[i] *= .93; }
  for (let i = 0; i < A * B; i++) for (let j = 0; j < 3; j++) q[i * 4 + j] *= luz[i] * [1, .98, .95][j];
  g.putImageData(im, 0, 0); finos.set(k, c); return c;
}
// shoes off, luggage down
function cosas(g, x, y, h) {
  const k = h / 30, R = (a, b, w, l, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x + a * k), Math.round(y + b * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(l * k))); }, n = '#2b211c';
  for (const a of [0, 4]) { R(a - .5, -4.5, 3, 5, n); R(a - .5, -2, 4, 2.5, n); R(a, -4, 2, 3.4, '#7a4a2c'); R(a, -1.6, 3, 1.6, '#7a4a2c'); }
  ({ entrena() { R(9.5, -8.5, 10, 9, n); R(10, -8, 9, 8, '#8a3f2d'); R(10, -5, 9, 1, '#e6b75c'); }, busca() { R(9.5, -3.5, 9, 4, n); R(10, -3, 5, 3, '#b8713a'); R(15, -3, 3, 3, '#e6b75c'); }, encargo() { R(9.5, -6.5, 9, 7, n); R(10, -6, 8, 6, '#20304f'); R(13, -4, 2, 1, '#e6b75c'); }, persona() { R(9.5, -8.5, 7, 9, n); R(10, -8, 6, 8, '#6f4a2c'); R(10, -5, 6, 1, '#e6b75c'); }, otro() { R(9.5, -5.5, 6, 6, n); R(10, -5, 5, 5, TELAS[g.f.tela2][1]); } })[g.oficio]();
}
function dibuja(t) {
  paisaje(t); bomba(t);
  const L = luzDe(hora ?? ahora());
  // a threshold of light under the arches while someone is crossing it
  const cruza = gente.filter(g => g.x > 540 && g.y < 262 && g.alfa < 1).reduce((m, g) => Math.max(m, Math.sin(g.alfa * Math.PI)), 0);
  if (cruza > .02) for (let i = 0; i < 150; i++) { const x = 544 + (i * 37 % 58), v = (i * 53 % 80 + t * (8 + i % 7)) % 80, y = 246 - v; if (Math.hypot((x - 573) / 29, Math.max(0, 196 - y) / 30) > 1) continue; cx.fillStyle = `rgba(255,${214 + i % 30},150,${cruza * (.35 + (i % 5) * .12)})`; cx.fillRect(x, Math.round(y), 1, 1 + i % 2); }
  for (const g of [...gente].sort((a, b) => a.y - b.y)) {
    const S = SITIOS[g.sitio], quietecito = g.est === 'descansa' && g.sube > .5, k = g.sube * g.sube * (3 - 2 * g.sube), muro = S[0] === 'muro', h = talla(g.y), pose = g.est === 'descansa' && (g.sube > .5) ? POSE[S[0]] : 0;
    const w = Math.round(h * AN / AL), gx = muro ? g.x + (S[3] - g.x) * k : g.x, gy = muro ? g.y + (S[4] + h * .24 - g.y) * k - Math.sin(k * Math.PI) * 5 : g.y, x = Math.round(gx - w / 2), y = Math.round(gy - h * 29 / 30), hh = Math.round(h);
    const paso = g.est === 'descansa' || g.est === 'baja' ? (pose === 1 || pose === 2 ? 0 : 0) : Math.floor(t * 5.5 + g.id) % 4, alza = quietecito && Math.sin(t * 1.3 + g.id * 2) > .2 ? 1 : 0;
    cx.globalAlpha = g.alfa; cx.fillStyle = 'rgba(48,28,16,.34)';
    if (!muro || k < .5) { cx.beginPath(); cx.ellipse(Math.round(g.x - h * .06), Math.round(g.y), w * (pose === 2 ? .5 : .36), Math.max(1.2, h * .05), 0, 0, 7); cx.fill(); }
    if (quietecito) cosas(g, muro ? S[1] + w * .1 : g.x + w * .42, muro ? S[2] - 6 : g.y + 1, h);
    if (g.izq && pose !== 3) { cx.save(); cx.translate(2 * x + w, 0); cx.scale(-1, 1); } cx.drawImage(fino(g.f, paso, pose), x, y + (pose === 3 ? 0 : alza), w, hh); if (g.izq && pose !== 3) cx.restore();
    cx.globalAlpha = 1; g.caja = [x, y, w, hh];
    for (const [b, p] of DELANTE) if (g.y < b && x < Math.max(...p.map(q => q[0])) && x + w > Math.min(...p.map(q => q[0]))) { cx.save(); cx.beginPath(); p.forEach(([u, v], i) => i ? cx.lineTo(u, v) : cx.moveTo(u, v)); cx.clip(); cx.beginPath(); cx.rect(x - 1, y - 1, w + 2, hh + 2); cx.clip(); cx.drawImage(recorte, 0, 0); cx.restore(); }
  }
  // the portfolio's starlings, passing by
  cx.fillStyle = '#4a4258'; const bx = (t * 13) % 1000 - 160; for (let i = 0; i < 19; i++) { const x = bx + Math.sin(i * 2.3 + t * .6) * 26 + (i % 5) * 6, y = 44 + Math.cos(i * 1.7 + t * .8) * 12, a = Math.sin(t * 9 + i) > 0; cx.fillRect(x | 0, y | 0, 1, 1); cx.fillRect((x | 0) - 1, (y | 0) + (a ? -1 : 0), 1, 1); cx.fillRect((x | 0) + 1, (y | 0) + (a ? -1 : 0), 1, 1); }
  cx.globalCompositeOperation = 'multiply'; cx.fillStyle = `rgb(${L[0] | 0},${L[1] | 0},${L[2] | 0})`; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over';
  if (L[3] > .3) {
    for (let i = 0; i < 90; i++) { const x = i * 211 % W, y = i * 97 % 112; if (suelo.data[(y * W + x) * 4 + 3] > 128) continue; cx.fillStyle = `rgba(255,246,222,${(L[3] - .3) * (.35 + .35 * Math.sin(t * .9 + i))})`; cx.fillRect(x, y, 1, 1); }
    const n = Math.min(1, .3 + gente.length / 14); for (const [i, [x, y]] of ventanas.entries()) if ((i * 7919 % 100) / 100 < n) { cx.fillStyle = `rgba(255,205,105,${L[3] * .95})`; cx.fillRect(x, y, 1, 2); cx.fillStyle = `rgba(255,180,80,${L[3] * .2})`; cx.fillRect(x - 2, y - 1, 5, 5); }
    const brilla = (x, y, r, f) => { const l = cx.createRadialGradient(x, y, 1, x, y, r); l.addColorStop(0, `rgba(255,205,120,${L[3] * f})`); l.addColorStop(1, 'rgba(255,170,80,0)'); cx.globalCompositeOperation = 'soft-light'; cx.fillStyle = l; cx.fillRect(x - r, y - r, r * 2, r * 2); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .3; cx.fillRect(x - r, y - r, r * 2, r * 2); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; };
    FAROLES.forEach(([x, y, r], i) => { const v = 1 + .05 * Math.sin(t * 7 + i * 2); brilla(x, y, r * 2.4 * v, .75); brilla(x, y, r * .6, 1); });
    for (const g of gente) if (g.caja) brilla(g.caja[0] + g.caja[2] / 2, g.caja[1] + g.caja[3] * .5, g.caja[3] * .9, .38 * g.alfa);
  }
}
function letreros() {
  const e = lienzo.clientWidth / W, pon = (n, g, dy) => { n.hidden = !g || !g.caja; if (n.hidden) return; n.style.transform = `translate(${(g.caja[0] + g.caja[2] / 2) * e}px,${(g.caja[1]) * e - dy}px) translate(-50%,-100%)`; };
  pon($('yo'), gente.find(g => g.tu), 6); const m = gente.find(g => g.id === marcado); pon($('otro'), m && !m.tu ? m : null, 6);
}
function lista() {
  const n = gente.length; $('cuantos').textContent = n === 1 ? 'Solo tú, de momento.' : `${n} en el mirador, contándote a ti.`;
  $('gente').innerHTML = gente.map(g => `<li><button type="button" data-id="${g.id}"><canvas width="${AN * 2}" height="${AL * 2}"></canvas><span><b>${g.tu ? 'Tú' : esc(g.nombre)}</b> ${g.tu ? 'Estás aquí ahora' : `${OFICIO[g.oficio]}. Conexión: ${esc(paisDe(g.pais))}`}</span></button></li>`).join('');
  [...$('gente').querySelectorAll('canvas')].forEach((c, i) => c.getContext('2d').drawImage(fino(gente[i].f, 0, 0), 0, 0));
}
function senala(id) { marcado = id; const g = gente.find(x => x.id === id); if (g && !g.tu) $('otro').textContent = g.nombre; }
function retrato(g) { const c = $('retrato').getContext('2d'); c.clearRect(0, 0, AN * 2, AL * 2); c.drawImage(fino(g.f, 0, 0), 0, 0); $('comoeres').textContent = describe(g.f) + '.'; }
function pueblo() { const t = N1 + N2; $('fase').value = fase; $('nfase').textContent = fase === 0 ? 'Siete casas' : fase < N1 ? 'Aldea' : fase < N1 + 25 ? 'Pueblo' : fase < t ? 'Pueblo grande' : 'Ciudad'; levanta(); }

(async () => {
  const [ib, ic, i1, i2, d1, d2, vi] = await Promise.all(['base', 'cielo', 'capa1', 'capa2', 'capa1_id', 'capa2_id', 'viento'].map(k => carga(ARTE[k])));
  base = pixeles(ib); cielo = pixeles(ic, ic.height); C1 = pixeles(i1); C2 = pixeles(i2); I1 = pixeles(d1); I2 = pixeles(d2); cuadro = cx.createImageData(W, H);
  const q = pixeles(vi).data; viento = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) viento[i] = q[i * 4] > 128 ? 1 : 0;
  let clave; try { clave = sessionStorage.getItem('descanso') } catch {} if (!clave) { clave = 'persona-' + Math.random().toString(36).slice(2); try { sessionStorage.setItem('descanso', clave) } catch {} }
  $('fase').max = N1 + N2; pueblo();
  const llama = (i, sitio, por) => entra({ nombre: BOTS[i][0], oficio: BOTS[i][1], pais: BOTS[i][2], cabeza: BOTS[i][3], clave: BOTS[i][0] + BOTS[i][2], sitio }, por);
  [[0, 0], [5, 4], [12, 1], [3, 2], [1, 9]].forEach(([i, s]) => { const g = llama(i, s); g.d = g.s.at(-1); g.alfa = 1; g.sube = 1; });
  llama(4, 5);
  const yo = entra({ nombre: 'Tú', oficio: 'persona', clave, tu: true, sitio: 8 }, 'castillo'); yo.d = 60;  yo.alfa = 1; retrato(yo);
  $('otraropa').onclick = () => { clave = 'persona-' + Math.random().toString(36).slice(2); try { sessionStorage.setItem('descanso', clave) } catch {} yo.f = ficha(clave, 'persona'); retrato(yo); lista(); };
  const llega = () => { const libres = BOTS.map((_, i) => i).filter(i => !gente.some(g => g.nombre === BOTS[i][0])); if (!libres.length || gente.length > 11) return; llama(azar(libres)); if (fase < N1 + N2) { fase++; pueblo(); } };
  $('llega').onclick = llega; $('fase').oninput = e => { fase = +e.target.value; pueblo(); };
  const ponHora = () => { const h = hora ?? ahora(); $('nhora').textContent = `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`; };
  $('hora').value = ahora(); $('hora').oninput = e => { hora = +e.target.value; ponHora(); }; ponHora();
  $('gente').onclick = e => { const b = e.target.closest('button'); if (b) { senala(+b.dataset.id); $('marco').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); } };
  lienzo.onclick = e => { const r = lienzo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; const g = [...gente].sort((a, b) => b.y - a.y).find(g => g.caja && x > g.caja[0] && x < g.caja[0] + g.caja[2] && y > g.caja[1] && y < g.caja[1] + g.caja[3]); senala(g ? g.id : null); };
  const marco = $('marco'); marco.scrollLeft = (marco.scrollWidth - marco.clientWidth) * .5;
  let ant = performance.now(), prox = 9, pinta = 0; window.__listo = true;
  const bucle = ms => { const dt = Math.min(.1, (ms - ant) / 1000); ant = ms; T += dt; mueve(dt); if (T > prox) { prox = T + 8 + Math.random() * 7; llega(); } pinta += dt; if (pinta > (quieto ? .5 : .062)) { pinta = 0; dibuja(quieto ? 3 : T); letreros(); } requestAnimationFrame(bucle); };
  requestAnimationFrame(bucle);
})();
