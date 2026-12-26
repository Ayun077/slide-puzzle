// 每日解題：一天三張牌，全部人都一樣，一天一次；三張都解完印成一張號外。只有中文；英日文還是抽三張、一案一案玩
// 一案最多兩步：逆位看猜中幾步，正位達成就是兩步
const Run = (function () {
  const KEY = "darwin_almanac_v1_run";
  const BEST_KEY = "darwin_almanac_v1_run_best";
  const TAUGHT_KEY = "darwin_almanac_v1_run_taught";
  const DAYS_KEY = "darwin_almanac_v1_run_days"; // { 日期: 猜中幾步 }
  const active = () => I18N.getLang() === "zh";
  const view = document.getElementById("editionView");
  const homeLabel = () => dom.endingHomeBtn;
  let playing = null; // 從桌上進場的那一案；從牌冊進場的不算
  let run = null; // { day, ids, faces, done: [{ id, face, score, title, stamp, won }], bottom }

  try {
    run = JSON.parse(localStorage.getItem(KEY) || "null");
    if (run && (!run.day || !run.ids.every((id) => getCaseById(id)))) run = null;
  } catch {
    run = null;
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(run));
    } catch {
      // 忽略寫入失敗
    }
  }

  let days = {};
  try {
    days = JSON.parse(localStorage.getItem(DAYS_KEY) || "{}") || {};
  } catch {
    // 忽略讀取失敗
  }

  // ---- 今天是哪三張：用日期算，不用連線，全部人都一樣。26 天內不重複 ----
  const today = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  };
  const dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
  function dice(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let x = Math.imul(a ^ (a >>> 15), a | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function cardsOf(day) {
    const n = dayNumber(day);
    const ids = TAROT_DECK.map((c) => c.caseId);
    const roll = dice(Math.floor(n / 26) + 1);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(roll() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const at = (n % 26) * 3;
    const four = [0, 1, 2, 39].map((d) => ids[(at + d) % ids.length]); // 最後一張是牌底
    const flip = dice(n * 31 + 7);
    return { four, faces: four.map(() => (flip() < 0.5 ? "upright" : "reversed")) };
  }
  const faceOf = (i) => (novice() || !hasFaces(cardsOf(run.day).four[i]) ? "reversed" : cardsOf(run.day).faces[i]);
  function deal() {
    const day = today();
    run = { day, ids: cardsOf(day).four.slice(0, 3), faces: {}, done: [], bottom: null };
    run.ids.forEach((id, i) => { run.faces[id] = faceOf(i); });
    save();
  }
  const doneToday = () => days[today()] !== undefined;
  function streak() {
    let n = dayNumber(run.day), c = 0;
    while (days[new Date(n * 86400000).toISOString().slice(0, 10)] !== undefined) {
      c += 1;
      n -= 1;
    }
    return c;
  }
  // 從日曆進來：昨天沒玩完的不留
  function open() {
    state.desk = "home";
    if (!run || run.day !== today()) deal();
    sync();
    renderHome(false);
    if (state.activeView === "home" && !run.done.length) playDeal();
  }

  const last = () => run && run.done[run.done.length - 1];
  const finished = () => run.done.length === 3;
  const played = (id) => active() && Boolean(run) && run.done.some((d) => d.id === id);
  const total = () => run.done.reduce((n, d) => n + d.score, 0);
  const canTurn = () => !last() || last().score > 0; // 上一案全沒中，這張就由牌決定正逆位

  function sync() {
    state.drawnCaseIds = [...run.ids];
    state.drawFaces = { ...run.faces };
    state.selectedDrawCaseId = null;
  }
  function restore() {
    if (!active() || new URLSearchParams(location.search).get("try")) return false;
    if (!run) deal();
    sync();
    return true;
  }

  // 三張都解完：今天的桌面就是號外
  function showPending() {
    if (!active() || !run || !finished()) return false;
    showEdition();
    return true;
  }
  const seasoned = () => localStorage.getItem(BEST_KEY) !== null; // 玩完過一局
  function wipe() {
    run = null;
    days = {};
    [KEY, BEST_KEY, TAUGHT_KEY, DAYS_KEY].forEach((k) => localStorage.removeItem(k));
  }

  // ---- 教學：不跳視窗，直接在現場用紅筆圈給玩家看，第一次遇到才圈 ----
  const taught = () => (localStorage.getItem(TAUGHT_KEY) || "").split(",");
  function learn(key) {
    if (taught().includes(key)) return false;
    try {
      localStorage.setItem(TAUGHT_KEY, [...taught(), key].filter(Boolean).join(","));
    } catch {
      // 忽略寫入失敗
    }
    return true;
  }
  // 第一次玩：先只教「猜當年」，解過一張、也能轉的時候才教轉牌
  const novice = () => active() && !taught().includes("turn");
  const turnReady = () => canTurn() && (run.done.length > 0 || seasoned());
  const newcomer = () => active() && !seasoned() && !taught().includes("goal");
  const circling = { turn: false, bottom: false }; // 圈到玩家用過為止
  // 紅筆圈釘在目標上，目標怎麼移都對得準
  function circle(el, cls = "") {
    el.insertAdjacentHTML("beforeend", `<svg class="pen ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M58 5C28 1 4 20 4 50S24 96 52 96 97 78 96 48 74 4 42 8"/></svg>`);
    return el.lastElementChild;
  }
  // 第一案的三個選項各圈一下就消失，不停在任何一個，免得像提示
  function paintChoices(list) {
    if (!newcomer()) return;
    learn("goal");
    list.querySelectorAll(".choice-main").forEach((el, i) => {
      const pen = circle(el, "is-pass");
      pen.style.setProperty("--i", i);
      pen.addEventListener("animationend", (e) => { if (e.target === pen) pen.remove(); });
    });
  }

  // ---- 桌面 ----
  const bottomBtn = document.createElement("button");
  bottomBtn.type = "button";
  bottomBtn.className = "run-bottom hidden";
  dom.homeView.appendChild(bottomBtn);

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "run-back";
  backBtn.innerHTML = "←<span> 解牌</span>";
  backBtn.setAttribute("aria-label", "回去解牌");
  backBtn.addEventListener("click", () => {
    SoundFX.playClick();
    Reading.enter();
  });
  dom.homeView.appendChild(backBtn);

  function paintHome() {
    const yes = active() && Boolean(run);
    dom.homeView.classList.toggle("is-run", yes);
    bottomBtn.classList.toggle("hidden", !yes || !run.bottom);
    dom.homeView.classList.toggle("is-started", yes && run.done.length > 0);
    if (!yes) return;
    [...dom.drawFan.children].forEach((card, i) => {
      const d = run.done.find((x) => x.id === state.drawnCaseIds[i]);
      if (!d) return;
      card.classList.add("is-played");
      card.insertAdjacentHTML("beforeend", `<span class="run-stamp ed-dots" role="img" aria-label="${d.score}／2">${dots(d.score)}</span>`);
    });
    dom.drawPrompt.textContent = !last() ? "今天的三個人" : run.bottom ? "全中，可以看牌底" : canTurn() || novice() ? `還有${"零一兩"[3 - run.done.length]}張` : "沒中，下一張不能轉";
    if (!last() && !Object.keys(days).length) dom.drawPrompt.insertAdjacentHTML("beforeend", "<small>每天三張，大家都一樣</small>");
    if (run.bottom) {
      bottomBtn.innerHTML = `${blockArt(run.bottom.id)}<span>牌底</span>`;
      if (learn("bottom")) circling.bottom = true;
      if (circling.bottom) circle(bottomBtn);
    }
  }

  function blockArt(id) {
    const card = TAROT_DECK.find((c) => c.caseId === id);
    return TarotArt.getOriginalArt(card.suit, getSuitCards(card.suit).indexOf(card));
  }

  bottomBtn.addEventListener("click", () => {
    const { id, face } = run.bottom;
    circling.bottom = false;
    bottomBtn.querySelector(".pen")?.remove();
    SoundFX.playCardFlip();
    Lore.openSlip({
      art: `<i class="${face === "reversed" ? "is-reversed" : ""}">${blockArt(id)}</i>`,
      title: TAROT_DECK.find((c) => c.caseId === id).name,
      text: faceProphecy(viewCase(getCaseById(id)), face),
      action: "換一張進來",
      go: () => {
        // 換掉選著的那張；沒選就換第一張還沒解的
        const open = run.ids.filter((x) => !played(x));
        const out = open.includes(state.selectedDrawCaseId) ? state.selectedDrawCaseId : open[0];
        run.ids[run.ids.indexOf(out)] = id;
        run.faces[id] = face;
        run.bottom = null;
        save();
        sync();
        renderHome(false);
        requestAnimationFrame(() => pickDrawCard(id));
      },
    });
  });

  // 翻開一張以後，正逆位旁邊放「轉牌」
  function paintProphecy(id) {
    if (!active() || !run || played(id)) return;
    if (novice() && !turnReady()) return void (dom.prophecyBadges.innerHTML = "");
    dom.prophecyBadges.innerHTML = canTurn() && hasFaces(id) ? `<button type="button" class="run-turn"><i>${TarotArt.getCardBackSVG()}</i>轉牌</button>` : `<span class="run-lock">不能轉</span>`;
    const btn = dom.prophecyBadges.querySelector("button");
    if (!btn) return;
    btn.addEventListener("click", () => turn(id));
    if (learn("turn")) circling.turn = true;
    if (!circling.turn) return;
    circle(btn);
    dom.prophecyBadges.insertAdjacentHTML("beforeend", "<small>轉成正位，換你想辦法沒事</small>");
  }
  function turn(id) {
    const face = state.drawFaces[id] === "reversed" ? "upright" : "reversed";
    state.drawFaces[id] = run.faces[id] = face;
    save();
    circling.turn = false;
    SoundFX.playCardFlip();
    dom.drawFan.children[state.drawnCaseIds.indexOf(id)].classList.toggle("is-reversed", face === "reversed");
    showProphecyForCase(getCaseById(id));
    dom.prophecyBadges.querySelector("button").focus({ preventScroll: true });
  }

  // ---- 結局 ----
  function begin(id) {
    playing = active() && run && !played(id) && run.ids.includes(id) ? id : null;
  }
  function record({ caseId, face, hits, won, survived, title, text, stamp }) {
    if (playing !== caseId) return;
    const score = face === "upright" ? (survived ? 2 : 0) : hits;
    run.done.push({ id: caseId, face, score, won, title, text, stamp });
    run.bottom = null;
    if (score === 2 && !finished()) {
      const id = cardsOf(run.day).four[3];
      if (!run.ids.includes(id)) run.bottom = { id, face: faceOf(3) };
    }
    save();
    if (finished()) Reading.saw(run.done.map((d) => d.id)); // 號外會印三案的真相
    else return void (won && Reading.saw([caseId]));
    saveBest();
    days[run.day] = total();
    try {
      localStorage.setItem(DAYS_KEY, JSON.stringify(days));
    } catch {
      // 忽略寫入失敗
    }
  }
  function best() {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  }
  function saveBest() {
    try {
      localStorage.setItem(BEST_KEY, String(Math.max(best(), total())));
    } catch {
      // 忽略寫入失敗
    }
  }
  function paintEnding() {
    const mine = playing !== null && state.nineResult && state.nineResult.caseId === playing;
    dom.endingView.classList.toggle("is-run", mine);
    if (!mine) {
      homeLabel().classList.remove("is-paper");
      return;
    }
    homeLabel().innerHTML = deckHtml(finished() ? "看今天的號外" : `下一張　${run.done.length}／3`);
    homeLabel().classList.toggle("is-paper", finished());
  }
  // 結局頁主按鈕；不是這一局的案子就照平常
  function next() {
    if (!dom.endingView.classList.contains("is-run")) return false;
    playing = null;
    if (finished()) showEdition();
    else {
      sync();
      renderHome(false);
    }
    return true;
  }

  // ---- 號外 ----
  const headline = (n) => (n === 0 ? "六步都沒中" : n === 6 ? "六步全中" : `六步中了${"零一兩三四五"[n]}步`);
  const cardLabel = (d) => `${TAROT_DECK.find((c) => c.caseId === d.id).name}・${d.face === "upright" ? "正位" : "逆位"}`;
  const dots = (n) => [0, 1].map((i) => `<i class="${i < n ? "is-hit" : ""}"></i>`).join("");
  // 今天不能再猜了，所以沒猜中的案子也印當年的真相；只給看，不算收錄
  const truth = (d) => ENDINGS[getCaseById(d.id).endingIds[0]];
  const art = (d) => WoodcutArt.ending(d.id, true);
  const place = (d) => NINE_CASES[d.id].place;
  const seal = () => `<b class="ed-seal ${total() < 4 ? "is-hollow" : ""}">${total() === 6 ? "全中" : total() === 0 ? "沒中" : `${"零一兩三四五"[total()]}步`}</b>`;
  const missed = (d) => (d.won ? "" : " is-missed"); // 紅筆只圈沒猜中的
  // 頭條先給猜得最好的那一案，同分取最後解的；點底下的案子換上來
  function frontPage(leadId) {
    const [, month, date] = run.day.split("-").map(Number);
    const day = `${month} 月 ${date} 日`;
    const lead = run.done.find((d) => d.id === leadId) || [...run.done].reverse().sort((a, b) => b.score - a.score)[0];
    const rest = run.done.filter((d) => d !== lead);
    return `<div class="edition"><header><b>達爾文號外</b><span>${day}${streak() > 1 ? `　連續 ${streak()} 天` : ""}</span></header>
      <div class="ed-lead"><span class="ed-art">${art(lead)}</span>${seal()}</div>
      <h2>${truth(lead).title}</h2><small>${place(lead)}・${lead.won ? lead.stamp : "當年的真相"}</small><p class="ed-text">${truth(lead).outcome}</p>
      <div class="ed-cols">${rest.map((d) => `<button type="button" class="ed-case${missed(d)}" data-act="lead" data-id="${d.id}"><span class="ed-art">${art(d)}</span><h3>${truth(d).title}</h3><small>${d.stamp.replace("正式", "")}・<b>看當年</b></small></button>`).join("")}</div></div>`;
  }
  function showEdition() {
    SoundFX.playStamp(total() >= 4 ? "winner" : "honorable");
    view.innerHTML = `
      ${frontPage()}
      <div class="ed-desk">
        <button type="button" class="ed-book" data-act="almanac"><b>牌冊</b></button>
        <button type="button" class="deck-btn" data-act="again">${deckHtml("回去解牌")}</button>
        <button type="button" class="ed-clip" data-act="share"><b>分享</b></button>
      </div>`;
    WoodcutArt.settle(view);
    const first = view.querySelector(".ed-case.is-missed");
    if (first && learn("truth")) circle(first);
    view.scrollTop = 0;
    switchView("edition");
  }
  function swapLead(btn) {
    const slot = [...view.querySelectorAll(".ed-case")].indexOf(btn);
    view.querySelector(".edition").outerHTML = frontPage(btn.dataset.id);
    WoodcutArt.settle(view);
    view.querySelectorAll(".ed-case")[slot].focus({ preventScroll: true });
  }
  // 只報牌和成績，不寫案子
  function shareText() {
    return [
      `達爾文牌冊　每日解題 ${run.day.slice(5).split("-").map(Number).join("/")}：${headline(total())}`,
      ...run.done.map((d) => `${"●".repeat(d.score)}${"○".repeat(2 - d.score)}　${cardLabel(d)}`),
      ...(streak() > 1 ? [`連續 ${streak()} 天`] : []),
      DarwinShareCard.SHARE_URL,
    ].join("\n");
  }
  view.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    SoundFX.playClick();
    if (el.dataset.act === "lead") swapLead(el);
    else if (el.dataset.act === "again") Reading.next();
    else if (el.dataset.act === "almanac") renderAlmanacBook();
    else Reading.shareOut(shareText(), el.querySelector("b"));
  });

  if (active() && run && finished()) Reading.saw(run.done.map((d) => d.id)); // 改版前就解完的那一天

  const owns = (id) => playing === id; // 正在解的是每日的這一案

  return { begin, circle, doneToday, learn, newcomer, next, novice, open, owns, paintChoices, showPending, wipe, paintEnding, paintHome, paintProphecy, played, record, restore, seasoned, shareText };
})();
