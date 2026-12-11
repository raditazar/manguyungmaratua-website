"""Penyesuaian warna lapisan, alpha tidak diubah.
pakai: python grade.py in.png out.png R,G,B mult fog sat [bright]
- sat: kejenuhan (1 = tetap)
- mult: kekuatan filter warna (seperti Photo Filter, terang dijaga)
- fog: campuran ke warna air/udara (kabut kedalaman)
- bright: pengali terang akhir (1 = tetap)
"""
import sys
import numpy as np
from PIL import Image


def lum(c):
    return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722


def grade(img, tint, mult, fog, sat, bright=1.0):
    a = np.array(img.convert("RGBA")).astype(np.float32)
    c = a[..., :3]
    L = lum(c)[..., None]
    c = L + (c - L) * sat
    t = np.array(tint, np.float32)
    tn = t / max(lum(t), 1)
    c = c * (1 - mult) + np.clip(c * tn, 0, 255) * mult
    c = c * (1 - fog) + t * fog
    c = c * bright
    a[..., :3] = np.clip(c, 0, 255)
    return Image.fromarray(a.round().astype(np.uint8), "RGBA")


if __name__ == "__main__":
    src, dst, tint = sys.argv[1], sys.argv[2], [float(v) for v in sys.argv[3].split(",")]
    mult, fog, sat = float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
    bright = float(sys.argv[7]) if len(sys.argv) > 7 else 1.0
    im = Image.open(src)
    out = grade(im, tint, mult, fog, sat, bright)
    if im.mode == "RGB":
        out = out.convert("RGB")
    out.save(dst, optimize=True)
