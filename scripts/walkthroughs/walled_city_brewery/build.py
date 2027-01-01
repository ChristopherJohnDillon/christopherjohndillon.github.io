"""Publish the brewery to ../../../walled-city-brewery/. The engine, textures and controls come from /3d/engine/.
After moving anything, run bake.py again: the light is baked from exactly this geometry."""
import sys, hashlib
from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent / "shared")); import publish as P
P.publish(); ui = (P.S / "walk-ui.js").read_text(); import re
F = ["kit.js", "props.js", "joinery.js", "taproom.js", "wedding.js", "restaurant.js", "square.js", "doors.js", "app.js", "main.js"]
def cut(s, plain):
    """W< >W belongs to the wedding, P< >P to the plain version the brewery can have. Each page only ever contains its own."""
    for o, c in (("/\\*", "\\*/"), ("<!--", "-->")):
        W = o + "W<" + c + "(.*?)" + o + ">W" + c; Q = o + "P<(.*?)>P" + c
        s = re.sub(W, "" if plain else lambda m: m[1], s, flags=re.S); s = re.sub(Q, (lambda m: m[1]) if plain else "", s, flags=re.S)
    return s
def make(plain):
    OUT = P.ROOT / "walled-city-brewery" / ("plain" if plain else ""); OUT.mkdir(exist_ok=True, parents=True); r = lambda n: cut((H / n).read_text(), plain)
    js = "\n".join(r(n) for n in F).replace("/*SIGNS*/{}", (H / "signs.json").read_text()).replace("/*NEON*/[]", (H / "neon.json").read_text()); js = re.sub(r"^/\\*.*?\\*/\n", "", js, flags=re.M)
    (OUT / "brewery.js").write_text(js); (OUT / "chalk.woff2").write_bytes((H / "chalk.woff2").read_bytes()); ver = lambda p: hashlib.sha1(p.read_bytes()).hexdigest()[:8] if p.exists() else "0"
    page = r("page.html").replace("<!--LIFT-->", ui.split("liftButtons: '")[1].split("',\n")[0]).replace("<!--HEAD-->", P.HEAD()).replace("<!--SCRIPTS-->", P.SCRIPTS()).replace("/*V*/", ver(OUT / "brewery.js"))
    lv = {k: ver(OUT / f) for k, f in (("dinner", "light-dinner.webp"), ("cere", "light-cere.webp"), ("signs", "signs.webp"))}
    page = page.replace('href="light-dinner.webp"', f'href="light-dinner.webp?v={lv["dinner"]}"').replace('href="signs.webp"', f'href="signs.webp?v={lv["signs"]}"').replace("<!--VERS-->", f"<script>window.VERS={lv}</script>")
    (OUT / "index.html").write_text(page); print("plain" if plain else "wedding", {f.name: round(f.stat().st_size / 1e3) for f in OUT.iterdir() if f.is_file()}, "kB")
make(False); make(True)
