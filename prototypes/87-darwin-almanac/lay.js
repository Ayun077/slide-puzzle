// 換你排牌＝主線的插曲（中文）：給一個解過的人，六張牌是他和另一個人的混在一起，三格各挑一張
// 解完 10 題出現第一次，之後每 5 題一次；可以跳過，排錯不影響主線。測試用 ?lay=3 從第三題開始連著玩，不留紀錄
const Lay = (function () {
  // [答案, 混進來的人]，牌和牌義都從 READINGS 拿，所以挑錯的那張本來就在說另一個人。
  // 第 n 題的兩個人都排在主線第 5n＋5 題以前；配對時要念一遍：混進來的每張牌都不能比答案那張更像這個人，同一格也不可以是同一張牌
  const PAIRS = [
    ["p19_drill_shell", "postage_due"],
    ["s12_barrel_peek", "desert_cactus"],
    ["p06_chimney_burglar", "cinder_block"],
    ["c04_train_chicken", "jato_rocket_car"],
    ["bungee_stretch", "s10_woodchipper_bar"],
    ["x05_niagara_barrel", "w10_bathtub_charger"],
    ["p20_tailor_coat", "s07_airbag_seat"],
    ["bulletproof_test", "frozen_lake"],
    ["storm_ritual", "cliff_selfie"],
    ["s14_nohands_moto", "giant_catfish"],
    ["p14_tide_park", "starry_roof"],
    ["s04_elevator_crawl", "last_pillar"],
    ["p10_tank_valve", "p08_scrap_boat"],
  ];
  const FIRST = 10;
  const EVERY = 5;
  const view = document.getElementById("layView");
  let test = Number(new URLSearchParams(location.search).get("lay")); // 測試中的題號，正常玩是 0
  if (!PAIRS[test - 1]) test = 0;
  let pair = null; // 正在排的那一題；null＝沒有在排
  let on = []; // 每格挑了誰的牌：0＝他的，1＝另一個人的
  let phase = "pick"; // pick 挑牌、miss 挑錯（達爾文問話）、done 看答案。只能排一次：每格只有兩張，重排等於用刪去法過關
  let won = false;
  let teach = false; // 還沒排過或跳過任何一題
  let tapped = -Infinity; // 不能從 0 起算，開頁後馬上按的第一下會被當成連點。上次按票根的時間：連點的第二下不算

  // 下一個該出現的：兩個人都解過、還沒排過的第一題
  function due() {
    const { done, at } = Reading.laid();
    const n = Reading.count();
    const since = at <= n ? at : 0; // 主線從頭再來時，題數會變少
    if (n < FIRST || (done.length && n - since < EVERY)) return null;
    return PAIRS.find((p) => !done.includes(p[0]) && p.every(Reading.has)) || null;
  }
  function start(p) {
    pair = p;
    on = [null, null, null];
    phase = "pick";
    won = false;
    teach = test ? test === 1 : !Reading.laid().done.length;
    show();
    if (teach) view.querySelectorAll(".lay-spots > span").forEach((el, i) => Run.circle(el, "is-pass").style.setProperty("--i", i));
  }
  function show() {
    state.desk = "reading"; // 也可能從每日的號外過來
    render();
    switchView("lay");
  }
  // 該插一題就插，回傳有沒有
  function cut() {
    const p = due();
    if (p) start(p);
    return Boolean(p);
  }
  // 排到一半去看牌冊，回來接著排
  function resume() {
    if (pair) show();
    else if (test) start(PAIRS[test - 1]);
    else return false;
    return true;
  }
  // 排過或跳過都算，不再出現
  function record() {
    if (!test) Reading.setLaid({ done: [...Reading.laid().done, pair[0]], at: Reading.count() });
  }
  function onward() {
    pair = null;
    if (test) {
      test = PAIRS[test] ? test + 1 : 0;
      return Reading.enter();
    }
    Reading.next();
  }
  // 返回鍵：退回剛解完的那一題，按「再解一題」會再出現
  function leave() {
    pair = null;
    if (test) renderIntro();
    else Reading.enter();
  }

  const reading = (id) => READINGS.find((r) => r.people[0][0] === id);
  // 每格哪張在上面，每題固定，但看不出規律
  const topIs = (id, i) => ((([...id].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7) >>> 5) >> i) & 1);
  // 首頁海報上達爾文的眼睛
  function eyes() {
    const svg = document.getElementById("darwinPoster").cloneNode(true);
    svg.removeAttribute("id");
    svg.setAttribute("viewBox", "112 308 372 130");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    return `<span class="lay-eyes">${svg.outerHTML}</span>`;
  }

  function render(fresh) {
    const two = pair.map(reading);
    const miss = phase === "miss";
    const done = phase === "done";
    const card = (row, i) => {
      const who = row ^ topIs(pair[0], i);
      const c = two[who].cards[i];
      const bad = miss && who === 1 && on[i] === 1;
      const mark = done ? who === 0 : on[i] === who; // 看答案時圈的是對的三張
      const cls = [c[4] && "is-rev", done && who && "is-out", mark && "is-on", !done && on[i] !== null && !mark && "is-rest", bad && "is-wrong"].filter(Boolean).join(" ");
      return `<button type="button" class="lay-card ${cls}" data-who="${who}" data-i="${i}" aria-pressed="${mark}" ${phase === "pick" ? "" : "disabled"}><span class="lay-flip"><span class="lay-back">${TarotArt.getCardBackSVG()}</span><span class="lay-front">${TarotArt.getOriginalArt(c[0], c[1])}</span></span><em>${(done || bad) && i < 2 ? c[3] : c[2]}</em></button>`; // 第三張講的是結局，只寫牌義
    };
    const face = two[miss ? 1 : 0].people[0];
    view.innerHTML = `
      <h2><span>${miss ? "你在說他吧？" : done ? (won ? "就是他" : "是這三張") : "換你排，哪三張在說他？"}</span>${phase === "pick" ? '<button type="button" class="lay-skip" data-act="skip">跳過</button>' : ""}</h2>
      <div class="lay-who">${miss ? eyes() : ""}<span>${WoodcutArt.render(face[0], "step1", { tall: true })}</span><p>${face[1]}</p>${won ? '<span class="rubber-stamp cat-winner">排對了</span>' : ""}</div>
      <div class="lay-spots">${READING_SPOTS.map((s) => `<span>${s}</span>`).join("")}${[0, 1].map((row) => [0, 1, 2].map((i) => card(row, i)).join("")).join("")}</div>
      <button type="button" class="ticket" data-act="${done ? "next" : miss ? "answer" : "lay"}" ${on.includes(null) ? "disabled" : ""}><span>${done ? "再解一題" : miss ? "看答案" : "就這三張"}</span><i>→</i></button>
      ${teach && on.includes(null) ? '<p class="lay-tip">每格挑一張</p>' : ""}`;
    WoodcutArt.settle(view);
    view.querySelectorAll(".lay-card.is-on .lay-flip").forEach((el) => {
      const { who, i } = el.parentElement.dataset;
      Run.circle(el, fresh === who + i ? "is-new" : "");
    });
    if (fresh) view.querySelector(`[data-who="${fresh[0]}"][data-i="${fresh[1]}"]`).focus({ preventScroll: true });
  }

  view.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el || el.disabled) return;
    const { act, i, who } = el.dataset;
    if (i !== undefined) {
      on[i] = on[i] === +who ? null : +who;
      SoundFX.playCardFlip();
      return render(who + i);
    }
    if (e.timeStamp - tapped < 350) return;
    tapped = e.timeStamp;
    if (act === "lay") {
      won = !on.includes(1);
      phase = won ? "done" : "miss";
      teach = false;
      record();
      SoundFX.playStamp(won ? "winner" : "honorable");
      return render();
    }
    SoundFX.playClick();
    if (act === "answer") {
      phase = "done";
      return render();
    }
    if (act === "skip") record();
    onward();
  });

  return { cut, leave, resume, wipe: () => { pair = null; } };
})();
