# 量配樂的速度與第一個正拍：python beat.py <標示 bpm> <檔案>
import sys, subprocess, numpy as np
SR = 22050
bpm0, f = float(sys.argv[1]), sys.argv[2]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-t', '90', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
H = 256
n = len(x) // H - 4
w = np.hanning(1024)
S = np.array([np.abs(np.fft.rfft(x[i * H:i * H + 1024] * w)) for i in range(n)])
fl = np.maximum(0, np.diff(np.log1p(S * 5), axis=0)).sum(1)
fl = np.maximum(0, fl - np.convolve(fl, np.ones(43) / 43, 'same'))
low = np.maximum(0, np.diff(np.log1p(S[:, 1:8] * 5), axis=0)).sum(1)
t = np.arange(len(fl)) * H / SR + 512 / SR
best = (0,)
for bpm in np.arange(bpm0 * .94, bpm0 * 1.07, .05):
    B = 60 / bpm
    z = (fl * np.exp(-2j * np.pi * t / B)).sum()
    if abs(z) > best[0]:
        best = (abs(z), bpm, (-np.angle(z) / (2 * np.pi) * B) % B)
_, bpm, ph = best
B = 60 / bpm
e = [sum(low[np.abs(t - (ph + (k + 4 * j) * B)) < .04].sum() for j in range(40)) for k in range(4)]
print(f.split('/')[-1], 'bpm %.2f' % bpm, '拍點 %.3f' % ph, '低音最重的拍', int(np.argmax(e)), [round(v) for v in e])
