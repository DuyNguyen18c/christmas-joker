"""Cut the dialogue-scene assets out of art/source/dialog-sheet.png into art/dialog/*.png.

The sheet has a plain white background, so each crop is made transparent by flood-filling the
near-white pixels that touch its border (snow inside the sprites is bluish and is kept).
The four framed portraits on the sheet are NOT used: the game keeps its own portraits.
Run:  python3 tools/cut_dialog_assets.py   (then  npm run build)
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOXES = {
    'scene': (14, 8, 495, 803), 'box': (497, 21, 1192, 342),
    'b_dots': (601, 591, 698, 675), 'b_excl': (708, 588, 798, 679), 'b_q': (815, 591, 906, 680),
    'b_exq': (925, 586, 1026, 679), 'b_think': (1037, 581, 1137, 683),
    'btn_skip': (535, 709, 808, 809), 'btn_next': (841, 707, 991, 814), 'btn_auto': (1022, 707, 1172, 814),
    'branch': (17, 828, 293, 1014), 'lamp': (322, 829, 468, 1051), 'snowman': (655, 831, 776, 1009),
    'cabin': (752, 828, 1183, 1137), 'tree': (481, 861, 648, 1069), 'fence': (16, 1005, 364, 1184),
    'gift_r': (387, 1083, 522, 1209), 'gift_p': (541, 1111, 668, 1212)
}

sheet = np.array(Image.open(os.path.join(ROOT, 'art', 'source', 'dialog-sheet.png')).convert('RGBA'))
os.makedirs(os.path.join(ROOT, 'art', 'dialog'), exist_ok=True)
for name, (x0, y0, x1, y1) in BOXES.items():
    a = sheet[y0:y1, x0:x1].copy()
    rgb = a[..., :3].astype(int)
    whiteish = (rgb.min(-1) >= 244) & (rgb.max(-1) - rgb.min(-1) <= 8)
    lab, _ = ndimage.label(whiteish)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # soften the 1-px fringe left by antialiasing against white
    fringe = ndimage.binary_dilation(bg) & ~bg & (rgb.min(-1) >= 225)
    a[bg, 3] = 0
    a[fringe, 3] = 120
    Image.fromarray(a).save(os.path.join(ROOT, 'art', 'dialog', name + '.png'))
print(len(BOXES), 'dialog assets cut')
