"""Bake the light. Needs Blender as a Python module (pip install bpy) and Playwright.
   SITE=no-alibis python3 bake.py ... does the same for another model built on this kit.
   python3 bake.py dump            - read the geometry and lamps out of the page
   python3 bake.py light dinner 64 [plain] - trace it, write ../../../walled-city-brewery/light-dinner.webp"""
import sys, json, math, os
from pathlib import Path
H = Path(__file__).parent; PLAIN = "plain" in sys.argv; SITE = os.environ.get("SITE", "walled-city-brewery"); OUT = H.parents[2] / SITE / ("plain" if PLAIN else ""); TMP = Path(os.environ.get("BAKE_TMP", "/tmp/wcb")) / (SITE + ("-plain" if PLAIN else "")); TMP.mkdir(exist_ok=True, parents=True)
def dump():
    import http.server, threading, functools
    from playwright.sync_api import sync_playwright
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(s, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8131), functools.partial(Q, directory=str(H.parents[2]))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); g = b.new_page(); g.on("pageerror", lambda e: print("PAGE ERROR", e)); g.on("console", lambda m: m.type == "error" and print("console", m.text[:400]))
        g.add_init_script("window.NOBAKE=1"); g.goto(f"http://127.0.0.1:8131/{SITE}/" + ("plain/" if PLAIN else "")); g.wait_for_function("window.bakeData", timeout=60000); d = g.evaluate("bakeData()"); print(g.evaluate("({charts:charts.length,scale:SCALE,used:pack.used,copies:COPIES.length,probes:PROBES.size,lights:LIGHTS.length,verts:[...buf.values()].reduce((s,b)=>s+b.c.length,0)})")); b.close()
    (TMP / "scene.json").write_text(json.dumps(d))
def light(mom, spp):
    import bpy, numpy as np
    d = json.loads((TMP / "scene.json").read_text()); N = d["atlas"]; other = {"dinner": "cere", "cere": "dinner"}[mom]
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.samples = spp; cy.use_denoising = False; cy.max_bounces = 5; cy.diffuse_bounces = 5; cy.sample_clamp_indirect = 4; cy.sample_clamp_direct = 0; cy.use_light_tree = True; cy.use_adaptive_sampling = False; cy.caustics_reflective = cy.caustics_refractive = False
    img = bpy.data.images.new("lm", N, N, alpha=True, float_buffer=True); img.generated_color = (0, 0, 0, 0)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.86, .93, 1, 1) if mom == "cere" else (.45, .55, 1, 1); bg.inputs[1].default_value = 1 if mom == "cere" else .012
    def material(n, k):
        m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new("ShaderNodeOutputMaterial"); b = t.nodes.new("ShaderNodeBsdfDiffuse"); b.inputs[0].default_value = (*k["alb"], 1); s = b
        if k.get("emit") and n != "exit" and not (d.get("sun") and mom == "cere"): e = t.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*k["emit"][0], 1); e.inputs[1].default_value = k["emit"][1]; a = t.nodes.new("ShaderNodeAddShader"); t.links.new(b.outputs[0], a.inputs[0]); t.links.new(e.outputs[0], a.inputs[1]); s = a
        if n in ("weave", "signsteel"): tr = t.nodes.new("ShaderNodeBsdfTransparent"); x = t.nodes.new("ShaderNodeMixShader"); x.inputs[0].default_value = .42; t.links.new(tr.outputs[0], x.inputs[1]); t.links.new(s.outputs[0], x.inputs[2]); x.inputs[0].default_value = .62; s = x
        t.links.new(s.outputs[0], o.inputs[0]); i = t.nodes.new("ShaderNodeTexImage"); i.image = img; t.nodes.active = i; return m
    objs = []
    def add(name, parts, ghost=False):
        """One object for everything: Blender restarts the bake for each object, so many would be slow."""
        P = np.concatenate([np.asarray(q[0], "f4") for q in parts]); U = np.concatenate([np.asarray(q[1], "f4") for q in parts]); M = np.concatenate([np.full(len(q[0]) // 9, i, "i4") for i, q in enumerate(parts)]); n = len(P) // 9
        me = bpy.data.meshes.new(name); me.vertices.add(n * 3); me.vertices.foreach_set("co", P); me.loops.add(n * 3); me.loops.foreach_set("vertex_index", np.arange(n * 3, dtype="i4")); me.polygons.add(n); me.polygons.foreach_set("loop_start", np.arange(0, n * 3, 3, dtype="i4"))
        for q in parts: me.materials.append(q[2])
        me.polygons.foreach_set("material_index", M); me.update(calc_edges=True); uv = me.uv_layers.new(name="u"); uv.data.foreach_set("uv", U); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); objs.append(o)
        if ghost: o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False
    mats = {n: material(n, k) for n, k in d["mats"].items()}; G = ("sign", "signlit", "exit"); use = [m for m in d["meshes"] if m["l"] != other]
    add("solid", [(m["p"], m["u"], mats[m["m"]]) for m in use if m["m"] not in G])
    P, U = [], []; r = .02; F = [((1,-1,-1),(1,1,-1),(1,1,1),(1,-1,1)), ((-1,1,-1),(-1,-1,-1),(-1,-1,1),(-1,1,1)), ((1,1,-1),(-1,1,-1),(-1,1,1),(1,1,1)), ((-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)), ((-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)), ((-1,1,-1),(1,1,-1),(1,-1,-1),(-1,-1,-1))]
    for q in d["probes"]:
        for f, u in zip(F, q["u"]):
            for k in (0, 1, 2, 0, 2, 3): P += [q["p"][i] + f[k][i] * r for i in range(3)]; U += u[k]
    add("ghost", [(m["p"], m["u"], mats[m["m"]]) for m in use if m["m"] in G] + [(P, U, material("probe", {"alb": [.5, .5, .5]}))], True)
    from mathutils import Vector
    if d.get("sun") and mom == "cere":  # a low sun through the leaves; leaves and cars only cast shadows
        s = d["sun"]; L = bpy.data.lights.new("sun", "SUN"); L.energy = s["e"]; L.color = s["c"]; L.angle = math.radians(1.2); o = bpy.data.objects.new("sun", L); o.rotation_euler = Vector(s["dir"]).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(o); bg.inputs[0].default_value = (*s["sky"], 1); bg.inputs[1].default_value = s["skye"]
    if d.get("cast"):
        rg = np.random.default_rng(3); K = np.asarray(d["leaf"], "f4").reshape(-1, 4); n = 46; c = np.repeat(K, n, 0); q = rg.normal(size=(len(c), 3)); q /= np.linalg.norm(q, axis=1, keepdims=True); c0 = c[:, :3] + q * (rg.uniform(.15, .68, (len(c), 1)) * c[:, 3:]); a = rg.normal(size=(len(c), 3)); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(a, rg.normal(size=(len(c), 3))); b /= np.linalg.norm(b, axis=1, keepdims=True); a *= .085 * c[:, 3:]; b *= .06 * c[:, 3:]
        T = np.concatenate([np.stack([c0 - a, c0 - b, c0 + a], 1), np.stack([c0 - a, c0 + a, c0 + b], 1)]).reshape(-1, 3); T = np.concatenate([T, np.asarray(d["cast"]["both"] + d["cast"][mom], "f4").reshape(-1, 3)]).astype("f4"); n = len(T) // 3; me = bpy.data.meshes.new("cast"); me.vertices.add(n * 3); me.vertices.foreach_set("co", T.ravel()); me.loops.add(n * 3); me.loops.foreach_set("vertex_index", np.arange(n * 3, dtype="i4")); me.polygons.add(n); me.polygons.foreach_set("loop_start", np.arange(0, n * 3, 3, dtype="i4")); me.update(calc_edges=True); m = bpy.data.materials.new("cast"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new("ShaderNodeOutputMaterial"); f = t.nodes.new("ShaderNodeBsdfDiffuse"); f.inputs[0].default_value = (.07, .1, .04, 1); t.links.new(f.outputs[0], e.inputs[0]); me.materials.append(m); o = bpy.data.objects.new("cast", me); sc.collection.objects.link(o)
        if d.get("books"):  # one plain box per book, so shelves and tables get their shadows
            K = np.asarray(d["books"], "f4").reshape(-1, 8, 3); Q = np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]]); T = K[:, Q].reshape(-1, 3); n = len(T) // 3; me = bpy.data.meshes.new("books"); me.vertices.add(n * 3); me.vertices.foreach_set("co", T.ravel()); me.loops.add(n * 3); me.loops.foreach_set("vertex_index", np.arange(n * 3, dtype="i4")); me.polygons.add(n); me.polygons.foreach_set("loop_start", np.arange(0, n * 3, 3, dtype="i4")); me.update(calc_edges=True); m = bpy.data.materials.new("books"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new("ShaderNodeOutputMaterial"); f = t.nodes.new("ShaderNodeBsdfDiffuse"); f.inputs[0].default_value = (.24, .19, .15, 1); t.links.new(f.outputs[0], e.inputs[0]); me.materials.append(m); o = bpy.data.objects.new("books", me); sc.collection.objects.link(o)
    for i, l in enumerate(d["lights"]):
        if l["mom"] == other or (d.get("sun") and mom == "cere"): continue  # with a sun, the day is traced without lamps and the evening's lamps are added afterwards, which keeps rooms clean
        L = bpy.data.lights.new(f"l{i}", {"spot": "SPOT", "point": "POINT", "area": "AREA"}[l["t"]]); L.energy = l["e"]; L.color = l["c"]; o = bpy.data.objects.new(f"l{i}", L); o.location = (l["x"], l["y"], l["z"]); sc.collection.objects.link(o)
        if l["t"] == "area": L.shape = "RECTANGLE"; L.size = l["sx"]; L.size_y = l["sy"]; o.rotation_euler = Vector(l["dir"]).to_track_quat("-Z", "Y").to_euler()
        else: L.shadow_soft_size = l.get("r", .05)
        if l["t"] == "spot": L.spot_size = math.radians(l["ang"]); L.spot_blend = l["blend"]; o.rotation_euler = Vector(l.get("dir", (0, 0, -1))).to_track_quat("-Z", "Y").to_euler()
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 2; b.margin_type = "EXTEND"; b.use_clear = True
    def run(f, n): bpy.ops.object.bake(type="DIFFUSE", pass_filter=f, margin=2, use_clear=True); a = np.empty(N * N * 4, "f4"); img.pixels.foreach_get(a); np.save(TMP / n, a.reshape(N, N, 4)[:, :, :3])
    (TMP / f"{mom}-bounce.npy").unlink(missing_ok=True)
    if d.get("cast"): run({"DIRECT"}, f"{mom}.npy"); run({"INDIRECT"}, f"{mom}-bounce.npy")  # bounced light is soft, so it can be smoothed far harder than the spots
    else: run({"DIRECT", "INDIRECT"}, f"{mom}.npy")
    finish(mom)
def finish(mom):
    """Smooth the grain inside each patch (never across two), then store log2 light in 8 bits."""
    import numpy as np; from scipy.ndimage import gaussian_filter; from PIL import Image
    d = json.loads((TMP / "scene.json").read_text()); a = np.load(TMP / f"{mom}.npy"); a = np.nan_to_num(np.clip(a, 0, 60)); B = TMP / f"{mom}-bounce.npy"; B = np.nan_to_num(np.clip(np.load(B), 0, 60)) if B.exists() else None; out = a.copy() if B is None else a + B; pr = len(d["charts"]) - 6 * len(d["probes"])
    for i, (x, y, W, H) in enumerate(d["charts"]):
        if W < 4 or i >= pr: continue
        c = a[y:y+H, x:x+W]; f = lambda z, q: gaussian_filter(z, (q, q, 0), mode="nearest"); med = np.median(c.reshape(-1, 3), 0); c = np.minimum(c, f(c, 2.5) * 6 + .002)
        s = np.log2(f(c, 1.15) + .0015)  # calm the grain first, then smooth along surfaces but not across shadow edges
        for st in (1, 2, 4):
            if st * 2 >= min(W, H) * 1.5: break
            p = np.pad(s, ((2*st, 2*st), (2*st, 2*st), (0, 0)), "edge"); g = s.mean(-1, keepdims=True); n = np.zeros_like(g); t = np.zeros_like(s)
            for dy in (-2, -1, 0, 1, 2):
                for dx in (-2, -1, 0, 1, 2):
                    q = p[2*st+dy*st:2*st+dy*st+H, 2*st+dx*st:2*st+dx*st+W]; w = np.exp(-((q.mean(-1, keepdims=True) - g) / (.34 if st < 4 else .2)) ** 2 - (dx*dx + dy*dy) / 3.2); t += q * w; n += w
            s = t / n
        o = np.clip(2 ** s - .0015, 0, None)
        if B is not None:
            c = B[y:y+H, x:x+W]; c = np.minimum(c, f(c, 4) * 3 + .001); q = min(14, max(1, min(W, H) / 5)); s = np.log2(f(c, min(3.5, max(1.5, q / 2))) + .002)
            for st in (1, 3): 
                g = s.mean(-1, keepdims=True); m0 = f(g, q); w = np.exp(-((g - m0) / 1.6) ** 2); s = f(s * w, q) / np.maximum(f(w, q), 1e-4)
            o = o + np.clip(2 ** s - .002, 0, None)
        out[y:y+H, x:x+W] = o
        for m in (1, 2):
            if y - m >= 0: out[y-m, x:x+W] = o[0]
            if y + H - 1 + m < out.shape[0]: out[y+H-1+m, x:x+W] = o[-1]
        if x - 1 >= 0: out[y:y+H, x-1] = o[:, 0]
        if x + W < out.shape[1]: out[y:y+H, x+W] = o[:, -1]
    if d.get("sun"):
        if mom == "dinner": np.save(TMP / "lamps.npy", out)
        else: out = out + np.load(TMP / "lamps.npy")
    e = 1 + np.log2(np.clip(out, 0, 8) / 8 + 2 ** -10) / 10; im = Image.fromarray((np.clip(e, 0, 1) * 255 + .5).astype("u1")[::-1]); f = OUT / f"light-{mom}.webp"; im.save(f, quality=88, method=6); print(mom, f.stat().st_size // 1000, "kB", "median", float(np.median(a[a > 0])))
if __name__ == "__main__":
    if sys.argv[1] == "dump": dump()
    elif sys.argv[1] == "finish": finish(sys.argv[2])
    else: light(sys.argv[2], int(sys.argv[3]))
