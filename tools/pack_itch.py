# itch.io 上傳用的 zip（2026-11-30）
# 原本用 PowerShell 5.1 的 Compress-Archive 打包，zip 裡的路徑是反斜線（music\rec_x.ogg.bin），
# itch 解壓後變成根目錄下一個「檔名含反斜線」的檔案，遊戲找不到 music/ 資料夾 → 唱片一直播合成小曲。
# 這支用 Python zipfile，路徑一律正斜線。
#   python tools/pack_itch.py <build/web 資料夾> <輸出 zip>
import sys
import zipfile
from pathlib import Path

src = Path(sys.argv[1])
out = Path(sys.argv[2])
SKIP_NAMES = {".git", ".nojekyll"}
n = 0
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for p in sorted(src.rglob("*")):
        rel = p.relative_to(src)
        if any(part in SKIP_NAMES for part in rel.parts) or p.suffix == ".import" or not p.is_file():
            continue
        z.write(p, rel.as_posix())
        n += 1
# 檢查原始位元組（Windows 上 zipfile 讀檔時會自動把反斜線換成正斜線，看 infolist 檢查不出來）
assert b"music\\" not in out.read_bytes(), "zip 裡有反斜線路徑"
print(f"已打包 {n} 個檔案 → {out}")
