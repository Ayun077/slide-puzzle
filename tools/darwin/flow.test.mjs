// 達爾文牌冊的流程測試。用法：node tools/darwin/flow.test.mjs（verify_game.mjs 達爾文 會自動跑）
//   1. 主線：新玩家從抽牌進場玩起；78 題從頭解到尾，不重複、不跳題，「換你排牌」該出現就出現
//   2. 返回：每個畫面按左上箭頭和手機返回鍵都只退一層，不會離開遊戲
//   3. 每日解題：當天的牌不可以變、26 天不重複、做到一半重開接得回來、跨日、連續天數、號外
//   4. 換你排牌：13 題排對、排錯、跳過
// 日期是假的（localStorage.__now），所以能跨日。放在遊戲資料夾外，才不會被打包上線。
import { load, play, size } from './browser.mjs';

// 已經公佈過的牌：改了 three-run.js 的 cardsOf 或牌的順序，這裡就會不一樣，玩家當天的牌會跳掉
const DEALT = {
  '2027-01-02': 's04_elevator_crawl:逆 s09_train_surfing:正 cinder_block:正',
  '2027-01-03': 's05_jet_intake_hat:逆 s10_woodchipper_bar:正 p07_roof_sofa:正',
  '2027-01-04': 's01_gun_hammer:逆 glass_window:正 p19_drill_shell:正',
  '2027-02-27': 'giant_catfish:正 last_pillar:正 x03_channel:正',
  '2027-07-15': 'c07_septic_phone:逆 s14_nohands_moto:正 jato_rocket_car:逆',
  '2028-02-29': 'p05_train_roof_fare:正 vending_shake:逆 desert_cactus:逆',
};

const PRELOAD = `
  const __slow = window.setTimeout; window.setTimeout = (f, ms, ...a) => __slow(f, (ms || 0) / 20, ...a);
  const __Date = Date;
  const __now = () => { try { const s = localStorage.getItem('__now'); return s ? __Date.parse(s) : __Date.now(); } catch { return __Date.now(); } };
  window.Date = class extends __Date { constructor(...a) { a.length ? super(...a) : super(__now()); } static now() { return __now(); } };`;

// 以下在遊戲頁面裡執行
function inPage() {
  const style = document.createElement('style');
  style.textContent = '*, *::before, *::after { animation-duration: 1ms !important; animation-delay: 0s !important; transition: none !important; }';
  document.head.append(style);
  const pause = ms => new Promise(r => __slow(r, ms));
  const seen = el => Boolean(el && el.offsetParent !== null && !el.closest('.hidden'));
  const buttons = () => [...document.querySelectorAll('button')].filter(b => seen(b) && !b.disabled);
  async function until(f, what) {
    for (let i = 0; i < 150; i++) { const r = f(); if (r) return r; await pause(20); }
    throw new Error(`等不到：${what}（畫面 ${state.activeView}）`);
  }
  async function tap(target) {
    const el = typeof target === 'string' ? await until(() => buttons().find(b => b.textContent.includes(target)), `按鈕「${target}」`) : target;
    el.click();
    await pause(30);
  }
  const at = name => until(() => state.activeView === name, `${name} 畫面`);
  const now = s => localStorage.setItem('__now', s);
  const run = () => JSON.parse(localStorage.getItem('darwin_almanac_v1_run'));
  const days = () => JSON.parse(localStorage.getItem('darwin_almanac_v1_run_days') || '{}');

  // 解現在桌上這一題，回傳是哪一案
  async function solve(right = true) {
    await at('reading');
    for (const c of document.querySelectorAll('.rd-card')) c.click();
    const ids = [...document.querySelectorAll('.rd-person')].map(p => p.dataset.id);
    const names = [...document.querySelectorAll('.rd-card b')].map(b => b.textContent.replace('・逆位', '')).join();
    const r = READINGS.find(q => q.people.every(p => ids.includes(p[0])) && q.cards.map(c => getSuitCards(c[0])[c[1]].name).join() === names);
    if (!r) throw new Error(`桌上的題目對不到資料：${names}`);
    const answer = r.people[0][0];
    const pick = right ? answer : ids.find(i => i !== answer);
    await pause(360); // 遊戲會擋 350 毫秒內的連點
    const person = document.querySelector(`.rd-person[data-id="${pick}"]`);
    if (!person.classList.contains('is-front')) { person.click(); await pause(360); }
    await tap('就是他');
    const stamp = document.querySelector('.rd-result .rubber-stamp')?.textContent;
    if (stamp !== (right ? '解對了' : '解錯了')) throw new Error(`${answer} 應該蓋「${right ? '解對了' : '解錯了'}」，蓋的是「${stamp}」`);
    await pause(360);
    return answer;
  }
  // 走完現場兩步；hits＝要猜中幾步
  async function act(hits) {
    await at('play');
    const { truth } = NINE_CASES[state.currentCaseId];
    await walk([0, 1].map(s => s < hits ? truth[s] : (truth[s] + 1) % 3));
  }
  // 照指定的兩步走到結局
  async function walk(path) {
    await at('play');
    const { steps } = NINE_CASES[state.currentCaseId];
    for (const s of [0, 1]) {
      const label = steps[`step${s + 1}`].options[path[s]];
      const btn = await until(() => state.ninePath.length === s && buttons().find(b => b.matches('.choice-btn') && b.querySelector('.choice-main').textContent === label), `選項「${label}」`);
      btn.click();
    }
    await at('ending');
    await pause(30);
  }
  // 每日：翻第 i 張、進場、走完
  async function daily(i, hits) {
    await at('home');
    dom.drawFan.children[i].click();
    await tap('進入歷史現場');
    await act(hits);
  }
  const openDaily = async () => { Reading.enter(); await at('reading'); Run.open(); await pause(40); };
  const text = sel => document.querySelector(sel)?.innerText || '';
  const shows = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
  window.T = { pause, buttons, until, tap, at, now, run, days, solve, act, walk, daily, openDaily, text, shows };
}

await play({ screen: [375, 812], scripts: [PRELOAD] }, async ({ tabs: [tab], base, ng }) => {
  // 換一份存檔重開。keep＝不清存檔；save＝先寫進去的存檔
  async function open({ keep = false, save = {}, query = '' } = {}) {
    await tab.run(`${keep ? '' : 'localStorage.clear(); sessionStorage.clear();'} Object.entries(${JSON.stringify(save)}).forEach(([k, v]) => localStorage.setItem(k, v)); 1`);
    await load(tab, `${base}?t=${++opened}${query}`);
    await tab.run(`(${inPage})()`);
  }
  let opened = 0;
  // 在頁面裡跑一段；回傳的每一句都是一項沒過
  async function check(name, body, ...args) {
    try { (await tab.run(`(${body})(...${JSON.stringify(args)})`) || []).forEach(b => ng(`${name}：${b}`)); }
    catch (e) { ng(`${name}：${e.message.split('\n')[0]}`); }
  }
  const P = 'darwin_almanac_v1_';
  const OLD = { [`${P}run_taught`]: 'goal,turn,bottom,daily,truth', [`${P}run_best`]: '3', [`${P}run_days`]: '{"2026-01-01":3}' }; // 玩過的人

  // ---- 1. 主線 ----
  await open();
  await check('新玩家', async () => {
    const bad = [];
    await T.tap('抽牌進場');
    await T.at('reading');
    if (!document.querySelector('.rd-card .pen')) bad.push('第一張牌沒有用紅筆圈');
    for (let n = 1; n <= 3; n++) {
      if (document.querySelector('.rd-daily')) bad.push(`才解 ${n - 1} 題，日曆就出現了`);
      await T.solve(n !== 2);
      await T.tap('猜他怎麼做');
      await T.act(n === 1 ? 2 : 0);
      if (n === 1 && !T.buttons().some(b => b.textContent.includes('把牌轉正'))) bad.push('猜中兩步之後沒有「把牌轉正」');
      if (n !== 1 && !T.buttons().some(b => b.textContent.includes('再猜一次'))) bad.push('沒猜中時沒有「再猜一次」');
      await T.tap('再解一題');
      await T.at('reading');
    }
    if (!document.querySelector('.rd-daily .pen')) bad.push('解過三題，日曆沒有出現或沒有圈');
    await T.tap('每日解題');
    await T.at('home');
    if (!document.querySelector('.draw-card > .pen')) bad.push('第一次進每日，牌沒有圈');
    if (Object.values(T.run().faces).includes('upright')) bad.push('還沒學過轉牌的人，每日發了正位');
    return bad;
  });

  await open();
  await tab.run("window.order = []; window.lays = []; T.tap('抽牌進場')");
  for (const from of [1, 27, 53]) await check(`78 題（第 ${from} 題起）`, async from => { // 一次跑完會超過一分鐘
    for (let n = from; n < from + 26; n++) {
      order.push(await T.solve());
      if (n < 78) await T.tap('再解一題');
      if (state.activeView === 'lay') { lays.push(n); await T.pause(360); await T.tap('跳過'); await T.at('reading'); }
    }
  }, from);
  await check('78 題', async () => {
    const bad = [];
    if (new Set(order).size !== 78) bad.push(`只出現 ${new Set(order).size} 案，有重複的`);
    const want = READINGS.map(r => r.people[0][0]);
    if (order.join() !== want.join()) bad.push('沒有照順序出題');
    if (lays.join() !== '10,15,20,25,30,35,40,45,50,55,60,65,70') bad.push(`換你排牌出現在第 ${lays} 題之後`);
    await T.tap('從頭再解');
    if (state.activeView === 'lay') return [...bad, '78 題解完又出現換你排牌'];
    if (await T.solve() !== want[0]) bad.push('全部解完再來，不是從第一題開始');
    return bad;
  });
  console.log('主線：新玩家前三題、78 題從頭到尾都解過');

  // ---- 2. 返回 ----
  const BACK = [
    ['解牌', 'intro', async () => {}],
    ['現場', 'reading', async () => { await T.solve(); await T.tap('猜他怎麼做'); await T.at('play'); }],
    ['第二步', 'reading', async () => { await T.solve(); await T.tap('猜他怎麼做'); await T.at('play'); T.buttons().find(b => b.matches('.choice-btn')).click(); await T.until(() => state.ninePath.length === 1, '第二步'); }],
    ['結局', 'reading', async () => { await T.solve(); await T.tap('猜他怎麼做'); await T.act(0); }],
    ['轉正', 'ending', async () => { await T.solve(); await T.tap('猜他怎麼做'); await T.act(2); await T.tap('把牌轉正'); await T.until(() => Turn.isOpen(), '轉正'); }],
    ['牌冊', 'reading', async () => { document.getElementById('openAlmanacBtn').click(); await T.at('almanac'); }],
    ['放大的牌', 'almanac', async () => { document.getElementById('openAlmanacBtn').click(); await T.at('almanac'); document.querySelector('.cell').click(); await T.until(() => !dom.almanacModal.classList.contains('hidden'), '放大的牌'); }],
    ['每日桌面', 'reading', async () => { await T.openDaily(); await T.at('home'); }],
    ['每日現場', 'home', async () => { await T.openDaily(); dom.drawFan.children[0].click(); await T.tap('進入歷史現場'); await T.at('play'); }],
    ['號外', 'reading', async () => { await T.openDaily(); for (let i = 0; i < 3; i++) { await T.daily(i, 0); await T.tap(i < 2 ? '下一張' : '看今天的號外'); } await T.at('edition'); }],
  ];
  for (const how of ['左上箭頭', '返回鍵']) for (const [name, want, go] of BACK) {
    if (how === '左上箭頭' && name === '轉正') continue; // 轉正時頁首被整頁蓋住，按不到
    await open({ save: { ...OLD, __now: '2027-03-05T12:00:00' } });
    await check(`${how}・${name}`, `async (how, name, want) => {
      await T.tap('抽牌進場');
      await T.at('reading');
      await (${go})();
      const arrow = document.querySelector('#topBar .back-link');
      const r = arrow.getBoundingClientRect();
      const page = location.href;
      if (how === '左上箭頭') {
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); // 點得到什麼就點什麼；放大的牌蓋在上面，點旁邊會收起來
        if (hit !== arrow && name !== '放大的牌') return ['箭頭被蓋住，按不到'];
        hit.click();
      } else history.back();
      await T.pause(150);
      if (location.href !== page) return ['離開遊戲了'];
      if (state.activeView !== want) return ['退到 ' + state.activeView + '，應該是 ' + want];
      if (Turn.isOpen() || !dom.almanacModal.classList.contains('hidden')) return ['蓋在上面的東西沒有收起來'];
      if (want !== 'intro' && !(history.state && history.state.inGame)) return ['再按一次返回鍵會直接離開遊戲'];
    }`, how, name, want);
  }
  console.log(`返回：${BACK.length} 個畫面，箭頭和返回鍵都按過`);

  // ---- 3. 每日解題 ----
  await open({ save: OLD });
  await check('當天的牌', async dealt => {
    const bad = [];
    const deal = day => { T.now(`${day}T12:00:00`); Run.open(); const r = T.run(); return r.ids.map(id => `${id}:${r.faces[id] === 'upright' ? '正' : '逆'}`).join(' '); };
    for (const [day, want] of Object.entries(dealt)) {
      const got = deal(day);
      if (got !== want) bad.push(`${day} 的牌變成 ${got}，原本是 ${want}`);
    }
    // 從一輪的第一天起 26 天
    const start = Math.ceil(Date.parse('2027-01-02') / 86400000 / 26) * 26;
    const all = [...Array(26).keys()].flatMap(i => { deal(new Date((start + i) * 86400000).toISOString().slice(0, 10)); return T.run().ids; });
    if (new Set(all).size !== 78) bad.push(`26 天只出現 ${new Set(all).size} 案，應該 78 案各一次`);
    return bad;
  }, DEALT);

  // 一天做到一半：每一步都重開一次
  const day1 = '2027-02-27';
  await open({ save: { ...OLD, __now: `${day1}T09:00:00` } });
  await check('每日第一張', async () => {
    const bad = [];
    await T.openDaily();
    if (document.querySelector('.draw-card > .pen')) bad.push('玩過的人還在圈牌');
    for (const id of T.run().ids) if (T.run().faces[id] === 'upright') { Run.open(); dom.drawFan.children[T.run().ids.indexOf(id)].click(); await T.tap('轉牌'); } // 都轉成逆位，才好控制猜中幾步
    const id = T.run().ids[0];
    dom.drawFan.children[0].click();
    await T.pause(50);
    if (dom.prophecyText.textContent !== Reading.whoOf(id)) bad.push(`翻開 ${id} 寫的是「${dom.prophecyText.textContent}」`);
    await T.tap('進入歷史現場');
    await T.act(2);
    if (T.buttons().some(b => /再猜一次|把牌轉正/.test(b.textContent))) bad.push('每日可以重猜或轉正');
    return bad;
  });
  await open({ keep: true });
  await check('重開接第二張', async () => {
    const bad = [];
    const before = T.run();
    await T.openDaily();
    await T.at('home');
    if (T.run().done.length !== 1 || T.run().ids.join() !== before.ids.join()) bad.push('做完的第一張不見了');
    if (!T.run().bottom) bad.push('全中之後沒有牌底');
    dom.drawFan.children[0].click();
    await T.pause(50);
    if (state.selectedDrawCaseId) bad.push('解過的牌還能再翻');
    await T.tap(document.querySelector('.run-bottom'));
    const said = T.text('.slip-veil');
    if (!said.includes(Reading.whoOf(before.bottom.id))) bad.push('牌底沒有寫是誰');
    await T.tap('換一張進來');
    if (T.run().ids[1] !== before.bottom.id || T.run().bottom) bad.push('牌底沒有換進來');
    if (T.run().faces[before.bottom.id] === 'upright') await T.tap('轉牌');
    await T.tap('進入歷史現場');
    await T.act(0);
    await T.tap('下一張');
    dom.drawFan.children[2].click();
    await T.pause(50);
    if (document.querySelector('.run-turn')) bad.push('上一張沒中，這張還能轉');
    await T.tap('進入歷史現場');
    await T.act(1);
    await T.tap('看今天的號外');
    await T.at('edition');
    if (T.days()['2027-02-27'] !== 3) bad.push(`記成 ${T.days()['2027-02-27']} 步，應該 3 步`);
    const page = T.text('#editionView');
    if (!page.includes('2 月 27 日') || !page.includes('三步')) bad.push('號外的日期或步數不對');
    if (page.includes('連續')) bad.push('才一天就寫連續');
    for (const d of T.run().done) { const t = ENDINGS[getCaseById(d.id).endingIds[0]].title; if (!page.includes(t)) bad.push(`號外少了 ${t}`); }
    const shared = Run.shareText();
    T.run().done.forEach(d => [ENDINGS[getCaseById(d.id).endingIds[0]].title, d.title].filter(t => shared.split('\n').slice(2).join('\n').includes(t)).forEach(t => bad.push(`分享文字透露 ${d.id} 的結局「${t}」`)));
    if (!T.run().done.every(d => shared.includes('●'.repeat(d.score) + '○'.repeat(2 - d.score) + '　' + Reading.whoOf(d.id)))) bad.push('分享文字沒有寫三個人和各中幾步');
    if (!shared.includes('/?today')) bad.push('分享的網址不會直接到今天的三張');
    return bad;
  });
  await open({ keep: true });
  await check('同一天再點日曆', async () => {
    await T.openDaily();
    return state.activeView === 'edition' ? [] : [`看到 ${state.activeView}，應該是今天的號外`];
  });
  await open();
  await check('左上箭頭', async () => {
    // 發佈程式會藏起所有連到大廳的連結，箭頭不能用那個網址，不然上線後會消失
    const style = document.createElement('style');
    style.textContent = 'a[href="../index.html"] { display: none !important; }';
    document.head.append(style);
    await T.tap('抽牌進場');
    await T.at('reading');
    return T.shows(document.querySelector('#topBar .back-link')) ? [] : ['上線後看不到箭頭'];
  });
  // 結局分享圖的連結：圖上已經有下場，所以直接從轉正開始
  const guest = async () => {
    const bad = [];
    const stage = document.querySelector('.turn-stage');
    await T.tap('抽牌進場');
    await T.until(() => T.shows(stage.querySelector('.ticket') || stage), '轉正的牌');
    document.querySelector('#topBar .back-link').click(); // 退一步是解牌，不是離開
    await T.at('reading');
    if (!stage.classList.contains('hidden')) bad.push('退一步，牌還蓋在上面');
    await T.pause(1000); // 進場動畫放完以前，遊戲不收第二次「抽牌進場」
    renderIntro();
    await T.tap('抽牌進場');
    await T.at('reading');
    if (!stage.classList.contains('hidden')) bad.push('退掉之後又跳出來一次');
    return bad;
  };
  await open({ query: '&case=x04_king' });
  await check('朋友從結局圖點進來・退回', guest);
  await open({ query: '&case=x04_king' });
  await check('朋友從結局圖點進來・走完', async () => {
    const bad = [];
    await T.tap('抽牌進場');
    await T.tap('換你走一次');
    await T.at('play');
    if (state.currentCaseId !== 'x04_king' || state.nineFace !== 'upright') bad.push('不是那張牌的正位');
    const [a, b] = NINE_CASES.x04_king.endings.flatMap((row, i) => row.map((e, j) => e && e.alive && [i, j])).find(Boolean);
    await T.walk([a, b]);
    if (!state.uprights.has('x04_king')) bad.push('走通了沒有收到正位');
    if (state.unlocked.size) bad.push('沒猜過就收錄了真相');
    document.getElementById('endingHomeBtn').click();
    await T.at('reading');
    return bad;
  });
  for (const [name, query, keep] of [['走通過再點一次', '&case=x04_king', true], ['網址亂打', '&case=no_such', false], ['網址空的', '&case=', false]]) {
    await open({ query, keep });
    await check(`朋友從結局圖點進來・${name}`, async () => {
      await T.tap('抽牌進場');
      await T.at('reading');
      return document.querySelector('.turn-stage').classList.contains('hidden') ? [] : ['不該翻開轉正的牌'];
    });
  }
  await open();
  await check('結局分享的文字', async () => {
    let sent;
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { sent = d; } });
    const bad = [];
    for (const id of Object.keys(NINE_CASES).filter((k) => getCaseById(k))) {
      if (!hasFaces(id)) bad.push(`${id} 沒有正位，連結會接不上`);
    }
    await DarwinShareCard.shareOrDownload(getCaseById('x04_king'), ENDINGS[getCaseById('x04_king').endingIds[0]], 'zh');
    if (!/換你走一次：https:\S+\/\?case=x04_king$/.test(sent.text)) bad.push(`文字是「${sent.text}」`);
    return bad;
  });
  await open({ query: '&today', save: { __now: '2027-03-05T12:00:00' } });
  await check('朋友從分享點進來', async () => {
    const bad = [];
    await T.tap('抽牌進場');
    await T.at('home');
    if (T.run().day !== '2027-03-05') bad.push('不是今天的牌');
    document.querySelector('#topBar .back-link').click();
    await T.at('reading');
    await T.tap('每日解題'); // 退出去還要找得到回來的路
    for (const i of [0, 1, 2]) { await T.daily(i, 0); await T.tap(i < 2 ? '下一張' : '看今天的號外'); }
    await T.tap('回去解牌');
    await T.at('reading');
    renderIntro();
    await T.tap('抽牌進場');
    await T.at('reading'); // 今天解完了，再進場就是解牌
    return bad;
  });
  await open({ keep: true, save: { __now: '2027-02-27T20:00:00' } });
  await tab.run(`localStorage.setItem('${P}run_days', '{"2027-02-27":3}')`);
  await open({ keep: true });
  // 隔天、跨月、斷一天
  const finish = async (day, month, streak) => {
    const bad = [];
    T.now(`${day}T00:01:00`);
    await T.openDaily();
    await T.at('home');
    if (T.run().day !== day || T.run().done.length) bad.push('沒有換成今天的牌');
    for (let i = 0; i < 3; i++) { await T.daily(i, 0); await T.tap(i < 2 ? '下一張' : '看今天的號外'); }
    await T.at('edition');
    const page = T.text('#editionView');
    if (!page.includes(month)) bad.push(`號外沒有寫 ${month}`);
    const got = Number(page.match(/連續 (\d+) 天/)?.[1] || 1);
    if (got !== streak) bad.push(`連續 ${got} 天，應該 ${streak}`);
    return bad;
  };
  for (const [day, month, streak] of [['2027-02-28', '2 月 28 日', 2], ['2027-03-01', '3 月 1 日', 3], ['2027-03-03', '3 月 3 日', 1], ['2027-12-31', '12 月 31 日', 1], ['2028-01-01', '1 月 1 日', 2]]) await check(`跨日 ${day}`, finish, day, month, streak);

  await open({ save: { ...OLD, __now: '2027-04-10T23:50:00' } });
  await check('玩到過半夜', async () => {
    const bad = [];
    await T.openDaily();
    await T.daily(0, 0);
    T.now('2027-04-11T00:05:00');
    await T.tap('下一張');
    await T.daily(1, 0);
    await T.tap('下一張');
    await T.daily(2, 0);
    await T.tap('看今天的號外');
    await T.at('edition');
    if (T.days()['2027-04-10'] === undefined || T.days()['2027-04-11'] !== undefined) bad.push('應該算昨天那一天的');
    if (!T.text('#editionView').includes('4 月 10 日')) bad.push('號外的日期不是 4 月 10 日');
    await T.openDaily();
    await T.at('home');
    if (T.run().day !== '2027-04-11') bad.push('過了半夜，日曆沒有給新的牌');
    return bad;
  });
  await check('昨天沒玩完', async () => {
    await T.daily(0, 0);
    T.now('2027-04-12T08:00:00');
    await T.openDaily();
    return T.run().day === '2027-04-12' && !T.run().done.length ? [] : ['昨天沒玩完的還留著'];
  });
  console.log(`每日：${Object.keys(DEALT).length} 天的牌沒變，跨日、跨月、跨年、斷掉、過半夜都玩過`);

  // ---- 4. 換你排牌 ----
  await open({ query: '&lay=1' });
  await check('換你排牌', async () => {
    const bad = [];
    await T.tap('抽牌進場');
    for (let n = 1; n <= 13; n++) {
      await T.at('lay');
      const who = T.text('.lay-who p');
      const r = READINGS.find(q => q.people[0][1] === who);
      const right = n % 2 === 1; // 一題排對、一題排錯
      for (const i of [0, 1, 2]) {
        const pair = [...document.querySelectorAll(`.lay-card[data-i="${i}"]`)];
        const his = pair.filter(c => c.querySelector('em').textContent === r.cards[i][2]);
        if (his.length !== 1) { bad.push(`第 ${n} 題第 ${i + 1} 格分不出哪張是他的`); continue; }
        (right ? his[0] : pair.find(c => c !== his[0])).click();
      }
      await T.pause(360);
      await T.tap('就這三張');
      if (T.text('#layView').includes('排對了') !== right) bad.push(`第 ${n} 題${right ? '排對卻' : '排錯卻'}判錯`);
      await T.pause(360);
      if (!right) { await T.tap('看答案'); await T.pause(360); }
      await T.tap('再解一題');
    }
    await T.at('reading');
    return bad;
  });
  console.log('換你排牌：13 題都排過');

  // ---- 5. 兩種螢幕的版面 ----
  for (const wh of [[375, 812], [320, 568]]) {
    await size(tab, wh);
    await open({ save: { ...OLD, __now: '2027-03-05T12:00:00' } });
    await check(`版面 ${wh.join('x')}`, async () => {
      const bad = [];
      const fit = (name, ...labels) => {
        if (document.documentElement.scrollWidth > innerWidth) bad.push(`${name}左右超出`);
        labels.forEach(t => { const b = T.buttons().find(x => x.textContent.includes(t)); if (!b || !T.shows(b)) bad.push(`${name}的「${t}」不在畫面裡`); });
      };
      await T.tap('抽牌進場');
      await T.at('reading');
      fit('解牌', '每日解題');
      await T.solve();
      fit('解完', '猜他怎麼做', '再解一題');
      await T.openDaily();
      dom.drawFan.children[0].click();
      await T.pause(50);
      fit('每日翻牌', '進入歷史現場');
      const line = parseFloat(getComputedStyle(dom.prophecyText).lineHeight);
      READINGS.forEach(r => { dom.prophecyText.textContent = Reading.whoOf(r.people[0][0]); if (dom.prophecyText.offsetHeight > line * 1.5) bad.push(`「${dom.prophecyText.textContent}」超過一行`); });
      await T.tap('進入歷史現場');
      await T.act(0);
      await T.tap('下一張');
      for (const i of [1, 2]) { await T.daily(i, 0); await T.tap(i < 2 ? '下一張' : '看今天的號外'); }
      await T.at('edition');
      fit('號外');
      await T.tap('回去解牌');
      return bad;
    });
  }
  console.log('版面：兩種螢幕量過');
});
