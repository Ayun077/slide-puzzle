#!/usr/bin/env python3
"""Pack Sumimaru body, tail, action pose, and walk PNGs into WebP sprite assets."""

from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, features

ROOT = Path(__file__).resolve().parent.parent / "assets"
WEAR_DIR = ROOT / "sumi_wear"
OUT_DIR = ROOT / "sumi_sprites"

FRAME_W = 384
FRAME_H = 356
POSES = ("stretch", "sleep", "crouch", "jump")
OUTFITS = (
    "acc_none",
    "acc_foxmask",
    "acc_glasses",
    "acc_kabuto",
    "acc_nekomata",
    "acc_raincoat",
    "acc_ribbon",
)


def fit_frame(img: Image.Image) -> Image.Image:
    """Align image bottom-centered into a 384x356 RGBA frame."""
    im = img.convert("RGBA")
    w, h = im.size
    if h > FRAME_H:
        # Crouch is 384x359 with extra top margin; crop from top so feet stay aligned.
        im = im.crop((0, h - FRAME_H, w, h))
        w, h = im.size
    if w > FRAME_W:
        x0 = (w - FRAME_W) // 2
        im = im.crop((x0, 0, x0 + FRAME_W, h))
        w, h = im.size
    canvas = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    canvas.paste(im, ((FRAME_W - w) // 2, FRAME_H - h), im)
    return canvas


def save_webp(img: Image.Image, out_path: Path) -> int:
    img.save(out_path, format="WEBP", quality=88, method=6)
    return out_path.stat().st_size


# 沿項圈與鈴鐺下緣切出走路圖的頭（含瞳孔），給「探頭」彩蛋用
HEAD_CUT = [(10, 10), (212, 10), (212, 130), (205, 150), (192, 163), (180, 179), (165, 192), (148, 203), (132, 209),
            (132, 218), (125, 227), (114, 229), (105, 222), (103, 211), (88, 206), (76, 196), (70, 190), (10, 160)]


def pack_head() -> int:
    im = Image.open(ROOT / "sumimaru_walk4.png").convert("RGBA")
    mask = Image.new("L", (im.width * 4, im.height * 4), 0)
    ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in HEAD_CUT], fill=255)
    im.putalpha(ImageChops.multiply(im.getchannel("A"), mask.resize(im.size, Image.LANCZOS)))
    return save_webp(im.crop((14, 14, 214, 232)), OUT_DIR / "head_peek.webp")


def main() -> None:
    if not features.check("webp"):
        raise RuntimeError("Pillow WebP encoder is not available.")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    total_png = 0
    total_webp = 0

    for acc in OUTFITS:
        # 1. Action pose sprite sheet (4 horizontal frames: stretch, sleep, crouch, jump)
        sheet = Image.new("RGBA", (FRAME_W * len(POSES), FRAME_H), (0, 0, 0, 0))
        for idx, pose in enumerate(POSES):
            src = ROOT / f"sumimaru_{pose}.png" if acc == "acc_none" else WEAR_DIR / f"sumimaru_{pose}_{acc}.png"
            total_png += src.stat().st_size
            with Image.open(src) as im:
                sheet.paste(fit_frame(im), (idx * FRAME_W, 0))
        total_webp += save_webp(sheet, OUT_DIR / f"poses_{acc}.webp")

        # 2. Idle body WebP
        body_src = ROOT / "sumimaru_body_notail.png" if acc == "acc_none" else WEAR_DIR / f"sumimaru_body_{acc}.png"
        total_png += body_src.stat().st_size
        with Image.open(body_src) as im:
            total_webp += save_webp(im.convert("RGBA"), OUT_DIR / f"body_{acc}.webp")

    # 3. Tails WebP
    tail_pairs = (
        (ROOT / "sumimaru_tails.png", OUT_DIR / "tails_default.webp"),
        (WEAR_DIR / "sumimaru_tails_nekomata.png", OUT_DIR / "tails_nekomata.webp"),
    )
    for src, dst in tail_pairs:
        total_png += src.stat().st_size
        with Image.open(src) as im:
            total_webp += save_webp(im.convert("RGBA"), dst)

    # 4. Walk sprite sheet (4 horizontal frames)
    walk_sheet = Image.new("RGBA", (FRAME_W * 4, FRAME_H), (0, 0, 0, 0))
    for idx in range(4):
        src = ROOT / f"sumimaru_walk{idx + 1}.png"
        total_png += src.stat().st_size
        with Image.open(src) as im:
            walk_sheet.paste(fit_frame(im), (idx * FRAME_W, 0))
    total_webp += save_webp(walk_sheet, OUT_DIR / "walk_acc_none.webp")
    total_webp += pack_head()

    saved_pct = (1 - total_webp / total_png) * 100 if total_png else 0
    print(f"Packed {len(list(OUT_DIR.glob('*.webp')))} WebP assets.")
    print(f"Original PNG total: {total_png:,} bytes ({total_png / 1024:.1f} KB)")
    print(f"Packed WebP total:  {total_webp:,} bytes ({total_webp / 1024:.1f} KB) [-{saved_pct:.1f}%]")


if __name__ == "__main__":
    main()
