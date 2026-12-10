"""Draws the Ice Dragon boss (top-down, head pointing up the screen) into art/boss/dragon_*.png.
Run:  python3 tools/draw_dragon.py   (then  npm run build  to pack it into the atlas)"""
import os
from PIL import Image, ImageDraw
import math
W,H=104,96
C=dict(k=(12,8,28),n=(16,26,58),b=(30,56,108),s=(44,92,156),l=(92,168,220),i=(190,232,255),w=(255,255,255),
       e=(140,255,255),m=(52,30,96),M=(82,52,140),g=(230,252,255))
def F(c,a=255): return C[c]+(a,)
def mirror(pts,cx=52): return [(2*cx-x,y) for x,y in pts]
def outline(im):
    px=im.load(); add=[]
    for y in range(im.height):
        for x in range(im.width):
            if px[x,y][3]==0 and any(0<=x+dx<im.width and 0<=y+dy<im.height and px[x+dx,y+dy][3]>0 for dx,dy in((1,0),(-1,0),(0,1),(0,-1))):
                add.append((x,y))
    for x,y in add: px[x,y]=F('k')
    return im
def draw(state, flap=False):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    # ---- wings (top view, spread wide, tips swept forward like claws)
    for side in (0,1):
        # flap: wings drawn a little narrower and lower (second animation frame)
        fold=(lambda pts:[(44-(44-x)*0.78, y+5+(52-y)*0.12) for x,y in pts]) if flap else (lambda pts:pts)
        mp=(lambda p:fold(p)) if side==0 else (lambda p:mirror(fold(p)))
        mem=[(44,52),(30,40),(14,30),(4,22),(8,36),(2,44),(10,50),(4,60),(16,62),(14,72),(28,68),(40,66)]
        d.polygon(mp(mem),fill=F('m'))
        # membrane shading bands
        d.polygon(mp([(44,54),(30,44),(16,36),(12,46),(20,58),(36,62)]),fill=F('M'))
        # wing bones (fingers) from the shoulder
        for tip in [(4,22),(2,44),(4,60),(14,72)]:
            d.line(mp([(44,52),tip]),fill=F('l'),width=1)
        d.line(mp([(44,52),(30,40),(14,30),(4,22)]),fill=F('i'),width=2)   # leading edge
        # claw at the wing tip
        d.polygon(mp([(4,22),(0,16),(7,20)]),fill=F('i'))
    # ---- serpentine body curling down off-screen (seen from above: dark back, icy dorsal spikes)
    path=[(52+7*math.sin((y-40)/16), y) for y in range(36,97)]
    for x,y in path:
        r=max(6, 11-(y-40)/10)
        d.ellipse([x-r,y-2,x+r,y+2],fill=F('b'))
    for x,y in path:
        r=max(4, 8-(y-40)/12)
        d.ellipse([x-r,y-1,x+r,y+1],fill=F('s'))
    for k,(x,y) in enumerate(path[8::9]):
        d.polygon([(x-2,y+2),(x,y-4),(x+2,y+2)],fill=F('i')); d.point((x,y-3),fill=F('w'))
    # front claws gripping the ice beside the shoulders
    for side in (0,1):
        mp=(lambda p:p) if side==0 else mirror
        d.polygon(mp([(44,54),(34,58),(30,66),(36,64),(42,60)]),fill=F('b'))
        for cx_ in (30,33,36): d.polygon(mp([(cx_,65),(cx_-1,70),(cx_+1,66)]),fill=F('i'))
    # ---- horns: swept back along the neck, curling outward at the tips
    for side in (0,1):
        mp=(lambda p:p) if side==0 else mirror
        d.polygon(mp([(42,27),(38,31),(35,37),(32,43),(36,39),(40,35),(43,32)]),fill=F('i'))
        d.line(mp([(41,29),(34,40)]),fill=F('w'))
        d.polygon(mp([(40,20),(33,16),(37,22)]),fill=F('l'))            # brow spike
        d.polygon(mp([(39,32),(33,34),(40,35)]),fill=F('l'))            # cheek spike
    # ---- head: a long wedge pointing UP at the player, teeth along the jaw
    head=[(52,0),(56,4),(59,12),(63,18),(67,26),(64,36),(40,36),(37,26),(41,18),(45,12),(48,4)]
    d.polygon(head,fill=F('n'))
    d.polygon([(52,2),(55,6),(57,13),(61,19),(63,27),(52,34),(41,27),(43,19),(47,13),(49,6)],fill=F('b'))
    d.polygon([(52,5),(54,12),(55,22),(52,31),(49,22),(50,12)],fill=F('s'))
    d.line([(52,7),(52,28)],fill=F('l'))
    for side in (0,1):
        mp=(lambda p:p) if side==0 else mirror
        for ty in (6,10,14):                                             # fangs poking out of the jaw
            d.point(mp([(48-(ty-6)//3,ty)]),fill=F('w'))
        if state=='stun':
            d.line(mp([(42,22),(46,26)]),fill=F('k')); d.line(mp([(46,22),(42,26)]),fill=F('k'))
        else:
            d.polygon(mp([(40,21),(47,23),(46,26),(41,25)]),fill=F('e'))   # glowing slit eyes
            d.point(mp([(43,23),(44,23)]),fill=F('w'))
            d.point(mp([(39,20),(48,22)]),fill=F('e',140))
    d.point([(50,2),(54,2)],fill=F('k'))
    # breath: glow at the snout tip
    if state in ('charge','breath'):
        d.ellipse([46,-2,58,10],fill=F('e',200)); d.ellipse([49,1,55,7],fill=F('g'))
    im=outline(im)
    return im
OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'art','boss')
os.makedirs(OUT,exist_ok=True)
for st in ('idle','charge','breath','stun'):
    draw(st).save(os.path.join(OUT,f'dragon_{st}.png'))
draw('idle', True).save(os.path.join(OUT,'dragon_flap.png'))
