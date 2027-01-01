"""The engine every model shares, published once to /3d/engine/ so a phone downloads it once. tag() gives each file a version so changes show up straight away."""
import hashlib, re, shutil
from pathlib import Path
S = Path(__file__).parent; ROOT = S.parents[2]; E = ROOT / "3d/engine"
def publish():
    E.mkdir(parents=True, exist_ok=True)
    for n in ("three.min.js", "three.LICENSE.txt", "pgen.js", "walk-ui.js", "walk-ui.css", "archivo-400.woff2", "archivo-600.woff2", "archivo.LICENSE.txt"): shutil.copy(S / n, E / n)
def tag(path, base=E, url="/3d/engine/"): return f"{url}{path}?v={hashlib.sha1((base / path).read_bytes()).hexdigest()[:8]}"
HEAD = lambda: f'<link rel="stylesheet" href="{tag("walk-ui.css")}">'
SCRIPTS = lambda: "".join(f'<script src="{tag(n)}"></script>\n' for n in ("three.min.js", "pgen.js", "walk-ui.js"))
def retag(page):
    """Refresh the versions in a page that is its own source (Altnagelvin)."""
    page.write_text(re.sub(r"/3d/engine/([\w.-]+)\?v=\w*", lambda m: tag(m[1]), page.read_text()))
if __name__ == "__main__":
    """Changed the engine? Run this and every model picks it up."""
    import runpy
    publish(); retag(ROOT / "altnagelvin/index.html")
    for b in ("74_sandymount/walk", "walled_city_brewery", "no_alibis", "car"): runpy.run_path(str(S.parent / b / "build.py"))
