"""Ekspor lapisan ke WebP untuk web.

pakai: python ekspor_web.py <folder lapisan> <folder keluaran> [lebar ...]

- Objek transparan dipotong ke kotak isinya (area yang berisi gambar).
- Tiap lebar (bawaan 1920 dan 960) adalah lebar adegan penuh; potongan diperkecil
  dengan perbandingan yang sama, jadi posisinya tetap cocok.
- Menulis manifest.json: ukuran asli adegan dan kotak isi tiap lapisan (px asli).
- Gambar transisi (folder transisi/) ukurannya berbeda-beda: masing-masing diskalakan
  terhadap lebarnya sendiri, tidak pernah diperbesar, dan ukurannya dicatat di "size".
- File keluaran yang lebih baru dari sumbernya dilewati, jadi ekspor ulang cepat.
"""
import json
import sys
from pathlib import Path

from PIL import Image

src = Path(sys.argv[1])
dst = Path(sys.argv[2])
widths = [int(w) for w in sys.argv[3:]] or [1920, 960]

manifest = {"layers": {}}
total = {w: 0 for w in widths}
for f in sorted(src.glob("bab*/*.png")) + sorted(src.glob("transisi/*.png")):
    im = Image.open(f)
    W, H = im.size
    transisi = f.parent.name == "transisi"
    if not transisi:
        manifest["scene"] = [W, H]
    box = (0, 0, W, H)
    if im.mode == "RGBA" and im.getchannel("A").getextrema()[0] < 255:
        box = im.getbbox()
    crop = im.crop(box)
    name = f.stem
    manifest["layers"][name] = {"box": [box[0], box[1], box[2] - box[0], box[3] - box[1]],
                                "alpha": im.mode == "RGBA"}
    if transisi:
        manifest["layers"][name]["size"] = [W, H]
    for w in widths:
        s = min(1.0, w / W) if transisi else w / W
        size = (max(1, round(crop.width * s)), max(1, round(crop.height * s)))
        out = dst / str(w) / f"{name}.webp"
        out.parent.mkdir(parents=True, exist_ok=True)
        if out.exists() and out.stat().st_mtime > f.stat().st_mtime:
            total[w] += out.stat().st_size
            continue
        crop.resize(size, Image.LANCZOS).save(out, "WEBP", quality=80, method=6)
        total[w] += out.stat().st_size

(dst / "manifest.json").write_text(json.dumps(manifest, indent=1))
for w in widths:
    print(f"{w}px: {total[w] / 1e6:.2f} MB total")
