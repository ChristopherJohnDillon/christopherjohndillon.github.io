"""Publish the car to ../../../little-car/. The engine, textures and controls come from /3d/engine/. sky.py makes the sky once, pack.mjs the car's body."""
import sys, re, hashlib
from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent / "shared")); import publish as P
P.publish(); OUT = P.ROOT / "little-car"; OUT.mkdir(exist_ok=True); ver = lambda p: hashlib.sha1(p.read_bytes()).hexdigest()[:8]
js = "\n".join((H / n).read_text() for n in ("meshopt.js", "base.js", "car.js", "cabin.js", "light.js", "beach.js", "road.js", "engine.js", "main.js")); (OUT / "car.js").write_text(js)
page = (H / "page.html").read_text().replace("<!--HEAD-->", P.HEAD()).replace("<!--SCRIPTS-->", P.SCRIPTS()).replace("/*V*/", ver(OUT / "car.js")).replace("/*SKY*/", ver(OUT / "sky.webp")).replace("<!--VERS-->", f'<script>window.VERS={{sky:"{ver(OUT / "sky.webp")}",body:"{ver(OUT / "body.bin")}"}}</script>')
(OUT / "index.html").write_text(page); print({f.name: round(f.stat().st_size / 1e3) for f in OUT.iterdir()}, "kB")
