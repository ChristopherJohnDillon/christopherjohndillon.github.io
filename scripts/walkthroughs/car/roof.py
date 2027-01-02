"""The downloaded model has the folding fabric roof; ours was solid. This lays one smooth steel panel over the opening, flush with the metal around it.
python3 roof.py <citroen_c1.glb> -> roof.json, which pack.mjs adds to the paint."""
import sys, json, struct, numpy as np
from pathlib import Path
from scipy.interpolate import RBFInterpolator
b = open(sys.argv[1], "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); off = 28 + n
def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; d = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]; c = {"SCALAR": 1, "VEC3": 3}[a["type"]]; w = np.dtype(d).itemsize * c; st = v.get("byteStride", w); r = np.frombuffer(b, "u1", st * (a["count"] - 1) + w, off + v.get("byteOffset", 0) + a.get("byteOffset", 0))
    return np.lib.stride_tricks.as_strided(r, (a["count"], w), (st, 1)).copy().view(d).reshape(-1, c)
def part(i): p = j["meshes"][j["nodes"][i]["mesh"]]["primitives"][0]; v = acc(p["attributes"]["POSITION"]); return (np.stack([-v[:, 0], v[:, 2], v[:, 1]], 1) / 100).astype("f8"), acc(p["attributes"]["NORMAL"])[:, 2]  # model space is z up, nose at -y
S = []
for i, cond, dy in ((29, lambda v: (v[:, 2] < 0) | (v[:, 2] > 1.10) & (v[:, 2] < 1.24) & (abs(v[:, 0]) < .46), 0), (32, lambda v: abs(v[:, 0]) < .47, -.002), (229, lambda v: (abs(v[:, 0]) < .565) & (abs(v[:, 0]) > .535) & (v[:, 2] > -.18) & (v[:, 2] < 1.0) & (v[:, 1] > 1.35), 0)):
    v, up = part(i); k = cond(v) & (up > .8); q = v[k]; q[:, 1] += dy; S.append(q); print(i, len(q))
S = np.concatenate(S); S = np.concatenate([S, S * [-1, 1, 1]]); key = np.round(S[:, [0, 2]] / .02).astype(int); top = {}
for k, p in zip(map(tuple, key), S):
    if k not in top or p[1] > top[k][1]: top[k] = p
P = np.array(list(top.values())); f = RBFInterpolator(P[:, [0, 2]], P[:, 1], smoothing=4e-4, kernel="thin_plate_spline", degree=2); print("fit to the metal: rms %.1f mm, worst %.1f mm" % (1e3 * np.sqrt(np.mean((f(P[:, [0, 2]]) - P[:, 1]) ** 2)), 1e3 * abs(f(P[:, [0, 2]]) - P[:, 1]).max()))
v, _ = part(29); fr = v[v[:, 2] < 0]; X = np.linspace(-.532, .532, 41); edge = np.array([fr[abs(abs(fr[:, 0]) - min(abs(x), .525)) < .03][:, 2].min() for x in X]); c = np.polyfit(X ** 2, edge, 2); front = np.polyval(c, X ** 2); rear = 1.088 - .0 * X ** 2
V, I = [], []; M = 46; t = np.linspace(0, 1, M)
for a in range(M): V += [[x, 0, z] for x, z in zip(X, front + (rear - front) * t[a])]
V = np.array(V); V[:, 1] = f(V[:, [0, 2]]); e = .004; N = np.stack([-(f(V[:, [0, 2]] + [e, 0]) - f(V[:, [0, 2]] - [e, 0])) / (2 * e), np.ones(len(V)), -(f(V[:, [0, 2]] + [0, e]) - f(V[:, [0, 2]] - [0, e])) / (2 * e)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True); W = len(X)
for a in range(M - 1):
    for q in range(W - 1): o = a * W + q; I += [o, o + W, o + 1, o + 1, o + W, o + W + 1]
rim = [q for q in range(W)] + [a * W + W - 1 for a in range(1, M)] + [(M - 1) * W + q for q in range(W - 2, -1, -1)] + [a * W for a in range(M - 2, 0, -1)]; base = len(V); mid = np.array([0, 0, .42]); V2, N2 = [], []
for k in rim:  # the edge turns down into the gutter
    d = V[k] - mid; d[1] = 0; o = np.array([np.sign(d[0]) if abs(d[0]) > .52 else 0, 0, 0]) if abs(V[k][0]) > .525 else np.array([0, 0, np.sign(d[2])]); V2 += [V[k] + o * .003 - [0, .003, 0], V[k] + o * .003 - [0, .016, 0]]; n1 = o * .9 + [0, .44, 0]; N2 += [n1 / np.linalg.norm(n1), o]
L = len(rim)
for q in range(L): a, c2 = rim[q], rim[(q + 1) % L]; p, r = base + q * 2, base + ((q + 1) % L) * 2; I += [a, c2, p, c2, r, p, p, r, p + 1, r, r + 1, p + 1]
V = np.concatenate([V, V2]); N = np.concatenate([N, N2]); Path(__file__).with_name("roof.json").write_text(json.dumps({"v": np.round(np.concatenate([V, N], 1), 4).tolist(), "i": I}, separators=(",", ":"))); print("front edge", front[20].round(3), front[0].round(3), "points", len(V))
