"""Generate the original digital artworks of ARTVERSE hall No. 2.

Usage: python3 tools/generate-digital-art.py assets/digital
Everything is procedural (NumPy + Cairo + OpenCV); fixed seeds make the output reproducible.
"""
import math, random, sys, os
import numpy as np
import cairocffi as cairo
import cv2

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
W, H = 1600, 1200


def save_surface(surf, name, blur_glow=False):
    buf = surf.get_data()
    arr = np.ndarray(shape=(surf.get_height(), surf.get_width(), 4), dtype=np.uint8, buffer=buf)
    bgr = arr[:, :, :3].copy()
    if blur_glow:
        small = cv2.resize(bgr, (bgr.shape[1] // 4, bgr.shape[0] // 4))
        small = cv2.GaussianBlur(small, (0, 0), 6)
        glow = cv2.resize(small, (bgr.shape[1], bgr.shape[0]))
        bgr = cv2.addWeighted(bgr, 1.0, glow, 0.7, 0)
    save_bgr(bgr, name)


def save_bgr(bgr, name):
    cv2.imwrite(os.path.join(OUT, name), bgr, [cv2.IMWRITE_JPEG_QUALITY, 86, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
    print('wrote', name)


def surface(w=W, h=H):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, w, h)
    return s, cairo.Context(s)


def hexc(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


# 1. Digital Art — neon tide
def neon_tide():
    rnd = random.Random(1)
    s, c = surface()
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hexc('05010f'))
    g.add_color_stop_rgb(1, *hexc('1a0533'))
    c.set_source(g); c.paint()
    # sun
    rg = cairo.RadialGradient(W / 2, H * 0.42, 10, W / 2, H * 0.42, 260)
    rg.add_color_stop_rgba(0, 1, 0.55, 0.3, 1)
    rg.add_color_stop_rgba(0.55, 1, 0.2, 0.55, 0.9)
    rg.add_color_stop_rgba(1, 0.4, 0, 0.6, 0)
    c.set_source(rg); c.arc(W / 2, H * 0.42, 260, 0, 2 * math.pi); c.fill()
    for i in range(46):
        t = i / 45
        y0 = H * 0.5 + t * H * 0.55
        hue = (0.85 - 0.45 * t)
        r, gg, b = [abs(math.sin(math.pi * (hue + k / 3))) for k in range(3)]
        c.set_source_rgba(r, gg * 0.6, b, 0.85 - 0.5 * t)
        c.set_line_width(1.2 + 3 * t)
        amp = 12 + 60 * t
        ph = rnd.random() * 6
        c.move_to(-20, y0)
        for x in range(-20, W + 40, 16):
            c.line_to(x, y0 + amp * math.sin(x / (90 + 140 * t) + ph) + 0.4 * amp * math.sin(x / 37 + ph * 2))
        c.stroke()
    for _ in range(220):
        c.set_source_rgba(1, 1, 1, rnd.random() * 0.8)
        c.arc(rnd.random() * W, rnd.random() * H * 0.45, rnd.random() * 1.6, 0, 7); c.fill()
    save_surface(s, 'neon-tide.jpg', blur_glow=True)


# 2. Digital Art — pixel dawn (isometric city in pixels)
def pixel_dawn():
    rnd = np.random.default_rng(7)
    w, h = 200, 150
    img = np.zeros((h, w, 3), np.float32)
    for y in range(h):
        t = y / h
        img[y, :] = (np.array([60, 40, 120]) * (1 - t) + np.array([250, 150, 110]) * t)
    # sun
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.hypot(xx - 140, yy - 80)
    img[d < 16] = [255, 225, 150]
    # dither bands
    img += (rnd.random((h, w, 1)) - 0.5) * 18
    # skyline layers
    for layer, (col, base, hmax) in enumerate([((90, 70, 140), 110, 45), ((55, 40, 95), 122, 40), ((25, 18, 50), 135, 30)]):
        x = 0
        while x < w:
            bw = int(rnd.integers(6, 16)); bh = int(rnd.integers(10, hmax))
            img[base - bh:h, x:x + bw] = col
            for wy in range(base - bh + 3, h - 2, 4):
                for wx in range(x + 2, min(x + bw - 2, w - 1), 3):
                    if rnd.random() < 0.3:
                        img[wy:wy + 2, wx] = (255, 210, 120) if layer == 2 else (200, 170, 220)
            x += bw + int(rnd.integers(0, 3))
    img = np.clip(img, 0, 255).astype(np.uint8)
    big = cv2.resize(img, (W, H), interpolation=cv2.INTER_NEAREST)
    save_bgr(cv2.cvtColor(big, cv2.COLOR_RGB2BGR), 'pixel-dawn.jpg')


# 3/4. 3D Art — raymarched crystal spheres (numpy, modest resolution then upscale)
def spheres():
    w, h = 800, 600
    xs = (np.arange(w) - w / 2) / h
    ys = -(np.arange(h) - h / 2) / h
    X, Y = np.meshgrid(xs, ys)
    ro = np.array([0, 0.6, -4.0])
    rd = np.stack([X, Y - 0.08, np.full_like(X, 1.5)], -1)
    rd /= np.linalg.norm(rd, axis=-1, keepdims=True)
    spheres = [((-1.1, 0.55, 0.6), 0.55, (0.95, 0.7, 0.3)), ((0.25, 0.75, 1.1), 0.75, (0.35, 0.6, 1.0)),
               ((1.35, 0.4, 0.2), 0.4, (1.0, 0.35, 0.55)), ((-0.2, 0.25, -0.6), 0.25, (0.9, 0.9, 0.95))]
    tmin = np.full((h, w), np.inf); col = np.zeros((h, w, 3)); nrm = np.zeros((h, w, 3)); hitp = np.zeros((h, w, 3))
    for c0, r, cc in spheres:
        oc = ro - np.array(c0)
        b = (rd * oc).sum(-1); cterm = (oc * oc).sum() - r * r
        disc = b * b - cterm
        t = -b - np.sqrt(np.maximum(disc, 0))
        m = (disc > 0) & (t > 0) & (t < tmin)
        tmin[m] = t[m]
        p = ro + rd * t[..., None]
        n = (p - np.array(c0)) / r
        col[m] = cc; nrm[m] = n[m]; hitp[m] = p[m]
    # floor plane y=0
    tf = -ro[1] / rd[..., 1]
    mf = (rd[..., 1] < 0) & (tf < tmin)
    pf = ro + rd * tf[..., None]
    checker = ((np.floor(pf[..., 0] * 1.2) + np.floor(pf[..., 2] * 1.2)) % 2)
    floor = np.where(checker[..., None] > 0, [0.16, 0.14, 0.13], [0.08, 0.07, 0.07])
    L = np.array([-0.5, 0.8, -0.4]); L /= np.linalg.norm(L)
    img = np.zeros((h, w, 3))
    sky = (0.5 + 0.5 * Y[..., None]) * np.array([0.12, 0.1, 0.18]) + np.array([0.02, 0.02, 0.04])
    img[:] = sky
    fade = np.exp(-0.05 * np.maximum(tf, 0))[..., None]
    img[mf] = (floor * fade + sky * (1 - fade))[mf]
    # soft shadows on floor
    sh = np.ones((h, w))
    for c0, r, _ in spheres:
        d = np.hypot(pf[..., 0] - c0[0] + 0.35 * c0[1], pf[..., 2] - c0[2] - 0.2 * c0[1])
        sh *= np.clip(0.35 + 0.65 * (d / (r * 1.2)) ** 2, 0.35, 1)
    img[mf] *= sh[mf][..., None]
    ms = np.isfinite(tmin) & ~mf
    diff = np.clip((nrm * L).sum(-1), 0, 1)
    refl = rd - 2 * (rd * nrm).sum(-1, keepdims=True) * nrm
    spec = np.clip((refl * L).sum(-1), 0, 1) ** 60
    fres = (1 - np.clip(-(rd * nrm).sum(-1), 0, 1)) ** 3
    shade = col * (0.15 + 0.85 * diff[..., None]) + spec[..., None] * 1.2 + fres[..., None] * np.array([0.6, 0.5, 0.9]) * 0.8
    img[ms] = shade[ms]
    img = np.clip(img ** (1 / 2.2), 0, 1)
    out = (img * 255).astype(np.uint8)
    out = cv2.resize(out, (W, H), interpolation=cv2.INTER_CUBIC)
    save_bgr(cv2.cvtColor(out, cv2.COLOR_RGB2BGR), 'crystal-spheres.jpg')


def lowpoly():
    rnd = random.Random(11)
    s, c = surface()
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hexc('0b1d3a')); g.add_color_stop_rgb(0.6, *hexc('e98d5f')); g.add_color_stop_rgb(1, *hexc('f6c38b'))
    c.set_source(g); c.paint()
    c.set_source_rgba(1, 0.95, 0.85, 0.95); c.arc(W * 0.7, H * 0.38, 70, 0, 7); c.fill()
    layers = [(H * 0.55, '#3b2b5a', 260), (H * 0.68, '#2a1f45', 220), (H * 0.82, '#171230', 170)]
    for base, colr, amp in layers:
        pts = []
        x = -50
        while x < W + 100:
            pts.append((x, base - rnd.random() * amp)); x += rnd.randint(60, 140)
        r0, g0, b0 = hexc(colr)
        for i in range(len(pts) - 1):
            (x1, y1), (x2, y2) = pts[i], pts[i + 1]
            mx = (x1 + x2) / 2
            for tri, k in [(((x1, y1), (x2, y2), (mx, H)), 1.0), (((x1, y1), (x1, H), (mx, H)), 0.8), (((x2, y2), (x2, H), (mx, H)), 1.15)]:
                kk = k * (0.9 + 0.2 * rnd.random())
                c.set_source_rgb(min(r0 * kk, 1), min(g0 * kk, 1), min(b0 * kk, 1))
                c.move_to(*tri[0]); c.line_to(*tri[1]); c.line_to(*tri[2]); c.close_path(); c.fill()
    save_surface(s, 'lowpoly-ridge.jpg')


# 5/6. Abstract
def color_field():
    rnd = np.random.default_rng(3)
    img = np.zeros((H, W, 3), np.float32)
    img[:] = (40, 30, 120)  # BGR deep red-ish background in BGR -> (B,G,R)
    blocks = [((0.08, 0.06, 0.92, 0.42), (40, 80, 210)), ((0.12, 0.48, 0.88, 0.7), (30, 140, 235)), ((0.1, 0.76, 0.9, 0.94), (60, 30, 90))]
    for (x0, y0, x1, y1), colr in blocks:
        mask = np.zeros((H, W), np.float32)
        cv2.rectangle(mask, (int(x0 * W), int(y0 * H)), (int(x1 * W), int(y1 * H)), 1.0, -1)
        mask = cv2.GaussianBlur(mask, (0, 0), 18)
        img = img * (1 - mask[..., None]) + np.array(colr, np.float32) * mask[..., None]
    noise = rnd.normal(0, 9, (H // 2, W // 2, 1)).astype(np.float32)
    noise = cv2.resize(noise, (W, H))[..., None]
    img += noise
    img = np.clip(img, 0, 255).astype(np.uint8)
    save_bgr(img, 'color-field.jpg')


def fragments():
    rnd = random.Random(21)
    s, c = surface()
    c.set_source_rgb(*hexc('efe7da')); c.paint()
    pal = ['#1d1d1f', '#c9a227', '#b23a48', '#2f5d8a', '#e8d5b7', '#6b8f71']
    for _ in range(26):
        c.save()
        c.translate(rnd.random() * W, rnd.random() * H); c.rotate(rnd.random() * math.pi)
        c.set_source_rgba(*hexc(rnd.choice(pal)), 0.85)
        kind = rnd.random()
        if kind < 0.4:
            c.rectangle(-rnd.randint(40, 260), -rnd.randint(10, 60), rnd.randint(80, 520), rnd.randint(14, 90)); c.fill()
        elif kind < 0.75:
            c.arc(0, 0, rnd.randint(20, 160), 0, math.pi * rnd.choice([1, 2])); c.fill()
        else:
            c.set_line_width(rnd.randint(3, 14)); c.move_to(-300, 0); c.line_to(300, 0); c.stroke()
        c.restore()
    save_surface(s, 'fragments.jpg')


# 7/8. Generative
def flow_field():
    rnd = random.Random(5)
    s, c = surface()
    c.set_source_rgb(*hexc('0c0c10')); c.paint()
    def ang(x, y):
        return math.sin(x * 0.0032) * 2.2 + math.cos(y * 0.0041) * 2.0 + math.sin((x + y) * 0.0017) * 1.4
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(2600):
        x, y = rnd.random() * W, rnd.random() * H
        t = y / H
        c.set_source_rgba(0.85 + 0.15 * t, 0.62 + 0.25 * (1 - t), 0.25 + 0.6 * t * t, 0.35)
        c.set_line_width(0.6 + rnd.random() * 1.6)
        c.move_to(x, y)
        for _ in range(60):
            a = ang(x, y); x += math.cos(a) * 4; y += math.sin(a) * 4
            if not (0 <= x <= W and 0 <= y <= H): break
            c.line_to(x, y)
        c.stroke()
    save_surface(s, 'flow-field.jpg', blur_glow=True)


def recursion_garden():
    rnd = random.Random(9)
    s, c = surface()
    g = cairo.RadialGradient(W / 2, H, 50, W / 2, H, 1300)
    g.add_color_stop_rgb(0, *hexc('1f3b2c')); g.add_color_stop_rgb(1, *hexc('070d0a'))
    c.set_source(g); c.paint()
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    def branch(x, y, a, ln, depth):
        if depth == 0 or ln < 4:
            c.set_source_rgba(1, 0.75 + rnd.random() * 0.2, 0.4, 0.8)
            c.arc(x, y, 2 + rnd.random() * 3, 0, 7); c.fill(); return
        x2, y2 = x + math.cos(a) * ln, y + math.sin(a) * ln
        c.set_source_rgba(0.75, 0.9, 0.78, 0.25 + depth * 0.06)
        c.set_line_width(depth * 1.1); c.move_to(x, y); c.line_to(x2, y2); c.stroke()
        for k in (-1, 1):
            branch(x2, y2, a + k * (0.32 + rnd.random() * 0.25), ln * (0.68 + rnd.random() * 0.1), depth - 1)
    for bx in (W * 0.3, W * 0.55, W * 0.78):
        branch(bx, H, -math.pi / 2 + (rnd.random() - 0.5) * 0.2, 170 + rnd.random() * 60, 11)
    save_surface(s, 'recursion-garden.jpg', blur_glow=True)


# 9/10. Surrealism
def stairs_to_clouds():
    rnd = random.Random(4)
    s, c = surface()
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hexc('7fa8d6')); g.add_color_stop_rgb(0.65, *hexc('f3d6b4')); g.add_color_stop_rgb(1, *hexc('d9a26f'))
    c.set_source(g); c.paint()
    # desert dunes
    c.set_source_rgb(*hexc('c98b55')); c.move_to(0, H * 0.78)
    c.curve_to(W * 0.3, H * 0.7, W * 0.6, H * 0.86, W, H * 0.75); c.line_to(W, H); c.line_to(0, H); c.fill()
    # clouds
    for _ in range(14):
        cx, cy = rnd.random() * W, rnd.random() * H * 0.35
        for k in range(6):
            c.set_source_rgba(1, 1, 1, 0.7)
            c.arc(cx + k * 34 - 90, cy + math.sin(k) * 12, 38 + rnd.random() * 22, 0, 7); c.fill()
    # floating staircase spiral up
    x, y = W * 0.38, H * 0.84
    for i in range(26):
        sw = 150 - i * 3.5
        c.set_source_rgb(*hexc('f4efe6')); c.rectangle(x, y, sw, 14); c.fill()
        c.set_source_rgb(*hexc('b8a995')); c.rectangle(x, y + 14, sw, 30); c.fill()
        c.set_source_rgba(0, 0, 0, 0.08); c.rectangle(x + 8, H * 0.86 + i * 0.5, sw * 0.6, 4); c.fill()
        x += 22 * math.sin(i / 4); y -= 26
    # door at the top
    c.set_source_rgb(*hexc('2b2f4a')); c.rectangle(x + 30, y - 110, 70, 110); c.fill()
    c.set_source_rgb(*hexc('ffe6a0')); c.rectangle(x + 38, y - 102, 54, 96); c.fill()
    # moon at day
    c.set_source_rgba(1, 1, 1, 0.9); c.arc(W * 0.82, H * 0.2, 54, 0, 7); c.fill()
    save_surface(s, 'stairs-to-clouds.jpg')


def ocean_window():
    rnd = random.Random(8)
    s, c = surface()
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hexc('2d1b3d')); g.add_color_stop_rgb(0.55, *hexc('c0566b')); g.add_color_stop_rgb(0.56, *hexc('d4a373')); g.add_color_stop_rgb(1, *hexc('8c5a3c'))
    c.set_source(g); c.paint()
    # stars
    for _ in range(160):
        c.set_source_rgba(1, 1, 1, rnd.random()); c.arc(rnd.random() * W, rnd.random() * H * 0.5, rnd.random() * 1.5, 0, 7); c.fill()
    # standing frame with ocean inside
    fx, fy, fw, fh = W * 0.36, H * 0.22, W * 0.28, H * 0.6
    c.set_source_rgba(0, 0, 0, 0.3); c.move_to(fx + fw, fy + fh); c.line_to(fx + fw + 380, fy + fh + 40); c.line_to(fx + fw + 300, fy + fh + 60); c.line_to(fx, fy + fh); c.fill()
    og = cairo.LinearGradient(0, fy, 0, fy + fh)
    og.add_color_stop_rgb(0, *hexc('9fd3e6')); og.add_color_stop_rgb(0.45, *hexc('dff3f7')); og.add_color_stop_rgb(0.46, *hexc('1f6f8b')); og.add_color_stop_rgb(1, *hexc('0b3954'))
    c.set_source(og); c.rectangle(fx, fy, fw, fh); c.fill()
    for i in range(30):
        yy = fy + fh * 0.48 + i * fh * 0.018
        c.set_source_rgba(1, 1, 1, 0.25); c.set_line_width(1.5)
        c.move_to(fx, yy)
        for xx in range(int(fx), int(fx + fw), 12):
            c.line_to(xx, yy + 3 * math.sin(xx / 20 + i))
        c.stroke()
    c.set_source_rgb(*hexc('f1e3c8')); c.set_line_width(18); c.rectangle(fx, fy, fw, fh); c.stroke()
    # tiny figure
    c.set_source_rgb(*hexc('1b1b1b')); c.arc(fx - 140, fy + fh - 70, 9, 0, 7); c.fill(); c.rectangle(fx - 147, fy + fh - 62, 14, 50); c.fill()
    save_surface(s, 'ocean-window.jpg')


for fn in [neon_tide, pixel_dawn, spheres, lowpoly, color_field, fragments, flow_field, recursion_garden, stairs_to_clouds, ocean_window]:
    fn()
