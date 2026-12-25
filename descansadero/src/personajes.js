// Every visitor gets a character drawn from its seed: same seed, same character. People have a face; machines have an object for a head.
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const semilla = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const TELAS = [['rojo teja', '#b5482f'], ['azul petróleo', '#2f5d62'], ['mostaza', '#c98a2b'], ['verde olivo', '#66763a'], ['malva', '#7a4a6d'], ['añil', '#3c4a7b'], ['arena', '#d9c7a0'], ['cuero', '#8a5a3a'], ['granate', '#93303f'], ['verde agua', '#5a9184']];
const CABEZAS = ['una radio', 'un farol', 'un alambique', 'una campana', 'un reloj', 'una colmena', 'un cántaro', 'un buzón', 'una maceta', 'un molinillo'];
const GORROS = ['', 'sombrero de paja', 'boina', 'sombrero de ala ancha', 'pañuelo', 'embudo de cobre', 'una flor', 'capirote de lana'];
const PRENDAS = ['abrigo', 'poncho', 'peto'];
const PIEL = ['#f0c8a0', '#d9a273', '#b97a4e', '#8a5534', '#5e3a26'], PELO = ['#2b1d16', '#6b3f22', '#b5782f', '#a9a29a', '#8e3a22'], PEINADO = ['corto', 'melena', 'moño', 'barba', 'rizos'];
const PANT = ['#3a3f4f', '#5b4a38', '#2e4038', '#6d5f52'];
const EQUIPAJE = { entrena: 'un baúl', busca: 'un catalejo', encargo: 'un maletín', persona: 'una mochila', otro: 'un hatillo' };
const COMBINACIONES = CABEZAS.length * GORROS.length * PRENDAS.length * TELAS.length ** 2 * PANT.length + PIEL.length * PELO.length * PEINADO.length * GORROS.length * PRENDAS.length * TELAS.length ** 2 * PANT.length;

function ficha(clave, oficio, cabeza) { // the machines we know keep a head of their own, so they can be told apart at a glance
  const r = rnd(semilla(clave)), de = a => Math.floor(r() * a.length), p = oficio === 'persona';
  return { clave, oficio, persona: p, cabeza: (c => cabeza ?? c)(de(CABEZAS)), piel: de(PIEL), pelo: de(PELO), peinado: de(PEINADO), gorro: de(GORROS), prenda: de(PRENDAS), tela: de(TELAS), tela2: de(TELAS), pant: de(PANT) };
}
function describe(f) {
  const g = GORROS[f.gorro], partes = [f.persona ? `${PRENDAS[f.prenda]} ${TELAS[f.tela][0]}` : `cabeza de ${CABEZAS[f.cabeza].replace(/^una? /, '')}`];
  if (!f.persona) partes.push(`${PRENDAS[f.prenda]} ${TELAS[f.tela][0]}`);
  if (g) partes.push(g);
  partes.push(EQUIPAJE[f.oficio] || EQUIPAJE.otro);
  const t = partes.slice(0, -1).join(', ') + ' y ' + partes.at(-1);
  return t[0].toUpperCase() + t.slice(1);
}
const AN = 24, AL = 30, cache = new Map();
// pose 0 walks with its luggage; at rest it goes barefoot and empty-handed: 1 legs hanging from a wall, 2 sitting on the ground, 3 standing with its back to us
function sprite(f, paso, pose = 0) {
  const k = f.clave + f.oficio + paso + '/' + pose; if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'); c.width = AN; c.height = AL; const g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, osc = (h, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
  const T = TELAS[f.tela][1], T2 = TELAS[f.tela2][1], P = PANT[f.pant], cobre = '#b8713a', cobre2 = '#7d4522', lat = '#e6b75c', bob = paso % 2 ? 1 : 0;
  // legs: 0 and 2 standing, 1 and 3 striding
  const a = [0, 2, 0, -2][paso];
  const pie = pose ? (f.persona ? PIEL[f.piel] : '#b8713a') : '#2b2118', y = pose === 2 ? bob + 4 : bob;
  if (pose !== 2) { R(9 + a, 22, 2, 5, P); R(13 - a, 22, 2, 5, P); R(9 + a, 27, 3, 2, pie); R(13 - a, 27, 3, 2, pie); }
  // luggage carried on the back
  if (!pose && f.oficio === 'persona') { R(4, 14 + y, 5, 8, '#6f4a2c'); R(4, 16 + y, 5, 1, lat); }
  // clothes
  if (f.prenda === 0) { R(8, 13 + y, 8, 10, T); R(8, 20 + y, 9, 4, T); R(8, 18 + y, 8, 1, osc(T, .65)); R(12, 13 + y, 1, 10, osc(T, .78)); R(9, 13 + y, 6, 1, T2); }
  else if (f.prenda === 1) { R(9, 13 + y, 6, 2, T); R(8, 15 + y, 8, 3, T); R(7, 18 + y, 10, 4, T); R(7, 19 + y, 10, 1, T2); R(8, 16 + y, 8, 1, T2); }
  else { R(8, 13 + y, 8, 6, T2); R(8, 17 + y, 8, 6, T); R(9, 13 + y, 1, 4, T); R(14, 13 + y, 1, 4, T); R(11, 19 + y, 2, 2, osc(T, .7)); }
  if (pose === 2) { R(5, 25, 14, 3, P); R(4, 27, 3, 2, pie); R(17, 27, 3, 2, pie); }
  const piel = f.persona ? PIEL[f.piel] : cobre;
  if (f.prenda !== 1) { R(7 - (a ? 1 : 0), 14 + y, 2, 6, osc(f.prenda ? T2 : T, .85)); R(16 + (a ? 1 : 0), 14 + y, 2, 6, osc(f.prenda ? T2 : T, .85)); R(7 - (a ? 1 : 0), 20 + y, 2, 1, piel); R(16 + (a ? 1 : 0), 20 + y, 2, 1, piel); }
  // head
  let techo = 5;
  if (f.persona) {
    const h = PELO[f.pelo]; R(9, 6 + y, 7, 7, PIEL[f.piel]); R(9, 5 + y, 7, 2, h); R(8, 6 + y, 1, 3, h);
    if (f.peinado === 1) { R(7, 6 + y, 2, 8, h); R(16, 6 + y, 1, 7, h); } if (f.peinado === 2) { R(6, 5 + y, 3, 3, h); } if (f.peinado === 3) { R(9, 10 + y, 7, 3, h); R(12, 11 + y, 2, 1, PIEL[f.piel]); } if (f.peinado === 4) { R(8, 4 + y, 9, 3, h); R(7, 6 + y, 2, 4, h); R(16, 6 + y, 1, 3, h); }
    R(12, 8 + y, 1, 2, '#2b2118'); R(15, 8 + y, 1, 2, '#2b2118');
  } else {
    const o = '#ffe9a8'; const ojos = (x, yy) => { R(x, yy + y, 1, 2, '#2b2118'); R(x + 3, yy + y, 1, 2, '#2b2118'); };
    [() => { R(7, 6 + y, 10, 7, '#8a5a3a'); R(8, 7 + y, 4, 4, '#3d2a1c'); R(9, 8 + y, 2, 2, lat); R(13, 7 + y, 3, 2, o); R(13, 10 + y, 1, 1, lat); R(15, 10 + y, 1, 1, lat); R(15, 2 + y, 1, 4, '#55504a'); },
     () => { R(9, 4 + y, 6, 1, cobre2); R(8, 5 + y, 8, 1, cobre); R(9, 6 + y, 6, 6, '#ffd873'); R(9, 6 + y, 1, 6, cobre2); R(14, 6 + y, 1, 6, cobre2); R(8, 12 + y, 8, 1, cobre); R(11, 8 + y, 2, 3, '#f08a2e'); },
     () => { R(8, 7 + y, 8, 6, cobre); R(9, 6 + y, 6, 1, cobre); R(10, 4 + y, 4, 2, cobre); R(14, 4 + y, 4, 1, cobre); R(17, 5 + y, 1, 4, cobre); R(9, 7 + y, 1, 4, '#e0a066'); ojos(11, 9); techo = 4; },
     () => { R(10, 4 + y, 4, 2, lat); R(9, 6 + y, 6, 4, lat); R(8, 10 + y, 8, 2, lat); R(7, 12 + y, 10, 1, '#b98a35'); ojos(11, 8); techo = 4; },
     () => { R(8, 5 + y, 8, 8, '#6b3f22'); R(9, 6 + y, 6, 6, '#f6eed6'); R(12, 7 + y, 1, 3, '#2b2118'); R(12, 9 + y, 2, 1, '#2b2118'); },
     () => { R(10, 4 + y, 4, 1, '#d9a441'); R(9, 5 + y, 6, 2, '#e0b04e'); R(8, 7 + y, 8, 4, '#d9a441'); R(9, 11 + y, 6, 2, '#c08d30'); R(9, 6 + y, 6, 1, '#a87322'); R(8, 9 + y, 8, 1, '#a87322'); R(11, 10 + y, 2, 2, '#2b2118'); techo = 4; },
     () => { R(10, 5 + y, 4, 2, '#c9764a'); R(8, 7 + y, 8, 5, '#c9764a'); R(9, 12 + y, 6, 1, '#9c5230'); R(15, 6 + y, 2, 1, '#c9764a'); R(17, 6 + y, 1, 4, '#c9764a'); R(8, 8 + y, 8, 1, '#f0e2c0'); ojos(10, 9); },
     () => { R(8, 6 + y, 8, 7, '#e0b02c'); R(9, 5 + y, 6, 1, '#e0b02c'); R(9, 8 + y, 6, 1, '#2b2118'); R(10, 10 + y, 4, 2, '#f6eed6'); },
     () => { R(8, 8 + y, 8, 1, '#a9522f'); R(9, 9 + y, 6, 4, '#c0683f'); R(9, 4 + y, 2, 4, '#66763a'); R(12, 3 + y, 2, 5, '#7f9448'); R(14, 5 + y, 2, 3, '#66763a'); ojos(10, 10); techo = 3; },
     () => { R(9, 7 + y, 6, 6, '#8a5a3a'); R(8, 6 + y, 8, 1, cobre); R(11, 4 + y, 2, 2, cobre2); R(13, 4 + y, 4, 1, cobre2); R(16, 3 + y, 2, 1, lat); ojos(10, 8); techo = 4; }][f.cabeza]();
  }
  if (pose === 3) { if (f.persona) R(9, 6 + y, 7, f.peinado === 0 ? 6 : 7, PELO[f.pelo]); else if (f.cabeza !== 1) R(f.cabeza === 3 ? 10 : 9, (f.cabeza === 8 ? 9 : 7) + y, f.cabeza === 3 ? 4 : 6, f.cabeza === 8 ? 4 : 5, ['#8a5a3a', '', cobre, lat, '#6b3f22', '#d9a441', '#c9764a', '#e0b02c', '#c0683f', '#8a5a3a'][f.cabeza]); }
  // hats
  const t = techo + y;
  [() => {}, () => { R(5, t, 14, 1, '#e8c66c'); R(8, t - 3, 8, 3, '#e8c66c'); R(8, t - 1, 8, 1, '#a83b2f'); }, () => { R(8, t - 2, 9, 2, T2); R(7, t - 1, 3, 2, T2); R(12, t - 3, 1, 1, T2); },
   () => { R(5, t, 14, 1, '#3a2a20'); R(9, t - 3, 6, 3, '#3a2a20'); R(9, t - 1, 6, 1, '#b5482f'); }, () => { R(8, t - 1, 8, 2, T2); R(6, t, 2, 3, T2); }, () => { R(8, t - 1, 8, 1, cobre); R(9, t - 2, 6, 1, cobre); R(10, t - 3, 4, 1, cobre); R(11, t - 5, 2, 2, cobre2); },
   () => { R(14, t - 2, 3, 3, '#e2553d'); R(15, t - 1, 1, 1, '#ffe08a'); }, () => { R(8, t - 1, 8, 2, T2); R(9, t - 3, 6, 2, T2); R(11, t - 4, 3, 1, T2); R(8, t, 8, 1, '#f0e2c0'); R(13, t - 5, 2, 2, '#f0e2c0'); }][f.gorro]();
  // luggage in hand
  if (!pose && f.oficio === 'entrena') { R(1, 14 + y, 7, 8, '#8a3f2d'); R(1, 17 + y, 7, 1, lat); R(4, 14 + y, 1, 8, lat); }
  if (!pose && f.oficio === 'encargo') { R(16, 21 + y, 7, 5, '#20304f'); R(18, 20 + y, 3, 1, '#20304f'); R(19, 22 + y, 1, 1, lat); }
  if (!pose && f.oficio === 'busca') { R(16, 17 + y, 6, 2, cobre); R(20, 16 + y, 3, 4, lat); }
  if (!pose && f.oficio === 'otro') { R(18, 6 + y, 1, 15, '#6b4a2c'); R(17, 5 + y, 4, 4, T2); }
  // dark contour, so everyone reads against wheat, lime and stone
  const d = g.getImageData(0, 0, AN, AL), q = d.data, s = new Uint8Array(AN * AL); for (let i = 0; i < s.length; i++) s[i] = q[i * 4 + 3] ? 1 : 0;
  for (let i = 0; i < s.length; i++) if (!s[i]) { const x = i % AN; if ((x && s[i - 1]) || (x < AN - 1 && s[i + 1]) || s[i - AN] || s[i + AN]) { q[i * 4] = 43; q[i * 4 + 1] = 33; q[i * 4 + 2] = 28; q[i * 4 + 3] = 255; } }
  g.putImageData(d, 0, 0); cache.set(k, c); return c;
}
