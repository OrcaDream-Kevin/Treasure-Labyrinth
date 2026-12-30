"""Turn the flat shapes in a sketch into coordinates for the game.

  python3 tools/measure.py sketch.png LEFT TOP RIGHT BOTTOM ORIGIN_X ORIGIN_Y SCALE [DETAIL] [MIN_AREA]

Give the box to look in, the pixel where the figure's feet are, and the pixels per unit (all in the
sketch's own pixels). It prints each colour's outlines in the wizard's units: x to the right, y
downwards, so everything above the feet is negative. DETAIL is how far, in units, an outline may be
simplified (default 0.12); MIN_AREA, in pixels, leaves out specks (default 30).

The sketch may not match the template: the owner moves figures about and Inkscape can change the
export size. Find the scale and origin again from something that has not changed, such as the
black line down a robe without a hood: on a standing figure 49.6 units of it show below the collar,
and it ends at the feet. (Mind the mouth, which is black too and sits just above it.)
Needs Pillow, numpy and opencv-python-headless.
"""
import sys
from collections import Counter
import cv2, numpy as np
from PIL import Image

if len(sys.argv) < 9: sys.exit(__doc__)
name = sys.argv[1]; left, top, right, bottom = map(int, sys.argv[2:6]); ox, oy, k = map(float, sys.argv[6:9])
detail = float(sys.argv[9]) if len(sys.argv) > 9 else .12
least = float(sys.argv[10]) if len(sys.argv) > 10 else 30
box = np.array(Image.open(name).convert('RGB').crop((left, top, right, bottom))).astype(int)
done = []
for colour, count in Counter(map(tuple, box.reshape(-1, 3).tolist())).most_common(40):
    if count < least: break
    if any(max(abs(a - b) for a, b in zip(colour, d)) <= 4 for d in done): continue  # nearly the same as one already printed
    done.append(colour)
    mask = (np.abs(box - np.array(colour)).max(2) <= 4).astype(np.uint8)
    for outline in sorted(cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea, reverse=True):
        area = cv2.contourArea(outline)
        if area < least: break
        points = cv2.approxPolyDP(outline, detail * k, True)[:, 0].tolist()
        print('#%02x%02x%02x' % colour, int(area), '[' + ','.join('[%g,%g]' % (round((x + left + .5 - ox) / k, 1), round((y + top + .5 - oy) / k, 1)) for x, y in points) + ']')
