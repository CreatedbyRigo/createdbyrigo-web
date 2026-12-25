const W = 640, H = 360, lienzo = document.getElementById('escena'), cx = lienzo.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
cx.imageSmoothingEnabled = false;
const carga = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
const pixeles = (img, h = H) => { const c = document.createElement('canvas'); c.width = W; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); return g.getImageData(0, 0, W, h); };
// feet height for each depth of the picture: the further up, the smaller
const PROF = [[118, 4], [155, 6], [190, 9], [215, 12], [250, 18], [300, 31], [360, 50]];
const talla = y => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) { const [a, b] = PROF[i - 1], [c, d] = PROF[i]; return b + (d - b) * Math.max(0, y - a) / (c - a); } return 50; };
const PLAZA = [306, 258];
const CAMINOS = {
  sur: [[270, 385], [330, 352], [392, 334], [438, 316], [428, 302], [388, 289], [342, 276], PLAZA],
  oeste: [[118, 193], [84, 203], [80, 208], [98, 218], [132, 229], [164, 240], [215, 250], [262, 257], PLAZA],
  este: [[556, 199], [584, 207], [580, 216], [553, 232], [520, 241], [470, 248], [430, 259], [365, 259], PLAZA],
  castillo: [[334, 120], [331, 125], [345, 135], [359, 145], [343, 153], [312, 160], [297, 167], [310, 175], [331, 184], [326, 196], [338, 212], [340, 228], [326, 244], PLAZA]
};
const CORRO = [[296, 254], [312, 262], [326, 256], [284, 260], [336, 262], [304, 268], [272, 258], [350, 258], [322, 270], [262, 262], [338, 247], [291, 266], [362, 262], [249, 256], [346, 268], [330, 240]];
// what stands in front of a walker whose feet are higher up than its base line
const DELANTE = [[250, [[255, 232], [277, 229], [266, 218], [290, 205], [310, 212], [313, 245], [278, 250], [256, 249]]], [234, [[303, 205], [326, 199], [338, 212], [337, 232], [313, 234], [313, 212]]], [212, [[336, 184], [343, 172], [350, 184], [372, 188], [379, 198], [372, 214], [345, 212], [337, 208]]],
  [251, [[342, 224], [352, 213], [384, 213], [396, 220], [392, 250], [342, 250]]], [255, [[378, 243], [392, 231], [430, 232], [429, 251], [392, 256]]], [244, [[406, 212], [416, 205], [438, 206], [446, 214], [455, 232], [454, 244], [433, 244], [407, 232]]], [262, [[166, 238], [174, 229], [188, 229], [199, 243], [196, 258], [180, 262], [170, 256]]], [265, [[318, 256], [344, 253], [346, 264], [320, 266]]], [320, [[492, 296], [505, 280], [530, 282], [552, 298], [548, 312], [495, 314]]]];
const PRADO = [[[0, 262], [165, 262], [240, 281], [320, 291], [392, 299], [410, 314], [380, 323], [318, 338], [262, 352], [238, 360], [0, 360]], [[346, 274], [400, 259], [560, 237], [640, 236], [640, 360], [392, 360], [474, 320], [466, 306], [400, 285]], [[0, 186], [36, 186], [66, 212], [66, 236], [40, 262], [0, 262]], [[572, 240], [600, 215], [640, 218], [640, 262], [590, 268]]];
const PIEDRAS = [[72, 316, 162, 360], [533, 316, 592, 350], [120, 255, 330, 292]];

const ESPECIE = { US: ['girasol', '#f2b632'], FR: ['lavanda', '#8a6fc0'], DE: ['aciano', '#4a6fd0'], IE: ['trébol', '#5fae57'], SG: ['orquídea', '#d978b8'], BR: ['ipé amarillo', '#f6d23a'], NL: ['tulipán', '#e2553d'], ES: ['clavel', '#d8344a'], GB: ['rosa', '#e88aa0'], JP: ['cerezo', '#f6b9cc'] };
const paisDe = c => { try { return new Intl.DisplayNames(['es'], { type: 'region' }).of(c); } catch { return 'país desconocido'; } };
const OFICIO = { entrena: 'Recoge textos para entrenar', busca: 'Trabaja para un buscador', encargo: 'Viene por encargo de alguien', persona: 'Persona de paseo', otro: 'No dice a qué viene' };
const BOTS = [['GPTBot', 'entrena', 'US'], ['ClaudeBot', 'entrena', 'US'], ['ChatGPT-User', 'encargo', 'US'], ['Googlebot', 'busca', 'US'], ['PerplexityBot', 'busca', 'DE'], ['Claude-User', 'encargo', 'IE'], ['Bytespider', 'entrena', 'SG'], ['Bot sin nombre', 'otro', 'BR'], ['Bingbot', 'busca', 'NL'], ['MistralAI-User', 'encargo', 'FR'], ['Amazonbot', 'otro', 'US'], ['Applebot', 'busca', 'US'], ['Visitante de España', 'persona', 'ES'], ['Visitante de El Salvador', 'persona', 'SV'], ['Visitante de Argentina', 'persona', 'AR'], ['Visitante de Cuba', 'persona', 'CU']];

let gente = [], plantas = [], fase = 0, hora = null, marcado = null, numero = 0, T = 0;
const azar = a => a[Math.floor(Math.random() * a.length)];
function largo(c) { const s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); return s; }
function enCamino(c, s, d) { let i = 1; while (i < c.length - 1 && s[i] < d) i++; const k = Math.min(1, Math.max(0, (d - s[i - 1]) / (s[i] - s[i - 1] || 1))); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * k, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * k]; }
const puerta = (oficio, otra) => azar(['sur', 'oeste', 'este', 'castillo'].filter(p => p !== otra && (oficio !== 'persona' || p !== 'castillo')));
function entra(v, por) {
  const sitio = CORRO.findIndex((_, i) => !gente.some(g => g.sitio === i)), en = por || puerta(v.oficio), c = CAMINOS[en].slice(0, -1).concat([CORRO[sitio < 0 ? 0 : sitio]]);
  const g = { ...v, id: ++numero, f: ficha(v.clave, v.oficio, v.oficio === 'persona' || v.nombre === 'Bot sin nombre' ? undefined : [0, 4, 2, 8, 1, 3, 6, 9, 5, 7, 0, 8][BOTS.findIndex(b => b[0] === v.nombre)]), sitio: sitio < 0 ? 0 : sitio, en, c, s: largo(c), d: 0, est: 'llega', x: c[0][0], y: c[0][1], izq: false, desde: T };
  gente.push(g); lista(); return g;
}
function sale(g) { if (g.est === 'sale') return; const por = puerta(g.oficio, g.en), c = CAMINOS[por].slice(0, -1).reverse(); g.c = [[g.x, g.y], ...c]; g.s = largo(g.c); g.d = 0; g.est = 'sale';
  if (g.pais && ESPECIE[g.pais] && plantas.length < 90) { const a = Math.random(); plantas.push({ x: a < .5 ? 180 + Math.random() * 190 : 420 + Math.random() * 130, y: a < .5 ? 298 + Math.random() * 18 : 262 + Math.random() * 16, col: ESPECIE[g.pais][1] }); } }
function mueve(dt) {
  for (const g of gente) {
    if (g.est === 'espera') { if (!g.tu && T > g.hasta) sale(g); continue; }
    const px = g.x; g.d += dt * talla(g.y) * (g.tu ? 1.15 : .95); [g.x, g.y] = enCamino(g.c, g.s, g.d); if (Math.abs(g.x - px) > .02) g.izq = g.x < px;
    if (g.d >= g.s.at(-1)) { if (g.est === 'sale') g.fuera = true; else { g.est = 'espera'; g.hasta = T + 14 + Math.random() * 22; g.izq = g.x > 306; } }
  }
  if (gente.some(g => g.fuera)) { gente = gente.filter(g => !g.fuera); lista(); }
}

let cielo, base, viento, sello, C1, C2, I1, I2, suelo, recorte, ventanas = [];
const poli = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
function levanta() { // the ground with as many new houses as the town has earned
  const d = new ImageData(new Uint8ClampedArray(base.data), W, H), q = d.data;
  for (const [cap, id, n] of [[C1, I1, fase], [C2, I2, fase - N1]]) for (let i = 0; i < W * H; i++) { const k = id.data[i * 4]; if (k && k <= n) { q[i * 4] = cap.data[i * 4]; q[i * 4 + 1] = cap.data[i * 4 + 1]; q[i * 4 + 2] = cap.data[i * 4 + 2]; q[i * 4 + 3] = 255; } }
  suelo = d; const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(d, 0, 0); recorte = c;
  // windows: dark specks between two bright bits of wall
  ventanas = []; const luz = i => (q[i * 4] + q[i * 4 + 1] + q[i * 4 + 2]) / 3, visto = new Uint8Array(W * H);
  for (let y = 118; y < 250; y++) for (let x = 150; x < 580; x++) { const i = y * W + x; if (visto[i] || luz(i) > 118) continue; let a = 0, b = 0; for (let k = 1; k < 5; k++) { a = Math.max(a, luz(i - k)); b = Math.max(b, luz(i + k)); } if (a > 196 && b > 196) { ventanas.push([x, y]); for (let u = -3; u < 4; u++) for (let w = -3; w < 4; w++) visto[(y + u) * W + x + w] = 1; } }
}
const HORAS = [[0, 58, 66, 118, 1], [5.5, 74, 78, 128, .9], [7.5, 232, 190, 178, .25], [9.5, 252, 246, 238, 0], [16, 255, 255, 252, 0], [19, 255, 214, 178, .1], [20.5, 150, 126, 160, .7], [22, 70, 76, 128, 1], [24, 58, 66, 118, 1]];
function luzDe(h) { for (let i = 1; i < HORAS.length; i++) if (h <= HORAS[i][0]) { const a = HORAS[i - 1], b = HORAS[i], k = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * k); } }
const ahora = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
let cuadro;
function paisaje(t) {
  const o = cuadro.data, s = suelo.data, c = cielo.data, CH = cielo.height, mov = Math.floor(t * 1.1);
  for (let y = 0; y < CH; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (s[i + 3] > 128) continue; let u = (x + mov) % (2 * W); if (u >= W) u = 2 * W - 1 - u; const j = (y * W + u) * 4; o[i] = c[j]; o[i + 1] = c[j + 1]; o[i + 2] = c[j + 2]; o[i + 3] = 255; }
  for (let y = 58; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, i = p * 4; if (s[i + 3] <= 128) continue; let j = i, br = 1;
    if (viento[p]) { const am = 1 + (y - 230) / 90, r = Math.sin(x * .021 + y * .035 - t * 1.25) + .5 * Math.sin(x * .05 - t * 2.1), of = Math.round(am * .75 * (Math.sin(x * .13 + y * .4 - t * 2.6) * .55 + r * .6)); const xx = x + of; if (xx >= 0 && xx < W && viento[y * W + xx]) j = (y * W + xx) * 4; if (r > .95) br = 1 + (r - .95) * .22; }
    o[i] = s[j] * br; o[i + 1] = s[j + 1] * br; o[i + 2] = s[j + 2] * br; o[i + 3] = 255;
  }
  cx.putImageData(cuadro, 0, 0);
}
function aspas(x, y, r, a) { for (let k = 0; k < 4; k++) { const t = a + k * Math.PI / 2, ux = Math.cos(t), uy = Math.sin(t); for (let d = 1; d <= r; d++) { const px = Math.round(x + ux * d), py = Math.round(y + uy * d); cx.fillStyle = '#5b4634'; cx.fillRect(px, py, 1, 1); if (d > 3) { cx.fillStyle = '#f7ecd0'; cx.fillRect(Math.round(x + ux * d - uy), Math.round(y + uy * d + ux), 1, 1); cx.fillRect(Math.round(x + ux * d - uy * 2), Math.round(y + uy * d + ux * 2), 1, 1); } } } }
function dibuja(t) {
  paisaje(t); aspas(409, 158, 11, t * .7); aspas(451, 159, 11, t * .62 + .5);
  for (const p of plantas) { const v = Math.round(Math.sin(t * 2 + p.x) * .6); cx.fillStyle = '#4f6b35'; cx.fillRect(p.x | 0, (p.y | 0) - 5, 1, 5); cx.fillStyle = p.col; cx.fillRect((p.x | 0) - 1 + v, (p.y | 0) - 7, 3, 3); cx.fillStyle = '#5a3418'; cx.fillRect((p.x | 0) + v, (p.y | 0) - 6, 1, 1); }
  const orden = [...gente].sort((a, b) => a.y - b.y);
  for (const g of orden) {
    const h = Math.max(4, Math.round(talla(g.y))), w = Math.round(h * AN / AL), paso = g.est === 'espera' ? 0 : Math.floor(t * 6 + g.id) % 4, x = Math.round(g.x - w / 2), y = Math.round(g.y - h * 29 / 30);
    cx.fillStyle = 'rgba(40,26,14,.28)'; cx.fillRect(Math.round(g.x - w * .3), Math.round(g.y) - 1, Math.round(w * .6), Math.max(1, Math.round(h / 16)));
    if (g.izq) { cx.save(); cx.translate(2 * x + w, 0); cx.scale(-1, 1); } cx.drawImage(sprite(g.f, paso), x, y, w, h); if (g.izq) cx.restore();
    g.caja = [x, y, w, h];
    for (const [b, p] of DELANTE) if (g.y < b && x < Math.max(...p.map(q => q[0])) && x + w > Math.min(...p.map(q => q[0]))) { cx.save(); cx.beginPath(); p.forEach(([u, v], i) => i ? cx.lineTo(u, v) : cx.moveTo(u, v)); cx.clip(); cx.beginPath(); cx.rect(x - 1, y - 1, w + 2, h + 2); cx.clip(); cx.drawImage(recorte, 0, 0); cx.restore(); }
  }
  // the portfolio's starlings, passing by
  cx.fillStyle = '#4a4258'; const bx = (t * 14) % 900 - 130; for (let i = 0; i < 17; i++) { const x = bx + Math.sin(i * 2.3 + t * .6) * 26 + (i % 5) * 6, y = 46 + Math.cos(i * 1.7 + t * .8) * 11, a = Math.sin(t * 9 + i) > 0; cx.fillRect(x | 0, y | 0, 1, 1); cx.fillRect((x | 0) - 1, (y | 0) + (a ? -1 : 0), 1, 1); cx.fillRect((x | 0) + 1, (y | 0) + (a ? -1 : 0), 1, 1); }
  const L = luzDe(hora ?? ahora()); cx.globalCompositeOperation = 'multiply'; cx.fillStyle = `rgb(${L[0] | 0},${L[1] | 0},${L[2] | 0})`; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over';
  if (L[3] > .3) { const n = Math.min(1, .25 + gente.length / 14); for (const [i, [x, y]] of ventanas.entries()) if ((i * 7919 % 100) / 100 < n) { cx.fillStyle = `rgba(255,205,105,${L[3] * .95})`; cx.fillRect(x, y, 2, 2); cx.fillStyle = `rgba(255,180,80,${L[3] * .16})`; cx.fillRect(x - 2, y - 2, 6, 6); }
    for (const g of gente) if (g.caja && g.y > 236) { const [x, y, w, h] = g.caja, a = x + w / 2, b = y + h * .55, r = Math.max(9, h * .95), l = cx.createRadialGradient(a, b, 1, a, b, r); l.addColorStop(0, `rgba(255,200,110,${L[3] * .5})`); l.addColorStop(1, 'rgba(255,190,90,0)'); cx.globalCompositeOperation = 'soft-light'; cx.fillStyle = l; cx.fillRect(a - r, b - r, r * 2, r * 2); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .28; cx.fillRect(a - r, b - r, r * 2, r * 2); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; } }
}
function letreros() {
  const e = lienzo.clientWidth / W, pon = (n, g, dy) => { n.hidden = !g || !g.caja; if (n.hidden) return; n.style.transform = `translate(${(g.caja[0] + g.caja[2] / 2) * e}px,${(g.caja[1]) * e - dy}px) translate(-50%,-100%)`; };
  pon($('yo'), gente.find(g => g.tu), 6); const m = gente.find(g => g.id === marcado); pon($('otro'), m && !m.tu ? m : null, 6);
}
function lista() {
  const n = gente.length; $('cuantos').textContent = n === 1 ? 'Una sola visita.' : `${n} visitantes, contándote a ti.`;
  $('gente').innerHTML = gente.map(g => `<li><button type="button" data-id="${g.id}"><canvas width="${AN}" height="${AL}"></canvas><span><b>${g.tu ? 'Tú' : esc(g.nombre)}</b> ${g.tu ? 'Estás aquí ahora' : `${OFICIO[g.oficio]}. Conexión: ${esc(paisDe(g.pais))}`}</span></button></li>`).join('');
  [...$('gente').querySelectorAll('canvas')].forEach((c, i) => c.getContext('2d').drawImage(sprite(gente[i].f, 0), 0, 0));
}
function senala(id) { marcado = id; const g = gente.find(x => x.id === id); if (g && !g.tu) $('otro').textContent = g.nombre; }
function retrato(g) { const c = $('retrato').getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, AN, AL); c.drawImage(sprite(g.f, 0), 0, 0); $('comoeres').textContent = describe(g.f) + '.'; }
function pueblo() { const t = N1 + N2; $('fase').value = fase; $('nfase').textContent = fase === 0 ? 'Aldea' : fase < N1 ? 'Aldea que crece' : fase < N1 + 14 ? 'Pueblo' : fase < t ? 'Pueblo grande' : 'Ciudad'; levanta(); }

(async () => {
  const [ib, ic, i1, i2, d1, d2] = await Promise.all(['base', 'cielo', 'capa1', 'capa2', 'capa1_id', 'capa2_id'].map(k => carga(ARTE[k])));
  base = pixeles(ib); cielo = pixeles(ic, ic.height); C1 = pixeles(i1); C2 = pixeles(i2); I1 = pixeles(d1); I2 = pixeles(d2); cuadro = cx.createImageData(W, H);
  const m = document.createElement('canvas'); m.width = W; m.height = H; const g = m.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; PRADO.forEach(p => poli(g, p)); PIEDRAS.forEach(([a, b, c, d]) => g.clearRect(a, b, c - a, d - b)); const q = g.getImageData(0, 0, W, H).data; viento = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) viento[i] = q[i * 4 + 3] > 128 ? 1 : 0;
  let clave; try { clave = sessionStorage.getItem('descansadero') } catch {} if (!clave) { clave = 'persona-' + Math.random().toString(36).slice(2); try { sessionStorage.setItem('descansadero', clave) } catch {} }
  $('fase').max = N1 + N2; pueblo();
  [0, 5, 12, 3].forEach((i, k) => { const g = entra({ nombre: BOTS[i][0], oficio: BOTS[i][1], pais: BOTS[i][2], clave: BOTS[i][0] + BOTS[i][2] }); if (k < 3) { g.d = g.s.at(-1); } });
  const yo = entra({ nombre: 'Tú', oficio: 'persona', clave, tu: true }, 'sur'); yo.d = 70; retrato(yo);
  $('otraropa').onclick = () => { clave = 'persona-' + Math.random().toString(36).slice(2); try { sessionStorage.setItem('descansadero', clave) } catch {} yo.f = ficha(clave, 'persona'); retrato(yo); lista(); };
  const llega = () => { const libres = BOTS.filter(b => !gente.some(g => g.nombre === b[0])); if (!libres.length || gente.length > 15) return; const b = azar(libres); entra({ nombre: b[0], oficio: b[1], pais: b[2], clave: b[0] + b[2] }); if (fase < N1 + N2) { fase++; pueblo(); } };
  $('llega').onclick = llega; $('fase').oninput = e => { fase = +e.target.value; pueblo(); };
  const ponHora = () => { const h = hora ?? ahora(); $('nhora').textContent = `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`; };
  $('hora').value = ahora(); $('hora').oninput = e => { hora = +e.target.value; ponHora(); }; ponHora();
  $('gente').onclick = e => { const b = e.target.closest('button'); if (b) { senala(+b.dataset.id); $('marco').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); } };
  lienzo.onclick = e => { const r = lienzo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; const g = [...gente].sort((a, b) => b.y - a.y).find(g => g.caja && x > g.caja[0] - 3 && x < g.caja[0] + g.caja[2] + 3 && y > g.caja[1] - 3 && y < g.caja[1] + g.caja[3] + 3); senala(g ? g.id : null); };
  $('combina').textContent = new Intl.NumberFormat('es-ES').format(COMBINACIONES);
  $('muestra').innerHTML = '<canvas width="24" height="30"></canvas>'.repeat(48); const of = ['entrena', 'busca', 'encargo', 'otro', 'persona', 'persona'];
  [...$('muestra').children].forEach((c, i) => c.getContext('2d').drawImage(sprite(ficha('muestra' + i, of[i % 6]), 0), 0, 0));
  const marco = $('marco'); marco.scrollLeft = (marco.scrollWidth - marco.clientWidth) * .55;
  let ant = performance.now(), prox = 7, pinta = 0; window.__listo = true;
  const bucle = ms => { const dt = Math.min(.1, (ms - ant) / 1000); ant = ms; T += dt; mueve(dt); if (T > prox) { prox = T + 7 + Math.random() * 6; llega(); } pinta += dt; if (pinta > (quieto ? .5 : .062)) { pinta = 0; dibuja(quieto ? 3 : T); letreros(); } requestAnimationFrame(bucle); };
  requestAnimationFrame(bucle);
})();
