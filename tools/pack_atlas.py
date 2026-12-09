"""Pack the PNGs in art/ into texture atlases.

  assets/atlas.png + .json   art/env (env_*) and art/portraits (por_*)  — lossless
  assets/menu.png  + .json   art/menu (mn_*), the title-screen art      — 256-colour palette (much smaller)

Frame names = "<prefix>_<file stem>" (art/env/pine0.png -> env_pine0); the game exposes every frame
as its own texture key. Run:  python3 tools/pack_atlas.py
"""
import json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAD = 2
ATLASES = [
    ('atlas', {'env': 'env', 'portraits': 'por'}, False),
    ('menu', {'menu': 'mn', 'dialog': 'dl'}, True),
]


def pack(imgs, width):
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


for key, groups, palette in ATLASES:
    imgs = []
    for folder, prefix in groups.items():
        d = os.path.join(ROOT, 'art', folder)
        for f in sorted(os.listdir(d)):
            if f.endswith('.png'):
                imgs.append((prefix + '_' + f[:-4], Image.open(os.path.join(d, f)).convert('RGBA')))
    best = None
    for width in (256, 512, 1024, 2048):
        if max(im.width for _, im in imgs) + PAD > width:
            continue
        pl, h = pack(imgs, width)
        if best is None or width * h < best[0] * best[2]:
            best = (width, pl, h)
    width, pl, height = best
    sheet = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    frames = {}
    for name, im in imgs:
        x, y = pl[name]
        sheet.paste(im, (x, y))
        frames[name] = {'frame': {'x': x, 'y': y, 'w': im.width, 'h': im.height}, 'rotated': False, 'trimmed': False,
                        'spriteSourceSize': {'x': 0, 'y': 0, 'w': im.width, 'h': im.height},
                        'sourceSize': {'w': im.width, 'h': im.height}}
    out_png = os.path.join(ROOT, 'assets', key + '.png')
    if palette:
        sheet = sheet.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    sheet.save(out_png, optimize=True)
    try:                                   # lossless recompression (pip install pyoxipng)
        import oxipng
        oxipng.optimize(out_png, level=6 if not palette else 4, strip=oxipng.StripChunks.safe())
    except ImportError:
        print('tip: pip install pyoxipng for smaller atlases')
    json.dump({'frames': frames, 'meta': {'image': key + '.png', 'size': {'w': width, 'h': height}, 'scale': 1}},
              open(os.path.join(ROOT, 'assets', key + '.json'), 'w'), separators=(',', ':'))
    print(f'{key} {width}x{height}, {len(imgs)} frames, {os.path.getsize(out_png)} bytes')
