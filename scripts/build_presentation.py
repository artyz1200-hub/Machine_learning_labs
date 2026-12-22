"""Build the data of the presentation and the README pictures from docs/facts.json and saved images.

It runs no model. It only reads pictures that the notebooks already saved.

    python scripts/build_presentation.py      needs: pillow, numpy, segno
"""
import base64
import io
import json
from pathlib import Path

import numpy as np
import segno
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
FACTS = json.loads((DOCS / "facts.json").read_text(encoding="utf-8"))
P = FACTS["projects"]
DARK, WARM = (12, 12, 11), (255, 244, 224)


def notebook_png(path, cell):
    """First picture saved in a notebook cell."""
    outputs = json.loads((ROOT / path).read_text(encoding="utf-8"))["cells"][cell]["outputs"]
    raw = next(o["data"]["image/png"] for o in outputs if "image/png" in o.get("data", {}))
    return Image.open(io.BytesIO(base64.b64decode("".join(raw)))).convert("RGB")


def runs(mask, shortest=100):
    """Start and end of every long run of True."""
    edges = np.flatnonzero(np.diff(np.r_[0, mask.astype(int), 0]))
    return [(a, b) for a, b in zip(edges[::2], edges[1::2]) if b - a >= shortest]


def digits(img):
    """Read every 28 x 28 picture of a matplotlib figure. Returns rows of 784 brightness values, 0 to 255."""
    a = np.asarray(img).astype(int)
    ink = a.min(axis=2) < 250
    rows = []
    for top, bottom in runs(ink.mean(axis=1) > .3):
        band = a[top:bottom]
        row = []
        for left, right in runs((band.min(axis=2) < 250).mean(axis=0) > .3):
            ys = (top + (np.arange(28) + .5) * (bottom - top) / 28).astype(int)
            xs = (left + (np.arange(28) + .5) * (right - left) / 28).astype(int)
            row.append(a[np.ix_(ys, xs)][..., 0].ravel().tolist())
        rows.append(row)
    return rows


def photo_colours():
    """One average colour for each photo of the 5 saved searches. The photos themselves are not copied."""
    a = np.asarray(Image.open(ROOT / P["cbir"]["folder"] / "1.png").convert("RGB")).astype(float)
    return [["#%02x%02x%02x" % tuple(a[y:y + 131, x:x + 131].mean(axis=(0, 1)).round().astype(int)) for x in (11, 226, 441, 656, 871, 1086)]
            for y in (95, 293, 491, 689, 887)]


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def art(data):
    """One 28 x 28 picture for each project: a list of (column, row, brightness 0..1 or None for an outline, width)."""
    seven, noisy, clean = data["seven"], data["denoise"][3]["noisy"], data["denoise"][3]["output"]
    f, grid = P["sentiment"]["facts"], [(i % 28, i // 28) for i in range(784)]
    out = {"mnist": [(x, y, seven[y * 28 + x] / 255, 1) for x, y in grid],
           "denoise": [(x, y, (noisy if x < 14 else clean)[y * 28 + x] / 255, 1) for x, y in grid],
           "fashion": [(x, y, None, 1) for x, y in grid]}
    cells = {(x, y): 0 for x, y in grid}
    for r, s in enumerate(P["cbir"]["facts"]["searches"]["rows"]):
        for y in range(2 + 5 * r, 5 + 5 * r):
            cells.update({(x, y): 1 for x in (0, 1, 2)})
            cells.update({(round(2 + d * 23), y): .7 for d in s["dist"]})
    out["cbir"] = [(x, y, v, 1) for (x, y), v in cells.items()]
    cells = {(x, y): 0 for x, y in grid}
    for x0, n, v in [(1, f["roberta_wrong"]["value"], .5), (16, f["qwen_wrong"]["value"], 1)]:
        side = round(n ** .5)
        for i in range(n):
            cells[x0 + i % side, 20 - i // side] = v
    out["sentiment"] = [(x, y, v, 1) for (x, y), v in cells.items()]
    cells = {(x, y, 1): 0 for x, y in grid}
    for y0, k in [(5, "t5_s"), (12, "qwen_s"), (19, "llama_s")]:
        tenths = P["llm"]["facts"][k]["value"] * 10
        for y in range(y0, y0 + 4):
            for x in range(int(np.ceil(tenths))):
                cells.pop((1 + x, y, 1), None)
                cells[1 + x, y, min(1, round(tenths - x, 2))] = 1
    out["llm"] = [(x, y, v, w) for (x, y, w), v in cells.items()]
    return out


def draw(d, squares, colour, x0, y0, cell):
    gap = max(1, cell // 8)
    for x, y, v, w in squares:
        box = [x0 + x * cell, y0 + y * cell, x0 + x * cell + max(1, round((cell - gap) * w)) - 1, y0 + (y + 1) * cell - gap - 1]
        if v is None:
            d.rectangle(box, outline=mix(DARK, colour, .75), width=max(1, cell // 10))
        else:
            d.rectangle(box, fill=mix((30, 30, 28), colour, v))


GLYPHS = {  # 4 x 7 pixels, for the title on the cover
    "7": "1111 0001 0001 0010 0010 0100 0100", "8": "0110 1001 1001 0110 1001 1001 0110", "4": "1001 1001 1001 1111 0001 0001 0001",
    "P": "1110 1001 1001 1110 1000 1000 1000", "I": "1 1 1 1 1 1 1", "X": "1001 1001 1001 0110 1001 1001 1001",
    "E": "1111 1000 1000 1110 1000 1000 1111", "L": "1000 1000 1000 1000 1000 1000 1111", "S": "0111 1000 1000 0110 0001 0001 1110", " ": "00 00 00 00 00 00 00"}


def pictures(data):
    everything = art(data)
    for key, squares in everything.items():
        img = Image.new("RGB", (28 * 20 + 80, 28 * 20 + 80), DARK)
        draw(ImageDraw.Draw(img), squares, rgb(P[key]["color"]), 41, 41, 20)
        img.save(DOCS / "img" / f"{key}.png", optimize=True)
    img = Image.new("RGB", (1920, 560), DARK)
    x = 60
    for letter in "784 PIXELS":
        rows = GLYPHS[letter].split()
        draw(ImageDraw.Draw(img), [(c, r, 1, 1) for r, row in enumerate(rows) for c, on in enumerate(row) if on == "1"], WARM, x, 60, 15)
        x += 15 * (len(rows[0]) + 1)
    for i, (key, squares) in enumerate(everything.items()):
        draw(ImageDraw.Draw(img), squares, rgb(P[key]["color"]), 60 + i * 304, 220, 10)
    img.save(DOCS / "img" / "cover.png", optimize=True)


def main():
    seven = digits(notebook_png("Mnist-classifier-pytorch/simple_mnist_nn.ipynb", 13))[0][0]
    clean, noisy, output = digits(notebook_png("Mnist-denoising-autoencoder/mnist_denoising_autoencoder.ipynb", 10))
    assert len(clean) == len(noisy) == len(output) == P["denoise"]["facts"]["examples"]["value"]
    data = {"facts": FACTS, "seven": seven, "colours": photo_colours(),
            "denoise": [{"clean": c, "noisy": n, "output": o} for c, n, o in zip(clean, noisy, output)]}
    code = segno.make(FACTS["repo"]["url"], error="m", micro=False)
    data["qr"] = ["".join(str(int(v)) for v in row) for row in code.matrix]
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    (DOCS / "presentation" / "js" / "data.js").write_text(f"/* Made by scripts/build_presentation.py. Do not edit. */\nwindow.DATA = {text};\n", encoding="utf-8")
    pictures(data)
    print("data.js:", len(text) // 1024, "KB")


if __name__ == "__main__":
    main()
