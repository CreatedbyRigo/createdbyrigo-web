// A paper theatre: people and object-headed machines are a head, a costume and a wash of ink; beasts, dogs, cats, automata and ghosts come whole. Same seed, same character.
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const semilla = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const OBJETOS = ['radio', 'farol', 'alambique', 'campana', 'reloj', 'colmena', 'cántaro', 'buzón', 'maceta', 'molinillo', 'gramófono', 'jaula'], ROSTROS = 6;
const TRAJES = ['abrigo con esclavina', 'poncho de rayas', 'capa larga', 'blusón de lino', 'vestido con delantal', 'chaleco de borrego', 'levita', 'chaqueta guateada', 'hábito con cordón', 'mantón', 'guardapolvo', 'capa corta bordada'];
const AGUADAS = [['en tinta', null], ['en ocre', '#f4ead4'], ['en añil', '#dbe0e4'], ['en oliva', '#e6e7d6'], ['en malva', '#e6d8dc'], ['en gris', '#d8d2c8']], SANGUINA = '#df8f73';
const EQUIPAJE = { entrena: [1, 'un baúl'], encargo: [2, 'una maleta'], busca: [3, 'un catalejo'], persona: [4, 'una mochila'], otro: [5, 'un hatillo'] };
// beasts, animals, automata and ghosts: whole figures. [name, pace, stride, how it moves]
const BICHOS = [['grifo', .46, .8], ['unicornio', .5, 1.05], ['dragón', .4, .72], ['conejo peregrino', .42, .42, 'salta'], ['caracol', .14, .3, 'repta'], ['blemia, el hombre sin cabeza', .46, .62],
  ['galgo', .52, .6], ['mastín', .42, .56], ['perro de aguas', .46, .5], ['gato atigrado', .36, .34], ['gato negro', .36, .34], ['gato blanco', .32, .34],
  ['autómata de caldera', .4, .74], ['autómata de relojería', .46, .84], ['robot de cuerda', .32, .4], ['fantasma de sábana', .34, .8, 'flota'], ['espectro', .38, .8, 'flota'], ['dama del velo', .36, .8, 'flota']];
const CORTEJO = { entrena: [0, 1, 2, 4], busca: [6, 7, 8], encargo: [12, 13, 14], otro: [15, 16, 17, 5], persona: [9, 10, 11, 3] }, GATO = [9, 10, 11];
const COMBINACIONES = (OBJETOS.length + ROSTROS) * TRAJES.length * AGUADAS.length + BICHOS.length;
function ficha(clave, oficio, forma) { // forma: undefined, {bicho} or {cabeza}
  const r = rnd(semilla(clave)), de = n => Math.floor(r() * n), p = oficio === 'persona', c = p ? 12 + de(ROSTROS) : de(OBJETOS.length), f = { oficio, persona: p, cabeza: c, traje: de(TRAJES.length), aguada: de(AGUADAS.length) };
  const suyos = CORTEJO[oficio], b = de(2) ? suyos[de(suyos.length)] : undefined; f.bicho = forma ? forma.bicho : b; if (forma?.cabeza !== undefined) f.cabeza = forma.cabeza; return f;
}
const describe = f => { const t = f.bicho !== undefined ? BICHOS[f.bicho][0] : `${f.persona ? '' : `cabeza de ${OBJETOS[f.cabeza]}, `}${TRAJES[f.traje]} y ${EQUIPAJE[f.oficio][1]}`; return t[0].toUpperCase() + t.slice(1); };
const andar = f => f.bicho !== undefined ? BICHOS[f.bicho] : ['', .5, .8];
let LAM = {}; const Q = .7, hechas = new Map();
const pieza = (f, pose) => f.bicho !== undefined ? [pose ? 'reposo' : 'criaturas', f.bicho] : [pose ? 'sentados' : 'andan', f.traje];
const dibujos = (f, pose) => { const [n, i] = pieza(f, pose); return PIEZAS[n][i].n; };
// one drawing of one character: canvas at Q pixels per unit, with the point where it touches the ground (x, y) and its height
function dibujo(f, pose, n, tu) {
  const k = [f.bicho ?? `h${f.cabeza}.${f.traje}`, f.aguada, pose, n, tu].join(); let r = hechas.get(k); if (r) { hechas.delete(k); hechas.set(k, r); return r; }
  const [lam, i] = pieza(f, pose), q = PIEZAS[lam][i], humano = f.bicho === undefined, col = tu ? SANGUINA : humano ? AGUADAS[f.aguada][1] : null, arriba = humano ? 115 : 4, lado = humano ? 30 : 4;
  const c = document.createElement('canvas'); c.width = q.w + 2 * lado * Q; c.height = q.h + arriba * Q; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  const t = document.createElement('canvas'); t.width = q.w; t.height = q.h; const b = t.getContext('2d'), pon = () => b.drawImage(LAM[lam], n * (q.w + 2), q.y, q.w, q.h, 0, 0, q.w, q.h);
  pon(); if (col) { b.globalCompositeOperation = 'multiply'; b.fillStyle = col; b.fillRect(0, 0, q.w, q.h); b.globalCompositeOperation = 'destination-in'; pon(); }
  let alto = q.alto;
  if (humano) {
    const h = PIEZAS.cabezas[f.cabeza], s = (f.persona ? .62 : .7) * Q, [cx, cy] = q.cu[n], hx = (lado + cx) * Q - h.c * s, y = (arriba + cy) * Q, hy = y + (f.persona ? 20 : 15) * Q - h.h * s, cabeza = () => g.drawImage(LAM.cabezas, h.x, 0, h.w, h.h, hx, hy, h.w * s, h.h * s);
    cabeza(); g.drawImage(t, lado * Q, arriba * Q); g.save(); g.beginPath(); g.rect(0, 0, c.width, y + (f.persona ? 9 : 5) * Q); g.clip(); cabeza(); g.restore(); // chin over the collar, neck inside it
    alto = arriba + q.ay - hy / Q;
  } else g.drawImage(t, lado * Q, arriba * Q);
  r = { c, x: (lado + q.ax) * Q, y: (arriba + q.ay) * Q, alto, ancho: q.w / Q }; hechas.set(k, r); if (hechas.size > 420) hechas.delete(hechas.keys().next().value); return r;
}
