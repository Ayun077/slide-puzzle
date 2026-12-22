"""淡線素材（*_calm.webp）：把木紋細線往底色拉，外框粗線留著；原圖不動。原圖重畫後要再跑一次：python tools/calm-ink.py"""
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

INK = Path(__file__).resolve().parent.parent / 'assets' / 'ink'
# 檔名: (要抹掉的線寬, 抹掉幾成)
SETS = {
    'wall': (13, .5), 'wall_lt': (13, .5), 'home_back': (13, .55), 'home_post': (9, .6),
    'shelf': (9, .6), 'window': (9, .6), 'frame': (7, .5), 'frame_lt': (7, .5),
    'plank': (9, .6), 'plank_lt': (9, .6), 'home_drawer': (7, .6),
}
# 外緣要保留幾 px
EDGE = {'shelf': 7, 'home_post': 5, 'window': 9, 'frame': 10, 'frame_lt': 10, 'home_drawer': 9, 'plank': 7, 'plank_lt': 7}
for name, (size, k) in SETS.items():
    im = Image.open(INK / f'{name}.webp').convert('RGBA')
    rgb, alpha = im.convert('RGB'), im.getchannel('A')
    # 閉運算：比 size 細的深色線會被底色填滿，粗外框不受影響
    base = rgb.filter(ImageFilter.MaxFilter(size)).filter(ImageFilter.MinFilter(size))
    base = ImageChops.lighter(base, rgb).filter(ImageFilter.GaussianBlur(1))
    # 緊貼外緣的粗墨線保留原樣，免得外框斷斷續續
    pad = 12
    edge = Image.new('L', (im.width + pad * 2, im.height + pad * 2), 0)
    edge.paste(alpha, (0 if name == 'shelf' else pad, 0 if name == 'home_post' else pad))
    if name == 'shelf':
        edge = ImageChops.lighter(edge, ImageChops.offset(edge, pad * 2, 0))
    if name == 'home_post':
        edge = ImageChops.lighter(edge, ImageChops.offset(edge, 0, pad * 2))
    inner = edge.point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.MinFilter(EDGE.get(name, 1) * 2 + 1))
    inner = inner.crop((pad, pad, pad + im.width, pad + im.height))
    base = Image.composite(base, rgb, inner)
    out = Image.blend(rgb, base, k)
    out.putalpha(alpha)
    out.save(INK / f'{name}_calm.webp', quality=88)
