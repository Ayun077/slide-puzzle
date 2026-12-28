# 太暗的四張小牌專用（tarot-woodcut.py 的固定門檻會糊成一片黑）：改看「比周圍暗多少」，暗處的亮線留成米色
# 用法：python tarot-woodcut-dark.py <掃描圖資料夾> <輸出資料夾>；只換點開的大圖，只要 numpy 和 Pillow
import sys
import numpy as np
from PIL import Image, ImageFilter
INK, PAP, RED = (np.array(c) for c in ((27, 20, 14), (237, 225, 198), (156, 42, 26)))
# 裁切起點、紅色門檻（同 tarot-woodcut.py）、整體明暗（越大越黑）
CARDS = {'pentacles03': (.5, 1.68, -.1), 'pentacles05': (.4, 2.6, -.15), 'pentacles14': (.4, 1.68, -.2), 'swords09': (.35, 2.6, -.1)}
def blur(a, r):
    n = int(r*3)+1; k = np.exp(-np.arange(-n, n+1)**2/(2*r*r)); k /= k.sum()
    for _ in range(2):  # 先橫後直
        p = np.pad(a, ((n, n), (0, 0)), 'edge'); a = sum(w*p[i:i+len(a)] for i, w in enumerate(k)).T
    return a
def median(m, k): return np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MedianFilter(k))) > 127
def tone(im, th, bias):
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(1)).resize((640, 800), Image.LANCZOS)).astype(float)
    g = a@[.3, .59, .11]
    mean = blur(g, 14); std = np.sqrt(np.maximum(blur(g*g, 14)-mean*mean, 0))
    z = (blur(g, .7)-mean)/(std+9)
    level = np.interp(mean, [40, 80, 130, 200], [.25, -.05, -.5, -1.0])+bias  # 原本就暗的地方多留一點墨
    line = median((z < level) & (g < 175) | (blur(g, 1.5) < 58), 3)  # 後半：整片黑的地方不留雜點
    r, gg, b = (blur(a[..., i], 2.2) for i in range(3))
    red = median((r > gg*th) & (r > b*1.5) & (r > 95), 7)
    blue = (b > r*1.06) & ~red; yy = np.arange(800)[:, None]
    hatch = blue & (yy % 8 < 2) & (mean > 95)
    out = np.where(line[..., None], INK, np.where(red[..., None], RED, np.where(hatch[..., None], INK, PAP)))
    return Image.fromarray(out.astype('uint8'))
def crop(src, off, full):
    im = Image.open(src).convert('RGB'); w, h = im.size
    x, bw = w*.062, w*.876; bh = bw/.8; y = h*.045+(h*full-bh)*off
    return im.crop((int(x), int(y), int(x+bw), int(y+bh)))
if __name__ == '__main__':
    for n, (off, th, bias) in CARDS.items():
        tone(crop(f'{sys.argv[1]}/{n}.jpg', off, .915 if int(n[-2:]) < 11 else .817), th, bias).save(f'{sys.argv[2]}/{n}.webp', quality=68, method=6)
