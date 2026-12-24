// 塔羅的四個小地方：跳牌、牌底、數字、愚者之旅。目前只有中文
const Lore = (function () {
  const zh = () => I18N.getLang() === "zh";
  const owned = (id) => getCaseById(id).endingIds.some((e) => state.unlocked.has(e));
  const shown = (id) => { const f = getFaces(id); return f.upright || f.reversed; };
  const test = new URLSearchParams(location.search).get("lore"); // ?lore=jump 每次重抽都掉牌

  // 還沒收到的優先；都收齊了就隨便一張
  function unseen(skip) {
    const all = TAROT_DECK.map((c) => c.caseId).filter((id) => isNineCase(id) && !skip.includes(id));
    const fresh = all.filter((id) => !owned(id));
    const pool = fresh.length ? fresh : all;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ---- 跳牌：重抽時偶爾掉出一張，落在桌上。收過三張以後才會發生 ----
  function clearJumper() {
    document.querySelectorAll(".jumper").forEach((el) => el.remove());
  }
  function maybeJump() {
    clearJumper();
    if (!zh() || !Run.fresh() || state.activeView !== "home" || (test !== "jump" && (state.unlocked.size < 3 || Math.random() > 0.25))) return;
    const id = unseen(state.drawnCaseIds);
    if (!id) return;
    // 正面朝上落下，正逆位在這時就決定，看到的跟拿到的才一樣
    const face = dealFace(id);
    const info = TAROT_DECK.find((d) => d.caseId === id);
    const card = document.createElement("button");
    card.type = "button";
    card.className = `jumper ${face === "reversed" ? "is-reversed" : ""}`;
    card.setAttribute("aria-label", `掉出來的牌：${info.name}・${face === "reversed" ? "逆位" : "正位"}`);
    card.innerHTML = TarotArt.getOriginalArt(info.suit, getSuitCards(info.suit).indexOf(info));
    card.addEventListener("click", () => {
      state.drawnCaseIds[1] = id;
      state.drawFaces[id] = face;
      Run.replace(1, id, face);
      renderHome(false);
      requestAnimationFrame(() => pickDrawCard(id));
    });
    dom.homeView.appendChild(card);
    dom.drawPrompt.textContent = "掉出來一張";
  }

  // ---- 拿起來看的一張牌：牌底、旅程的結尾共用。不要做成彈窗（變暗、方框、叉叉、大按鈕） ----
  const slip = document.createElement("div");
  slip.className = "slip-veil hidden";
  document.querySelector(".dossier-shell").appendChild(slip);
  const closeSlip = () => slip.classList.add("hidden");
  function openSlip({ art, title, text, action, go }) {
    slip.innerHTML = `<div class="slip" role="dialog" aria-modal="true" aria-label="${title}"><div class="slip-card"><h2>${title}</h2><span class="slip-art">${art}</span><p>${text}</p></div>${action ? `<button type="button" class="ticket"><span>${action}</span><i>→</i></button>` : ""}<button type="button" class="slip-x">放回去</button></div>`;
    slip.querySelector(".slip-x").addEventListener("click", closeSlip);
    if (action) slip.querySelector(".ticket").addEventListener("click", () => { closeSlip(); SoundFX.playClick(); go(); });
    slip.classList.remove("hidden");
    slip.querySelector(".slip-x").focus({ preventScroll: true });
  }
  slip.addEventListener("click", (e) => { if (e.target === slip) closeSlip(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || slip.classList.contains("hidden")) return;
    e.stopImmediatePropagation();
    closeSlip();
  }, true);

  // ---- 牌底：一局結束，翻開整副牌最下面那張，就是下一案 ----
  const bottomBtn = document.createElement("button");
  bottomBtn.type = "button";
  bottomBtn.className = "secondary-btn";
  bottomBtn.innerHTML = `${TarotArt.icon("cards")} 牌底`;
  document.querySelector(".ending-sub-actions").appendChild(bottomBtn);
  let bottom = null; // { after: 哪一局, id, face }
  function paintEnding() {
    bottomBtn.classList.toggle("hidden", !zh() || !state.nineResult);
    if (!state.nineResult) return;
    if (!bottom || bottom.after !== state.nineResult) {
      const id = unseen([state.nineResult.caseId]);
      bottom = { after: state.nineResult, id, face: dealFace(id) };
    }
  }
  bottomBtn.addEventListener("click", () => {
    const { id, face } = bottom;
    const c = viewCase(getCaseById(id));
    const card = TAROT_DECK.find((d) => d.caseId === id);
    const i = getSuitCards(card.suit).indexOf(card);
    SoundFX.playCardFlip();
    openSlip({
      art: `<i class="${face === "reversed" ? "is-reversed" : ""}">${TarotArt.getOriginalArt(card.suit, i)}</i>`,
      title: `${card.name}・${face === "reversed" ? "逆位" : "正位"}`,
      text: faceProphecy(c, face),
      action: "就玩這張",
      go: () => startCase(id, face),
    });
  });

  // ---- 數字：同一個數字的四張放在一起看，收齊才看得到那句話 ----
  const NUMBERS = [
    ["王牌", "開始", "四個人都覺得，這是好的開始。"],
    ["二", "選擇", "四個人都離開了安全的那一邊。"],
    ["三", "往前", "四個人都站得太近了。"],
    ["四", "安穩", "四個人本來都可以好好休息。"],
    ["五", "衝突", "四個人都不想吃虧。"],
    ["六", "往來", "四個人旁邊都有別人。"],
    ["七", "考驗", "四個人都覺得自己應付得來。"],
    ["八", "移動", "四個人都沒有留在原地。"],
    ["九", "快到了", "四個人都快拿到想要的東西了。"],
    ["十", "到底", "四個人都做過頭了。"],
    ["侍者", "還在學", "四個人都想試試看。"],
    ["騎士", "衝出去", "四個人都沒有先停下來。"],
    ["皇后", "自己來", "四個人都沒有請人幫忙。"],
    ["國王", "作主", "四個人旁邊都有人看著。"],
  ];
  let at = 0;
  const step = (d) => { at = (at + d + NUMBERS.length) % NUMBERS.length; SoundFX.playClick(); renderAlmanacBook(); };
  function numbersHtml() {
    const [name, mean, line] = NUMBERS[at];
    const cards = ["wands", "cups", "swords", "pentacles"].map((suit) => getSuitCards(suit)[at]);
    const cells = cards.map((card) => {
      const got = shown(card.caseId);
      const art = got ? TarotArt.getCardArtSVG(card.caseId) : TarotArt.getOriginalArt(card.suit, at, true);
      return `<button type="button" class="cell ${got ? "is-got" : ""} ${got && getFaces(card.caseId).reversed ? "is-reversed" : ""}" data-id="${card.caseId}" aria-label="${card.name}"><span class="cell-art">${art}</span><span class="cell-name">${card.name}</span></button>`;
    }).join("");
    const got = cards.filter((c) => owned(c.caseId)).length;
    return `<div class="uncut is-number">${cells}<div class="colophon"><button type="button" class="num-step" data-step="-1" aria-label="上一個數字">◀</button><div><p><b>${name}</b><em>${mean}</em></p><span>${got === 4 ? line : `${got}／4`}</span></div><button type="button" class="num-step" data-step="1" aria-label="下一個數字">▶</button></div></div>`;
  }
  function bindNumbers() {
    dom.caseList.querySelectorAll(".num-step").forEach((el) => el.addEventListener("click", () => step(Number(el.dataset.step))));
  }

  // ---- 愚者之旅：大牌照順序連成一條路，收齊有結尾 ----
  function paintJourney() {
    if (!zh() || state.almanacSuit !== "major") return;
    const cells = [...dom.caseList.querySelectorAll(".cell")];
    cells.forEach((el) => el.classList.toggle("is-walked", owned(el.dataset.id)));
    const left = cells.filter((el) => !owned(el.dataset.id)).length;
    const colophon = dom.caseList.querySelector(".colophon");
    colophon.querySelector("b").textContent = "愚者之旅";
    if (left) return;
    colophon.querySelector("span").outerHTML = `<button type="button" class="journey-end">走完了</button>`;
    colophon.querySelector(".journey-end").addEventListener("click", showJourney);
  }
  function showJourney() {
    SoundFX.playStamp("winner");
    openSlip({
      art: `<i>${TarotArt.getCardArtSVG(getSuitCards("major")[0].caseId)}</i>`,
      title: "愚者走完了",
      text: "他綁著氣球出發，\n看了二十一個人怎麼做。\n走完一圈，又回到院子裡。\n這一次，他先想好怎麼下來。",
    });
  }

  return { openSlip, unseen, maybeJump, clearJumper, paintEnding, numbersHtml, bindNumbers, paintJourney };
})();
