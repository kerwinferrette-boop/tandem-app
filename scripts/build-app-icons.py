"""Regenerate the home-screen / install icons in public/icons/ from public/tandem-logo.png.

One-off asset build, not part of verify. Run it only when the logo changes:
    python3 -I scripts/build-app-icons.py

The logo is a green rounded square with the TANDEM wordmark underneath. iOS and Android
apply their own corner mask, so the icon must be a FULL-BLEED square: we crop the green
square, fill its transparent rounded corners with the same green, and drop the wordmark.
The maskable variant shrinks the mark to 80% so it survives a circular mask (the W3C
maskable safe zone is the centred circle of radius 40% of the icon).
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'public' / 'tandem-logo.png'
OUT = ROOT / 'public' / 'icons'
GREEN = (10, 76, 55, 255)          # measured: most common pixel inside the square
BOX = (120, 108, 474, 460)         # measured bbox of the green square in tandem-logo.png

def mark():
    crop = Image.open(SRC).convert('RGBA').crop(BOX)
    side = max(crop.size)
    sq = Image.new('RGBA', (side, side), GREEN)
    sq.alpha_composite(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
    return sq

def save(img, size, name, scale=1.0):
    canvas = Image.new('RGBA', (size, size), GREEN)
    inner = round(size * scale)
    canvas.alpha_composite(img.resize((inner, inner), Image.LANCZOS),
                           ((size - inner) // 2, (size - inner) // 2))
    canvas.convert('RGB').save(OUT / name, optimize=True)   # opaque: iOS blackens alpha

OUT.mkdir(parents=True, exist_ok=True)
m = mark()
save(m, 180, 'apple-touch-icon.png')
save(m, 192, 'icon-192.png')
save(m, 512, 'icon-512.png')
save(m, 512, 'icon-512-maskable.png', scale=0.8)
print('wrote', sorted(p.name for p in OUT.iterdir()))
