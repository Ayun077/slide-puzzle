/**
 * 達爾文檔案館：人類決策實錄 - 抽塔羅開局 × 3×4 大阿爾克那牌冊
 */

const STORAGE_KEY = "darwin_almanac_v1_unlocked";
const PAGE_SIZE = 12; // 3×4 單頁不滾動牌冊

const state = {
  unlocked: new Set(),
  currentCaseId: null,
  currentNodeId: null,
  tags: [],
  history: [], // [{ nodeId, tags: [...] }]
  filter: "all",
  modalCaseId: null, // 若設定，圖鑑彈窗僅顯示該張大牌的結局與預言
  almanacSuit: "major",
  page: 0,
  drawnCaseIds: [],
  selectedDrawCaseId: null,
  isAnimating: false,
  inspectedKeys: new Set(),
  activeTooltipKey: null,
  currentCaseFacts: [],
  run: {
    active: false,
    caseIds: [],
    index: 0,
    dignity: 3,
    wallet: 3,
    results: [],
  },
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

  homeUprightCount: document.getElementById("homeUprightCount"),
  homeReversedCount: document.getElementById("homeReversedCount"),
  reshuffleBtn: document.getElementById("reshuffleBtn"),
  startRunBtn: document.getElementById("startRunBtn"),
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
  runStatusBar: document.getElementById("runStatusBar"),
  runStepLabel: document.getElementById("runStepLabel"),
  runDignityMeter: document.getElementById("runDignityMeter"),
  runWalletMeter: document.getElementById("runWalletMeter"),
  tagsItems: document.getElementById("tagsItems"),
  stageFrame: document.getElementById("stageFrame"),
  sceneCanvas: document.getElementById("sceneCanvas"),
  stageInspectHint: document.getElementById("stageInspectHint"),
  stageHotspots: document.getElementById("stageHotspots"),
  stageTooltip: document.getElementById("stageTooltip"),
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
  historyYear: document.getElementById("historyYear"),
  historyMetaRow: document.getElementById("historyMetaRow"),
  historyFact: document.getElementById("historyFact"),
  historyScience: document.getElementById("historyScience"),
  endingUndoBtn: document.getElementById("endingUndoBtn"),
  endingNextRunBtn: document.getElementById("endingNextRunBtn"),
  endingRestartBtn: document.getElementById("endingRestartBtn"),
  endingAlmanacBtn: document.getElementById("endingAlmanacBtn"),
  endingHomeBtn: document.getElementById("endingHomeBtn"),

  runSummaryView: document.getElementById("runSummaryView"),
  runCompatPill: document.getElementById("runCompatPill"),
  runSummaryTitle: document.getElementById("runSummaryTitle"),
  runSummaryDesc: document.getElementById("runSummaryDesc"),
  summaryDignity: document.getElementById("summaryDignity"),
  summaryWallet: document.getElementById("summaryWallet"),
  runTrioGrid: document.getElementById("runTrioGrid"),
  playAgainRunBtn: document.getElementById("playAgainRunBtn"),
  runBackHomeBtn: document.getElementById("runBackHomeBtn"),
};

function normalizeCasesAndEndings() {
  const endingToCase = {};

  CASES.forEach((c) => {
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
      if (!c.tarot.reversed) c.tarot.reversed = c.tarot.keyword || "逆位留名";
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
    const caseObj = e.caseId ? CASES.find((c) => c.id === e.caseId) : endingToCase[key];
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
    if (!e.hint) e.hint = e.cause || "嘗試不同現場判斷以解鎖此結局。";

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
          note: e.cause || "你與真實檔案當事人做出了相同的決定。",
        };
      }
    }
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

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.unlocked]));
  } catch {
    // 忽略寫入失敗
  }
}

function getCaseById(caseId) {
  return CASES.find((c) => c.id === caseId) || null;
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
  if (dom.filterAllBtn) dom.filterAllBtn.textContent = `全部 (${Object.keys(ENDINGS).length})`;
}

function switchView(viewName) {
  if (dom.introView) dom.introView.classList.toggle("hidden", viewName !== "intro");
  if (dom.topBar) dom.topBar.classList.toggle("hidden", viewName === "intro");
  dom.homeView.classList.toggle("hidden", viewName !== "home");
  dom.almanacView.classList.toggle("hidden", viewName !== "almanac");
  dom.playView.classList.toggle("hidden", viewName !== "play");
  dom.endingView.classList.toggle("hidden", viewName !== "ending");
  if (dom.runSummaryView) dom.runSummaryView.classList.toggle("hidden", viewName !== "runSummary");
  if (viewName !== "play" && typeof SceneStage !== "undefined") {
    SceneStage.stop();
  }
  if (typeof SoundFX !== "undefined" && SoundFX.setBGMScene) {
    const bgmScene = viewName === "play" ? "play" : viewName === "ending" || viewName === "runSummary" ? "ending" : "home";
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
  const pool = incomplete.length >= 3 ? [...incomplete] : [...CASES];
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
    const c = getCaseById(caseId);
    if (!c) return;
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

function showProphecyForCase(caseObj) {
  dom.prophecyPlaceholder.classList.add("hidden");
  dom.prophecyContent.classList.remove("hidden");
  dom.drawPrompt.textContent = "命運已翻開，點擊「進入歷史現場」開始抉擇";

  dom.prophecyArcana.textContent = `${caseObj.tarot.roman} · ${caseObj.tarot.name}`;
  dom.prophecyMeta.textContent = `${caseObj.year} · ${caseObj.location}`;
  dom.prophecyText.textContent = caseObj.tarot.prophecy || "";

  const { hasUpright, hasReversed } = getCaseOrientations(caseObj);
  dom.prophecyBadges.innerHTML = `
    <span class="orient-chip ${hasUpright ? "has-upright" : ""}">正位 ${hasUpright ? "✓" : "○"}</span>
    <span class="orient-chip ${hasReversed ? "has-reversed" : ""}">逆位 ${hasReversed ? "✓" : "○"}</span>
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
      return `<button type="button" class="suit-tab ${isActive ? "active" : ""}" data-suit="${s.key}">${s.short} ${unlocked}/${cards.length}</button>`;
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

  dom.pageIndicator.textContent = `第 ${state.page + 1} / ${totalPages} 頁`;
  dom.prevPageBtn.disabled = state.page <= 0;
  dom.nextPageBtn.disabled = state.page >= totalPages - 1;
  dom.caseList.innerHTML = "";

  pageItems.forEach((arcana) => {
    const c = arcana.caseId ? getCaseById(arcana.caseId) : null;
    if (!c) {
      const slot = document.createElement("div");
      slot.className = "tarot-slot-empty";
      const placeholderTitle = arcana.plannedTitle ? arcana.plannedTitle : "待收錄";
      slot.innerHTML = `
        <span class="slot-roman">${arcana.roman}</span>
        <span class="slot-label">${arcana.name}</span>
        <span class="slot-label" style="font-size:8px;opacity:0.72;padding:0 4px;">${placeholderTitle}</span>
      `;
      dom.caseList.appendChild(slot);
      return;
    }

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
              <div class="tarot-year">${arcana.name}</div>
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
function renderMeters(count, symbol) {
  const filled = Math.max(0, Math.min(3, count));
  const empty = 3 - filled;
  return symbol.repeat(filled) + "·".repeat(empty);
}

function updateRunStatusBar() {
  if (!dom.runStatusBar) return;
  if (!state.run.active) {
    dom.runStatusBar.classList.add("hidden");
    return;
  }
  dom.runStatusBar.classList.remove("hidden");
  if (dom.runStepLabel) dom.runStepLabel.textContent = `命運牌陣 ${state.run.index + 1}/3`;
  if (dom.runDignityMeter) dom.runDignityMeter.textContent = `尊嚴 ${renderMeters(state.run.dignity, "◆")}`;
  if (dom.runWalletMeter) dom.runWalletMeter.textContent = `荷包 ${renderMeters(state.run.wallet, "●")}`;
}

function classifyCostType(ending) {
  if (!ending || ending.category !== "safe") return "none";
  const text = `${ending.title || ""} ${ending.outcome || ""} ${ending.sync && ending.sync.note ? ending.sync.note : ""}`;
  if (/[錢費賠金元買罰租損]/.test(text) || /破財|報廢|賠償|花錢/.test(text)) {
    return "wallet";
  }
  return "dignity";
}

function startTripleRun() {
  const pool = [...CASES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  state.run = {
    active: true,
    caseIds: pool.slice(0, 3).map((c) => c.id),
    index: 0,
    dignity: 3,
    wallet: 3,
    results: [],
  };
  startCase(state.run.caseIds[0]);
}

function renderRunSummary() {
  const res = state.run.results;
  const revCount = res.filter((r) => !r.isUpright).length;
  const totalBlind = res.reduce((acc, r) => acc + (r.blindCount || 0), 0);
  const compat = Math.min(100, revCount * 30 + totalBlind * 5 + (state.run.dignity === 0 ? 10 : 0));

  let rankTitle = "天選常識守護者";
  let rankDesc = "你在三個截然不同的現場裡皆全身而退，並保住了足夠的尊嚴與荷包，連達爾文都點頭離席。";
  if (revCount === 3) {
    rankTitle = "歷史同步率 100% · 傳奇標本";
    rankDesc = "三張牌全數逆位留名！你的每個決定都精準重現了歷史現場，檔案館已經為你留好專屬陳列櫃。";
  } else if (revCount === 2) {
    rankTitle = "達爾文獎準候選人";
    rankDesc = "雖然偶爾煞住了車，但大部分時候你還是順著直覺走進了最荒謬的結局。";
  } else if (revCount === 1) {
    rankTitle = "偶爾斷線的理性派";
    rankDesc = "前兩步都相當冷靜，卻在其中一個看似合理的瞬間被面子或貪念帶偏了方向。";
  } else if (state.run.dignity + state.run.wallet <= 3) {
    rankTitle = "過度謹慎的活化石";
    rankDesc = "雖然三案全數生還，但一路花錢消災又認輸掃興，你的尊嚴與荷包已經所剩無幾。";
  }

  if (dom.runCompatPill) dom.runCompatPill.textContent = `達爾文相容度 ${compat}%`;
  if (dom.runSummaryTitle) dom.runSummaryTitle.textContent = rankTitle;
  if (dom.runSummaryDesc) dom.runSummaryDesc.textContent = rankDesc;
  if (dom.summaryDignity) dom.summaryDignity.textContent = renderMeters(state.run.dignity, "◆");
  if (dom.summaryWallet) dom.summaryWallet.textContent = renderMeters(state.run.wallet, "●");

  if (dom.runTrioGrid) {
    dom.runTrioGrid.innerHTML = "";
    res.forEach((r) => {
      const c = getCaseById(r.caseId);
      const card = document.createElement("div");
      card.className = `run-trio-item ${r.isUpright ? "" : "is-reversed"}`;
      const svg = typeof TarotArt !== "undefined" && c ? TarotArt.getCardArtSVG(c.id) : "";
      card.innerHTML = `
        <div class="run-trio-svg ${r.isUpright ? "" : "is-reversed"}">${svg}</div>
        <div class="run-trio-name">${c && c.tarot ? c.tarot.name : ""}</div>
        <span class="run-trio-tag ${r.isUpright ? "is-up" : "is-rev"}">${r.isUpright ? "正位生還" : "逆位留名"}</span>
      `;
      dom.runTrioGrid.appendChild(card);
    });
  }

  state.run.active = false;
  switchView("runSummary");
}

function getHotspotCoords(idx, total, sceneHint) {
  const actorX = sceneHint && typeof sceneHint.actorX === "number" ? sceneHint.actorX : 0.45;
  const bg = sceneHint && sceneHint.bg ? sceneHint.bg : "";
  const crowd = sceneHint && typeof sceneHint.crowdCount === "number" ? sceneHint.crowdCount : 0;

  if (idx === 0) {
    const x = Math.min(80, Math.max(24, Math.round(actorX * 100 + 8)));
    return { x, y: 52 };
  }
  if (idx === 1) {
    if (bg === "powerline" || bg === "sky") return { x: 66, y: 26 };
    if (bg === "river" || bg === "storm") return { x: 76, y: 68 };
    if (bg === "cliff" || bg === "roof" || bg === "bridge") return { x: 78, y: 58 };
    return { x: 75, y: 54 };
  }
  if (idx === 2) {
    return crowd > 0 ? { x: 20, y: 54 } : { x: 24, y: 36 };
  }
  return { x: Math.min(82, 34 + (idx - 3) * 18), y: 26 };
}

function hideStageTooltip() {
  state.activeTooltipKey = null;
  if (dom.stageTooltip) dom.stageTooltip.classList.add("hidden");
  if (dom.stageHotspots) {
    dom.stageHotspots.querySelectorAll(".stage-hotspot").forEach((el) => el.classList.remove("is-active"));
  }
}

function showStageTooltip(k, v) {
  if (!dom.stageTooltip) return;
  state.activeTooltipKey = k;
  dom.stageTooltip.innerHTML = `
    <div class="tooltip-body">
      <span class="tooltip-k">${k}：</span>
      <span class="tooltip-v">${v}</span>
    </div>
    <button class="tooltip-close" type="button" aria-label="關閉">×</button>
  `;
  const closeBtn = dom.stageTooltip.querySelector(".tooltip-close");
  if (closeBtn) {
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hideStageTooltip();
    });
  }
  dom.stageTooltip.classList.remove("hidden");
}

function getHotspotIconSVG(label, value) {
  const txt = `${label || ""} ${value || ""}`;
  let inner = `<circle cx="8" cy="8" r="5.2"/><path d="M8 5.2v3M8 10.6h.01"/>`;
  if (/[水河海浪潮船舷淹潭]/.test(txt)) {
    inner = `<path d="M2 10c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 3 0"/><path d="M3 13c1.5-1 3-1 4.5 0s3 1 4.5 0 2-1 2 0"/><path d="M4.5 7.5h7l-1-2.5h-5z"/>`;
  } else if (/[高距寬深長尺層頂]/.test(txt)) {
    inner = `<path d="M3 3v10h10"/><path d="M3 6h2.5M3 9h2M6 13v-2.5M9 13v-2"/>`;
  } else if (/[人眾友群客氣圍觀起鬨催]/.test(txt)) {
    inner = `<circle cx="6" cy="5.5" r="2.2"/><path d="M2.2 13c.4-2.2 1.9-3.4 3.8-3.4s3.4 1.2 3.8 3.4"/><circle cx="11.5" cy="6.2" r="1.7"/><path d="M10.5 13c.3-1.6 1.2-2.6 2.7-2.6"/>`;
  } else if (/[錢費金元賭買罰租價]/.test(txt)) {
    inner = `<circle cx="8" cy="8" r="5.5"/><path d="M8 4.2v7.6M10 6.2c0-.9-.9-1.4-2-1.4s-2 .5-2 1.4.9 1.3 2 1.5 2 .6 2 1.5-.9 1.4-2 1.4-2-.5-2-1.4"/>`;
  } else if (/[電火壓伏速轉爆燃]/.test(txt)) {
    inner = `<path d="M9 2L4.5 9H8l-1 5 4.5-7H8z"/>`;
  } else if (/[溫風寒雪冰冷]/.test(txt)) {
    inner = `<path d="M8 2v12M3.5 4.8l9 6.4M12.5 4.8l-9 6.4"/>`;
  } else if (/[獅鱷蛇牛獸動物]/.test(txt)) {
    inner = `<circle cx="5.2" cy="5" r="1.2"/><circle cx="10.8" cy="5" r="1.2"/><circle cx="3.2" cy="8.5" r="1.1"/><circle cx="12.8" cy="8.5" r="1.1"/><path d="M5 11.5c0-1.6 1.3-2.8 3-2.8s3 1.2 3 2.8c0 1.1-.8 2-3 2s-3-.9-3-2z"/>`;
  } else if (/[毒氣臭氧霧警]/.test(txt)) {
    inner = `<path d="M8 2.4L14 13H2z"/><path d="M8 6.5v3.2M8 11.4h.01"/>`;
  } else if (/[具車槍傘袋罐門箱鏈鋸鑽輪]/.test(txt)) {
    inner = `<path d="M10.5 3.2a3.2 3.2 0 0 0-3.8 4.8L3 11.7l1.3 1.3 3.7-3.7a3.2 3.2 0 0 0 4.8-3.8l-1.9 1.9-1.7-1.7z"/>`;
  }
  return `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

function updateInspectHint(facts) {
  if (!dom.stageInspectHint) return;
  if (!facts || facts.length === 0) {
    dom.stageInspectHint.classList.add("hidden");
    return;
  }
  dom.stageInspectHint.classList.remove("hidden");
  const seenCount = facts.filter((f) => state.inspectedKeys.has(f.label || f.k)).length;
  dom.stageInspectHint.textContent = `✦ ${seenCount}/${facts.length}`;
}

function renderStageHotspots(node) {
  if (!dom.stageHotspots) return;
  dom.stageHotspots.innerHTML = "";
  dom.stageHotspots.classList.remove("hidden");
  hideStageTooltip();

  const facts = Array.isArray(node.facts) ? node.facts : [];
  updateInspectHint(facts);

  facts.forEach((fact, idx) => {
    const k = fact.label || fact.k;
    const v = fact.value || fact.v;
    const pos = getHotspotCoords(idx, facts.length, node.sceneHint || null);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `stage-hotspot ${state.inspectedKeys.has(k) ? "is-seen" : ""}`;
    btn.style.left = `${pos.x}%`;
    btn.style.top = `${pos.y}%`;
    btn.setAttribute("aria-label", k);
    btn.setAttribute("title", k);
    btn.innerHTML = `<span class="hotspot-icon">${getHotspotIconSVG(k, v)}</span>`;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.isAnimating) return;
      if (state.activeTooltipKey === k) {
        hideStageTooltip();
        return;
      }
      const isFirstSee = !state.inspectedKeys.has(k);
      state.inspectedKeys.add(k);
      if (typeof SoundFX !== "undefined") SoundFX.playTag();
      btn.classList.add("is-seen");
      dom.stageHotspots.querySelectorAll(".stage-hotspot").forEach((el) => el.classList.remove("is-active"));
      btn.classList.add("is-active");
      showStageTooltip(k, v);
      updateInspectHint(facts);

      if (isFirstSee && state.run.active && state.history.length >= 1) {
        renderChoicesForNode(node, false);
      }
    });

    dom.stageHotspots.appendChild(btn);
  });
}

function startCase(caseId) {
  const caseObj = getCaseById(caseId);
  if (!caseObj) return;

  state.currentCaseId = caseId;
  state.currentNodeId = caseObj.startNode;
  state.tags = [];
  state.history = [];
  state.inspectedKeys = new Set();
  state.activeTooltipKey = null;

  const startNode = caseObj.nodes[caseObj.startNode];
  const facts = startNode && Array.isArray(startNode.facts) ? startNode.facts : [];
  state.currentCaseFacts = facts;

  renderPlayNode();
  switchView("play");
}

function renderChoicesForNode(node, reshuffle = true) {
  dom.choiceList.innerHTML = "";
  const list = [...(node.choices || [])];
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
    const metaTxt = choice.meta || choice.tag || "";

    let costBadge = "";
    const endId = choice.endingId || (typeof choice.next === "string" ? choice.next : null);
    if (state.run.active && endId && ENDINGS[endId] && ENDINGS[endId].category === "safe") {
      const cType = classifyCostType(ENDINGS[endId]);
      const isKnifeEdge = state.history.length >= 1 && state.inspectedKeys.size > 0;
      if (!isKnifeEdge) {
        costBadge = `<span class="choice-cost-badge">${cType === "wallet" ? "荷包 -1" : "尊嚴 -1"}</span>`;
      } else {
        costBadge = `<span class="choice-cost-badge">識破避險（保住尊嚴）</span>`;
      }
    }

    btn.innerHTML = `
      <span class="choice-main">${mainTxt}${costBadge}</span>
      ${metaTxt ? `<span class="choice-meta">${metaTxt}</span>` : ""}
    `;
    btn.addEventListener("click", () => handleChoice(choice, btn));
    dom.choiceList.appendChild(btn);
  });
}

function renderPlayNode() {
  const caseObj = getCaseById(state.currentCaseId);
  const node = caseObj.nodes[state.currentNodeId];
  if (!node) return;

  updateRunStatusBar();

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

  renderStageHotspots(node);

  state.isAnimating = false;
  dom.stageStatus.classList.add("hidden");
  if (typeof SceneStage !== "undefined") {
    SceneStage.setIdle(state.currentNodeId, state.tags, node.sceneHint || null);
  }

  dom.nodeTitle.textContent = node.title;
  dom.nodeDesc.textContent = node.desc;

  renderChoicesForNode(node, true);

  dom.undoBtn.disabled = state.history.length === 0;
  dom.restartCaseBtn.disabled = false;
  dom.backHomeBtn.disabled = false;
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

  if (typeof SceneStage !== "undefined" && (animKey || choice.actionHint)) {
    state.isAnimating = true;
    SoundFX.playClick();
    hideStageTooltip();
    if (dom.stageHotspots) dom.stageHotspots.classList.add("hidden");
    if (dom.stageInspectHint) dom.stageInspectHint.classList.add("hidden");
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
  renderPlayNode();
  switchView("play");
}

function showEnding(endingId) {
  const ending = ENDINGS[endingId];
  if (!ending) return;

  const isNew = !state.unlocked.has(endingId);
  if (isNew) {
    state.unlocked.add(endingId);
    saveProgress();
    updateTopBadge();
  }

  const catInfo = CATEGORY_META[ending.category];
  const caseObj = getCaseById(ending.caseId);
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
    dom.orientationPill.className = `orientation-pill ${isUpright ? "is-upright" : "is-reversed"}`;
    dom.orientationPill.textContent = isUpright
      ? `正位・${caseObj.tarot.upright}`
      : `逆位・${caseObj.tarot.reversed}`;
  }

  dom.endingStamp.className = `rubber-stamp ${catInfo.className}`;
  dom.endingStamp.innerHTML = `${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catInfo.label}`;
  dom.endingStamp.style.animation = "none";
  void dom.endingStamp.offsetWidth;
  dom.endingStamp.style.animation = "";

  if (dom.endingDarwinMeme) {
    dom.endingDarwinMeme.classList.toggle("hidden", ending.category !== "winner");
  }

  dom.endingTitle.textContent = ending.title;

  if (ending.sync && dom.syncBanner) {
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

  // 顯示未勘查到的現場盲點線索
  const uninspected = (state.currentCaseFacts || []).filter((f) => !state.inspectedKeys.has(f.label || f.k));
  uninspected.forEach((f) => {
    const chip = document.createElement("span");
    chip.className = "history-chip";
    chip.textContent = `未確認盲點｜${f.label || f.k}：${f.value || f.v}`;
    dom.historyMetaRow.appendChild(chip);
  });

  dom.historyFact.textContent = ending.history.fact;
  dom.historyScience.textContent = ending.history.science;

  if (dom.endingNextRunBtn) {
    if (state.run.active) {
      let costType = classifyCostType(ending);
      const isKnifeEdge = state.history.length >= 2 && state.inspectedKeys.size > 0;
      if (isUpright && isKnifeEdge) {
        costType = "none";
      } else if (costType === "wallet" && state.run.wallet > 0) {
        state.run.wallet -= 1;
      } else if (costType === "dignity" && state.run.dignity > 0) {
        state.run.dignity -= 1;
      }
      state.run.results[state.run.index] = {
        caseId: ending.caseId,
        endingId,
        isUpright,
        costType,
        blindCount: uninspected.length,
      };
      dom.endingNextRunBtn.classList.remove("hidden");
      dom.endingNextRunBtn.textContent =
        state.run.index < 2
          ? `繼續下一張命運牌 (${state.run.index + 2}/3) →`
          : "查看三牌陣達爾文鑑定書 →";
      dom.endingUndoBtn.classList.add("hidden");
    } else {
      dom.endingNextRunBtn.classList.add("hidden");
      dom.endingUndoBtn.classList.remove("hidden");
    }
  }

  dom.endingUndoBtn.disabled = state.history.length === 0;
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
  const allEndings = Object.entries(ENDINGS);
  const caseObjScope = state.modalCaseId ? getCaseById(state.modalCaseId) : null;

  if (caseObjScope) {
    dom.almanacTitle.textContent = `${caseObjScope.tarot.roman} · ${caseObjScope.tarot.name}`;
    dom.filterTabs.classList.add("hidden");
  } else {
    dom.almanacTitle.textContent = "達爾文檔案圖鑑";
    dom.filterTabs.classList.remove("hidden");
  }

  const scoped = allEndings.filter(([, e]) => {
    if (caseObjScope && e.caseId !== caseObjScope.id) return false;
    if (state.filter !== "all" && e.category !== state.filter) return false;
    return true;
  });

  const unlockedTotal = allEndings.filter(([k]) => state.unlocked.has(k)).length;
  dom.almanacProgressText.textContent = `已收錄 ${unlockedTotal} / ${allEndings.length} 份結局`;

  dom.almanacList.innerHTML = "";

  if (caseObjScope) {
    const { hasUpright, hasReversed } = getCaseOrientations(caseObjScope);
    const headerCard = document.createElement("div");
    headerCard.className = "almanac-item";
    headerCard.innerHTML = `
      <div class="almanac-item-top">
        <span class="almanac-id">${caseObjScope.year} · ${caseObjScope.location}</span>
        <div>
          <span class="orient-chip ${hasUpright ? "has-upright" : ""}">正位 ${hasUpright ? "✓" : "○"}</span>
          <span class="orient-chip ${hasReversed ? "has-reversed" : ""}">逆位 ${hasReversed ? "✓" : "○"}</span>
        </div>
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

  scoped.forEach(([key, ending]) => {
    const isUnlocked = state.unlocked.has(key);
    const catInfo = CATEGORY_META[ending.category];
    const caseObj = getCaseById(ending.caseId);
    const orientTag = ending.category === "safe" ? "正位" : "逆位";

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
          <div class="almanac-pills">${syncBadge} <span class="cat-pill ${catInfo.className}">${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catInfo.label}</span></div>
        </div>
        <h4>${ending.title}</h4>
        <p>${ending.history.year}｜${ending.history.location}</p>
        <p style="margin-top:4px;color:var(--text-main);">${ending.history.fact}</p>
      `;
    } else {
      item.innerHTML = `
        <div class="almanac-item-top">
          <span class="almanac-id">${ending.id} · ${orientTag}</span>
          <span class="cat-pill ${catInfo.className}">${typeof TarotArt !== "undefined" ? TarotArt.icon(ending.category) : ""} ${catInfo.label}</span>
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

  if (dom.startRunBtn) {
    dom.startRunBtn.addEventListener("click", () => {
      SoundFX.playCardFlip();
      startTripleRun();
    });
  }

  if (dom.endingNextRunBtn) {
    dom.endingNextRunBtn.addEventListener("click", () => {
      SoundFX.playClick();
      if (!state.run.active) return;
      if (state.run.index < 2) {
        state.run.index += 1;
        startCase(state.run.caseIds[state.run.index]);
      } else {
        renderRunSummary();
      }
    });
  }

  if (dom.playAgainRunBtn) {
    dom.playAgainRunBtn.addEventListener("click", () => {
      SoundFX.playCardFlip();
      startTripleRun();
    });
  }

  if (dom.runBackHomeBtn) {
    dom.runBackHomeBtn.addEventListener("click", () => {
      SoundFX.playClick();
      state.run.active = false;
      renderHome(true);
    });
  }

  dom.enterDrawnCaseBtn.addEventListener("click", () => {
    if (!state.selectedDrawCaseId) return;
    SoundFX.playClick();
    state.run.active = false;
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
    state.run.active = false;
    renderHome(false);
  });

  dom.endingHomeBtn.addEventListener("click", () => {
    SoundFX.playClick();
    state.run.active = false;
    renderHome(true);
  });

  dom.closeAlmanacBtn.addEventListener("click", closeAlmanac);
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

  dom.muteBtn.addEventListener("click", () => {
    const isMuted = SoundFX.toggleMute();
    if (typeof TarotArt !== "undefined") {
      dom.muteBtn.innerHTML = TarotArt.icon(isMuted ? "soundOff" : "soundOn");
    }
  });

  if (dom.stageFrame) {
    dom.stageFrame.addEventListener("click", () => {
      if (state.isAnimating && typeof SceneStage !== "undefined") {
        SceneStage.skipAction();
      } else {
        hideStageTooltip();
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
  if (typeof SoundFX !== "undefined" && SoundFX.initBGM) {
    SoundFX.initBGM();
  }
  if (typeof SceneStage !== "undefined" && dom.sceneCanvas) {
    SceneStage.init(dom.sceneCanvas);
  }
  bindEvents();
  renderIntro();
}

init();
