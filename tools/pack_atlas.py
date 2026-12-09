"""Pack every PNG in art/ into one texture atlas: assets/atlas.png + assets/atlas.json.

Frame names = "<prefix>_<file stem>" (art/env/pine0.png -> env_pine0, art/portraits/smug.png -> por_smug),
the same texture keys the game used when each image was loaded separately.
Run:  python3 tools/pack_atlas.py
"""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GROUPS = {'env': 'env', 'portraits': 'por'}
PAD = 2

imgs = []
for folder, prefix in GROUPS.items():
    d = os.path.join(ROOT, 'art', folder)
    for f in sorted(os.listdir(d)):
        if f.endswith('.png'):
            imgs.append((prefix + '_' + f[:-4], Image.open(os.path.join(d, f)).convert('RGBA')))

def pack(width):
    """Simple shelf packer, tallest first. Returns placements and total height."""
    x = y = shelf = 0
    out = {}
    for name, im in sorted(imgs, key=lambda t: (-t[1].height, -t[1].width)):
        w, h = im.width + PAD, im.height + PAD
        if x + w > width:
            x, y, shelf = 0, y + shelf, 0
        out[name] = (x, y)
        x += w
        shelf = max(shelf, h)
    return out, y + shelf

best = None
for width in (256, 512, 1024):
    pl, h = pack(width)
    hp = 1 << (h - 1).bit_length()
    if best is None or width * hp < best[0] * best[2]:
        best = (width, pl, hp)
width, pl, height = best

sheet = Image.new('RGBA', (width, height), (0, 0, 0, 0))
frames = {}
for name, im in imgs:
    x, y = pl[name]
    sheet.paste(im, (x, y))
    frames[name] = {'frame': {'x': x, 'y': y, 'w': im.width, 'h': im.height}, 'rotated': False, 'trimmed': False,
                    'spriteSourceSize': {'x': 0, 'y': 0, 'w': im.width, 'h': im.height},
                    'sourceSize': {'w': im.width, 'h': im.height}}

os.makedirs(os.path.join(ROOT, 'assets'), exist_ok=True)
out_png = os.path.join(ROOT, 'assets', 'atlas.png')
sheet.save(out_png, optimize=True)
try:                                   # lossless recompression (pip install pyoxipng), ~30% smaller
    import oxipng
    oxipng.optimize(out_png, level=6, strip=oxipng.StripChunks.safe())
except ImportError:
    print('tip: pip install pyoxipng for a smaller atlas')
json.dump({'frames': frames, 'meta': {'image': 'atlas.png', 'size': {'w': width, 'h': height}, 'scale': 1}},
          open(os.path.join(ROOT, 'assets', 'atlas.json'), 'w'), separators=(',', ':'))
print(f'atlas {width}x{height}, {len(imgs)} frames, {os.path.getsize(os.path.join(ROOT, "assets", "atlas.png"))} bytes')
