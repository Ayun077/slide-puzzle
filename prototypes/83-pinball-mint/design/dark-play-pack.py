# 把摸黑打試玩頁打包成手機可開的獨立資料夾：python dark-play-pack.py <輸出資料夾>
import re, sys, shutil, pathlib
here = pathlib.Path(__file__).resolve().parent; src = here.parent; out = pathlib.Path(sys.argv[1]); (out / 'fonts').mkdir(parents=True, exist_ok=True)
rd = lambda p: p.read_text(encoding='utf8').replace('\r\n', '\n')
s = rd(src / 'game.js')
def swap(a, b):
    global s
    assert s.count(a) == 1, '遊戲改過了，找不到：' + a[:50]
    s = s.replace(a, b)
swap("const FULL_TEST = /[?&]full=1(&|$)/.test(location.search || '');", 'const FULL_TEST = true;')
swap('    // Plunger Aiming Arc Preview', '    window.DARK.draw(ctx, run, W, H, CHUTE_X);\n    // Plunger Aiming Arc Preview')
swap("const hit = run.pegs.find(p => p.type !== 'empty' && Math.hypot(px", "const hit = run.pegs.find(p => p.type !== 'empty' && window.DARK.known(run, p) && Math.hypot(px")
swap("        if (sound === 'wood') sfxWoodThud();", "        window.DARK.hit(cx, cy);\n        if (sound === 'wood') sfxWoodThud();")
swap('        b.y += b.vy * subDt;\n', "        b.y += b.vy * subDt;\n        window.__pan = window.DARK.mode === '開燈' ? 0 : Math.max(-0.9, Math.min(0.9, (b.x - 278) / 230));\n")
for fn in ['sfxBrassPin(combo = 0)', 'sfxWoodThud()']:
    i = s.index(f'  function {fn} {{'); j = s.index('g.connect(ac.destination)', i); assert j - i < 1200
    s = s[:j] + 'g.connect(window.__panTo(ac))' + s[j + 25:]
swap('  function renderPlay() {', '''  // 外頁用訊息換版本、換盤面、播劇情
  const darkStart = (mode, stage) => {
    window.DARK.set(mode);
    document.querySelectorAll('.modal:not(.hidden)').forEach(m => m.classList.add('hidden'));
    save.settings.lang = 'zh-Hant'; save.settings.bgm = false; save.settings.music = false; save.equippedMarble = 'taichi'; save.gems = 999999;
    try { localStorage.removeItem(RUN_KEY); } catch (_) {}
    startStage(stage, 'campaign');
  };
  window.addEventListener('message', e => {
    const d = e.data; if (e.source !== window.parent || !d || !d.dark) return;
    if (!d.story) { darkStart(d.dark, d.stage); return; }
    playStory({ bg: 5, badge: '小樽', title: '停電', endHint: '開打', lines: ['「停電了。你爺爺遇到這種時候，還是照打。」', '「他說，聽聲音就知道珠子在哪裡。」'].map(text => ({ who: T(CHAPTER_STORY[5], 'speaker'), face: 'sp5', scene: 15, text })) }, () => darkStart(d.dark, d.stage));
  });
  window.addEventListener('load', () => setTimeout(() => window.parent.postMessage({ darkReady: 1 }, '*'), 600));
  function renderPlay() {''')
pan = 'window.__panTo = ac => { if (!window.__pan || !ac.createStereoPanner) return ac.destination; const p = ac.createStereoPanner(); p.pan.value = window.__pan; p.connect(ac.destination); return p; };\n'
(out / 'game.js').write_text(s, encoding='utf8', newline='\n')
(out / 'dark-play.js').write_text(pan + rd(here / 'dark-play.js'), encoding='utf8', newline='\n')
h = rd(src / 'index.html')
h = re.sub(r'<script[^>]*src="\./(title|report|feedback|feedback-core|net-config)\.js[^>]*></script>', '', h)
h = re.sub(r'<link[^>]*feedback\.css[^>]*>', '', h)
h, n = re.subn(r'<script[^>]*src="\./game\.js[^>]*></script>', '<script src="./dark-play.js"></script><script src="./game.js"></script>', h); assert n == 1
(out / 'game.html').write_text(h, encoding='utf8', newline='\n')
p = rd(here / 'dark-play.html')
css = re.search(r'<style>.*?</style>', p, re.S).group(0)
(out / 'index.html').write_text('''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>摸黑打・試玩</title>
<meta name="claude:search" content="彈珠台的摸黑玩法試玩頁。盤面全黑，珠子撞到釘子才亮，可以切換三種亮法和三張盤面。昭和風彈珠台遊戲，手機直向操作。">
''' + css + '''
</head>
<body>
<div class="bar" id="m"></div><div class="bar" id="s"></div><iframe id="f" title="試玩" src="./game.html" allow="autoplay"></iframe>
<script>
const MODES = [['開燈', '開燈'], ['A', 'A 撞到才亮'], ['B', 'B 亮過留影'], ['C', 'C 珠子提燈']], STAGES = [[15, '小樽'], [21, '淺草'], [24, '銀座']];
let mode = 'A', stage = 15, ready = false;
const $ = i => document.getElementById(i);
const send = story => { if (ready) $('f').contentWindow.postMessage({ dark: mode, stage, story }, '*'); };
const put = (el, text, on, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.className = on ? 'on' : ''; b.onclick = fn; el.appendChild(b); };
function build() {
  $('m').innerHTML = $('s').innerHTML = '';
  MODES.forEach(([id, n]) => put($('m'), n, id === mode, () => { mode = id; build(); send(); }));
  STAGES.forEach(([id, n]) => put($('s'), n, id === stage, () => { stage = id; build(); send(); }));
  put($('s'), '看劇情', false, () => { mode = 'A'; stage = 15; build(); send(1); });
}
build();
window.addEventListener('message', e => { if (e.source === $('f').contentWindow && e.data && e.data.darkReady && !ready) { ready = true; send(); } });
</script>
</body>
</html>
''', encoding='utf8', newline='\n')
for f in ['save-guard.js', 'portraits.js', 'story-art.js', 'style.css', 'fonts.css']: shutil.copy(src / f, out / f)
for f in list(src.glob('vista_*.webp')): shutil.copy(f, out / f.name)
for f in (src / 'fonts').glob('*.woff2'): shutil.copy(f, out / 'fonts' / f.name)
