"""Builds grabado/dist/prueba.html, a single file with the art inside. Run: python3 grabado/build.py"""
import base64, pathlib
S = pathlib.Path(__file__).resolve().parent; A = S / "arte"; b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
import json
art = {p.stem: f"data:image/{p.suffix[1:]};base64," + b64(p) for p in sorted(A.iterdir()) if p.suffix in (".webp", ".png")}
cara = lambda f, w, e: f"@font-face{{font-family:'Old Standard TT';font-weight:{w};font-style:{e};font-display:swap;src:url(data:font/woff2;base64,{b64(S / 'letra' / f)}) format('woff2')}}"
letra = cara("old-standard-tt-latin-400-normal.woff2", 400, "normal") + cara("old-standard-tt-latin-400-italic.woff2", 400, "italic") + cara("old-standard-tt-latin-700-normal.woff2", 700, "normal")
h = (S / "src/pagina.html").read_text()
for a, b in (("/*LETRA*/", letra), ("/*ARTE*/{}", json.dumps(art)), ("/*PIEZAS*/{}", (A / "piezas.json").read_text()), ("/*CASAS*/[]", (A / "casas.json").read_text()), ("/*PERSONAJES*/", (S / "src/personajes.js").read_text()), ("/*ESCENA*/", (S / "src/escena.js").read_text())):
    assert a in h, a; h = h.replace(a, b)
(S / "dist").mkdir(exist_ok=True); (S / "dist/prueba.html").write_text(h); print(f"{len(h):,}")
