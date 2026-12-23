/**
 * 達爾文檔案館：人類決策實錄 - 抽塔羅開局 × 3×4 大阿爾克那牌冊
 */

const STORAGE_KEY = "darwin_almanac_v1_unlocked";
const PAGE_SIZE = 12; // 3×4 單頁不滾動牌冊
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
  filter: "all",
  modalCaseId: null, // 若設定，圖鑑彈窗僅顯示該張大牌的結局與預言
  almanacSuit: "major",
  page: 0,
  drawnCaseIds: [],
  selectedDrawCaseId: null,
  isAnimating: false,
  // 2026-12-14：三選一猜當年選擇
  guess: { hits: 0, total: 0, log: [] },
  guessBest: {}, // { caseId: { hits, total } }
  guessLocked: false,
  // 2026-12-19：九種走法（兩段各三個念頭，九個結局）
  nineRun: false,
  ninePath: [],
  nineResult: null, // { caseId, path }
  nineBest: {}, // { caseId: 0 | 1 | 2 }
  uprights: new Set(), // 收到正位（走到活著的結局）的 caseId
  heldBack: [], // 舊玩法解鎖過、但新玩法還沒 2／2 的結局，先不顯示也不刪
};

const dom = {
  topBar: document.getElementById("topBar"),
  brandTitleBtn: document.getElementById("brandTitleBtn"),
  introView: document.getElementById("introView"),
  enterArchiveBtn: document.getElementById("enterArchiveBtn"),
  introHint: document.getElementById("introHint"),
  codexTransition: document.getElementById("codexTransition"),

  homeView: document.getElementById("homeView"),
  almanacView: document.getElementById("almanacView"),
  playView: document.getElementById("playView"),
  endingView: document.getElementById("endingView"),

  homeCollected: document.getElementById("homeCollected"),
  reshuffleBtn: document.getElementById("reshuffleBtn"),
  drawPrompt: document.getElementById("drawPrompt"),
  drawFan: document.getElementById("drawFan"),
  prophecyPlaceholder: document.getElementById("prophecyPlaceholder"),
  prophecyContent: document.getElementById("prophecyContent"),
  prophecyArcana: document.getElementById("prophecyArcana"),
  prophecyMeta: document.getElementById("prophecyMeta"),
  prophecyText: document.getElementById("prophecyText"),
  prophecyBadges: document.getElementById("prophecyBadges"),
  enterDrawnCaseBtn: document.getElementById("enterDrawnCaseBtn"),

  backToDrawBtn: document.getElementById("backToDrawBtn"),
  bookProgressText: document.getElementById("bookProgressText"),
  suitTabs: document.getElementById("suitTabs"),
  caseList: document.getElementById("caseList"),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  pageIndicator: document.getElementById("pageIndicator"),

  almanacCountBadge: document.getElementById("almanacCountBadge"),
  filterAllBtn: document.getElementById("filterAllBtn"),
  openAlmanacBtn: document.getElementById("openAlmanacBtn"),
  openAlmanacText: document.getElementById("openAlmanacText"),
  closeAlmanacBtn: document.getElementById("closeAlmanacBtn"),
  almanacModal: document.getElementById("almanacModal"),
  almanacTitle: document.getElementById("almanacTitle"),
  almanacList: document.getElementById("almanacList"),
  almanacProgressText: document.getElementById("almanacProgressText"),
  filterTabs: document.getElementById("filterTabs"),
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
  endingDossierCard: document.getElementById("endingDossierCard"),
  historyBox: document.getElementById("historyBox"),
  historyYear: document.getElementById("historyYear"),
  historyFact: document.getElementById("historyFact"),
  historyScience: document.getElementById("historyScience"),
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
      if (!c.tarot.upright) c.tarot.upright = "審慎避險";
      // 2026-12-05：沒有逆位關鍵字時留空，顯示時改用分類名稱（避免出現「逆位・逆位留名」）
      if (!c.tarot.reversed) c.tarot.reversed = c.tarot.keyword || "";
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

// 正逆位：一張牌兩面。正位＝走到活著的結局，逆位＝2／2（跟當年的得主走同一條路）
const UPRIGHT_STORAGE_KEY = "darwin_almanac_v1_upright";

function hasFaces(caseId) {
  return isNineCase(caseId) && NINE_CASES[caseId].endings.flat().some((e) => e && e.alive);
}

function getFaces(caseId) {
  return { upright: state.uprights.has(caseId), reversed: state.nineBest[caseId] === 2 };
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

// 左正位、右逆位兩張小牌；還沒收到的是牌背，底下寫怎麼拿，fresh 指這次剛收到的那面
function facesHtml(caseId, fresh = "") {
  const got = getFaces(caseId);
  return [["upright", "正位", "活下來"], ["reversed", "逆位", "2／2"]]
    .map(([key, name, how]) => `<div class="face-mini is-${key} ${got[key] ? "is-got" : ""} ${fresh === key ? "is-new" : ""}"><span class="face-art">${got[key] ? TarotArt.getCardArtSVG(caseId) : TarotArt.getCardBackSVG("")}</span><span class="face-name">${got[key] ? name : how}</span></div>`)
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
    return n == null ? "" : `<span class="guess-chip">${short ? `${n}/2` : `最佳 ${n}／2`}</span>`;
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
  if (typeof TAROT_DECK !== "undefined") {
    return TAROT_DECK.filter((c) => c.suit === suitKey);
  }
  return MAJOR_ARCANA;
}

function updateTopBadge() {
  const { unlockedArcana } = getArcanaStats();
  const totalDeck = typeof TAROT_DECK !== "undefined" ? TAROT_DECK.length : MAJOR_ARCANA.length;
  dom.almanacCountBadge.textContent = `${unlockedArcana}/${totalDeck}`;

  if (dom.homeCollected) {
    dom.homeCollected.textContent = typeof I18N !== "undefined"
      ? I18N.t("homeCollected", { done: unlockedArcana, total: CASES.length })
      : `已收集 ${unlockedArcana} / ${CASES.length}`;
  }
  if (dom.bookProgressText) dom.bookProgressText.textContent = `${unlockedArcana} / ${totalDeck}`;
  if (dom.filterAllBtn) {
    const n = Object.values(ENDINGS).filter(isListedEnding).length;
    dom.filterAllBtn.textContent = typeof I18N !== "undefined" ? I18N.t("filterAll", { n }) : `全部 (${n})`;
  }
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
  document.getElementById("closeAlmanacBtn")?.setAttribute("aria-label", I18N.t("closeAlmanac"));
  if (dom.openAlmanacText) dom.openAlmanacText.textContent = I18N.t("codexBtn");
  if (dom.muteBtn) {
    dom.muteBtn.title = I18N.t("soundToggle");
    dom.muteBtn.setAttribute("aria-label", I18N.t("soundToggle"));
  }

  const introTitle = document.querySelector(".intro-title");
  const introSub = document.querySelector(".intro-sub");
  const introPremise = document.querySelector(".intro-premise");
  const introBack = document.querySelector(".intro-back-link");
  if (introTitle) introTitle.textContent = I18N.t("introTitle");
  if (introSub) introSub.textContent = I18N.t("introSub");
  const introEpigraph = document.getElementById("introEpigraph");
  if (introEpigraph) introEpigraph.textContent = I18N.t("introEpigraph");
  if (introPremise) introPremise.innerHTML = I18N.t("introPremise").replace(/\n/g, "<br />");
  const introDarwinLabel = document.getElementById("introDarwinLabel");
  const introDarwinBody = document.getElementById("introDarwinBody");
  if (introDarwinLabel) introDarwinLabel.textContent = I18N.t("introDarwinLabel");
  if (introDarwinBody) introDarwinBody.textContent = I18N.t("introDarwinBody");
  if (dom.enterArchiveBtn) dom.enterArchiveBtn.textContent = I18N.t("freeExploreBtn");
  if (introBack) introBack.textContent = I18N.t("introBackLink");

  const ruleSpans = document.querySelectorAll(".intro-rule > span:last-child");
  if (ruleSpans.length >= 3) {
    ruleSpans[0].innerHTML = `<strong>${I18N.t("rule1Title")}</strong> ${I18N.t("rule1Body")}`;
    ruleSpans[1].innerHTML = `<strong>${I18N.t("rule2Title")}</strong> ${I18N.t("rule2Body")}`;
    ruleSpans[2].innerHTML = `<strong>${I18N.t("rule3Title")}</strong> ${I18N.t("rule3Body")}`;
  }

  if (dom.drawPrompt) dom.drawPrompt.textContent = I18N.t("drawPrompt");
  if (dom.reshuffleBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("shuffle") : "";
    dom.reshuffleBtn.innerHTML = `${ic} ${I18N.t("reshuffleBtn")}`;
  }
  if (dom.prophecyPlaceholder) dom.prophecyPlaceholder.textContent = I18N.t("prophecyPlaceholder");
  if (dom.enterDrawnCaseBtn) dom.enterDrawnCaseBtn.textContent = I18N.t("enterDrawnCaseBtn");
  if (dom.backToDrawBtn) dom.backToDrawBtn.textContent = I18N.t("backToDrawBtn");
  const bookTitle = document.querySelector(".almanac-book-title");
  if (bookTitle) bookTitle.textContent = I18N.t("almanacBookTitle");
  if (dom.prevPageBtn) dom.prevPageBtn.textContent = I18N.t("prevPageBtn");
  if (dom.nextPageBtn) dom.nextPageBtn.textContent = I18N.t("nextPageBtn");
  if (dom.undoBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("undo") : "";
    dom.undoBtn.innerHTML = `${ic} ${I18N.t("playUndoBtn")}`;
  }
  if (dom.restartCaseBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("shuffle") : "";
    dom.restartCaseBtn.innerHTML = `${ic} ${I18N.t("playRestartBtn")}`;
  }
  if (dom.backHomeBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("cards") : "";
    dom.backHomeBtn.innerHTML = `${ic} ${I18N.t("playHomeBtn")}`;
  }
  if (dom.endingShareBtn && !dom.endingShareBtn.disabled) {
    dom.endingShareBtn.textContent = I18N.t("shareBtn");
  }
  if (dom.endingUndoBtn) dom.endingUndoBtn.textContent = I18N.t("undoBtn");
  if (dom.endingRestartBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("shuffle") : "";
    dom.endingRestartBtn.innerHTML = `${ic} ${I18N.t("replayBtn")}`;
  }
  if (dom.endingAlmanacBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("book") : "";
    dom.endingAlmanacBtn.innerHTML = `${ic} ${I18N.t("viewCodexBtn")}`;
  }
  if (dom.endingHomeBtn) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("cards") : "";
    dom.endingHomeBtn.innerHTML = `${ic} ${I18N.t("endingNextBtn")}`;
  }

  renderHistoryHead();
  if (dom.resetProgressBtn) dom.resetProgressBtn.textContent = I18N.t("resetProgress");
  if (dom.suitTabs) {
    dom.suitTabs.querySelectorAll("[data-suit]").forEach((btn) => {
      btn.textContent = I18N.getSuitName(btn.dataset.suit);
    });
  }
  if (dom.filterTabs) {
    ["winner", "honorable", "legend", "safe"].forEach((cat) => {
      const btn = dom.filterTabs.querySelector(`[data-filter="${cat}"]`);
      if (btn) {
        const ic = typeof TarotArt !== "undefined" ? TarotArt.icon(cat) : "";
        btn.innerHTML = `${ic} ${I18N.t("cat_" + cat)}`;
      }
    });
  }
  updateTopBadge();
}

function switchView(viewName) {
  state.activeView = viewName;
  if (dom.introView) dom.introView.classList.toggle("hidden", viewName !== "intro");
  if (dom.topBar) dom.topBar.classList.toggle("hidden", viewName === "intro");
  dom.homeView.classList.toggle("hidden", viewName !== "home");
  dom.almanacView.classList.toggle("hidden", viewName !== "almanac");
  dom.playView.classList.toggle("hidden", viewName !== "play");
  dom.endingView.classList.toggle("hidden", viewName !== "ending");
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
  return /\d/.test(c.year) || typeof I18N === "undefined" ? c.year : I18N.t("cat_legend");
}

// 畫面上用的案件資料（翻譯過的文字）
function viewCase(rawCase) {
  const c = typeof I18N !== "undefined" ? I18N.localizeCase(rawCase) : rawCase;
  return c ? { ...c, year: yearText(c) } : c;
}

function pickThreeCases() {
  // 優先抽還沒玩過的案子
  const guessCases = CASES.filter(isGuessCase);
  const nineCases = CASES.filter((c) => isNineCase(c.id));
  const base = nineCases.length >= 3 ? nineCases : GUESS_TRIAL_ONLY && guessCases.length >= 3 ? guessCases : CASES;
  const fresh = base.filter((c) => !c.endingIds.some((id) => state.unlocked.has(id)));
  const pool = fresh.length >= 3 ? [...fresh] : [...base];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  state.drawnCaseIds = pool.slice(0, 3).map((c) => c.id);
  state.selectedDrawCaseId = null;
}

function renderHome(reshuffle = false) {
  updateTopBadge();
  if (reshuffle || state.drawnCaseIds.length !== 3) {
    pickThreeCases();
  }

  dom.drawFan.innerHTML = "";
  dom.prophecyPlaceholder.classList.remove("hidden");
  dom.prophecyContent.classList.add("hidden");
  dom.drawPrompt.textContent = typeof I18N !== "undefined" ? I18N.t("drawPrompt") : "憑直覺抽取一張命運牌";

  state.drawnCaseIds.forEach((caseId) => {
    const rawC = getCaseById(caseId);
    if (!rawC) return;
    const c = viewCase(rawC);
    const roman = c.tarot ? c.tarot.roman : "?";
    const backRank = rankText(rawC.tarot ? rawC.tarot.roman : "?", true);
    const isSelected = state.selectedDrawCaseId === c.id;
    const isDimmed = state.selectedDrawCaseId && !isSelected;

    const card = document.createElement("article");
    card.className = `tarot-card draw-card ${isSelected ? "is-flipped is-selected" : ""} ${isDimmed ? "is-dimmed" : ""}`;
    card.innerHTML = `
      <div class="tarot-card-3d">
        <div class="tarot-face tarot-back">
          <div class="tarot-inner">
            <div class="tarot-top">
              <span class="tarot-roman">${roman}</span>
              <span class="tarot-status-dot"></span>
            </div>
            <div class="tarot-art-box">
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardBackSVG(backRank) : ""}
            </div>
            <div class="tarot-nameplate">
              <div class="tarot-year">${c.year}</div>
              <div class="tarot-location">${c.location}</div>
            </div>
          </div>
        </div>

        <div class="tarot-face tarot-front">
          <div class="tarot-inner">
            <div class="tarot-top">
              <span class="tarot-roman">${roman}</span>
              <span class="tarot-status-dot synced"></span>
            </div>
            <div class="tarot-art-box">
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardArtSVG(c.id) : ""}
            </div>
            <div class="tarot-nameplate">
              <div class="tarot-year">${c.tarot ? c.tarot.name : c.year}</div>
              <div class="tarot-location">${c.location}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    card.addEventListener("click", () => {
      if (state.selectedDrawCaseId === c.id) {
        SoundFX.playClick();
        startCase(c.id);
        return;
      }
      SoundFX.playCardFlip();
      state.selectedDrawCaseId = c.id;
      updateDrawnCardsSelection();
      showProphecyForCase(c);
    });

    dom.drawFan.appendChild(card);
  });

  if (state.selectedDrawCaseId) {
    const selectedCase = getCaseById(state.selectedDrawCaseId);
    if (selectedCase) showProphecyForCase(selectedCase);
  }

  switchView("home");
}

function updateDrawnCardsSelection() {
  const cards = dom.drawFan.querySelectorAll(".draw-card");
  cards.forEach((cardEl, idx) => {
    const cid = state.drawnCaseIds[idx];
    const isSelected = cid === state.selectedDrawCaseId;
    cardEl.classList.toggle("is-flipped", isSelected);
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

function showProphecyForCase(rawCaseObj) {
  const caseObj = viewCase(rawCaseObj);
  dom.prophecyPlaceholder.classList.add("hidden");
  dom.prophecyContent.classList.remove("hidden");
  dom.drawPrompt.textContent = typeof I18N !== "undefined" ? I18N.t("drawPrompt") : "命運已翻開，點擊「進入歷史現場」開始抉擇";

  dom.prophecyArcana.textContent = `${arcanaText(caseObj.tarot)}`;
  dom.prophecyMeta.textContent = `${caseObj.year} · ${caseObj.location}`;
  dom.prophecyText.textContent = caseObj.tarot.prophecy || "";

  dom.prophecyBadges.innerHTML = guessResultHtml(rawCaseObj.id);
}

// === 2. 圖鑑頁：3×4 翻頁 78 張牌冊 ===
function renderAlmanacBook() {
  updateTopBadge();
  const suitCards = getSuitCards(state.almanacSuit);
  const totalPages = Math.max(1, Math.ceil(suitCards.length / PAGE_SIZE));
  state.page = Math.max(0, Math.min(state.page, totalPages - 1));
  const startIdx = state.page * PAGE_SIZE;
  const pageItems = suitCards.slice(startIdx, startIdx + PAGE_SIZE);

  if (dom.suitTabs && typeof DECK_SUITS !== "undefined") {
    dom.suitTabs.innerHTML = DECK_SUITS.map((s) => {
      const cards = getSuitCards(s.key);
      const unlocked = cards.filter((card) => {
        const c = card.caseId ? getCaseById(card.caseId) : null;
        return c && c.endingIds.some((id) => state.unlocked.has(id));
      }).length;
      const isActive = state.almanacSuit === s.key;
      const suitShort = typeof I18N !== "undefined" ? I18N.getSuitShortName(s.key) : s.short;
      return `<button type="button" class="suit-tab ${isActive ? "active" : ""}" data-suit="${s.key}"><span class="suit-tab-name">${suitShort}</span><span class="suit-tab-count">${unlocked}/${cards.length}</span></button>`;
    }).join("");

    dom.suitTabs.querySelectorAll(".suit-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.almanacSuit === btn.dataset.suit) return;
        SoundFX.playClick();
        state.almanacSuit = btn.dataset.suit;
        state.page = 0;
        renderAlmanacBook();
      });
    });
  }

  dom.pageIndicator.textContent =
    typeof I18N !== "undefined"
      ? I18N.t("pageIndicator", { page: state.page + 1, total: totalPages })
      : `第 ${state.page + 1} / ${totalPages} 頁`;
  dom.prevPageBtn.disabled = state.page <= 0;
  dom.nextPageBtn.disabled = state.page >= totalPages - 1;
  dom.caseList.innerHTML = "";

  pageItems.forEach((arcana) => {
    const rawC = arcana.caseId ? getCaseById(arcana.caseId) : null;
    const cardName = typeof I18N !== "undefined" ? I18N.getTarotName(arcana) : arcana.name;
    if (!rawC) {
      const slot = document.createElement("div");
      slot.className = "tarot-slot-empty";
      const placeholderTitle = arcana.plannedTitle ? arcana.plannedTitle : "待收錄";
      slot.innerHTML = `
        <span class="slot-roman">${rankText(arcana.roman)}</span>
        <span class="slot-label">${cardName}</span>
        <span class="slot-label" style="font-size:8px;opacity:0.72;padding:0 4px;">${placeholderTitle}</span>
      `;
      dom.caseList.appendChild(slot);
      return;
    }
    const c = viewCase(rawC);

    const unlockedInCase = c.endingIds.filter((id) => state.unlocked.has(id)).length;
    const totalInCase = c.endingIds.length;
    const faces = hasFaces(c.id) ? getFaces(c.id) : null;
    const isComplete = faces ? faces.upright && faces.reversed : unlockedInCase === totalInCase;
    const isShown = faces ? faces.upright || faces.reversed : unlockedInCase > 0;

    const card = document.createElement("article");
    card.className = `tarot-card ${isShown ? "is-flipped" : ""} ${isComplete ? "is-complete" : ""} ${faces && faces.reversed ? "is-reversed" : ""}`;
    card.innerHTML = `
      <div class="tarot-card-3d">
        <div class="tarot-face tarot-back">
          <div class="tarot-inner">
            <div class="tarot-top">
              <span class="tarot-roman">${rankText(arcana.roman)}</span>
              <span class="tarot-status-dot"></span>
            </div>
            <div class="tarot-art-box">
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardBackSVG(rankText(arcana.roman, true)) : ""}
            </div>
            <div class="tarot-nameplate">
              <div class="tarot-year">${cardName}</div>
              <div class="tarot-location">${c.year}</div>
            </div>
          </div>
        </div>

        <div class="tarot-face tarot-front">
          <div class="tarot-inner">
            <div class="tarot-top">
              <span class="tarot-roman">${rankText(arcana.roman)}</span>
              ${guessResultHtml(c.id, true) || `<span class="tarot-status-dot ${isComplete ? "complete" : "synced"}"></span>`}
            </div>
            <div class="tarot-art-box">
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardArtSVG(c.id) : ""}
            </div>
            <div class="tarot-nameplate">
              <div class="tarot-year">${cardName}</div>
              <div class="tarot-location">${c.location}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    card.addEventListener("click", () => {
      SoundFX.playClick();
      openCaseModal(c.id);
    });

    dom.caseList.appendChild(card);
  });

  // 若本頁不足 12 張（第 2 頁有 10 張大牌），補齊 2 格保持 3×4 完整排版
  for (let i = pageItems.length; i < PAGE_SIZE; i++) {
    const blank = document.createElement("div");
    blank.className = "tarot-slot-empty";
    blank.innerHTML = `<span class="slot-roman">✦</span><span class="slot-label">${uiText("emptySlot", "檔案封存")}</span>`;
    dom.caseList.appendChild(blank);
  }

  switchView("almanac");
}

// === 3. 遊玩流程（含現場勘查、選項洗牌與三牌陣壓力） ===
// === 3. 遊玩流程（含選項順序洗牌） ===
function startCase(caseId) {
  const caseObj = getCaseById(caseId);
  if (!caseObj) return;

  state.currentCaseId = caseId;
  state.currentNodeId = isNineCase(caseId) ? "step1" : caseObj.startNode;
  state.tags = [];
  state.history = [];
  state.guess = { hits: 0, total: 0, log: [] };
  state.guessLocked = false;
  state.nineRun = isNineCase(caseId);
  state.ninePath = [];
  state.nineResult = null;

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

  choices.forEach((choice, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    const mainTxt = choice.label || choice.text || "";
    const letter = String.fromCharCode(65 + idx);

    btn.innerHTML = `<span class="choice-row"><span class="choice-idx">${letter}</span><span class="choice-text"><span class="choice-main">${mainTxt}</span></span></span>`;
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
  dom.playStepPill.textContent = `${stepIds.indexOf(state.currentNodeId) + 1} / ${stepIds.length}`;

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

  if (nine) renderNineChoices(node);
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
  if (typeof I18N !== "undefined") {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("cards") : "";
    dom.backHomeBtn.innerHTML = `${ic} ${I18N.t("playHomeBtn")}`;
  }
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
function renderNineChoices(step) {
  dom.choiceList.innerHTML = "";
  const prompt = document.createElement("p");
  prompt.className = "guess-prompt";
  prompt.textContent = step.ask;
  dom.choiceList.appendChild(prompt);
  shuffleList(step.options.map((label, i) => ({ label, i }))).forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.innerHTML = `<span class="choice-row"><span class="choice-idx">${String.fromCharCode(65 + idx)}</span><span class="choice-text"><span class="choice-main">${opt.label}</span></span></span>`;
    btn.addEventListener("click", () => pickNine(opt.i, btn));
    dom.choiceList.appendChild(btn);
  });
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
    state.nineResult = { caseId, path: [...path] };
    showNineEnding(true);
  }, 520);
}

const NINE_NOTES = [
  "你和當年的得主，想的完全不一樣。",
  "有一步，你和當年的得主想的一樣。",
];

function showNineEnding(fresh = false) {
  const { caseId, path } = state.nineResult;
  const nine = NINE_CASES[caseId];
  const rawCase = getCaseById(caseId);
  const caseObj = viewCase(rawCase);
  const hits = path.filter((p, i) => p === nine.truth[i]).length;
  const won = hits === 2;
  const realId = rawCase.endingIds[0];
  const real = ENDINGS[realId];
  const ending = won ? { title: real.title, text: real.outcome } : nine.endings[path[0]][path[1]];

  if (fresh) {
    state.nineBest[caseId] = Math.max(hits, state.nineBest[caseId] || 0);
    saveNineBest();
  }
  const faces = hasFaces(caseId);
  const newUpright = faces && !won && Boolean(ending.alive) && !state.uprights.has(caseId);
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
  state.currentEndingId = won ? realId : null;

  const legend = won && real.category === "legend";
  const cat = won ? (legend ? "legend" : "winner") : "honorable";
  SoundFX.playStamp(cat);
  dom.endingIdLabel.textContent = `${arcanaText(caseObj.tarot)}　${nine.place}`;
  dom.newUnlockPill.classList.toggle("hidden", !isNew);
  dom.newUnlockPill.textContent = typeof I18N !== "undefined" ? I18N.t("newUnlock") : "新收錄";

  // 結局版畫畫的是當年的下場，只有 2／2 才能看到
  dom.endingPlate.classList.remove("is-card");
  dom.endingPlate.innerHTML = WoodcutArt.render(caseId, won ? "end" : "step2", { tall: true }) || "";
  dom.endingStamp.className = `rubber-stamp cat-${cat}`;
  dom.endingStamp.textContent = won ? (legend ? "都市傳說" : "正式得主") : "落選";
  dom.endingTitle.textContent = ending.title;
  dom.endingOutcome.textContent = ending.text;

  // 只報總數，不說是哪一步
  dom.syncBanner.className = `sync-banner sync-${won ? "match" : hits ? "safer" : "worse"}`;
  dom.syncLabel.textContent = `${hits}／2`;
  dom.syncNote.textContent = won ? closingLine(real) : NINE_NOTES[hits];
  clearFaces();
  if (faces) {
    dom.syncBanner.classList.add("has-faces");
    dom.syncBanner.insertAdjacentHTML("beforeend", facesHtml(caseId, newUpright ? "upright" : isNew ? "reversed" : ""));
    if (newUpright || isNew) setTimeout(() => SoundFX.playCardFlip(), 650);
  }

  if (won) {
    const { history } = real;
    dom.historyYear.textContent = history.location;
    dom.historyFact.textContent = history.fact;
    dom.historyScience.textContent = history.science;
  }
  dom.historyBox.open = false;
  renderHistoryHead();
  setNineEndingUI(!won);
  dom.endingUndoBtn.classList.add("hidden");

  dom.endingDossierCard.classList.remove("is-stamping");
  void dom.endingDossierCard.offsetWidth;
  dom.endingDossierCard.classList.add("is-stamping");
  dom.endingView.scrollTop = 0;
  switchView("ending");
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

// 結局的結語：同一案固定同一句；都市傳說沒有真人，只用最後一句
const CLOSING_COUNT = 4;
function closingLine(ending) {
  let n = CLOSING_COUNT - 1;
  if (ending.category === "winner") n = Math.floor(Number(String(ending.id).replace(/\D/g, "")) / 3) % CLOSING_COUNT;
  else if (ending.category !== "legend") return "";
  return typeof I18N !== "undefined" ? I18N.t(`closing_${n}`) : "";
}

function showEnding(endingId) {
  const rawEnding = ENDINGS[endingId];
  if (!rawEnding) return;
  state.currentEndingId = endingId;
  state.nineResult = null;
  clearFaces();
  setNineEndingUI(false);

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

  renderHistoryHead();
  dom.historyYear.textContent = ending.history.location;
  dom.historyFact.textContent = ending.history.fact;
  dom.historyScience.textContent = ending.history.science;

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

// === 4. 單張大牌詳情 / 檔案總覽彈窗 ===
function openCaseModal(caseId) {
  state.modalCaseId = caseId || null;
  state.filter = "all";
  dom.filterTabs.querySelectorAll(".filter-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.filter === "all");
  });
  renderAlmanacList();
  dom.almanacModal.classList.remove("hidden");
}

function closeAlmanac() {
  SoundFX.playClick();
  dom.almanacModal.classList.add("hidden");
}

function renderAlmanacList() {
  const allEndings = Object.entries(ENDINGS).filter(([, e]) => isListedEnding(e));
  const rawScope = state.modalCaseId ? getCaseById(state.modalCaseId) : null;
  const caseObjScope = rawScope ? viewCase(rawScope) : rawScope;

  if (caseObjScope) {
    dom.almanacTitle.textContent = `${arcanaText(caseObjScope.tarot)}`;
    dom.filterTabs.classList.add("hidden");
  } else {
    dom.almanacTitle.textContent = typeof I18N !== "undefined" ? I18N.t("almanacModalTitle") : "達爾文檔案圖鑑";
    dom.filterTabs.classList.remove("hidden");
  }

  const scoped = allEndings.filter(([, e]) => {
    if (caseObjScope && e.caseId !== caseObjScope.id) return false;
    if (state.filter !== "all" && e.category !== state.filter) return false;
    return true;
  });

  const unlockedTotal = allEndings.filter(([k]) => state.unlocked.has(k)).length;
  dom.almanacProgressText.textContent =
    typeof I18N !== "undefined"
      ? I18N.t("almanacProgress", { done: unlockedTotal, total: allEndings.length })
      : `已收錄 ${unlockedTotal} / ${allEndings.length} 份結局`;

  dom.almanacList.innerHTML = "";

  if (caseObjScope) {
    const headerCard = document.createElement("div");
    headerCard.className = "almanac-item";
    headerCard.innerHTML = `
      <div class="almanac-item-top">
        <span class="almanac-id">${caseObjScope.year} · ${caseObjScope.location}</span>
        <div>${guessResultHtml(caseObjScope.id)}</div>
      </div>
      <p style="color:var(--accent);font-family:var(--serif);margin:4px 0;">${caseObjScope.tarot.prophecy}</p>
      ${hasFaces(caseObjScope.id) ? `<div class="face-row">${facesHtml(caseObjScope.id)}</div>` : ""}
      <div class="modal-case-actions">
        <button class="primary-btn" id="modalPlayCaseBtn" type="button">${uiText("playThisCase", "直接模擬此案 →")}</button>
      </div>
    `;
    headerCard.querySelector("#modalPlayCaseBtn").addEventListener("click", () => {
      closeAlmanac();
      startCase(caseObjScope.id);
    });
    dom.almanacList.appendChild(headerCard);
  }

  scoped.forEach(([key, rawEnding]) => {
    const isUnlocked = state.unlocked.has(key);
    const ending = typeof I18N !== "undefined" ? I18N.localizeEnding(rawEnding, rawEnding.caseId) : rawEnding;
    const catInfo = CATEGORY_META[ending.category];
    const catLabel = typeof I18N !== "undefined" ? I18N.t("cat_" + ending.category) : catInfo.label;
    const rawCase = getCaseById(ending.caseId);
    const caseObj = rawCase && typeof I18N !== "undefined" ? I18N.localizeCase(rawCase) : rawCase;
    const item = document.createElement("div");
    item.className = `almanac-item ${isUnlocked ? "" : "locked"}`;

    if (isUnlocked) {
      const syncBadge =
        ending.sync && ending.sync.status === "match"
          ? ` <span class="sync-pill synced">${typeof TarotArt !== "undefined" ? TarotArt.icon("sync") : ""} ${uiText("syncedPill", "歷史同步")}</span>`
          : "";
      item.innerHTML = `
        <div class="almanac-item-top">
          <span class="almanac-id">${ending.id} · ${caseObj ? `${arcanaText(caseObj.tarot, " ")}` : ""}</span>
          <div class="almanac-pills">${syncBadge} <span class="cat-pill ${catInfo.className}">${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catLabel}</span></div>
        </div>
        <h4>${ending.title}</h4>
        <p>${ending.history.year}｜${ending.history.location}</p>
        <p style="margin-top:4px;color:var(--text-main);">${ending.history.fact}</p>
      `;
    } else {
      item.innerHTML = `
        <div class="almanac-item-top">
          <span class="almanac-id">${ending.id}</span>
          <span class="cat-pill ${catInfo.className}">${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catLabel}</span>
        </div>
        <h4>${uiText("lockedEnding", "？？？尚未解鎖")}</h4>
        ${isGuessCase(rawCase) || isNineCase(rawCase.id) ? "" : `<div class="almanac-hint">${uiText("clue", "探索線索：")}${typeof I18N !== "undefined" ? I18N.getHint(key, ending.hint) : ending.hint}</div>`}
      `;
    }

    dom.almanacList.appendChild(item);
  });
}

function bindEvents() {
  if (dom.enterArchiveBtn) {
    let isEnteringArchive = false;
    dom.enterArchiveBtn.addEventListener("click", () => {
      if (isEnteringArchive) return;
      isEnteringArchive = true;

      SoundFX.playCardFlip();
      if (SoundFX.startBGM) SoundFX.startBGM();

      if (dom.introView) dom.introView.classList.add("is-leaving");
      if (dom.codexTransition) {
        dom.codexTransition.classList.remove("is-active");
        void dom.codexTransition.offsetWidth;
        dom.codexTransition.classList.add("is-active");
      }

      setTimeout(() => {
        if (dom.introView) dom.introView.classList.remove("is-leaving");
        renderHome(true);
        if (dom.topBar) dom.topBar.classList.add("is-entering");
        if (dom.homeView) dom.homeView.classList.add("is-dealing");

        setTimeout(() => {
          if (dom.topBar) dom.topBar.classList.remove("is-entering");
          if (dom.homeView) dom.homeView.classList.remove("is-dealing");
          if (dom.codexTransition) dom.codexTransition.classList.remove("is-active");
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

  dom.reshuffleBtn.addEventListener("click", () => {
    SoundFX.playCardFlip();
    renderHome(true);
  });

  dom.enterDrawnCaseBtn.addEventListener("click", () => {
    if (!state.selectedDrawCaseId) return;
    SoundFX.playClick();
    startCase(state.selectedDrawCaseId);
  });

  dom.backToDrawBtn.addEventListener("click", () => {
    SoundFX.playClick();
    renderHome(false);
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

  dom.endingRestartBtn.addEventListener("click", () => {
    SoundFX.playClick();
    startCase(state.currentCaseId);
  });

  dom.backHomeBtn.addEventListener("click", () => {
    SoundFX.playClick();
    renderHome(false);
  });

  dom.endingHomeBtn.addEventListener("click", () => {
    SoundFX.playClick();
    renderHome(true);
  });

  dom.closeAlmanacBtn.addEventListener("click", closeAlmanac);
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

  dom.filterTabs.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      SoundFX.playClick();
      state.filter = tab.dataset.filter;
      dom.filterTabs.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderAlmanacList();
    });
  });

  dom.resetProgressBtn.addEventListener("click", () => {
    if (!window.confirm(uiText("confirmReset", "確定要清除所有已解鎖的圖鑑紀錄嗎？"))) return;
    state.unlocked.clear();
    state.heldBack = [];
    state.nineBest = {};
    state.uprights.clear();
    saveUprights();
    saveNineBest();
    saveProgress();
    updateTopBadge();
    renderAlmanacList();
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
      applyI18nUI();
      if (state.activeView === "intro") renderIntro();
      else if (state.activeView === "home") renderHome(false);
      else if (state.activeView === "almanac") renderAlmanacBook();
      else if (state.activeView === "play") renderPlayNode();
      else if (state.activeView === "ending" && state.nineResult) showNineEnding();
      else if (state.activeView === "ending" && state.currentEndingId) showEnding(state.currentEndingId);
      if (dom.almanacModal && !dom.almanacModal.classList.contains("hidden")) {
        renderAlmanacList();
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

  if (dom.prevPageBtn) {
    dom.prevPageBtn.addEventListener("click", () => {
      if (state.page <= 0) return;
      SoundFX.playClick();
      state.page -= 1;
      renderAlmanacBook();
    });
  }

  if (dom.nextPageBtn) {
    dom.nextPageBtn.addEventListener("click", () => {
      const totalPages = Math.max(1, Math.ceil(getSuitCards(state.almanacSuit).length / PAGE_SIZE));
      if (state.page >= totalPages - 1) return;
      SoundFX.playClick();
      state.page += 1;
      renderAlmanacBook();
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
      const totalPages = Math.max(1, Math.ceil(getSuitCards(state.almanacSuit).length / PAGE_SIZE));
      if (dx < -50 && state.page < totalPages - 1) {
        SoundFX.playClick();
        state.page += 1;
        renderAlmanacBook();
      } else if (dx > 50 && state.page > 0) {
        SoundFX.playClick();
        state.page -= 1;
        renderAlmanacBook();
      }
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
