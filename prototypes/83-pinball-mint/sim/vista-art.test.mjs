// 會動的主頁與選關風景：node sim/vista-art.test.mjs
// 十區、挑戰、道場都錄得起來、都有東西在動、兩分鐘內沒有算出壞座標；遊戲晚點才下載它，載不到不影響主頁
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let bad = 0, wrong = 0, moves = '';
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const num = (...a) => { if (!a.every(Number.isFinite)) wrong += 1; };
globalThis.window = globalThis; globalThis.devicePixelRatio = 1;
globalThis.matchMedia = () => ({ matches: false });
globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {};
globalThis.Path2D = class { moveTo(...a) { num(...a); } lineTo(...a) { num(...a); } closePath() {} };
const note = (...a) => { num(...a); moves += a.map(v => v.toFixed(2)).join() + ';'; };
const ctx = () => ({ setTransform: num, translate: note, rotate: note, scale: note, transform: note, moveTo: note, lineTo: note, arc: num, ellipse: note, beginPath() {}, closePath() {}, fill() {}, fillRect: num, drawImage() {}, save() {}, restore() {}, rect: num, clip() {} });
const canvas = () => { const c = ctx(); return { width: 0, height: 0, clientWidth: 304, clientHeight: 240, isConnected: true, addEventListener() {}, getContext: () => c }; };
globalThis.document = { createElement: canvas };
(0, eval)(read('vista-art.js'));
for (const id of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'challenge', 'dojo']) {
  const seen = new Set(); wrong = 0;
  for (let t = 0; t <= 120; t += 1.7) { moves = ''; VISTA.live(canvas(), id, 50).still(t); seen.add(moves); }
  ok(seen.size > 60 && !wrong, `${typeof id === 'number' ? `第 ${id + 1} 區` : id}：${seen.size} 個時間點畫面都不同，壞座標 ${wrong}`);
}
const G = read('game.js'), H = read('index.html');
ok(!/vista-art/.test(H) && /vista-art\.js\?v=\d+/.test(G), '開場不下載，進主頁後才載');
ok((G.match(/startVistaLive\(/g) || []).length === 5, '主頁、選關、挑戰、道場都接上');
ok(/if \(vistaLive\) \{ vistaLive\.stop\(\)/.test(G), '離開主頁會停');
process.exit(bad ? 1 : 0);
