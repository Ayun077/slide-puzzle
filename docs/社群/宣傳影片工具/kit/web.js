// 共用：開一款網頁遊戲、注入 __E（在遊戲閉包內 eval），提供 tap / 錄影
const path = require('path'), fs = require('fs');
exports.boot = async (game, port, opt = {}) => {
  process.env.GAME = game; const { open } = require('./rig');
  const p = await open({ scale: 3, port, patch: { 'game.js': (s) => { const i = s.lastIndexOf('})();'); return s.slice(0, i) + ';window.__E=(x)=>eval(x);' + s.slice(i); } }, ...opt });
  const FPS = opt.fps || 30;
  p.T = async (ms, st = 1000 / 60) => { for (let i = 0; i < ms - 1e-6; i += st) await p.tick(st); };
  p.E = (x) => p.ev(`__E(${JSON.stringify(x)})`);
  p.mouse = (type, x, y) => p.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  p.pos = (sel, k = 0) => p.ev(`(()=>{const e=document.querySelectorAll(${JSON.stringify(sel)})[${k}];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,b.width,b.height]})()`);
  p.tap = async (x, y) => { await p.mouse('mousePressed', x, y); await p.mouse('mouseReleased', x, y); };
  p.tapEl = async (sel, k) => { const b = await p.pos(sel, k); if (!b) throw Error('沒有 ' + sel); await p.tap(b[0], b[1]); return b; };
  // 錄一段：frame(f, t) 在每格之前呼叫，可回傳 'stop'
  p.clip = async (dir, secs, frame, sub = 2) => { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const log = []; const t0 = await p.ev('performance.now()/1000');
    for (let f = 0; f < Math.round(secs * FPS); f++) { const r = await frame(f, f / FPS, log); if (r === 'stop') break; await p.shot(path.join(dir, String(f).padStart(4, '0') + '.jpg'), 93); for (let k = 0; k < sub; k++) await p.tick(1000 / FPS / sub); }
    fs.writeFileSync(dir + '.json', JSON.stringify(log)); const t1 = await p.ev('performance.now()/1000'); (p.clips = p.clips || []).push([dir, t0, t1 + .6]); console.log(path.basename(dir), fs.readdirSync(dir).length, '格'); };
  // 換頁或結束前呼叫：把這一頁錄過的每段音效存成 .f32（48k 立體聲 float）
  p.saveAudio = async () => { for (const [d, a, b] of p.clips || []) fs.writeFileSync(d + '.f32', Buffer.from(await p.ev(`__audio(${a},${b})`), 'base64')); p.clips = []; };
  return p;
};
