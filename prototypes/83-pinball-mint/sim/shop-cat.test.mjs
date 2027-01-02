// 店貓的東西：價錢、買賣、不重複扣錢、存檔
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const win = {}; new Function('window', read('cat.js'))(win);
const CAT = win.SHOWA_CAT, api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 1300 } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const { save } = api, ids = Object.keys(api.CAT_ITEMS);
ok(ids.length === 5 && ids.every(i => CAT.price[i] > 0 && CAT.BOX[i] && api.CAT_ITEMS[i].length === 3) && Object.keys(CAT.price).length === 5, '五樣都有價錢、範圍、三種語言');
ok(/brush, loop, blob, put \}/.test(read('title.js')), 'title.js 有把貓要用的筆刷交出來');
ok(api.catSave().own.length === 0 && api.catSave().on === '', '一開始什麼都沒有');
api.catUse(CAT);
ok(api.catBuy('hachi') && save.gems === 100 && save.cat.on === 'hachi', '買金魚：扣 1,200，直接換上');
ok(api.catBuy('hachi') && save.gems === 100 && save.cat.on === '' && save.cat.own.length === 1, '再按一次是拿走，不會再扣');
ok(!api.catBuy('hako') && save.gems === 100 && !save.cat.own.includes('hako'), '錢不夠：買不成，不會變負的');
ok(!api.catBuy('nope') && save.gems === 100, '沒有這樣東西：不動');
save.gems = 500; ok(api.catBuy('hako') && save.gems === 0 && save.cat.on === 'hako' && save.cat.own.length === 2, '剛好夠也能買，一次只放一樣');
{ // 大小固定（2027-01-02 使用者：「主頁的貓會忽大忽小」）
  const src = read('game.js'), f = src.slice(src.indexOf('  const CAT_FOOT'), src.indexOf('  function catTick()'));
  const rc = (l, t, r, b) => ({ left: l, top: t, right: r, bottom: b, width: r - l, height: b - t }), el = q => ({ getBoundingClientRect: () => q });
  let say = [];
  const seat = new Function('CAT', 'hubView', 'CAT_AVOID', `${f}; return catSeat;`)(CAT, { querySelectorAll: s => (s === 'X' ? [el(rc(95, 150, 260, 230)), el(rc(300, 170, 340, 215))] : say) }, 'X');
  const w = rc(38, 265, 337, 470), b0 = rc(0, 0, 375, 812), all = () => Object.keys(CAT.BOX).map(i => seat(w, b0, i)).filter(Boolean).map(q => q.w);
  const quiet = all(); say = [el(rc(200, 225, 330, 262))]; const talk = all();
  ok(quiet.length === 6 && new Set(quiet.concat(talk)).size === 1, `換哪樣東西、旁邊有沒有人講話，貓都一樣大（${quiet[0]}）`);
}
{ // 散步（2027-01-02）：一趟走完會回到位子，中途不瞬移、不走超過
  const M = CAT.ROAM; let bad2 = '';
  for (const act of M.acts) for (const d of [36, 60, 120]) {
    let last = 0, far = 0, end = 0;
    for (let s = 0; s < 40; s += 0.04) { const q = M.trip(d, act, s); if (!q) { end = s; break; } if (Math.abs(q.x - last) > 4 || q.x < -0.01 || q.x > d + 0.01 || !q.face) bad2 = `${act} ${d} ${s}`; last = q.x; far = Math.max(far, q.x); }
    if (!end || last > 4 || far < d - 2) bad2 = `${act} ${d} 沒走完或沒回來`;
  }
  ok(M.acts.length === 3 && !bad2, `散步三種動作都走得到、回得來 ${bad2}`);
}
delete save.cat; ok(api.catSave().own.length === 0, '舊存檔沒有這一欄也不會壞');
process.exit(bad ? 1 : 0);
