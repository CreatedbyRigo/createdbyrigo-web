const W = 1344, H = 756, lienzo = document.getElementById('escena'), cx = lienzo.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
cx.imageSmoothingQuality = 'high';
const carga = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
const hoja = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const PROF = [[400, 78], [440, 90], [500, 114], [560, 138], [640, 174], [700, 200], [756, 224]];
const talla = y => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) { const [a, b] = PROF[i - 1], [c, d] = PROF[i]; return b + (d - b) * Math.max(0, y - a) / (c - a); } return 230; };
const SENDA = [[212, 410], [206, 432], [188, 470], [186, 505], [228, 556], [300, 606], [400, 658], [520, 698], [640, 716], [760, 706], [880, 672], [980, 640], [1064, 604], [1108, 562], [1150, 530], [1188, 512]];
const ESCALERA = [[640, 960], [668, 760]];
// [on the wall?, where they get to on foot, where they rest]
const SITIOS = [[1, 604, 668, 584, 596], [0, 402, 706], [1, 752, 676, 742, 610], [0, 846, 716], [1, 300, 560, 286, 492], [0, 92, 520], [1, 968, 628, 944, 570], [0, 1140, 548], [1, 498, 640, 484, 566], [0, 960, 704], [1, 860, 664, 838, 612], [0, 276, 640], [1, 408, 606, 392, 536], [0, 560, 740]];
const DELANTE = [[900, [[100, 465], [133, 465], [133, 756], [96, 756]]], [900, [[136, 524], [192, 524], [192, 628], [136, 628]]], [900, [[118, 480], [186, 480], [186, 502], [118, 502]]], [472, [[262, 368], [273, 368], [273, 468], [262, 468]]], [900, [[1131, 582], [1240, 560], [1240, 756], [1064, 756], [1064, 690]]]];
const FAROLES = [[165, 584, 150], [247, 390, 62], [1012, 436, 90]];
const MATAS = [[[0, 288], [150, 288], [160, 440], [0, 440]], [[165, 610], [272, 622], [272, 700], [158, 690]], [[268, 640], [410, 640], [410, 756], [268, 756]], [[366, 290], [455, 290], [455, 395], [366, 395]], [[590, 306], [645, 306], [645, 368], [590, 368]], [[995, 680], [1070, 668], [1040, 756], [930, 756]]];

const paisDe = c => { try { return new Intl.DisplayNames(['es'], { type: 'region' }).of(c); } catch { return 'país desconocido'; } };
const OFICIO = { entrena: 'Recoge textos para entrenar', busca: 'Trabaja para un buscador', encargo: 'Viene por encargo de alguien', persona: 'Persona de paseo', otro: 'No dice a qué viene' };
const BOTS = [['GPTBot', 'entrena', 'US', { bicho: 0 }], ['ClaudeBot', 'entrena', 'US', { cabeza: 4 }], ['ChatGPT-User', 'encargo', 'US', { bicho: 12 }], ['Googlebot', 'busca', 'US', { bicho: 6 }], ['PerplexityBot', 'busca', 'DE', { bicho: 8 }], ['Claude-User', 'encargo', 'IE', { bicho: 14 }], ['Bytespider', 'entrena', 'SG', { bicho: 2 }], ['Bot sin nombre', 'otro', 'BR', { bicho: 15 }], ['Bingbot', 'busca', 'NL', { bicho: 7 }], ['MistralAI-User', 'encargo', 'FR', { bicho: 13 }], ['Amazonbot', 'otro', 'US', { cabeza: 7 }], ['Applebot', 'busca', 'US', { cabeza: 8 }],
  ['CCBot', 'entrena', 'US', { bicho: 4 }], ['Meta-ExternalAgent', 'entrena', 'US', { bicho: 1 }], ['DuckAssistBot', 'busca', 'US', { cabeza: 1 }], ['Bot que da otro nombre', 'otro', 'NL', { bicho: 16 }], ['Agente sin firma', 'otro', 'FR', { bicho: 5 }], ['Bot antiguo', 'otro', 'DE', { bicho: 17 }], ['Lector de radio', 'otro', 'ES', { cabeza: 0 }],
  ['Visitante de España', 'persona', 'ES', {}], ['Visitante de El Salvador', 'persona', 'SV', { bicho: 10 }], ['Visitante de Argentina', 'persona', 'AR', {}], ['Visitante de Cuba', 'persona', 'CU', { bicho: 9 }], ['Visitante de México', 'persona', 'MX', { bicho: 3 }]];

let gente = [], fase = 0, hora = null, marcado = null, numero = 0, T = 0;
const azar = a => a[Math.floor(Math.random() * a.length)];
function largo(c) { const s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); return s; }
function enCamino(c, s, d) { let i = 1; while (i < c.length - 1 && s[i] < d) i++; const k = Math.min(1, Math.max(0, (d - s[i - 1]) / (s[i] - s[i - 1] || 1))); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * k, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * k]; }
const LS = largo(SENDA);
function pegado(x, y) { let m = [1e9, 0]; for (let d = 0; d <= LS.at(-1); d += 6) { const [a, b] = enCamino(SENDA, LS, d), r = Math.hypot(a - x, (b - y) * 1.4); if (r < m[0]) m = [r, d]; } return m[1]; }
function tramo(a, b) { const i = SENDA.filter((_, k) => LS[k] > Math.min(a, b) && LS[k] < Math.max(a, b)); if (a > b) i.reverse(); return [enCamino(SENDA, LS, a), ...i, enCamino(SENDA, LS, b)]; }
function ruta(puerta, S) { const d = pegado(S[1], S[2]), e = puerta === 'arcos' ? LS.at(-1) : puerta === 'castillo' ? 0 : pegado(668, 712); return [...(puerta === 'abajo' ? ESCALERA : []), ...tramo(e, d), [S[1], S[2]]]; }
function entra(v, por) { // machines come in through the arches, people on foot
  const f = v.f || ficha(v.clave, v.oficio, v.forma), animal = f.bicho !== undefined, muro = animal ? +GATO.includes(f.bicho) : f.traje < 6 ? 1 : 0;
  const libres = SITIOS.map((_, i) => i).filter(i => SITIOS[i][0] === muro && !gente.some(g => g.sitio === i)); if (!libres.length) return;
  // the free place with most room around it; the visitor who is looking gets the middle of the scene
  const hueco = i => Math.min(400, ...gente.map(g => Math.hypot(SITIOS[g.sitio][1] - SITIOS[i][1], (SITIOS[g.sitio][2] - SITIOS[i][2]) * 1.3))) - (v.tu ? Math.abs(SITIOS[i][1] - 650) * .8 : 0);
  const sitio = v.sitio ?? libres.reduce((a, b) => hueco(b) > hueco(a) ? b : a), en = por || (f.persona ? azar(['castillo', 'abajo']) : 'arcos'), c = ruta(en, SITIOS[sitio]);
  const g = { ...v, id: ++numero, f, sitio, en, c, s: largo(c), d: 0, est: 'llega', x: c[0][0], y: c[0][1], izq: false, sube: 0, alfa: en === 'abajo' ? 1 : 0, fase: Math.random(), n: 0, vx: c[0][0], vy: c[0][1], nace: T };
  gente.push(g); lista(); return g;
}
function mueve(dt) {
  for (const g of gente) {
    if (g.est === 'descansa') { g.sube = Math.min(1, g.sube + dt * 2.2); if (!g.tu && T > g.hasta) g.est = 'baja'; continue; }
    if (g.est === 'baja') { g.sube -= dt * 2.2; if (g.sube <= 0) { g.sube = 0; g.por = azar(['castillo', 'arcos', 'abajo'].filter(p => p !== g.en)); g.c = ruta(g.por, SITIOS[g.sitio]).reverse(); g.s = largo(g.c); g.d = 0; g.est = 'sale'; } continue; }
    const px = g.x, resta = g.s.at(-1) - g.d, [, ritmo, zancada] = andar(g.f), h = talla(g.y), v = dt * h * ritmo * (g.tu ? 1.15 : 1); g.d += v; [g.x, g.y] = enCamino(g.c, g.s, g.d); if (Math.abs(g.x - px) > .02) g.izq = g.x < px;
    g.alfa = g.est === 'llega' ? Math.min(1, g.alfa + dt * .7) : g.por !== 'abajo' && resta < 40 ? Math.max(0, resta / 40) : 1;
    // the figure only moves when its drawing changes, so the feet hold the ground
    g.fase += v / (h * zancada); const m = zancada < .62 ? 6 : 12, n = Math.floor(g.fase * m) % m * (12 / m); // short legs step often: half the drawings, same beat
    if (n !== g.n) { g.n = n; g.vx = g.x; g.vy = g.y; if (n % 4 === 0) borron(g); }
    if (g.d >= g.s.at(-1)) { if (g.est === 'sale') g.fuera = true; else { g.est = 'descansa'; g.vx = g.x; g.vy = g.y; g.izq = SITIOS[g.sitio][1] > 860 && SITIOS[g.sitio][1] < 1000; g.hasta = T + 26 + Math.random() * 34; } }
  }
  if (gente.some(g => g.fuera)) { gente = gente.filter(g => !g.fuera); lista(); }
}
// resting drawings go forth and back, with a pause at each end, each visitor at its own beat
function reposo(g, t) { const n = dibujos(g.f, 1), pausa = 3 + g.id % 4, giro = 2 * (n - 1) + 2 * pausa, k = Math.floor(t * 5 + g.id * 7.3) % giro; return k < pausa ? 0 : k < pausa + n - 1 ? k - pausa : k < 2 * pausa + n - 1 ? n - 1 : giro - k; }

// what a charcoal drawing keeps when a figure is rubbed out and drawn again a step further on
const rastro = hoja(W, H), rx = rastro.getContext('2d'); let limpia = 0;
function figura(c, g, d, x, y, h, ex = 1, ey = 1) { const e = h / 412 / Q; c.save(); c.translate(x, y); c.scale(g.izq ? -e * ex : e * ex, e * ey); c.drawImage(d.c, -d.x, -d.y); c.restore(); }
function borron(g) { rx.globalAlpha = .13 * g.alfa; rx.globalCompositeOperation = 'source-over'; figura(rx, g, dibujo(g.f, 0, g.n, false), g.vx, g.vy, talla(g.vy)); }
function seBorra(dt) { if ((limpia += dt) < .4) return; limpia = 0; rx.globalAlpha = 1; rx.globalCompositeOperation = 'destination-out'; rx.fillStyle = 'rgba(0,0,0,.05)'; rx.fillRect(0, 0, W, H); }

let fondo, ciudad, ids, lapiz, pueblo_, nuevas = []; const VX = 600, VY = 300;
function levanta(desde) { // houses inked so far; the ones just earned are inked in little by little
  const n = Math.floor(fase), g = pueblo_.getContext('2d'), d = ciudad.getContext('2d').getImageData(0, 0, 744, 320), q = d.data; for (let i = 0; i < 744 * 320; i++) q[i * 4 + 3] = ids[i * 4] && ids[i * 4] <= n ? 255 : 0; g.putImageData(d, 0, 0);
  const l = lapiz.vista.getContext('2d'); l.globalCompositeOperation = 'copy'; l.drawImage(lapiz.img, 0, 0); const e = l.getImageData(0, 0, 744, 320); for (let i = 0; i < 744 * 320; i++) if (ids[i * 4] && ids[i * 4] <= n) e.data[i * 4 + 3] = 0; l.putImageData(e, 0, 0);
  if (desde === n - 1) nuevas.push([n - 1, T]);
}
const HORAS = [[0, 84, 92, 132, 1], [5.5, 96, 100, 138, .9], [7.5, 236, 212, 200, .2], [9.5, 255, 255, 255, 0], [17.5, 255, 255, 255, 0], [19, 255, 226, 198, .2], [20.5, 176, 152, 168, .7], [22, 94, 100, 138, 1], [24, 84, 92, 132, 1]];
function luzDe(h) { for (let i = 1; i < HORAS.length; i++) if (h <= HORAS[i][0]) { const a = HORAS[i - 1], b = HORAS[i], k = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * k); } }
const ahora = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
function trazo(p) { cx.beginPath(); p.forEach(([u, v], i) => i ? cx.lineTo(u, v) : cx.moveTo(u, v)); cx.closePath(); }
function bomba(t) { // the wind pump, drawn with the same pen
  cx.save(); cx.translate(412, 175); cx.strokeStyle = '#2c221c'; cx.lineWidth = 1.6; cx.fillStyle = '#d9c7a6'; trazo([[-6, -3], [-32, -15], [-27, 1], [-32, 15], [-6, 4]]); cx.fill(); cx.stroke();
  for (let k = 0; k < 6; k++) { cx.save(); cx.rotate(t * .5 + k * Math.PI / 3); trazo([[4, -1.5], [25, -6], [27, 3], [4, 2]]); cx.fillStyle = k % 2 ? '#a98f74' : '#cdb795'; cx.fill(); cx.stroke(); cx.lineWidth = .7; cx.beginPath(); for (let i = 9; i < 25; i += 3) { cx.moveTo(i, -2 - i / 8); cx.lineTo(i + 1, 1.6); } cx.stroke(); cx.restore(); } cx.fillStyle = '#2c221c'; cx.beginPath(); cx.arc(0, 0, 3, 0, 7); cx.fill(); cx.restore();
}
function viento(t) { for (const [n, p] of MATAS.entries()) { const xs = p.map(a => a[0]), ys = p.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); cx.save(); trazo(p); cx.clip(); for (let y = y0; y < y1; y += 4) { const k = 1 - (y - y0) / (y1 - y0), d = Math.sin(t * 1.5 + n * 2 - y * .035) * 2.1 * k * Math.sin(Math.min(1, k * 3) * 1.57); cx.drawImage(fondo, x0, y, x1 - x0, 4.6, x0 + d, y, x1 - x0, 4.6); } cx.restore(); } }
const ALTO = [.17, .25, .23, .14, .3, .3];
function cosa(i, x, y, h) { const p = PIEZAS.cosas[i], e = ALTO[i] * h / p.h; cx.drawImage(LAM.cosas, p.x, 0, p.w, p.h, x - p.w * e / 2, y - p.h * e, p.w * e, p.h * e); }
function dibuja(t) {
  const paso = Math.floor(t * 12) / 12; // drawn on twelves, like something moved by hand
  cx.drawImage(fondo, 0, 0); cx.globalAlpha = .62; cx.drawImage(lapiz.vista, VX, VY); cx.globalAlpha = 1; cx.drawImage(pueblo_, VX, VY);
  nuevas = nuevas.filter(n => T - n[1] < 3); for (const [i, t0] of nuevas) { const [x, y] = CASAS[i], k = Math.max(0, (T - t0) / 3); cx.strokeStyle = `rgba(162,69,47,${1 - k})`; cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(x, y + 3, 16 + k * 16, 10 + k * 10, 0, 0, 7); cx.stroke(); }
  viento(paso); bomba(paso); cx.drawImage(rastro, 0, 0);
  const L = luzDe(hora ?? ahora());
  const cruza = gente.filter(g => g.x > 1140 && g.alfa < 1).reduce((m, g) => Math.max(m, Math.sin(g.alfa * Math.PI)), 0);
  if (cruza > .02) { cx.save(); cx.strokeStyle = `rgba(162,69,47,${cruza * .55})`; cx.lineWidth = 1; cx.beginPath(); for (let i = 0; i < 26; i++) { const a = -Math.PI * (i + .5) / 26, r = 44 + (i % 3) * 5; cx.moveTo(1190 + Math.cos(a) * r, 420 + Math.sin(a) * r * .8); cx.lineTo(1190 + Math.cos(a) * (r + 16), 420 + Math.sin(a) * (r + 16) * .8); } cx.stroke(); cx.restore(); }
  for (const g of [...gente].sort((a, b) => a.y - b.y)) {
    const S = SITIOS[g.sitio], X = g.vx, Y = g.vy, h = talla(Y), k = Math.round(g.sube * 4) / 4, anda = g.est === 'llega' || g.est === 'sale', animal = g.f.bicho !== undefined, modo = andar(g.f)[3], flota = modo === 'flota';
    const de = dibujo(g.f, 0, g.n, g.tu), s = dibujo(g.f, 1, reposo(g, t), g.tu), sx = S[0] ? S[3] : X, sy = S[0] ? S[4] + h * (animal ? .045 : .3) : Y + h * .015, aire = flota ? h * (.05 + .02 * Math.sin(t * 1.6 + g.id)) : 0;
    const w0 = (animal ? de.ancho * .42 : 85) / 412 * h; cx.globalAlpha = g.alfa * (S[0] ? 1 - k * .75 : 1) * (flota ? .5 : 1); cx.strokeStyle = 'rgba(44,34,28,.5)'; cx.lineWidth = 1; cx.beginPath(); for (let i = -4; i < 6; i++) { const w = w0 * Math.sqrt(1 - (i / 6.5) ** 2); cx.moveTo(X - w + i, Y + i * h * .008); cx.lineTo(X + w * 1.1 + i, Y + i * h * .008); } cx.stroke(); cx.globalAlpha = g.alfa;
    if (!animal && k > .5) { const lado = g.izq ? -1 : 1, by = S[0] ? S[2] - h * .03 : Y + h * .04, bx = S[0] ? S[3] + lado * h * .3 : X + lado * h * .42; cx.globalAlpha = g.alfa * (k - .5) * 2; cosa(EQUIPAJE[g.f.oficio][0], bx + lado * h * .22, by - h * .02, h); cosa(0, bx, by + h * .03, h); }
    const tinta = g.alfa * (flota ? .86 : 1), salto = anda && modo === 'salta' ? Math.abs(Math.sin(g.n / 12 * Math.PI * 2)) * h * .07 : 0, estira = anda && modo === 'repta' ? 1 + .07 * Math.sin(g.n / 12 * Math.PI * 2) : 1, aliento = 1 + .009 * Math.sin(Math.floor(t * 6) / 6 * 1.7 + g.id * 2);
    if (k < 1) { cx.globalAlpha = tinta * (1 - k); figura(cx, g, de, X + (sx - X) * k, Y + (sy - Y) * k - salto - aire, h, estira, 2 - estira); }
    if (k > 0) { cx.globalAlpha = tinta * k; figura(cx, g, s, sx, sy - aire, h, 1, aliento); }
    cx.globalAlpha = 1; const d = k > .5 ? s : de, al = d.alto * h / 412, an = Math.max(h * .3, (animal ? d.ancho : 165) * h / 412); g.caja = [(k > .5 ? sx : X) - an / 2, (k > .5 ? sy : Y) - al - aire, an, al];
    for (const [b, p] of DELANTE) if (g.y < b && g.caja[0] - 10 < Math.max(...p.map(q => q[0])) && g.caja[0] + g.caja[2] + 10 > Math.min(...p.map(q => q[0]))) { cx.save(); trazo(p); cx.clip(); cx.drawImage(fondo, 0, 0); cx.restore(); }
  }
  // the portfolio's starlings, passing by
  cx.strokeStyle = '#2c221c'; cx.lineWidth = 1.3; const bx = (paso * 24) % 2100 - 330; cx.beginPath(); for (let i = 0; i < 23; i++) { const x = bx + Math.sin(i * 2.3 + paso * .5) * 62 + (i % 5) * 14, y = 74 + Math.cos(i * 1.7 + paso * .7) * 30, a = Math.sin(paso * 8 + i) * 3; cx.moveTo(x - 5, y - a); cx.quadraticCurveTo(x - 2, y - 2, x, y); cx.quadraticCurveTo(x + 2, y - 2, x + 5, y - a); } cx.stroke();
  if (L[3] > 0 || L[0] < 254) { cx.globalCompositeOperation = 'multiply'; cx.fillStyle = `rgb(${L[0] | 0},${L[1] | 0},${L[2] | 0})`; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over'; }
  if (L[3] > .3) {
    const n = Math.min(1, .35 + gente.length / 16), nc = Math.floor(fase); for (const [i, [x, y]] of CASAS.entries()) if (i < nc && (i * 7919 % 100) / 100 < n) { cx.fillStyle = `rgba(255,206,120,${L[3]})`; cx.fillRect(x - 3, y + 7, 2, 3); if (i % 2) cx.fillRect(x + 3, y + 8, 2, 3); } if (!nc) for (const [x, y] of [[732, 418], [748, 398], [786, 398], [815, 392], [777, 427], [848, 411]]) { cx.fillStyle = `rgba(255,206,120,${L[3]})`; cx.fillRect(x, y + 10, 3, 3); }
    const brilla = (x, y, r, f) => { const l = cx.createRadialGradient(x, y, 1, x, y, r); l.addColorStop(0, `rgba(255,208,130,${L[3] * f})`); l.addColorStop(1, 'rgba(255,180,90,0)'); cx.globalCompositeOperation = 'soft-light'; cx.fillStyle = l; cx.fillRect(x - r, y - r, r * 2, r * 2); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .3; cx.fillRect(x - r, y - r, r * 2, r * 2); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; };
    FAROLES.forEach(([x, y, r], i) => { const v = 1 + .04 * Math.sin(paso * 7 + i * 2); brilla(x, y, r * 2 * v, .7); brilla(x, y, r * .4, 1); });
    for (const g of gente) if (g.caja) brilla(g.caja[0] + g.caja[2] / 2, g.caja[1] + g.caja[3] * .5, g.caja[3] * .8, .15 * g.alfa);
  }
}
function letreros() {
  const e = lienzo.clientWidth / W, pon = (n, g) => { n.hidden = !g || !g.caja; if (n.hidden) return; n.style.transform = `translate(${(g.caja[0] + g.caja[2] / 2) * e}px,${g.caja[1] * e - 6}px) translate(-50%,-100%)`; };
  pon($('yo'), gente.find(g => g.tu)); const m = gente.find(g => g.id === marcado); pon($('otro'), m && !m.tu ? m : null);
}
// a portrait fills its little canvas, whatever the size of the creature; it walks while the page is open
const retratar = (c, g, pose = 0, n = 0) => { const x = c.getContext('2d'), d = dibujo(g.f, pose, n, g.tu), e = Math.min(c.width * .94 / (d.ancho * Q + 8), c.height * .95 / (d.alto * Q)); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; const u = Math.min(e, 1.25 * c.height / 330); const ax = g.f.bicho === undefined ? d.x : d.c.width / 2; x.drawImage(d.c, c.width / 2 - ax * u, c.height * .98 - d.y * u, d.c.width * u, d.c.height * u); };
function lista() {
  const n = gente.length; $('cuantos').textContent = n === 1 ? 'Solo tú, de momento.' : `${n} en el mirador, contándote a ti.`;
  $('gente').innerHTML = gente.map(g => `<li><button type="button" data-id="${g.id}"><canvas width="150" height="220"></canvas><span><b>${g.tu ? 'Tú' : esc(g.nombre)}</b> ${g.tu ? 'Estás aquí ahora' : `${OFICIO[g.oficio]}. Conexión: ${esc(paisDe(g.pais))}`}</span></button></li>`).join('');
  [...$('gente').querySelectorAll('canvas')].forEach((c, i) => retratar(c, gente[i]));
}
function senala(id) { marcado = id; const g = gente.find(x => x.id === id); if (g && !g.tu) $('otro').textContent = g.nombre; }
function pueblo(desde) { const t = CASAS.length; $('fase').value = fase; $('nfase').textContent = fase === 0 ? 'Siete casas' : fase < 20 ? 'Aldea' : fase < 55 ? 'Pueblo' : fase < t ? 'Pueblo grande' : 'Ciudad'; levanta(desde); }

(async () => {
  const [b, c, d, l, ...m] = await Promise.all(['base', 'ciudad', 'ciudad_id', 'lapiz', 'cabezas', 'andan', 'sentados', 'criaturas', 'reposo', 'cosas'].map(k => ARTE[k] ? carga(ARTE[k]) : null));
  fondo = b; ['cabezas', 'andan', 'sentados', 'criaturas', 'reposo', 'cosas'].forEach((k, i) => LAM[k] = m[i]); const V = () => hoja(744, 320);
  ciudad = V(); ciudad.getContext('2d', { willReadFrequently: true }).drawImage(c, 0, 0); const i = V().getContext('2d'); i.drawImage(d, 0, 0); ids = i.getImageData(0, 0, 744, 320).data; pueblo_ = V(); lapiz = { img: l, vista: V() };
  let clave; try { clave = sessionStorage.getItem('descanso') } catch {} if (!clave) { clave = 'persona-' + Math.random().toString(36).slice(2); try { sessionStorage.setItem('descanso', clave) } catch {} }
  $('fase').max = CASAS.length; pueblo();
  const llama = (i, por, sitio) => entra({ sitio, nombre: BOTS[i][0], oficio: BOTS[i][1], pais: BOTS[i][2], forma: BOTS[i][3], clave: BOTS[i][0] + BOTS[i][2] }, por);
  const que = n => BOTS.findIndex(b => b[0] === n);
  [['GPTBot', 5], ['Googlebot', 1], ['Bot sin nombre', 7], ['ClaudeBot', 0], ['Visitante de El Salvador', 10], ['DuckAssistBot', 12]].forEach(([n, s]) => { const g = llama(que(n), undefined, s); if (g) { g.d = g.s.at(-1); [g.x, g.y] = g.c.at(-1); g.vx = g.x; g.vy = g.y; g.alfa = 1; g.sube = 1; g.est = 'descansa'; g.hasta = T + 16 + Math.random() * 40; } });
  for (const [n, por, d] of [['ChatGPT-User', 'arcos', 150], ['Bingbot', 'castillo', 210], ['Bot que da otro nombre', 'arcos', 20]]) { const g = llama(que(n), por); if (g) { g.d = d; g.alfa = 1; } }
  let yo; const vestir = forma => { const f = ficha(clave, 'persona', forma); if (yo) gente = gente.filter(g => g !== yo); yo = entra({ nombre: 'Tú', oficio: 'persona', clave, f, tu: true }, 'castillo'); if (!yo) { f.traje = (f.traje + 6) % 12; f.bicho = undefined; yo = entra({ nombre: 'Tú', oficio: 'persona', clave, f, tu: true }, 'castillo'); } retratar($('retrato'), yo); $('comoeres').textContent = describe(yo.f) + '.'; };
  vestir(); yo.d = 60; yo.alfa = 1;
  $('otraropa').onclick = () => { clave = 'persona-' + Math.random().toString(36).slice(2); try { sessionStorage.setItem('descanso', clave) } catch {} vestir(); };
  const llega = () => { const libres = BOTS.map((_, i) => i).filter(i => !gente.some(g => g.nombre === BOTS[i][0])); if (!libres.length || gente.length > 12) return; if (llama(azar(libres)) && fase < CASAS.length) { fase++; pueblo(fase - 1); } };
  $('llega').onclick = llega; $('fase').oninput = e => { fase = +e.target.value; pueblo(); };
  const ponHora = () => { const h = hora ?? ahora(); $('nhora').textContent = `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`; };
  $('hora').value = ahora(); $('hora').oninput = e => { hora = +e.target.value; ponHora(); }; ponHora();
  $('gente').onclick = e => { const b = e.target.closest('button'); if (b) { senala(+b.dataset.id); $('marco').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); } };
  lienzo.onclick = e => { const r = lienzo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, g = [...gente].sort((a, b) => b.y - a.y).find(g => g.caja && x > g.caja[0] && x < g.caja[0] + g.caja[2] && y > g.caja[1] && y < g.caja[1] + g.caja[3]); senala(g ? g.id : null); };
  $('combina').textContent = new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(COMBINACIONES);
  const elenco = [...$('elenco').children].map((c, i) => { const m = i % 3, q = Math.floor(i / 3), f = m === 0 ? { bicho: [0, 6, 12, 9, 2, 7, 15, 3, 13, 1, 10, 17][q % 12] } : m === 1 ? { cabeza: q % 12 } : { bicho: q % 2 ? [16, 5, 8, 14, 11, 4][q >> 1] : undefined, persona: true, cabeza: 12 + (q >> 1) % 6 }; const g = { f: { oficio: 'otro', traje: (i * 7 + 2) % 12, aguada: (i * 5 + q) % 6, ...f } }; retratar(c, g); return [c, g]; });
  let vistos = new Set(); const ojo = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target))); elenco.forEach(([c]) => ojo.observe(c)); ojo.observe($('retrato')); ojo.observe(lienzo);
  if (!quieto) setInterval(() => { const k = Math.floor(performance.now() / 150); if (vistos.has($('retrato'))) retratar($('retrato'), yo, 0, k % 12); elenco.forEach(([c, g], i) => vistos.has(c) && retratar(c, g, 0, (k + i * 5) % 12)); }, 150);
  const marco = $('marco'); marco.scrollLeft = (marco.scrollWidth - marco.clientWidth) * .45;
  let ant = performance.now(), prox = 9, pinta = 0; window.__listo = true;
  const bucle = ms => { const dt = Math.min(.1, (ms - ant) / 1000); ant = ms; T += dt; mueve(dt); seBorra(dt); if (T > prox) { prox = T + 8 + Math.random() * 7; llega(); } pinta += dt; if (pinta > (quieto ? .5 : .04)) { pinta = 0; if (vistos.has(lienzo)) { dibuja(quieto ? 3 : T); letreros(); } } requestAnimationFrame(bucle); };
  requestAnimationFrame(bucle);
})();
