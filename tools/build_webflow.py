"""Builds the files Webflow needs from index.html.

index.html stays the single source: one file that works on its own (artifact, local preview, any static host).
This script splits it into what a Webflow page can load:

  dist/app.css     every <style> block, with font paths pointing at the CDN copy of the repo
  dist/app.js      every <script> block, with image paths pointing at the CDN copy of the repo
  dist/embed.html  the page markup plus two tags that load app.css and app.js;
                   this is what goes into a Webflow Code Embed (limit 50,000 characters)

Run it twice around a commit:
  python3 tools/build_webflow.py          # writes app.css and app.js
  git commit ... && git push
  python3 tools/build_webflow.py          # writes embed.html pointing at that pushed commit
The CDN is jsDelivr, which serves any public GitHub repo at a fixed commit:
  https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@<commit>/
Pinning commits (not "main") means a published page never changes under the visitor's feet.
Images and fonts are pinned to the last commit that changed them; app.css and app.js to the last
commit that changed dist/ (so the second run only rewrites embed.html).
"""
import re, sys, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
CDN = "https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@{}/"
def last_commit(*paths):
    return subprocess.run(["git", "log", "-1", "--format=%H", "--", *paths], cwd=ROOT,
                          capture_output=True, text=True).stdout.strip() or "main"
# a full URL as the first argument is used for both, for local tests
TEST = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].startswith("http") else None
BASE = TEST or CDN.format(last_commit("fonts", "estornino.png", "figura.png", "campo-*.webp"))
CODE = TEST or CDN.format(last_commit("dist/app.css", "dist/app.js"))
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

embed = (f'<link rel="stylesheet" href="{CODE}dist/app.css">\n'
         f'{markup}\n'
         f'<script src="{CODE}dist/app.js" defer></script>\n')

out = ROOT / "dist"
out.mkdir(exist_ok=True)
changed = False
for name, text in (("app.css", css), ("app.js", js)):
    f = out / name
    if not f.exists() or f.read_text() != text:
        f.write_text(text); changed = True
if changed and not TEST:
    print("app.css / app.js changed: commit and push them, then run this again so embed.html points at that commit")
(out / "embed.html").write_text(embed)
print(f"app.css {len(css):,} · app.js {len(js):,} · embed.html {len(embed):,} characters (Webflow limit 50,000)")
