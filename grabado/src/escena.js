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
const BOTS = [['GPTBot', 'entrena', 'US', 0], ['ClaudeBot', 'entrena', 'US', 4], ['ChatGPT-User', 'encargo', 'US', 10], ['Googlebot', 'busca', 'US', 1], ['PerplexityBot', 'busca', 'DE', 2], ['Claude-User', 'encargo', 'IE', 3], ['Bytespider', 'entrena', 'SG', 9], ['Bot sin nombre', 'otro', 'BR', 11], ['Bingbot', 'busca', 'NL', 5], ['MistralAI-User', 'encargo', 'FR', 7], ['Amazonbot', 'otro', 'US', 6], ['Applebot', 'busca', 'US', 8], ['Visitante de España', 'persona', 'ES'], ['Visitante de El Salvador', 'persona', 'SV'], ['Visitante de Argentina', 'persona', 'AR'], ['Visitante de Cuba', 'persona', 'CU']];

let gente = [], fase = 0, hora = null, marcado = null, numero = 0, T = 0;
const azar = a => a[Math.floor(Math.random() * a.length)];
function largo(c) { const s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); return s; }
function enCamino(c, s, d) { let i = 1; while (i < c.length - 1 && s[i] < d) i++; const k = Math.min(1, Math.max(0, (d - s[i - 1]) / (s[i] - s[i - 1] || 1))); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * k, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * k]; }
const LS = largo(SENDA);
function pegado(x, y) { let m = [1e9, 0]; for (let d = 0; d <= LS.at(-1); d += 6) { const [a, b] = enCamino(SENDA, LS, d), r = Math.hypot(a - x, (b - y) * 1.4); if (r < m[0]) m = [r, d]; } return m[1]; }
function tramo(a, b) { const i = SENDA.filter((_, k) => LS[k] > Math.min(a, b) && LS[k] < Math.max(a, b)); if (a > b) i.reverse(); return [enCamino(SENDA, LS, a), ...i, enCamino(SENDA, LS, b)]; }
function ruta(puerta, S) { const d = pegado(S[1], S[2]), e = puerta === 'arcos' ? LS.at(-1) : puerta === 'castillo' ? 0 : pegado(668, 712); return [...(puerta === 'abajo' ? ESCALERA : []), ...tramo(e, d), [S[1], S[2]]]; }
function entra(v, por) { // machines come in through the arches, people on foot
  const f = v.f || ficha(v.clave, v.oficio, v.cabeza), muro = f.traje < 6 ? 1 : 0, libres = SITIOS.map((_, i) => i).filter(i => SITIOS[i][0] === muro && !gente.some(g => g.sitio === i));
  if (!libres.length) return; const sitio = v.tu ? libres.at(muro ? 2 : 1) ?? libres[0] : libres[0], en = por || (f.persona ? azar(['castillo', 'abajo']) : 'arcos'), c = ruta(en, SITIOS[sitio]);
  const g = { ...v, id: ++numero, f, sitio, en, c, s: largo(c), d: 0, est: 'llega', x: c[0][0], y: c[0][1], izq: false, sube: 0, alfa: en === 'abajo' ? 1 : 0, huella: 0 };
  gente.push(g); lista(); return g;
}
function mueve(dt) {
  for (const g of gente) {
    if (g.est === 'descansa') { g.sube = Math.min(1, g.sube + dt * 1.6); if (!g.tu && T > g.hasta) g.est = 'baja'; continue; }
    if (g.est === 'baja') { g.sube -= dt * 1.6; if (g.sube <= 0) { g.sube = 0; g.por = azar(['castillo', 'arcos', 'abajo'].filter(p => p !== g.en)); g.c = ruta(g.por, SITIOS[g.sitio]).reverse(); g.s = largo(g.c); g.d = 0; g.est = 'sale'; } continue; }
    const px = g.x, resta = g.s.at(-1) - g.d, v = dt * talla(g.y) * (g.tu ? .62 : .5); g.d += v; [g.x, g.y] = enCamino(g.c, g.s, g.d); if (Math.abs(g.x - px) > .02) g.izq = g.x < px;
    g.alfa = g.est === 'llega' ? Math.min(1, g.alfa + dt * .7) : g.por !== 'abajo' && resta < 40 ? Math.max(0, resta / 40) : 1;
    if ((g.huella += v) > talla(g.y) * .2) { g.huella = 0; borron(g); }
    if (g.d >= g.s.at(-1)) { if (g.est === 'sale') g.fuera = true; else { g.est = 'descansa'; g.izq = SITIOS[g.sitio][1] > 860 && SITIOS[g.sitio][1] < 1000; g.hasta = T + 26 + Math.random() * 34; } }
  }
  if (gente.some(g => g.fuera)) { gente = gente.filter(g => !g.fuera); lista(); }
}

// what a charcoal drawing keeps when a figure is rubbed out and drawn again a step further on
const rastro = hoja(W, H), rx = rastro.getContext('2d'); let limpia = 0;
function figura(c, g, img, x, y, h, giro = 0) { const e = h / 412; c.save(); c.translate(x, y); if (g.izq) c.scale(-1, 1); if (giro) c.rotate(giro); c.drawImage(img, -EJE * e, -PIE * e, AN * e, AL * e); c.restore(); }
function borron(g) { rx.globalAlpha = .1 * g.alfa; rx.globalCompositeOperation = 'source-over'; figura(rx, g, marioneta(g.f, 0, false), g.x + (g.id * 7 % 5) - 2, g.y, talla(g.y)); }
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
    const S = SITIOS[g.sitio], h = talla(g.y), k = g.sube * g.sube * (3 - 2 * g.sube), anda = g.est === 'llega' || g.est === 'sale', c = anda ? paso * 5.2 + g.id : 0;
    cx.globalAlpha = g.alfa * (S[0] ? 1 - k * .75 : 1); cx.strokeStyle = 'rgba(44,34,28,.5)'; cx.lineWidth = 1; cx.beginPath(); for (let i = -4; i < 6; i++) { const w = h * .2 * Math.sqrt(1 - (i / 6.5) ** 2); cx.moveTo(g.x - w + i, g.y + i * h * .008); cx.lineTo(g.x + w * 1.1 + i, g.y + i * h * .008); } cx.stroke(); cx.globalAlpha = g.alfa;
    const de = marioneta(g.f, 0, g.tu), s = marioneta(g.f, 1, g.tu), sx = S[0] ? S[3] : g.x, sy = S[0] ? S[4] + h * .3 : g.y + h * .015;
    if (k > .5) { const lado = g.izq ? -1 : 1, by = S[0] ? S[2] - h * .03 : g.y + h * .04, bx = S[0] ? S[3] + lado * h * .3 : g.x + lado * h * .42; cx.globalAlpha = g.alfa * (k - .5) * 2; if (PIEZAS.cosas) { cosa(EQUIPAJE[g.f.oficio][0], bx + lado * h * .22, by - h * .02, h); cosa(0, bx, by + h * .03, h); } cx.globalAlpha = g.alfa; }
    if (k < 1) { cx.globalAlpha = g.alfa * (1 - k); figura(cx, g, de, g.x + (sx - g.x) * k, g.y + (sy - g.y) * k - (anda ? Math.abs(Math.sin(c)) * h * .022 : 0), h, anda ? Math.sin(c) * .035 : 0); }
    if (k > 0) { cx.globalAlpha = g.alfa * k; figura(cx, g, s, sx, sy, h, Math.sin(paso * .8 + g.id) * .008); }
    cx.globalAlpha = 1; const img = k > .5 ? s : de, al = img.alto * h / 412; g.caja = [(k > .5 ? sx : g.x) - h * .2, (k > .5 ? sy : g.y) - al, h * .4, al];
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
const retratar = (c, g, pose = 0) => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(marioneta(g.f, pose, g.tu), 0, 0, c.width, c.height); };
function lista() {
  const n = gente.length; $('cuantos').textContent = n === 1 ? 'Solo tú, de momento.' : `${n} en el mirador, contándote a ti.`;
  $('gente').innerHTML = gente.map(g => `<li><button type="button" data-id="${g.id}"><canvas width="150" height="220"></canvas><span><b>${g.tu ? 'Tú' : esc(g.nombre)}</b> ${g.tu ? 'Estás aquí ahora' : `${OFICIO[g.oficio]}. Conexión: ${esc(paisDe(g.pais))}`}</span></button></li>`).join('');
  [...$('gente').querySelectorAll('canvas')].forEach((c, i) => retratar(c, gente[i]));
}
function senala(id) { marcado = id; const g = gente.find(x => x.id === id); if (g && !g.tu) $('otro').textContent = g.nombre; }
function pueblo(desde) { const t = CASAS.length; $('fase').value = fase; $('nfase').textContent = fase === 0 ? 'Siete casas' : fase < 20 ? 'Aldea' : fase < 55 ? 'Pueblo' : fase < t ? 'Pueblo grande' : 'Ciudad'; levanta(desde); }

(async () => {
  const [b, c, d, l, ...m] = await Promise.all(['base', 'ciudad', 'ciudad_id', 'lapiz', 'cabezas', 'cuerpos', 'sentados', 'cosas'].map(k => ARTE[k] ? carga(ARTE[k]) : null));
  fondo = b; ['cabezas', 'cuerpos', 'sentados', 'cosas'].forEach((k, i) => LAM[k] = m[i]); const V = () => hoja(744, 320);
  ciudad = V(); ciudad.getContext('2d', { willReadFrequently: true }).drawImage(c, 0, 0); const i = V().getContext('2d'); i.drawImage(d, 0, 0); ids = i.getImageData(0, 0, 744, 320).data; pueblo_ = V(); lapiz = { img: l, vista: V() };
  let clave; try { clave = sessionStorage.getItem('descanso') } catch {} if (!clave) { clave = 'persona-' + Math.random().toString(36).slice(2); try { sessionStorage.setItem('descanso', clave) } catch {} }
  $('fase').max = CASAS.length; pueblo();
  const llama = (i, por) => entra({ nombre: BOTS[i][0], oficio: BOTS[i][1], pais: BOTS[i][2], cabeza: BOTS[i][3], clave: BOTS[i][0] + BOTS[i][2] }, por);
  [0, 5, 3, 1, 2].forEach(i => { const g = llama(i); if (g) { g.d = g.s.at(-1); g.alfa = 1; g.sube = 1; g.huella = -1e4; } }); llama(4); llama(12, 'castillo');
  let yo; const vestir = () => { const f = ficha(clave, 'persona'); if (yo) { const v = yo; gente = gente.filter(g => g !== v); } yo = entra({ nombre: 'Tú', oficio: 'persona', clave, f, tu: true }, 'castillo'); if (!yo) { f.traje = (f.traje + 6) % 12; yo = entra({ nombre: 'Tú', oficio: 'persona', clave, f, tu: true }, 'castillo'); } retratar($('retrato'), yo); $('comoeres').textContent = describe(yo.f) + '.'; };
  vestir(); yo.d = 60; yo.alfa = 1;
  $('otraropa').onclick = () => { clave = 'persona-' + Math.random().toString(36).slice(2); try { sessionStorage.setItem('descanso', clave) } catch {} vestir(); };
  const llega = () => { const libres = BOTS.map((_, i) => i).filter(i => !gente.some(g => g.nombre === BOTS[i][0])); if (!libres.length || gente.length > 11) return; if (llama(azar(libres)) && fase < CASAS.length) { fase++; pueblo(fase - 1); } };
  $('llega').onclick = llega; $('fase').oninput = e => { fase = +e.target.value; pueblo(); };
  const ponHora = () => { const h = hora ?? ahora(); $('nhora').textContent = `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`; };
  $('hora').value = ahora(); $('hora').oninput = e => { hora = +e.target.value; ponHora(); }; ponHora();
  $('gente').onclick = e => { const b = e.target.closest('button'); if (b) { senala(+b.dataset.id); $('marco').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); } };
  lienzo.onclick = e => { const r = lienzo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, g = [...gente].sort((a, b) => b.y - a.y).find(g => g.caja && x > g.caja[0] && x < g.caja[0] + g.caja[2] && y > g.caja[1] && y < g.caja[1] + g.caja[3]); senala(g ? g.id : null); };
  $('combina').textContent = new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(COMBINACIONES);
  [...$('elenco').children].forEach((c, i) => { const p = i % 3 === 2; retratar(c, { f: { oficio: p ? 'persona' : 'otro', persona: p, cabeza: p ? 12 + (i - 2) / 3 : i - Math.floor(i / 3), traje: (i * 7 + 3 * Math.floor(i / 12)) % 12, aguada: (i * 5 + Math.floor(i / 6)) % 6 } }, i % 4 === 1 ? 1 : 0); });
  const marco = $('marco'); marco.scrollLeft = (marco.scrollWidth - marco.clientWidth) * .45;
  let ant = performance.now(), prox = 9, pinta = 0; window.__listo = true;
  const bucle = ms => { const dt = Math.min(.1, (ms - ant) / 1000); ant = ms; T += dt; mueve(dt); seBorra(dt); if (T > prox) { prox = T + 8 + Math.random() * 7; llega(); } pinta += dt; if (pinta > (quieto ? .5 : .04)) { pinta = 0; dibuja(quieto ? 3 : T); letreros(); } requestAnimationFrame(bucle); };
  requestAnimationFrame(bucle);
})();
