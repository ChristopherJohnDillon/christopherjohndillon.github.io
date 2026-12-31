"""Put the house, street, generated textures and shared controls into one page: ../walkthrough.html"""
from pathlib import Path
HERE = Path(__file__).parent
SHARED = HERE.parent.parent / "shared"
read = lambda p: p.read_text()
ui = read(SHARED / "walk-ui.js")
house = read(HERE / "house.js").replace("/*STREET*/", read(HERE / "street.js") + read(HERE / "extras.js"))
lift = ui.split("liftButtons: '")[1].split("',\n")[0]
lift_css = ui.split("liftCss: '")[1].split("',\n")[0]
page = read(HERE / "page.html").replace("/*CSS*/", read(SHARED / "walk-ui.css") + lift_css).replace("<!--LIFT-->", lift)
page = page.replace("/*THREE*/", read(HERE / "three.min.js")).replace("/*APP*/", read(SHARED / "pgen.js") + ui + house + read(HERE / "modes.js") + read(HERE / "app.js"))
out = HERE.parent / "walkthrough.html"
out.write_text(page)
print(out, round(out.stat().st_size / 1e6, 2), "MB")




#
