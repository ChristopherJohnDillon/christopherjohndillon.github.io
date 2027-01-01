"""Draw every sign, board and cut-out once, into ../../../walled-city-brewery/signs.webp, and its positions into signs.json"""
import math, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
H = Path(__file__).parent; OUT = Path(sys.argv[1]); F = Path(sys.argv[2])
rect = lambda f: f"url('file://{F}/{f}')"
S = 2048
P = dict(taproom=(0,0,1400,230), toilets=(1400,0,560,110), frost=(0,240,400,760), board1=(410,240,520,190), board2=(940,240,520,190), board3=(1470,240,520,190), lattice1=(410,440,600,800), lattice2=(1020,440,600,800), exit=(1630,440,300,170), cert=(1630,620,260,360), pint=(0,1010,400,1000), photo1=(1630,990,300,420), photo2=(1630,1420,300,420), post=(410,1250,300,300), cardsign=(720,1250,420,300), brew=(1400,120,560,70), front=(1146,1320,480,58), loo=(1400,186,300,50), menu=(1946,990,100,132), bottles=(1310,1420,310,252), lace=(410,1560,256,256), doc=(1150,1470,150,210), nlabels=(1440,1900,10,10), plume=(680,1560,128,460), leafs=(820,1560,256,256), lat3=(1090,1700,320,320))
import random; random.seed(4); NOWED = len(sys.argv) > 3
def board(rows):
    """Scrabble-tile rails, as photographed. None leaves a rail empty."""
    tile = lambda t: f'<b style="background:#f3efe6;color:#4a4038;padding:0 5px;font:600 17px/25px Archivo;letter-spacing:3.4px;white-space:nowrap">{t}</b>'
    return '<div style="position:absolute;inset:0;display:grid;grid-template-rows:repeat(5,1fr);padding:2px">' + ''.join('<div style="display:flex;gap:7px;align-items:flex-end;border-bottom:7px solid #6d5a45;box-shadow:inset 0 -4px #2a1d12">' + (''.join(tile(w) for w in r[0].split()) + '<span style="margin-left:auto"></span>' + ''.join(tile(w) for w in r[1].split()) if r else '') + '</div>' for r in rows) + '</div>'
def pint():
    """our own painted pint: a gold line drawing with barley, a climbing hop and the town's name"""
    r = random.Random(5); g = '#c9a457'; o = f'<svg width="400" height="1000" style="position:absolute;inset:0" fill="none" stroke="{g}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M34 120L72 968Q74 986 92 986H308Q326 986 328 968L366 120"/><path d="M84 940H316" stroke-width="7"/><path d="M26 118Q16 66 70 66Q84 22 140 38Q182 4 232 34Q286 14 318 58Q382 58 374 118Q352 146 322 126Q296 156 262 130Q226 160 190 132Q152 160 120 130Q86 156 62 128Q40 140 26 118Z" fill="{g}"/>'
    vine = lambda t: (200 + 62 * math.sin(t * 7.2), 905 - t * 690)
    o += '<path d="M' + 'L'.join('%.0f %.0f' % vine(i / 60) for i in range(61)) + '" stroke-width="8"/>'
    for k in range(7):
        x, y = vine(.08 + k * .135); d = 1 if k % 2 else -1
        o += f'<g transform="translate({x + d * 46:.0f} {y - 8:.0f}) rotate({d * 14})" stroke-width="7">' + ''.join(f'<path d="M{-24 + q * 3} {q * 15}Q0 {q * 15 + 26} {24 - q * 3} {q * 15}Q{12 - q} {q * 15 - 10} 0 {q * 15}Q{-12 + q} {q * 15 - 10} {-24 + q * 3} {q * 15}Z" {"fill=" + chr(34) + g + chr(34) if (k + q) % 3 == 0 else ""}/>' for q in range(4)) + f'<path d="M0 -6Q{-d * 20} -18 {-d * 40} 2"/></g>'
        o += f'<path d="M{x:.0f} {y:.0f}q{-d * 26} -34 {-d * 62} -20q-4 30 {d * 20} 34q{d * 20} 6 {d * 42} -14Z" stroke-width="7"/>'
    for cx, lean in ((98, -5), (302, 5)):
        o += f'<g transform="rotate({lean} {cx} 560)" stroke-width="7"><path d="M{cx} 900V300"/>' + ''.join(f'<path d="M{cx} {300 + q * 26}q{d * 20} -6 {d * 17} -30q{-d * 19} 4 {-d * 17} 30M{cx + d * 17} {270 + q * 26}l{d * 9} -40" />' for q in range(8) for d in (-1, 1)) + '</g>'
    for _ in range(14): o += f'<circle cx="{r.randint(86, 314)}" cy="{r.randint(180, 900)}" r="{r.choice([3, 4, 6])}" stroke-width="6"/>'
    return o + '</svg>'
def lattice(lines, flip, w, h):
    o = []; s = 46
    import math
    o.append(f'<svg width="{w}" height="{h}" style="position:absolute;inset:0"><defs><mask id="m{flip}"><rect width="{w}" height="{h}" fill="#fff"/><g transform="translate({w/2},{h/2}) rotate({45 if flip else -45})" fill="#000">')
    bands = {b[1]: b for b in lines}
    for j in range(-12, 13):
        if any(abs(j - b) < 1 for b in bands): continue
        for i in range(-12, 13):
            x, y = i*s, j*s; r = random.random()
            cx, cy = (x+s/2), (y+s/2); a = math.radians(45 if flip else -45)
            X = cx*math.cos(a)-cy*math.sin(a); Y = cx*math.sin(a)+cy*math.cos(a)
            if abs(X) > w/2-60 or abs(Y) > h/2-70: continue
            if (i // 2 + j // 2) % 3 == 0 and r < .8: continue
            if r < .45: o.append(f'<rect x="{x+5}" y="{y+5}" width="{s-10}" height="{s-10}"/>')
            else: o.append(f'<path d="M{x+5} {y+5}h{s-10}v{s-10}h-{s-10}zM{x+s/2} {y+9}L{x+9} {y+s/2}L{x+s/2} {y+s-9}L{x+s-9} {y+s/2}z" fill-rule="evenodd"/>')
    for t, b in lines: o.append(f'<text x="0" y="{b*s+s*.5+15}" text-anchor="middle" font-family="Archivo" font-weight="600" font-size="46" letter-spacing="5">{t}</text>')
    o.append(f'</g></mask></defs><rect width="{w}" height="{h}" fill="#8a8a87" mask="url(#m{flip})"/><rect x="12" y="12" width="{w-24}" height="{h-24}" fill="none" stroke="#8d8f8d" stroke-width="24"/><rect x="26" y="26" width="{w-52}" height="{h-52}" fill="none" stroke="#5b5c5b" stroke-width="3"/></svg>')
    return ''.join(o)
def crowd(seed):
    random.seed(seed); o = ['<svg width="300" height="420" style="position:absolute;inset:0;background:#191817"><rect x="22" y="22" width="256" height="376" fill="#a89f8c"/>']
    for i in range(7): o.append(f'<rect x="{22+i*37}" y="{40+random.random()*70}" width="36" height="210" fill="hsl(38 14% {36+random.random()*26:.0f}%)"/><path d="M{20+i*37} {96+random.random()*20:.0f}l20 -44 20 44v24h-40z" fill="hsl(36 15% {30+random.random()*22:.0f}%)"/>' + ''.join(f'<rect x="{28+i*37+(k%2)*13}" y="{126+(k//2)*24}" width="8" height="13" fill="#3b352b"/>' for k in range(6)))
    for i in range(260): x=24+random.random()*250; y=210+random.random()*184; g=int(random.random()*170); o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{3+ (y-200)/40:.1f}" fill="rgb({g},{g},{g})"/>')
    return ''.join(o)+'<rect x="11" y="11" width="278" height="398" fill="none" stroke="#100f0e" stroke-width="22"/></svg>'
W = P
html = {
 'taproom': '<div style="position:absolute;inset:0;color:#fff;font:400 222px/230px Anton;letter-spacing:12px;text-align:center;white-space:nowrap">THE TAPROOM</div>',
 'toilets': '<div style="position:absolute;inset:0;background:#ded8ca;color:#2b2c2f;font:600 70px/108px Archivo;letter-spacing:7px;text-align:center">TOILETS</div>',
 'frost': '<div style="position:absolute;inset:0;background:#e6e8e4cc"></div><div style="position:absolute;left:0;right:0;top:350px;text-align:center;color:#33363a;font:400 54px Anton;letter-spacing:6px">THE TAPROOM</div>',
 'board1': board(([('BOOM PALE ALE','ABV 4')] if NOWED else [('DR &amp; MRS DILLON LAGER','ABV 4'),('BOOM PALE ALE','4')]) + [('STITCH IPA','5.8'),('FOYSTER OYSTER STOUT','4.1'),('PASSIONISTA LAGER','4')] + ([None] if NOWED else [])),
 'board2': board([('BLUEBERRY &amp; COCONUT LAGER','ABV 4'),('SO HARD TO BEAT SELTZER','4'),('AFTER EIGHT STOUT','4.5'),('BEEREXIT SOUR','4'),('AMBEER CHERRY SOUR','5')]),
 'board3': board([('PUNT PURSE RED ALE','ABV 3.8'),('1689 BARLEY WINE','9.5'),('SMOKED MARZEN','4'),None,None]),
 'lattice1': lattice([('PERFECT FOR GIN LOVERS',0),('CURIOUS IMBIBERS',3)],0,600,800), 'lattice2': lattice([('HE IS A WISE MAN',-1),('WHO INVENTED BEER',2)],1,600,800),
 'exit': '<svg width="300" height="170" style="position:absolute;inset:0;background:#0fae76"><g fill="#f2fff9"><rect x="176" y="26" width="76" height="118"/><circle cx="92" cy="38" r="13"/><path d="M78 56h34l26 24-9 10-22-18-6 26 24 18-8 34h-14l5-26-26-16-14 20-34 6-2-13 27-7 12-38-16 9-8 18-12-5 11-25z"/></g></svg>',
 'cert': '<div style="position:absolute;inset:0;background:#b08d4c"></div><div style="position:absolute;inset:20px;background:#f0eadb;color:#40372c;text-align:center;font:600 24px/30px Oswald;padding-top:46px">WINNER<br><span style="font:400 15px/24px Archivo">Best Gastropub</span><div style="width:60px;height:60px;border:3px solid #b08d4c;border-radius:50%;margin:38px auto"></div></div>',
 'pint': pint(),
 'photo1': crowd(3), 'photo2': crowd(8),
 'post': '<div style="position:absolute;inset:0;background:#b3140f;color:#e7c35a;text-align:center;font:600 50px/86px Archivo;letter-spacing:3px">POST BOX<div style="height:16px;background:#1b0503;margin:4px 40px"></div><div style="margin:26px 60px;background:#f4efe2;height:110px"></div></div>',
 'cardsign': '<div style="position:absolute;inset:0;background:#f7f4ec;color:#22356b;text-align:center;font:400 64px/92px Anton;padding-top:50px">AMBER<br>&amp; CHRIS</div>',
 'doc': '<div style="position:absolute;inset:0;background:#eceae4"></div><div style="position:absolute;inset:14px;background:#faf9f5;padding:12px 10px">' + ''.join(f'<div style="height:3px;background:#77746d;margin:5px {random.randint(0,20)}px 5px 0"></div>' for _ in range(17)) + '</div>',
 'plume': '<svg width="128" height="460" style="position:absolute;inset:0"><g stroke="#fff" stroke-linecap="round">' + ''.join(f'<path d="M64 {440-i*1.55:.0f}q{s*(10+w*.35):.0f} {-14} {s*w:.0f} {-34-random.random()*26:.0f}" fill="none" stroke-width="{.8+random.random()*1.3:.1f}" opacity="{.55+random.random()*.45:.2f}"/>' for i in range(255) for s in (-1,1) for w in [(6+50*((1-i/255)**.5 if i>40 else i/40))*(.5+random.random()*.55)]) + '<path d="M64 458V60" stroke-width="3"/></g></svg>',
 'leafs': '<svg width="256" height="256" style="position:absolute;inset:0"><path d="M128 250V30" stroke="#dfe6c8" stroke-width="5"/><g fill="#fff">' + ''.join(f'<ellipse cx="{128+s*44}" cy="{220-i*40+ (8 if s>0 else -8)}" rx="42" ry="17" transform="rotate({-s*32} {128+s*44} {220-i*40})"/>' for i in range(5) for s in (-1,1)) + '<ellipse cx="128" cy="26" rx="14" ry="26"/></g></svg>',
 'brew': '<div style="position:absolute;inset:0;color:#f2efe8;font:400 50px/70px Anton;letter-spacing:3px;text-align:center">WALLED CITY BREWERY</div>', 'nlabels': '', 'loo': '<div style="position:absolute;inset:0;color:#dfe3df;font:600 46px/50px Archivo;letter-spacing:3px;text-align:center">TOILETS</div>', 'menu': '<div style="position:absolute;inset:0;background:#15181a;padding:9px 10px">' + ''.join(f'<div style="height:3px;background:#cfd2cc;margin:5px {random.randint(0,40)}px 5px {random.randint(0,12)}px;opacity:.8"></div>' for _ in range(13)) + '</div>', 'bottles': '<div style="position:absolute;inset:0;color:#fff;font:400 78px/84px Anton;letter-spacing:5px">WALLED<br>CITY<br>BREWERY</div>', 'front': '<div style="position:absolute;inset:0;color:#26393a;font:400 50px/58px Fell;letter-spacing:1px;text-align:center;white-space:nowrap;-webkit-text-stroke:1.1px #26393a">Walled City Brewery</div>',
 'lace': '<div style="position:absolute;inset:0;background:#fff"></div>',
 'lat3': '<svg width="320" height="320" style="position:absolute;inset:0"><defs><pattern id="q" width="40" height="32" patternUnits="userSpaceOnUse"><path d="M0 0L20 16L40 0M0 32L20 16L40 32" stroke="#fff" stroke-width="13" fill="none"/></pattern></defs><rect width="320" height="320" fill="url(#q)"/><rect x="9" y="9" width="302" height="302" fill="none" stroke="#fff" stroke-width="18"/></svg>',
}
css = ''.join(f"@font-face{{font-family:{n};font-weight:{w};src:{rect(f)}}}" for n, w, f in [('Fell',400,'im-fell-english-sc/files/im-fell-english-sc-latin-400-normal.woff2'),('Anton',400,'anton/files/anton-latin-400-normal.woff2'),('Oswald',600,'oswald/files/oswald-latin-600-normal.woff2'),('Archivo',400,'archivo/files/archivo-latin-400-normal.woff2'),('Archivo',600,'archivo/files/archivo-latin-600-normal.woff2')])
page = f'<style>{css}*{{box-sizing:border-box}}body{{margin:0;width:{S}px;height:{S}px;position:relative}}.s{{position:absolute;overflow:hidden}}</style>' + ''.join(f'<div class="s" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">{html[k]}</div>' for k, (x, y, w, h) in P.items() if not (len(sys.argv) > 3 and k in ('cardsign', 'post')))
PLAIN = len(sys.argv) > 3
t = H / '_signs.html'; t.write_text(page)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files']); g = b.new_page(viewport={'width': S, 'height': S}); g.goto(f'file://{t}'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(500); g.screenshot(path=str(OUT / 'signs.png'), omit_background=True); b.close()
t.unlink()
from PIL import Image
im = Image.open(OUT / 'signs.png'); im.save(OUT / 'signs.webp', quality=86, method=6, exact=True); (OUT / 'signs.png').unlink()
(H / 'signs.json').write_text(json.dumps({k: [x/S, 1-(y+h)/S, w/S, h/S] for k, (x, y, w, h) in P.items()}))
