#!/usr/bin/env python3
"""Generate BetBlock extension icons (16/32/48/128) with Pillow.

Minimalist mark: rounded-square accent background + white "prohibition"
sign (ring + diagonal bar). Rendered at 8x supersample, downscaled with
LANCZOS for crisp anti-aliasing at small sizes. Re-run to regenerate.
"""
from __future__ import annotations

import math
import os

from PIL import Image, ImageDraw

ACCENT = (79, 70, 229, 255)   # indigo-600
WHITE = (255, 255, 255, 255)
SS = 8                        # supersample factor
SIZES = (16, 32, 48, 128)
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "icons")


def draw_mark(px: int) -> Image.Image:
    """Render the mark at `px` logical pixels (supersampled internally)."""
    n = px * SS
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Rounded-square background.
    radius = int(n * 0.24)
    d.rounded_rectangle([0, 0, n - 1, n - 1], radius=radius, fill=ACCENT)

    # Prohibition ring.
    margin = int(n * 0.24)
    ring_w = max(1, int(n * 0.10))
    box = [margin, margin, n - margin, n - margin]
    d.ellipse(box, outline=WHITE, width=ring_w)

    # Diagonal bar (45deg), with rounded caps.
    cx = cy = n / 2
    r = (n - 2 * margin) / 2 - ring_w / 2
    ang = math.radians(45)
    dx, dy = math.cos(ang) * r, math.sin(ang) * r
    x0, y0 = cx - dx, cy - dy
    x1, y1 = cx + dx, cy + dy
    d.line([x0, y0, x1, y1], fill=WHITE, width=ring_w)
    cap = ring_w / 2
    for x, y in ((x0, y0), (x1, y1)):
        d.ellipse([x - cap, y - cap, x + cap, y + cap], fill=WHITE)

    return img.resize((px, px), Image.LANCZOS)


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    for px in SIZES:
        path = os.path.join(OUT_DIR, f"icon-{px}.png")
        draw_mark(px).save(path)
        print(f"wrote {os.path.normpath(path)}")


if __name__ == "__main__":
    main()
