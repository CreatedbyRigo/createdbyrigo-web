// Shared by the server (Worker) and the page: turns the visits into markup.
const ESPERA = 10 * 60 * 1000; // a guest "waits" ten minutes after its last request (a convention, stated on the page)
const ASIENTOS = 8;
const OFICIO = { entrena: 'Recoge textos para entrenar', busca: 'Trabaja para un buscador', encargo: 'Viene por encargo de alguien', otro: 'No lo dice' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hora = t => new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }).format(t);
const dia = t => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' }).format(t);
function pais(c) { if (!/^[A-Z]{2}$/.test(c || '') || c === 'XX') return 'Sin datos'; try { return new Intl.DisplayNames(['es'], { type: 'region' }).of(c); } catch { return c; } }
const etiqueta = c => (/^[A-Z]{2}$/.test(c || '') && c !== 'XX' ? c : '··');
const espera = (v, now) => now - v.ultima < ESPERA;

const MALETA = {
  entrena: `<g><rect x="19" y="34" width="82" height="54" rx="4" fill="#8a3f2d"/><path d="M19 54h82" stroke="#5f281b" stroke-width="2"/><path d="M36 34v54M84 34v54" stroke="#d9a45b" stroke-width="6"/><path d="M50 34v-7h20v7" fill="none" stroke="#5f281b" stroke-width="5"/><rect x="54" y="50" width="12" height="9" rx="1" fill="#d9a45b"/></g>`,
  encargo: `<g><rect x="29" y="50" width="62" height="38" rx="3" fill="#20304f"/><path d="M29 66h62" stroke="#111b30" stroke-width="2"/><path d="M50 50v-8h20v8" fill="none" stroke="#111b30" stroke-width="5"/><rect x="40" y="62" width="7" height="7" fill="#e3dcc6"/><rect x="73" y="62" width="7" height="7" fill="#e3dcc6"/></g>`,
  busca: `<g><path d="M40 50C40 22 80 22 80 50" fill="none" stroke="#8f5f14" stroke-width="4"/><rect x="33" y="48" width="54" height="40" rx="9" fill="#d59a32"/><path d="M33 57c0-6 4-9 9-9h36c5 0 9 3 9 9v8c-16 9-38 9-54 0z" fill="#b87c1d"/><rect x="56" y="66" width="8" height="10" rx="1" fill="#f3ead2"/></g>`,
  otro: `<g><rect x="34" y="52" width="52" height="36" fill="#c0ad86"/><path d="M60 52v36M34 69h52" stroke="#7d6b46" stroke-width="2"/><path d="M60 52c-9-10-15-3-8 0zM60 52c9-10 15-3 8 0z" fill="none" stroke="#7d6b46" stroke-width="2"/></g>`
};
const SILLA = `<g fill="none" stroke="#f2ecd9" stroke-width="5" stroke-linecap="round"><path d="M22 94V26q0-8 8-8h60q8 0 8 8v68"/><path d="M24 36h72M24 52h72M24 68h72" stroke-width="7"/></g><path d="M20 98v50M100 98v50M32 98v40M88 98v40" stroke="#1d3a32" stroke-width="4" stroke-linecap="round"/><rect x="12" y="88" width="96" height="11" rx="5" fill="#f2ecd9"/>`;

function asiento(v) {
  const m = v ? `<g class="maleta">${MALETA[v.oficio] || MALETA.otro}<g class="tag"><path d="M88 58l12 9" stroke="#16241f" stroke-width="1.5"/><rect x="92" y="65" width="28" height="19" rx="2" fill="#fffdf5" stroke="#16241f" stroke-width="1.5"/><text x="106" y="79" text-anchor="middle">${etiqueta(v.pais)}</text></g></g>` : '';
  return `<svg viewBox="0 0 124 152" aria-hidden="true">${SILLA}${m}</svg><p>${v ? `<b>${esc(v.nombre)}</b><span>desde las ${hora(v.entrada)}</span>` : '<span class="libre">Libre</span>'}</p>`;
}
function fila(v, now) {
  const e = espera(v, now), hoy = dia(v.entrada) === dia(now);
  return `<tr${e ? ' class="aqui"' : ''}><td>${hoy ? '' : dia(v.entrada) + ', '}${hora(v.entrada)}</td><th scope="row">${esc(v.nombre)}</th><td>${esc(pais(v.pais))}</td><td>${OFICIO[v.oficio] || OFICIO.otro}</td><td>${v.veces === 1 ? '1 vez' : v.veces + ' veces'}</td><td>${e ? 'Esperando' : 'Salió a las ' + hora(v.ultima + ESPERA)}</td></tr>`;
}
const filas = (vs, now) => vs.length ? vs.map(v => fila(v, now)).join('') : '<tr><td colspan="6">Todavía no ha entrado nadie. La sala acaba de abrir.</td></tr>';
function resumen(vs, now) {
  const n = vs.filter(v => espera(v, now)).length;
  return n === 0 ? 'Ahora mismo no espera nadie.' : n === 1 ? 'Ahora mismo espera una máquina.' : `Ahora mismo esperan ${n} máquinas.`;
}
