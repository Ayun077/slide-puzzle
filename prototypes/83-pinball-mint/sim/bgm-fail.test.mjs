// 唱片下載失敗不能改放合成配樂（2027-01-01：隨機播放跑出奇怪的音樂）
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const s = readFileSync(new URL('../game.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const from = s.indexOf("deck.addEventListener('error'"), err = s.slice(from, s.indexOf('function switchBgmTo', from));
assert.ok(from > 0 && !/'synth'/.test(err) && /bgmRetry/.test(err), '下載失敗要重抓，不能切到合成');
assert.ok(s.includes("if (!save.settings.bgm || bgmSourceMode !== 'synth') return;"), '還在下載時合成配樂不能出聲');
const n = s.split("bgmSourceMode = 'synth'").length - 1, guarded = (s.match(/if \(bgmSynthOnly\(\)\) \{[^}]*?bgmSourceMode = 'synth'/g) || []).length;
assert.equal(n, guarded, '只有「跟手機音樂並存」模式能用合成配樂');
const on = s.slice(s.indexOf('function shuffleOn()'), s.indexOf('let bgmIdle'));
assert.ok(!/1 - |bgmActiveIdx =|switchBgmTo/.test(on) && !s.includes('switchBgmTo(shuffleNext())'), '隨機換歌要用同一個播放器，換到另一個在 iPhone 會被擋');
assert.ok(/setInterval\(bgmWatch/.test(s), '卡住時要有人接下去');
assert.ok(/URL\.createObjectURL\(b\)/.test(s) && /bgmFetchNext\(\)/.test(s), '下一張要先整首抓好');
assert.ok(/bgmIdle >= 2\) \{ bgmIdle = 0; bgmRevive\(\)/.test(s) && /setActionHandler\('pause', \(\) => \{ bgmHeld = true/.test(s), '被別的聲音打斷要自己接回來，玩家按的暫停不算');
console.log('唱片下載失敗：通過');
