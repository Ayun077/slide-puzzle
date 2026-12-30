#!/bin/sh
# 網頁版匯出（2026-11-27）：主選單、關卡、每日挑戰 3 首音樂打包在 index.pck（一開就有聲音）；
# 唱片音樂（rec_*）放在 index.html 旁邊的 music/，遊戲用到才下載（Sfx._want_download）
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
cp audio/music/rec_*.ogg.bin "$OUT/music/"
cp audio/music/boss.ogg.bin "$OUT/music/"
# CrazyGames 版（2026-11-29）：pck 只帶關卡音樂 game，主選單 menu／每日 daily 也改成用到才下載（初始下載量小一點）
if [ "$PRESET" = "Web CrazyGames" ]; then cp audio/music/menu.ogg.bin audio/music/daily.ogg.bin "$OUT/music/"; fi
# 網頁外框：寬視窗時畫布直式置中、兩側畫森林（匯出設定 head_include 會載入它）
cp web/bf_shell.js "$OUT/"
# 外框改了玩家才會抓到新的：版本號用內容算（2026-12-31）
sed -i "s/bf_shell\.js?v=[0-9a-z]*/bf_shell.js?v=$(md5sum web/bf_shell.js | cut -c1-8)/" "$OUT/index.html"
grep -q "bf_shell.js?v=$(md5sum web/bf_shell.js | cut -c1-8)" "$OUT/index.html"
echo "匯出完成：$OUT（唱片音樂 $(ls "$OUT/music" | wc -l) 首）"
