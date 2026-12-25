"""Builds mirador/dist/prueba.html, a single file with the art inside. Run: python3 mirador/build.py"""
import base64, json, pathlib
S = pathlib.Path(__file__).resolve().parent
N1, N2 = 18, 80  # groups of houses in capa1 and capa2 (printed by preparar_arte.py)
art = {p.stem: f"data:image/{p.suffix[1:]};base64," + base64.b64encode(p.read_bytes()).decode() for p in sorted((S / "arte").iterdir()) if p.suffix in (".webp", ".png")}
R = S.parent / "fonts"
cara = lambda f, w, p: f"@font-face{{font-family:'{f}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(p.read_bytes()).decode()}) format('woff2')}}"
letra = cara("Pixelify Sans", 600, S.parent / "descansadero/letra/pixelify-sans-latin-600-normal.woff2") + cara("Inter", 400, R / "inter-latin-400-normal.woff2") + cara("Inter", 500, R / "inter-latin-500-normal.woff2")
h = (S / "src/pagina.html").read_text().replace("/*LETRA*/", letra)
for a, b in (("/*ARTE*/{}", json.dumps(art)), ("/*N1*/0", str(N1)), ("/*N2*/0", str(N2)), ("/*PERSONAJES*/", (S.parent / "descansadero/src/personajes.js").read_text()), ("/*ESCENA*/", (S / "src/escena.js").read_text())):
    h = h.replace(a, b)
(S / "dist").mkdir(exist_ok=True); (S / "dist/prueba.html").write_text(h); print(f"{len(h):,}")
