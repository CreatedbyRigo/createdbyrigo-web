// A paper theatre: every visitor is a head, a costume and a wash of ink. Same seed, same character.
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const semilla = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const OBJETOS = ['radio', 'farol', 'alambique', 'campana', 'reloj', 'colmena', 'cántaro', 'buzón', 'maceta', 'molinillo', 'gramófono', 'jaula'], ROSTROS = 6;
const TRAJES = ['abrigo con esclavina', 'poncho de rayas', 'capa larga', 'blusón de lino', 'vestido con delantal', 'chaleco de borrego', 'levita', 'chaqueta guateada', 'hábito con cordón', 'mantón', 'guardapolvo', 'capa corta bordada'];
const AGUADAS = [['en tinta', null], ['en ocre', '#f1e2c2'], ['en añil', '#cfd6dc'], ['en oliva', '#dde0c6'], ['en malva', '#e6d8dc'], ['en gris', '#d8d2c8']], SANGUINA = '#df8f73';
const EQUIPAJE = { entrena: [1, 'un baúl'], encargo: [2, 'una maleta'], busca: [3, 'un catalejo'], persona: [4, 'una mochila'], otro: [5, 'un hatillo'] };
const COMBINACIONES = (OBJETOS.length + ROSTROS) * TRAJES.length * AGUADAS.length;
function ficha(clave, oficio, cabeza) {
  const r = rnd(semilla(clave)), de = n => Math.floor(r() * n), p = oficio === 'persona', c = p ? 12 + de(ROSTROS) : de(OBJETOS.length);
  return { oficio, persona: p, cabeza: cabeza ?? c, traje: de(TRAJES.length), aguada: de(AGUADAS.length) };
}
const describe = f => { const t = `${f.persona ? '' : `cabeza de ${OBJETOS[f.cabeza]}, `}${TRAJES[f.traje]} y ${EQUIPAJE[f.oficio][1]}`; return t[0].toUpperCase() + t.slice(1); };
let LAM = {}; const hechas = new Map(), AN = 300, AL = 440, PIE = 432, EJE = 150;
// pose 0 standing, 1 seated; feet (or the lowest point) at PIE, neck on EJE
function marioneta(f, pose, tu) {
  const k = [f.cabeza, f.traje, f.aguada, pose, tu].join(); if (hechas.has(k)) return hechas.get(k);
  const c = document.createElement('canvas'); c.width = AN; c.height = AL; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  const q = PIEZAS[pose ? 'sentados' : 'cuerpos'][f.traje], e = pose ? .93 : 1, x = EJE - q.c * e, y = PIE - q.h * e, col = tu ? SANGUINA : AGUADAS[f.aguada][1];
  const cuerpo = document.createElement('canvas'); cuerpo.width = q.w; cuerpo.height = q.h; const b = cuerpo.getContext('2d');
  const pon = () => b.drawImage(LAM[pose ? 'sentados' : 'cuerpos'], q.x, 0, q.w, q.h, 0, 0, q.w, q.h);
  pon(); if (col) { b.globalCompositeOperation = 'multiply'; b.fillStyle = col; b.fillRect(0, 0, q.w, q.h); b.globalCompositeOperation = 'destination-in'; pon(); }
  const h = PIEZAS.cabezas[f.cabeza], s = f.persona ? .62 : .7, hx = EJE - h.c * s, hy = y + (f.persona ? 20 : 15) - h.h * s;
  const cabeza = () => g.drawImage(LAM.cabezas, h.x, 0, h.w, h.h, hx, hy, h.w * s, h.h * s);
  cabeza(); g.drawImage(cuerpo, x, y, q.w * e, q.h * e);
  g.save(); g.beginPath(); g.rect(0, 0, AN, y + (f.persona ? 9 : 5)); g.clip(); cabeza(); g.restore(); // chin and base over the collar, neck inside it
  c.alto = PIE - hy; hechas.set(k, c); return c;
}
