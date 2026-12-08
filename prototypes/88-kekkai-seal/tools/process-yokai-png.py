"""
去背並縮放 Google Flow 下載的妖怪立繪為 384px RGBA PNG，另可組裝 3x3 預覽拼圖。
用法：
  python tools/process-yokai-png.py [--holes] <src_img> <dst_png>
  python tools/process-yokai-png.py --grid <out_png> <id1:label1> <id2:label2> ...
"""
import os
import sys
from collections import deque
from PIL import Image, ImageDraw, ImageFilter, ImageFont


def is_bg_pixel(r, g, b, tol=226, sat=26):
    return r >= tol and g >= tol and b >= tol and (max(r, g, b) - min(r, g, b)) <= sat


def is_hole_pixel(r, g, b, tol=246, sat=8):
    return r >= tol and g >= tol and b >= tol and (max(r, g, b) - min(r, g, b)) <= sat


def remove_white_bg(src_path, dst_path, remove_holes=False, seal_px=0, min_hole=400, max_side=384, pad=6):
    im = Image.open(src_path).convert("RGBA")
    w, h = im.size
    px = im.load()

    # 1. 從四邊做連通區域 flood-fill 去白底（可選 --seal N 先封閉細小線稿缺口避免滲入內部亮部）
    bg = [[False] * w for _ in range(h)]
    if seal_px > 0:
        fg_mask = Image.new("L", (w, h), 0)
        fm = fg_mask.load()
        for y in range(h):
            for x in range(w):
                r, g, b, _ = px[x, y]
                if not is_bg_pixel(r, g, b):
                    fm[x, y] = 255
        dilated = fg_mask.filter(ImageFilter.MaxFilter(seal_px * 2 + 1))
        dm = dilated.load()
        q = deque()
        for x in range(w):
            for y in (0, h - 1):
                if dm[x, y] == 0:
                    bg[y][x] = True
                    q.append((x, y))
        for y in range(1, h - 1):
            for x in (0, w - 1):
                if dm[x, y] == 0 and not bg[y][x]:
                    bg[y][x] = True
                    q.append((x, y))
        while q:
            cx, cy = q.popleft()
            for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx] and dm[nx, ny] == 0:
                    bg[ny][nx] = True
                    q.append((nx, ny))
        # 將外圍 bg 向內貼齊線稿（使用 8 連通擴展 seal_px 步，僅限背景色像素，避免斜角殘留白邊）
        frontier = [(x, y) for y in range(h) for x in range(w) if bg[y][x]]
        nbrs8 = ((-1, -1), (0, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (0, 1), (1, 1))
        for _ in range(seal_px):
            next_frontier = []
            for cx, cy in frontier:
                for dx, dy in nbrs8:
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx]:
                        r, g, b, _ = px[nx, ny]
                        if is_bg_pixel(r, g, b):
                            bg[ny][nx] = True
                            next_frontier.append((nx, ny))
            frontier = next_frontier
        for y in range(h):
            for x in range(w):
                if bg[y][x]:
                    px[x, y] = (0, 0, 0, 0)
    else:
        q = deque()
        for x in range(w):
            for y in (0, h - 1):
                r, g, b, _ = px[x, y]
                if is_bg_pixel(r, g, b):
                    bg[y][x] = True
                    q.append((x, y))
        for y in range(1, h - 1):
            for x in (0, w - 1):
                r, g, b, _ = px[x, y]
                if is_bg_pixel(r, g, b) and not bg[y][x]:
                    bg[y][x] = True
                    q.append((x, y))

        while q:
            cx, cy = q.popleft()
            px[cx, cy] = (0, 0, 0, 0)
            for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx]:
                    r, g, b, _ = px[nx, ny]
                    if is_bg_pixel(r, g, b):
                        bg[ny][nx] = True
                        q.append((nx, ny))

    # 2. 若開啟 --holes：清除角色輪廓內封閉的純白鏤空孔洞（例如車輪輻條間、髮絲間、袖口間隙）
    if remove_holes:
        visited = [[False] * w for _ in range(h)]
        for sy in range(1, h - 1):
            for sx in range(1, w - 1):
                if bg[sy][sx] or visited[sy][sx]:
                    continue
                r, g, b, _ = px[sx, sy]
                if not is_hole_pixel(r, g, b):
                    continue
                comp = []
                hq = deque([(sx, sy)])
                visited[sy][sx] = True
                while hq:
                    cx, cy = hq.popleft()
                    comp.append((cx, cy))
                    for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                        if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx] and not visited[ny][nx]:
                            nr, ng, nb, _ = px[nx, ny]
                            if is_hole_pixel(nr, ng, nb):
                                visited[ny][nx] = True
                                hq.append((nx, ny))
                # 面積 >= min_hole 才視為背景孔洞（避免誤傷眼睛高光點與白色毛髮亮部）
                if len(comp) >= min_hole:
                    for cx, cy in comp:
                        bg[cy][cx] = True
                        px[cx, cy] = (0, 0, 0, 0)

    # 3. 外緣白暈剝離（2 輪，8 連通）：遇到深色墨線即停止，僅剝除緊鄰透明的淺灰白光暈
    nbrs8 = ((-1, -1), (0, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (0, 1), (1, 1))
    for _ in range(2):
        peel = []
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                if bg[y][x]:
                    continue
                r, g, b, a = px[x, y]
                if min(r, g, b) >= 210 and (max(r, g, b) - min(r, g, b)) <= 28:
                    if any(bg[y + dy][x + dx] for dx, dy in nbrs8):
                        peel.append((x, y))
        for x, y in peel:
            bg[y][x] = True
            px[x, y] = (0, 0, 0, 0)

    # 4. 2 環抗鋸齒白底淨化（un-matting against #FFFFFF）：消除深色背景下的灰白光暈
    ring1 = set()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if not bg[y][x] and any(bg[y + dy][x + dx] for dx, dy in nbrs8):
                ring1.add((x, y))
    ring2 = set()
    for x, y in ring1:
        for dx, dy in nbrs8:
            nx, ny = x + dx, y + dy
            if 1 <= nx < w - 1 and 1 <= ny < h - 1 and not bg[ny][nx] and (nx, ny) not in ring1:
                r, g, b, _ = px[nx, ny]
                lum = (r + g + b) / 3.0
                if lum >= 185 and (max(r, g, b) - min(r, g, b)) <= 30:
                    ring2.add((nx, ny))

    for x, y in ring1 | ring2:
        r, g, b, _ = px[x, y]
        lum = (r + g + b) / 3.0
        sat = max(r, g, b) - min(r, g, b)
        if sat <= 32 and lum >= 135:
            a = max(0.0, min(1.0, (242.0 - lum) / 110.0))
            if a <= 0.02:
                px[x, y] = (0, 0, 0, 0)
            else:
                nr = max(0, min(255, int(round((r - (1.0 - a) * 255.0) / max(a, 0.08)))))
                ng = max(0, min(255, int(round((g - (1.0 - a) * 255.0) / max(a, 0.08)))))
                nb = max(0, min(255, int(round((b - (1.0 - a) * 255.0) / max(a, 0.08)))))
                px[x, y] = (nr, ng, nb, int(round(a * 255)))

    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)

    cw, ch = im.size
    inner_max = max_side - pad * 2
    scale = min(inner_max / max(1, cw), inner_max / max(1, ch))
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    im = im.resize((nw, nh), Image.LANCZOS)

    out = Image.new("RGBA", (nw + pad * 2, nh + pad * 2), (0, 0, 0, 0))
    out.paste(im, (pad, pad), im)
    os.makedirs(os.path.dirname(os.path.abspath(dst_path)), exist_ok=True)
    out.save(dst_path, "PNG")
    print(f"Saved {dst_path}: {out.size}")


def make_grid(out_path, assets_dir, items):
    cell = 260
    cols = 3
    rows = (len(items) + cols - 1) // cols
    canvas = Image.new("RGBA", (cols * cell, rows * cell), (64, 72, 88, 255))
    draw = ImageDraw.Draw(canvas)

    tile = 20
    for gy in range(0, rows * cell, tile):
        for gx in range(0, cols * cell, tile):
            if ((gx // tile) + (gy // tile)) % 2 == 1:
                draw.rectangle([gx, gy, gx + tile - 1, gy + tile - 1], fill=(86, 96, 114, 255))

    font = None
    for fp in (r"C:\Windows\Fonts\msjh.ttc", r"C:\Windows\Fonts\mingliu.ttc"):
        if os.path.exists(fp):
            try:
                font = ImageFont.truetype(fp, 18)
                break
            except Exception:
                pass

    for idx, item in enumerate(items):
        yid, label = item.split(":", 1) if ":" in item else (item, item)
        r = idx // cols
        c = idx % cols
        x0, y0 = c * cell, r * cell
        draw.rectangle([x0, y0, x0 + cell - 1, y0 + cell - 1], outline=(140, 130, 120, 255), width=2)
        p = os.path.join(assets_dir, f"{yid}.png")
        if os.path.exists(p):
            spr = Image.open(p).convert("RGBA")
            spr.thumbnail((cell - 32, cell - 48), Image.LANCZOS)
            sx = x0 + (cell - spr.width) // 2
            sy = y0 + (cell - 32 - spr.height) // 2
            canvas.paste(spr, (sx, sy), spr)
        draw.rectangle([x0 + 2, y0 + cell - 30, x0 + cell - 3, y0 + cell - 3], fill=(25, 28, 38, 220))
        draw.text((x0 + 10, y0 + cell - 26), f"{idx + 1}. {label} ({yid})", fill=(248, 244, 234, 255), font=font)

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    canvas.save(out_path, "PNG")
    print(f"Saved grid {out_path}: {canvas.size}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if len(args) >= 3 and args[0] == "--grid":
        out_png = args[1]
        assets_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets")
        make_grid(out_png, assets_dir, args[2:])
    else:
        holes = False
        seal_px = 0
        min_hole = 400
        if "--holes" in args:
            holes = True
            args.remove("--holes")
        if "--seal" in args:
            si = args.index("--seal")
            seal_px = int(args[si + 1])
            del args[si:si + 2]
        if "--min-hole" in args:
            mi = args.index("--min-hole")
            min_hole = int(args[mi + 1])
            del args[mi:mi + 2]
        if len(args) == 2:
            remove_white_bg(args[0], args[1], remove_holes=holes, seal_px=seal_px, min_hole=min_hole)
        else:
            print(__doc__)
            sys.exit(1)
