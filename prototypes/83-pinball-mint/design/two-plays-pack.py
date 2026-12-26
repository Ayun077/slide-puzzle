# 把兩個玩法的試玩打包成手機可開的獨立資料夾：python two-plays-pack.py <輸出資料夾>（只在輸出的副本裡改，正式遊戲不動）
import re, sys, shutil, pathlib
here = pathlib.Path(__file__).resolve().parent; src = here.parent; out = pathlib.Path(sys.argv[1]); (out / 'fonts').mkdir(parents=True, exist_ok=True)
rd = lambda p: p.read_text(encoding='utf8').replace('\r\n', '\n')
s = rd(src / 'game.js')
def swap(a, b):
    global s
    assert s.count(a) == 1, '遊戲改過了，找不到：' + a[:60]
    s = s.replace(a, b)
swap("const FULL_TEST = /[?&]full=1(&|$)/.test(location.search || '');", 'const FULL_TEST = !globalThis.__SHOWA_HEADLESS;')
swap("'pinball_mint_showa_fulltest' :", "'pinball_mint_two_plays' :")
swap('  function renderPlay() {', rd(here / 'two-plays.js') + '\n  function renderPlay() {')
swap("      if (drawerHint.dataset.k !== html) { drawerHint.dataset.k = html; drawerHint.innerHTML = html; }\n", "      if (run.duo && !Object.values(inv).some(n => n > 0)) duoHint(); else if (drawerHint.dataset.k !== html) { drawerHint.dataset.k = html; drawerHint.innerHTML = html; }\n")
swap("L('全滿測試', '全開放テスト', 'MAXED TEST')", "'試玩'")
swap("  function finishRun(won) {\n", "  function finishRun(won) {\n    if (run.duo) { duoEnd(won); return; }\n")
swap("  function startStage(stageId, mode = 'campaign', forceCoach = false, opts = {}) {\n", "  function startStage(stageId, mode = 'campaign', forceCoach = false, opts = {}) {\n    if (duoId && !opts.duo) { duoStart(duoId); return; }\n")
swap("    if (!run || run.gameOver || run.dropsLeft <= 0 || !draftModal.classList.contains('hidden')) return;\n    partIntroHide();", "    if (!run || run.gameOver || run.dropsLeft <= 0 || !draftModal.classList.contains('hidden')) return;\n    if (run.duo && !duoMayFire()) return;\n    partIntroHide();")
swap("    if (!boardEvOn() || run.boardEv) return;", "    if (!boardEvOn() || run.boardEv || run.duo) return;")
swap("{ stepReach(dt); autoFireTick(dt); }", "{ stepReach(dt); autoFireTick(dt); duoTick(raw); }")
swap("    waveVal.title = L(`第 ${run.wave + 1} 波`", "    if (run.duo) duoHud();\n    waveVal.title = L(`第 ${run.wave + 1} 波`")
swap("      startStage, stepPhysics, launchFromPlunger, STAGES,", "      DUO, duoStart, duoTick, duoMayFire, startStage, stepPhysics, launchFromPlunger, STAGES,")
swap("  function renderPlay() {", "  window.__ev = x => eval(x);\n  function renderPlay() {")
(out / 'game.js').write_text(s, encoding='utf8', newline='\n')
h = rd(src / 'index.html')
h = re.sub(r'<script[^>]*src="\./(report|feedback|feedback-core|net-config)\.js[^>]*></script>', '', h)
h = re.sub(r'<link[^>]*feedback\.css[^>]*>', '', h)
h, n = re.subn(r'<button id="titleScreen".*?</button>', '', h); assert n == 1 # 跳過店門口；title.js 要留，木紋是它畫的
(out / 'game.html').write_text(h, encoding='utf8', newline='\n')
(out / 'index.html').write_text(rd(here / 'two-plays.html'), encoding='utf8', newline='\n')
for f in ['title.js', 'save-guard.js', 'portraits.js', 'story-art.js', 'style.css', 'fonts.css']: shutil.copy(src / f, out / f)
for f in src.glob('vista_*.webp'): shutil.copy(f, out / f.name)
for f in (src / 'fonts').glob('*.woff2'): shutil.copy(f, out / 'fonts' / f.name)
