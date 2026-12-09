"""Cut the title-screen assets out of art/source/menu-sheet.png into art/menu/*.png.

The sheet is the owner's asset pack (transparent background). Sprites are found as connected
blobs; the boxes below are the ones used by the menu. Baked-in numbers on the two counter chips
are painted over so the game can draw live values on top.
Run:  python3 tools/cut_menu_assets.py   (then  npm run build)
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOXES = {   # name: (x0, y0, x1, y1) on the sheet
    'logo': (19, 9, 546, 312), 'chip_gift': (561, 19, 768, 124), 'chip_record': (795, 19, 1196, 125),
    'btn_music': (1274, 27, 1380, 126), 'btn_play': (577, 134, 1134, 300), 'sky': (1164, 143, 1527, 363),
    'btn_endless': (569, 308, 755, 448), 'btn_chars': (763, 309, 955, 448), 'btn_help': (961, 309, 1149, 448),
    'mountains': (1165, 378, 1526, 526), 'hint': (587, 458, 1137, 540), 'forest': (1158, 536, 1525, 630),
    'cabin': (595, 557, 819, 755), 'xtree': (817, 584, 933, 760), 'snowman': (940, 625, 1038, 765),
    'flag': (1062, 644, 1136, 760), 'slope': (1165, 643, 1527, 888), 'mound': (601, 777, 846, 850),
    'pine': (1012, 778, 1143, 949), 'gift': (902, 785, 981, 860), 'rocks': (842, 879, 994, 949),
    'ride0': (10, 488, 130, 637), 'ride1': (145, 492, 283, 638), 'ride2': (296, 494, 428, 632), 'ride3': (443, 495, 566, 633)
}
BLANK = {   # baked text to paint over: (rect in the cropped image, fill colour)
    'chip_gift': ((88, 24, 184, 82), (24, 22, 62, 253)),
    'chip_record': ((92, 22, 380, 84), (2, 45, 52, 253))
}
sheet = Image.open(os.path.join(ROOT, 'art', 'source', 'menu-sheet.png')).convert('RGBA')
os.makedirs(os.path.join(ROOT, 'art', 'menu'), exist_ok=True)
for name, box in BOXES.items():
    im = sheet.crop(box)
    if name in BLANK:
        rect, col = BLANK[name]
        ImageDraw.Draw(im).rectangle(rect, fill=col)
    im.save(os.path.join(ROOT, 'art', 'menu', name + '.png'))
print(len(BOXES), 'menu assets cut')
