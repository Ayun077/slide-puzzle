#!/bin/bash
# 合成影片：bash mix.sh <暫存> <影格資料夾> <輸出.mp4>
F="[0:a]volume=0.8,afade=t=out:st=32.55:d=1.15[b];[1:a]volume=0.85,asplit[s][k];[b][k]sidechaincompress=threshold=0.08:ratio=3:attack=5:release=180[bd];[bd][s]amix=inputs=2:normalize=0"
IN=(-f f32le -ar 48000 -ac 2 -i "$1/music.f32" -f f32le -ar 48000 -ac 2 -i "$1/sfx.f32")
M=$(ffmpeg -hide_banner -nostats "${IN[@]}" -filter_complex "$F,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }; echo "$M" | head -5
ffmpeg -y -v error "${IN[@]}" -framerate 30 -i "$2/%04d.jpg" -filter_complex "$F,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset),aresample=48000[a];[2:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" -map "[v]" -map "[a]" -t 33.7333 -c:v libx264 -preset slow -crf 17 -maxrate 16M -bufsize 32M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart "$3"
