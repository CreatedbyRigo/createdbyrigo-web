"""Builds the files Webflow needs from index.html.

index.html stays the single source: one file that works on its own (artifact, local preview, any static host).
This script splits it into what a Webflow page can load:

  dist/app.css     every <style> block, with font paths pointing at the CDN copy of the repo
  dist/app.js      every <script> block, with image paths pointing at the CDN copy of the repo
  dist/embed.html  the page markup plus two tags that load app.css and app.js;
                   this is what goes into a Webflow Code Embed (limit 50,000 characters)

Run:  python3 tools/build_webflow.py <git tag or commit>
The CDN is jsDelivr, which serves any public GitHub repo:
  https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@<tag>/
Pin a tag (v0.1, v0.2 ...) so a published page never changes under the visitor's feet.
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
REF = sys.argv[1] if len(sys.argv) > 1 else "main"
BASE = REF if REF.startswith("http") else f"https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@{REF}/"  # a full URL is used as is, for local tests
# where the case pages will live inside Webflow
LINKS = {"caso-galeria.html": "/caso-galeria"}

src = (ROOT / "index.html").read_text()
body = src.split("<body>", 1)[1].rsplit("</body>", 1)[0]

styles = re.findall(r"<style>(.*?)</style>", src, re.S)
scripts = re.findall(r"<script>(.*?)</script>", body, re.S)
markup = re.sub(r"<style>.*?</style>|<script>.*?</script>", "", body, flags=re.S)
markup = re.sub(r"\n\s*\n+", "\n", markup).strip()
for a, b in LINKS.items():
    markup = markup.replace(f'href="{a}"', f'href="{b}"')

css = "\n".join(s.strip() for s in styles)
css = css.replace("url(fonts/", f"url({BASE}fonts/")

js = "\n;\n".join(s.strip() for s in scripts)
js = js.replace("'estornino.png'", f"'{BASE}estornino.png'").replace("'figura.png'", f"'{BASE}figura.png'")
js = js.replace("`campo-${k}", "`" + BASE + "campo-${k}")
for a, b in LINKS.items():
    js = js.replace(a, b)

embed = (f'<link rel="stylesheet" href="{BASE}dist/app.css">\n'
         f'{markup}\n'
         f'<script src="{BASE}dist/app.js" defer></script>\n')

out = ROOT / "dist"
out.mkdir(exist_ok=True)
(out / "app.css").write_text(css)
(out / "app.js").write_text(js)
(out / "embed.html").write_text(embed)
print(f"app.css {len(css):,} · app.js {len(js):,} · embed.html {len(embed):,} characters (Webflow limit 50,000)")
