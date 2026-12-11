"""Hapus latar chroma (magenta/hijau) jadi alpha transparan.

Hanya piksel di pita tepi dekat latar yang diubah (alpha + buang warna latar).
Piksel di dalam objek tidak disentuh sama sekali.
Pemakaian: python key.py in.png out.png [band_px]
"""
import sys
import numpy as np
from PIL import Image, ImageFilter


def dominance(a, kind):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if kind == "M":
        return np.minimum(r, b) - g
    return g - np.maximum(r, b)


def main(src, dst, band=8, lo=25.0, useproj=1, choke=0, sb=0):
    im = Image.open(src).convert("RGB")
    a = np.array(im).astype(np.float32)
    h, w, _ = a.shape
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    dm, dg = dominance(border, "M"), dominance(border, "G")
    kind = "M" if np.median(dm) > np.median(dg) else "G"
    d = dominance(a, kind)
    K = np.median(a[d > 150], axis=0)
    dK = dominance(K[None, None], kind)[0, 0]
    sp = min(5.0, lo)
    hi = dK * 0.8
    hard = d >= hi
    alpha = 1 - np.clip((d - lo) / (hi - lo), 0, 1)
    alpha[hard] = 0
    mk = Image.fromarray((hard * 255).astype(np.uint8))
    left = max(band, 0)
    while left > 0:
        k = min(left, 4)
        mk = mk.filter(ImageFilter.MaxFilter(2 * k + 1))
        left -= k
    near = np.array(mk) > 0
    if band <= 0:
        near = np.ones_like(hard)
    alpha[~near] = 1.0
    # perkiraan warna objek di sekitar tepi (dari piksel dalam yang tidak tersentuh)
    inner = (alpha >= 1).astype(np.float32)
    def blur(x, r=10):
        im8 = Image.fromarray(np.clip(x, 0, 255).astype(np.uint8))
        return np.array(im8.filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
    wsum = blur(inner * 255) / 255
    F = np.stack([blur(a[..., c] * inner) for c in range(3)], -1) / np.maximum(wsum, 1e-3)[..., None]
    KF = K - F
    proj = ((a - F) * KF).sum(-1) / np.maximum((KF ** 2).sum(-1), 1.0)
    a2 = np.clip(1 - proj, 0, 1)
    use = (wsum > 0.05) & (alpha < 1) & ~hard & bool(useproj)
    alpha = np.where(use, a2, alpha)
    out = a.copy()
    edge = near & ~hard & (alpha < 1)
    al = np.maximum(alpha[edge], 1e-3)[:, None]
    fg = (a[edge] - (1 - al) * K) / al
    fg = np.clip(fg, 0, 255)
    if kind == "M":
        red = np.maximum(np.minimum(fg[:, 0], fg[:, 2]) - fg[:, 1] - sp, 0)
        fg[:, 0] -= red
        fg[:, 2] -= red
    else:
        fg[:, 1] = np.minimum(fg[:, 1], np.maximum(fg[:, 0], fg[:, 2]) + sp)
        fg[:, 1] = np.maximum(fg[:, 1], np.minimum(fg[:, 0], fg[:, 2]) - sp)
    weak = al[:, 0] < 0.7
    g2 = np.minimum(fg[:, 1], np.maximum(fg[:, 0], fg[:, 2]) + sp)
    fg[:, 1] = np.where(weak, g2, fg[:, 1])
    out[edge] = np.clip(fg, 0, 255)
    if sb > 0:
        mk2 = Image.fromarray((hard * 255).astype(np.uint8))
        left = sb
        while left > 0:
            k = min(left, 4)
            mk2 = mk2.filter(ImageFilter.MaxFilter(2 * k + 1))
            left -= k
        zone = (np.array(mk2) > 0) & (alpha > 0)
        dz = dominance(out, kind)
        fix = zone & (dz > 0)
        if kind == "M":
            out[..., 0] = np.where(fix, out[..., 0] - dz, out[..., 0])
            out[..., 2] = np.where(fix, out[..., 2] - dz, out[..., 2])
        else:
            out[..., 1] = np.where(fix, out[..., 1] - dz, out[..., 1])
    if choke > 0:
        am = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * choke + 1))
        alpha = np.minimum(alpha, np.array(am).astype(np.float32) / 255)
    out[alpha == 0] = 0
    rgba = np.dstack([out, alpha * 255]).round().astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(dst, optimize=True)
    changed = int(near.sum() - hard.sum())
    print(f"{src.split('/')[-1]}: latar {kind} {K.astype(int)}, transparan {hard.mean()*100:.1f}%, piksel tepi diproses {changed}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 8, float(sys.argv[4]) if len(sys.argv) > 4 else 25.0, int(sys.argv[5]) if len(sys.argv) > 5 else 1, int(sys.argv[6]) if len(sys.argv) > 6 else 0, int(sys.argv[7]) if len(sys.argv) > 7 else 0)
