"""Publish No Alibis to ../../../no-alibis/. Geometry kit, small-object code and light baking are shared with the brewery: ../walled_city_brewery/{kit,props,app}.js and bake.py.
   python3 signs.py <out> <@fontsource>; python3 build.py; SITE=no-alibis python3 ../walled_city_brewery/bake.py dump; then light dinner|cere <samples>."""
import sys, hashlib, re
from pathlib import Path
H = Path(__file__).resolve().parent; K = H.parent / "walled_city_brewery"; sys.path.insert(0, str(H.parent / "shared")); import publish as P
P.publish(); ui = (P.S / "walk-ui.js").read_text(); OUT = P.ROOT / "no-alibis"; OUT.mkdir(exist_ok=True)
js = "\n".join(p.read_text() for p in (K / "kit.js", K / "props.js", H / "library.js", H / "jackets.js", H / "books.js", H / "street.js", H / "shop.js", K / "app.js", H / "bookdraw.js", H / "main.js")).replace("/*SIGNS*/{}", (H / "signs.json").read_text()).replace("ATLAS = 1536", "ATLAS = 2048").replace("let SCALE = 1;", "let SCALE = 1.5;"); js = re.sub(r"^/\*.*?\*/\n", "", js, flags=re.M)
import shutil; shutil.copytree(H / "type", OUT / "type", dirs_exist_ok=True); (OUT / "shop.js").write_text(js); ver = lambda n: hashlib.sha1((OUT / n).read_bytes()).hexdigest()[:8] if (OUT / n).exists() else "0"
lv = dict(dinner=ver("light-dinner.webp"), cere=ver("light-cere.webp"), signs=ver("signs.webp"))
page = (H / "page.html").read_text().replace("<!--LIFT-->", ui.split("liftButtons: '")[1].split("',\n")[0]).replace("<!--HEAD-->", P.HEAD()).replace("<!--SCRIPTS-->", P.SCRIPTS()).replace("/*V*/", ver("shop.js")).replace('href="light-cere.webp"', f'href="light-cere.webp?v={lv["cere"]}"').replace('href="signs.webp"', f'href="signs.webp?v={lv["signs"]}"').replace("<!--VERS-->", f"<script>window.VERS={lv}</script>")
(OUT / "index.html").write_text(page); print("no-alibis", {f.name: round(f.stat().st_size / 1e3) for f in OUT.iterdir() if f.is_file()}, "kB")
