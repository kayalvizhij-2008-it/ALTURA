"""Generate PNG app icons for the ALTURA PWA (obsidian tile with a champagne A)."""
import math
import struct
import zlib
from pathlib import Path

OBSIDIAN = (16, 17, 15, 255)
CHAMPAGNE = (200, 174, 120, 255)
OUT = Path(__file__).resolve().parent.parent / "public"


def inside_triangle(px, py, a, b, c):
    def sign(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])

    d1, d2, d3 = sign((px, py), a, b), sign((px, py), b, c), sign((px, py), c, a)
    neg = d1 < 0 or d2 < 0 or d3 < 0
    pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (neg and pos)


def make(size):
    # Triangle in normalized 0..1 coordinates: outer "A" shape with a notch.
    outer = [(0.5, 0.16), (0.82, 0.84), (0.64, 0.84), (0.5, 0.5), (0.36, 0.84), (0.18, 0.84)]
    tri1 = ((0.5, 0.16), (0.36, 0.5), (0.64, 0.5))
    tri2 = ((0.42, 0.6), (0.5, 0.6), (0.46, 0.72))
    rows = []
    radius = size * 0.22
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            nx, ny = (x + 0.5) / size, (y + 0.5) / size
            # rounded corners
            cx = min(max(x + 0.5, radius), size - radius)
            cy = min(max(y + 0.5, radius), size - radius)
            if math.hypot(x + 0.5 - cx, y + 0.5 - cy) > radius:
                row.extend((0, 0, 0, 0))
                continue
            pixel = CHAMPAGNE if (inside_triangle(nx, ny, *tri1) or inside_triangle(nx, ny, *tri2)) else OBSIDIAN
            row.extend(pixel)
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(raw, 9))
    png += chunk(b"IEND", b"")
    return png


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for s in (192, 512):
        (OUT / f"icon-{s}.png").write_bytes(make(s))
        print("wrote", OUT / f"icon-{s}.png")
