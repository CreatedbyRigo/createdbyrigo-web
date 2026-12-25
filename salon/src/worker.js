// The room's doorman. Cloudflare runs this on every request: it recognises machines by the name they give
// (user agent), writes the visit down without the IP address, and serves the same page to everyone.
/*RENDER*/
const PAGINA = /*PAGINA*/'';
const DIAS = 30;

// [what to look for in the user agent, name shown, trade]. Order matters: specific names first.
const CONOCIDOS = [
  ['OAI-SearchBot', 'OAI-SearchBot (OpenAI)', 'busca'], ['ChatGPT-User', 'ChatGPT-User (OpenAI)', 'encargo'], ['GPTBot', 'GPTBot (OpenAI)', 'entrena'],
  ['Claude-SearchBot', 'Claude-SearchBot (Anthropic)', 'busca'], ['Claude-User', 'Claude-User (Anthropic)', 'encargo'], ['ClaudeBot', 'ClaudeBot (Anthropic)', 'entrena'],
  ['Perplexity-User', 'Perplexity-User', 'encargo'], ['PerplexityBot', 'PerplexityBot', 'busca'], ['MistralAI-User', 'MistralAI-User', 'encargo'],
  ['DuckAssistBot', 'DuckAssistBot', 'encargo'], ['meta-externalfetcher', 'Meta-ExternalFetcher', 'encargo'], ['meta-externalagent', 'Meta-ExternalAgent', 'entrena'],
  ['Googlebot', 'Googlebot', 'busca'], ['GoogleOther', 'GoogleOther', 'otro'], ['bingbot', 'Bingbot (Microsoft)', 'busca'], ['Applebot', 'Applebot (Apple)', 'busca'],
  ['Amazonbot', 'Amazonbot', 'otro'], ['Bytespider', 'Bytespider (ByteDance)', 'entrena'], ['CCBot', 'CCBot (Common Crawl)', 'entrena'],
  ['DuckDuckBot', 'DuckDuckBot', 'busca'], ['YandexBot', 'YandexBot', 'busca'], ['Baiduspider', 'Baiduspider', 'busca']
];
function quien(ua) {
  const u = ua.toLowerCase();
  for (const [clave, nombre, oficio] of CONOCIDOS) if (u.includes(clave.toLowerCase())) return { nombre, oficio };
  // the raw user agent is never shown: anyone could write anything in it
  return !u || /bot\b|crawler|spider|scrap|headless|python|curl|wget|axios|node-fetch|go-http|java\//.test(u) ? { nombre: 'Bot sin nombre', oficio: 'otro' } : null;
}
async function anota(db, m, pais, now) {
  const r = await db.prepare('UPDATE visitas SET ultima=?1, veces=veces+1 WHERE id=(SELECT id FROM visitas WHERE nombre=?2 AND pais=?3 AND ultima>?4 ORDER BY id DESC LIMIT 1)').bind(now, m.nombre, pais, now - ESPERA).run();
  if (r.meta.changes) return;
  await db.prepare('INSERT INTO visitas (nombre,oficio,pais,entrada,ultima,veces) VALUES (?1,?2,?3,?4,?4,1)').bind(m.nombre, m.oficio, pais, now).run();
  await db.prepare('DELETE FROM visitas WHERE ultima<?1').bind(now - DIAS * 864e5).run();
}
const lee = async db => (await db.prepare('SELECT id,nombre,oficio,pais,entrada,ultima,veces FROM visitas ORDER BY ultima DESC LIMIT 40').all()).results;
let lista = false;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), now = Date.now();
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Solo lectura', { status: 405 });
    if (url.pathname === '/robots.txt') return new Response('User-agent: *\nAllow: /\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (url.pathname !== '/' && url.pathname !== '/estado.json') return new Response('No hay nada en esta puerta. La sala está en /', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    let visitas = [];
    try { // if the visitors' book fails, the room still opens
      if (!lista) { await env.DB.prepare('CREATE TABLE IF NOT EXISTS visitas (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT, oficio TEXT, pais TEXT, entrada INTEGER, ultima INTEGER, veces INTEGER)').run(); lista = true; }
      const m = url.pathname === '/' && quien(req.headers.get('user-agent') || '');
      if (m) await anota(env.DB, m, /^[A-Z]{2}$/.test(req.cf?.country || '') ? req.cf.country : 'XX', now);
      visitas = await lee(env.DB);
    } catch (e) { console.error(e); }
    const estado = { now, visitas };
    if (url.pathname === '/estado.json') return Response.json(estado, { headers: { 'cache-control': 'no-store' } });
    const aqui = visitas.filter(v => espera(v, now)).sort((a, b) => a.id - b.id);
    const pon = { '<!--RESUMEN-->': resumen(visitas, now), '<!--FILAS-->': filas(visitas, now),
      '<!--ASIENTOS-->': Array.from({ length: ASIENTOS }, (_, i) => `<li>${asiento(aqui[i])}</li>`).join('') };
    let html = PAGINA;
    for (const k in pon) html = html.replace(k, () => pon[k]);
    html = html.replace(/\/\*ESTADO\*\/.*?\/\*FIN\*\//s, () => JSON.stringify(estado).replace(/</g, '\\u003c'));
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
  }
};
