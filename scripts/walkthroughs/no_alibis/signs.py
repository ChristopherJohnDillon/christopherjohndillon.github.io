"""Draw the fascia, invented book covers and spines, posters and leaves into ../../../no-alibis/signs.webp, positions into signs.json. python3 signs.py <out> <@fontsource folder>"""
import json, sys, random
from pathlib import Path
from playwright.sync_api import sync_playwright
H = Path(__file__).parent; OUT = Path(sys.argv[1]); F = Path(sys.argv[2]); S = 2048; random.seed(7)
P = dict(mural=(710,1310,1330,357), fascia=(0,0,560,152), bookstore=(570,0,520,134), chalk=(1100,0,180,234), parking=(1290,0,180,205), leafs=(1540,0,256,256), paper=(1810,10,60,60), open=(1810,90,200,140), frost=(1900,10,20,20), optic=(0,160,700,70), cafe=(570,160,500,70), food=(0,240,700,70), blank=(1480,10,40,40), plate=(710,240,260,56), abstract=(1000,240,500,370), ceiling=(20,320,960,350), box=(1540,270,240,240), notice=(1800,270,180,130))
for i in range(20): P[f"cov{i}"] = (2 + (i % 10) * 200, 690 + (i // 10) * 310, 196, 302)
for i in range(32): P[f"spi{i}"] = (2 + i % 16 * 44, 1310 + i // 16 * 282, 40, 276)
for i in range(6): P[f"pos{i}"] = (712 + i * 216, 1690, 210, 273)
for i in range(4): P[f"tag{i}"] = (1540 + i * 110, 1970, 100, 60)
PAL = ["#d8352a","#f2b21b","#1f4fa3","#0f7f8c","#e85a8c","#1d1d22","#f4efe3","#3f8f4a","#7a3fa0","#ef7a24","#93c6d8","#23335c","#c9d64b","#8c1d2c","#f6d8c6","#56707a"]
T = ["The Long Tide","Cold Harbour","Nine Doors","Salt & Smoke","A Quiet Alibi","Undertow","The Last Ferry","Black Hill","Glass Street","The Lodger","Small Hours","Paper Saints","Northside","The Hollow","Red Kitchen","Slow Burn","Two Rivers","The Orchard","Static","Winter Court"]
A = ["R. Calder","M. Voss","J. Arden","S. Quill","T. Maren","E. Locke","N. Farrow","P. Strand"]
SP = ['#c23a2c','#e9e4d6','#22324f','#1b1b1e','#d9a92e','#f4f1e8','#2f6f78','#8c2433','#e6dfcf','#1d1d20','#4d7a52','#d86f8f','#f0ece0','#3b4a63','#b5532a','#9fc0c9','#141416','#efe6d2','#6a4a86','#c9c4b6','#274a86','#e27a2e','#f6f3ea','#5b2a2e','#adb76a','#2a2a2e','#e8d9c6','#7f97a3','#b02e44','#ece7da','#3e6b4c','#d3c27a']
lum = lambda c: sum(int(c[i:i+2], 16) * k for i, k in ((1, .3), (3, .59), (5, .11)))
def art(i):
    b, a, c = random.sample(PAL, 3); k = i % 10; r = random
    if k == 0: s = f'<circle cx="98" cy="190" r="70" fill="{a}"/><rect x="0" y="200" width="196" height="102" fill="{c}"/>'
    elif k == 1: s = ''.join(f'<path d="M{x} 302L{x+30} {r.randint(90,210)}L{x+60} 302Z" fill="{r.choice([a,c])}"/>' for x in range(-20, 190, 26))
    elif k == 2: s = ''.join(f'<rect x="{12+x*36}" y="{120+y*34}" width="28" height="26" fill="{a if r.random()<.6 else c}"/>' for x in range(5) for y in range(5))
    elif k == 3: s = ''.join(f'<path d="M0 {y}Q49 {y-22} 98 {y}T196 {y}" stroke="{a}" stroke-width="9" fill="none"/>' for y in range(130, 310, 20))
    elif k == 4: s = f'<path d="M98 110C40 150 50 240 98 290C146 240 156 150 98 110Z" fill="{a}"/><circle cx="98" cy="200" r="20" fill="{c}"/>'
    elif k == 5: s = f'<rect x="60" y="120" width="76" height="170" fill="{a}"/><rect x="72" y="134" width="52" height="156" fill="{c}"/><circle cx="116" cy="215" r="4" fill="{b}"/>'
    elif k == 6: s = ''.join(f'<circle cx="{r.randint(10,186)}" cy="{r.randint(120,290)}" r="{r.randint(5,26)}" fill="{r.choice([a,c])}" opacity=".85"/>' for _ in range(16))
    elif k == 7: s = f'<path d="M0 302V170L50 130L90 175L130 120L196 190V302Z" fill="{a}"/><circle cx="150" cy="110" r="16" fill="{c}"/>'
    elif k == 8: s = ''.join(f'<path d="M98 200L{98+150*__import__("math").cos(t*.39)} {200+150*__import__("math").sin(t*.39)}" stroke="{a}" stroke-width="10"/>' for t in range(16)) + f'<circle cx="98" cy="200" r="34" fill="{c}"/>'
    else: s = f'<rect x="0" y="130" width="98" height="172" fill="{a}"/><rect x="98" y="110" width="98" height="120" fill="{c}"/>'
    return b, s
html = {}
for i in range(20):
    b, s = art(i); ink = "#151515" if lum(b) > 130 else "#fbf7ee"; f = ["Anton","Oswald","Archivo","IMF"][i % 4]
    html[f"cov{i}"] = f'<div style="position:absolute;inset:0;background:{b}"><svg width="196" height="302" style="position:absolute;inset:0">{s}</svg><div style="position:absolute;left:12px;right:8px;top:12px;color:{ink};font:{"600" if f=="Archivo" else "400"} {34 if f=="Anton" else 31}px/1.06 {f}">{T[i]}</div><div style="position:absolute;left:12px;bottom:9px;background:{b};padding:0 4px;color:{ink};font:600 15px Archivo">{random.choice(A)}</div></div>'
for i in range(32):
    b = SP[i]; c = random.choice([p for p in PAL if p != b]); ink = "#151515" if lum(b) > 130 else "#fbf7ee"; f = ["Anton","Oswald","Archivo","IMF"][i % 4]
    html[f"spi{i}"] = f'<div style="position:absolute;inset:0;background:linear-gradient(90deg,#0004,transparent 18%,transparent 82%,#0004),{b}"><div style="position:absolute;left:0;right:0;{"top" if i%3 else "bottom"}:{random.randint(12,34)}px;height:{random.randint(4,24)}px;background:{c}"></div><div style="position:absolute;left:40px;top:{56 if i%3 else 14}px;transform-origin:0 0;transform:rotate(90deg);width:200px;height:40px;color:{ink};font:{"600" if f=="Archivo" else "400"} 19px/40px {f};white-space:nowrap">{T[(i*7)%20]} <span style="font:600 11px Archivo;margin-left:9px">{random.choice(A)}</span></div></div>'
for i in range(6):
    b, a, c = ["#efe9da","#e9e9e4","#f3ead2","#1c2f55","#e2dccb","#efe9da"][i], random.choice(PAL), random.choice(PAL); g = art(i + 3)[1]
    html[f"pos{i}"] = f'<div style="position:absolute;inset:0;background:#f7f5ef"><div style="position:absolute;inset:22px 20px 30px;background:{b};overflow:hidden"><svg viewBox="0 90 196 212" width="170" height="221">{g}</svg></div></div>'
for i in range(4): html[f"tag{i}"] = '<div style="position:absolute;inset:0;background:#fbfaf4;padding:7px 8px">' + ''.join(f'<div style="height:2px;background:#4a5270;margin:0 {random.randint(4,40)}px 6px 0;opacity:.75"></div>' for _ in range(6)) + '</div>'
leaf = ''.join(f'<path transform="translate({random.randint(20,236)},{random.randint(20,236)}) rotate({random.randint(0,360)}) scale({random.uniform(.7,1.25):.2f})" d="M0 0C10 -18 34 -18 46 0C34 18 10 18 0 0Z" fill="rgb({(g:=random.randint(150,255))},{g},{g})"/>' for _ in range(46))
mc = ["#27407c","#3c5fae","#51498a","#6f86c4","#1d2c57","#8a9fd0","#3a3566","#5577b8"]; mur = '<svg width="1330" height="357"><rect width="1330" height="357" fill="#31457f"/>'
for y in range(0, 357, 40):
    x = -random.randint(0, 50)
    while x < 1330:
        w = random.randint(36, 120); h = random.choice([40, 40, 40, 80]); c = random.choice(mc) if random.random() < .9 else random.choice(["#d98a32","#e3b04a","#c8d0e6"]); mur += f'<rect x="{x+2}" y="{y+2}" width="{w-4}" height="{h-4}" fill="{c}"/>' + ''.join(f'<path d="M{x+random.randint(4,w-4)} {y+random.randint(4,h-4)}l{random.randint(-24,24)} {random.randint(8,26)}" stroke="#fff" stroke-width="{random.randint(1,4)}" opacity="{random.uniform(.06,.22):.2f}"/>' for _ in range(5)); x += w
mur += '</svg>'
html |= {"mural": mur, "fascia": '<div style="position:absolute;inset:0;color:#1c2545;font:400 118px/140px Varela;letter-spacing:-3px;text-align:center;-webkit-text-stroke:3px #1c2545">no alibis</div>', "bookstore": '<div style="position:absolute;inset:0;color:#a9c3ee;font:600 88px/130px Oswald;letter-spacing:5px;text-align:center">BOOKSTORE</div>',
 "chalk": '<div style="position:absolute;inset:0;background:#15181a;color:#eee;font:400 25px/34px IMF;text-align:center;padding-top:26px">new books<br>old crimes<br>tea<br><span style="color:#e9b85a">come in</span></div>', "parking": '<div style="position:absolute;inset:0;background:#f4f4f0;color:#111;font:600 23px/28px Archivo;text-align:center;padding-top:10px">Pay here<div style="width:58px;height:58px;margin:8px auto;background:#1f4fa3;color:#fff;font:600 46px/58px Archivo">P</div>1 hour</div>', "leafs": f'<svg width="256" height="256">{leaf}</svg>', "paper": '<div style="position:absolute;inset:0;background:#efe8d6"></div>', "blank": '<div style="position:absolute;inset:0;background:#fff"></div>', "frost": '<div style="position:absolute;inset:0;background:#fff8"></div>',
 "open": '<div style="position:absolute;inset:0;background:#1f4fa3;color:#fff;font:400 64px/140px Varela;text-align:center">open</div>', "optic": '<div style="position:absolute;inset:0;color:#f4efe3;font:600 54px/70px Oswald;letter-spacing:8px;text-align:center">OPTICIANS</div>', "cafe": '<div style="position:absolute;inset:0;color:#f4efe3;font:400 62px/70px IMF;text-align:center">Coffee House</div>', "food": '<div style="position:absolute;inset:0;color:#fff;font:400 60px/70px Anton;letter-spacing:5px;text-align:center">BURGERS</div>',
 "plate": '<div style="position:absolute;inset:0;background:#f5f5f0;border-radius:6px;color:#111;font:600 44px/56px Oswald;letter-spacing:5px;text-align:center">KEZ 4127</div>',
 "abstract": '<svg width="500" height="370"><rect width="500" height="370" fill="#c9cdd0"/>' + ''.join(f'<path d="M-20 {y} Q{random.randint(80,200)} {y+random.randint(-34,34)} {random.randint(230,320)} {y+random.randint(-20,20)} T520 {y+random.randint(-30,30)}" stroke="{random.choice(["#3d4f63","#7d8b98","#1e2a38","#e9ebec","#a5b0b8","#b4573a"])}" stroke-width="{random.randint(4,30)}" fill="none" opacity=".8"/>' for y in range(0, 380, 13)) + '</svg>',
 "ceiling": '<svg width="960" height="350"><defs><radialGradient id="g" cx=".72" cy=".3" r=".9"><stop offset="0" stop-color="#4a6076"/><stop offset=".35" stop-color="#22364c"/><stop offset="1" stop-color="#0b1420"/></radialGradient></defs><rect width="960" height="350" fill="url(#g)"/><circle cx="690" cy="96" r="44" fill="#e8e2c6"/>' + ''.join(f'<path d="M{x} 350V{h}h{w}V350Z" fill="#0a1019"/>' + ''.join(f'<rect x="{x+10+c*17}" y="{h+14+r*26}" width="8" height="13" fill="#e9b85a" opacity="{random.choice([0,0,0,.5,.9])}"/>' for c in range(max(1,(w-14)//17)) for r in range(5)) for x, h, w in [(0,190,90),(86,150,70),(160,210,110),(270,170,64),(338,225,120),(460,180,84),(548,235,130),(680,205,76),(760,165,96),(858,215,102)]) + '<path d="M0 318H960V350H0Z" fill="#16222f"/><path d="M420 318V214" stroke="#05080c" stroke-width="5"/><path d="M420 216L330 320H520Z" fill="#e9c878" opacity=".22"/><circle cx="420" cy="212" r="8" fill="#ffe6a6"/></svg>',
 "box": '<svg width="240" height="240"><rect width="240" height="240" fill="#b08a5c"/><circle cx="120" cy="86" r="30" fill="#f2ead8"/><circle cx="124" cy="90" r="13" fill="#1a1512"/><path d="M56 150Q120 205 184 150Q120 176 56 150Z" fill="#1a1512"/></svg>',
 "notice": '<div style="position:absolute;inset:0;background:#fbfaf4;color:#222;font:600 22px/26px Archivo;text-align:center;padding-top:22px">PRIVATE<br>STAFF ONLY</div>'}
css = ''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url('file://{F}/{p}')}}" for n, w, p in [('Anton',400,'anton/files/anton-latin-400-normal.woff2'),('Oswald',600,'oswald/files/oswald-latin-600-normal.woff2'),('Oswald',400,'oswald/files/oswald-latin-400-normal.woff2'),('Archivo',600,'archivo/files/archivo-latin-600-normal.woff2'),('IMF',400,'im-fell-english-sc/files/im-fell-english-sc-latin-400-normal.woff2'),('Varela',400,'varela-round/files/varela-round-latin-400-normal.woff2')])
t = H / '_signs.html'; t.write_text(f'<style>{css}*{{box-sizing:border-box}}body{{margin:0;width:{S}px;height:{S}px;position:relative}}.s{{position:absolute;overflow:hidden}}</style>' + ''.join(f'<div class="s" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">{html[k]}</div>' for k, (x, y, w, h) in P.items()))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files']); g = b.new_page(viewport={'width': S, 'height': S}); g.goto(f'file://{t}'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(500); g.screenshot(path=str(OUT / 'signs.png'), omit_background=True); b.close()
t.unlink()
from PIL import Image
im = Image.open(OUT / 'signs.png'); im.save(OUT / 'signs.webp', quality=84, method=6, exact=True); (OUT / 'signs.png').unlink(); print((OUT / 'signs.webp').stat().st_size // 1000, 'kB')
(H / 'signs.json').write_text(json.dumps({k: [round(v, 6) for v in (x/S, 1-(y+h)/S, w/S, h/S)] for k, (x, y, w, h) in P.items()}))
