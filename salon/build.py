"""Builds the two files of the waiting room from salon/src/:

  salon/dist/worker.js    the real room, one file, to paste into a Cloudflare Worker
  salon/dist/ensayo.html  a rehearsal with invented visits, labelled as such, to look at the design

Run:  python3 salon/build.py
"""
import base64, json, pathlib, re
S = pathlib.Path(__file__).resolve().parent
F = S.parent / "fonts"
render = (S / "src/render.js").read_text()
face = lambda fam, w, f: f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode((F / f).read_bytes()).decode()}) format('woff2')}}"
fonts = "\n".join([face("Roboto Slab", 800, "roboto-slab-latin-800-normal.woff2"), face("Inter", 400, "inter-latin-400-normal.woff2"), face("Inter", 500, "inter-latin-500-normal.woff2")])
page = (S / "src/pagina.html").read_text().replace("/*FUENTES*/", fonts).replace("/*RENDER*/", render)
(S / "dist").mkdir(exist_ok=True)
worker = (S / "src/worker.js").read_text().replace("/*RENDER*/", render).replace("/*PAGINA*/''", json.dumps(page, ensure_ascii=False))
(S / "dist/worker.js").write_text(worker)
demo = (S / "src/ensayo.js").read_text()
e = page.replace("<!--ENSAYO-->", '<p class="ensayo" style="margin:0">Ensayo del diseño: estas visitas son inventadas. La sala real mostrará las de verdad.</p>')
e = re.sub(r"/\*VIVO\*/.*?/\*FINVIVO\*/", lambda m: demo, e, flags=re.S)
e = e.replace("</title>", '</title>\n<meta name="claude:search" content="Ensayo de una sala de espera para bots y agentes de IA. Se ven sillas ocupadas por maletas con etiqueta de país, un reloj, un libro de entradas y salidas y una ficha de Rigo. Las visitas de esta versión son inventadas.">', 1)
(S / "dist/ensayo.html").write_text(e)
print(f"worker.js {len(worker):,} · ensayo.html {len(e):,}")
