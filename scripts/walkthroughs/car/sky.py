"""One photographed sky (Blouberg Sunrise 2, Poly Haven, CC0) cut down to what the page needs. python3 sky.py <blouberg_sunrise_2_1k.hdr>
The flats on the horizon are painted out. Light is stored as 4 stops below white to 6 above in a log curve, so it stays real light: the page both shows it and lights the car with it."""
import sys, cv2, numpy as np
from pathlib import Path
from PIL import Image
OUT = Path(__file__).resolve().parents[3] / "little-car"; OUT.mkdir(exist_ok=True)
a = np.clip(cv2.imread(sys.argv[1], -1)[..., ::-1].astype("f4"), 1e-4, 400); h, w = a.shape[:2]; L = np.log2(a)
# the horizon is at h/2: every column above it that stands out from its neighbours on the skyline is a building
# so everything from just above the skyline down becomes soft haze, carried round from the sky above it
ref = cv2.GaussianBlur(np.concatenate([L[214:226]] * 3, 1).mean(0, keepdims=True), (0, 0), 26)[:, w:2 * w]
e = np.clip((np.arange(h) - 222) / 18, 0, 1); e = (e * e * (3 - 2 * e))[:, None, None]; e[272:] = 0; L = L * (1 - e) + (ref + np.linspace(0, .35, h)[:, None, None] * .3) * e
m = np.zeros((h, w), "u1")
for x0, x1, top in ((140, 300, 184), (836, 1020, 186)):
    m[top:236, x0:x1] = 1
wrap = lambda z, k: cv2.GaussianBlur(np.concatenate([z] * 3, 1), (0, 0), k)[:, w:2 * w]
keep = (1 - cv2.dilate(m, np.ones((9, 9), "u1"))).astype("f4")[..., None]; keep[236:] = 0  # only clean sky goes into the patch
g = wrap(L * np.repeat(keep, 3, 2), 30) / np.maximum(wrap(np.repeat(keep, 3, 2), 30), 1e-4); q = np.clip(wrap(np.repeat(cv2.dilate(m, np.ones((1, 61), "u1")).astype("f4")[..., None], 3, 2), 20) * 1.25, 0, 1); L = L * (1 - q) + g * q
enc = lambda z: (np.clip((z + 8) / 16, 0, 1) * 255 + .5).astype("u1")
k = np.median(L[:h//2]); L = L - k  # middle of the sky sits at 1
i, j = np.unravel_index(np.argmax(cv2.GaussianBlur(a.mean(-1), (0, 0), 3)), (h, w)); print("sun row, col", i, j, "of", h, w, "peak", a.max())
top = cv2.GaussianBlur(L[:int(h * .53)], (0, 0), .8); z = (np.clip((top + 4) / 10, 0, 1) * 255 + .5).astype("u1"); Image.fromarray(z).save(OUT / "sky.webp", lossless=True, quality=100, method=6)  # lossless: a soft sky shows every block
print("sky", (OUT / "sky.webp").stat().st_size // 1000, "kB")
