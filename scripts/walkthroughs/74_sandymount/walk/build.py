"""Publish the house to ../../../../sandymount/. The engine, textures and controls come from /3d/engine/."""
import sys, hashlib
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parents[1] / "shared")); import publish as P
P.publish(); OUT = P.ROOT / "sandymount"; r = lambda n: (H / n).read_text(); ui = (P.S / "walk-ui.js").read_text()
js = r("house.js").replace("/*STREET*/", r("street.js") + r("extras.js")) + r("modes.js") + r("app.js"); (OUT / "house.js").write_text(js)
page = r("page.html").replace("<!--LIFT-->", ui.split("liftButtons: '")[1].split("',\n")[0]).replace("<!--HEAD-->", P.HEAD()).replace("<!--SCRIPTS-->", P.SCRIPTS()).replace("/*V*/", hashlib.sha1(js.encode()).hexdigest()[:8])
(OUT / "index.html").write_text(page); print({f.name: round(f.stat().st_size / 1e3) for f in OUT.iterdir()}, "kB")
