// 序章動畫：字幕對得上、聲音都有、長度不超過、載不到時退回文字版
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), GAME = read('game.js');
const box = { window: {}, document: { createElement: () => ({ getContext: () => ({}) }) }, Math, Map };
vm.runInNewContext(read('film.js'), box);
const F = box.window.SHOWA_FILM, api = loadShowaHeadless(GAME, read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 0, storySeen: { prologue: 1 } } });
const L = api.STORY_PROLOGUE;
assert.ok(F.TOTAL <= 33, `動畫 ${F.TOTAL} 秒，太長`);
assert.deepEqual([...new Set(F.SHOTS.map(s => s.line))], [...L.keys()].map(i => i), '字幕照順序，每一句都用到');
assert.equal(F.SHOTS[0].line, 0, '第一個鏡頭就有字');
assert.ok(F.SHOTS.at(-1).delay > 0 && L.at(-1).whoZh, '最後一鏡是老闆說話');
for (const s of F.SHOTS) for (const [t, name] of s.hit) { assert.ok(t < s.len, '聲音在鏡頭裡面'); assert.ok(F.HIT[name] || ['bell', 'taiko'].includes(name), `沒有 ${name} 這個聲音`); }
assert.match(GAME, /if \(!F\) \{ filmStop\(\); playStory\(opts, onDone\)/, '載不到就用文字版');
assert.doesNotMatch(read('index.html'), /film\.js/, '開場不載動畫');
console.log(`序章動畫檢查通過：${F.SHOTS.length} 個鏡頭、${F.TOTAL.toFixed(1)} 秒`);
// 打贏社長後的預告
F.use('past');
const Q = api.STORY_PAST;
assert.ok(F.TOTAL <= 20, `預告 ${F.TOTAL} 秒，太長`);
assert.deepEqual([...F.SHOTS.map(s => s.line)], [...Q.keys()], '預告一個鏡頭一句');
assert.ok(F.SHOTS.at(-1).delay > 0 && Q.at(-1).whoZh, '預告最後一鏡是爺爺說話');
for (const s of F.SHOTS) for (const [t, name] of s.hit) { assert.ok(t < s.len, '聲音在鏡頭裡面'); assert.ok(F.HIT[name] || ['bell', 'taiko'].includes(name), `沒有 ${name} 這個聲音`); }
F.use(); assert.equal(F.SHOTS.length, 11, '播完要換回序章');
console.log(`預告動畫檢查通過：${Q.length} 個鏡頭`);
