"""Builds the files Webflow needs from the site's pages.

Each page (index.html, caso-galeria.html) stays a single file that works on its own: artifact, local
preview, any static host. This script splits each one into what a Webflow page can load:

  dist/<page>.css         every <style> block, font paths pointing at the CDN copy of the repo
  dist/<page>.js          every <script> block in the body, image paths pointing at the CDN copy
  dist/<page>-embed.html  the page markup plus two tags that load the .css and .js;
                          this is what goes into a Webflow Code Embed (limit 50,000 characters)
  dist/<page>-head.html   title, description, Open Graph and JSON-LD, to copy into the page settings

The home page keeps its older names: app.css, app.js, embed.html, head.html.

Run it twice around a commit:
  python3 tools/build_webflow.py          # writes the .css and .js
  git commit ... && git push
  python3 tools/build_webflow.py          # writes the embeds, pointing at that pushed commit
The CDN is jsDelivr, which serves any public GitHub repo at a fixed commit:
  https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@<commit>/
Pinning commits (not "main") means a published page never changes under the visitor's feet.
Images and fonts are pinned to the last commit that changed them; .css and .js to the last commit
that changed dist/ (so the second run only rewrites the embeds).
A full URL as the first argument replaces both CDN addresses, for a local test.
"""
import re, sys, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
CDN = "https://cdn.jsdelivr.net/gh/CreatedbyRigo/createdbyrigo-web@{}/"
# page file -> (output name, path of that page inside Webflow)
PAGES = {"index.html": ("app", "/"), "caso-galeria.html": ("caso-galeria", "/caso-galeria")}
ASSETS = ["fonts", "estornino.png", "figura.png", "campo-*.webp", "og.jpg"]


def last_commit(*paths):
    return subprocess.run(["git", "log", "-1", "--format=%H", "--", *paths], cwd=ROOT,
                          capture_output=True, text=True).stdout.strip() or "main"


def relink(text):
    """Links between pages: index.html#sobre -> /#sobre, caso-galeria.html -> /caso-galeria."""
    for page, (_, path) in PAGES.items():
        text = re.sub(rf'(["\'(]){re.escape(page)}(?=[#?"\'])', lambda m: m[1] + path, text)
    return text


TEST = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].startswith("http") else None
BASE = TEST or CDN.format(last_commit(*ASSETS))
out = ROOT / "dist"
out.mkdir(exist_ok=True)

changed, built = [], {}
for page, (name, _) in PAGES.items():
    src = (ROOT / page).read_text()
    head = src.split("<head>", 1)[1].split("</head>", 1)[0]
    body = src.split("<body>", 1)[1].rsplit("</body>", 1)[0]
    styles = re.findall(r"<style>(.*?)</style>", src, re.S)
    scripts = re.findall(r"<script>(.*?)</script>", body, re.S)
    markup = re.sub(r"<style>.*?</style>|<script>.*?</script>", "", body, flags=re.S)
    markup = relink(re.sub(r"\n\s*\n+", "\n", markup).strip())
    meta = "\n".join(l for l in head.splitlines() if re.match(
        r'\s*<(title|meta name="description|link rel="canonical|meta property|meta name="twitter|script type="application/ld)', l))

    css = "\n".join(s.strip() for s in styles).replace("url(fonts/", f"url({BASE}fonts/")
    js = "\n;\n".join(s.strip() for s in scripts)
    js = js.replace("'estornino.png'", f"'{BASE}estornino.png'").replace("'figura.png'", f"'{BASE}figura.png'")
    js = relink(js.replace("`campo-${k}", "`" + BASE + "campo-${k}"))

    for ext, text in (("css", css), ("js", js)):
        f = out / f"{name}.{ext}"
        if TEST or not f.exists() or f.read_text() != text:
            f.write_text(text)
            changed.append(f.name)
    (out / ("head.html" if name == "app" else f"{name}-head.html")).write_text(meta + "\n")
    built[name] = markup

CODE = TEST or CDN.format(last_commit("dist/*.css", "dist/*.js"))
for name, markup in built.items():
    embed = (f'<link rel="stylesheet" href="{CODE}dist/{name}.css">\n{markup}\n'
             f'<script src="{CODE}dist/{name}.js" defer></script>\n')
    (out / ("embed.html" if name == "app" else f"{name}-embed.html")).write_text(embed)
    print(f"{name}: embed {len(embed):,} characters (Webflow limit 50,000)")
if changed and not TEST:
    print("Changed:", ", ".join(changed), "- commit and push, then run this again so the embeds point at that commit")
