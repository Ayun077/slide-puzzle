/**
 * 達爾文檔案館：人類決策實錄 - 抽塔羅開局 × 3×4 大阿爾克那牌冊
 */

const STORAGE_KEY = "darwin_almanac_v1_unlocked";
// 猜題與九種走法的案件拿掉了收手路線，它的安全結局不再列入牌冊
const isListedEnding = (e) => {
  if (!e) return false;
  if (e.category === "safe" && e.caseId && typeof getCaseById === "function" && (isGuessCase(getCaseById(e.caseId)) || isNineCase(e.caseId))) return false;
  return true;
};

const state = {
  unlocked: new Set(),
  currentCaseId: null,
  currentNodeId: null,
  currentEndingId: null,
  activeView: "intro",
  tags: [],
  history: [], // [{ nodeId, tags: [...] }]
  modalCaseId: null, // 牌冊裡點開的那張牌
  almanacSuit: null, // 牌冊翻到哪一頁；第一次打開才決定
  freshCard: null, // 剛收到、還沒在牌冊看過的那一案
  drawnCaseIds: [],
  desk: "reading", // 中文正在玩哪邊：reading＝解牌（主線）、home＝每日解題
  selectedDrawCaseId: null,
  isAnimating: false,
  // 2026-12-14：三選一猜當年選擇
  guess: { hits: 0, total: 0, log: [] },
  guessBest: {}, // { caseId: { hits, total } }
  guessLocked: false,
  // 2026-12-19：九種走法（兩段各三個念頭，九個結局）
  nineRun: false,
  ninePath: [],
  nineResult: null, // { caseId, path, face }
  nineFace: null, // 這一局是 "upright" 或 "reversed"；沒有正逆位的案子是 null
  drawFaces: {}, // 抽到的牌翻開是哪一面
  nineMisses: {}, // { caseId: [[第一步, 第二步], …] } 這次開遊戲猜錯的走法，猜中就清掉
  nineWalked: {}, // { caseId: ["第一步第二步", …] } 這次開遊戲走過的路；轉正時劃掉，免得照抄看過的活路
  nineStrike: {}, // { caseId: { step, option } } 被紅筆劃掉的那個選項
  nineBest: {}, // { caseId: 0 | 1 | 2 }
  uprights: new Set(), // 收到正位的 caseId
  heldBack: [], // 舊玩法解鎖過、但新玩法還沒 2／2 的結局，先不顯示也不刪
};

const dom = {
  topBar: document.getElementById("topBar"),
  brandTitleBtn: document.getElementById("brandTitleBtn"),
  introView: document.getElementById("introView"),
  enterArchiveBtn: document.getElementById("enterArchiveBtn"),
  introHint: document.getElementById("introHint"),

  homeView: document.getElementById("homeView"),
  almanacView: document.getElementById("almanacView"),
  playView: document.getElementById("playView"),
  endingView: document.getElementById("endingView"),

  reshuffleBtn: document.getElementById("reshuffleBtn"),
  drawPrompt: document.getElementById("drawPrompt"),
  drawFan: document.getElementById("drawFan"),
  prophecyContent: document.getElementById("prophecyContent"),
  prophecyMeta: document.getElementById("prophecyMeta"),
  prophecyText: document.getElementById("prophecyText"),
  prophecyBadges: document.getElementById("prophecyBadges"),
  enterDrawnCaseBtn: document.getElementById("enterDrawnCaseBtn"),

  backToDrawBtn: document.getElementById("backToDrawBtn"),
  suitTabs: document.getElementById("suitTabs"),
  caseList: document.getElementById("caseList"),

  almanacCountBadge: document.getElementById("almanacCountBadge"),
  openAlmanacBtn: document.getElementById("openAlmanacBtn"),
  openAlmanacText: document.getElementById("openAlmanacText"),
  almanacModal: document.getElementById("almanacModal"),
  bigCard: document.getElementById("bigCard"),
  resetProgressBtn: document.getElementById("resetProgressBtn"),
  muteBtn: document.getElementById("muteBtn"),

  playCaseBadge: document.getElementById("playCaseBadge"),
  playCaseTitle: document.getElementById("playCaseTitle"),
  playStepPill: document.getElementById("playStepPill"),
  tagsItems: document.getElementById("tagsItems"),
  stageFrame: document.getElementById("stageFrame"),
  sceneCanvas: document.getElementById("sceneCanvas"),
  stageStatus: document.getElementById("stageStatus"),
  nodeTitle: document.getElementById("nodeTitle"),
  nodeDesc: document.getElementById("nodeDesc"),
  choiceList: document.getElementById("choiceList"),
  undoBtn: document.getElementById("undoBtn"),
  restartCaseBtn: document.getElementById("restartCaseBtn"),
  backHomeBtn: document.getElementById("backHomeBtn"),

  endingIdLabel: document.getElementById("endingIdLabel"),
  endingPlate: document.getElementById("endingPlate"),
  newUnlockPill: document.getElementById("newUnlockPill"),
  endingStamp: document.getElementById("endingStamp"),
  endingTitle: document.getElementById("endingTitle"),
  syncBanner: document.getElementById("syncBanner"),
  syncLabel: document.getElementById("syncLabel"),
  syncNote: document.getElementById("syncNote"),
  endingOutcome: document.getElementById("endingOutcome"),
  endingPicks: document.getElementById("endingPicks"),
  endingDossierCard: document.getElementById("endingDossierCard"),
  historyBox: document.getElementById("historyBox"),
  historyYear: document.getElementById("historyYear"),
  historyFact: document.getElementById("historyFact"),
  historyScience: document.getElementById("historyScience"),
  cardMeaning: document.getElementById("cardMeaning"),
  endingShareBtn: document.getElementById("endingShareBtn"),
  endingUndoBtn: document.getElementById("endingUndoBtn"),
  endingRestartBtn: document.getElementById("endingRestartBtn"),
  endingAlmanacBtn: document.getElementById("endingAlmanacBtn"),
  endingHomeBtn: document.getElementById("endingHomeBtn"),

};

function normalizeCasesAndEndings() {
  const endingToCase = {};
  const allCases = [...CASES];

  allCases.forEach((c) => {
    if (!c.nodes && c.steps) {
      const nodes = {};
      const entries = Object.entries(c.steps);
      entries.forEach(([stepKey, s]) => {
        const nodeKey = `step${stepKey}`;
        nodes[nodeKey] = {
          step: `STEP ${stepKey}`,
          title: s.title || c.title || "",
          desc: s.text || "",
          facts: Object.entries(c.meta || {}).map(([label, value]) => ({ label, value })),
          sceneHint: s.sceneHint || null,
          decoys: Array.isArray(s.decoys) ? s.decoys : null,
          truthLabel: s.truthLabel || null,
          ask: s.ask || null,
          choices: (s.choices || []).map((ch) => ({
            label: ch.label || "",
            meta: ch.hint || "",
            nextNode: typeof ch.next === "number" ? `step${ch.next}` : null,
            endingId: typeof ch.next === "string" ? ch.next : null,
            actionHint: ch.actionHint || null,
          })),
        };
      });
      c.nodes = nodes;
      c.startNode = entries.length > 0 ? `step${entries[0][0]}` : "step1";
    }

    if (!c.date) c.date = c.year || "真實檔案";
    if (!c.summary) c.summary = c.title || "";
    if (c.tarot) {
      if (!c.tarot.prophecy) c.tarot.prophecy = c.prophecy || "";
    }

    const collected = new Set(Array.isArray(c.endingIds) ? c.endingIds : []);
    if (c.nodes) {
      Object.values(c.nodes).forEach((n) => {
        (n.choices || []).forEach((ch) => {
          if (ch.endingId) collected.add(ch.endingId);
          if (ch.conditionalEnding && ch.conditionalEnding.endingId) {
            collected.add(ch.conditionalEnding.endingId);
          }
        });
      });
    }
    c.endingIds = [...collected];
    c.endingIds.forEach((eid) => {
      endingToCase[eid] = c;
    });
  });

  Object.entries(ENDINGS).forEach(([key, e]) => {
    const caseObj = e.caseId ? allCases.find((c) => c.id === e.caseId) : endingToCase[key];
    if (!e.caseId && caseObj) e.caseId = caseObj.id;
    if (e.id && !String(e.id).startsWith("#")) {
      e.id = `#${String(e.id).replace(/^E/i, "")}`;
    }

    if (!e.category) {
      if (e.tier === "upright") {
        e.category = "safe";
      } else {
        e.category = caseObj && caseObj.category === "legend" ? "legend" : "winner";
      }
    }

    if (e.subtitle) {
      e.title = e.subtitle;
    }
    if (!e.outcome) e.outcome = e.summary || "";
    if (!e.hint) e.hint = e.cause || "這條死法還沒集到。下次別那麼理智，試著相信『應該沒事吧』。";

    if (!e.history) {
      const records =
        caseObj && caseObj.meta
          ? Object.entries(caseObj.meta).map(([k, v]) => `${k}：${v}`)
          : [];
      e.history = {
        year: (caseObj && caseObj.year) || "真實檔案",
        location: (caseObj && caseObj.location) || "歷史現場",
        records,
        fact: e.cause || e.outcome || "",
        science: e.lesson || "",
      };
    }

    if (!e.sync) {
      if (e.category === "safe") {
        e.sync = {
          rate: 25,
          status: "diverge",
          label: "歷史分歧（安全結案）",
          note: e.cause || "你在關鍵時刻收手，改寫了原本的紀錄。",
        };
      } else {
        e.sync = {
          rate: 100,
          status: "match",
          label: "歷史同步率 100%",
          note: e.cause || "恭喜，你的腦迴路與當年那位苦主完全同步——連急救人員都來不及勸的那種。",
        };
      }
    }
  });

  // 猜題案件沒有收手路線：牌冊只算當年的結局
  allCases.forEach((c) => {
    if (!isGuessCase(c) && !hasNine(c.id)) return;
    c.endingIds = c.endingIds.filter((id) => ENDINGS[id] && ENDINGS[id].category !== "safe");
    const real = hasNine(c.id) && NINE_CASES[c.id].realEnding;
    if (real) c.endingIds = [real, ...c.endingIds.filter((id) => id !== real)]; // 第一個就是當年的真相
  });
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      arr.forEach((id) => {
        if (!ENDINGS[id]) return;
        const cid = ENDINGS[id].caseId;
        if (hasNine(cid) && state.nineBest[cid] !== 2) state.heldBack.push(id);
        else state.unlocked.add(id);
      });
    }
  } catch {
    // 忽略讀取失敗
  }
}

const NINE_STORAGE_KEY = "darwin_almanac_v1_nine";

function hasNine(caseId) {
  return typeof NINE_CASES !== "undefined" && Boolean(NINE_CASES[caseId]);
}

// 試做只有中文；英日文照舊玩法
function isNineCase(caseId) {
  return hasNine(caseId) && (typeof I18N === "undefined" || I18N.getLang() === "zh");
}

function loadNineBest() {
  try {
    const obj = JSON.parse(localStorage.getItem(NINE_STORAGE_KEY) || "null");
    if (obj && typeof obj === "object") state.nineBest = obj;
  } catch {
    // 忽略讀取失敗
  }
}

function saveNineBest() {
  try {
    localStorage.setItem(NINE_STORAGE_KEY, JSON.stringify(state.nineBest));
  } catch {
    // 忽略寫入失敗
  }
}

// 正逆位：抽牌時決定。逆位＝猜當年得主的兩步，正位＝活著下來；抽到哪一面，才收得到哪一面
const UPRIGHT_STORAGE_KEY = "darwin_almanac_v1_upright";

function hasFaces(caseId) {
  return isNineCase(caseId) && NINE_CASES[caseId].endings.flat().some((e) => e && e.alive);
}

function getFaces(caseId) {
  return { upright: state.uprights.has(caseId), reversed: state.nineBest[caseId] === 2 };
}

// 只差一面就給差的那面，否則隨機
function dealFace(caseId) {
  if (!hasFaces(caseId)) return null;
  if (Run.novice()) return "reversed"; // 還沒教轉牌以前，只有「猜當年」一種目標
  const got = getFaces(caseId);
  if (got.upright !== got.reversed) return got.upright ? "reversed" : "upright";
  return Math.random() < 0.5 ? "upright" : "reversed";
}

// 正位的目標：多半是活著下來；當事人本來就活著的案子用自己的 goal（見 nine-major.js 的 ESCAPE）
const SURVIVE = { name: "活著下來", yes: "生還", no: "遇難" };
const uprightGoal = (caseId) => NINE_CASES[caseId].goal || SURVIVE;
const faceGoal = (caseId, face) => (face === "upright" ? `正位・${uprightGoal(caseId).name}` : "逆位・猜他當年怎麼做");

// 正位有自己的一句寓意，順便暗示活路
function faceProphecy(caseObj, face) {
  return breakProphecy(face === "upright" ? `「${NINE_CASES[caseObj.id].upright.prophecy}」` : caseObj.tarot.prophecy);
}

function loadUprights() {
  try {
    const arr = JSON.parse(localStorage.getItem(UPRIGHT_STORAGE_KEY) || "[]");
    if (Array.isArray(arr)) state.uprights = new Set(arr);
  } catch {
    // 忽略讀取失敗
  }
}

function saveUprights() {
  try {
    localStorage.setItem(UPRIGHT_STORAGE_KEY, JSON.stringify([...state.uprights]));
  } catch {
    // 忽略寫入失敗
  }
}

// 左正位、右逆位兩張小牌；還沒收到的是牌背，fresh 指這次剛收到的那面
function facesHtml(caseId, fresh = "", only = "") {
  const got = getFaces(caseId);
  return [["upright", "正位"], ["reversed", "逆位"]]
    .filter(([key]) => !only || key === only)
    .map(([key, name]) => `<div class="face-mini is-${key} ${got[key] ? "is-got" : ""} ${fresh === key ? "is-new" : ""}"><span class="face-art">${got[key] ? TarotArt.getCardArtSVG(caseId) : TarotArt.getCardBackSVG()}</span><span class="face-name">${name}</span></div>`)
    .join("");
}

const GUESS_STORAGE_KEY = "darwin_almanac_v1_guess";

function loadGuessBest() {
  try {
    const raw = localStorage.getItem(GUESS_STORAGE_KEY);
    const obj = raw ? JSON.parse(raw) : null;
    if (obj && typeof obj === "object") state.guessBest = obj;
  } catch {
    // 忽略讀取失敗
  }
}

function saveGuessBest() {
  try {
    localStorage.setItem(GUESS_STORAGE_KEY, JSON.stringify(state.guessBest));
  } catch {
    // 忽略寫入失敗
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set([...state.unlocked, ...state.heldBack])]));
  } catch {
    // 忽略寫入失敗
  }
}

function getCaseById(caseId) {
  return CASES.find((c) => c.id === caseId) || null;
}

function guessResultHtml(caseId, short = false) {
  if (isNineCase(caseId)) {
    const n = state.nineBest[caseId];
    return n == null ? "" : `<span class="guess-chip">${short ? `${n}／2` : `最佳 ${n}／2`}</span>`;
  }
  const best = state.guessBest[caseId];
  if (!best) return "";
  if (best.total < 2) return ""; // 倒推試做留下的一題成績不算
  const txt = short ? `${best.hits}/${best.total}` : typeof I18N !== "undefined" ? I18N.t("guessSyncLabel", best) : `猜中 ${best.hits}/${best.total}`;
  return `<span class="guess-chip">${txt}</span>`;
}

function getArcanaStats() {
  const unlockedArcana = CASES.filter((c) => c.endingIds.some((id) => state.unlocked.has(id))).length;
  return { unlockedArcana };
}

function getSuitCards(suitKey) {
  return TAROT_DECK.filter((c) => c.suit === suitKey);
}

function updateTopBadge() {
  const { unlockedArcana } = getArcanaStats();
  const totalDeck = TAROT_DECK.length;
  dom.almanacCountBadge.textContent = `${unlockedArcana}／${totalDeck}`;

}

// 從桌邊探出來的三張牌，上面橫一張紙籤
function deckHtml(text) {
  return `<i>${TarotArt.getCardBackSVG()}</i>`.repeat(3) + `<b>${text}</b>`;
}

// 結局頁最大的那顆：猜當年沒全中就是「再猜一次」（正位沒活下來是「再走一次」），「再解一題」讓到左下角；其他時候對調。每日解題一張只能猜一次，不給重猜
const onwardHtml = () => I18N.t("endingNextBtn"); // 木板上那排只刻字，不放小圖示
function paintEndingMain() {
  const res = state.nineResult;
  const nine = res && NINE_CASES[res.caseId];
  const upright = Boolean(res) && res.face === "upright";
  const made = upright && Boolean((nine.endings[res.path[0]][res.path[1]] || {}).alive);
  const retry = Boolean(res) && res.caseId === state.currentCaseId && (upright ? !made : res.path.some((p, i) => p !== nine.truth[i]));
  dom.endingView.classList.toggle("is-retry", retry);
  dom.endingHomeBtn.innerHTML = deckHtml(retry && upright ? "再走一次" : I18N.t(retry ? "retryBtn" : "endingNextBtn"));
  dom.endingRestartBtn.innerHTML = retry ? onwardHtml() : I18N.t("replayBtn");
}

function applyI18nUI() {
  if (typeof I18N === "undefined") return;
  const lang = I18N.getLang();
  document.documentElement.lang = lang === "ja" ? "ja" : lang === "en" ? "en" : "zh-Hant";
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  document.title = I18N.t("docTitle");
  if (dom.brandTitleBtn) {
    dom.brandTitleBtn.textContent = I18N.t("brandTitle");
    dom.brandTitleBtn.title = I18N.t("viewIntro");
  }
  const backLink = document.querySelector("#topBar .back-link");
  if (backLink) {
    backLink.title = I18N.t("backToLobby");
    backLink.setAttribute("aria-label", I18N.t("backToLobby"));
  }
  document.querySelector(".pagination-bar")?.setAttribute("aria-label", I18N.t("flipPages"));
  if (dom.openAlmanacText) dom.openAlmanacText.textContent = I18N.t("codexBtn");
  if (dom.muteBtn) {
    dom.muteBtn.title = I18N.t("soundToggle");
    dom.muteBtn.setAttribute("aria-label", I18N.t("soundToggle"));
  }

  const introTitle = document.querySelector(".intro-title");
  const introSub = document.querySelector(".intro-sub");
  const introBack = document.querySelector(".intro-back-link");
  if (introTitle) introTitle.textContent = I18N.t("introTitle");
  if (introSub) introSub.textContent = I18N.t("introSub");
  const introEpigraph = document.getElementById("introEpigraph");
  if (introEpigraph) introEpigraph.textContent = I18N.t("introEpigraph");
  const introDarwinLabel = document.getElementById("introDarwinLabel");
  const introDarwinBody = document.getElementById("introDarwinBody");
  if (introDarwinLabel) introDarwinLabel.textContent = I18N.t("introDarwinLabel");
  if (introDarwinBody) introDarwinBody.textContent = I18N.t("introDarwinBody");
  if (dom.enterArchiveBtn) document.getElementById("enterBand").textContent = I18N.t("freeExploreBtn");
  if (introBack) introBack.textContent = I18N.t("introBackLink");

  if (dom.drawPrompt) dom.drawPrompt.textContent = I18N.t("drawPrompt");
  if (dom.reshuffleBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("shuffle") : "";
    dom.reshuffleBtn.innerHTML = ic;
    dom.reshuffleBtn.title = I18N.t("reshuffleBtn");
    dom.reshuffleBtn.setAttribute("aria-label", I18N.t("reshuffleBtn"));
  }
  if (dom.enterDrawnCaseBtn) dom.enterDrawnCaseBtn.innerHTML = `<span>${I18N.t("enterDrawnCaseBtn").replace(/\s*→$/, "")}</span><i aria-hidden="true">→</i>`;
  if (dom.backToDrawBtn) dom.backToDrawBtn.textContent = I18N.t("backToDrawBtn");
  if (dom.undoBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("undo") : "";
    dom.undoBtn.innerHTML = `${ic} ${I18N.t("playUndoBtn")}`;
  }
  if (dom.restartCaseBtn) dom.restartCaseBtn.textContent = I18N.t("playRestartBtn");
  if (dom.backHomeBtn) dom.backHomeBtn.textContent = I18N.t("playHomeBtn");
  if (dom.endingShareBtn && !dom.endingShareBtn.disabled) {
    dom.endingShareBtn.textContent = I18N.t("shareBtn");
  }
  if (dom.endingUndoBtn) dom.endingUndoBtn.textContent = I18N.t("undoBtn");
  if (dom.endingAlmanacBtn) dom.endingAlmanacBtn.textContent = I18N.t("viewCodexBtn");
  paintEndingMain();

  renderHistoryHead();
  if (dom.resetProgressBtn) dom.resetProgressBtn.textContent = I18N.t("resetProgress");
  updateTopBadge();
}

// 給返回鍵用的紀錄，見 back.js
function holdBack() {
  if (state.activeView !== "intro" && !(history.state && history.state.inGame)) history.pushState({ inGame: true }, "");
}

function switchView(viewName) {
  state.activeView = viewName;
  holdBack();
  if (dom.introView) dom.introView.classList.toggle("hidden", viewName !== "intro");
  if (dom.topBar) dom.topBar.classList.toggle("hidden", viewName === "intro");
  dom.homeView.classList.toggle("hidden", viewName !== "home");
  dom.almanacView.classList.toggle("hidden", viewName !== "almanac");
  dom.playView.classList.toggle("hidden", viewName !== "play");
  dom.endingView.classList.toggle("hidden", viewName !== "ending");
  document.getElementById("readingView").classList.toggle("hidden", viewName !== "reading");
  document.getElementById("layView").classList.toggle("hidden", viewName !== "lay");
  document.getElementById("editionView").classList.toggle("hidden", viewName !== "edition");
  if (viewName !== "play") {
    setFullPlay(false);
    if (typeof SceneStage !== "undefined") {
      SceneStage.stop();
    }
  }
  if (typeof SoundFX !== "undefined" && SoundFX.setBGMScene) {
    const bgmScene = viewName === "play" ? "play" : viewName === "ending" ? "ending" : "home";
    SoundFX.setBGMScene(bgmScene);
  }
}

function renderIntro() {
  updateTopBadge();
  const { unlockedArcana } = getArcanaStats();
  if (dom.introHint) {
    const iconHtml = typeof TarotArt !== "undefined" ? TarotArt.icon("soundOn") : "";
    dom.introHint.innerHTML =
      unlockedArcana > 0
        ? `${iconHtml} 已收錄 ${unlockedArcana}/${CASES.length} 張牌 · 建議開啟音效`
        : `${iconHtml} 開啟音效體驗更佳`;
  }
  switchView("intro");
}

// === 1. 主頁：抽塔羅開局 ===
// 都市傳說沒有年份，英日文時改用翻譯過的分類名稱
function yearText(c) {
  return /\d|不詳/.test(c.year) || typeof I18N === "undefined" ? c.year : I18N.t("cat_legend");
}

// 畫面上用的案件資料（翻譯過的文字）
function viewCase(rawCase) {
  const c = typeof I18N !== "undefined" ? I18N.localizeCase(rawCase) : rawCase;
  return c ? { ...c, year: yearText(c) } : c;
}

function pickThreeCases() {
  if (Run.restore()) return; // 中文的桌面是每日解題，三張由日期決定
  // 優先抽還沒玩過的案子
  const guessCases = CASES.filter(isGuessCase);
  const nineCases = CASES.filter((c) => isNineCase(c.id));
  const base = nineCases.length >= 3 ? nineCases : GUESS_TRIAL_ONLY && guessCases.length >= 3 ? guessCases : CASES;
  const fresh = base.filter((c) => {
    if (!hasFaces(c.id)) return !c.endingIds.some((id) => state.unlocked.has(id));
    const got = getFaces(c.id);
    return !(got.upright && got.reversed);
  });
  const pool = fresh.length >= 3 ? [...fresh] : [...base];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  state.drawnCaseIds = pool.slice(0, 3).map((c) => c.id);
  // 試玩用：網址加 ?try=案件代號，那張牌一定在三張裡
  const wanted = new URLSearchParams(location.search).get("try");
  if (wanted && getCaseById(wanted) && !state.drawnCaseIds.includes(wanted)) state.drawnCaseIds[1] = wanted;
  state.drawFaces = Object.fromEntries(state.drawnCaseIds.map((id) => [id, dealFace(id)]));
  state.selectedDrawCaseId = null;
}

// 點牌：移到中間、同時翻開。牌背圓環只在滑鼠移上去時轉（style.css 的 backRingSpin）
function pickDrawCard(caseId) {
  state.selectedDrawCaseId = caseId;
  SoundFX.playCardFlip();
  updateDrawnCardsSelection();
  showProphecyForCase(viewCase(getCaseById(caseId)));
}

function playDeal() {
  dom.homeView.classList.remove("is-dealing");
  void dom.homeView.offsetWidth;
  dom.homeView.classList.add("is-dealing");
  setTimeout(() => dom.homeView.classList.remove("is-dealing"), 800);
}

// 重抽：三張收回右上角那疊，切一下，再從那疊發出來。收牌時點桌面會直接跳到發牌
let gatherAnims = null;

async function redrawCards() {
  if (gatherAnims) return;
  SoundFX.playCardFlip();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    dom.prophecyContent.classList.add("hidden");
    dom.drawPrompt.textContent = "";
    const pile = getComputedStyle(dom.drawFan).getPropertyValue("--pile");
    const cards = [...dom.drawFan.children];
    gatherAnims = cards.map((card, i) => {
      const from = getComputedStyle(card).transform;
      card.classList.remove("is-flipped");
      return card.animate([{ transform: from }, { transform: pile }], {
        duration: 300, delay: i * 70, easing: "cubic-bezier(0.5, 0, 0.8, 0.4)", fill: "both",
      });
    });
    gatherAnims.push(dom.reshuffleBtn.animate(
      [
        { transform: "rotate(6deg)" }, { transform: "translate(-9px, 3px) rotate(-7deg)" },
        { transform: "translate(5px, -2px) rotate(13deg)" }, { transform: "rotate(6deg)" },
      ],
      { duration: 260, delay: 440, easing: "ease-in-out" }
    ));
    await Promise.all(gatherAnims.map((a) => a.finished));
    gatherAnims = null;
    // 收牌途中去翻牌冊了：不要把人拉回來，回到這頁時會重抽
    if (state.activeView !== "home") {
      state.drawnCaseIds = [];
      return;
    }
  }
  renderHome(true);
  playDeal();
}

// 回到正在玩的那張桌子：中文是解牌，或今天的每日解題；英日文是抽三張
function backToDesk() {
  if (I18N.getLang() === "zh" && state.desk === "reading") Reading.enter();
  else renderHome(false);
}

function renderHome(reshuffle = false) {
  if (Run.showPending()) return;
  updateTopBadge();
  if (reshuffle || state.drawnCaseIds.length !== 3) {
    pickThreeCases();
  }

  dom.drawFan.innerHTML = "";
  dom.prophecyContent.classList.add("hidden");
  dom.drawPrompt.textContent = uiText("drawPrompt", "抽一張");

  state.drawnCaseIds.forEach((caseId) => {
    const rawC = getCaseById(caseId);
    if (!rawC) return;
    const c = viewCase(rawC);
    const roman = c.tarot ? c.tarot.roman : "?";
    const isSelected = state.selectedDrawCaseId === c.id;
    const isDimmed = state.selectedDrawCaseId && !isSelected;

    const card = document.createElement("article");
    card.className = `tarot-card draw-card ${isSelected ? "is-flipped is-selected" : Run.played(c.id) ? "is-flipped" : ""} ${isDimmed ? "is-dimmed" : ""} ${hasFaces(c.id) && state.drawFaces[c.id] === "reversed" ? "is-reversed" : ""}`;
    card.innerHTML = `
      <div class="tarot-card-3d">
        <div class="tarot-face tarot-back">
          <div class="tarot-inner">
            <div class="tarot-art-box">
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardBackSVG() : ""}
            </div>
          </div>
        </div>

        <div class="tarot-face tarot-front">
          <div class="tarot-inner">
            <div class="tarot-top">
              <span class="tarot-roman">${roman}</span>
            </div>
            <div class="tarot-art-box">
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardArtSVG(c.id) : ""}
            </div>
            <div class="tarot-nameplate">
              <div class="tarot-year">${c.tarot ? c.tarot.name : c.year}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    card.addEventListener("click", () => {
      if (Run.played(c.id)) return;
      if (state.selectedDrawCaseId !== c.id) {
        pickDrawCard(c.id);
      } else {
        SoundFX.playClick();
        Run.begin(c.id); // 先登記是不是每日的案子，畫選項時要看
        startCase(c.id, state.drawFaces[c.id]);
      }
    });

    dom.drawFan.appendChild(card);
  });

  if (state.selectedDrawCaseId) {
    const selectedCase = getCaseById(state.selectedDrawCaseId);
    if (selectedCase) showProphecyForCase(selectedCase);
  }
  Run.paintHome();

  switchView("home");
}

function updateDrawnCardsSelection() {
  const cards = dom.drawFan.querySelectorAll(".draw-card");
  cards.forEach((cardEl, idx) => {
    const cid = state.drawnCaseIds[idx];
    const isSelected = cid === state.selectedDrawCaseId;
    cardEl.classList.toggle("is-flipped", isSelected || Run.played(cid));
    cardEl.classList.toggle("is-selected", isSelected);
    cardEl.classList.toggle("is-dimmed", Boolean(state.selectedDrawCaseId) && !isSelected);
  });
}

function uiText(key, fallback) {
  return typeof I18N !== "undefined" ? I18N.t(key) : fallback;
}

function rankText(roman, short) {
  return typeof I18N !== "undefined" ? I18N.getRank(roman, short) : roman;
}

function arcanaText(tarot, sep) {
  return typeof I18N !== "undefined" ? I18N.getArcanaTitle(tarot, sep) : tarot.roman + (sep || " · ") + tarot.name;
}

// 寓意在第一個逗號換行，免得斷在詞中間（樣式要配 white-space: pre-line）
function breakProphecy(text) {
  return (text || "").replace("，", "，\n");
}

function showProphecyForCase(rawCaseObj) {
  const caseObj = viewCase(rawCaseObj);
  dom.prophecyContent.classList.remove("hidden");

  dom.prophecyMeta.textContent = `${caseObj.year} · ${caseObj.location}`;
  const face = hasFaces(caseObj.id) ? state.drawFaces[caseObj.id] || dealFace(caseObj.id) : null;
  if (face) state.drawFaces[caseObj.id] = face;
  dom.prophecyText.textContent = faceProphecy(caseObj, face);
  if (face) dom.prophecyMeta.textContent = faceGoal(caseObj.id, face);
  dom.prophecyMeta.classList.toggle("is-goal", Boolean(face));

  dom.prophecyBadges.innerHTML = face === "upright" ? "" : guessResultHtml(rawCaseObj.id);
  Run.paintProphecy(caseObj.id);
}

// === 2. 圖鑑頁：3×4 翻頁 78 張牌冊 ===
function selectSuit(suit) {
  if (!suit || state.almanacSuit === suit) return;
  SoundFX.playClick();
  state.almanacSuit = suit;
  renderAlmanacBook();
}

// 牌冊＝未裁的版：一組花色印成一大張；收到的牌換成版畫，沒收到的是刻了花色的墨塊
// 收到的牌要看塔羅牌面還是案子的版畫：點開牌切換，記住選擇，整本牌冊一起換
const SIDE_STORAGE_KEY = "darwin_almanac_v1_side";
const showsWoodcut = () => localStorage.getItem(SIDE_STORAGE_KEY) === "woodcut";
function almanacCell(card, label, big) {
  const id = card.caseId;
  const faces = hasFaces(id) ? getFaces(id) : null;
  const solved = getCaseById(id).endingIds.some((key) => state.unlocked.has(key));
  const got = faces ? faces.upright || faces.reversed : solved;
  const art = got && showsWoodcut() ? TarotArt.getCardArtSVG(id) : TarotArt.getOriginalArt(card.suit, getSuitCards(card.suit).indexOf(card), big);
  return `<button type="button" class="cell ${got ? "is-got" : ""} ${solved ? "is-solved" : ""} ${faces && faces.reversed ? "is-reversed" : ""}" data-id="${id}" aria-label="${I18N.getTarotName(card)}${got ? "・" + I18N.t("cardGot") : ""}"><span class="cell-art">${art}</span>${I18N.getLang() === "zh" && Reading.sealed(id) ? `<i class="cell-seal" aria-label="解對過">解</i>` : ""}<span class="cell-name">${label}</span></button>`;
}

// 第一次打開：翻到最後收到的那一組，沒收過牌就從大阿爾克那開始
const suitOf = (caseId) => TAROT_DECK.find((c) => c.caseId === caseId)?.suit;
function lastSuit() {
  const last = [...state.unlocked].pop();
  return suitOf(last ? ENDINGS[last]?.caseId : [...state.uprights].pop()) || "major";
}

function renderAlmanacBook() {
  updateTopBadge();
  // 剛收到的牌：直接翻到那一頁，用紅筆圈一次
  const fresh = state.freshCard;
  state.freshCard = null;
  state.almanacSuit = (fresh && suitOf(fresh)) || state.almanacSuit || lastSuit();
  const zh = I18N.getLang() === "zh";
  if (!zh && state.almanacSuit === "numbers") state.almanacSuit = "major"; // 數字頁只有中文
  const suit = state.almanacSuit;
  const isNumbers = suit === "numbers";
  const isMajor = suit === "major";
  const cards = getSuitCards(suit);

  dom.suitTabs.innerHTML = DECK_SUITS.map((s) =>
    `<button type="button" class="suit-tab ${s.key === suit ? "active" : ""}" data-suit="${s.key}" aria-pressed="${s.key === suit}">${I18N.getSuitShortName(s.key)}</button>`
  ).join("") + (zh ? `<button type="button" class="suit-tab ${isNumbers ? "active" : ""}" data-suit="numbers" aria-pressed="${isNumbers}">同號牌</button>` : "");
  dom.suitTabs.querySelectorAll(".suit-tab").forEach((btn) => {
    btn.addEventListener("click", () => selectSuit(btn.dataset.suit));
  });

  let collected = 0;
  const cells = cards.map((arcana) => {
    const caseObj = getCaseById(arcana.caseId);
    const isUnlocked = caseObj.endingIds.some((id) => state.unlocked.has(id));
    if (isUnlocked) collected += 1;
    const fullName = I18N.getTarotName(arcana);
    // 小牌只寫牌階（花色在版名裡）；英文大牌省掉 The，格子才放得下
    const label = isMajor ? fullName.replace(/^The /, "") : rankText(arcana.roman, I18N.getLang() === "en");
    return almanacCell(arcana, label);
  }).join("");

  dom.caseList.innerHTML = isNumbers ? Lore.numbersHtml() : `<div class="uncut ${isMajor ? "is-major" : ""}">${cells}<div class="colophon"><b>${I18N.getSuitShortName(suit)}</b>${isMajor ? "" : `<em>${I18N.getSuitMotive(suit)}</em>`}<span>${collected}／${cards.length}</span></div></div>`;
  dom.caseList.querySelectorAll(".cell").forEach((cell) => {
    cell.addEventListener("click", () => {
      SoundFX.playClick();
      openCaseModal(cell.dataset.id);
    });
  });
  if (isNumbers) Lore.bindNumbers();
  else Lore.paintJourney();
  const cell = fresh && dom.caseList.querySelector(`.cell[data-id="${fresh}"]`);
  if (cell) Run.circle(cell);

  switchView("almanac");
}

// === 3. 遊玩流程（含現場勘查、選項洗牌與三牌陣壓力） ===
// === 3. 遊玩流程（含選項順序洗牌） ===
// 沒指定正逆位：重玩同一案沿用這一局的，否則重新發
function startCase(caseId, face) {
  const caseObj = getCaseById(caseId);
  if (!caseObj) return;

  state.nineFace = hasFaces(caseId) ? face || (state.currentCaseId === caseId && state.nineFace) || dealFace(caseId) : null;
  state.currentCaseId = caseId;
  state.currentNodeId = isNineCase(caseId) ? "step1" : caseObj.startNode;
  state.tags = [];
  state.history = [];
  state.guess = { hits: 0, total: 0, log: [] };
  state.guessLocked = false;
  state.nineRun = isNineCase(caseId);
  state.ninePath = [];
  state.nineResult = null;
  window.GameReport?.start(state.nineFace || "story", caseId);

  switchView("play");
  renderPlayNode();
}

function choiceEndingId(ch) {
  if (ch.endingId) return ch.endingId;
  if (ch.next && ENDINGS[ch.next]) return ch.next;
  return null;
}

// === 三選一猜題：當年的選擇＋兩個一樣蠢的假選項 ===
function getTruthChoice(node) {
  if (!node || !Array.isArray(node.choices)) return null;
  const marked = node.choices.find((ch) => ch.truth);
  if (marked) return marked;
  return (
    node.choices.find((ch) => {
      const eid = choiceEndingId(ch);
      if (eid) return ENDINGS[eid] && ENDINGS[eid].category !== "safe" && ENDINGS[eid].tier !== "upright";
      if (ch.actionHint && ch.actionHint.type === "safe") return false;
      return Boolean(ch.nextNode || ch.next);
    }) || null
  );
}

function isGuessNode(node) {
  return Boolean(node && Array.isArray(node.decoys) && node.decoys.length >= 2 && getTruthChoice(node));
}

function isGuessCase(caseObj) {
  return Boolean(caseObj && caseObj.nodes && Object.values(caseObj.nodes).some(isGuessNode));
}

// 試做期：猜題案件湊滿三張以上時，自由抽牌只從這些案件抽
const GUESS_TRIAL_ONLY = true;

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderChoicesForNode(node, reshuffle = true) {
  dom.choiceList.innerHTML = "";
  const guessMode = isGuessNode(node);
  const truth = guessMode ? getTruthChoice(node) : null;
  const asOpt = (d) => (typeof d === "string" ? { label: d } : d || {});
  const truthOpt = guessMode
    ? { _truth: truth, label: node.truthLabel || truth.label || truth.text || "" }
    : null;
  const list = guessMode
    ? [truthOpt, ...node.decoys.slice(0, 2).map((d) => ({ ...asOpt(d), _decoy: true }))]
    : [...(node.choices || [])];
  if (guessMode) {
    const prompt = document.createElement("p");
    prompt.className = "guess-prompt";
    prompt.textContent = node.ask ? node.ask : typeof I18N !== "undefined" ? I18N.t("guessPrompt") : "當年的得主選了哪一個？";
    dom.choiceList.appendChild(prompt);
  }
  if (reshuffle) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    node._shuffledChoices = list;
  }
  const choices = node._shuffledChoices || list;

  choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    const mainTxt = choice.label || choice.text || "";

    btn.innerHTML = `<span class="choice-row"><span class="choice-text"><span class="choice-main">${mainTxt}</span></span></span>`;
    btn._choice = choice;
    if (guessMode) btn.addEventListener("click", () => handleGuess(choice, btn, truthOpt));
    else btn.addEventListener("click", () => handleChoice(choice, btn));
    dom.choiceList.appendChild(btn);
  });
}

function formatNodeDesc(rawText, quotesOnly = false) {
  if (!rawText) return "";
  const escaped = String(rawText)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  // 高亮關鍵數據（完整中文／阿拉伯數字＋複合單位、金額、溫度、時間、電壓）與現場危險物／器材名詞
  const pattern = /(「[^」]{1,28}」|『[^』]{1,28}』|(?:US\$|NT\$|\$)\s?\d[\d,.]*|(?:零下\s?[零一二兩三四五六七八九十百\d]+\s?度|[+-]?\d+(?:[.,]\d+)?\s?(?:°C|℃|°F|kV|V|mm|cm|m|km|kg|g|lbs?|ft|個人|名|位|層樓|萬伏特|伏特|公里|公尺|公分|毫米|公斤|公克|公升|分鐘|小時|秒|天|年|樓|顆|塊|個|台|桶|袋|度|轉|層|隻|%|\/\d+))|(?:凌晨|深夜|半夜)[一二兩三四五六七八九十\d]*點|(?:[零一二兩三四五六七八九十百千萬半]+)\s?(?:個人|名|層樓|萬伏特|伏特|公里|公尺|公分|毫米|公斤|公克|公升|分鐘|小時|秒|天|年|樓|顆|塊|個|台|桶|袋|度|轉|層|隻)|1\/\d+|\d+(?:st|nd|rd|th)[\s-]floor|\d+\s?(?:a\.m\.|p\.m\.|am|pm)|雙人床墊|砂輪機|打火機|汽油|瓦斯|延長線|浴缸|空心磚|千斤頂|高壓電線|高壓電塔|電車線|防凍劑|乾冰|寶特瓶|微波爐|吹風機|吸塵器|碎木機|割草機|安全氣囊|離心機|未爆彈|砲彈|手榴彈|鏈鋸|消波塊|人孔蓋|化糞池|塑膠袋|強化玻璃|落地窗|氣象氣球|霰彈槍|炸藥|冰鑽|高爾夫球桿|熱氣球|噴射引擎|進氣口|鱷魚|響尾蛇|野牛|獅子|老虎)/gi;

  // 猜題只標出對話，免得滿版黃字反而看不出重點
  if (quotesOnly) return escaped.replace(/(「[^」]+」|&quot;.+?&quot;)/g, '<strong class="desc-em">$1</strong>');

  return escaped.replace(pattern, '<strong class="desc-em">$1</strong>');
}

// 內容比畫面高時把場景圖縮小，讓題目與選項一屏看完
function fitPlayView() {
  const view = dom.playView;
  const frame = document.getElementById("stageFrame");
  if (!view || !frame) return;
  frame.style.height = "";
  frame.style.aspectRatio = "";
  if (!view.clientHeight || view.classList.contains("is-full")) return; // 滿版由 CSS 自動分配高度
  // 邊框與小數進位會差一兩像素，所以最多量三次
  for (let i = 0; i < 3; i++) {
    const over = view.scrollHeight - view.clientHeight;
    const h = frame.offsetHeight;
    if (over <= 0 || h <= 96) return;
    frame.style.aspectRatio = "auto";
    frame.style.height = `${Math.max(96, h - over - i)}px`;
  }
}
window.addEventListener("resize", fitPlayView);

function renderPlayNode() {
  const rawCase = getCaseById(state.currentCaseId);
  const caseObj = viewCase(rawCase);
  const nine = state.nineRun ? NINE_CASES[state.currentCaseId] : null;
  const node = nine ? nine.steps[state.currentNodeId] : caseObj.nodes[state.currentNodeId];
  if (!node) return;

  dom.playCaseBadge.textContent = `${arcanaText(caseObj.tarot)}`;
  dom.playCaseTitle.textContent = nine ? nine.place : `${caseObj.year} ${caseObj.location}`;
  const stepIds = Object.keys(nine ? nine.steps : caseObj.nodes);
  dom.playStepPill.textContent = (state.nineFace && nine ? (state.nineFace === "upright" ? `${uprightGoal(state.currentCaseId).name}　` : "猜當年　") : "") + `${stepIds.indexOf(state.currentNodeId) + 1}／${stepIds.length}`;

  dom.tagsItems.innerHTML = "";
  state.tags.forEach((tag) => {
    const span = document.createElement("span");
    span.className = "status-tag";
    span.textContent = `[${tag}]`;
    dom.tagsItems.appendChild(span);
  });

  state.isAnimating = false;
  dom.stageStatus.classList.add("hidden");
  // 2026-12-15：有木刻版畫的題目改用木刻，不跑舊的火柴人場景
  const woodcutSvg = typeof WoodcutArt !== "undefined" ? WoodcutArt.render(state.currentCaseId, state.currentNodeId, { tall: true }) : null;
  setWoodcut(woodcutSvg);
  setFullPlay(Boolean(woodcutSvg));
  if (woodcutSvg) {
    if (typeof SceneStage !== "undefined" && SceneStage.stop) SceneStage.stop();
  } else if (typeof SceneStage !== "undefined") {
    const hint = node.sceneHint
      ? { ...node.sceneHint, caseId: state.currentCaseId, stepId: state.currentNodeId }
      : { caseId: state.currentCaseId, stepId: state.currentNodeId };
    SceneStage.setIdle(state.currentNodeId, state.tags, hint);
  }

  dom.nodeTitle.textContent = node.title;
  dom.nodeDesc.innerHTML = formatNodeDesc(node.desc, Boolean(nine) || isGuessNode(node));

  if (nine) renderNineChoices(node, state.nineFace);
  else renderChoicesForNode(node, true);

  if (dom.playView) dom.playView.scrollTop = 0;
  requestAnimationFrame(fitPlayView);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPlayView);
  const noUndo = Boolean(nine) || isGuessCase(rawCase); // 九種走法沒有退回；沒擋的話 13 案會留一顆按不動的灰按鈕
  dom.undoBtn.disabled = noUndo || state.history.length === 0;
  dom.undoBtn.classList.toggle("hidden", noUndo);
  dom.restartCaseBtn.disabled = false;
  dom.restartCaseBtn.classList.remove("hidden");
  dom.backHomeBtn.disabled = false;
}

function handleGuess(picked, clickedBtn, truth) {
  if (state.isAnimating) return;
  // 揭曉後：只有當年那個選項還能按，按它就照當年的路走下去
  if (state.guessLocked) {
    if (picked !== truth) return;
    state.guessLocked = false;
    clickedBtn.classList.remove("is-guess-next");
    handleChoice(truth._truth || truth, clickedBtn);
    return;
  }
  state.guessLocked = true;
  const hit = picked === truth;
  const realChoice = truth._truth || truth;
  state.guess.total += 1;
  if (hit) state.guess.hits += 1;
  state.guess.log.push(hit);

  const btns = [...dom.choiceList.querySelectorAll(".choice-btn")];
  const truthBtn = btns.find((b) => b._choice === truth) || clickedBtn;
  btns.forEach((b) => {
    b.disabled = true;
    if (b !== truthBtn && b !== clickedBtn) b.classList.add("is-guess-dim");
  });
  clickedBtn.classList.add(hit ? "is-guess-hit" : "is-guess-miss");
  if (!hit) truthBtn.classList.add("is-guess-truth");
  if (hit) SoundFX.playTag();
  else SoundFX.playClick();

  truthBtn.disabled = false;
  truthBtn.classList.add("is-guess-next");
  dom.undoBtn.disabled = true;
  truthBtn.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

// 有版畫的題目用滿版版面；頁首浮在畫上
function setFullPlay(on) {
  dom.playView.classList.toggle("is-full", on);
  dom.playView.closest(".dossier-shell").classList.toggle("play-full", on);
}

function setWoodcut(svg) {
  const frame = document.getElementById("stageFrame");
  if (!frame) return;
  let box = document.getElementById("woodcutStage");
  if (!box) {
    box = document.createElement("div");
    box.id = "woodcutStage";
    box.className = "woodcut-stage";
    frame.appendChild(box);
  }
  frame.classList.toggle("has-woodcut", Boolean(svg));
  box.innerHTML = svg || "";
  if (svg) WoodcutArt.settle(box);
}

function isWoodcutNow() {
  return typeof WoodcutArt !== "undefined" && WoodcutArt.has(state.currentCaseId, state.currentNodeId);
}

function handleChoice(choice, clickedBtn) {
  if (state.isAnimating) return;

  state.history.push({
    nodeId: state.currentNodeId,
    tags: [...state.tags],
  });

  const isConditional =
    choice.conditionalEnding &&
    state.tags.includes(choice.conditionalEnding.requireTag);

  const animKey = isConditional
    ? choice.conditionalEnding.actionAnim || choice.actionAnim
    : choice.actionAnim || (choice.actionHint ? `param_${choice.actionHint.type}` : null);

  const resolveOutcome = () => {
    state.isAnimating = false;
    dom.stageStatus.classList.add("hidden");

    if (isConditional) {
      showEnding(choice.conditionalEnding.endingId);
      return;
    }

    if (choice.endingId) {
      showEnding(choice.endingId);
      return;
    }

    if (choice.next && ENDINGS[choice.next]) {
      showEnding(choice.next);
      return;
    }

    let addedTag = false;
    if (Array.isArray(choice.addTags)) {
      choice.addTags.forEach((tag) => {
        if (!state.tags.includes(tag)) {
          state.tags.push(tag);
          addedTag = true;
        }
      });
    }

    if (addedTag) {
      SoundFX.playTag();
    }

    state.currentNodeId = choice.nextNode || choice.next;
    renderPlayNode();
  };

  if (isWoodcutNow()) {
    // 木刻畫面：蓋一下印章的震動就揭曉，不跑火柴人動畫
    state.isAnimating = true;
    dom.choiceList.querySelectorAll(".choice-btn").forEach((b) => {
      b.disabled = true;
      if (b === clickedBtn) b.classList.add("is-acting");
    });
    const frame = document.getElementById("stageFrame");
    if (frame) {
      frame.classList.remove("is-stamp");
      void frame.offsetWidth;
      frame.classList.add("is-stamp");
    }
    SoundFX.playClick();
    setTimeout(resolveOutcome, 520);
  } else if (typeof SceneStage !== "undefined" && (animKey || choice.actionHint)) {
    state.isAnimating = true;
    SoundFX.playClick();
    dom.stageStatus.classList.remove("hidden");

    dom.choiceList.querySelectorAll(".choice-btn").forEach((b) => {
      b.disabled = true;
      if (b === clickedBtn) b.classList.add("is-acting");
    });
    dom.undoBtn.disabled = true;
    dom.restartCaseBtn.disabled = true;
    dom.backHomeBtn.disabled = true;

    SceneStage.playAction(animKey || "param_action", resolveOutcome, choice.actionHint || null);
  } else {
    resolveOutcome();
  }
}

// === 九種走法 ===
// 猜當年同一案錯兩次，劃掉一個錯的選項。挑玩家還排除不掉的，選過的優先；盡量不要劃到只剩一條路
function noteMiss(caseId, path) {
  const list = (state.nineMisses[caseId] = [...(state.nineMisses[caseId] || []), [...path]]);
  if (list.length < 2 || state.nineStrike[caseId]) return;
  const { truth } = NINE_CASES[caseId];
  const same = (a, b) => a.filter((p, i) => p === b[i]).length;
  const open = [0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => [a, b])).filter((way) => list.every((m) => same(way, m) === same(truth, m)));
  const wrong = [0, 1].flatMap((step) => [0, 1, 2].filter((option) => option !== truth[step]).map((option) => {
    const rest = open.filter((way) => way[step] !== option).length;
    const picked = list.some((m) => m[step] === option);
    return { step, option, rank: (rest < open.length ? 4 : 0) + (rest > 1 ? 2 : 0) + (picked ? 1 : 0) };
  }));
  const { step, option } = wrong.sort((a, b) => b.rank - a.rank)[0];
  state.nineStrike[caseId] = { step, option };
}
// 轉正時走過的路不能再走，當年那條也算（主線要先猜中才轉得了）。活路全走過的話，留最後走的那條，不會卡死
// 每日解題大家條件要一樣，不劃；已經收到正位的案子隨便走
function walkedOff(caseId) {
  if (state.nineFace !== "upright" || Run.owns(caseId) || state.uprights.has(caseId)) return new Set();
  const { endings, truth } = NINE_CASES[caseId];
  const walked = [...(state.nineWalked[caseId] || [])];
  const alive = endings.flatMap((row, a) => row.flatMap((e, b) => (e && e.alive ? [`${a}${b}`] : [])));
  const off = new Set(walked);
  if (state.nineBest[caseId] === 2) off.add(truth.join(""));
  if (alive.every((way) => off.has(way))) off.delete(walked.filter((way) => alive.includes(way)).pop());
  return off;
}
function renderNineChoices(step, face) {
  dom.choiceList.innerHTML = "";
  const prompt = document.createElement("p");
  prompt.className = "guess-prompt";
  prompt.textContent = face === "upright" ? step.askUpright : step.ask;
  dom.choiceList.appendChild(prompt);
  const strike = face !== "upright" && !Run.owns(state.currentCaseId) && state.nineStrike[state.currentCaseId];
  const off = walkedOff(state.currentCaseId);
  const first = state.ninePath[0];
  const walked = (i) => (first === undefined ? [0, 1, 2].every((b) => off.has(`${i}${b}`)) : off.has(`${first}${i}`));
  shuffleList(step.options.map((label, i) => ({ label, i }))).forEach((opt) => {
    const struck = strike && strike.step === state.ninePath.length && strike.option === opt.i || walked(opt.i);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.innerHTML = `<span class="choice-row"><span class="choice-text"><span class="choice-main">${struck ? `<s>${opt.label}</s>` : opt.label}</span></span></span>`;
    btn.disabled = Boolean(struck);
    btn.addEventListener("click", () => pickNine(opt.i, btn));
    dom.choiceList.appendChild(btn);
  });
  if (face !== "upright") Run.paintChoices(dom.choiceList);
}

function pickNine(optionIndex, btn) {
  if (state.isAnimating) return;
  state.isAnimating = true;
  const { currentCaseId: caseId, ninePath: path } = state; // 重玩會換新陣列，舊的計時器就不再作用
  dom.choiceList.querySelectorAll(".choice-btn").forEach((b) => (b.disabled = true));
  btn.classList.add("is-acting");
  const frame = dom.stageFrame;
  frame.classList.remove("is-stamp");
  void frame.offsetWidth;
  frame.classList.add("is-stamp");
  SoundFX.playClick();
  setTimeout(() => {
    if (state.ninePath !== path || state.activeView !== "play") return;
    state.isAnimating = false;
    path.push(optionIndex);
    if (path.length < 2) {
      state.currentNodeId = "step2";
      renderPlayNode();
      return;
    }
    state.nineResult = { caseId, path: [...path], face: state.nineFace };
    showNineEnding(true);
  }, 520);
}

const NINE_NOTES = [
  "兩步都沒猜中，他當年不是這樣做的。",
  "猜中一步，另一步他當年不是這樣做的。",
];

function showNineEnding(fresh = false) {
  const { caseId, path, face } = state.nineResult;
  const upright = face === "upright";
  const nine = NINE_CASES[caseId];
  const rawCase = getCaseById(caseId);
  const caseObj = viewCase(rawCase);
  const hits = path.filter((p, i) => p === nine.truth[i]).length;
  const won = hits === 2 && !upright; // 揭曉當年的真相；正位不揭曉
  const realId = rawCase.endingIds[0];
  const real = ENDINGS[realId];
  const ending = won ? { title: real.title, text: real.outcome } : nine.endings[path[0]][path[1]] || nine.upright.truthEnding;
  const survived = upright && Boolean(ending.alive);
  const goal = uprightGoal(caseId);
  if (fresh) window.GameReport?.end(won || survived, `猜中 ${hits}`);

  if (fresh) state.nineWalked[caseId] = [...(state.nineWalked[caseId] || []).filter((way) => way !== path.join("")), path.join("")];
  if (fresh && !upright) {
    state.nineBest[caseId] = Math.max(hits, state.nineBest[caseId] || 0);
    saveNineBest();
    if (won) {
      delete state.nineMisses[caseId];
      delete state.nineStrike[caseId];
    } else if (!Run.owns(caseId)) noteMiss(caseId, path);
  }
  const newUpright = survived && !state.uprights.has(caseId);
  if (newUpright) {
    state.uprights.add(caseId);
    saveUprights();
  }
  const isNew = won && !state.unlocked.has(realId);
  if (isNew) {
    state.unlocked.add(realId);
    state.heldBack = state.heldBack.filter((id) => ENDINGS[id].caseId !== caseId);
    saveProgress();
    updateTopBadge();
  }
  if (isNew || newUpright) state.freshCard = caseId;
  state.currentEndingId = won ? realId : null;

  const legend = won && real.category === "legend";
  const cat = won ? (legend ? "legend" : "winner") : survived ? "winner" : "honorable";
  // 轉正活下來：先放他當年的下場，停一下抽走，再露出自己活著的那張、蓋章。還沒猜中當年、或每日解題，不可以露出來
  const hisFate = fresh && survived && state.nineBest[caseId] === 2 && !Run.owns(caseId) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  dom.endingDossierCard.classList.toggle("has-fate", hisFate);
  if (hisFate) setTimeout(() => SoundFX.playStamp(cat), 1250);
  else SoundFX.playStamp(cat);
  dom.endingIdLabel.textContent = `${arcanaText(caseObj.tarot)}　${nine.place}`;
  dom.newUnlockPill.classList.toggle("hidden", !isNew);
  dom.newUnlockPill.textContent = typeof I18N !== "undefined" ? I18N.t("newUnlock") : "新收錄";

  // 結局版畫畫的是當年的下場，只有 2／2 才能看到
  dom.endingPlate.classList.remove("is-card");
  dom.endingPlate.innerHTML = WoodcutArt.ending(caseId, won, path[0] * 3 + path[1]);
  if (hisFate) dom.endingPlate.insertAdjacentHTML("beforeend", `<span class="his-fate" aria-hidden="true">${WoodcutArt.ending(caseId, true)}<b>當年</b></span>`);
  WoodcutArt.settle(dom.endingPlate);
  dom.endingStamp.className = `rubber-stamp cat-${cat}`;
  dom.endingStamp.textContent = won ? (legend ? "都市傳說" : real.category === "honorable" ? "榮譽提名" : "正式得主") : upright ? (survived ? goal.yes : goal.no) : "落選";
  dom.endingTitle.textContent = ending.title;
  dom.endingOutcome.textContent = ending.text;
  document.getElementById("endingCard").innerHTML = won && I18N.getLang() === "zh" ? Reading.endLine(caseId) : "";
  // 列出玩家自己選的兩步；只列選了什麼，不標哪一步對
  dom.endingPicks.replaceChildren(...path.map((p, i) => {
    const li = document.createElement("li");
    li.textContent = nine.steps[`step${i + 1}`].options[p];
    return li;
  }));

  // 底下那句話就是成績，只報總數、不說是哪一步；數字不另外寫
  dom.syncBanner.className = `sync-banner sync-${won || survived ? "match" : hits ? "safer" : "worse"}`;
  dom.syncLabel.textContent = "";
  dom.syncNote.textContent = won ? closingLine(real) : upright ? (survived ? "" : goal === SURVIVE ? "這條路，你沒有活下來。" : `這條路，你沒有${goal.name}。`) : NINE_NOTES[hits];
  dom.syncNote.style.wordBreak = dom.syncNote.textContent.length <= 18 ? "keep-all" : ""; // 短句只在標點換行，不把詞拆開
  if (survived) dom.syncNote.innerHTML = `<b>${Turn.words(caseId)[1]}</b>${nine.upright.prophecy}`; // 跟轉正時看到的字一樣
  // 小牌只放這一局達成的那一面；沒達成就不放
  clearFaces();
  if (face && (won || survived)) {
    dom.syncBanner.classList.add("has-faces");
    dom.syncBanner.insertAdjacentHTML("beforeend", facesHtml(caseId, newUpright || isNew ? face : "", face));
    if (newUpright || isNew) setTimeout(() => SoundFX.playCardFlip(), 650);
  }

  if (won) {
    const { history } = real;
    dom.historyYear.textContent = history.location;
    dom.historyFact.textContent = history.fact;
    dom.historyScience.textContent = history.science;
    dom.cardMeaning.innerHTML = meaningHtml(caseId);
  }
  dom.historyBox.open = false;
  renderHistoryHead();
  setNineEndingUI(!won);
  Lore.paintEnding();
  if (fresh) Run.record({ caseId, face, hits, won, survived, title: ending.title, text: ending.text, stamp: dom.endingStamp.textContent });
  paintEndingMain();
  Run.paintEnding();
  Turn.paint();
  dom.endingUndoBtn.classList.add("hidden");

  dom.endingDossierCard.classList.remove("is-stamping");
  void dom.endingDossierCard.offsetWidth;
  dom.endingDossierCard.classList.add("is-stamping");
  dom.endingView.scrollTop = 0;
  switchView("ending");
}

// 牌義小字：解開真相才看得到
function meaningHtml(caseId) {
  const text = cardMeaning(caseId);
  return text ? `<b>${I18N.getTarotName(getCaseById(caseId).tarot)}</b>${text}` : "";
}

function clearFaces() {
  dom.syncBanner.classList.remove("has-faces");
  dom.syncBanner.querySelectorAll(".face-mini").forEach((el) => el.remove());
}

// 「事件檔案」標題帶來源標籤；還沒查過來源的案子沿用「改編」
function renderHistoryHead() {
  const head = document.querySelector(".history-box-head > span:first-child");
  if (!head || typeof I18N === "undefined") return;
  const ending = ENDINGS[state.currentEndingId];
  const source = ending && CASE_SOURCES[ending.caseId];
  const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("scroll") : "";
  head.innerHTML = `${ic} ${source ? I18N.t("historyBoxName") + I18N.t(`source_${source}`) : I18N.t("historyBoxTitle")}`;
}

// 還沒 2／2：史料與分享圖都會講出真相，先收起來
function setNineEndingUI(locked) {
  dom.historyBox.classList.toggle("hidden", locked);
  dom.endingShareBtn.classList.toggle("hidden", locked);
  dom.endingShareBtn.parentElement.classList.toggle("is-two", locked);
}

function undoStep() {
  if (state.history.length === 0) return;
  const prev = state.history.pop();
  state.currentNodeId = prev.nodeId;
  state.tags = prev.tags;
  SoundFX.playClick();
  switchView("play");
  renderPlayNode();
}

// 結局的結語：同一案固定同一句，正式得主平均輪流；都市傳說和活下來的人只用「他進化成功了」（其他句都在說當事人過世）
const CLOSING_COUNT = 15;
const CLOSING_EVOLVED = 3;
function closingLine(ending) {
  let n = CLOSING_EVOLVED;
  if (ending.category === "winner") {
    const winners = CASES.map((c) => ENDINGS[c.endingIds[0]]).filter((e) => e.category === "winner");
    n = Math.max(0, winners.indexOf(ending)) % CLOSING_COUNT;
  }
  else if (ending.category !== "legend" && !(ending.category === "honorable" && isNineCase(ending.caseId))) return ""; // 活下來的得主也用最後一句
  return typeof I18N !== "undefined" ? I18N.t(`closing_${n}`) : "";
}

function showEnding(endingId) {
  const rawEnding = ENDINGS[endingId];
  if (!rawEnding) return;
  state.currentEndingId = endingId;
  state.nineResult = null;
  window.GameReport?.end(true, endingId);
  clearFaces();
  setNineEndingUI(false);
  Lore.paintEnding();

  const isNew = !state.unlocked.has(endingId);
  if (isNew) {
    state.unlocked.add(endingId);
    saveProgress();
    updateTopBadge();
  }

  const rawCase = getCaseById(rawEnding.caseId);
  const caseObj = typeof I18N !== "undefined" ? I18N.localizeCase(rawCase) : rawCase;
  const ending = typeof I18N !== "undefined" ? I18N.localizeEnding(rawEnding, rawEnding.caseId) : rawEnding;
  const catInfo = CATEGORY_META[ending.category];
  const catLabel = typeof I18N !== "undefined" ? I18N.t("cat_" + ending.category) : catInfo.label;
  SoundFX.playStamp(ending.category);

  dom.endingIdLabel.textContent = `${arcanaText(caseObj.tarot)}　${yearText(caseObj)}`;
  dom.newUnlockPill.classList.toggle("hidden", !isNew);
  dom.newUnlockPill.textContent = typeof I18N !== "undefined" ? I18N.t("newUnlock") : "新收錄";

  // 有結局版畫的案子放橫幅場景；其餘把那張牌放在版畫中央
  const isSafe = ending.category === "safe";
  const plate = !isSafe && typeof WoodcutArt !== "undefined" ? WoodcutArt.render(caseObj.id, "end", { tall: true }) : null;
  dom.endingPlate.classList.toggle("is-card", !plate);
  dom.endingPlate.innerHTML = plate || TarotArt.getCardArtSVG(caseObj.id);
  if (plate) WoodcutArt.settle(dom.endingPlate);

  dom.endingStamp.className = `rubber-stamp ${catInfo.className}`;
  dom.endingStamp.innerHTML = `${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catLabel}`;
  dom.endingStamp.style.animation = "none";
  void dom.endingStamp.offsetWidth;
  dom.endingStamp.style.animation = "";

  dom.endingTitle.textContent = ending.title;

  const guessCase = isGuessCase(rawCase) && state.guess.total > 0;
  if (guessCase && dom.syncBanner) {
    const { hits, total } = state.guess;
    const status = hits === total ? "match" : hits > 0 ? "safer" : "worse";
    const tr = (k, p) => (typeof I18N !== "undefined" ? I18N.t(k, p) : k);
    dom.syncBanner.className = `sync-banner sync-${status}`;
    const marks = state.guess.log.map((ok) => `<i class="tally ${ok ? "is-hit" : "is-miss"}"></i>`).join("");
    dom.syncLabel.innerHTML = `${marks}<span>${tr("guessSyncLabel", { hits, total })}</span>`;
    dom.syncNote.textContent = closingLine(rawEnding);
    const prev = state.guessBest[rawCase.id];
    if (!prev || prev.total !== total || hits > prev.hits) {
      state.guessBest[rawCase.id] = { hits, total };
      saveGuessBest();
    }
  } else if (ending.sync && dom.syncBanner) {
    dom.syncBanner.className = `sync-banner sync-${ending.sync.status}`;
    const syncIcon = ending.sync.status === "match" && typeof TarotArt !== "undefined" ? `${TarotArt.icon("sync")} ` : "";
    dom.syncLabel.innerHTML = `${syncIcon}${ending.sync.label}`;
    dom.syncNote.textContent = ending.sync.note;
  }

  dom.endingOutcome.textContent = ending.outcome;
  dom.endingPicks.replaceChildren();

  renderHistoryHead();
  dom.historyYear.textContent = ending.history.location;
  dom.historyFact.textContent = ending.history.fact;
  dom.historyScience.textContent = ending.history.science;
  dom.cardMeaning.innerHTML = meaningHtml(caseObj.id);

  if (dom.endingDossierCard) {
    dom.endingDossierCard.classList.remove("is-stamping");
    void dom.endingDossierCard.offsetWidth;
    dom.endingDossierCard.classList.add("is-stamping");
  }

  if (dom.historyBox) dom.historyBox.open = false;

  const subActions = document.querySelector(".ending-sub-actions");
  if (subActions) subActions.classList.remove("hidden");
  const endNoUndo = isGuessCase(rawCase);
  dom.endingUndoBtn.classList.toggle("hidden", endNoUndo);
  dom.endingUndoBtn.disabled = endNoUndo || state.history.length === 0;
  if (dom.endingView) dom.endingView.scrollTop = 0;
  switchView("ending");
}

// === 4. 牌冊裡點開的一張牌 ===
function openCaseModal(caseId) {
  state.modalCaseId = caseId;
  renderBigCard();
  dom.almanacModal.classList.remove("hidden");
  dom.bigCard.querySelector(".big-close").focus({ preventScroll: true });
}

function closeAlmanac() {
  SoundFX.playClick();
  dom.almanacModal.classList.add("hidden");
}

function renderBigCard() {
  const rawCase = getCaseById(state.modalCaseId);
  const caseObj = viewCase(rawCase);
  const id = rawCase.id;
  const arcana = TAROT_DECK.find((c) => c.caseId === id);
  const faces = hasFaces(id) ? getFaces(id) : null;
  const listed = Object.entries(ENDINGS).filter(([, e]) => e.caseId === id && isListedEnding(e));
  const got = listed.filter(([key]) => state.unlocked.has(key));
  const isShown = faces ? faces.upright || faces.reversed : rawCase.endingIds.some((key) => state.unlocked.has(key));
  let face = faces ? dealFace(id) : null;
  const sideArt = () => (isShown && showsWoodcut()
    ? TarotArt.getCardArtSVG(id)
    : TarotArt.getOriginalArt(arcana.suit, getSuitCards(arcana.suit).indexOf(arcana), true));
  // 露在旁邊的小牌就是另一面，點了對調
  const otherSide = () => `${showsWoodcut() ? TarotArt.getOriginalArt(arcana.suit, getSuitCards(arcana.suit).indexOf(arcana)) : TarotArt.getCardArtSVG(id)}<span>${I18N.t(showsWoodcut() ? "seeTarot" : "seeWoodcut")}</span>`;
  // 還沒收到的結局只報數目：線索等於把答案寫出來
  const count = isNineCase(id) ? (got.length ? I18N.t("recordFact") : "") : I18N.t("recordCount", { n: got.length, m: listed.length });
  const records = got.map(([, raw]) => {
    const ending = I18N.localizeEnding(raw, id);
    return `<li><span class="cat-pill ${CATEGORY_META[ending.category].className}">${I18N.t("cat_" + ending.category)}</span><h3>${ending.title}</h3><p>${ending.history.fact}</p></li>`;
  }).join("");

  const said = I18N.getLang() === "zh" ? Object.entries(Reading.told(arcana.suit, getSuitCards(arcana.suit).indexOf(arcana))) : [];
  const saidCount = said.reduce((n, [, who]) => n + who.length, 0);
  const lists = {
    fact: `${records}${got.length && cardMeaning(id) ? `<li class="card-meaning">${meaningHtml(id)}</li>` : ""}`,
    said: said.map(([meaning, who]) => `<li class="big-said"><h3>${meaning}</h3>${who.map((w) => `<p>${w}</p>`).join("")}</li>`).join(""),
  };

  dom.bigCard.classList.remove("is-reading");
  dom.bigCard.innerHTML = `
    <div class="big-paper">
    <div class="big-art ${isShown ? "is-got" : ""}">${sideArt()}</div>
    ${isShown ? `<button class="big-side" type="button">${otherSide()}</button>` : ""}
    <ul class="big-records"></ul>
    <div class="big-text ${faces ? "has-faces" : ""}">
      ${faces ? facesHtml(id) : ""}
      <h2 id="almanacTitle">${I18N.getTarotName(arcana)}</h2>
      <p class="big-prophecy">${breakProphecy(caseObj.tarot.prophecy)}</p>
    </div>
    <div class="big-meta">
      <span class="big-goal ${saidCount ? "hidden" : ""}">${caseObj.year}</span>
      ${guessResultHtml(id)}
      ${saidCount ? `<button class="big-count" type="button" data-list="said" aria-expanded="false">說過 ${saidCount} 人</button>` : ""}
      ${count ? `<button class="big-count" type="button" data-list="fact" aria-expanded="false" ${got.length ? "" : "disabled"}>${count}</button>` : ""}
    </div>
    </div>
    <button class="big-play ticket" type="button"><span>${I18N.t("playThisCase")}</span><i>→</i></button>
    <button class="big-close slip-x" type="button">${I18N.t("closeAlmanac")}</button>
  `;
  dom.bigCard.querySelector(".big-close").addEventListener("click", closeAlmanac);
  dom.bigCard.querySelector(".big-play").addEventListener("click", () => {
    closeAlmanac();
    Run.begin(null);
    startCase(id, face);
  });
  const sideBtn = dom.bigCard.querySelector(".big-side");
  if (sideBtn) sideBtn.addEventListener("click", () => {
    localStorage.setItem(SIDE_STORAGE_KEY, showsWoodcut() ? "tarot" : "woodcut");
    SoundFX.playCardFlip();
    dom.bigCard.querySelector(".big-art").innerHTML = sideArt();
    sideBtn.innerHTML = otherSide();
    if (state.activeView !== "almanac") return;
    const top = dom.caseList.scrollTop;
    renderAlmanacBook();
    dom.caseList.scrollTop = top;
  });
  // 有正逆位的牌：點左右小牌換面，大圖跟著轉
  const showFace = () => {
    dom.bigCard.querySelector(".big-art").classList.toggle("is-reversed", face === "reversed");
    dom.bigCard.querySelector(".big-prophecy").textContent = faceProphecy(caseObj, face);
    dom.bigCard.querySelector(".big-goal").textContent = faceGoal(id, face);
    dom.bigCard.querySelectorAll(".face-mini").forEach((el) => {
      const on = el.classList.contains(`is-${face}`);
      el.classList.toggle("is-picked", on);
      el.setAttribute("aria-pressed", String(on));
    });
  };
  if (faces) {
    dom.bigCard.querySelectorAll(".face-mini").forEach((el) => {
      el.setAttribute("role", "button");
      el.tabIndex = 0;
      const pick = () => {
        face = el.classList.contains("is-upright") ? "upright" : "reversed";
        SoundFX.playCardFlip();
        showFace();
      };
      el.addEventListener("click", pick);
      el.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        pick();
      });
    });
    showFace();
  }
  const countBtns = dom.bigCard.querySelectorAll(".big-count");
  countBtns.forEach((btn) => btn.addEventListener("click", () => {
    SoundFX.playClick();
    const open = btn.getAttribute("aria-expanded") !== "true";
    countBtns.forEach((el) => el.setAttribute("aria-expanded", String(open && el === btn)));
    const list = dom.bigCard.querySelector(".big-records");
    if (open) list.innerHTML = lists[btn.dataset.list];
    list.scrollTop = 0;
    dom.bigCard.classList.toggle("is-reading", open);
  }));
}

function bindEvents() {
  if (dom.enterArchiveBtn) {
    document.getElementById("enterDeck").innerHTML = [-2, -1, 0, 1, 2].map((i) => `<i style="--i:${i}">${TarotArt.getCardBackSVG()}</i>`).join("");
    let isEnteringArchive = false;
    dom.enterArchiveBtn.addEventListener("click", () => {
      if (isEnteringArchive) return;
      isEnteringArchive = true;

      SoundFX.playCardFlip();
      if (SoundFX.startBGM) SoundFX.startBGM();

      if (dom.introView) dom.introView.classList.add("is-leaving");
      setTimeout(() => {
        if (dom.introView) dom.introView.classList.remove("is-leaving");
        const reading = I18N.getLang() === "zh" && !new URLSearchParams(location.search).get("try");
        if (reading) Reading.enter();
        else renderHome(true);
        if (dom.topBar) dom.topBar.classList.add("is-entering");
        if (!reading) playDeal();

        setTimeout(() => {
          if (dom.topBar) dom.topBar.classList.remove("is-entering");
          isEnteringArchive = false;
        }, 420);
      }, 320);
    });
  }

  if (dom.brandTitleBtn) {
    dom.brandTitleBtn.addEventListener("click", () => {
      SoundFX.playClick();
      renderIntro();
    });
  }

  dom.reshuffleBtn.addEventListener("click", redrawCards);
  dom.homeView.addEventListener("click", (e) => {
    if (!gatherAnims || dom.reshuffleBtn.contains(e.target)) return;
    e.stopPropagation();
    gatherAnims.forEach((a) => a.finish());
  }, true);

  dom.enterDrawnCaseBtn.addEventListener("click", () => {
    if (!state.selectedDrawCaseId) return;
    SoundFX.playClick();
    Run.begin(state.selectedDrawCaseId);
    startCase(state.selectedDrawCaseId, state.drawFaces[state.selectedDrawCaseId]);
  });

  dom.backToDrawBtn.addEventListener("click", () => {
    SoundFX.playClick();
    backToDesk();
  });

  dom.openAlmanacBtn.addEventListener("click", () => {
    SoundFX.playClick();
    renderAlmanacBook();
  });

  dom.endingAlmanacBtn.addEventListener("click", () => {
    SoundFX.playClick();
    renderAlmanacBook();
  });

  dom.undoBtn.addEventListener("click", undoStep);
  dom.endingUndoBtn.addEventListener("click", undoStep);

  dom.restartCaseBtn.addEventListener("click", () => {
    SoundFX.playClick();
    startCase(state.currentCaseId);
  });

  dom.backHomeBtn.addEventListener("click", () => {
    SoundFX.playClick();
    backToDesk();
  });

  const again = () => startCase(state.currentCaseId);
  const onward = () => {
    if (I18N.getLang() === "zh") return Reading.next();
    renderHome(true);
    playDeal();
  };
  dom.endingHomeBtn.addEventListener("click", () => {
    SoundFX.playClick();
    if (Run.next()) return;
    if (dom.endingView.classList.contains("is-turn")) Turn.open();
    else if (dom.endingView.classList.contains("is-retry")) again();
    else onward();
  });
  dom.endingRestartBtn.addEventListener("click", () => {
    SoundFX.playClick();
    if (dom.endingView.matches(".is-retry, .is-turn")) onward();
    else again();
  });

  // Esc：先關圖鑑；牌冊翻頁畫面則回到抽牌
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!dom.almanacModal.classList.contains("hidden")) {
      e.preventDefault();
      closeAlmanac();
      if (dom.openAlmanacBtn && dom.openAlmanacBtn.offsetParent) dom.openAlmanacBtn.focus({ preventScroll: true });
      return;
    }
    if (dom.backToDrawBtn && dom.backToDrawBtn.offsetParent) {
      e.preventDefault();
      dom.backToDrawBtn.click();
    }
  });
  dom.almanacModal.addEventListener("click", (e) => {
    if (e.target === dom.almanacModal) closeAlmanac();
  });

  dom.resetProgressBtn.addEventListener("click", () => {
    // 第一下只換字，三秒內再按一次才清：不跳瀏覽器的對話框
    const btn = dom.resetProgressBtn;
    if (btn.classList.contains("is-armed") && Date.now() - state.resetArmedAt < 500) return; // 手滑連點不算第二下
    state.resetArmedAt = Date.now();
    clearTimeout(state.resetTimer);
    const armed = btn.classList.toggle("is-armed");
    btn.textContent = uiText(armed ? "confirmReset" : "resetProgress", armed ? "再按一次，全部清掉" : "清除收集紀錄");
    if (armed) {
      state.resetTimer = setTimeout(() => {
        btn.classList.remove("is-armed");
        btn.textContent = uiText("resetProgress", "清除收集紀錄");
      }, 3000);
      return;
    }
    state.unlocked.clear();
    state.heldBack = [];
    state.nineBest = {};
    state.nineMisses = {};
    state.nineStrike = {};
    state.nineWalked = {};
    state.uprights.clear();
    state.freshCard = null;
    Run.wipe();
    Reading.wipe();
    state.drawnCaseIds = [];
    saveUprights();
    saveNineBest();
    saveProgress();
    updateTopBadge();
    if (!dom.almanacView.classList.contains("hidden")) {
      renderAlmanacBook();
    } else if (!dom.homeView.classList.contains("hidden")) {
      renderHome(false);
    }
  });

  if (dom.muteBtn) {
    // 喇叭按鈕打開音量條（拉到 0 就是靜音）
    const pop = document.createElement("div");
    pop.className = "volume-pop hidden";
    pop.innerHTML = `<input type="range" min="0" max="100" step="5" aria-label="volume"><span class="volume-val"></span>`;
    dom.muteBtn.parentElement.style.position = "relative";
    dom.muteBtn.parentElement.appendChild(pop);
    const range = pop.querySelector("input");
    const val = pop.querySelector(".volume-val");
    const paintVol = () => {
      const v = Math.round(SoundFX.getVolume() * 100);
      range.value = v;
      val.textContent = v;
      if (typeof TarotArt !== "undefined") dom.muteBtn.innerHTML = TarotArt.icon(v <= 0 ? "soundOff" : "soundOn");
    };
    paintVol();
    dom.muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      pop.classList.toggle("hidden");
      paintVol();
    });
    range.addEventListener("input", () => {
      SoundFX.setVolume(Number(range.value) / 100);
      paintVol();
    });
    range.addEventListener("change", () => SoundFX.playClick());
    pop.addEventListener("pointerdown", (e) => e.stopPropagation());
    document.addEventListener("pointerdown", () => pop.classList.add("hidden"));
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (typeof I18N === "undefined") return;
      SoundFX.playClick();
      I18N.setLang(btn.dataset.lang);
      if (I18N.getLang() === "zh") state.drawnCaseIds = []; // 切回中文：接回桌上那一局
      applyI18nUI();
      if (state.activeView === "intro") renderIntro();
      else if (state.activeView === "home" || ["reading", "edition"].includes(state.activeView)) backToDesk(); // 解牌和號外只有中文
      else if (state.activeView === "almanac") renderAlmanacBook();
      else if (state.activeView === "play") renderPlayNode();
      else if (state.activeView === "ending" && state.nineResult) showNineEnding();
      else if (state.activeView === "ending" && state.currentEndingId) showEnding(state.currentEndingId);
      if (dom.almanacModal && !dom.almanacModal.classList.contains("hidden")) {
        renderBigCard();
      }
    });
  });

  if (dom.endingShareBtn) {
    dom.endingShareBtn.addEventListener("click", async () => {
      if (typeof DarwinShareCard === "undefined" || !state.currentEndingId) return;
      const ending = ENDINGS[state.currentEndingId];
      const caseObj = ending ? getCaseById(ending.caseId) : null;
      if (!ending || !caseObj) return;
      SoundFX.playClick();
      dom.endingShareBtn.disabled = true;
      dom.endingShareBtn.textContent = typeof I18N !== "undefined" ? I18N.t("shareGenerating") : "製作中…";
      try {
        await DarwinShareCard.shareOrDownload(caseObj, ending, typeof I18N !== "undefined" ? I18N.getLang() : "zh");
      } catch (err) {
        console.error(err);
      } finally {
        dom.endingShareBtn.disabled = false;
        dom.endingShareBtn.textContent = typeof I18N !== "undefined" ? I18N.t("shareBtn") : "分享";
      }
    });
  }

  if (dom.stageFrame) {
    dom.stageFrame.addEventListener("click", () => {
      if (state.isAnimating && typeof SceneStage !== "undefined") {
        SceneStage.skipAction();
      }
    });
  }

  if (dom.caseList) {
    let touchStartX = 0;
    dom.caseList.addEventListener("touchstart", (e) => {
      if (e.changedTouches && e.changedTouches[0]) {
        touchStartX = e.changedTouches[0].clientX;
      }
    }, { passive: true });
    dom.caseList.addEventListener("touchend", (e) => {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) < 50) return;
      // 左右滑換花色
      const keys = [...dom.suitTabs.querySelectorAll(".suit-tab")].map((el) => el.dataset.suit);
      const next = keys[keys.indexOf(state.almanacSuit) + (dx < 0 ? 1 : -1)];
      if (next) selectSuit(next);
    }, { passive: true });
  }
}

function hydrateIcons() {
  if (typeof TarotArt === "undefined") return;
  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = TarotArt.icon(el.dataset.icon);
  });
}

function init() {
  normalizeCasesAndEndings();
  hydrateIcons();
  loadNineBest();
  loadUprights();
  loadProgress();
  loadGuessBest();
  if (typeof SoundFX !== "undefined" && SoundFX.initBGM) {
    SoundFX.initBGM();
  }
  if (typeof SceneStage !== "undefined" && dom.sceneCanvas) {
    SceneStage.init(dom.sceneCanvas);
  }
  bindEvents();
  applyI18nUI();
  renderIntro();
}

init();
