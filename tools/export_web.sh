#!/bin/sh
# 網頁版匯出（2026-11-27）：音樂不打包進 index.pck，改放在 index.html 旁邊的 music/，遊戲用到才下載（Sfx._want_download）
#   sh tools/export_web.sh <輸出資料夾> [Web|"Web CrazyGames"]
# 例：sh tools/export_web.sh "D:/小遊戲/build/web"
#     sh tools/export_web.sh build/crazygames "Web CrazyGames"
set -e
OUT="${1:?要給輸出資料夾}"
PRESET="${2:-Web}"
G="${GODOT:-/d/Downloads/Godot_v4.7.2-stable_win64.exe/Godot_v4.7.2-stable_win64_console.exe}"
mkdir -p "$OUT/music"
"$G" --headless --path . --export-release "$PRESET" "$OUT/index.html"
rm -f "$OUT"/music/*.bin
cp audio/music/*.ogg.bin "$OUT/music/"
echo "匯出完成：$OUT（音樂 $(ls "$OUT/music" | wc -l) 首）"
