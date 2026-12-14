/**
 * 達爾文檔案館：人類決策實錄 - 抽塔羅開局 × 3×4 大阿爾克那牌冊
 */

const STORAGE_KEY = "darwin_almanac_v1_unlocked";
const PAGE_SIZE = 12; // 3×4 單頁不滾動牌冊
const EXAM_TOTAL = 5;
// 鑑定計時依畫面實際文字量計算：思考 5 秒＋漢字每 7 字、假名每 12 字、英文每 4 字各 1 秒，限制在 10～28 秒
const EXAM_TIMER_BASE_SEC = 5;
const EXAM_TIMER_MIN_SEC = 10;
const EXAM_TIMER_MAX_SEC = 28;
const EXAM_CJK_PER_SEC = 7;
const EXAM_KANA_PER_SEC = 12;
const EXAM_WORDS_PER_SEC = 4;
const EXAM_GRADES = ["F", "D", "C", "B", "A", "S"];
const EXAM_RATES = [0.1, 15, 38, 64, 86, 99.8];
const REVERSAL_CASE_IDS = [
  "w01_gas_leak",
  "downed_powerline",
  "c04_train_chicken",
  "c15_scuba_tree",
  "p04_car_jack",
  "w17_storm_golf",
];
// 2026-12-04：生存鑑定加入「直覺反而會死」的特別鑑定題（cases-exam.js），不算進 78 張牌冊
const getExamOnlyCases = () => (typeof EXAM_CASES !== "undefined" ? EXAM_CASES : []);
// 猜題案件拿掉了收手路線，它的安全結局不再列入牌冊
const isListedEnding = (e) => {
  if (!e || e.examOnly) return false;
  if (e.category === "safe" && e.caseId && typeof getCaseById === "function" && isGuessCase(getCaseById(e.caseId))) return false;
  return true;
};
const EXAM_PICK_SPECIAL = 2;
const MYTH_CASE_IDS = [
  "cinder_block",
  "glass_window",
  "gas_station",
  "downed_powerline",
  "w12_hairdryer_fuel",
  "w17_storm_golf",
  "w05_microwave_can",
  "w09_dry_ice_bottle",
  "w10_bathtub_charger",
  "c07_septic_phone",
  "c09_stop_rolling_car",
  "c10_typhoon_wave",
  "s04_elevator_crawl",
  "s17_centrifuge_lid",
  "p01_copper_theft",
  "p03_vacuum_gas",
  "p14_tide_park",
  "p11_gas_bag",
];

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
  guess: { hits: 0, total: 0 },
  guessBest: {}, // { caseId: { hits, total } }
  guessLocked: false,
  exam: {
    active: false,
    queue: [],
    index: 0,
    results: [],
  },
};

const dom = {
  topBar: document.getElementById("topBar"),
  brandTitleBtn: document.getElementById("brandTitleBtn"),
  introView: document.getElementById("introView"),
  startExamBtn: document.getElementById("startExamBtn"),
  enterArchiveBtn: document.getElementById("enterArchiveBtn"),
  introHint: document.getElementById("introHint"),
  codexTransition: document.getElementById("codexTransition"),

  homeView: document.getElementById("homeView"),
  almanacView: document.getElementById("almanacView"),
  playView: document.getElementById("playView"),
  endingView: document.getElementById("endingView"),

  homeUprightCount: document.getElementById("homeUprightCount"),
  homeReversedCount: document.getElementById("homeReversedCount"),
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
  newUnlockPill: document.getElementById("newUnlockPill"),
  endingMiniTarot: document.getElementById("endingMiniTarot"),
  endingArcanaName: document.getElementById("endingArcanaName"),
  orientationPill: document.getElementById("orientationPill"),
  endingStamp: document.getElementById("endingStamp"),
  endingDarwinMeme: document.getElementById("endingDarwinMeme"),
  endingTitle: document.getElementById("endingTitle"),
  syncBanner: document.getElementById("syncBanner"),
  syncLabel: document.getElementById("syncLabel"),
  syncNote: document.getElementById("syncNote"),
  endingOutcome: document.getElementById("endingOutcome"),
  endingDossierCard: document.getElementById("endingDossierCard"),
  historyBox: document.getElementById("historyBox"),
  historyYear: document.getElementById("historyYear"),
  historyMetaRow: document.getElementById("historyMetaRow"),
  historyFact: document.getElementById("historyFact"),
  historyScience: document.getElementById("historyScience"),
  truthBetBox: document.getElementById("truthBetBox"),
  truthBetPrompt: document.getElementById("truthBetPrompt"),
  betRealBtn: document.getElementById("betRealBtn"),
  betLegendBtn: document.getElementById("betLegendBtn"),
  truthBetResult: document.getElementById("truthBetResult"),
  endingShareBtn: document.getElementById("endingShareBtn"),
  examAppealBtn: document.getElementById("examAppealBtn"),
  examNextBtn: document.getElementById("examNextBtn"),
  endingUndoBtn: document.getElementById("endingUndoBtn"),
  endingRestartBtn: document.getElementById("endingRestartBtn"),
  endingAlmanacBtn: document.getElementById("endingAlmanacBtn"),
  endingHomeBtn: document.getElementById("endingHomeBtn"),

  examBar: document.getElementById("examBar"),
  examBarLabel: document.getElementById("examBarLabel"),
  examPips: document.getElementById("examPips"),
  examLockTag: document.getElementById("examLockTag"),
  examTimerWrap: document.getElementById("examTimerWrap"),
  examTimerFill: document.getElementById("examTimerFill"),
  examSummaryView: document.getElementById("examSummaryView"),
  examCertBadge: document.getElementById("examCertBadge"),
  examSummaryTitle: document.getElementById("examSummaryTitle"),
  examGradeBadge: document.getElementById("examGradeBadge"),
  examRankName: document.getElementById("examRankName"),
  examRatePill: document.getElementById("examRatePill"),
  examVerdictText: document.getElementById("examVerdictText"),
  examResultList: document.getElementById("examResultList"),
  examShareBtn: document.getElementById("examShareBtn"),
  examRetryBtn: document.getElementById("examRetryBtn"),
  examToCodexBtn: document.getElementById("examToCodexBtn"),
};

function normalizeCasesAndEndings() {
  const endingToCase = {};
  const allCases = [...CASES, ...getExamOnlyCases()];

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

    if (!e.orientationLabel) {
      e.orientationLabel = e.title || (e.category === "safe" ? "正位・審慎生還" : "逆位・載入檔案");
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
    if (!isGuessCase(c)) return;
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
        if (ENDINGS[id]) state.unlocked.add(id);
      });
    }
  } catch {
    // 忽略讀取失敗
  }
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.unlocked]));
  } catch {
    // 忽略寫入失敗
  }
}

function getCaseById(caseId) {
  return CASES.find((c) => c.id === caseId) || getExamOnlyCases().find((c) => c.id === caseId) || null;
}

function getCaseOrientations(caseObj) {
  let hasUpright = false;
  let hasReversed = false;
  caseObj.endingIds.forEach((id) => {
    if (!state.unlocked.has(id)) return;
    const e = ENDINGS[id];
    if (!e) return;
    if (e.category === "safe") hasUpright = true;
    else hasReversed = true;
  });
  return { hasUpright, hasReversed };
}

function getArcanaStats() {
  let unlockedArcana = 0;
  let uprightCount = 0;
  let reversedCount = 0;
  CASES.forEach((c) => {
    const unlockedAny = c.endingIds.some((id) => state.unlocked.has(id));
    if (unlockedAny) unlockedArcana += 1;
    const { hasUpright, hasReversed } = getCaseOrientations(c);
    if (hasUpright) uprightCount += 1;
    if (hasReversed) reversedCount += 1;
  });
  return { unlockedArcana, uprightCount, reversedCount };
}

function getSuitCards(suitKey) {
  if (typeof TAROT_DECK !== "undefined") {
    return TAROT_DECK.filter((c) => c.suit === suitKey);
  }
  return MAJOR_ARCANA;
}

function updateTopBadge() {
  const { unlockedArcana, uprightCount, reversedCount } = getArcanaStats();
  const totalDeck = typeof TAROT_DECK !== "undefined" ? TAROT_DECK.length : MAJOR_ARCANA.length;
  dom.almanacCountBadge.textContent = `${unlockedArcana}/${totalDeck}`;

  if (dom.homeUprightCount) dom.homeUprightCount.textContent = `${uprightCount}/${CASES.length}`;
  if (dom.homeReversedCount) dom.homeReversedCount.textContent = `${reversedCount}/${CASES.length}`;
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

  if (dom.brandTitleBtn) dom.brandTitleBtn.textContent = I18N.t("brandTitle");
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
  if (introPremise) introPremise.innerHTML = I18N.t("introPremise").replace(/\n/g, "<br />");
  const introDarwinLabel = document.getElementById("introDarwinLabel");
  const introDarwinBody = document.getElementById("introDarwinBody");
  if (introDarwinLabel) introDarwinLabel.textContent = I18N.t("introDarwinLabel");
  if (introDarwinBody) introDarwinBody.textContent = I18N.t("introDarwinBody");
  if (dom.startExamBtn) dom.startExamBtn.textContent = I18N.t("startExamBtn");
  if (dom.enterArchiveBtn) dom.enterArchiveBtn.textContent = I18N.t("freeExploreBtn");
  if (dom.examLockTag) dom.examLockTag.textContent = I18N.t("examNoUndoHint");
  if (dom.examCertBadge) dom.examCertBadge.textContent = I18N.t("examCertBadge");
  if (dom.examSummaryTitle) dom.examSummaryTitle.textContent = I18N.t("examTitle");
  if (dom.examShareBtn && !dom.examShareBtn.disabled) dom.examShareBtn.textContent = I18N.t("examShareBtn");
  if (dom.examRetryBtn) dom.examRetryBtn.textContent = I18N.t("examRetryBtn");
  if (dom.examToCodexBtn) dom.examToCodexBtn.textContent = I18N.t("examToCodexBtn");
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
    dom.endingHomeBtn.innerHTML = `${ic} ${I18N.t("redrawBtn")}`;
  }

  const histHead = document.querySelector(".history-box-head > span:first-child");
  if (histHead) {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("scroll") : "";
    histHead.innerHTML = `${ic} ${I18N.t("historyBoxTitle")}`;
  }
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
  if (dom.examSummaryView) dom.examSummaryView.classList.toggle("hidden", viewName !== "examSummary");
  if (viewName !== "play") {
    stopExamTimer();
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
function pickThreeCases() {
  // 優先抽取尚未同時集齊正位與逆位的案件
  const incomplete = CASES.filter((c) => {
    const { hasUpright, hasReversed } = getCaseOrientations(c);
    return !(hasUpright && hasReversed);
  });
  let pool = incomplete.length >= 3 ? [...incomplete] : [...CASES];
  const guessCases = CASES.filter(isGuessCase);
  if (GUESS_TRIAL_ONLY && guessCases.length >= 3) pool = [...guessCases];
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
  dom.drawPrompt.textContent = "憑直覺抽取一張命運牌";

  state.drawnCaseIds.forEach((caseId) => {
    const rawC = getCaseById(caseId);
    if (!rawC) return;
    const c = typeof I18N !== "undefined" ? I18N.localizeCase(rawC) : rawC;
    const roman = c.tarot ? c.tarot.roman : "?";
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
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardBackSVG(roman) : ""}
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

function showProphecyForCase(rawCaseObj) {
  const caseObj = typeof I18N !== "undefined" ? I18N.localizeCase(rawCaseObj) : rawCaseObj;
  dom.prophecyPlaceholder.classList.add("hidden");
  dom.prophecyContent.classList.remove("hidden");
  dom.drawPrompt.textContent = typeof I18N !== "undefined" ? I18N.t("drawPrompt") : "命運已翻開，點擊「進入歷史現場」開始抉擇";

  dom.prophecyArcana.textContent = `${caseObj.tarot.roman} · ${caseObj.tarot.name}`;
  dom.prophecyMeta.textContent = `${caseObj.year} · ${caseObj.location}`;
  dom.prophecyText.textContent = caseObj.tarot.prophecy || "";

  const { hasUpright, hasReversed } = getCaseOrientations(rawCaseObj);
  const upLbl = typeof I18N !== "undefined" ? I18N.t("uprightPrefix") : "正位";
  const revLbl = typeof I18N !== "undefined" ? I18N.t("reversedPrefix") : "逆位";
  dom.prophecyBadges.innerHTML = `
    <span class="orient-chip ${hasUpright ? "has-upright" : ""}">${upLbl} ${hasUpright ? "✓" : "○"}</span>
    <span class="orient-chip ${hasReversed ? "has-reversed" : ""}">${revLbl} ${hasReversed ? "✓" : "○"}</span>
  `;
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
        <span class="slot-roman">${arcana.roman}</span>
        <span class="slot-label">${cardName}</span>
        <span class="slot-label" style="font-size:8px;opacity:0.72;padding:0 4px;">${placeholderTitle}</span>
      `;
      dom.caseList.appendChild(slot);
      return;
    }
    const c = typeof I18N !== "undefined" ? I18N.localizeCase(rawC) : rawC;

    const unlockedInCase = c.endingIds.filter((id) => state.unlocked.has(id)).length;
    const totalInCase = c.endingIds.length;
    const { hasUpright, hasReversed } = getCaseOrientations(c);
    const isComplete = unlockedInCase === totalInCase;

    const card = document.createElement("article");
    card.className = `tarot-card ${unlockedInCase > 0 ? "is-flipped" : ""} ${hasUpright && hasReversed ? "is-synced" : ""} ${isComplete ? "is-complete" : ""}`;
    card.innerHTML = `
      <div class="tarot-card-3d">
        <div class="tarot-face tarot-back">
          <div class="tarot-inner">
            <div class="tarot-top">
              <span class="tarot-roman">${arcana.roman}</span>
              <span class="tarot-status-dot"></span>
            </div>
            <div class="tarot-art-box">
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardBackSVG(arcana.roman) : ""}
            </div>
            <div class="tarot-nameplate">
              <div class="tarot-year">${cardName}</div>
              <div class="tarot-location">${c.year}</div>
              <div class="tarot-pips-row">
                <div class="orient-mini-row">
                  <span class="orient-mini">正</span>
                  <span class="orient-mini">逆</span>
                </div>
                <span class="tarot-count">0/${totalInCase}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="tarot-face tarot-front">
          <div class="tarot-inner">
            <div class="tarot-top">
              <span class="tarot-roman">${arcana.roman}</span>
              <span class="tarot-status-dot ${isComplete ? "complete" : "synced"}"></span>
            </div>
            <div class="tarot-art-box">
              ${typeof TarotArt !== "undefined" ? TarotArt.getCardArtSVG(c.id) : ""}
            </div>
            <div class="tarot-nameplate">
              <div class="tarot-year">${arcana.name}</div>
              <div class="tarot-location">${c.location}</div>
              <div class="tarot-pips-row">
                <div class="orient-mini-row">
                  <span class="orient-mini ${hasUpright ? "lit-up" : ""}">正</span>
                  <span class="orient-mini ${hasReversed ? "lit-rev" : ""}">逆</span>
                </div>
                <span class="tarot-count">${unlockedInCase}/${totalInCase}</span>
              </div>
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
    blank.innerHTML = `<span class="slot-roman">✦</span><span class="slot-label">檔案封存</span>`;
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
  state.currentNodeId = caseObj.startNode;
  state.tags = [];
  state.history = [];
  state.examLead = null;
  state.guess = { hits: 0, total: 0 };
  state.guessLocked = false;

  // 鑑定模式：第一步通常有現成的「撤退」安全出口，直接從第二步開始，並附上第一步的前情
  if (state.exam && state.exam.active) {
    const lead = findExamLead(caseObj);
    if (lead) {
      (lead.choice.addTags || []).forEach((t) => { if (!state.tags.includes(t)) state.tags.push(t); });
      state.examLead = { nodeId: caseObj.startNode, choiceIndex: lead.index };
      state.currentNodeId = lead.target;
    }
  }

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

// 找出第一步「唯一往下走」的選項；第二步必須同時有安全與非安全結局，才能跳過第一步
function findExamLead(caseObj) {
  const nodes = caseObj && caseObj.nodes;
  const start = nodes && nodes[caseObj.startNode];
  if (!start || !Array.isArray(start.choices)) return null;
  const advancing = [];
  start.choices.forEach((ch, index) => {
    if (choiceEndingId(ch) || ch.conditionalEnding) return;
    const target = ch.nextNode || ch.next;
    if (target && nodes[target]) advancing.push({ choice: ch, index, target });
  });
  if (advancing.length !== 1) return null;
  const nextChoices = nodes[advancing[0].target].choices || [];
  const cats = nextChoices.map((ch) => {
    const eid = choiceEndingId(ch);
    return eid && ENDINGS[eid] ? ENDINGS[eid].category : null;
  });
  if (!cats.includes("safe") || !cats.some((c) => c && c !== "safe")) return null;
  return advancing[0];
}

function inExamNow() {
  return Boolean(state.exam && state.exam.active);
}

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

let examTimerInterval = null;
let examTimerLastTick = 0;

function pauseExamTimer() {
  if (examTimerInterval) {
    clearInterval(examTimerInterval);
    examTimerInterval = null;
  }
}

function stopExamTimer() {
  pauseExamTimer();
  if (dom.examTimerWrap) dom.examTimerWrap.classList.add("hidden");
}

function triggerExamTimeout() {
  stopExamTimer();
  if (!state.exam || !state.exam.active || state.isAnimating) return;
  const caseObj = getCaseById(state.currentCaseId);
  const node = caseObj && caseObj.nodes ? caseObj.nodes[state.currentNodeId] : null;
  if (!node || !node.choices || node.choices.length === 0) return;

  const choices = node._shuffledChoices || node.choices;
  // 逾時視為反應不及，自動觸發該節點非安全（逆位／後續）選項
  const failChoice =
    choices.find((ch) => {
      const eid = ch.endingId || (ENDINGS[ch.next] ? ch.next : null);
      return eid && ENDINGS[eid] && ENDINGS[eid].category !== "safe";
    }) || choices[choices.length - 1];

  const btns = dom.choiceList ? dom.choiceList.querySelectorAll(".choice-btn") : [];
  const idx = choices.indexOf(failChoice);
  const targetBtn = idx >= 0 && btns[idx] ? btns[idx] : btns[0];
  if (dom.stageStatus) {
    dom.stageStatus.textContent = typeof I18N !== "undefined" ? I18N.t("examTimeoutToast") : "猶豫過久，錯失反應時機！";
    dom.stageStatus.classList.remove("hidden");
  }
  handleChoice(failChoice, targetBtn);
}

// 讀取目前畫面上的題目描述與所有選項文字，估算需要的閱讀時間
function computeExamTimerSec() {
  const parts = [dom.nodeDesc ? dom.nodeDesc.textContent : ""];
  if (dom.choiceList) {
    dom.choiceList.querySelectorAll(".choice-main").forEach((el) => parts.push(el.textContent));
  }
  const text = parts.join(" ");
  const kana = (text.match(/[\u3040-\u30ff]/g) || []).length;
  const cjk = (text.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length;
  const words = (text.replace(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/g, " ").match(/[A-Za-z0-9][A-Za-z0-9'’.,-]*/g) || []).length;
  const sec =
    EXAM_TIMER_BASE_SEC + cjk / EXAM_CJK_PER_SEC + kana / EXAM_KANA_PER_SEC + words / EXAM_WORDS_PER_SEC;
  return Math.round(Math.min(EXAM_TIMER_MAX_SEC, Math.max(EXAM_TIMER_MIN_SEC, sec)));
}

function startExamTimer() {
  stopExamTimer();
  if (!state.exam || !state.exam.active || !dom.examTimerWrap) return;
  dom.examTimerWrap.classList.remove("hidden");
  if (dom.examTimerFill) {
    dom.examTimerFill.style.width = "100%";
    dom.examTimerFill.classList.remove("is-urgent");
  }
  const startAt = Date.now();
  const timerSec = computeExamTimerSec();
  const totalMs = timerSec * 1000;
  examTimerLastTick = timerSec;

  const updateBar = () => {
    if (!state.exam || !state.exam.active || state.isAnimating || state.activeView !== "play") {
      stopExamTimer();
      return;
    }
    const elapsed = Date.now() - startAt;
    const remMs = Math.max(0, totalMs - elapsed);
    const pct = (remMs / totalMs) * 100;
    const remSec = remMs / 1000;
    const urgent = remSec <= 3.0;

    if (dom.examTimerFill) {
      dom.examTimerFill.style.width = `${pct.toFixed(1)}%`;
      dom.examTimerFill.classList.toggle("is-urgent", urgent);
    }
    const choicesWrap = dom.choiceList ? dom.choiceList.parentElement : null;
    if (choicesWrap) choicesWrap.classList.toggle("is-urgent", urgent);

    const ceilSec = Math.ceil(remSec);
    if (urgent && ceilSec > 0 && ceilSec < examTimerLastTick) {
      examTimerLastTick = ceilSec;
      if (typeof SoundFX !== "undefined" && SoundFX.playClick) SoundFX.playClick();
    }

    if (remMs <= 0) {
      triggerExamTimeout();
    }
  };

  updateBar();
  examTimerInterval = setInterval(updateBar, 50);
}

function startExamRun() {
  const revSet = new Set(REVERSAL_CASE_IDS);
  const mythSet = new Set(MYTH_CASE_IDS);
  const examCases = CASES.filter((c) => !isGuessCase(c));
  const revPool = shuffleList(examCases.filter((c) => revSet.has(c.id)));
  const mythPool = shuffleList(examCases.filter((c) => mythSet.has(c.id) && !revSet.has(c.id)));
  const normalPool = shuffleList(examCases.filter((c) => !revSet.has(c.id) && !mythSet.has(c.id)));
  const specialPool = shuffleList(getExamOnlyCases());

  const used = new Set();
  const pickOne = (pool) => {
    while (pool.length) {
      const item = pool.shift();
      if (!used.has(item.id)) {
        used.add(item.id);
        return item;
      }
    }
    return null;
  };

  // 階梯難度曲線：2 題常識暖身 → 1 題都市傳說／迷思 → 1 題反直覺轉折 → 1 題高壓特別鑑定
  const ordered = [
    pickOne(normalPool),
    pickOne(normalPool),
    pickOne(mythPool) || pickOne(normalPool),
    pickOne(revPool) || pickOne(normalPool),
    pickOne(specialPool) || pickOne(revPool) || pickOne(normalPool),
  ].filter(Boolean);

  const fallbackPool = shuffleList(examCases.filter((c) => !used.has(c.id)));
  while (ordered.length < EXAM_TOTAL && fallbackPool.length > 0) {
    ordered.push(fallbackPool.shift());
  }

  state.exam = {
    active: true,
    queue: ordered.map((c) => c.id),
    index: 0,
    results: [],
    appealUsed: false,
    truthHits: 0,
    truthTotal: 0,
  };
  startCase(state.exam.queue[0]);
}

function renderExamBar() {
  if (!dom.examBar) return;
  const active = Boolean(state.exam && state.exam.active);
  dom.examBar.classList.toggle("hidden", !active);
  if (!active) return;

  const cur = Math.min(state.exam.index + 1, EXAM_TOTAL);
  if (dom.examBarLabel) {
    dom.examBarLabel.textContent =
      typeof I18N !== "undefined"
        ? I18N.t("examProgressLabel", { cur, total: EXAM_TOTAL })
        : `生存鑑定 ${cur} / ${EXAM_TOTAL}`;
  }
  if (dom.examPips) {
    dom.examPips.innerHTML = "";
    for (let i = 0; i < EXAM_TOTAL; i++) {
      const pip = document.createElement("span");
      const res = state.exam.results[i];
      let cls = "exam-pip";
      if (res) cls += res.survived ? " is-safe" : " is-fail";
      else if (i === state.exam.index) cls += " is-current";
      pip.className = cls;
      dom.examPips.appendChild(pip);
    }
  }
}

function getExamReport() {
  const results = state.exam.results || [];
  const survivedCount = results.filter((r) => r.survived).length;
  const grade = EXAM_GRADES[survivedCount] || "F";
  const rate = EXAM_RATES[survivedCount] !== undefined ? EXAM_RATES[survivedCount] : 0.1;
  const rankName =
    typeof I18N !== "undefined" ? I18N.t("examRank_" + survivedCount) : `${grade} 級`;
  const rateText =
    typeof I18N !== "undefined"
      ? I18N.t("examSurviveRate", { rate })
      : `基因保留率 ${rate}%`;
  const verdict =
    typeof I18N !== "undefined" ? I18N.t("examVerdict_" + survivedCount) : "";

  const rows = results.map((r) => {
    const rawC = getCaseById(r.caseId);
    const c = rawC && typeof I18N !== "undefined" ? I18N.localizeCase(rawC) : rawC;
    const rawE = ENDINGS[r.endingId];
    const e = rawE && typeof I18N !== "undefined" ? I18N.localizeEnding(rawE, r.caseId) : rawE;
    const tarotLine = c && c.tarot ? `${c.tarot.roman} · ${c.tarot.name}` : r.caseId;
    return {
      caseId: r.caseId,
      tarotLine,
      title: (e && e.title) || r.title || "",
      survived: r.survived,
    };
  });

  return { survivedCount, grade, rate, rankName, rateText, verdict, rows };
}

function renderExamSummary() {
  const report = getExamReport();
  if (dom.examGradeBadge) {
    dom.examGradeBadge.textContent = report.grade;
    dom.examGradeBadge.classList.toggle("is-fail", report.survivedCount < 3);
  }
  if (dom.examRankName) dom.examRankName.textContent = report.rankName;
  if (dom.examRatePill) dom.examRatePill.textContent = report.rateText;
  if (dom.examVerdictText) dom.examVerdictText.textContent = report.verdict;

  if (dom.examResultList) {
    const survivedTag = typeof I18N !== "undefined" ? I18N.t("examSurvivedTag") : "生還";
    const failedTag = typeof I18N !== "undefined" ? I18N.t("examFailedTag") : "淘汰";
    dom.examResultList.innerHTML = report.rows
      .map(
        (row) => `
      <div class="exam-result-row">
        <div class="exam-row-main">
          <span class="exam-row-tarot">${row.tarotLine}</span>
          <span class="exam-row-title">${row.title}</span>
        </div>
        <span class="exam-row-badge ${row.survived ? "is-safe" : "is-fail"}">${row.survived ? survivedTag : failedTag}</span>
      </div>`
      )
      .join("");
  }

  if (dom.examSummaryView) dom.examSummaryView.scrollTop = 0;
  switchView("examSummary");
}

function renderChoicesForNode(node, reshuffle = true) {
  dom.choiceList.innerHTML = "";
  const guessMode = !(state.exam && state.exam.active) && isGuessNode(node);
  const truth = guessMode ? getTruthChoice(node) : null;
  const list = guessMode
    ? [truth, ...node.decoys.slice(0, 2).map((label) => ({ label, _decoy: true }))]
    : [...(node.choices || [])];
  if (guessMode) {
    const prompt = document.createElement("p");
    prompt.className = "guess-prompt";
    prompt.textContent = typeof I18N !== "undefined" ? I18N.t("guessPrompt") : "當年的得主選了哪一個？";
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

    btn.innerHTML = `<span class="choice-row"><span class="choice-idx">${letter}</span><span class="choice-main">${mainTxt}</span></span>`;
    btn._choice = choice;
    if (guessMode) btn.addEventListener("click", () => handleGuess(choice, btn, truth));
    else btn.addEventListener("click", () => handleChoice(choice, btn));
    dom.choiceList.appendChild(btn);
  });
}

function formatNodeDesc(rawText) {
  if (!rawText) return "";
  const escaped = String(rawText)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  // 高亮關鍵數據（完整中文／阿拉伯數字＋複合單位、金額、溫度、時間、電壓）與現場危險物／器材名詞
  const pattern = /(「[^」]{1,28}」|『[^』]{1,28}』|(?:US\$|NT\$|\$)\s?\d[\d,.]*|(?:零下\s?[零一二兩三四五六七八九十百\d]+\s?度|[+-]?\d+(?:[.,]\d+)?\s?(?:°C|℃|°F|kV|V|mm|cm|m|km|kg|g|lbs?|ft|個人|名|位|層樓|萬伏特|伏特|公里|公尺|公分|毫米|公斤|公克|公升|分鐘|小時|秒|天|年|樓|顆|塊|個|台|桶|袋|度|轉|層|隻|%|\/\d+))|(?:凌晨|深夜|半夜)[一二兩三四五六七八九十\d]*點|(?:[零一二兩三四五六七八九十百千萬半]+)\s?(?:個人|名|層樓|萬伏特|伏特|公里|公尺|公分|毫米|公斤|公克|公升|分鐘|小時|秒|天|年|樓|顆|塊|個|台|桶|袋|度|轉|層|隻)|1\/\d+|\d+(?:st|nd|rd|th)[\s-]floor|\d+\s?(?:a\.m\.|p\.m\.|am|pm)|雙人床墊|砂輪機|打火機|汽油|瓦斯|延長線|浴缸|空心磚|千斤頂|高壓電線|高壓電塔|電車線|防凍劑|乾冰|寶特瓶|微波爐|吹風機|吸塵器|碎木機|割草機|安全氣囊|離心機|未爆彈|砲彈|手榴彈|鏈鋸|消波塊|人孔蓋|化糞池|塑膠袋|強化玻璃|落地窗|氣象氣球|霰彈槍|炸藥|冰鑽|高爾夫球桿|熱氣球|噴射引擎|進氣口|鱷魚|響尾蛇|野牛|獅子|老虎)/gi;

  return escaped.replace(pattern, '<strong class="desc-em">$1</strong>');
}

function renderPlayNode() {
  const rawCase = getCaseById(state.currentCaseId);
  const caseObj = typeof I18N !== "undefined" ? I18N.localizeCase(rawCase) : rawCase;
  const node = caseObj.nodes[state.currentNodeId];
  if (!node) return;

  dom.playCaseBadge.textContent = `${caseObj.tarot.roman} · ${caseObj.tarot.name}`;
  dom.playCaseTitle.textContent = `${caseObj.year} ${caseObj.location}`;
  dom.playStepPill.textContent = node.step;

  dom.tagsItems.innerHTML = "";
  state.tags.forEach((tag) => {
    const span = document.createElement("span");
    span.className = "status-tag";
    span.textContent = `[${tag}]`;
    dom.tagsItems.appendChild(span);
  });

  state.isAnimating = false;
  dom.stageStatus.classList.add("hidden");
  if (typeof SceneStage !== "undefined") {
    const hint = node.sceneHint
      ? { ...node.sceneHint, caseId: state.currentCaseId, stepId: state.currentNodeId }
      : { caseId: state.currentCaseId, stepId: state.currentNodeId };
    SceneStage.setIdle(state.currentNodeId, state.tags, hint);
  }

  dom.nodeTitle.textContent = node.title;
  let descHtml = formatNodeDesc(node.desc);
  const lead = state.examLead;
  if (lead && state.exam && state.exam.active && state.currentNodeId !== lead.nodeId) {
    const startNode = caseObj.nodes[lead.nodeId];
    const picked = startNode && startNode.choices ? startNode.choices[lead.choiceIndex] : null;
    if (startNode && picked) {
      descHtml =
        `<span class="exam-lead">${formatNodeDesc(startNode.desc)}<br>→ ${formatNodeDesc(picked.label || picked.text || "")}</span>` +
        descHtml;
    }
  }
  dom.nodeDesc.innerHTML = descHtml;

  renderChoicesForNode(node, true);
  renderExamBar();
  if (state.exam && state.exam.active) startExamTimer();
  else stopExamTimer();

  const inExam = Boolean(state.exam && state.exam.active);
  if (dom.playView) dom.playView.scrollTop = 0;
  const noUndo = inExam || isGuessCase(rawCase);
  dom.undoBtn.disabled = noUndo || state.history.length === 0;
  dom.undoBtn.classList.toggle("hidden", noUndo);
  dom.restartCaseBtn.disabled = inExam;
  dom.restartCaseBtn.classList.toggle("hidden", inExam);
  dom.backHomeBtn.disabled = false;
  // 2026-12-05：正式鑑定「不可回溯」，這顆按鈕其實是放棄整場鑑定，標籤要說實話
  if (typeof I18N !== "undefined") {
    const ic = typeof TarotArt !== "undefined" ? TarotArt.icon("cards") : "";
    dom.backHomeBtn.innerHTML = `${ic} ${I18N.t(inExam ? "examQuitBtn" : "playHomeBtn")}`;
  }
}

function handleGuess(picked, clickedBtn, truth) {
  if (state.isAnimating || state.guessLocked) return;
  state.guessLocked = true;
  const hit = picked === truth;
  state.guess.total += 1;
  if (hit) state.guess.hits += 1;

  const btns = [...dom.choiceList.querySelectorAll(".choice-btn")];
  const truthBtn = btns.find((b) => b._choice === truth) || clickedBtn;
  btns.forEach((b) => {
    b.disabled = true;
  });
  clickedBtn.classList.add(hit ? "is-guess-hit" : "is-guess-miss");
  if (!hit) truthBtn.classList.add("is-guess-truth");
  if (hit) SoundFX.playTag();
  else SoundFX.playClick();

  const tr = (k, p) => (typeof I18N !== "undefined" ? I18N.t(k, p) : k);
  const leadsToEnding = Boolean(choiceEndingId(truth) || truth.conditionalEnding);
  const reveal = document.createElement("div");
  reveal.className = `guess-reveal ${hit ? "is-hit" : "is-miss"}`;
  const msg = document.createElement("p");
  msg.className = "guess-reveal-text";
  msg.textContent = hit ? tr("guessHit") : tr("guessMiss", { label: truth.label || truth.text || "" });
  const go = document.createElement("button");
  go.type = "button";
  go.className = "primary-btn guess-go-btn";
  go.textContent = tr(leadsToEnding ? "guessEnd" : "guessGo");
  go.addEventListener("click", () => {
    state.guessLocked = false;
    reveal.remove();
    handleChoice(truth, truthBtn);
  });
  reveal.append(msg, go);
  dom.choiceList.appendChild(reveal);
  dom.undoBtn.disabled = true;
  reveal.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function handleChoice(choice, clickedBtn) {
  if (state.isAnimating) return;
  pauseExamTimer();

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

  if (typeof SceneStage !== "undefined" && (animKey || choice.actionHint)) {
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

function undoStep() {
  if (state.history.length === 0) return;
  const prev = state.history.pop();
  state.currentNodeId = prev.nodeId;
  state.tags = prev.tags;
  SoundFX.playClick();
  switchView("play");
  renderPlayNode();
}

function showEnding(endingId) {
  const rawEnding = ENDINGS[endingId];
  if (!rawEnding) return;
  state.currentEndingId = endingId;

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

  dom.endingIdLabel.textContent = `FILE ${ending.id}`;
  dom.newUnlockPill.classList.toggle("hidden", !isNew);

  const isUpright = ending.category === "safe";
  if (dom.endingMiniTarot && caseObj && typeof TarotArt !== "undefined") {
    dom.endingMiniTarot.innerHTML = TarotArt.getCardArtSVG(caseObj.id);
    dom.endingMiniTarot.classList.toggle("is-reversed", !isUpright);
  }
  if (dom.endingArcanaName && caseObj && caseObj.tarot) {
    dom.endingArcanaName.textContent = `${caseObj.tarot.roman} · ${caseObj.tarot.name}`;
  }
  if (dom.orientationPill && caseObj && caseObj.tarot) {
    const upPrefix = typeof I18N !== "undefined" ? I18N.t("uprightPrefix") : "正位";
    const revPrefix = typeof I18N !== "undefined" ? I18N.t("reversedPrefix") : "逆位";
    dom.orientationPill.className = `orientation-pill ${isUpright ? "is-upright" : "is-reversed"}`;
    dom.orientationPill.textContent = isUpright
      ? `${upPrefix}・${caseObj.tarot.upright}`
      : `${revPrefix}・${caseObj.tarot.reversed || catLabel}`;
  }

  dom.endingStamp.className = `rubber-stamp ${catInfo.className}`;
  dom.endingStamp.innerHTML = `${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catLabel}`;
  dom.endingStamp.style.animation = "none";
  void dom.endingStamp.offsetWidth;
  dom.endingStamp.style.animation = "";

  if (dom.endingDarwinMeme) {
    dom.endingDarwinMeme.classList.toggle("hidden", ending.category !== "winner");
  }

  dom.endingTitle.textContent = ending.title;

  const guessCase = !inExamNow() && isGuessCase(rawCase) && state.guess.total > 0;
  if (guessCase && dom.syncBanner) {
    const { hits, total } = state.guess;
    const rate = Math.round((hits / total) * 100);
    const status = hits === total ? "match" : hits > 0 ? "safer" : "worse";
    const tr = (k, p) => (typeof I18N !== "undefined" ? I18N.t(k, p) : k);
    dom.syncBanner.className = `sync-banner sync-${status}`;
    const syncIcon = status === "match" && typeof TarotArt !== "undefined" ? `${TarotArt.icon("sync")} ` : "";
    dom.syncLabel.innerHTML = `${syncIcon}${tr("guessSyncLabel", { hits, total, rate })}`;
    dom.syncNote.textContent = tr(hits === total ? "guessNote_all" : hits > 0 ? "guessNote_some" : "guessNote_none");
    const prev = state.guessBest[rawCase.id];
    if (!prev || hits > prev.hits) {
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

  dom.historyYear.textContent = `${ending.history.year} ｜ ${ending.history.location}`;
  dom.historyMetaRow.innerHTML = "";
  ending.history.records.forEach((rec) => {
    const chip = document.createElement("span");
    chip.className = "history-chip";
    chip.textContent = rec;
    dom.historyMetaRow.appendChild(chip);
  });

  dom.historyFact.textContent = ending.history.fact;
  dom.historyScience.textContent = ending.history.science;

  const inExam = Boolean(state.exam && state.exam.active);
  if (inExam && state.exam.results.length === state.exam.index) {
    state.exam.results.push({
      caseId: rawEnding.caseId,
      endingId,
      survived: ending.category === "safe",
      category: ending.category,
      title: ending.title,
    });
  }

  if (dom.examNextBtn) {
    dom.examNextBtn.classList.toggle("hidden", !inExam);
    if (inExam) {
      const nextNum = state.exam.index + 2;
      const isLast = state.exam.index >= state.exam.queue.length - 1;
      dom.examNextBtn.textContent =
        typeof I18N !== "undefined"
          ? isLast
            ? I18N.t("examFinishBtn")
            : I18N.t("examNextBtn", { next: nextNum, total: state.exam.queue.length })
          : isLast
          ? "領取人類常識鑑定證書 →"
          : `進入下一案（${nextNum} / ${state.exam.queue.length}）→`;
    }
  }
  if (dom.endingDossierCard) {
    dom.endingDossierCard.classList.remove("is-stamping");
    void dom.endingDossierCard.offsetWidth;
    dom.endingDossierCard.classList.add("is-stamping");
  }

  if (dom.truthBetBox) {
    const isLegend = ending.category === "legend";
    dom.truthBetBox.dataset.answer = isLegend ? "legend" : "real";
    dom.truthBetBox.dataset.answered = "0";
    if (dom.truthBetPrompt) {
      dom.truthBetPrompt.textContent = typeof I18N !== "undefined"
        ? I18N.t("truthBetPrompt")
        : "拆封檔案前先猜一題：這案是真實發生，還是網路都市傳說？";
    }
    if (dom.betRealBtn) {
      dom.betRealBtn.disabled = false;
      dom.betRealBtn.classList.remove("is-picked", "is-correct", "is-wrong");
      dom.betRealBtn.textContent = typeof I18N !== "undefined" ? I18N.t("truthBetReal") : "真實事故";
    }
    if (dom.betLegendBtn) {
      dom.betLegendBtn.disabled = false;
      dom.betLegendBtn.classList.remove("is-picked", "is-correct", "is-wrong");
      dom.betLegendBtn.textContent = typeof I18N !== "undefined" ? I18N.t("truthBetLegend") : "都市傳說";
    }
    if (dom.truthBetResult) {
      dom.truthBetResult.className = "truth-bet-result hidden";
      dom.truthBetResult.textContent = "";
    }
    if (dom.historyBox) dom.historyBox.open = false;
  }

  const subActions = document.querySelector(".ending-sub-actions");
  if (subActions) subActions.classList.toggle("hidden", inExam);
  if (dom.examAppealBtn) {
    const canAppeal = inExam && ending.category !== "safe" && !state.exam.appealUsed && state.history.length > 0;
    dom.examAppealBtn.classList.toggle("hidden", !canAppeal);
    if (canAppeal && typeof I18N !== "undefined") {
      dom.examAppealBtn.textContent = I18N.t("examAppealBtn");
    }
  }
  const endNoUndo = inExam || isGuessCase(rawCase);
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
  const caseObjScope = rawScope && typeof I18N !== "undefined" ? I18N.localizeCase(rawScope) : rawScope;

  if (caseObjScope) {
    dom.almanacTitle.textContent = `${caseObjScope.tarot.roman} · ${caseObjScope.tarot.name}`;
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
    const { hasUpright, hasReversed } = getCaseOrientations(caseObjScope);
    const best = state.guessBest[caseObjScope.id];
    const guessChip = isGuessCase(rawScope)
      ? `<span class="orient-chip ${best ? "has-reversed" : ""}">${
          best
            ? typeof I18N !== "undefined" ? I18N.t("guessBest", best) : `最佳猜中 ${best.hits}/${best.total}`
            : "○"
        }</span>`
      : `<span class="orient-chip ${hasUpright ? "has-upright" : ""}">正位 ${hasUpright ? "✓" : "○"}</span>
          <span class="orient-chip ${hasReversed ? "has-reversed" : ""}">逆位 ${hasReversed ? "✓" : "○"}</span>`;
    const headerCard = document.createElement("div");
    headerCard.className = "almanac-item";
    headerCard.innerHTML = `
      <div class="almanac-item-top">
        <span class="almanac-id">${caseObjScope.year} · ${caseObjScope.location}</span>
        <div>${guessChip}</div>
      </div>
      <p style="color:var(--accent);font-family:var(--serif);margin:4px 0;">${caseObjScope.tarot.prophecy}</p>
      <div class="modal-case-actions">
        <button class="primary-btn" id="modalPlayCaseBtn" type="button">直接模擬此案 →</button>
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
    const orientTag =
      ending.category === "safe"
        ? (typeof I18N !== "undefined" ? I18N.t("uprightPrefix") : "正位")
        : (typeof I18N !== "undefined" ? I18N.t("reversedPrefix") : "逆位");

    const item = document.createElement("div");
    item.className = `almanac-item ${isUnlocked ? "" : "locked"}`;

    if (isUnlocked) {
      const syncBadge =
        ending.sync && ending.sync.status === "match"
          ? ` <span class="sync-pill synced">${typeof TarotArt !== "undefined" ? TarotArt.icon("sync") : ""} 歷史同步</span>`
          : "";
      item.innerHTML = `
        <div class="almanac-item-top">
          <span class="almanac-id">${ending.id} · ${orientTag} · ${caseObj ? `${caseObj.tarot.roman} ${caseObj.tarot.name}` : ""}</span>
          <div class="almanac-pills">${syncBadge} <span class="cat-pill ${catInfo.className}">${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catLabel}</span></div>
        </div>
        <h4>${ending.title}</h4>
        <p>${ending.history.year}｜${ending.history.location}</p>
        <p style="margin-top:4px;color:var(--text-main);">${ending.history.fact}</p>
      `;
    } else {
      item.innerHTML = `
        <div class="almanac-item-top">
          <span class="almanac-id">${ending.id} · ${orientTag}</span>
          <span class="cat-pill ${catInfo.className}">${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catLabel}</span>
        </div>
        <h4>？？？尚未解鎖</h4>
        <div class="almanac-hint">探索線索：${ending.hint}</div>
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

  if (dom.startExamBtn) {
    dom.startExamBtn.addEventListener("click", () => {
      SoundFX.playClick();
      if (dom.introView && dom.introView.classList.contains("is-leaving")) return;
      if (dom.introView) dom.introView.classList.add("is-leaving");
      if (dom.codexTransition) dom.codexTransition.classList.add("active");
      setTimeout(() => {
        if (dom.introView) dom.introView.classList.remove("is-leaving");
        if (dom.codexTransition) dom.codexTransition.classList.remove("active");
        startExamRun();
      }, 340);
    });
  }

  if (dom.examNextBtn) {
    dom.examNextBtn.addEventListener("click", () => {
      SoundFX.playClick();
      if (!state.exam || !state.exam.active) return;
      state.exam.index += 1;
      if (state.exam.index < state.exam.queue.length) {
        startCase(state.exam.queue[state.exam.index]);
      } else {
        state.exam.active = false;
        renderExamSummary();
      }
    });
  }

  if (dom.examShareBtn) {
    dom.examShareBtn.addEventListener("click", async () => {
      if (typeof DarwinShareCard === "undefined" || typeof DarwinShareCard.shareOrDownloadExam !== "function") return;
      SoundFX.playClick();
      dom.examShareBtn.disabled = true;
      dom.examShareBtn.textContent = typeof I18N !== "undefined" ? I18N.t("shareGenerating") : "正在生成圖卡...";
      try {
        await DarwinShareCard.shareOrDownloadExam(getExamReport(), typeof I18N !== "undefined" ? I18N.getLang() : "zh");
      } catch (err) {
        console.error(err);
      } finally {
        dom.examShareBtn.disabled = false;
        dom.examShareBtn.textContent = typeof I18N !== "undefined" ? I18N.t("examShareBtn") : "一鍵分享鑑定證書";
      }
    });
  }

  if (dom.examRetryBtn) {
    dom.examRetryBtn.addEventListener("click", () => {
      SoundFX.playClick();
      startExamRun();
    });
  }

  if (dom.examToCodexBtn) {
    dom.examToCodexBtn.addEventListener("click", () => {
      SoundFX.playClick();
      state.exam.active = false;
      renderAlmanacBook();
    });
  }

  dom.backHomeBtn.addEventListener("click", () => {
    SoundFX.playClick();
    state.exam.active = false;
    renderHome(false);
  });

  dom.endingHomeBtn.addEventListener("click", () => {
    SoundFX.playClick();
    renderHome(true);
  });

  const handleTruthBet = (guess) => {
    if (!dom.truthBetBox || dom.truthBetBox.dataset.answered === "1") return;
    dom.truthBetBox.dataset.answered = "1";
    const ans = dom.truthBetBox.dataset.answer || "real";
    const hit = guess === ans;
    const typeLabel = typeof I18N !== "undefined"
      ? I18N.t(ans === "legend" ? "truthBetLegend" : "truthBetReal")
      : (ans === "legend" ? "都市傳說" : "真實事故");

    if (state.exam && state.exam.active) {
      state.exam.truthTotal = (state.exam.truthTotal || 0) + 1;
      if (hit) state.exam.truthHits = (state.exam.truthHits || 0) + 1;
    }

    if (dom.betRealBtn) {
      dom.betRealBtn.disabled = true;
      if (guess === "real") dom.betRealBtn.classList.add("is-picked", hit ? "is-correct" : "is-wrong");
    }
    if (dom.betLegendBtn) {
      dom.betLegendBtn.disabled = true;
      if (guess === "legend") dom.betLegendBtn.classList.add("is-picked", hit ? "is-correct" : "is-wrong");
    }
    if (dom.truthBetResult) {
      dom.truthBetResult.textContent = typeof I18N !== "undefined"
        ? I18N.t(hit ? "truthBetHit" : "truthBetMiss", { type: typeLabel })
        : (hit ? `鑑定精準！這確實是${typeLabel}——檔案已為你展開。` : `看走眼囉！這其實是${typeLabel}——檔案已為你展開。`);
      dom.truthBetResult.className = `truth-bet-result ${hit ? "is-hit" : "is-miss"}`;
    }
    if (dom.historyBox) dom.historyBox.open = true;
    SoundFX.playClick();
  };

  if (dom.betRealBtn) dom.betRealBtn.addEventListener("click", () => handleTruthBet("real"));
  if (dom.betLegendBtn) dom.betLegendBtn.addEventListener("click", () => handleTruthBet("legend"));

  if (dom.examAppealBtn) {
    dom.examAppealBtn.addEventListener("click", () => {
      if (!state.exam || !state.exam.active || state.exam.appealUsed || state.history.length === 0) return;
      state.exam.appealUsed = true;
      if (state.exam.results.length > state.exam.index) {
        state.exam.results.pop();
      }
      undoStep();
    });
  }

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
    if (!window.confirm("確定要清除所有已解鎖的圖鑑紀錄嗎？")) return;
    state.unlocked.clear();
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
    dom.muteBtn.addEventListener("click", () => {
      const isMuted = SoundFX.toggleMute();
      if (typeof TarotArt !== "undefined") {
        dom.muteBtn.innerHTML = TarotArt.icon(isMuted ? "soundOff" : "soundOn");
      }
    });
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
      else if (state.activeView === "ending" && state.currentEndingId) showEnding(state.currentEndingId);
      else if (state.activeView === "examSummary") renderExamSummary();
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
      dom.endingShareBtn.textContent = typeof I18N !== "undefined" ? I18N.t("shareGenerating") : "正在生成圖卡...";
      try {
        await DarwinShareCard.shareOrDownload(caseObj, ending, typeof I18N !== "undefined" ? I18N.getLang() : "zh");
      } catch (err) {
        console.error(err);
      } finally {
        dom.endingShareBtn.disabled = false;
        dom.endingShareBtn.textContent = typeof I18N !== "undefined" ? I18N.t("shareBtn") : "一鍵分享圖卡";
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
