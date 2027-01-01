"""Publish the brewery to ../../../walled-city-brewery/. The engine, textures and controls come from /3d/engine/.
After moving anything, run bake.py again: the light is baked from exactly this geometry."""
import sys, hashlib
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "shared")); import publish as P
P.publish(); OUT = P.ROOT / "walled-city-brewery"; OUT.mkdir(exist_ok=True); r = lambda n: (H / n).read_text(); ui = (P.S / "walk-ui.js").read_text()
js = "\n".join([r("kit.js").replace("/*SIGNS*/{}", r("signs.json")), r("props.js"), r("taproom.js").replace("/*NEON*/[]", r("neon.json"))] + [r(n) for n in ("wedding.js", "restaurant.js", "square.js", "app.js", "main.js")]); (OUT / "brewery.js").write_text(js)
page = r("page.html").replace("<!--LIFT-->", ui.split("liftButtons: '")[1].split("',\n")[0]).replace("<!--HEAD-->", P.HEAD()).replace("<!--SCRIPTS-->", P.SCRIPTS()).replace("/*V*/", hashlib.sha1(js.encode()).hexdigest()[:8])
(OUT / "index.html").write_text(page); print({f.name: round(f.stat().st_size / 1e3) for f in OUT.iterdir()}, "kB")
