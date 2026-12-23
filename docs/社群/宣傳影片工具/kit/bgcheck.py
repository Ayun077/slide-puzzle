# 檢查機台底圖有沒有中途消失（顯示卡重置會讓暫存底圖變空白）：python bgcheck.py <影格夾>...
import sys, glob
from PIL import Image
for d in sys.argv[1:]:
    bad = []
    for f in sorted(glob.glob(d + '/*.jpg')):
        im = Image.open(f); w, h = im.size; n = 0
        for i in range(12):
            for j in range(10):
                r, g, b = im.getpixel((int(w * (.28 + .04 * i)), int(h * (.36 + .038 * j))))
                n += r > 150 and g > 130 and b > 95
        if n < 30: bad.append(f[-8:-4])
    print(d, '共', len(glob.glob(d + '/*.jpg')), '格，底圖不見', len(bad), bad[:3], bad[-1:])
