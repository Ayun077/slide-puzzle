(() => {
  const hubView = document.getElementById('hubView');
  const hubBackdropCv = document.getElementById('hubBackdropCv');
  const gameView = document.getElementById('gameView');
  const cabinetShell = document.getElementById('cabinetShell');
  const ingotIcon = document.getElementById('ingotIcon');
  const hubGemsEl = document.getElementById('hubGems');
  const hubEquippedMarble = document.getElementById('hubEquippedMarble');
    const hubPlayerName = document.getElementById('hubPlayerName');
  const editNameBtn = document.getElementById('editNameBtn');
  const hubKeepsakeBtn = document.getElementById('hubKeepsakeBtn');
  const openGuideBtn = document.getElementById('openGuideBtn');
  const bTabs = document.querySelectorAll('.b-tab');
  const hubContent = document.getElementById('hubContent');

  const musicMenuBtn = document.getElementById('musicMenuBtn');
  const signVinylBtn = document.getElementById('signVinylBtn');
  const signVinylCv = document.getElementById('signVinylCv');
  const signVinylLabel = document.getElementById('signVinylLabel');
  const bgmBtn = document.getElementById('bgmBtn');
  const sfxBtn = document.getElementById('sfxBtn');
  const settingsBtn = document.getElementById('settingsBtn');
  const stripMark = document.getElementById('stripMark');

  const canvas = document.getElementById('mintCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;   // 600
  const H = canvas.height;  // 760
  const CHUTE_X = 536;      // Main playfield x: 22..536 (width 514), shooter chute x: 536..578
  // 對戰模式：機台往左加寬 42px，原本 x=22 的左牆變成紅方發射道的隔板，
  // 盤面（22..536）不動，整台以 x=279 左右對稱（右彈道 536..578 ↔ 左彈道 -20..22）
  const BALL_SPEED = 2; // 珠子固定二倍速，單機和對戰都一樣（拉桿與倒數照真實時間走）
  const VS_PAD = 42;
  const VS_MIRROR = CHUTE_X + 22; // 558：x → 558 - x 即左右鏡像
  let cabL = 21;    // 機台外框左緣（對戰時 -21）
  let domeL = 155;  // 左上弧頂圓心 x（對戰時 113）

  const backToHubBtn = document.getElementById('backToHubBtn');
  const stageShortTitle = document.getElementById('stageShortTitle');
  const waveVal = document.getElementById('waveVal');
  const gimmickTag = document.getElementById('gimmickTag');
  const mutatorTag = document.getElementById('mutatorTag');
  const synergyTag = document.getElementById('synergyTag');
  const bossTag = document.getElementById('bossTag');
  const regionArrivalStamp = document.getElementById('regionArrivalStamp');
  const arrivalRegionBadge = document.getElementById('arrivalRegionBadge');
  const arrivalRegionTitle = document.getElementById('arrivalRegionTitle');
  const arrivalRegionSub = document.getElementById('arrivalRegionSub');
  const endArtifactBox = document.getElementById('endArtifactBox');
  const unlockModal = document.getElementById('unlockModal');
  const unlockSeal = document.getElementById('unlockSeal');
  const unlockTitle = document.getElementById('unlockTitle');
  const unlockFrom = document.getElementById('unlockFrom');
  const unlockSub = document.getElementById('unlockSub');
  const unlockVistaImg = document.getElementById('unlockVistaImg');
  const unlockVistaFxCv = document.getElementById('unlockVistaFxCv');
  const unlockMetaBox = document.getElementById('unlockMetaBox');
  const unlockGoBtn = document.getElementById('unlockGoBtn');
  const unlockCloseBtn = document.getElementById('unlockCloseBtn');
  const cashDrums = document.getElementById('cashDrums');
  const billDrums = document.getElementById('billDrums');
  const relicStrip = document.getElementById('relicStrip');
  const hudBadgeBar = document.getElementById('hudBadgeBar');
  const nudgeLeftBtn = document.getElementById('nudgeLeftBtn');
  const nudgeRightBtn = document.getElementById('nudgeRightBtn');
  const nudgeCountVal = document.getElementById('nudgeCountVal');
  const marbleRack = document.getElementById('marbleRack');
  const drawerHint = document.getElementById('drawerHint');
  const wrenchBtn = document.getElementById('wrenchBtn');
  const pegShop = document.getElementById('pegShop');
  const plungerBtn = document.getElementById('plungerBtn');
  const plungerFill = document.getElementById('plungerFill');
  const gameHelpBtn = document.getElementById('gameHelpBtn');
  const restartStageBtn = document.getElementById('restartStageBtn');
  const eventModal = document.getElementById('eventModal');
  const eventFace = document.getElementById('eventFace');
  const eventTitle = document.getElementById('eventTitle');
  const eventGet = document.getElementById('eventGet');
  const eventCost = document.getElementById('eventCost');
  const eventAcceptBtn = document.getElementById('eventAcceptBtn');
  const eventDeclineBtn = document.getElementById('eventDeclineBtn');

  const coachBanner = document.getElementById('coachBanner');
  const boardRuleBanner = document.getElementById('boardRuleBanner');
  const boardRuleBadge = document.getElementById('boardRuleBadge');
  const boardRuleTitle = document.getElementById('boardRuleTitle');
  const boardRuleBody = document.getElementById('boardRuleBody');
  const boardRuleCloseBtn = document.getElementById('boardRuleCloseBtn');
  const nudgeDeckEl = document.getElementById('nudgeDeck');
  const coachStepTag = document.getElementById('coachStepTag');
  const coachTitle = document.getElementById('coachTitle');
  const coachBody = document.getElementById('coachBody');
  const coachExtra = document.getElementById('coachExtra');
  const tourExtra = document.getElementById('tourExtra');
  const coachSkipBtn = document.getElementById('coachSkipBtn');
  const coachNextBtn = document.getElementById('coachNextBtn');

  const tourOverlay = document.getElementById('tourOverlay');
  const tourSpotlight = document.getElementById('tourSpotlight');
  const tourCard = document.getElementById('tourCard');
  const tourStepTag = document.getElementById('tourStepTag');
  const tourTitle = document.getElementById('tourTitle');
  const tourBody = document.getElementById('tourBody');
  const tourDots = document.getElementById('tourDots');
  const tourSkipBtn = document.getElementById('tourSkipBtn');
  const tourNextBtn = document.getElementById('tourNextBtn');

  const nameModal = document.getElementById('nameModal');
  const playerNameInput = document.getElementById('playerNameInput');
  const saveNameBtn = document.getElementById('saveNameBtn');
  const randomNameBtn = document.getElementById('randomNameBtn');
  const closeNameBtn = document.getElementById('closeNameBtn');

  const guideModal = document.getElementById('guideModal');
  const guideCards = document.getElementById('guideCards');
  const startPracticeBtn = document.getElementById('startPracticeBtn');
  const closeGuideBtn = document.getElementById('closeGuideBtn');

  const musicModal = document.getElementById('musicModal');
  const jukeboxTitle = document.getElementById('jukeboxTitle');
  const jukeboxBgmToggle = document.getElementById('jukeboxBgmToggle');
  const jukeboxGemsVal = document.getElementById('jukeboxGemsVal');
  const jukeboxVolRange = document.getElementById('jukeboxVolRange');
  const jukeboxVolVal = document.getElementById('jukeboxVolVal');
  const jukeboxList = document.getElementById('jukeboxList');
  const closeMusicBtn = document.getElementById('closeMusicBtn');

  const settingsModal = document.getElementById('settingsModal');
  const settingsTitle = document.getElementById('settingsTitle');
  const lblLang = document.getElementById('lblLang');
  const lblBgmVol = document.getElementById('lblBgmVol');
  const bgmVolVal = document.getElementById('bgmVolVal');
  const bgmVolRange = document.getElementById('bgmVolRange');
  const lblSfxVol = document.getElementById('lblSfxVol');
  const sfxVolVal = document.getElementById('sfxVolVal');
  const sfxVolRange = document.getElementById('sfxVolRange');
  const lblShake = document.getElementById('lblShake');
  const shakeToggleBtn = document.getElementById('shakeToggleBtn');
  const lblMixAudio = document.getElementById('lblMixAudio');
  const lblMixAudioNote = document.getElementById('lblMixAudioNote');
  const mixAudioToggleBtn = document.getElementById('mixAudioToggleBtn');
  const openNameFromSetBtn = document.getElementById('openNameFromSetBtn');
  const resetSaveBtn = document.getElementById('resetSaveBtn');
  const closeSettingsBtn = document.getElementById('closeSettingsBtn');
  const langPills = document.querySelectorAll('.lang-pill');

  const draftModal = document.getElementById('draftModal');
  const draftDesc = document.getElementById('draftDesc');
  const draftChoices = document.getElementById('draftChoices');
  const draftRerollBtn = document.getElementById('draftRerollBtn');
  const sidePanelLeft = document.getElementById('sidePanelLeft');
  const sidePanelRight = document.getElementById('sidePanelRight');

  const endModal = document.getElementById('endModal');
  const endSeal = document.getElementById('endSeal');
  const endTitle = document.getElementById('endTitle');
  const endDesc = document.getElementById('endDesc');
  const endGemReward = document.getElementById('endGemReward');
  const modalHubBtn = document.getElementById('modalHubBtn');
  // 結算拿到的金錠：回番付工坊時從結算框位置飛進右上金錠計數器（只是畫面效果，入帳早就完成）
  let pendingIngotFly = null;
  const modalRetryBtn = document.getElementById('modalRetryBtn');
  const modalReviveAdBtn = document.getElementById('modalReviveAdBtn');
  const modalDoubleAdBtn = document.getElementById('modalDoubleAdBtn');

  const INK = '#241912';

  // ---------- Date & Seeded PRNG Helpers ----------
  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // 對戰模擬用的亂數：對戰時改用對局種子，讓伺服器能用同一份操作紀錄重跑出相同結果；
  // 單機照舊用 Math.random。只影響畫面的特效（火花、飄字）一律用 Math.random，不能改用這個。
  function simRand() { return (run && run.simRng) ? run.simRng() : Math.random(); }
  // 單機升級在對戰中一律不生效（對戰要公平，也不能讓房主自己的存檔影響結果）
  function upg(k) { return (run && run.vs) ? 0 : (upNow()[k] || 0); }
  // 本週名台全員用同一套公定改造，個人的齒輪改造不算
  function upNow() { return run && run.mode === 'weekly' ? WEEK_UPS : (save.upgrades || {}); }

  function makeSeededRng(seedStr) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return () => {
      h += 0x6d2b79f5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- Save & v5 -> v6 Migration ----------
  const SAVE_KEY = 'pinball_mint_showa_v6';
  const OLD_SAVE_KEY = 'pinball_mint_showa_v5';

  function detectBrowserLang() {
    const nav = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
    if (nav.startsWith('zh-tw') || nav.startsWith('zh-hk') || nav.includes('hant')) return 'zh-Hant';
    if (nav.startsWith('zh')) return 'zh-Hans';
    if (nav.startsWith('ja')) return 'ja';
    return 'en';
  }

  function defaultSave() {
    return {
      playerName: '',
      tutorialDone: false,
      tutorialBonusUsed: false,
      flowBgmMigrated: true,
      themesRemovedMigrated: true,
      gems: 80,
      unlockedMarbles: ['brass'],
      equippedMarble: 'brass',
      marbleLv: {},
      marbleSouls: {},
      marbleUses: {},
      soulSeen: [],
      mainCharms: [],
      unlockedThemes: ['showa'],
      equippedTheme: 'showa',
      unlockedRecords: ['parlour_funk'],
      equippedRecord: 'parlour_funk',
      vsCos: { owned: [], equip: [] },
      upgrades: {
        wrenchUses: 0, tulipBoost: 0, nudgeCap: 0, edgeSpring: 0,
        starForge: 0, draftSlots: 0, extraDrops: 0, startRelic: 0,
        // 這份清單會算進存檔簽章，欄位不能增減（舊存檔會被當成竄改）。新齒輪買了才寫進 upgrades
        magnetField: 0, tulipOpening: 0, discountDraft: 0, feeRebate: 0,
        turboGear: 0
      },
      clearedStages: [],
      seenUnlockedChapters: [0],
      stagesV9Migrated: true,
      stagesV10Migrated: true,
      upgradesV10Migrated: true,
      bestScores: {},
      discoveredRelics: [],
      artifacts: [],
      claimedAch: [],
      endlessBestWave: 0,
      endlessBestCash: 0,
      dailyClearedDate: '',
      dailyBest: {},
      dailyStatsDate: getTodayKey(),
      dailyStats: { ballsLaunched: 0, cashEarned: 0, mergesOrSplits: 0, wavesCleared: 0 },
      claimedDailyQuests: [],
      stats: { maxCashRun: 0, star3Built: 0, maxRelicsRun: 0, maxJackpotsRun: 0, balls: 0, waves: 0, links: 0, quests: 0, dailies: 0 },
      settings: { sfx: true, bgm: true, bgmVol: 80, sfxVol: 85, shake: true, mixAudio: false, homeView: 'parlor', lang: detectBrowserLang() }
    };
  }

  let saveTamperFlag = false;

  const UPG_SWAP = { discountDraft: 'doubleDraft', magnetField: 'linkReach', feeRebate: 'lossRefund' };

  function computeSaveSig(s) {
    const payload = [
      'SWP2',
      Math.round(Number(s.gems) || 0),
      (s.clearedStages || []).slice().sort((a, b) => a - b).join(','),
      (s.unlockedMarbles || []).slice().sort().join(','),
      (s.unlockedThemes || []).slice().sort().join(','),
      Object.keys(s.upgrades || {}).sort().map(k => `${k}:${s.upgrades[k] || 0}`).join(','),
      s.endlessBestWave || 0,
      Math.round((s.stats && s.stats.maxCashRun) || 0)
    ].join('|');
    let h = 2166136261;
    for (let i = 0; i < payload.length; i++) {
      h ^= payload.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function loadSave() {
    const base = defaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_SAVE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p.gems === 'number') {
          const merged = {
            ...base,
            ...p,
            upgrades: { ...base.upgrades, ...(p.upgrades || {}) },
            marbleLv: { ...base.marbleLv, ...(p.marbleLv || {}) },
            stats: { ...base.stats, ...(p.stats || {}) },
            settings: { ...base.settings, ...(p.settings || {}) }
          };
          if (p._sig && p._sig !== computeSaveSig(merged)) {
            saveTamperFlag = true;
            merged.gems = 60;
          }
          if (!p.turboFreeMigrated) {
            // 3x 極速改為免費開放，買過「極速齒輪」的玩家退回 500 金錠
            if ((merged.upgrades.turboGear || 0) >= 1) merged.gems += 500;
            merged.turboFreeMigrated = true;
          }
          if (!p.themesRemovedMigrated) {
            // 機台塗裝拿掉了（盤面固定昭和喫茶木台），買過的照價退回金錠
            // 這裡比 THEMES 早執行，價格直接寫死
            const oldPrice = { ginza: 90, asakusa: 120, teito: 140, kyoto: 180, onsen: 220 };
            (merged.unlockedThemes || []).forEach(id => { merged.gems += oldPrice[id] || 0; });
            merged.unlockedThemes = ['showa'];
            merged.equippedTheme = 'showa';
            merged.themesRemovedMigrated = true;
          }
          if (!p.flowBgmMigrated) {
            merged.settings.bgm = true;
            merged.flowBgmMigrated = true;
          }
          if (!p.stagesV7Migrated) {
            const remapId = id => (id >= 12 && id <= 15 ? id + 8 : id);
            merged.clearedStages = Array.from(new Set((merged.clearedStages || []).map(remapId)));
            const newBest = {};
            Object.entries(merged.bestScores || {}).forEach(([k, v]) => {
              const nk = remapId(Number(k));
              newBest[nk] = Math.max(newBest[nk] || 0, v);
            });
            merged.bestScores = newBest;
            merged.stagesV7Migrated = true;
          }
          if (!p.stagesV8Migrated) {
            const remapV8 = id => {
              if (id >= 12 && id <= 15) return id + 4; // Gion 12..15 -> 16..19
              if (id >= 16 && id <= 19) return id - 4; // Hakone 16..19 -> 12..15
              if (id >= 20 && id <= 23) return id + 16; // Teito 20..23 -> 36..39
              return id;
            };
            merged.clearedStages = Array.from(new Set((merged.clearedStages || []).map(remapV8)));
            const newBestV8 = {};
            Object.entries(merged.bestScores || {}).forEach(([k, v]) => {
              const nk = remapV8(Number(k));
              newBestV8[nk] = Math.max(newBestV8[nk] || 0, v);
            });
            merged.bestScores = newBestV8;
            merged.stagesV8Migrated = true;
          }
          if (!p.stagesV9Migrated) {
            // Preserve early clears (0..3) on opening chapter, remap Tokyo/others cleanly
            const mapV9 = id => {
              if (id >= 0 && id <= 3) return id;
              if (id >= 4 && id <= 7) return id + 24;   // Asakusa -> 28..31
              if (id >= 8 && id <= 11) return id + 24;  // Ginza -> 32..35
              if (id >= 12 && id <= 15) return id + 4;  // Hakone -> 16..19
              if (id >= 16 && id <= 19) return id - 4;  // Gion -> 12..15
              if (id >= 20 && id <= 23) return id - 8;  // Osaka -> 12..15
              if (id >= 24 && id <= 27) return id - 16; // Seto -> 8..11
              if (id >= 28 && id <= 31) return id - 28; // Kyushu -> 0..3
              if (id >= 32 && id <= 35) return id - 12; // Hokkaido -> 20..23
              return id;                                // Teito 36..39 stays 36..39
            };
            merged.clearedStages = Array.from(new Set((merged.clearedStages || []).map(mapV9)));
            const newBestV9 = {};
            Object.entries(merged.bestScores || {}).forEach(([k, v]) => {
              const nk = mapV9(Number(k));
              newBestV9[nk] = Math.max(newBestV9[nk] || 0, v);
            });
            merged.bestScores = newBestV9;
            merged.seenUnlockedChapters = [0];
            merged.stagesV9Migrated = true;
          }
          if (!p.stagesV10Migrated) {
            const mapV10 = id => Math.min(29, Math.floor(id / 4) * 3 + (id % 4 === 3 ? 2 : (id % 4 >= 1 ? 1 : 0)));
            merged.clearedStages = Array.from(new Set((merged.clearedStages || []).map(mapV10)));
            const newBestV10 = {};
            Object.entries(merged.bestScores || {}).forEach(([k, v]) => {
              const nk = mapV10(Number(k));
              newBestV10[nk] = Math.max(newBestV10[nk] || 0, v);
            });
            merged.bestScores = newBestV10;
            merged.stagesV10Migrated = true;
          }
          if (!p.upgradesV10Migrated) {
            const retired = [['startCash', 60], ['extraPegs', 90], ['comboBonus', 80], ['interestRate', 100]];
            let refund = 0;
            retired.forEach(([k, b]) => {
              const lv = (p.upgrades && p.upgrades[k]) || 0;
              if (lv > 0) refund += lv * b + ((lv * (lv - 1)) / 2) * 50;
              if (merged.upgrades) delete merged.upgrades[k];
            });
            if (refund > 0) merged.gems = (merged.gems || 0) + refund;
            merged.upgradesV10Migrated = true;
          }
          // 2026-12-16 三顆齒輪換新，買過的等級直接轉過去（一定要在驗章之後；舊欄位歸零、不能刪，理由見 defaultSave）
          Object.entries(UPG_SWAP).forEach(([from, to]) => {
            const lv = Number(merged.upgrades[from]) || 0;
            if (lv > 0) { merged.upgrades[to] = Math.max(Number(merged.upgrades[to]) || 0, lv); merged.upgrades[from] = 0; }
          });
          // 拔釘巧手 2026-12-16 改成拔細釘、最高 2 級；新的 2 級比舊的 3 級貴，直接收成 2 級不吃虧
          if (merged.upgrades.wrenchUses > 2) merged.upgrades.wrenchUses = 2;
          if (!Array.isArray(merged.seenUnlockedChapters)) merged.seenUnlockedChapters = [0];
          if (!Array.isArray(merged.artifacts)) merged.artifacts = [];
          if (merged.dailyStatsDate !== getTodayKey()) {
            merged.dailyStatsDate = getTodayKey();
            merged.dailyStats = { ballsLaunched: 0, cashEarned: 0, mergesOrSplits: 0, wavesCleared: 0 };
            merged.claimedDailyQuests = [];
          }
          return merged;
        }
      }
    } catch (_) {}
    return base;
  }

  let save = loadSave();

  function ensureDailyFresh() {
    const today = getTodayKey();
    if (save.dailyStatsDate !== today) {
      save.dailyStatsDate = today;
      save.dailyStats = { ballsLaunched: 0, cashEarned: 0, mergesOrSplits: 0, wavesCleared: 0 };
      save.claimedDailyQuests = [];
    }
  }

  function persist() {
    try {
      if (!Number.isFinite(save.gems) || save.gems < 0) save.gems = 0;
      save.gems = Math.min(999999, Math.round(save.gems));
      save._sig = computeSaveSig(save);
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  // ---------- 4-Language I18N (zh-Hant / zh-Hans / ja / en) ----------
  const HANS_MAP = {
    '彈':'弹','珠':'珠','印':'印','鈔':'钞','機':'机','昭':'昭','和':'和','遊':'游','技':'技','場':'场',
    '關':'关','卡':'卡','番':'番','付':'付','收':'收','藏':'藏','塗':'涂','裝':'装','音':'音','盤':'盘',
    '齒':'齿','輪':'轮','改':'改','造':'造','手':'手','帖':'帖','懸':'悬','賞':'赏','名':'名','札':'札',
    '新':'新','習':'习','設':'设','定':'定','樂':'乐','開':'开','曲':'曲','目':'目','進':'进','台':'台',
    '打':'打','重':'重','拔':'拔','釘':'钉','拉':'拉','桿':'杆','發':'发','射':'射','裝':'装','填':'填',
    '已':'已','買':'买','購':'购','換':'换','套':'套','用':'用','中':'中','錠':'锭','金':'金','點':'点',
    '孔':'孔','升':'升','星':'星','同':'同','款':'款','大':'大','當':'当','結':'结','算':'算','完':'完',
    '納':'纳','破':'破','產':'产','返':'返','回':'回','工':'工','坊':'坊','無':'无','盡':'尽','挑':'挑',
    '戰':'战','每':'每','日':'日','實':'实','績':'绩','圖':'图','鑑':'鉴','緣':'缘','起':'起','物':'物',
    '聲':'声','量':'量','畫':'画','面':'面','震':'震','動':'动','特':'特','效':'效','顯':'显','示':'示',
    '語':'语','言':'言','置':'置','存':'存','檔':'档','別':'别','錯':'错','誤':'误','請':'请','輸':'输',
    '入':'入','玩':'玩','家':'家','稱':'称','號':'号','隨':'随','蓋':'盖','帳':'帐','閉':'闭','略':'略',
    '過':'过','下':'下','一':'一','步':'步','成':'成','匯':'汇','複':'复','製':'制','提':'提','詞':'词',
    '這':'这','個':'个','為':'为','與':'与','或':'或','來':'来','說':'说','明':'明','網':'网','頁':'页',
    '體':'体','系':'系','統':'统','條':'条','件':'件','獎':'奖','勵':'励','錄':'录','歷':'历','史':'史',
    '最':'最','高':'高','營':'营','波':'波','次':'次','首':'首','領':'领','詞':'词','綴':'缀','黑':'黑',
    '膠':'胶','爵':'爵','士':'士','放':'放','克':'克','搖':'摇','擺':'摆','銀':'银','座':'座','淺':'浅',
    '草':'草','京':'京','都':'都','帝':'帝','町':'町','湯':'汤','溫':'温','泉':'泉','雙':'双','風':'风',
    '車':'车','鑽':'钻','石':'石','門':'門'.replace('門','门'),'門':'门','塔':'塔','龍':'龙','黃':'黄',
    '蜂':'蜂','巢':'巢','鐵':'铁','庫':'库','迴':'回','廊':'廊','鳥':'鸟','居':'居','壇':'坛','旋':'旋',
    '迷':'迷','宮':'宫','橋':'桥','萬':'万','兩':'两','總':'总','裁':'裁','稅':'税','吏':'吏','封':'封',
    '鎖':'锁','邊':'边','袋':'袋','銅':'铜','小':'小','判':'判','砧':'砧','太':'太','鼓':'鼓','彈':'弹',
    '達':'达','摩':'摩','甕':'瓮','吸':'吸','磁':'磁','魂':'魂','簧':'簧','鑼':'锣','算':'算','夾':'夹',
    '團':'团','扇':'扇','赤':'赤','燈':'灯','貓':'猫','鈴':'铃','槌':'槌','眼':'眼','千':'千','江':'江',
    '戶':'户','軸':'轴','稻':'稻','荷':'荷','狐':'狐','研':'研','磨':'磨','膏':'膏','鬱':'郁','鍛':'锻',
    '冶':'冶','紅':'红','線':'线','丁':'丁','半':'半','壺':'壶','骰':'骰','福':'福','引':'引','券':'券',
    '琥':'琥','珀':'珀','松':'松','脂':'脂','夜':'夜','櫻':'樱','硝':'硝','七':'七','布':'布','武':'武',
    '翠':'翠','玉':'玉','陰':'阴','陽':'阳','核':'核','慶':'庆','長':'长','元':'元','方':'方','錢':'钱',
    '祇':'祇','園':'园','鴨':'鸭','納':'纳','涼':'凉','伏':'伏','見':'见','清':'清','舞':'舞','音':'音',
    '羽':'羽','懸':'悬','歌':'歌','練':'练','簾':'帘','遮':'遮','蔽':'蔽','箱':'箱','根':'根','登':'登',
    '早':'早','溪':'溪','谷':'谷','蘆':'芦','湖':'湖','賊':'贼','船':'船','涌':'涌','硫':'硫','磺':'磺',
    '關':'关','盤':'盘','查':'查','貳':'贰','參':'参','肆':'肆','伍':'伍','陸':'陆','柒':'柒','捌':'捌',
    '玖':'玖','拾':'拾','壹':'壹','廿':'廿','橋':'桥','鐵':'铁','道':'道','海':'海','黑':'黑','番':'番',
    '試':'试','聽':'听','停':'停','止':'止','浪':'浪','速':'速','戎':'戎','堀':'堀','閣':'阁','垣':'垣',
    '瀨':'濑','藝':'艺','嚴':'严','潮':'潮','尾':'尾','阪':'阪','砦':'砦','薩':'萨','博':'博','洲':'洲',
    '崎':'崎','荷':'荷','蘭':'兰','櫻':'樱','錦':'锦','砲':'炮','蝦':'虾','夷':'夷','樽':'樽','幌':'幌',
    '稜':'棱','郭':'郭','吹':'吹','雪':'雪','層':'层','峽':'峡','圖':'图','板':'板','塊':'块','巡':'巡',
    '四':'四','國':'国','讚':'赞','岐':'岐','刀':'刀','比':'比','羅':'罗','祖':'祖','藤':'藤','蔓':'蔓',
    '鳴':'鸣','渦':'涡','屋':'屋','後':'后','湯':'汤','京':'京','鎖':'锁','開':'开','拓':'拓','制':'制',
    '嚴':'严','鳥':'鸟','賞':'赏','煙':'烟','冰':'冰','稜':'棱','鏡':'镜','祭':'祭','雷':'雷','霓':'霓',
    '虹':'虹','造':'造','幣':'币','齒':'齿','輪':'轮','噴':'喷','氣':'气','流':'流','浮':'浮','複':'复',
    '折':'折','射':'射','價':'价','值':'值','震':'震','周':'周','圍':'围','蓄':'蓄','滿':'满','擊':'击',
    '爆':'爆','隅':'隅','聚':'聚','光':'光','加':'加','碼':'码','捲':'卷','強':'强','化':'化','巡':'巡',
    '知':'知','悉':'悉','機':'机','詳':'详','觸':'触','處':'处','點':'点','擊':'击','隨':'随','時':'时',
    '查':'查','看':'看','墜':'坠','落':'落','猛':'猛','烈':'烈','央':'央','張':'张','兩':'两','側':'侧',
    '湧':'涌','起':'起','緩':'缓','升':'升','每':'每','最':'最','多':'多','分':'分','身':'身','子':'子',
    '引':'引','底':'底','袋':'袋','掃':'扫','描':'描','入':'入','額':'额','外':'外','倍':'倍','綴':'缀',
    '詞':'词','盤':'盘','中':'中','右':'右','左':'左','下':'下','方':'方','頂':'顶','部':'部',
    '拍':'拍','晃':'晃','護':'护','簧':'簧','配':'配','對':'对','擴':'扩','編':'编','唱':'唱','切':'切',
    '換':'换','救':'救','溝':'沟','重':'重','微':'微','調':'调','搖':'摇','帶':'带','築':'筑','地':'地'
  };
  // 上表沒列到的字（'繁簡繁簡…' 成對排列）；缺字會讓簡中畫面繁簡混雜
  '丟丢並并亂乱佇伫佈布佔占併并係系倉仓們们偵侦傑杰傘伞備备傳传僅仅償偿優优儲储兌兑兒儿內内冊册凍冻刪删則则剋克剛刚劃划劇剧務务勝胜勢势區区協协卻却員员問问啟启喚唤喫吃單单嗎吗圓圆執执堅坚報报墊垫壓压壞坏壽寿夠够奧奥奪夺媽妈孫孙學学寫写寬宽寶宝將将專专尋寻導导屜屉屬属島岛師师幀帧幟帜幫帮幾几廠厂廢废廣广廳厅彌弥徑径從从復复徵征悶闷愛爱態态憶忆應应懷怀戲戏掛挂損损搶抢摺折撐撑撥拨擁拥擇择擋挡據据擠挤擬拟擾扰攏拢攔拦攜携攤摊敗败敵敌數数斂敛斷断於于昇升暢畅暫暂曉晓書书會会東东柵栅棄弃棟栋楓枫業业極极構构樓楼標标樣样樹树橢椭橫横檜桧檢检檻槛櫃柜櫓橹欄栏權权歡欢歲岁歸归殘残殼壳毀毁決决沒没況况淨净減减測测準准滾滚漲涨漸渐澀涩濟济濱滨瀏浏灣湾煉炼熱热燙烫爺爷爾尔牆墙牽牵狀状獨独獲获現现環环産产異异疊叠盜盗盞盏確确磚砖礎础祕秘禮礼種种積积穩稳竄窜競竞筆笔箇个箏筝節节範范篠筿簡简簽签籠笼籤签紀纪約约紋纹紐纽純纯紙纸級级細细終终組组給给絨绒絶绝綁绑經经綠绿維维緊紧緑绿緞缎締缔縮缩縱纵織织繞绕繩绳繪绘繳缴繼继續续纏缠翹翘聞闻職职脈脉腳脚臉脸興兴舊旧莊庄華华葉叶蔭荫薦荐藍蓝虛虚虧亏螢萤衝冲裏里補补裡里規规視视親亲覽览觀观訂订計计訊讯訖讫託托記记訣诀訪访許许訴诉註注証证評评詢询詰诘話话該该認认説说誰谁課课論论謎谜講讲證证識识議议讀读變变讓让貝贝負负財财貨货販贩貫贯責责貯贮貴贵貸贷費费貼贴資资賣卖賦赋質质賭赌賴赖賺赚賽赛贈赠贏赢贖赎跡迹躍跃軌轨軍军軒轩較较載载輔辅輕轻輯辑轉转辦办農农連连週周運运違违遠远適适遲迟遷迁選选遺遗還还邏逻鄰邻釋释針针釣钓鈕钮鉗钳鉚铆鉤钩銜衔銷销鋒锋鋪铺鋼钢錆锖錘锤録录錶表鍊炼鍍镀鍵键鎚锤鏽锈鐘钟鑄铸鑰钥閃闪間间闆板闇暗闖闯陣阵陳陈隊队階阶際际險险隱隐隻只雜杂離离難难雲云電电靈灵靜静響响頃顷項项順顺頌颂預预頓顿頭头頻频顆颗題题顏颜類类顧顾飄飘飆飙飛飞飾饰養养餘余館馆饋馈馬马馳驰駐驻驗验驟骤鬆松鯉鲤鯛鲷麗丽麵面麼么齊齐厲厉驚惊牠它著着'.replace(/(.)(.)/g, (_, t, h) => { HANS_MAP[t] = h; return ''; });
  function toHans(str) {
    return String(str).replace(/./g, ch => HANS_MAP[ch] || ch);
  }
  function canvasFont(weight, px) {
    const lang = (save && save.settings && save.settings.lang) || 'zh-Hant';
    if (lang === 'en') return `${weight} ${px}px "Shippori Mincho B1", Georgia, serif`;
    if (lang === 'ja') return `${weight} ${px}px "Shippori Mincho B1", serif`;
    if (lang === 'zh-Hans') return `${weight} ${px}px "Noto Serif SC", serif`;
    return `${weight} ${px}px "Shippori Mincho B1", "Noto Serif TC", serif`;
  }

  const CAMPAIGN_CHAPTERS = 10;
  const CHAPTER_I18N = [
    { zh: '壹·九州', ja: '一·九州', en: '1.Kyushu' },
    { zh: '貳·四國', ja: '二·四国', en: '2.Shikoku' },
    { zh: '參·瀨戶', ja: '三·瀬戸', en: '3.Seto' },
    { zh: '肆·京阪', ja: '四·京阪', en: '4.Kansai' },
    { zh: '伍·箱根', ja: '五·箱根', en: '5.Hakone' },
    { zh: '陸·蝦夷', ja: '六·蝦夷', en: '6.Ezo' },
    { zh: '柒·下町', ja: '七·下町', en: '7.Alley' },
    { zh: '捌·淺草', ja: '八·浅草', en: '8.Asakusa' },
    { zh: '玖·銀座', ja: '九·銀座', en: '9.Ginza' },
    { zh: '拾·帝都', ja: '十·帝都', en: '10.Teito' },
    { zh: '挑戰',   ja: '挑戦',   en: 'Trial' }
  ];

  const REGION_GIMMICKS = [
    { ch: 0, zh: '櫻島火口泉', ja: '桜島噴泉', en: 'Sakura Vent',    shortZh: '火山噴泉', shortJa: '噴泉', shortEn: 'Vents',  col: '#d95b2b', descZh: '碰到下方火山口：往上噴、+$18', descJa: '盤面下部の双火口噴泉：触れると上へ跳ね上げ +$18', descEn: 'Lower dual vents launch falling balls upward +$18' },
    { ch: 1, zh: '鳴門大渦潮', ja: '鳴門大渦', en: 'Naruto Vortex',  shortZh: '鳴門渦潮', shortJa: '渦潮', shortEn: 'Vortex', col: '#1f6f8b', descZh: '捲進中央漩渦：+2 連擊、+$24', descJa: '盤面中央の青い渦潮：玉を吸い込み +2連鎖 & +$24', descEn: 'Center blue vortex pulls balls in for +2 combo & +$24' },
    { ch: 2, zh: '嚴島潮汐門', ja: '厳島鳥居', en: 'Sea Torii',      shortZh: '潮汐鳥居', shortJa: '鳥居', shortEn: 'Torii',  col: '#c8342b', descZh: '穿過移動鳥居：幣值 x1.35', descJa: '中上段を巡航する朱の大鳥居：通過で珠値 ×1.35', descEn: 'Moving upper Torii gate: passing through boosts ball value x1.35' },
    { ch: 3, zh: '花街舞扇賞', ja: '花街舞扇', en: 'Gion Fans',      shortZh: '花街舞扇', shortJa: '舞扇', shortEn: 'Fans',   col: '#c94c6b', descZh: '碰到兩側舞扇：+$35、張開中央花瓣', descJa: '左右の舞扇：玉を弾き返して +$35・大当り花弁を開放', descEn: 'Side fans bounce balls +$35 and open the center jackpot tulip' },
    { ch: 4, zh: '湯本溫泉煙', ja: '湯本湯煙', en: 'Onsen Steam',    shortZh: '溫泉湯煙', shortJa: '湯煙', shortEn: 'Steam',  col: '#3f8a78', descZh: '經過兩側蒸氣：往上托、每次 +$10（每珠最多 4 次）', descJa: '左右の湯煙上昇気流：玉を浮かせて +$10（1玉最大4回）', descEn: 'Side steam zones gently lift balls +$10 (max 4 ticks/ball)' },
    { ch: 5, zh: '北國冰稜鏡', ja: '北国氷鏡', en: 'Ice Prism',      shortZh: '冰晶分珠', shortJa: '氷鏡', shortEn: 'Prism',  col: '#2d7fa3', descZh: '碰到冰稜鏡：多分出 1 顆（65% 幣值）', descJa: '中段の双氷稜鏡：接触で 65% 価値の分身玉を複製', descEn: 'Mid-board ice prisms clone a 65% value ball on contact' },
    { ch: 6, zh: '江戶祭太鼓', ja: '江戸太鼓', en: 'Taiko Drum',     shortZh: '祭典太鼓', shortJa: '太鼓', shortEn: 'Taiko',  col: '#b83227', descZh: '撞中央太鼓：震響周圍銅釘，最高 +$40', descJa: '中央の祭太鼓：衝撃波で周囲の釘を鳴らし最大 +$40', descEn: 'Center drum emits shockwaves across nearby pegs up to +$40' },
    { ch: 7, zh: '雷門大提燈', ja: '雷門提灯', en: 'Kaminari Gate',  shortZh: '雷門提燈', shortJa: '提灯', shortEn: 'Lantern',col: '#d13429', descZh: '撞大釘累計 6 次：放煙火、給賞金', descJa: '頂上の雷門提灯：6打毎に隅田川花火ボーナス発動', descEn: 'Top lantern charges on 6 peg hits to trigger Sumida fireworks' },
    { ch: 8, zh: '銀座霓虹燈', ja: '銀座霓虹', en: 'Ginza Neon',     shortZh: '霓虹聚光', shortJa: '霓虹', shortEn: 'Neon',   col: '#b02d6e', descZh: '落入發光的袋口：倍率 +3', descJa: '底ポケットを巡る霓虹スポット：入賞で追加 +3倍', descEn: 'Moving spotlight on bottom pockets grants +x3 bonus multiplier' },
    { ch: 9, zh: '造幣金齒輪', ja: '造幣歯車', en: 'Mint Gears',     shortZh: '造幣齒輪', shortJa: '歯車', shortEn: 'Gears',  col: '#b8861e', descZh: '碰到金齒輪：+$45、幣值 x1.25', descJa: '中段の双金歯車：接触で +$45＆珠値 ×1.25 強化', descEn: 'Twin spinning gold gears award +$45 & x1.25 ball value' }
  ];

  // 劇情《老店復興》：每區一段旅途說明（新區解鎖彈窗）＋首領開場一句（boss = 說話者）
  const CHAPTER_STORY = [
    {
      speaker: '博多屋台老闆', speakerJa: '博多屋台の親方', speakerEn: 'Hakata Stall Owner',
      note: '第一家，博多的屋台。', noteJa: '一軒目、博多の屋台。', noteEn: 'Shop one: a food stall in Hakata.',
      boss: '薩摩港稅吏', bossJa: '薩摩の港役人', bossEn: 'Satsuma Port Collector',
      bossQuote: '「進港要繳稅，打珠也一樣。」', bossQuoteJa: '「港に入れば税がかかる。玉も同じだ。」', bossQuoteEn: '"Enter the port, pay the tax. Same goes for marbles."',
      bossDefeat: '「好吧，博多的錢算你還清了。」', bossDefeatJa: '「博多の借金は、これで帳消しだ。行け。」', bossDefeatEn: '"Hakata\'s debt is cleared. Go on."',
    },
    {
      speaker: '道後湯屋女將', speakerJa: '道後湯屋の女将', speakerEn: 'Dogo Onsen Okami',
      note: '第二家，四國道後的湯屋。', noteJa: '二軒目、四国・道後の湯屋。', noteEn: 'Shop two: a bathhouse in Dogo, Shikoku.',
      boss: '鳴門渦潮船頭', bossJa: '鳴門の船頭', bossEn: 'Naruto Boatman',
      bossQuote: '「海上的風，不會等你瞄準。」', bossQuoteJa: '「海の風は、狙いを待っちゃくれないよ。」', bossQuoteEn: '"The sea wind won\'t wait for your aim."',
      bossDefeat: '「連風都擋不住你。道後的錢，還清了。」', bossDefeatJa: '「風でも止められないか。道後の借金は帳消しだ。」', bossDefeatEn: '"Even the wind can\'t stop you. Dogo\'s debt is cleared."',
    },
    {
      speaker: '瀨戶造船老釘師', speakerJa: '瀬戸の船大工', speakerEn: 'Seto Boatwright',
      note: '第三家，瀨戶海邊的船塢。', noteJa: '三軒目、瀬戸内の造船所。', noteEn: 'Shop three: a boatyard on the Seto coast.',
      boss: '水軍頭目', bossJa: '水軍の頭領', bossEn: 'Pirate Captain',
      bossQuote: '「邊路我封了，看你走哪。」', bossQuoteJa: '「端の道はふさいだ。さあ、どこを通る。」', bossQuoteEn: '"I\'ve sealed the edges. Now where will you go?"',
      bossDefeat: '「原來還能走中間……瀨戶的錢，還清了。」', bossDefeatJa: '「真ん中か……瀬戸の借金は帳消しだ。」', bossDefeatEn: '"Straight down the middle... Seto\'s debt is cleared."',
    },
    {
      speaker: '祇園茶屋老闆娘', speakerJa: '祇園茶屋の女将', speakerEn: 'Gion Teahouse Mistress',
      note: '第四家，京都祇園的茶屋。', noteJa: '四軒目、京都・祇園の茶屋。', noteEn: 'Shop four: a teahouse in Gion, Kyoto.',
      boss: '花街大老闆', bossJa: '花街の大旦那', bossEn: 'Gion Patron',
      bossQuote: '「大當在簾子後面，你看不見。」', bossQuoteJa: '「大当りは簾の奥だ。お前には見えん。」', bossQuoteEn: '"The jackpot is behind the curtain. You can\'t see it."',
      bossDefeat: '「看不見你也打得中？祇園的錢，還清了。」', bossDefeatJa: '「見えずとも当てるか。祇園の借金は帳消しだ。」', bossDefeatEn: '"You hit it blind. Gion\'s debt is cleared."',
    },
    {
      speaker: '箱根湯本老掌櫃', speakerJa: '箱根湯本の番頭', speakerEn: 'Hakone Innkeeper',
      note: '第五家，箱根湯本的旅館。', noteJa: '五軒目、箱根湯本の旅館。', noteEn: 'Shop five: an inn in Hakone.',
      boss: '關所番頭', bossJa: '関所の番頭', bossEn: 'Checkpoint Warden',
      bossQuote: '「撞得不夠多，就留下一成過路費。」', bossQuoteJa: '「連鎖が足りなければ、通行料に一割もらう。」', bossQuoteEn: '"Combo too short? I take ten percent."',
      bossDefeat: '「數字沒錯。箱根的錢，還清了。」', bossDefeatJa: '「帳尻は合っている。箱根の借金は帳消しだ。」', bossDefeatEn: '"The books balance. Hakone\'s debt is cleared."',
    },
    {
      speaker: '小樽木匠頭領', speakerJa: '小樽の木工棟梁', speakerEn: 'Otaru Master Carpenter',
      note: '第六家，北海道小樽的木工坊。', noteJa: '六軒目、北海道・小樽の木工所。', noteEn: 'Shop six: a workshop in Otaru, Hokkaido.',
      boss: '大雪山山守', bossJa: '大雪山の山守', bossEn: 'Daisetsu Ranger',
      bossQuote: '「雪一大，珠子也會迷路。」', bossQuoteJa: '「雪が深けりゃ、玉も道に迷う。」', bossQuoteEn: '"In heavy snow, even marbles lose their way."',
      bossDefeat: '「你倒是沒迷路。小樽的錢，還清了。」', bossDefeatJa: '「お前は迷わなかったな。小樽の借金は帳消しだ。」', bossDefeatEn: '"You didn\'t lose yours. Otaru\'s debt is cleared."',
    },
    {
      speaker: '下町修錶匠', speakerJa: '下町の時計師', speakerEn: 'Shitamachi Watchmaker',
      note: '第七家，東京下町的鐘錶行。', noteJa: '七軒目、東京・下町の時計店。', noteEn: 'Shop seven: a clock shop in old Tokyo.',
      boss: '帝都沙漏吏', bossJa: '帝都の砂時計役人', bossEn: 'Hourglass Auditor',
      bossQuote: '「沙漏翻過來，就開始算利息了。」', bossQuoteJa: '「砂時計を返せば、利息が始まる。」', bossQuoteEn: '"I turn the hourglass, and interest begins."',
      bossDefeat: '「沙子都還沒漏完……下町的錢，還清了。」', bossDefeatJa: '「砂が落ちきる前に……下町の借金は帳消しだ。」', bossDefeatEn: '"Sand still falling... Shitamachi\'s debt is cleared."',
    },
    {
      speaker: '淺草町內會長', speakerJa: '浅草の町会長', speakerEn: 'Asakusa Elder',
      note: '第八家，淺草。爺爺的店。', noteJa: '八軒目、浅草。祖父の店。', noteEn: 'Shop eight: Asakusa. Grandpa\'s own parlor.',
      boss: '土藏番', bossJa: '土蔵番', bossEn: 'Storehouse Keeper',
      bossQuote: '「地契在裡面。先開得了門再說。」', bossQuoteJa: '「権利書は中だ。まず扉を開けてみろ。」', bossQuoteEn: '"The deed is inside. Open the door first."',
      bossDefeat: '「門開了。地契拿去，店是你的。」', bossDefeatJa: '「扉は開いた。権利書を持っていけ。店はお前のものだ。」', bossDefeatEn: '"The door is open. Take the deed. The parlor is yours."',
    },
    {
      speaker: '銀座俱樂部媽媽桑', speakerJa: '銀座クラブのママ', speakerEn: 'Ginza Club Mama',
      note: '第九家，銀座的俱樂部。', noteJa: '九軒目、銀座のクラブ。', noteEn: 'Shop nine: a club in Ginza.',
      boss: '黑市掮客', bossJa: '闇市の仲買人', bossEn: 'Black-Market Broker',
      bossQuote: '「銀座吹什麼風，我說了算。」', bossQuoteJa: '「銀座の風向きは、俺が決める。」', bossQuoteEn: '"I decide which way the wind blows in Ginza."',
      bossDefeat: '「算你厲害。銀座的錢，還清了。」', bossDefeatJa: '「風向きが変わった。銀座の借金は帳消しだ。」', bossDefeatEn: '"The wind has turned. Ginza\'s debt is cleared."',
    },
    {
      speaker: '帝都造幣總裁', speakerJa: '帝都造幣総裁', speakerEn: 'Mint President',
      note: '最後一站，帝都。總裁在等你。', noteJa: '最後は帝都。総裁が待っている。', noteEn: 'Last stop: the capital. The President is waiting.',
      boss: '帝都造幣總裁', bossJa: '帝都造幣総裁', bossEn: 'Mint President',
      bossQuote: '「這種老機台，早該送進博物館了。」', bossQuoteJa: '「手打ちの台など、とうに博物館行きだ。」', bossQuoteEn: '"Hand-set boards belong in a museum."',
      bossDefeat: '「……你跟你爺爺，打法一模一樣。」', bossDefeatJa: '「……打ち方が、祖父さんにそっくりだ。」', bossDefeatEn: '"...You play just like your grandfather."',
    }
  ];

  // 引路人的台詞：每區兩句，一句講人、一句講這台怎麼打
  const CHAPTER_TALK = [
    [
      { zh: '「你爺爺每年都來幫我修這台，修完就吃碗麵。」', ja: '「爺さんは毎年この台を直しに来て、麺を一杯食って帰った。」', en: '"Your grandpa came every year to fix this board. Then he\'d have a bowl of noodles."' },
      { zh: '「錢賺夠了，我這個攤子就不用收了。」', ja: '「台で請求分を稼げば、うちの屋台は助かる。」', en: '"Earn the bill on this board and my stall is safe."' }
    ],
    [
      { zh: '「博多的老闆打電話來，說你幫他把錢還清了。」', ja: '「博多から電話があったよ。借金を返してくれたって。」', en: '"Hakata called. They said you cleared their debt."' },
      { zh: '「這台風大，珠子會偏。慢慢打。」', ja: '「この台は風が強くて玉が流れる。ゆっくりおやり。」', en: '"It\'s windy here and the ball drifts. Take your time."' }
    ],
    [
      { zh: '「我會做彈珠台，是你爺爺教的。」', ja: '「釘の打ち方は、お前の爺さんに教わった。」', en: '"Your grandpa taught me to set pins."' },
      { zh: '「收錢的人會把兩邊堵住，你往中間打。」', ja: '「取り立て屋は両端をふさぐ。真ん中を狙え。」', en: '"The collector blocks both edges. Aim for the middle."' }
    ],
    [
      { zh: '「帝都的人來問過三次要不要賣，我都說不要。」', ja: '「帝都が三度も値をつけに来ましたが、売りませんでした。」', en: '"The Mint made three offers. I refused them all."' },
      { zh: '「這台只有你爺爺會修。現在換你了。」', ja: '「この台を直せたのはお爺様だけ。今度はあなたの番です。」', en: '"Only your grandpa could mend this board. Now it\'s your turn."' }
    ],
    [
      { zh: '「帝都派了人守在關口，要過去得先過他那關。」', ja: '「帝都が関所に人を置いて、通る者の帳面を調べている。」', en: '"The Mint posted a man at the gate to check every ledger."' },
      { zh: '「珠子連續撞得夠多，他就會放你走。」', ja: '「見るのは連鎖だ。続けて当てれば文句は言えん。」', en: '"He watches your combo. Keep hitting and he can\'t complain."' }
    ],
    [
      { zh: '「這張設計圖，是你爺爺年輕時畫的。」', ja: '「これは爺さんが若い頃に描いた釘の図面だ。」', en: '"Your grandpa drew this pin chart when he was young."' },
      { zh: '「你帶回東京吧，本來就是你們家的。」', ja: '「終わったら東京へ持って帰れ。お前のものだ。」', en: '"Take it back to Tokyo when you\'re done. It\'s yours."' }
    ],
    [
      { zh: '「前六家都打電話來，問你到了沒。」', ja: '「六軒みんなから電話があったよ。もう着いたかって。」', en: '"All six shops called, asking if you\'d arrived."' },
      { zh: '「過了這關，下一站就是你爺爺的店。」', ja: '「ここを抜ければ、次は爺さんの店だ。」', en: '"Get past this one, and next is your grandpa\'s parlor."' }
    ],
    [
      { zh: '「燈籠三個月沒亮了。今天我替你點上。」', ja: '「提灯は三か月消えたままだった。今日はわしが灯そう。」', en: '"The lantern\'s been dark three months. I lit it for you today."' },
      { zh: '「店的地契被帝都拿走了。打贏他，就能拿回來。」', ja: '「権利書は帝都の土蔵の中だ。勝てば取り戻せる。」', en: '"The deed is locked in the Mint\'s storehouse. Win and it\'s yours."' }
    ],
    [
      { zh: '「總裁每週四都來，玩到打烊才走。」', ja: '「総裁は毎週木曜に来て、閉店まで打っていくの。」', en: '"The President comes every Thursday and plays till closing."' },
      { zh: '「嘴上嫌彈珠台過時，自己倒是玩個不停。」', ja: '「手打ちの台は時代遅れだと言いながら、手は止めないのよ。」', en: '"He calls hand-set boards outdated, but he never stops playing."' }
    ],
    [
      { zh: '「九家都還清了？那就只剩你自己的了。」', ja: '「九軒とも返したか。なら、残るは君の店だけだ。」', en: '"Nine shops paid off? Then only yours is left."' },
      { zh: '「這台也是你爺爺做的。四十年來，只有他贏過我。」', ja: '「この台も君の祖父が打った。四十年、私に勝ったのは彼だけだ。」', en: '"Your grandfather set this board too. In forty years, only he has beaten me."' }
    ]
  ];
  // 首領說話時名字前面標出身分，第一次見面就知道他是哪一區的對手
  function bossWho(ch) {
    const ci = CHAPTER_I18N[ch] || CHAPTER_I18N[0], rg = x => String(x).split(/[·・.]/).pop().trim(), n = T(CHAPTER_STORY[ch], 'boss');
    if (ch === 9) return n;
    return L(`帝都收錢的人・${n}`, `帝都の取り立て人・${n}`, `Mint Collector: ${n}`);
  }
  // 旅途一幕的台詞：旁白一句，接著引路人開口
  function chapterJourneyLines(ch) {
    const st = CHAPTER_STORY[ch];
    const lines = [{ who: '', face: `sp${ch}`, text: T(st, 'note') }];
    (CHAPTER_TALK[ch] || []).forEach(t => lines.push({ who: T(st, 'speaker'), face: `sp${ch}`, text: L(t.zh, t.ja, t.en) }));
    return lines;
  }

  // 序章與結局（bg = 背景用哪一區的遠景；who 空白 = 旁白）
  // 劇情主線（2026-12-15 重寫，使用者：「劇情仍然相當奇怪」）。一條規則貫穿全部，改台詞前先對這三句：
  // 帝都是債主、十家店都欠錢；在那家的台上賺夠就還清；十台都是爺爺做的，首領都是帝都派來收錢的人。
  // 每句 25 字內，一句只講一件事，要像人會講的話（「帳單是一台一台打平的」這種句子被使用者退過）。
  const STORY_PROLOGUE = [
    { scene: 1, bg: 7, zh: '爺爺過世了，留給你一間彈珠店，還有一大筆債。', ja: '祖父が遺したのは、浅草の遊技場と、返しきれない請求書だった。', en: 'Grandpa left you his Asakusa parlor, and a bill you cannot pay.' },
    { scene: 2, bg: 7, zh: '錢是跟帝都造幣社借的。半年內還不出來，店就變成他們的。', ja: '貸し主は帝都造幣社。半年で返せなければ、店は彼らのものになる。', en: 'The lender is the Imperial Mint. Six months, or they take the shop.' },
    { scene: 6, bg: 7, zh: '其他老店也欠他們錢，一家一家關門，現在只剩十家。', ja: '同じ借金を抱え、まだ開いている老舗は全国で十軒だけ。', en: 'Across Japan, only ten old shops with the same debt are still open.' },
    { scene: 3, bg: 7, zh: '這十家的彈珠台，全都是爺爺做的。', ja: '十軒の台はどれも、祖父が自分の手で釘を打ったもの。', en: 'Grandpa set the pins on every one of their boards by hand.' },
    { scene: 7, bg: 7, zh: '用店裡的彈珠台把錢賺回來，就能幫那家店還清。', ja: 'その店の台で請求分を稼げば、その店の借金は消える。', en: 'Earn the bill on a shop\'s board, and that shop\'s debt is paid.' },
    { scene: 8, bg: 0, zh: '所以你決定，一家一家去幫忙。第一站是博多。', ja: '十軒を、一軒ずつ。最初は博多。', en: 'Ten shops, one at a time. First stop: Hakata.' },
    { scene: 8, bg: 0, face: 'sp0', whoZh: '博多屋台老闆', whoJa: '博多屋台の親方', whoEn: 'Hakata Stall Owner', zh: '「你就是他的孫子？來，先打一台給我看看。」', ja: '「あの人の孫か。よし、一台打ってみせな。」', en: '"You\'re his grandkid? Good. Show me a board."' }
  ];
  const STORY_EPILOGUE = [
    { bg: 9, zh: '十家店的錢，全部還清了。', ja: '十軒の借金は、すべて返し終えた。', en: 'All ten debts are paid.' },
    { bg: 9, face: 'bs9', whoZh: '帝都造幣總裁', whoJa: '帝都造幣総裁', whoEn: 'Mint President', zh: '「四十年前我輸給你爺爺，一直很不甘心。」', ja: '「四十年前、君の祖父に負けてね。ずっと悔しかった。」', en: '"I lost to your grandfather forty years ago. It always stung."' },
    { bg: 9, face: 'bs9', whoZh: '帝都造幣總裁', whoJa: '帝都造幣総裁', whoEn: 'Mint President', zh: '「店都還給你們。……以後我可以去你店裡玩嗎？」', ja: '「店は返そう。……今度、君の店に打ちに行ってもいいか。」', en: '"Keep your shops. ...May I come play at yours sometime?"' },
    { bg: 0, face: 'sp0', whoZh: '博多屋台老闆', whoJa: '博多屋台の親方', whoEn: 'Hakata Stall Owner', zh: '「麵幫你留著，回來的時候記得來吃。」', ja: '「麺は取っておく。帰りに寄っていけ。」', en: '"I\'m saving you a bowl. Stop by on your way home."' },
    { scene: 20, bg: 7, zh: '今天晚上，十家老店都開著燈。', ja: '十軒の老舗に、今夜も灯がともる。', en: 'Tonight, the lights are on in all ten shops.' },
    { scene: 20, bg: 7, face: 'sp7', whoZh: '淺草町內會長', whoJa: '浅草の町会長', whoEn: 'Asakusa Elder', zh: '「你爺爺的位子，現在是你的了。」', ja: '「爺さんの席は、もうお前のものだ。」', en: '"Your grandpa\'s seat is yours now."' },
    { scene: 20, bg: 7, zh: '爺爺的店，又開門了。', ja: '祖父の店が、また開いた。', en: 'Grandpa\'s parlor is open again.' }
  ];
  const storyLines = arr => arr.map(l => ({ scene: l.scene, bg: l.bg, face: l.face, who: l.whoZh ? L(l.whoZh, l.whoJa, l.whoEn) : '', text: L(l.zh, l.ja, l.en) }));

  const ARTIFACT_LORE = {
    art_sakurajima: { zh: '博多老闆用火山石刻的印章。', ja: '博多の親方が溶岩で彫った印。', en: 'A seal the Hakata owner carved from lava stone.' },
    art_itsukushima: { zh: '船塢老師傅用舊鳥居木頭刻的鈴。', ja: '船大工が古い鳥居の木で作った鈴。', en: 'A bell carved from an old torii beam.' },
    art_naruto: { zh: '道後女將收了一輩子的貝殼。', ja: '道後の女将が大切にしてきた貝殻。', en: 'A shell the Dogo okami kept all her life.' },
    art_gion: { zh: '祇園茶屋傳了三代的金扇。', ja: '祇園の茶屋に三代伝わる金の扇。', en: 'A gold fan passed down three generations in Gion.' },
    art_hakone: { zh: '箱根掌櫃拼的機關盒，開法只有他知道。', ja: '箱根の番頭が組んだからくり箱。開け方は彼だけが知る。', en: 'A puzzle box only the Hakone innkeeper can open.' },
    art_ezochi: { zh: '小樽木匠在雪夜裡磨出來的冰晶。', ja: '小樽の棟梁が雪の夜に磨いた氷晶。', en: 'An ice prism polished on a snowy Otaru night.' },
    art_shitamachi: { zh: '爺爺送去修的懷錶，修好時他已經不在了。', ja: '祖父が修理に出した懐中時計。直った時、彼はもういなかった。', en: 'Grandpa\'s watch. He was gone by the time it was fixed.' },
    art_asakusa: { zh: '掛在爺爺店門口三十年的小燈籠。', ja: '祖父の店先で三十年灯っていた小提灯。', en: 'The little lantern that hung at Grandpa\'s door for thirty years.' },
    art_ginza: { zh: '總裁輸給爺爺那次，留下的金幣。', ja: '総裁が初めて祖父に負けた時の賭け金。', en: 'What the President wagered the first time he lost to Grandpa.' }
  };

  const MODE_STORY = {
    challenge: {
      speaker: '千本鳥居守堂翁', speakerJa: '千本鳥居の堂守', speakerEn: 'Torii Hall Keeper',
      note: '「這裡不用還錢，比誰厲害就好。」', noteJa: '「請求書は忘れな。ここは腕比べだ。」', noteEn: '"Forget the bills. Here we test skill."',
      weekly: '每週一換一張台，大家打同一張。', weeklyJa: '毎週月曜に台が替わる。全員同じ台。', weeklyEn: 'A new board every Monday, the same for everyone.',
      daily: '每天一張新台，第一次打通送 140 金錠。', dailyJa: '毎日新しい台。初クリアで金塊 140。', dailyEn: 'A new board each day. First clear pays 140 ingots.',
      endless: '帳單沒有盡頭，看你撐到第幾波。', endlessJa: '請求に終わりはない。何波まで耐えられるか。', endlessEn: 'The bills never end. How many waves can you last?'
    },
    dojo: {
      title: '東北・天下一番道場', titleJa: '東北・天下一番道場', titleEn: 'Tohoku Versus Dojo',
      sub: '兩個人，搶一張台', subJa: '二人で一台を奪い合う', subEn: 'Two players, one board',
      speaker: '東北道場・奧州老館主', speakerJa: '東北道場・奥州の老館主', speakerEn: 'Tohoku Dojo Master',
      note: '「你爺爺年輕的時候，在這裡連打三個晚上。」', noteJa: '「お前の祖父は若い頃、ここで三晩打ち続けた。」', noteEn: '"Your grandpa once played here three nights straight."',
      bot: '四位師傅陪你練。', botJa: '四人の師匠が相手をする。', botEn: 'Four house masters to practice with.',
      local: '同一支手機，一人一邊。', localJa: '一台の端末で、左右に分かれて対戦。', localEn: 'One phone, one side each.',
      online: '把四位數房號傳給朋友。', onlineJa: '四桁の部屋番号を友達に送ろう。', onlineEn: 'Send a friend the 4-digit room code.',
      ladder: '跟真人打，贏了往上爬。', ladderJa: '実際の相手と戦い、勝って上へ。', ladderEn: 'Beat real players and climb.'
    }
  };

  const STAGE_EN = [
    'I. Hakata Yatai', 'II. Sakurajima', 'III. Satsuma Cannon',
    'IV. Dogo Onsen', 'V. Kotohira Shrine', 'VI. Naruto Whirlpool',
    'VII. Sea Torii', 'VIII. Onomichi Slope', 'IX. Pirate Fort',
    'X. Dotonbori Gate', 'XI. Kiyomizu Stage', 'XII. Gion Taiko',
    'XIII. Gorge Railway', 'XIV. Lake Ashi Ship', 'XV. Hakone Gate',
    'XVI. Otaru Canal', 'XVII. Goryokaku', 'XVIII. Daisetsuzan',
    'XIX. Pine Pyramid', 'XX. Twin Funnel', 'XXI. Tax Hourglass',
    'XXII. Pendulum Tower', 'XXIII. Twin Dragons', 'XXIV. Iron Vault',
    'XXV. Pinwheel Hall', 'XXVI. Triple Torii', 'XXVII. Black Market',
    'XXVIII. Gear Maze', 'XXIX. Twin Viaduct', 'XXX. Tycoon Vault'
  ];

  const CHAPTER_VISTA_INFO = [
    { zh: '九州博多・櫻島夕映海港', ja: '九州博多・桜島夕映海港', en: 'Kyushu Harbor & Sakurajima', subZh: '中洲屋台燈火與噴煙櫻島', subJa: '博多屋台の灯りと桜島の夕景', subEn: 'Harbor yatai stalls & smoking volcano' },
    { zh: '四國道後・鳴門渦潮夕照', ja: '四国道後・鳴門渦潮夕照', en: 'Shikoku Dogo & Naruto', subZh: '道後三層木造湯屋與鳴門大渦潮', subJa: '道後温泉本館と鳴門の渦潮', subEn: 'Dogo wooden bathhouse & Naruto strait' },
    { zh: '瀨戶安藝・嚴島海上大鳥居', ja: '瀬戸安芸・厳島海上大鳥居', en: 'Seto Miyajima Torii', subZh: '碧海朱鳥居與迴廊石燈籠', subJa: '瀬戸の海に浮かぶ朱の大鳥居', subEn: 'Floating vermilion Torii at sunset' },
    { zh: '京阪花街・鴨川與道頓堀', ja: '京阪花街・鴨川と道頓堀', en: 'Kyoto Gion & Osaka Canal', subZh: '鴨川夜櫻、八坂塔與浪速燈火', subJa: '鴨川夜桜・八坂の塔と道頓堀', subEn: 'Kamogawa sakura & Dotonbori lanterns' },
    { zh: '箱根湯本・紅葉登山鐵橋', ja: '箱根湯本・紅葉登山鉄橋', en: 'Hakone Autumn Gorge', subZh: '溫泉木造旅館、赤色鐵橋與楓紅富士', subJa: '湯本温泉宿と赤い鉄橋・紅葉富士', subEn: 'Hot-spring ryokan & red gorge bridge' },
    { zh: '蝦夷小樽・雪燈運河倉庫', ja: '蝦夷小樽・雪燈運河倉庫', en: 'Hokkaido Otaru Snow Canal', subZh: '冬夜赤煉瓦倉庫與煤氣燈雪景', subJa: '小樽運河の雪夜とガス灯', subEn: 'Snowy brick warehouses & gaslamps' },
    { zh: '東京下町・夕焼け横丁', ja: '東京下町・夕焼け横丁', en: 'Shitamachi Sunset Alley', subZh: '夕照富士山與木造駄菓子屋街', subJa: '夕暮れの富士と木造駄菓子屋通り', subEn: 'Mt. Fuji dusk & dagashiya roofs' },
    { zh: '淺草仲見世・雷門宵祭', ja: '浅草仲見世・雷門宵祭', en: 'Asakusa Lantern Festival', subZh: '五重塔夜色與隅田川煙火', subJa: '五重塔の夜と隅田川花火', subEn: 'Five-story pagoda & Sumida fireworks' },
    { zh: '銀座四丁目・昭和モダン夜曲', ja: '銀座四丁目・昭和モダン', en: 'Ginza Modern Nocturne', subZh: '和光時計台、都電與柳樹霓虹', subJa: '時計台・都電・柳並木のネオン', subEn: 'Clocktower, streetcar & willow neon' },
    { zh: '帝都中央・大造幣金庫', ja: '帝都中央・大造幣金庫', en: 'Teito Imperial Mint Vault', subZh: '最終決戰！紅磚圓頂金庫與齒輪鐵橋', subJa: '最終決戦！赤煉瓦大金庫と歯車鉄橋', subEn: 'Finale! Red-brick dome & viaducts' },
    { zh: '天下御免・千本鳥居試煉場', ja: '天下御免・千本鳥居試煉場', en: 'Thousand-Torii Trial Hall', subZh: '每日番付與無盡千本組修羅道', subJa: '日替わり番付と無尽千本組', subEn: 'Daily ranking & endless endurance hall' }
  ];

  const STAGE_LOCALE_I18N = [
    { zh: '中洲屋台通',   ja: '中洲屋台通',   en: 'Nakasu Yatai Quay' },
    { zh: '錦江灣火口原', ja: '錦江湾桜島',   en: 'Sakurajima Caldera' },
    { zh: '鹿兒島砲台跡', ja: '薩摩砲台跡',   en: 'Satsuma Sea Battery' },
    { zh: '道後溫泉本館', ja: '道後温泉本館', en: 'Dogo Main Bathhouse' },
    { zh: '金刀比羅石階', ja: '金刀比羅宮参道', en: 'Kotohira Stone Steps' },
    { zh: '鳴門海峽渦潮', ja: '鳴門海峡渦潮', en: 'Naruto Strait Vortex' },
    { zh: '嚴島朱紅迴廊', ja: '厳島朱紅回廊', en: 'Itsukushima Shrine' },
    { zh: '尾道千光寺坂', ja: '尾道千光寺坂', en: 'Onomichi Hillside' },
    { zh: '村上水軍本砦', ja: '村上水軍砦',   en: 'Seto Pirate Citadel' },
    { zh: '道頓堀戎橋',   ja: '道頓堀戎橋',   en: 'Dotonbori Ebisubashi' },
    { zh: '音羽山懸造',   ja: '音羽山懸造',   en: 'Kiyomizu Wooden Cliff' },
    { zh: '祇園歌舞練場', ja: '祇園歌舞練場', en: 'Gion Theater Pavilion' },
    { zh: '早川溪谷鐵橋', ja: '早川渓谷鉄橋', en: 'Hayakawa Gorge Bridge' },
    { zh: '元箱根水上鳥居', ja: '元箱根水上鳥居', en: 'Lake Ashi Torii' },
    { zh: '東海道大關所', ja: '東海道大関所', en: 'Tokaido Checkpoint' },
    { zh: '小樽赤煉瓦岸', ja: '小樽運河倉庫', en: 'Otaru Brick Canal' },
    { zh: '函館星形城砦', ja: '函館五稜郭',   en: 'Hakodate Star Fort' },
    { zh: '大雪山雪原',   ja: '大雪山吹雪原', en: 'Daisetsuzan Blizzard' },
    { zh: '夕日鳥居坂',   ja: '夕日鳥居坂',   en: 'Sunset Torii Slope' },
    { zh: '兩國雙橋畔',   ja: '両国二橋畔',   en: 'Ryogoku Twin Bridges' },
    { zh: '代官火見櫓',   ja: '代官火見櫓',   en: 'Tax Watchtower' },
    { zh: '五重塔參道',   ja: '五重塔参道',   en: 'Pagoda Approach' },
    { zh: '金龍山雲海',   ja: '金龍山雲海',   en: 'Kinryuzan Cloud Hall' },
    { zh: '黑漆喰大土藏', ja: '黒漆喰大土蔵', en: 'Iron Kura Storehouse' },
    { zh: '霓虹風車館',   ja: 'ネオン風車館', en: 'Neon Windmill Hall' },
    { zh: '三門瓦斯燈通', ja: '三門ガス灯通', en: 'Triple Gaslamp Row' },
    { zh: '柳蔭疾風巷',   ja: '柳陰疾風路',   en: 'Willow Gale Alley' },
    { zh: '中央大時計塔', ja: '中央大時計塔', en: 'Grand Clocktower' },
    { zh: '煉瓦高架橋下', ja: '煉瓦高架橋下', en: 'Brick Viaduct Arch' },
    { zh: '日本橋大金庫', ja: '日本橋大金庫', en: 'Nihonbashi Bank Vault' }
  ];

  const VISTA_IMAGES = Array.from({ length: CAMPAIGN_CHAPTERS }, (_, i) => {
    const img = new Image();
    img.src = `./vista_ch${i}.webp`;
    img.onload = () => {
      if (typeof boardCache !== 'undefined') boardCache.clear();
      if (typeof hubView !== 'undefined' && !hubView.classList.contains('hidden') && typeof activeTab !== 'undefined' && activeTab === 'stages') {
        renderHub();
      }
    };
    return img;
  });
  const VISTA_OSAKA_IMG = (() => {
    const img = new Image();
    img.src = './vista_osaka.webp';
    return img;
  })();
  const VISTA_CHALLENGE_IMG = (() => {
    const img = new Image();
    img.src = './vista_challenge.webp';
    return img;
  })();

  function stageLocale(id) {
    const loc = STAGE_LOCALE_I18N[id] || STAGE_LOCALE_I18N[0];
    return L(loc.zh, loc.ja, loc.en);
  }

  function stageTitle(st) {
    const lang = (save && save.settings && save.settings.lang) || 'zh-Hant';
    if (lang === 'en') return STAGE_EN[st.id] || st.name;
    if (lang === 'zh-Hans') return toHans(st.name);
    return st.name;
  }

  function L(zh, ja, en) {
    const lang = (save && save.settings && save.settings.lang) || 'zh-Hant';
    if (lang === 'ja') return ja !== undefined ? ja : zh;
    if (lang === 'en') return en !== undefined ? en : zh;
    if (lang === 'zh-Hans') return toHans(zh);
    return zh;
  }

  function T(obj, field = 'name') {
    if (!obj) return '';
    const lang = (save && save.settings && save.settings.lang) || 'zh-Hant';
    const cap = field[0].toUpperCase() + field.slice(1);
    if (lang === 'ja') return obj[field + 'Ja'] || obj.ja || obj[field] || '';
    if (lang === 'en') return obj[field + 'En'] || obj.en || obj[field] || '';
    if (lang === 'zh-Hans') return toHans(obj[field] || '');
    return obj[field] || '';
  }

  // ---------- 6 Purchasable Vinyl Records (Flow Music + Unique Built-in Grooves) ----------
  const RECORDS = [
    {
      id: 'parlour_funk', price: 0, bpm: 114, labelCol: '#a82b24', ringCol: '#f0d078',
      name: '銀座遊技場 · 黃金放克', ja: '銀座遊技場・黄金ファンク', en: 'Ginza Parlour Funk',
      riff: [[523.25,0,440,523.25,0,587.33,440,0],[392,440,0,349.23,0,329.63,349.23,0]],
      prompt: 'Joyful, charismatic 1970s Japanese Showa retro parlor and kayokyoku big-band jazz-funk instrumental at 114 BPM, pure studio ensemble instruments only. Opens with a snappy 2-bar vibraphone and upright bass pickup straight into an irresistibly catchy, nostalgic Japanese-inflected melody played by bright trumpet and sparkling vibraphone with playful shamisen accents, propelled by a bouncy funk bassline, crisp snare pocket, and warm vintage string swells. Middle bridge features a witty jazz piano and shamisen duet before a dazzling, triumphant full big-band finale. Pure studio jazz-funk recording, about 2 minutes 30 seconds.'
    },
    {
      id: 'asakusa_swing', price: 100, bpm: 118, labelCol: '#1c5e48', ringCol: '#f5dc8c',
      name: '淺草仲見世 · 搖擺大樂隊', ja: '浅草仲見世・スウィング楽団', en: 'Asakusa Big-Band Swing',
      riff: [[440,0,523.25,587.33,659.25,0,587.33,523.25],[440,392,349.23,0,392,440,0,0]],
      prompt: 'Upbeat 1960s Japanese Showa big-band swing casino instrumental, walking upright acoustic bass, crisp ride cymbal swing, warm vibraphone melody, punchy muted brass stabs, vintage Hammond organ comping, 118 BPM, joyful retro parlor energy yet smooth and warm, instrumental only, no vocals'
    },
    {
      id: 'neon_citypop', price: 130, bpm: 112, labelCol: '#1f5e63', ringCol: '#98d6be',
      name: '新宿霓虹 · 深夜都會藍調', ja: '新宿ネオン・ミッドナイト', en: 'Shinjuku Midnight Pop',
      riff: [[659.25,0,587.33,523.25,0,440,523.25,0],[587.33,523.25,0,440,392,0,440,0]],
      prompt: 'Soulful, nostalgic 1982 Tokyo Shinjuku midnight city-pop instrumental at 112 BPM in an intimate late-night analog studio recording. Opens quietly with warm, moody Fender Rhodes chords and a lone electric bassline evoking neon reflections on wet Tokyo streets. Builds into a relaxed, deeply groovy pocket with clean muted funk guitar, warm melodic bass, and a simple, bittersweet, unforgettable singing lead melody played by a warm analog synth and velvety muted trumpet with plenty of breathing room between phrases. In the middle bridge, the drums strip back to shimmering Rhodes and lush emotional strings, followed by a lyrical, unhurried electric guitar solo with warm chorus effect, before swelling into a heartfelt final chorus and a gentle Rhodes outro. Pure studio instrumentals only, warm vintage analog tape tone, about 2 minutes 30 seconds.'
    },
    {
      id: 'ginza_bossa', price: 140, bpm: 108, labelCol: '#8c621d', ringCol: '#fff0a3',
      name: '琥珀純喫茶 · 手風琴香頌', ja: '琥珀純喫茶・アコーディオン', en: 'Kissaten Accordion Chanson',
      riff: [[392,0,440,523.25,0,440,392,349.23],[329.63,0,349.23,392,0,349.23,0,0]],
      prompt: 'Charming, unforgettable 1960s Tokyo Showa kissaten cafe jazz-chanson instrumental at 108 BPM, pure acoustic ensemble instruments only. Opens with a crisp 2-bar acoustic guitar and upright bass pickup into a lively Parisian-meets-Showa musette accordion melody, shifting to a tender piano and muted trumpet bridge before a joyful vintage climax.'
    },
    {
      id: 'kyoto_matsuri', price: 160, bpm: 124, labelCol: '#b84b68', ringCol: '#ffe6ec',
      name: '祇園夜祭 · 和風律動', ja: '祇園夜祭・和風グルーヴ', en: 'Gion Matsuri Fusion',
      riff: [[587.33,523.25,0,440,349.23,0,440,523.25],[587.33,0,440,392,349.23,329.63,293.66,0]],
      prompt: 'Energetic Japanese Gion night festival fusion instrumental at 124 BPM. Aggressive Tsugaru shamisen and soaring shinobue bamboo flute driven by booming taiko drums and tight funk bass, featuring an atmospheric koto and solo shinobue bridge before an explosive taiko finale.'
    },
    {
      id: 'teito_boss', price: 200, bpm: 122, labelCol: '#3f444a', ringCol: '#f0d078',
      name: '帝都大金庫 · 怪盜爵士', ja: '帝都大金庫・怪盗ジャズ', en: 'Teito Heist Spy-Jazz',
      riff: [[440,523.25,587.33,0,659.25,587.33,523.25,440],[392,440,523.25,0,440,392,329.63,0]],
      prompt: 'Dramatic 1970s Japanese Lupin-III-style heist spy-jazz funk instrumental in D minor at 122 BPM. Tenor & baritone sax with punchy brass horn stabs, Clavinet, congas and bongos, dropping into a stealthy upright bass and Fender Rhodes breakdown before a dramatic strings and horn climax.'
    },
    {
      id: 'shonan_aor', price: 150, bpm: 114, labelCol: '#0e7490', ringCol: '#fde047',
      name: '湘南海岸 · 夕陽海岸 AOR', ja: '湘南海岸・夕陽AOR', en: 'Shonan Sunset AOR',
      riff: [[523.25,0,587.33,659.25,0,587.33,523.25,440],[392,440,523.25,0,440,392,0,0]],
      prompt: 'Breezy, iconic 1982 Japanese Shonan Pacific Coast highway sunset City-Pop AOR instrumental at 114 BPM, pure studio instruments only. Opens with a tight 2-bar rhythmic muted funk guitar and snare pickup straight into a smooth, driving seaside groove, with an unforgettable nostalgic melody carried by silky saxophone and warm analog polysynth over shimmering electric piano, punchy melodic bass, and crisp AOR drums.'
    },
    {
      id: 'kamogawa_rain', price: 170, bpm: 92, labelCol: '#115e59', ringCol: '#e6d3ae',
      name: '鴨川雨夜 · 京都華爾滋', ja: '鴨川雨夜・京都ワルツ', en: 'Kamogawa Rain Waltz',
      riff: [[392,0,440,523.25,0,440,392,349.23],[329.63,0,349.23,392,0,349.23,0,0]],
      prompt: 'Poetic late-night Kyoto rainy riverside jazz waltz in 3/4 time at 92 BPM in E minor. Opens with 2 bars of gentle grand piano and upright bass before settling into brushed snare waltz rhythm with alto flute, solo violin, lush strings, and delicate koto harmonics.'
    },
    {
      id: 'shibuya_soul', price: 185, bpm: 112, labelCol: '#7c2d12', ringCol: '#fde68a',
      name: '澀谷黃昏 · 都會靈魂', ja: '渋谷黄昏・アーバンソウル', en: 'Shibuya Dusk Soul',
      riff: [[440,0,523.25,587.33,0,523.25,440,392],[349.23,392,440,0,392,349.23,0,0]],
      prompt: 'Playful, ultra-catchy 1970s Japanese Showa retro jazz-funk instrumental at 112 BPM, pure studio acoustic and electric jazz instruments only. Sparkling acoustic jazz piano, bright vibraphone, and nimble flute over bouncy walking bass, light congas, and crisp pocket drums, with a warm Rhodes and mellow trumpet bridge.'
    },
    {
      id: 'hakone_lounge', price: 220, bpm: 104, labelCol: '#2c5347', ringCol: '#c4f1df',
      name: '箱根湯煙 · 秘湯爵士', ja: '箱根湯煙・秘湯ジャズ', en: 'Hakone Midnight Onsen',
      riff: [[440,0,493.88,587.33,0,523.25,440,392],[329.63,392,440,0,392,329.63,0,0]],
      prompt: 'Distinctive late-night Japanese hot-spring jazz-fusion instrumental, 104 BPM'
    }
  ];

  // ---------- Web Audio SFX & Google Flow Music (MP3 + Dynamic 6-Record Engine) ----------
  let audioCtx = null;
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmBus = null;
  let bgmNoiseBuf = null;
  let bgmNextTime = 0;
  let bgmMasterNode = null;

  // 曲目由 initBgmSource() 依唱片指定；先不給網址，免得預設曲剛開始下載就被換掉（Network 會出現 ERR_ABORTED）
  const bgmDecks = [new Audio(), new Audio()];
  bgmDecks.forEach(d => { d.preload = 'auto'; });
  let bgmActiveIdx = 0;
  let bgmCrossfading = false;
  let bgmFadeStart = 0;
  const BGM_XFADE_SEC = 4.2;
  const BGM_TRIM_START = 0.02;
  const BGM_TRIM_END = 5.0;
  bgmDecks.forEach(d => {
    d.preload = 'auto';
    d.loop = false;
    d.volume = ((save.settings.bgmVol ?? 80) / 100) * 0.48;
  });
  let bgmSourceMode = 'checking'; // 'custom' | 'file' | 'synth'
  let bgmCustomUrl = null;
  let bgmTriedShowaFallback = false;
  let previewRecordId = null;

  function activeBgmDeck() {
    return bgmDecks[bgmActiveIdx];
  }

  // ---- 與手機音樂並存（2026-12-13 使用者回報：玩的時候想繼續聽自己的音樂）----
  // Android WebView 只有 <audio>／<video> 這種媒體元素會去搶系統的音訊焦點，搶到手機原本放的音樂就被停掉；
  // Web Audio（本遊戲的音效與合成配樂）不會搶。所以「並存」模式的作法是：
  //   ① 瀏覽器有 Audio Session API 就設成 ambient，MP3 配樂可以直接跟別的聲音混在一起（最理想）；
  //   ② 沒有的話就不碰 MP3 唱片，改用 Web Audio 合成配樂，音效照常——手機的音樂完全不會被打斷。
  // 點唱機試聽是玩家自己按的，那一下仍然走 MP3。
  function audioSessionSupported() {
    try { return typeof navigator !== 'undefined' && !!navigator.audioSession; } catch (_) { return false; }
  }
  function applyAudioSession() {
    if (!audioSessionSupported()) return;
    try { navigator.audioSession.type = save.settings.mixAudio ? 'ambient' : 'playback'; } catch (_) {}
  }
  // true = 這一刻不可以用 MP3 唱片（會搶走手機音樂），改走合成配樂
  function bgmSynthOnly() {
    return !!save.settings.mixAudio && !audioSessionSupported() && !previewRecordId;
  }

  // ---------- CrazyGames SDK v3 & Native AdMob Integration ----------
  const isCapacitorNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const ADMOB_REWARDED_ID = 'ca-app-pub-2436862438288197/3772574999';
  const urlParams = new URLSearchParams(location.search);
  const isLocalDevHost = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname || '');
  let cgReady = false;
  let admobReady = false;
  let cgAdsAvailable = !isCapacitorNative && isLocalDevHost && urlParams.get('cgTest') === '1';
  let cgMuted = urlParams.get('muteAudio') === 'true';
  let cgAdActive = false;
  let cgPlaying = false;
  let cgRunsSinceMidgame = 0;

  if (isCapacitorNative) {
    const sb = document.querySelector('.strip-back');
    if (sb) { sb.style.display = 'none'; }
  }

  function setCgMuted(val) {
    cgMuted = !!val || urlParams.get('muteAudio') === 'true';
    applyBgmDeckVolumes();
    if (bgmMasterNode && audioCtx) {
      const target = (cgMuted || cgAdActive) ? 0 : ((save.settings.bgmVol ?? 80) / 100) * 0.9;
      bgmMasterNode.gain.setTargetAtTime(target, audioCtx.currentTime, 0.03);
    }
    syncBgmLoop();
  }

  async function cgInit() {
    if (isCapacitorNative) {
      const admob = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
      if (admob && typeof admob.initialize === 'function') {
        try {
          await admob.initialize({ initializeForTesting: false });
          admobReady = true;
          cgAdsAvailable = true;
        } catch (e) {
          console.warn('[AdMob Init]', e);
        }
      }
      return;
    }
    if (!window.CrazyGames || !window.CrazyGames.SDK) return;
    try {
      await window.CrazyGames.SDK.init();
      cgReady = true;
      const env = window.CrazyGames.SDK.environment;
      if (env && env !== 'disabled') {
        cgAdsAvailable = true;
        if (env !== 'local') {
          const sb = document.querySelector('.strip-back');
          if (sb) { sb.style.visibility = 'hidden'; sb.style.pointerEvents = 'none'; }
        }
      }
      const cgGame = window.CrazyGames.SDK.game;
      if (cgGame) {
        if (typeof cgGame.loadingStart === 'function') cgGame.loadingStart();
        if (typeof cgGame.loadingStop === 'function') cgGame.loadingStop();
        if (cgGame.settings && cgGame.settings.muteAudio) setCgMuted(true);
        if (typeof cgGame.addSettingsChangeListener === 'function') {
          cgGame.addSettingsChangeListener(s => {
            if (s && typeof s.muteAudio === 'boolean') setCgMuted(s.muteAudio);
          });
        }
      }
    } catch (_) {}
  }

  function cgGameplayStart() {
    if (cgPlaying) return;
    cgPlaying = true;
    try {
      if (cgReady && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
        window.CrazyGames.SDK.game.gameplayStart();
      }
    } catch (_) {}
  }

  function cgGameplayStop() {
    if (!cgPlaying) return;
    cgPlaying = false;
    try {
      if (cgReady && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
        window.CrazyGames.SDK.game.gameplayStop();
      }
    } catch (_) {}
  }

  function cgHappytime() {
    try {
      if (cgReady && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
        window.CrazyGames.SDK.game.happytime();
      }
    } catch (_) {}
  }

  async function cgRequestAd(adType, onFinished, onDoneOrErr) {
    if (isCapacitorNative) {
      const admob = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
      if (!admobReady || !admob || adType !== 'rewarded') {
        if (onDoneOrErr) onDoneOrErr();
        return;
      }
      cgAdActive = true;
      syncBgmLoop();
      let rewarded = false;
      try {
        await admob.prepareRewardVideoAd({ adId: ADMOB_REWARDED_ID, isTesting: false });
        const res = await admob.showRewardVideoAd();
        if (res && (res.amount > 0 || res.type)) rewarded = true;
      } catch (e) {
        console.warn('[AdMob Rewarded Error]', e);
      } finally {
        cgAdActive = false;
        syncBgmLoop();
      }
      if (rewarded && onFinished) onFinished();
      if (onDoneOrErr) onDoneOrErr(rewarded ? null : 'ad_not_completed');
      return;
    }

    if (!cgReady || !window.CrazyGames || !window.CrazyGames.SDK || !window.CrazyGames.SDK.ad) {
      if (isLocalDevHost && urlParams.get('cgTest') === '1') {
        if (onFinished) onFinished();
        if (onDoneOrErr) onDoneOrErr();
      } else if (onDoneOrErr) {
        onDoneOrErr();
      }
      return;
    }
    cgGameplayStop();
    cgAdActive = true;
    syncBgmLoop();
    try {
      window.CrazyGames.SDK.ad.requestAd(adType, {
        adStarted: () => {
          cgAdActive = true;
          syncBgmLoop();
        },
        adFinished: () => {
          cgAdActive = false;
          syncBgmLoop();
          if (onFinished) onFinished();
          if (onDoneOrErr) onDoneOrErr();
        },
        adError: (err, errData) => {
          console.warn('[CG Ad Error]', adType, err, errData);
          cgAdActive = false;
          syncBgmLoop();
          if (onDoneOrErr) onDoneOrErr(err, errData);
        }
      });
    } catch (e) {
      console.warn('[CG Ad Exception]', adType, e);
      cgAdActive = false;
      syncBgmLoop();
      if (onDoneOrErr) onDoneOrErr(e);
    }
  }

  // ---------- 看廣告拿金錠（街頭電視）：每天 3 次，三次合計約等於目前關卡一場的入場費 ----------
  const AD_TV = { perDay: 3, min: 30, max: 200 };
  // 作品集試玩站接不到廣告，按了直接給，方便試
  const adTrial = () => !cgAdsAvailable && !isCapacitorNative && /\.github\.io$/.test(location.hostname || '');
  let adTvBusy = false;
  function adTvReward() {
    return Math.max(AD_TV.min, Math.min(AD_TV.max, Math.round(newestStageFee() / AD_TV.perDay / 10) * 10));
  }
  function adTvLeft() {
    const today = getTodayKey();
    if (!save.adTv || save.adTv.d !== today) save.adTv = { d: today, n: 0 };
    return Math.max(0, AD_TV.perDay - (Number(save.adTv.n) || 0));
  }
  // 過了第一關、而且這個平台真的放得出廣告，才擺出來
  function adTvOn() { return (cgAdsAvailable || adTrial()) && save.clearedStages.length >= 1; }
  function adTvGrant() {
    if (adTvLeft() <= 0) return 0;
    const n = adTvReward();
    save.adTv.n += 1;
    save.gems += n;
    persist();
    return n;
  }
  function adTvWatch() {
    if (adTvBusy || adTvLeft() <= 0) return;
    adTvBusy = true;
    let got = 0;
    const done = () => {
      if (!adTvBusy) return;
      adTvBusy = false;
      if (!got) { walletToast(L('現在沒有廣告，等一下再試', '今は広告がありません', 'No ad right now. Try again later')); return; }
      if (hubView.classList.contains('hidden')) return;
      pendingIngotFly = { amount: got, x: window.innerWidth / 2, y: window.innerHeight / 2 };
      renderHub();
    };
    if (adTrial()) { got = adTvGrant(); walletToast(L('試玩版沒有廣告，直接給你', '試遊版は広告なしで受取', 'No ads in this test build. Enjoy!')); done(); return; }
    cgRequestAd('rewarded', () => { if (!got) got = adTvGrant(); }, done);
  }
  // 木殼電視：畫面裡一根金錠，下面三顆燈是今天剩下的次數。座標 120×96
  function drawAdTv(c, s, left) {
    c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(60, 20); c.lineTo(38, 3); c.moveTo(60, 20); c.lineTo(84, 1); c.stroke();
    [[26, 92], [94, 92]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, 80); c.lineTo(x + (x < 60 ? -4 : 4), y); c.stroke(); });
    c.fillStyle = '#8a4b24'; c.beginPath(); c.roundRect(8, 18, 104, 66, 8); c.fill(); c.stroke();
    c.fillStyle = '#b06a35'; c.beginPath(); c.roundRect(11, 21, 98, 5, 3); c.fill();
    c.fillStyle = left > 0 ? '#1f4752' : '#3a3530'; c.beginPath(); c.roundRect(16, 28, 66, 46, 11); c.fill();
    c.save(); c.clip();
    if (left > 0) {
      c.fillStyle = '#2f6874';
      for (let i = 0; i < 8; i++) { const a = s * 0.5 + i * Math.PI / 4; c.beginPath(); c.moveTo(49, 51); c.lineTo(49 + Math.cos(a) * 60, 51 + Math.sin(a) * 60); c.lineTo(49 + Math.cos(a + 0.4) * 60, 51 + Math.sin(a + 0.4) * 60); c.fill(); }
      c.lineWidth = 2; drawIngotBar(c, 49, 60 + Math.sin(s * 3) * 1.5, 40);
    }
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.moveTo(20, 28); c.lineTo(42, 28); c.lineTo(26, 74); c.lineTo(12, 74); c.fill();
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(16, 28, 66, 46, 11); c.stroke();
    c.lineWidth = 2;
    for (let i = 0; i < AD_TV.perDay; i++) { c.fillStyle = i < left ? '#ffd94a' : '#4a2c18'; c.beginPath(); c.arc(97, 36 + i * 15, 5, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.restore();
  }
  function openAdTv(need) {
    const left = adTvLeft(), n = adTvReward();
    openDemoPaper({
      title: L('看廣告拿金錠', '広告で金塊', 'Watch & Earn'), tag: `+${n}`,
      say: need ? L(`還差 ${need} 錠`, `あと ${need} 塊`, `${need} ingots short`) : L(`今天還有 ${left} 次`, `今日はあと ${left} 回`, `${left} left today`),
      demo: (c, s) => { c.fillStyle = '#f0dcb0'; c.fillRect(0, 0, 300, 170); c.translate(60, 13); c.scale(1.5, 1.5); drawAdTv(c, s, left); },
      buttons: (need ? [[L(`打第壹關 +${stage0FarmReward(true)}`, `第壱関 +${stage0FarmReward(true)}`, `Stage 1 +${stage0FarmReward(true)}`), 'ghost', () => startStage(0, 'campaign')]] : [[L('去商店', '商店へ', 'Shop'), 'ghost', () => goShop()]])
        .concat([[L('看廣告', '広告を見る', 'Watch'), '', adTvWatch]], need ? [[L('先不要', 'やめる', 'Not now'), 'ghost wide', () => {}]] : [])
    });
  }
  // 懸賞頁的電視：一條橫卡，看完就變暗
  function buildAdTvCard() {
    const left = adTvLeft();
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'tv-card full-span-card';
    el.disabled = left <= 0;
    el.innerHTML = `<canvas width="360" height="288"></canvas><strong>${left > 0 ? L('看廣告', '広告を見る', 'Watch an ad') : L('明天再來', 'また明日', 'Back tomorrow')}</strong>${left > 0 ? `<b>+${adTvReward()}</b>` : ''}`;
    const c = el.querySelector('canvas').getContext('2d'); c.scale(3, 3); drawAdTv(c, 0, left);
    el.addEventListener('click', () => { sfxWoodThud(); adTvWatch(); });
    return el;
  }

  function bgmTargetVol() {
    if (cgMuted || cgAdActive) return 0;
    return ((save.settings.bgmVol ?? 80) / 100) * 0.48;
  }

  function applyBgmDeckVolumes() {
    const tv = bgmTargetVol();
    if (!bgmCrossfading) {
      bgmDecks[bgmActiveIdx].volume = tv;
      bgmDecks[1 - bgmActiveIdx].volume = 0;
    }
  }

  function activeRecord() {
    return RECORDS.find(r => r.id === (previewRecordId || save.equippedRecord)) || RECORDS[0];
  }

  function stopRecordPreview(rerender = false) {
    if (!previewRecordId) return;
    previewRecordId = null;
    initBgmSource();
    if (rerender && !run) renderHub();
  }

  function toggleRecordPreview(recId) {
    if (previewRecordId === recId) {
      stopRecordPreview(true);
    } else {
      previewRecordId = recId;
      initBgmSource();
      if (!run) renderHub();
    }
  }

  function trackDbKey(recId) {
    return `bgm_${recId}`;
  }

  function openAudioDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('NO_IDB')); return; }
      const req = indexedDB.open('pinball_mint_audio_db', 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains('tracks')) req.result.createObjectStore('tracks');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadCustomBgmFromDb(recId = 'parlour_funk') {
    try {
      const db = await openAudioDb();
      return await new Promise(resolve => {
        const tx = db.transaction('tracks', 'readonly');
        const req = tx.objectStore('tracks').get(trackDbKey(recId));
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (_) { return null; }
  }

  async function saveCustomBgmToDb(blob, recId = 'parlour_funk') {
    try {
      const db = await openAudioDb();
      await new Promise(resolve => {
        const tx = db.transaction('tracks', 'readwrite');
        tx.objectStore('tracks').put(blob, trackDbKey(recId));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  async function clearCustomBgmInDb(recId = 'parlour_funk') {
    try {
      const db = await openAudioDb();
      await new Promise(resolve => {
        const tx = db.transaction('tracks', 'readwrite');
        tx.objectStore('tracks').delete(trackDbKey(recId));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  function onBgmFileReady() {
    if (bgmSourceMode === 'checking') {
      bgmSourceMode = 'file';
      if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
      updateMusicModalStatus();
      applyBgmDeckVolumes();
      if ((save.settings.bgm || previewRecordId) && !bgmSynthOnly()) activeBgmDeck().play().catch(() => {});
    }
  }
  bgmDecks.forEach((deck, idx) => {
    deck.addEventListener('loadeddata', () => { if (idx === bgmActiveIdx) onBgmFileReady(); });
    deck.addEventListener('canplay', () => { if (idx === bgmActiveIdx) onBgmFileReady(); });
    deck.addEventListener('canplaythrough', () => { if (idx === bgmActiveIdx) onBgmFileReady(); });
    deck.addEventListener('ended', () => {
      if (idx !== bgmActiveIdx) return;
      if ((save.settings.bgm || previewRecordId) && !bgmSynthOnly() && (bgmSourceMode === 'file' || bgmSourceMode === 'custom')) {
        if (bgmCrossfading) {
          const nxt = bgmDecks[1 - bgmActiveIdx];
          deck.pause();
          deck.currentTime = 0;
          deck.volume = 0;
          bgmActiveIdx = 1 - bgmActiveIdx;
          bgmCrossfading = false;
          nxt.volume = bgmTargetVol();
          if (nxt.paused) nxt.play().catch(() => {});
        } else {
          deck.currentTime = BGM_TRIM_START;
          deck.volume = bgmTargetVol();
          deck.play().catch(() => {});
        }
      }
    });
    deck.addEventListener('error', () => {
      if (idx !== bgmActiveIdx) return;
      if (bgmSourceMode !== 'custom') {
        if (activeRecord().id === 'parlour_funk' && !bgmTriedShowaFallback) {
          bgmTriedShowaFallback = true;
          bgmDecks.forEach(d => { d.src = './bgm_showa.mp3'; d.load(); });
          return;
        }
        bgmSourceMode = 'synth';
        updateMusicModalStatus();
        if (save.settings.bgm || previewRecordId) syncBgmLoop();
      }
    });
  });

  setInterval(() => {
    if (!(save.settings.bgm || previewRecordId)) return;
    if (bgmSynthOnly()) return;
    if (bgmSourceMode !== 'file' && bgmSourceMode !== 'custom') return;
    const cur = bgmDecks[bgmActiveIdx];
    const nxt = bgmDecks[1 - bgmActiveIdx];
    if (!cur || !Number.isFinite(cur.duration) || cur.duration <= 8) return;
    if (!bgmCrossfading && cur.ended) {
      cur.currentTime = BGM_TRIM_START;
      cur.volume = bgmTargetVol();
      cur.play().catch(() => {});
      return;
    }
    if (cur.paused) return;

    if (!bgmCrossfading && cur.currentTime >= cur.duration - BGM_TRIM_END) {
      bgmCrossfading = true;
      bgmFadeStart = performance.now();
      nxt.currentTime = BGM_TRIM_START;
      nxt.volume = 0;
      nxt.play().catch(() => { bgmCrossfading = false; });
    }
    if (bgmCrossfading) {
      const t = Math.min(1, (performance.now() - bgmFadeStart) / (BGM_XFADE_SEC * 1000));
      const tv = bgmTargetVol();
      cur.volume = Math.max(0, Math.cos(t * Math.PI * 0.5) * tv);
      nxt.volume = Math.min(tv, Math.sin(t * Math.PI * 0.5) * tv);
      if (t >= 1) {
        cur.pause();
        cur.currentTime = 0;
        cur.volume = 0;
        bgmActiveIdx = 1 - bgmActiveIdx;
        bgmCrossfading = false;
        nxt.volume = tv;
      }
    }
  }, 50);

  function updateMusicModalStatus() {
    if (musicModal && !musicModal.classList.contains('hidden') && typeof renderJukeboxList === 'function') {
      renderJukeboxList();
    }
  }

  async function initBgmSource() {
    const rec = activeRecord();
    bgmTriedShowaFallback = false;
    bgmCrossfading = false;
    bgmActiveIdx = 0;
    bgmDecks.forEach(d => { d.pause(); d.currentTime = 0; });
    if (bgmCustomUrl) { URL.revokeObjectURL(bgmCustomUrl); bgmCustomUrl = null; }
    if (bgmSynthOnly()) {
      // 並存模式：連唱片都不用載（省流量），直接走合成配樂
      bgmSourceMode = 'synth';
      updateMusicModalStatus();
      if (save.settings.bgm) syncBgmLoop();
      return;
    }
    const customBlob = await loadCustomBgmFromDb(rec.id);
    if (customBlob) {
      bgmCustomUrl = URL.createObjectURL(customBlob);
      bgmSourceMode = 'custom';
      bgmDecks.forEach(d => { d.src = bgmCustomUrl; d.load(); });
    } else {
      bgmSourceMode = 'checking';
      const url = `./bgm_${rec.id}.mp3?v=14`;
      bgmDecks.forEach(d => { d.src = url; d.load(); });
    }
    applyBgmDeckVolumes();
    updateMusicModalStatus();
    if (save.settings.bgm || previewRecordId) syncBgmLoop();
  }

  function getAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function ensureBgmBus(ac) {
    if (!bgmBus) {
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1450, ac.currentTime);
      lp.Q.setValueAtTime(0.6, ac.currentTime);
      const master = ac.createGain();
      master.gain.setValueAtTime(((save.settings.bgmVol ?? 80) / 100) * 0.9, ac.currentTime);
      lp.connect(master);
      master.connect(ac.destination);
      bgmMasterNode = master;
      bgmBus = lp;
    } else if (bgmMasterNode) {
      bgmMasterNode.gain.setTargetAtTime(((save.settings.bgmVol ?? 80) / 100) * 0.9, ac.currentTime, 0.04);
    }
    if (!bgmNoiseBuf) {
      const len = Math.floor(ac.sampleRate * 0.08);
      bgmNoiseBuf = ac.createBuffer(1, len, ac.sampleRate);
      const data = bgmNoiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    return bgmBus;
  }

  function playKickPulse(ac, bus, t, vol = 0.036) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(108, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.09);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.12);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + 0.13);
  }

  function playRimClick(ac, bus, t, vol = 0.014) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(760, t);
    o.frequency.exponentialRampToValueAtTime(340, t + 0.028);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0004, t + 0.035);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + 0.04);
  }

  function playMarimbaHit(ac, bus, f, t, dur = 0.36, vol = 0.017) {
    const o1 = ac.createOscillator();
    const o2 = ac.createOscillator();
    const g = ac.createGain();
    const g2 = ac.createGain();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(f, t);
    o2.frequency.setValueAtTime(f * 2, t);
    g2.gain.setValueAtTime(0.18, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0003, t + dur);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus);
    o1.start(t); o2.start(t);
    o1.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  }

  function playRhodesChord(ac, bus, freqs, t, dur = 2.1, vol = 0.013) {
    freqs.forEach((f, idx) => {
      const st = t + idx * 0.028;
      const o1 = ac.createOscillator();
      const o2 = ac.createOscillator();
      const g = ac.createGain();
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(f, st);
      o2.frequency.setValueAtTime(f * 2, st);
      const g2 = ac.createGain();
      g2.gain.setValueAtTime(0.14, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(vol, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0003, st + dur);
      o1.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(bus);
      o1.start(st); o2.start(st);
      o1.stop(st + dur + 0.03); o2.stop(st + dur + 0.03);
    });
  }

  function playUprightBass(ac, bus, f, t, dur = 0.52) {
    const o = ac.createOscillator();
    const oSub = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'triangle';
    oSub.type = 'sine';
    o.frequency.setValueAtTime(f, t);
    oSub.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.034, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    o.connect(g); oSub.connect(g);
    g.connect(bus);
    o.start(t); oSub.start(t);
    o.stop(t + dur + 0.03); oSub.stop(t + dur + 0.03);
  }

  function playBrushWhisper(ac, bus, t, vol = 0.0045) {
    if (!bgmNoiseBuf) return;
    const src = ac.createBufferSource();
    src.buffer = bgmNoiseBuf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t);
    bp.Q.setValueAtTime(1.1, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0002, t + 0.07);
    src.connect(bp); bp.connect(g); g.connect(bus);
    src.start(t); src.stop(t + 0.075);
  }

  function playVibeNote(ac, bus, f, t, dur = 0.95) {
    const o = ac.createOscillator();
    const lfo = ac.createOscillator();
    const lfoG = ac.createGain();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, t);
    lfo.frequency.setValueAtTime(5.2, t);
    lfoG.gain.setValueAtTime(2.2, t);
    lfo.connect(lfoG); lfoG.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.016, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0003, t + dur);
    o.connect(g); g.connect(bus);
    o.start(t); lfo.start(t);
    o.stop(t + dur + 0.03); lfo.stop(t + dur + 0.03);
  }

  function startSynthEnsemble() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    // 32-Bar (128 beats, 256 eighth-note slots) A-A'-B-A Showa Kissaten Jazz Lounge in F Major (~87s loop)
    const BAR_DEFS = [
      // Section A (bars 0..7): Fmaj9 - Dm9 - Gm9 - C13 - Am7 - D7b9 - Gm9 - C9sus4
      { c: [174.61, 220.00, 261.63, 329.63, 392.00], b: [87.31, 130.81, 110.00, 146.83] },
      { c: [146.83, 174.61, 220.00, 261.63, 329.63], b: [73.42, 110.00, 87.31, 103.83] },
      { c: [196.00, 233.08, 293.66, 349.23, 440.00], b: [98.00, 116.54, 146.83, 138.59] },
      { c: [130.81, 233.08, 293.66, 329.63, 440.00], b: [130.81, 110.00, 98.00, 82.41] },
      { c: [220.00, 261.63, 329.63, 392.00],         b: [110.00, 130.81, 164.81, 146.83] },
      { c: [146.83, 185.00, 233.08, 261.63, 311.13], b: [73.42, 92.50, 110.00, 103.83] },
      { c: [196.00, 233.08, 293.66, 349.23, 440.00], b: [98.00, 146.83, 116.54, 123.47] },
      { c: [130.81, 174.61, 233.08, 293.66, 392.00], b: [130.81, 98.00, 87.31, 82.41] },
      // Section A' (bars 8..15)
      { c: [174.61, 220.00, 261.63, 329.63, 392.00], b: [87.31, 110.00, 130.81, 146.83] },
      { c: [146.83, 174.61, 220.00, 261.63, 329.63], b: [73.42, 87.31, 110.00, 123.47] },
      { c: [196.00, 233.08, 293.66, 349.23, 440.00], b: [98.00, 146.83, 130.81, 116.54] },
      { c: [130.81, 233.08, 277.18, 329.63, 415.30], b: [130.81, 98.00, 87.31, 92.50] },
      { c: [174.61, 220.00, 261.63, 329.63],         b: [87.31, 130.81, 110.00, 98.00] },
      { c: [233.08, 293.66, 349.23, 440.00],         b: [116.54, 146.83, 174.61, 130.81] },
      { c: [174.61, 220.00, 261.63, 349.23],         b: [87.31, 130.81, 98.00, 130.81] },
      { c: [174.61, 220.00, 261.63, 329.63],         b: [87.31, 110.00, 130.81, 123.47] },
      // Section B Bridge (bars 16..23): Bbmaj9 - Eb9 - Fmaj9 - D7alt - Gm9 - C13 - Fmaj9 - C7b9
      { c: [233.08, 293.66, 349.23, 440.00, 523.25], b: [116.54, 146.83, 174.61, 164.81] },
      { c: [155.56, 196.00, 233.08, 277.18, 349.23], b: [77.78, 98.00, 116.54, 103.83] },
      { c: [174.61, 220.00, 261.63, 329.63, 392.00], b: [87.31, 130.81, 164.81, 146.83] },
      { c: [146.83, 185.00, 233.08, 261.63, 311.13], b: [73.42, 110.00, 92.50, 98.00] },
      { c: [196.00, 233.08, 293.66, 349.23, 440.00], b: [98.00, 116.54, 146.83, 130.81] },
      { c: [130.81, 233.08, 293.66, 329.63, 440.00], b: [130.81, 98.00, 110.00, 123.47] },
      { c: [174.61, 220.00, 261.63, 329.63, 392.00], b: [87.31, 130.81, 110.00, 98.00] },
      { c: [130.81, 207.65, 246.94, 293.66, 349.23], b: [130.81, 98.00, 82.41, 92.50] }
    ];
    // Final 8 bars repeat A' (bars 8..15) for a 32-bar A-A'-B-A' structure
    for (let i = 8; i < 16; i++) BAR_DEFS.push(BAR_DEFS[i]);

    // Sparse, unhurried vibraphone phrases for Hub (bar % 4 -> 8 eighth-note slots)
    const VIBE_PHRASES = [
      [523.25, 0, 440.00, 0, 392.00, 0, 0, 349.23],
      [0, 0, 329.63, 349.23, 440.00, 0, 0, 0],
      [587.33, 0, 523.25, 0, 440.00, 0, 392.00, 0],
      [0, 0, 0, 392.00, 349.23, 0, 0, 0]
    ];

    // Groovy Showa Parlor marimba hooks for Gameplay (catchy, bouncy, warm)
    const PARLOR_RIFFS = [
      [523.25, 0, 440.00, 523.25, 0, 587.33, 440.00, 0],
      [392.00, 440.00, 0, 349.23, 0, 329.63, 349.23, 0],
      [587.33, 0, 523.25, 440.00, 392.00, 0, 440.00, 523.25],
      [440.00, 0, 392.00, 0, 349.23, 0, 0, 0]
    ];

    bgmNextTime = 0;

    bgmTimer = setInterval(() => {
      if (!save.settings.bgm || bgmSourceMode === 'file' || bgmSourceMode === 'custom') return;
      try {
        const ac = getAudio();
        if (ac.state === 'suspended') return;
        const bus = ensureBgmBus(ac);
        const rec = activeRecord();
        const inMachine = !!(run && !gameView.classList.contains('hidden'));
        const inFever = inMachine && run.tulipOpen > 0;
        const beatSec = 60 / (inMachine ? rec.bpm : 90);
        if (bgmNextTime < ac.currentTime) bgmNextTime = ac.currentTime + 0.04;

        while (bgmNextTime < ac.currentTime + 0.25) {
          const slot = bgmStep % 256; // 32 bars * 8 eighth-note slots
          const barIdx = Math.floor(slot / 8);
          const sub = slot % 8; // 0..7
          const bar = BAR_DEFS[barIdx];
          const t = bgmNextTime;

          if (inMachine) {
            if (sub === 0) playRhodesChord(ac, bus, bar.c, t, 0.28, 0.013);
            else if (sub === 3 || sub === 6) playRhodesChord(ac, bus, bar.c, t, 0.20, 0.010);

            if (sub % 2 === 0) playUprightBass(ac, bus, bar.b[sub / 2], t, 0.34);
            else if (sub === 3 || sub === 7) playUprightBass(ac, bus, bar.b[Math.floor(sub / 2)] * 1.5, t, 0.16);

            if (sub === 0 || sub === 4) playKickPulse(ac, bus, t, 0.036);
            if (sub === 2 || sub === 6) {
              playRimClick(ac, bus, t, 0.013);
              playBrushWhisper(ac, bus, t, 0.0055);
            } else {
              playBrushWhisper(ac, bus, t, inFever ? 0.0042 : 0.0024);
            }

            if (barIdx % 4 !== 3 || sub < 4) {
              const riffs = rec.riff || PARLOR_RIFFS;
              const riff = riffs[(barIdx + Math.floor(barIdx / 4)) % riffs.length];
              const mf = riff[sub];
              if (mf > 0) {
                playMarimbaHit(ac, bus, mf, t, 0.34, 0.017);
                if (inFever) playMarimbaHit(ac, bus, mf * 1.5, t + 0.02, 0.25, 0.008);
              }
            }
          } else {
            // 90 BPM Cozy Hub Kissaten Lounge
            if (sub === 0) playRhodesChord(ac, bus, bar.c, t, 2.2, 0.012);
            else if (sub === 5 && barIdx % 2 === 1) playRhodesChord(ac, bus, bar.c, t, 1.3, 0.008);

            if (sub % 2 === 0) playUprightBass(ac, bus, bar.b[sub / 2], t, 0.56);

            if (sub === 2 || sub === 6) playBrushWhisper(ac, bus, t, 0.0045);
            else if (sub === 5 && barIdx % 2 === 0) playBrushWhisper(ac, bus, t, 0.0022);

            if (barIdx % 4 !== 3) {
              const phrase = VIBE_PHRASES[(barIdx + Math.floor(barIdx / 4)) % VIBE_PHRASES.length];
              const vf = phrase[sub];
              if (vf > 0) playVibeNote(ac, bus, vf, t, 1.05);
            }
          }

          const stepDur = (sub % 2 === 0 ? 0.58 : 0.42) * beatSec;
          bgmNextTime += stepDur;
          bgmStep += 1;
        }
      } catch (_) {}
    }, 90);
  }

  function syncBgmLoop() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    const shouldPlay = (save.settings.bgm || !!previewRecordId) && !cgMuted && !cgAdActive;
    if (!shouldPlay) {
      bgmCrossfading = false;
      bgmDecks.forEach(d => d.pause());
      return;
    }
    if (!bgmSynthOnly() && (bgmSourceMode === 'file' || bgmSourceMode === 'custom' || bgmSourceMode === 'checking')) {
      applyBgmDeckVolumes();
      activeBgmDeck().play().catch(() => {});
    } else {
      bgmCrossfading = false;
      bgmDecks.forEach(d => d.pause());
      startSynthEnsemble();
    }
  }

  // 切到別的分頁／App 退到背景：音樂與合成音停下，回來再接著播
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
      bgmCrossfading = false;
      bgmDecks.forEach(d => d.pause());
      if (audioCtx && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
    } else {
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      syncBgmLoop();
    }
  });

  function unlockAudioOnGesture() {
    if (!save.settings.bgm && !previewRecordId) return;
    if (!bgmSynthOnly() && (bgmSourceMode === 'file' || bgmSourceMode === 'custom' || bgmSourceMode === 'checking')) {
      if (activeBgmDeck().paused) {
        applyBgmDeckVolumes();
        activeBgmDeck().play().catch(() => {});
      }
    } else {
      getAudio();
      if (!bgmTimer) startSynthEnsemble();
    }
  }
  window.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
  window.addEventListener('keydown', unlockAudioOnGesture, { passive: true });

  function updateSignboardVinyl() {
    if (!signVinylBtn || !signVinylCv) return;
    const rec = RECORDS.find(r => r.id === save.equippedRecord) || RECORDS[0];
    if (rec) {
      const vc = signVinylCv.getContext('2d');
      vc.clearRect(0, 0, signVinylCv.width, signVinylCv.height);
      drawVinylRecord(vc, rec, 28, 28, 26);
      signVinylBtn.title = `${L(rec.name, rec.ja, rec.en)} — ${L('點擊更換昭和黑膠曲目', 'クリックで昭和レコードを変更', 'Click to change Showa Vinyl')}`;
    }
    signVinylBtn.classList.toggle('spinning', !!save.settings.bgm);
  }

  // 收音機轉鈕：角度與數字跟著音量走（0 → -135 度、100 → +135 度）
  function syncKnobs() {
    [[bgmVolRange, bgmVolVal], [sfxVolRange, sfxVolVal]].forEach(([r, v]) => {
      v.textContent = r.value;
      const k = document.querySelector(`.knob[data-for="${r.id}"]`);
      if (k) k.style.setProperty('--v', Number(r.value));
    });
  }
  function updateAudioButtons() {
    [[bgmBtn, save.settings.bgm, L('音樂', '音楽', 'Music')], [sfxBtn, save.settings.sfx, L('音效', '効果音', 'Sound')]].forEach(([b, on, label]) => {
      b.innerHTML = `<i></i><span>${label}</span>`;
      b.classList.toggle('on', !!on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (b.parentNode && b.parentNode.classList) b.parentNode.classList.toggle('off', !on);
    });
    updateSignboardVinyl();
  }

  function sfxScale() {
    if (cgMuted || cgAdActive) return 0;
    return (save.settings.sfxVol ?? 85) / 100;
  }

  function sfxLockClink() {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(240, now);
      o.frequency.exponentialRampToValueAtTime(115, now + 0.08);
      g.gain.setValueAtTime(0.055 * sfxScale(), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      o.connect(g); g.connect(ac.destination);
      o.start(now); o.stop(now + 0.09);
    } catch (_) {}
  }

  function sfxBrassPin(combo = 0) {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      const base = 1580 + Math.min(800, combo * 45);
      const sv = sfxScale();
      [base, base * 1.5].forEach((f, idx) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime((idx === 0 ? 0.032 : 0.018) * sv, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
        o.connect(g); g.connect(ac.destination);
        o.start(now); o.stop(now + 0.045);
      });
    } catch (_) {}
  }

  function sfxWoodThud() {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(155, now);
      o.frequency.exponentialRampToValueAtTime(75, now + 0.055);
      g.gain.setValueAtTime(0.06 * sfxScale(), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      o.connect(g); g.connect(ac.destination);
      o.start(now); o.stop(now + 0.06);
    } catch (_) {}
  }

  function sfxPinwheel() {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(920, now);
      g.gain.setValueAtTime(0.025 * sfxScale(), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      o.connect(g); g.connect(ac.destination);
      o.start(now); o.stop(now + 0.028);
    } catch (_) {}
  }

  // ===== 實物敲擊聲（2026-12-16）：不用單一合成音，改成「一次撞擊＋好幾個各自衰減的共振」=====
  // modes：[頻率, 餘音秒數, 音量]；hits：[第幾秒, 力道, 音高倍率]；soft：接觸時間（毫秒），越大越悶；
  // wood：底下木盒跟著響多少；grit：碰到瞬間的細碎摩擦
  const WOOD_BOX = [[205, 0.075, 1], [372, 0.055, 0.8], [655, 0.038, 0.5], [1080, 0.024, 0.28]];
  const MARBLE_HIT = {
    brass:     { modes: [[2180, 0.42, 1], [3610, 0.34, 0.8], [5290, 0.22, 0.6], [7480, 0.13, 0.4]], hits: [[0, 1], [0.085, 0.45, 1.004], [0.135, 0.22, 0.997]], soft: 0.05, wood: 0.5, grit: 0.3 },
    glass:     { modes: [[3150, 0.06, 1], [5420, 0.045, 0.8], [8130, 0.03, 0.5]], hits: [[0, 1], [0.115, 0.5], [0.178, 0.24]], soft: 0.04, wood: 0.75, grit: 0.35 },
    iron:      { modes: [[430, 0.16, 1], [921, 0.12, 0.8], [1612, 0.08, 0.6], [2790, 0.05, 0.35]], hits: [[0, 1]], soft: 0.22, wood: 1.6, grit: 0.35 },
    taichi:    { modes: [[2350, 0.05, 1], [3920, 0.04, 0.7], [6100, 0.025, 0.4]], hits: [[0, 1, 1.12], [0.075, 0.85, 0.78]], soft: 0.06, wood: 0.8, grit: 0.35 },
    koban:     { modes: [[1460, 0.55, 1], [2345, 0.46, 0.85], [3905, 0.3, 0.6], [5680, 0.18, 0.4], [7900, 0.1, 0.25]], hits: [[0, 1], [0.05, 0.6, 1.06]], soft: 0.06, wood: 0.35, grit: 0.3 },
    amber:     { modes: [[860, 0.035, 1], [1640, 0.025, 0.6], [2710, 0.016, 0.3]], hits: [[0, 1], [0.1, 0.4]], soft: 0.28, wood: 0.9, grit: 0.18 },
    jade:      { modes: [[1975, 0.34, 1], [4130, 0.2, 0.45], [6420, 0.1, 0.22]], hits: [[0, 1]], soft: 0.09, wood: 0.35, grit: 0.16 },
    sakura:    { modes: [[2640, 0.75, 1], [2652, 0.7, 0.6], [5870, 0.34, 0.32], [7410, 0.2, 0.2]], hits: [[0, 1], [0.21, 0.35, 1.002]], soft: 0.07, wood: 0.08, grit: 0.12 },
    lucky7:    { modes: [[3290, 0.2, 1], [4720, 0.17, 0.85], [6260, 0.12, 0.6], [8150, 0.08, 0.4]], hits: [[0, 0.7], [0.052, 1, 1.03], [0.1, 0.8, 0.97], [0.155, 0.5]], soft: 0.04, wood: 0.12, grit: 0.28 },
    shogun:    { modes: [[148, 0.15, 1], [286, 0.1, 0.8], [517, 0.06, 0.5], [1190, 0.03, 0.22]], hits: [[0, 1]], soft: 0.4, wood: 1.1, grit: 0.4 },
    kinshachi: { modes: [[988, 0.95, 1], [1735, 0.7, 0.7], [2874, 0.5, 0.55], [4190, 0.28, 0.32], [5920, 0.16, 0.2]], hits: [[0, 1]], soft: 0.1, wood: 0.22, grit: 0.16 },
    goyo:      { modes: [[1130, 0.07, 1], [2260, 0.05, 0.75], [3840, 0.035, 0.4]], hits: [[0, 0.8], [0.19, 1, 1.02]], soft: 0.07, wood: 0.65, grit: 0.28 }
  };
  // 發射：木桿頂到珠子「喀」，彈簧短短抖一下，珠子沿木軌滾上去
  const LAUNCH_HIT = { modes: [[176, 0.07, 1], [410, 0.05, 0.8], [980, 0.03, 0.55], [2640, 0.02, 0.4]], hits: [[0, 1], [0.024, 0.45, 1.3]], soft: 0.12, wood: 1, grit: 0.4, roll: 0.16 };
  const hitBufs = {};
  function hitBuffer(ac, key, spec) {
    if (hitBufs[key]) return hitBufs[key];
    const sr = ac.sampleRate, last = Math.max(...spec.hits.map(h => h[0]));
    const ring = Math.max(0.1, ...spec.modes.map(m => m[1])) * 1.5;
    const n = Math.ceil(sr * Math.max(last + ring, spec.roll ? 0.34 : 0) + sr * 0.03);
    const d = new Float32Array(n);
    const add = (t0, f, t60, a) => {
      if (f > sr * 0.45 || a < 0.0005) return;
      const s = Math.floor(t0 * sr), m = Math.min(n - s, Math.ceil(t60 * 1.5 * sr)), k = -6.9 / (t60 * sr), w = Math.PI * 2 * f / sr;
      for (let i = 0; i < m; i++) d[s + i] += Math.sin(w * i) * Math.exp(k * i) * a;
    };
    // 接觸越久，高頻越出不來
    const dull = f => 1 / (1 + Math.pow(f * spec.soft / 1000 * 1.6, 2));
    spec.hits.forEach(([t, v, p = 1]) => {
      spec.modes.forEach(([f, dec, a]) => {
        add(t, f * p, dec, a * v * dull(f));
        add(t, f * p * 1.0023, dec * 0.8, a * v * 0.35 * dull(f)); // 真東西不會完美對稱，兩個很近的音會互相晃
      });
      WOOD_BOX.forEach(([f, dec, a]) => add(t, f * (0.97 + Math.random() * 0.06), dec, a * v * spec.wood * 0.55));
      const s = Math.floor(t * sr), m = Math.min(n - s, Math.floor(sr * 0.006));
      let lp = 0; const c = Math.min(0.9, 0.12 / (spec.soft + 0.05));
      for (let i = 0; i < m; i++) { lp += ((Math.random() * 2 - 1) - lp) * c; d[s + i] += lp * Math.pow(1 - i / m, 3) * spec.grit * v * 1.6; }
    });
    if (spec.roll) {
      let a = 0, b = 0;
      for (let i = Math.floor(sr * 0.02); i < n; i++) {
        const x = i / sr, u = Math.min(1, (x - 0.02) / 0.03) * Math.max(0, 1 - x / 0.33);
        a += ((Math.random() * 2 - 1) - a) * 0.16; b += (a - b) * 0.03;
        d[i] += (a - b) * u * u * spec.roll * (1.6 + Math.sin(x * 2 * Math.PI * 46) * 0.6);
      }
    }
    // 木箱裡的幾次近距離反射，少了它會乾得像電子音
    const dry = d.slice();
    [[0.0071, 0.2], [0.0127, 0.14], [0.0213, 0.09]].forEach(([t, g]) => {
      const s = Math.floor(t * sr); let lp = 0;
      for (let i = s; i < n; i++) { lp += (dry[i - s] - lp) * 0.35; d[i] += lp * g; }
    });
    let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
    const tail = Math.floor(sr * 0.02);
    for (let i = 0; i < n; i++) d[i] *= 0.95 / pk * Math.min(1, (n - 1 - i) / tail);
    const buf = ac.createBuffer(1, n, sr); buf.getChannelData(0).set(d);
    return (hitBufs[key] = buf);
  }
  function playHit(ac, key, spec, vol, when = 0, rate = 1) {
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = hitBuffer(ac, key, spec); s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g); g.connect(ac.destination); s.start(when || ac.currentTime);
  }
  function sfxPlungerLaunch(power) {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    const p = Math.max(0, Math.min(1, power || 0));
    try { playHit(getAudio(), 'launch', LAUNCH_HIT, (0.16 + p * 0.2) * sfxScale(), 0, 0.94 + p * 0.14); } catch (_) {}
  }
  // 齒輪改造：換看別顆時牆面轉一格，老掛鐘滴答兩下（使用者選的 G2；改造成功沿用原本的聲音）
  const GEAR_TICK = { modes: [[2450, 0.02, 1], [4100, 0.014, 0.7], [1180, 0.03, 0.5]], hits: [[0, 1]], soft: 0.05, wood: 0.6, grit: 0.5 };
  function sfxGearTick() {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio(), t = ac.currentTime;
      playHit(ac, 'gear', GEAR_TICK, 0.2 * sfxScale(), t + 0.096, 1);
      playHit(ac, 'gear', GEAR_TICK, 0.2 * sfxScale(), t + 0.207, 0.8);
    } catch (_) {}
  }
  // 正中央大當落袋專屬：老街抽獎的手搖鐘（使用者選的 J1，縮短過）。花瓣全開時搖久一點，開頭加一聲太鼓
  const BELL_HAND = { modes: [[1240, 0.32, 1], [2510, 0.26, 0.8], [3720, 0.18, 0.6], [5230, 0.11, 0.4], [7100, 0.07, 0.2]], hits: [[0, 1]], soft: 0.05, wood: 0.05, grit: 0.2 };
  const DRUM_TAIKO = { modes: [[82, 0.3, 1], [131, 0.22, 0.8], [176, 0.17, 0.6], [268, 0.11, 0.45], [410, 0.07, 0.25]], hits: [[0, 1]], soft: 0.5, wood: 0.35, grit: 0.5 };
  function sfxJackpotBell(full) {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio(), t = ac.currentTime, v = sfxScale();
      for (let i = 0, n = full ? 9 : 5; i < n; i++) playHit(ac, 'bell', BELL_HAND, (i % 2 ? 0.14 : 0.18) * v, t + i * 0.078, i % 2 ? 0.94 : 1);
      if (full) playHit(ac, 'taiko', DRUM_TAIKO, 0.4 * v, t);
    } catch (_) {}
  }
  // 彈珠收藏：換看哪顆，就敲一下那顆（材質不同，聲音不同）
  function sfxMarbleKnock(id) {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try { playHit(getAudio(), 'm:' + id, MARBLE_HIT[id] || MARBLE_HIT.glass, 0.26 * sfxScale()); } catch (_) {}
  }

  function sfxCabinetNudge() {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      // 低音：機台木箱被拍一下的悶響
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(150, now);
      o.frequency.exponentialRampToValueAtTime(46, now + 0.16);
      g.gain.setValueAtTime(0.26 * sfxScale(), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      o.connect(g); g.connect(ac.destination);
      o.start(now); o.stop(now + 0.21);
      // 手掌拍在木頭上的短促雜音
      const len = Math.floor(ac.sampleRate * 0.05);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const n = ac.createBufferSource(); n.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500;
      const ng = ac.createGain(); ng.gain.value = 0.22 * sfxScale();
      n.connect(f); f.connect(ng); ng.connect(ac.destination);
      n.start(now);
    } catch (_) {}
  }

  function sfxChinJara() {
    if (!save.settings.sfx) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      [1320, 1760, 2093, 2637, 3136].forEach((f, idx) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        const t0 = now + idx * 0.045;
        o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(0.04, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
        o.connect(g); g.connect(ac.destination);
        o.start(t0); o.stop(t0 + 0.12);
      });
    } catch (_) {}
  }

  // ---- 補給／老闆事件的開場音（2026-12-13 使用者回報：這兩個畫面太安靜）----
  // 波次補給＝木拍板「啪」一聲，接招財鈴三連清響
  function sfxDraftOpen() {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      const sv = sfxScale();
      // 拍板：兩塊硬木對擊，高頻起手、瞬間衰減
      [1180, 742].forEach((f, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 0.42, now + 0.034);
        g.gain.setValueAtTime((i === 0 ? 0.075 : 0.05) * sv, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.046);
        o.connect(g); g.connect(ac.destination);
        o.start(now); o.stop(now + 0.05);
      });
      // 招財鈴：三連清響，每一下再高一點，帶一層金屬泛音
      [0, 1, 2].forEach(i => {
        const t0 = now + 0.1 + i * 0.105;
        const base = 2093 + i * 98;
        [[1, 0.042], [2.71, 0.016]].forEach(pair => {
          const o = ac.createOscillator();
          const g = ac.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(base * pair[0], t0);
          g.gain.setValueAtTime(pair[1] * sv, t0);
          g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.33);
          o.connect(g); g.connect(ac.destination);
          o.start(t0); o.stop(t0 + 0.34);
        });
      });
    } catch (_) {}
  }

  // 老闆事件＝算盤珠一路撥過去，收在一記低沉太鼓
  function sfxParlorEvent() {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      const sv = sfxScale();
      // 算盤：七顆木珠沿檔桿撥動
      for (let i = 0; i < 7; i++) {
        const t0 = now + i * 0.034;
        const f = 880 + i * 58;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t0);
        o.frequency.exponentialRampToValueAtTime(f * 0.5, t0 + 0.026);
        g.gain.setValueAtTime(0.03 * sv, t0);
        g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.03);
        o.connect(g); g.connect(ac.destination);
        o.start(t0); o.stop(t0 + 0.034);
      }
      // 太鼓：撥完算盤後一記悶響，宣告老闆開口
      const dt = now + 0.27;
      const d = ac.createOscillator();
      const dg = ac.createGain();
      d.type = 'sine';
      d.frequency.setValueAtTime(128, dt);
      d.frequency.exponentialRampToValueAtTime(42, dt + 0.34);
      dg.gain.setValueAtTime(0.16 * sv, dt);
      dg.gain.exponentialRampToValueAtTime(0.001, dt + 0.36);
      d.connect(dg); dg.connect(ac.destination);
      d.start(dt); d.stop(dt + 0.37);
    } catch (_) {}
  }

  function sfxShowaJackpot(intensity = 1) {
    if (!save.settings.sfx) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      const notes = intensity >= 2
        ? [1046.5, 1318.5, 1568.0, 2093.0, 2637.0, 3135.9, 4186.0]
        : [1174.7, 1568.0, 1975.5, 2349.3, 3135.9];
      notes.forEach((f, idx) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = idx % 2 === 0 ? 'triangle' : 'sine';
        const t0 = now + idx * 0.038;
        o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(intensity >= 2 ? 0.065 : 0.048, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.19);
        o.connect(g); g.connect(ac.destination);
        o.start(t0); o.stop(t0 + 0.19);
      });
    } catch (_) {}
  }

  function sfxRegionUnlock() {
    if (!save.settings.sfx) return;
    try {
      const ac = getAudio();
      const now = ac.currentTime;
      const drum = ac.createOscillator();
      const dg = ac.createGain();
      drum.type = 'sine';
      drum.frequency.setValueAtTime(140, now);
      drum.frequency.exponentialRampToValueAtTime(48, now + 0.28);
      dg.gain.setValueAtTime(0.18, now);
      dg.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      drum.connect(dg); dg.connect(ac.destination);
      drum.start(now); drum.stop(now + 0.31);
      [587.33, 659.25, 783.99, 880.0, 1174.66, 1318.51].forEach((f, idx) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = idx >= 4 ? 'triangle' : 'sine';
        const t0 = now + 0.08 + idx * 0.075;
        o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(idx >= 4 ? 0.08 : 0.06, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
        o.connect(g); g.connect(ac.destination);
        o.start(t0); o.stop(t0 + 0.30);
      });
    } catch (_) {}
  }

  // ---------- Catalogs: 10 Parts, 21 Relics, 10 Marbles, 6 Themes, 8 Upgrades ----------
  const PARTS = {
    gold:    { id: 'gold',    name: '小判砧',   nameJa: '小判の金床',   nameEn: 'Koban Anvil',   short: '+$18',   desc: '撞一下，珠子多值 $18', descJa: '衝突ごとに玉価値 +$18（星数で倍率上昇）', descEn: '+$18 ball value per hit (scales with stars)' },
    split:   { id: 'split',   name: '六葉風車', nameJa: '六枚風車',     nameEn: 'Pinwheel',      short: '1變2',   desc: '1 顆變 2 顆（★3 變 3 顆）', descJa: '1玉が2玉に（★3は3玉）、1玉1回。分裂後の玉は部品の加算が6割に', descEn: 'One ball becomes 2 (★3: 3), once per ball. Split balls gain only 60% from parts' },
    mult:    { id: 'mult',    name: '太鼓反彈', nameJa: '太鼓バンパー', nameEn: 'Taiko Bumper',  short: 'x1.45',  desc: '彈飛珠子，價值 x1.45', descJa: '玉を弾き返し玉価値を乗算（星数で強化）、同じ太鼓は1玉1回', descEn: 'Bounces & multiplies ball value (stars help), once per ball per drum' },
    piggy:   { id: 'piggy',   name: '達摩甕',   nameJa: '達磨の甕',     nameEn: 'Daruma Jar',    short: '+$90',   desc: '撞 3 次爆出 $90', descJa: '3回衝突で賞金爆発＆大当り花弁を開放', descEn: '3 hits burst cash & open center tulip' },
    magnet:  { id: 'magnet',  name: '吸金磁石', nameJa: '招財磁石',     nameEn: 'Gold Magnet',   short: '牽引+$8', desc: '把珠子吸過來，擦過就給錢', descJa: '付近の玉を引き寄せ接触で小銭獲得', descEn: 'Pulls nearby balls & grants cash on graze' },
    recycle: { id: 'recycle', name: '返魂彈簧', nameJa: '返魂バネ',     nameEn: 'Rebirth Spring',short: '保底重射', desc: '掉進最差的袋子，免費重打', descJa: '返魂印を付与し、最低倍率／封鎖袋で無料再発射（星で強化）', descEn: 'Rebirth mark: free relaunch from lowest/locked slot (scales w/ stars)' },
    gong:    { id: 'gong',    name: '開運銅鑼', nameJa: '開運ドラ',     nameEn: 'Lucky Gong',    short: '全體+15', desc: '撞 4 次，場上的珠都多值 $15', descJa: '4回衝突でドラを鳴らし全玉の価値を大幅強化', descEn: '4 hits ring gong, boosting all active balls' },
    abacus:  { id: 'abacus',  name: '算盤珠夾', nameJa: 'そろばん釘',   nameEn: 'Abacus Pin',    short: '連擊計價', desc: '撞越多下，加越多錢', descJa: '玉の連鎖数に応じ1打 +$4 を加算', descEn: 'Adds +$4 value per ball combo count' },
    fan:     { id: 'fan',     name: '招財團扇', nameJa: '招財うちわ',   nameEn: 'Fortune Fan',   short: '上升氣流', desc: '把珠子吹回上面，多值 $20', descJa: '玉を上へ吹き上げ再挑戦、玉価値 +$20', descEn: 'Blows ball upward +$20 value' },
    plank:   { id: 'plank',   name: '導板',     nameJa: '導き板',       nameEn: 'Guide Plank',   short: '改道',    desc: '把珠子導向另一邊，不加錢。再點一次可翻轉', descJa: '玉を反対側へ流す（加算なし）。もう一度タップで反転', descEn: 'A slanted plank that steers balls; adds no value. Tap a placed plank again to flip it' },
    // 2026-12-15 新增四種（使用者：零件種類太少）。只在單機出現，對戰的零件清單是 VS_ROUND_PARTS
    torii:   { id: 'torii',   name: '朱鳥居',   nameJa: '朱鳥居',       nameEn: 'Torii Gate',    short: '穿過x1.45', desc: '珠子穿過去，價值 x1.45', descJa: '玉は跳ね返らず通り抜け、玉価値 x1.45（★2 x1.7・★3 x2）、1玉1回', descEn: 'Balls pass straight through for x1.45 value (★2 x1.7, ★3 x2), once per ball' },
    omikuji: { id: 'omikuji', name: '御神籤',   nameJa: 'おみくじ',     nameEn: 'Omikuji',       short: '抽籤',     desc: '抽籤：大吉 x1.6、吉 +$25、凶 x0.7', descJa: '当たるたびに籤：大吉 玉価値 x1.6／吉 +$25／凶 x0.7（星で大吉が増える）', descEn: 'Draw a fortune each hit: great x1.6 / good +$25 / bad x0.7 (stars add great luck)' },
    saisen:  { id: 'saisen',  name: '賽錢箱',   nameJa: '賽銭箱',       nameEn: 'Offering Box',  short: '存錢開箱', desc: '撞一下存 $40，有珠進正中央就全領', descJa: '当たるたびに $40 を貯め、中央大当りで一気に払い出し。波を越すと没収', descEn: 'Each hit banks $40; a center jackpot pays it all out. Unclaimed money is lost at wave end' },
    dohyo:   { id: 'dohyo',   name: '土俵',     nameJa: '土俵',         nameEn: 'Sumo Ring',     short: '中央+5', desc: '推向中央，進正中央倍率再 +5', descJa: '玉を中央へ押し出す。押した玉が中央大当りに入ると倍率 +5（★2 +7・★3 +10）', descEn: 'Shoves the ball toward the center; if it lands in the center jackpot, +5 multiplier (★2 +7, ★3 +10)' },
    lantern: { id: 'lantern', name: '赤提燈',   nameJa: '赤提灯',       nameEn: 'Red Lantern',   short: '點燈蓄熱', desc: '越撞越亮，給的錢越多', descJa: '衝突ごとに灯りが増し、獲得現金が上昇', descEn: 'Heats up each hit for escalating cash' }
  };

  // 六葉風車「順風」：分裂過的珠子再撞別的風車，幣值加多少（會乘星數倍率）
  const PINWHEEL_WIND = 18;
  // 單機平衡（2026-12-15）：分裂過的珠子（母珠、分身、雙發的第 2 顆）撞零件，加值與賞金都打折，
  // 不然珠子越多、加值就跟著翻倍。對戰有自己的彈珠倍率校準，不吃這條。
  const SPLIT_SHARE = 0.6;
  function partShare(b) { return b.thin && !run.vs ? SPLIT_SHARE : 1; }
  // 拍台代價：同一顆珠第 1、2 下各扣多少幣值；第 3 下機台故障，幣值只剩 TILT_KEEP，這一波不能再拍
  const NUDGE_COST = [0.10, 0.30];
  const TILT_KEEP = 0.2;
  // 齒輪「拍中大當」（單機）：拍完這麼多秒內進正中央，倍率加這麼多。有時限才要瞄準，不能一出珠就先拍著等
  const NUDGE_JP = [0, 4, 7, 10], NUDGE_JP_T = 1.5;
  // 導板：只改方向不賺錢；長度隨星數變長（半長），角度固定 30 度
  const PLANK_HL = [26, 32, 38];
  // 隨機發零件時不發導板（導板只從波次補給挑）
  const randomPartKeys = () => Object.keys(PARTS).filter(k => k !== 'plank');
  // 儲值回饋限定零件（商店與關卡獎勵都拿不到）。值 = 外形沿用哪一種零件；效果在撞擊判定裡各自寫
  // 零件列上方那一行：選到的零件做什麼，越短越好
  const PART_SHORT = {
    gold: ['+$18', '+$18', '+$18'], split: ['1 顆變 2 顆', '1玉が2玉に', '1 ball → 2'], mult: ['價值 x1.45', '価値 x1.45', 'Value x1.45'],
    piggy: ['撞 3 次 +$90', '3回で +$90', '3 hits: +$90'], magnet: ['吸珠子', '玉を吸う', 'Pulls balls'], recycle: ['救回一次', '1回やり直し', 'One free retry'],
    gong: ['撞 4 次，全部 +$15', '4回で全玉 +$15', '4 hits: all +$15'], abacus: ['越撞越多', '当たるほど増える', 'More per hit'], fan: ['吹回上面 +$20', '上へ戻す +$20', 'Blows up, +$20'],
    plank: ['改方向', '向きを変える', 'Redirects'], torii: ['穿過 x1.45', 'くぐると x1.45', 'Pass: x1.45'], omikuji: ['抽籤', 'くじ引き', 'Draws luck'],
    saisen: ['存錢，中央開箱', '貯めて中央で開く', 'Banks cash'], dohyo: ['推向中央', '真ん中へ押す', 'Shoves to center'], lantern: ['越撞越亮', '当たるほど明るい', 'Heats up'],
    senryo: ['+$45', '+$45', '+$45'], raiko: ['價值 x1.9', '価値 x1.9', 'Value x1.9']
  };
  const GIFT_PART_BASE = { senryo: 'gold', raiko: 'mult' };
  Object.defineProperty(PARTS, 'senryo', { enumerable: false, value: { id: 'senryo', name: '千兩砧', nameJa: '千両の金床', nameEn: 'Senryo Anvil', short: '+$45', desc: '每次撞擊幣值 +$45，是小判砧的 2.5 倍（升星倍率提升）', descJa: '衝突ごとに玉価値 +$45（小判の金床の2.5倍・星数で上昇）', descEn: '+$45 ball value per hit, 2.5x the Koban Anvil (scales with stars)' } });
  Object.defineProperty(PARTS, 'raiko', { enumerable: false, value: { id: 'raiko', name: '雷神太鼓', nameJa: '雷神太鼓', nameEn: 'Thunder Drum', short: 'x1.9', desc: '彈飛彈珠並讓幣值 x1.9（二星 x2.3、三星 x2.8）', descJa: '玉を弾き返し玉価値 x1.9（★2 x2.3・★3 x2.8）', descEn: 'Bounces & multiplies ball value x1.9 (★2 x2.3, ★3 x2.8)' } });

  const RELICS = [
    { id: 'maneki',        name: '招財貓鈴',   nameJa: '招き猫の鈴',     nameEn: 'Maneki Bell',    desc: '一顆珠每撞 5 下，+$25', descJa: '1玉が5回衝突するたび、即座に +$25 現金獲得。', descEn: '+$25 cash every 5 hits on a single ball.' },
    { id: 'fuku_mallet',   name: '打出小槌',   nameJa: '打出の小槌',     nameEn: 'Lucky Mallet',   desc: '正中央倍率 +2', descJa: '中央の大当り袋の倍率が追加 +2。', descEn: 'Center jackpot slot gains +2 multiplier.' },
    { id: 'daruma_eye',    name: '開眼達摩',   nameJa: '開眼だるま',     nameEn: 'Daruma Eye',     desc: '達摩甕、銅鑼少撞 1 下就發動', descJa: '達磨の甕と開運ドラの必要衝突回数が各-1回。', descEn: 'Daruma Jar & Gong trigger in 1 fewer hit.' },
    { id: 'koban_pouch',   name: '千兩錢袋',   nameJa: '千両巾着',       nameEn: 'Koban Pouch',    desc: '過波多給 12% 現金', descJa: '各波クリア精算時、所持現金の +12% 利息を付与。', descEn: 'Gain +12% cash interest at wave clear.' },
    { id: 'kazaguruma',    name: '江戶風車軸', nameJa: '江戸風車の軸',   nameEn: 'Edo Pinwheel',   desc: '風車分出來的珠子，各多值 $3', descJa: '六枚風車で分裂時、両方の玉価値が各 +$3。', descEn: 'Pinwheel splits add +$3 value to both balls.' },
    { id: 'kitsune_mask',  name: '稻荷狐面',   nameJa: '稲荷の狐面',     nameEn: 'Kitsune Mask',   desc: '兩邊的袋子至少 x4，不會被封', descJa: '左右端の袋の基礎倍率が最低 x4、封鎖を無効化。', descEn: 'Edge pockets are at least x4 & immune to locks.' },
    { id: 'brass_polish',  name: '真鍮研磨膏', nameJa: '真鍮研磨剤',     nameEn: 'Brass Polish',   desc: '撞到細銅釘多 $5', descJa: '盤面の全小銅釘が衝突ごとに追加 +$5 現金。', descEn: 'All fine brass pins grant +$5 cash per hit.' },
    { id: 'tulip_spring',  name: '常開鬱金香', nameJa: '常開チューリップ', nameEn: 'Ever-Open Tulip', desc: '每波開局，中央花瓣先開 2 層', descJa: '各波の開始時に大当り花弁が2枚自動で開く。', descEn: 'Starts every wave with 2 tulip petals open.' },
    { id: 'heavy_anvil',   name: '鍛冶鐵砧',   nameJa: '鍛冶の鉄砧',     nameEn: 'Forge Anvil',    desc: '每顆珠第一次撞零件，價值 x1.8', descJa: '各玉が大パーツに初衝突時、玉価値が即 x1.8。', descEn: 'First major part hit per ball boosts value x1.8.' },
    { id: 'red_thread',    name: '結緣紅線',   nameJa: '縁結びの紅糸',   nameEn: 'Red Thread',     desc: '磁石改成 +$28，珠子多值 $12', descJa: '招財磁石の衝突が +$28 現金＆玉価値 +$12 に変化。', descEn: 'Gold Magnet hits grant +$28 cash & +$12 value.' },
    { id: 'lucky_dice',    name: '丁半壺骰',   nameJa: '丁半の壺骰',     nameEn: 'Cho-Han Dice',   desc: '進袋有三成機會 x1.5', descJa: '玉の入賞時に30%の確率で「丁半大吉 x1.5」発動。', descEn: '30% chance on pocket drop for x1.5 payout.' },
    { id: 'kugi_nuki',     name: '名匠釘拔',   nameJa: '名匠の釘抜き',   nameEn: 'Master Nail Puller', unlockWave: 10, desc: '每波多拔 1 次，細釘也能拔（用 2 次）', descJa: '「釘抜き」で小銅釘も抜ける（1本につき2回消費・次の波で復元）。各波の釘抜き +1。', descEn: 'Pull can remove fine pins (2 pulls each, restored next wave). +1 pull per wave.' },
    { id: 'golden_ticket', name: '福引特等券', nameJa: '福引特等券',     nameEn: 'Golden Ticket',  desc: '補給四選一，每波第一次重抽免費', descJa: '波クリア補給が4択になり、各波初回引き直し無料。', descEn: 'Draft shows 4 choices & 1st reroll/wave is free.' },
    // 2026-12-13 追加 8 種（使用者回報 13 種太快收集完）。效果都掛在既有的撞擊／落袋／過波／拍台鉤子上
    { id: 'tanuki_drum',   name: '狸囃子腹鼓', nameJa: '狸囃子の腹鼓',   nameEn: 'Tanuki Drum',    desc: '每波多 1 顆珠', descJa: '各波の配給玉 +1個（取得時にも即+1）。', descEn: '+1 ball per wave (and +1 right away).' },
    { id: 'oni_gawara',    name: '鬼瓦面',     nameJa: '鬼瓦',           nameEn: 'Oni Roof Tile',  desc: '每波多拍 1 次', descJa: '各波の台揺らし +1回（取得時にも即+1）。', descEn: '+1 nudge per wave (and +1 right away).' },
    { id: 'ebisu_hook',    name: '惠比壽釣針', nameJa: '恵比寿の釣針',   nameEn: 'Ebisu Hook',     desc: '掉進左右第二袋，多 $60', descJa: '左右内側の袋（2・4番）への入賞で追加 +$60 現金。', descEn: '+$60 cash when a ball lands in the 2nd or 4th pocket.' },
    { id: 'kiwami_seal',   name: '極印鎚',     nameJa: '極印の鎚',       nameEn: 'Hallmark Hammer',desc: '撞到 ★2 多 $12，★3 多 $26', descJa: '★2パーツ衝突で +$12、★3で +$26 現金。', descEn: '+$12 cash on ★2 part hits, +$26 on ★3.' },
    { id: 'koi_nobori',    name: '鯉幟吹流',   nameJa: '鯉のぼり',       nameEn: 'Koi Streamer',   desc: '一顆珠撞滿 12 下，價值 x1.3', descJa: '1玉が12連鎖に達すると玉価値 ×1.30（玉ごと1回）。', descEn: 'At 12 combos a ball gains ×1.30 value (once per ball).' },
    { id: 'kadomatsu',     name: '門松注連',   nameJa: '門松注連',       nameEn: 'New Year Pine',  desc: '每波第 1 顆珠，掉進最差的袋子可以重打', descJa: '各波の1玉目に返魂印を付与（最低倍率・封鎖袋で無料再発射）。', descEn: 'Wave\'s 1st ball carries a Rebirth mark (free relaunch from worst pockets).' },
    { id: 'hikeshi_matoi', name: '火消纏',     nameJa: '火消の纏',       nameEn: 'Fire Standard',  desc: '每波最後一顆珠，價值 x1.6', descJa: 'その波の最後の1玉の価値 ×1.6。', descEn: 'The last ball of each wave gets ×1.6 value.' },
    { id: 'tengu_uchiwa',  name: '天狗羽扇',   nameJa: '天狗の羽団扇',   nameEn: 'Tengu Fan',      desc: '拍一下 +$15，珠子托得更高', descJa: '台揺らしごとに +$15 現金、玉をさらに上へ押し上げる。', descEn: 'Each nudge grants +$15 cash and lifts balls higher.' }
  ];

  const REGION_MARBLE_RECO = [
    ['brass', 'glass'],     // 0: 九州 (均衡/高彈上抬)
    ['taichi', 'jade'],     // 1: 四國 (雙珠/全袋穩賺)
    ['sakura', 'jade'],     // 2: 瀨戶 (鳥居花瓣/全袋)
    ['koban', 'lucky7'],    // 3: 京阪 (零件印鈔/太鼓連擊)
    ['iron', 'amber'],      // 4: 箱根 (重壓破關所/細釘養球)
    ['iron', 'glass'],      // 5: 蝦夷 (免疫吹雪/高彈)
    ['amber', 'koban'],     // 6: 下町 (沙漏密釘/零件印鈔)
    ['lucky7', 'taichi'],   // 7: 淺草 (7連爆燈/雙珠)
    ['iron', 'sakura'],     // 8: 銀座 (破黑市風/花瓣霓虹)
    ['shogun', 'lucky7'],   // 9: 帝都 (御守大成/七福爆擊)
  ];
  const REGION_SYNERGY_REASON = [
    { shortZh: '火山餘震+2連擊+$15', shortJa: '噴火余震+2連鎖+$15', shortEn: 'Aftershock +2 Combo & +$15',
      zh: '【風土共鳴】碰到噴泉再 +2 連擊、+$15', ja: '【風土共鳴】噴泉で火山余震が発動：+2連鎖＆追加賞金 +$15。', en: 'Resonance: Sakurajima Vents trigger an Aftershock (+2 combos & +$15).' },
    { shortZh: '渦潮開瓣+重置分裂', shortJa: '渦潮開花＋分裂再発動', shortEn: 'Vortex Petal + Reset Split',
      zh: '【風土共鳴】捲進漩渦再開 1 層花瓣，並可再次分裂', ja: '【風土共鳴】鳴門大渦潮で大当り花弁が1層開き、分裂が再使用可能に。', en: 'Resonance: Naruto Vortex opens +1 Tulip petal & resets ball Split.' },
    { shortZh: '鳥居×1.65+直接開瓣', shortJa: '鳥居×1.65＋花弁開放', shortEn: 'Torii ×1.65 + Open Petal',
      zh: '【風土共鳴】鳥居改為 x1.65，並開 1 層花瓣', ja: '【風土共鳴】厳島鳥居の倍率が ×1.65 に上昇し、即座に花弁が1層開放。', en: 'Resonance: Torii Gate boosts value by ×1.65 (up from ×1.35) & opens +1 petal.' },
    { shortZh: '舞扇+3連擊+金箔飛雪', shortJa: '舞扇+3連鎖＋金箔賞', shortEn: 'Fan +3 Combo + Gold Flakes',
      zh: '【風土共鳴】舞扇再 +3 連擊，場上每個零件 +$8', ja: '【風土共鳴】舞扇ヒットで +3連鎖＆改造パーツ数×$8の金箔賞金。', en: 'Resonance: Fans grant +3 combos & +$8 cash per modded peg on board.' },
    { shortZh: '湯煙浮力強化+球值+$8', shortJa: '湯煙浮力増＋玉価値+$8', shortEn: 'Stronger Steam & +$8 Val',
      zh: '【風土共鳴】蒸氣托得更高，每次幣值 +8', ja: '【風土共鳴】湯煙の浮力が増し、通過毎に玉価値 +$8 育成。', en: 'Resonance: Stronger steam lift & +$8 ball value per steam tick.' },
    { shortZh: '冰鏡95%分身+自帶返魂', shortJa: '氷鏡95%分裂＋返魂付', shortEn: '95% Mirror Clone + Rebirth',
      zh: '【風土共鳴】分出的珠保留 95% 幣值，可免費重射 1 次', ja: '【風土共鳴】氷稜鏡の分身が価値95%継承＆返魂再発射1回付き！', en: 'Resonance: Ice Prism clones keep 95% value & gain 1 Rebirth relaunch.' },
    { shortZh: '太鼓廣域震波+零件充能', shortJa: '太鼓広域波＋充填+1', shortEn: 'Wide Drum +1 Part Charge',
      zh: '【風土共鳴】震波更大、+3 連擊，附近達摩甕與銅鑼 +1 次', ja: '【風土共鳴】祭太鼓の衝撃波が拡大・+3連鎖し、周囲の達磨/ドラを+1充填。', en: 'Resonance: Wider Taiko shockwave (+3 combos) & +1 charge to nearby Jar/Gong.' },
    { shortZh: '雷門雙倍點燈(3擊爆燈)', shortJa: '雷門点灯2倍(3撃発動)', shortEn: '2x Gate Lamps (3 Hits)',
      zh: '【風土共鳴】撞 3 次就放煙火（原本 6 次）', ja: '【風土共鳴】パーツ衝突で雷門提灯が2灯ずつ点灯（3撃で花火爆発）！', en: 'Resonance: Modded hits light 2 Gate lamps at once (triggers every 3 hits).' },
    { shortZh: '霓虹袋+x5+開瓣賞', shortJa: 'ネオン枠+x5＋開花', shortEn: 'Neon Slot +x5 + Petal',
      zh: '【風土共鳴】發光袋口改為 +5，並開 1 層花瓣', ja: '【風土共鳴】ネオン点灯枠への入賞が +x5（通常+x3）＆花弁+1層。', en: 'Resonance: Lit Neon slot awards +x5 (up from +x3) & opens +1 petal.' },
    { shortZh: '造幣×1.45+2連擊震波', shortJa: '造幣×1.45＋2連鎖波', shortEn: 'Mint Gear ×1.45 + Wave',
      zh: '【風土共鳴】金齒輪改為 x1.45，並 +2 連擊', ja: '【風土共鳴】造幣歯車の乗算が ×1.45（通常×1.25）＆ +2連鎖。', en: 'Resonance: Mint Gears boost ball value by ×1.45 (up from ×1.25) & +2 combos.' }
  ];
  // 2026-12-09 使用者拍板：拿掉關卡相性（玩起來像硬加的設定）。各區不再有推薦彈珠與風土共鳴加成，
  // 上面兩張表先留著不用；闖關、對戰、師傅選珠都走這裡，一律回 false。
  function isMarbleSynergy(ch, marbleId) {
    return false;
  }

  const RUN_MUTATORS = [
    { id: 'hot_brass',     name: '滾燙銅釘',   nameJa: '灼熱銅釘',   nameEn: 'Hot Brass',     desc: '全場細銅釘 +$3、彈珠初值 +2',         descJa: '全小銅釘 +$3・玉初値 +2',           descEn: 'Fine pins +$3 cash & +2 base value' },
    { id: 'lucky_wind',    name: '順風和紙',   nameJa: '順風和紙',   nameEn: 'Tailwind',      desc: '重力減弱 8%、開局張開 1 層花瓣',       descJa: '重力8%軽減・開幕花弁 +1層',         descEn: '-8% gravity & +1 starting Tulip petal' },
    { id: 'heavy_tax',     name: '昭和景氣稅', nameJa: '昭和好景気', nameEn: 'Boom & Tax',    desc: '各波帳單 +12%，但所有落袋現金 ×1.30', descJa: '請求額 +12%、入賞獲得現金 ×1.30',   descEn: '+12% wave bills, but +30% pocket cash' },
    { id: 'golden_fever',  name: '黃金幸運夜', nameJa: '黄金幸運夜', nameEn: 'Golden Night',  desc: '每波額外 +1 顆幸運釘，單顆賞金升至 $50', descJa: '各波幸運釘 +1個・賞金 $50 に強化', descEn: '+1 Lucky Peg/wave & $50 Lucky Peg bounty' },
    { id: 'craftsman_day', name: '職人駐店日', nameJa: '職人出勤日', nameEn: 'Master Craft',  desc: '開局多 1 次拔釘並隨機贈 1 個改裝零件', descJa: '開幕釘抜き +1・ランダムパーツ +1',   descEn: '+1 starting pull & +1 random modded part' },
    { id: 'tulip_bloom',   name: '滿開夜櫻潮', nameJa: '満開夜桜',   nameEn: 'Full Bloom',    desc: '開局即張開 2 層大當花瓣，中袋更容易爆發', descJa: '開幕から大当り花弁 2層開放',       descEn: 'Start with 2 Tulip petals open' },
    { id: 'penny_pincher', name: '番付特惠券', nameJa: '番付割引券', nameEn: 'Thrifty Draft', desc: '過波補給重抽費用永遠半價',               descJa: '波間補給の引き直し費用が常に半額',   descEn: 'Wave draft reroll costs 50% less' },
    { id: 'risk_jackpot',  name: '大當豪賭局', nameJa: '大当り勝負', nameEn: 'All-In Center', desc: '左右邊袋倍率 -1（最低 x1），中央大當倍率 +3', descJa: '両端枠倍率 -1（最低1）・中央大当り +3', descEn: 'Edge slots -1 (min 1), Center slot +3' }
  ];

  // 本週名台專用規則：一週一條，效果比平常的變異大，畫面上的標籤與說明沿用變異那一套
  const WEEK_RULES = [
    { id: 'wk_moon', name: '月面台', nameJa: '月面台', nameEn: 'Moon Table', desc: '重力少三成，彈珠飄得久、撞得多', descJa: '重力3割減。玉がゆっくり落ち、よく当たる', descEn: '30% less gravity: balls float longer and hit more', grav: 0.7 },
    { id: 'wk_few', name: '一球入魂', nameJa: '一球入魂', nameEn: 'Make It Count', desc: '每波少 3 顆彈珠，落袋現金 ×1.9', descJa: '各波の玉 -3個、入賞現金 ×1.9', descEn: '3 fewer balls per wave, pockets pay ×1.9', drops: -3, pay: 1.9 },
    { id: 'wk_rain', name: '玉雨', nameJa: '玉の雨', nameEn: 'Ball Rain', desc: '每波多 4 顆彈珠，落袋現金 ×0.8', descJa: '各波の玉 +4個、入賞現金 ×0.8', descEn: '4 extra balls per wave, pockets pay ×0.8', drops: 4, pay: 0.8 },
    { id: 'wk_gold', name: '滿天金釘', nameJa: '満天の金釘', nameEn: 'Lucky Sky', desc: '每波多 5 顆幸運釘，每顆賞金 $80', descJa: '各波の幸運釘 +5個、1つ $80', descEn: '5 extra Lucky Pegs per wave, $80 each', lucky: 5, luckyPay: 80 },
    { id: 'wk_center', name: '只認中袋', nameJa: '中央勝負', nameEn: 'Center or Bust', desc: '左右邊袋固定 ×1，中袋倍率 +6', descJa: '両端の枠は ×1、中央枠は倍率 +6', descEn: 'Edge pockets pay ×1, center pocket +6', center: 6 },
    { id: 'wk_nudge', name: '拍台大會', nameJa: '台叩き大会', nameEn: 'Nudge Fest', desc: '每波多拍 6 次，每拍一次 +$30', descJa: '各波の台叩き +6回、1回ごとに +$30', descEn: '6 extra nudges per wave, +$30 for each one', nudges: 6, nudgePay: 30 },
    { id: 'wk_parts', name: '零件大放送', nameJa: '部品大放出', nameEn: 'Parts Giveaway', desc: '開局多 5 個零件，之後每波再送 2 個', descJa: '開幕パーツ +5個、以降は各波 +2個', descEn: '5 extra parts at the start, 2 more every wave', parts: 5, waveParts: 2 }
  ];
  const WEEK_WAVES = 5;
  const WEEK_BILLS = [650, 1700, 3800, 7200, 12000]; // 不用來判定破產，只給「本波帳單幾成」的補給當基準
  const WEEK_UPS = Object.freeze({ extraDrops: 1, wrenchUses: 1, nudgeCap: 1, draftSlots: 1, tulipBoost: 1 });
  const WEEK_REWARDS = [80, 140, 220];
  // 達標分數用的強弱係數（sim/week-fit.bench.mjs 用自動玩家跑出來的，改盤面或彈珠數值後要重跑）
  // 2026-12-15（分身加值六成、太鼓同珠一次、拍台要代價）：420 組各 10 局，組合誤差 0.120（ln），最大單局 $140,787。
  // tier 是「達標分數 ÷ 預測營收」：0.85 大約是自動玩家四分之三打得到、1.25 是五分之一、2.0 要很好的一局。
  const WEEK_FIT = {
    base: 19060,
    stage: [0.75, 0.96, 0.53, 1.21, 0.36, 1.02, 0.52, 0.82, 0.89, 0.87, 1.62, 0.88, 0.75, 1.05, 0.95,
            1.01, 1.03, 3.19, 0.60, 0.83, 0.83, 0.93, 1.10, 1.31, 1.75, 0.82, 0.92, 1.06, 1.68, 3.74],
    marble: { brass: 0.73, glass: 0.82, iron: 0.88, taichi: 1.02, koban: 1.07, amber: 1.02, jade: 1.19, sakura: 1.17, lucky7: 1.17, shogun: 1.05 },
    rule: { wk_moon: 1.00, wk_few: 0.98, wk_rain: 0.97, wk_gold: 0.99, wk_center: 1.01, wk_nudge: 1.03, wk_parts: 1.03 },
    tier: [0.85, 1.25, 2.0]
  };
  // 台灣時間星期一零點換台。key 是那個星期一的日期，伺服器用同一個算法對
  function weekInfo(ms = Date.now()) {
    const DAY = 864e5, tw = ms + 8 * 36e5;
    const idx = Math.floor((Math.floor(tw / DAY) + 3) / 7); // 1970-01-01 是星期四
    const start = (idx * 7 - 3) * DAY;
    return { idx, key: new Date(start).toISOString().slice(0, 10), endsAt: start + 7 * DAY - 8 * 36e5 };
  }
  function getWeekConfig(ms) {
    const w = weekInfo(ms);
    const rng = makeSeededRng('week-' + w.key);
    const stage = STAGES[(w.idx * 7 + 4) % STAGES.length]; // 30 週內不重複
    const marble = MARBLES[(w.idx * 3 + 1) % MARBLES.length];
    const rule = WEEK_RULES[w.idx % WEEK_RULES.length];
    const pool = RELICS.filter(r => !r.unlockWave).map(r => [rng(), r.id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const f = WEEK_FIT.base * (WEEK_FIT.stage[stage.id] || 1) * (WEEK_FIT.marble[marble.id] || 1) * (WEEK_FIT.rule[rule.id] || 1);
    return { ...w, stage, marble, rule, relics: pool.slice(0, 2), tiers: WEEK_FIT.tier.map(t => Math.max(500, Math.round(f * t / 500) * 500)) };
  }
  // 這週的個人紀錄：換週就歸零（best 最高營收、got 已領到第幾段）
  function weekState() {
    const key = weekInfo().key;
    if (!save.week || typeof save.week !== 'object' || save.week.key !== key) save.week = { key, best: 0, got: 0 };
    return save.week;
  }
  function weekLeftText(endsAt) {
    const h = Math.max(1, Math.ceil((endsAt - Date.now()) / 36e5)), d = Math.floor(h / 24);
    return d > 0 ? L(`剩 ${d} 天 ${h % 24} 小時`, `残り ${d}日${h % 24}時間`, `${d}d ${h % 24}h left`) : L(`剩 ${h} 小時`, `残り ${h}時間`, `${h}h left`);
  }
  function weekNextTier(cash, tiers) { return tiers.find(t => cash < t) || tiers[tiers.length - 1]; }
  function weekGiveParts(inv, n) {
    const keys = ['split', 'gold', 'mult', 'piggy', 'abacus', 'fan'];
    for (let i = 0; i < n; i++) { const k = keys[Math.floor(Math.random() * keys.length)]; inv[k] = (inv[k] || 0) + 1; }
  }

  const ARTIFACT_SETS = [
    {
      id: 'folk',
      name: '西國海風錄', nameJa: '西国海風録', nameEn: 'Western Seas',
      bonusDesc: '每顆珠多值 $3 · 地區機關多給 20%',
      bonusDescJa: '玉の初値 +3・地域からくり現金 +20%',
      bonusDescEn: 'Permanent +3 ball value & +20% gimmick cash',
      pieces: [
        { id: 'art_sakurajima',  stageId: 1,  minScore: 3400,  name: '櫻島熔岩印', nameJa: '桜島溶岩印',   nameEn: 'Sakurajima Seal' },
        { id: 'art_itsukushima', stageId: 6,  minScore: 6200,  name: '嚴島朱漆鈴', nameJa: '厳島朱塗鈴',   nameEn: 'Itsukushima Bell' }
      ]
    },
    {
      id: 'craft',
      name: '職人匠心錄', nameJa: '職人匠心録', nameEn: 'Artisan Craft',
      bonusDesc: '每局開局拔釘 +1 · 開局大當花瓣 +1 層',
      bonusDescJa: '毎局開幕釘抜き +1・大当り花弁 +1層',
      bonusDescEn: '+1 starting pull & +1 opening Tulip petal',
      pieces: [
        { id: 'art_naruto',      stageId: 4,  minScore: 5000,  name: '鳴門漩渦貝', nameJa: '鳴門渦潮貝',   nameEn: 'Naruto Spiral Shell' },
        { id: 'art_gion',        stageId: 10, minScore: 9000,  name: '祇園金箔扇', nameJa: '祇園金箔扇',   nameEn: 'Gion Gold Fan' },
        { id: 'art_hakone',      stageId: 14, minScore: 18500, name: '箱根寄木箱', nameJa: '箱根寄木小箱', nameEn: 'Hakone Parquet Box' }
      ]
    },
    {
      id: 'imperial', half: 2, // 湊到 2 件先給第一項加成，全齊才給第二項；2026-12-15 四件都提早，第 25 關就能集齊
      name: '北國・帝都秘寶錄', nameJa: '北国・帝都秘宝録', nameEn: 'Northern & Imperial',
      bonusDesc: '每波首次重抽補給免費 · 過關金錠獎勵 +15%',
      bonusDescJa: '各波初回引き直し無料・クリア金塊 +15%',
      bonusDescEn: '1st draft reroll/wave free & +15% stage ingots',
      pieces: [
        { id: 'art_ezochi',      stageId: 15, minScore: 14500, name: '蝦夷冰結晶', nameJa: '蝦夷氷晶',     nameEn: 'Ezo Ice Prism' },
        { id: 'art_shitamachi',  stageId: 18, minScore: 17000, name: '下町懷中錶', nameJa: '下町懐中時計', nameEn: 'Shitamachi Pocket Watch' },
        { id: 'art_asakusa',     stageId: 21, minScore: 31000, name: '淺草雷門燈', nameJa: '浅草雷門提灯', nameEn: 'Asakusa Lantern' },
        { id: 'art_ginza',       stageId: 24, minScore: 45000, name: '銀座純金幣', nameJa: '銀座純金貨',   nameEn: 'Ginza Gold Sovereign' }
      ]
    }
  ];
  function hasArtifactSet(setId) {
    if (run && run.mode === 'weekly') return false; // 本週名台比同一套條件，名物加成不算
    const s = ARTIFACT_SETS.find(x => x.id === setId);
    return !!(s && s.pieces.every(p => (save.artifacts || []).includes(p.id)));
  }
  function hasArtifactHalf(setId) {
    if (run && run.mode === 'weekly') return false;
    const s = ARTIFACT_SETS.find(x => x.id === setId);
    return !!(s && s.half && s.pieces.filter(p => (save.artifacts || []).includes(p.id)).length >= s.half);
  }
  // 名物換過關卡：新的那一關早就打過、分數也夠的，直接補給。回傳補了幾件
  function grantMissedArtifacts() {
    if (!Array.isArray(save.artifacts)) save.artifacts = [];
    const miss = ARTIFACT_SETS.flatMap(s => s.pieces).filter(p => !save.artifacts.includes(p.id) && save.clearedStages.includes(p.stageId) && (save.bestScores[p.stageId] || 0) >= p.minScore);
    miss.forEach(p => save.artifacts.push(p.id));
    return miss.length;
  }
  function getStageArtifact(stageId) {
    for (const setObj of ARTIFACT_SETS) {
      const found = setObj.pieces.find(p => p.stageId === stageId);
      if (found) return { set: setObj, piece: found };
    }
    return null;
  }

  let pendingLoanerMarbleId = null;

  const MARBLES = [
    { id: 'brass',  name: '開元方孔錢', nameJa: '開元通宝玉',   nameEn: 'Brass Coin',   price: 0,   baseCol: '#c9973b', hiCol: '#f5dc8c', r: 12,   baseVal: 11, bounce: 0.80, hitBonus: 0, splitChance: 0,    slotAdd: 0, gravScale: 1,    tag: '均衡改裝', tagJa: '改造特化',     tagEn: 'Modder',        hook: '改裝高手', hookJa: '改造職人', hookEn: 'Part Master', chips: [['每件幣值', '部品ごと価値', 'Value per part', '+2']], stat: '每波拔釘 +1 · 每裝 1 個零件，初值 +2', statJa: '各波の釘抜き +1・部品1個ごとに初値 +2', statEn: '+1 pull per wave · +2 base value per part' },
    { id: 'glass',  name: '昭和紅白玉', nameJa: '昭和紅白玉',   nameEn: 'Showa Glass',  price: 140, baseCol: '#a82b24', hiCol: '#f7ebd2', r: 10.5, baseVal: 10, bounce: 0.97, hitBonus: 0, splitChance: 0,    slotAdd: 0, gravScale: 1, payMult: 0.77,    tag: '高彈連擊', tagJa: '高反発連鎖',   tagEn: 'Bounce',        hook: '越彈越狂', hookJa: '跳ね放題', hookEn: 'Combo Crazy', chips: [['12 連擊', '12連鎖', '12 combos', 'x1.35']], stat: '每 4 連擊：彈高、幣值 x1.1（最多 3 次） · 滿 12 連擊：落袋 x1.35', statJa: '4連鎖ごと：上昇＆価値 x1.1（最大3回）・12連鎖以上：入賞 x1.35', statEn: 'Every 4 combos: lift & x1.1 value (max 3) · 12+ combos: pockets x1.35' },
    { id: 'iron',   name: '重磅黑鐵丸', nameJa: '重砲黒鉄丸',   nameEn: 'Heavy Iron',   price: 220, baseCol: '#3f444a', hiCol: '#9aa1ab', r: 14,   baseVal: 13, bounce: 0.68, hitBonus: 0, splitChance: 0,    slotAdd: 0, gravScale: 1.18, tag: '重壓破風', tagJa: '重砲耐風',     tagEn: 'Crusher',       hook: '重砲破釘', hookJa: '重砲粉砕', hookEn: 'Peg Crusher', chips: [['大銅釘賞金', '大銅釘賞金', 'Big peg cash', 'x3']], stat: '不怕風雪 · 大銅釘賞金 x3 · 撞大銅釘或零件，幣值 +6', statJa: '風雪無効・大銅釘の賞金 x3・大銅釘か部品で玉価値 +6', statEn: 'Immune to wind · Big pegs pay x3 · +6 value per big peg or part' },
    { id: 'taichi', name: '陰陽雙核珠', nameJa: '陰陽双核玉',   nameEn: 'Taichi Twin',  price: 380, baseCol: '#1f5e63', hiCol: '#f3e6cb', r: 11,   baseVal: 11, bounce: 0.82, hitBonus: 0, splitChance: 0.35, slotAdd: 0, gravScale: 1, payMult: 1.25,    tag: '人海分裂', tagJa: '分裂人海',     tagEn: 'Swarm',         hook: '一發雙珠', hookJa: '一発二玉', hookEn: 'Double Shot', chips: [['雙發機率', '二玉確率', 'Chance', '35%']], stat: '35% 一次射 2 顆（第 2 顆 65% 初值） · 撞風車多分 1 顆', statJa: '35%で2玉発射（2玉目は初値65%）・風車で分身 +1', statEn: '35% to launch 2 balls (2nd at 65%) · +1 ball from pinwheels' },
    { id: 'koban',  name: '慶長小判珠', nameJa: '慶長小判玉',   nameEn: 'Koban Gold',   price: 620, baseCol: '#deb02c', hiCol: '#fff0a3', r: 12,   baseVal: 11, bounce: 0.80, hitBonus: 3, splitChance: 0,    slotAdd: 0, gravScale: 1, payMult: 1.3,    tag: '零件印鈔', tagJa: 'パーツ直稼ぎ', tagEn: 'Cash Engine',   hook: '撞件噴錢', hookJa: '現金直撃', hookEn: 'Cash Splash', chips: [['每撞零件', '部品ごと', 'Per part hit', '+$30']], stat: '撞到零件立刻 +$30（★2 兩倍、★3 三倍）', statJa: '部品に当たると即 +$30（★2は2倍、★3は3倍）', statEn: '+$30 cash per part hit (x2 at ★2, x3 at ★3)' },
    { id: 'amber',  name: '琥珀松脂珠', nameJa: '琥珀松脂玉',   nameEn: 'Amber Resin',  price: 950, baseCol: '#c76d1d', hiCol: '#ffe29a', r: 12,   baseVal: 11, bounce: 0.82, hitBonus: 0, splitChance: 0,    slotAdd: 0, gravScale: 0.93, payMult: 1.05, tag: '細釘養球', tagJa: '小釘育成',     tagEn: 'Pin Scaler',    hook: '細釘養珠', hookJa: '小釘育ち', hookEn: 'Pin Grinder', chips: [['細釘幣值', '小銅釘価値', 'Value per pin', '+8']], stat: '撞細銅釘：幣值 +8 · 另有 35% 機率 +$20', statJa: '小銅釘：玉価値 +8・35%で +$20', statEn: 'Fine pins: +8 value · 35% chance of +$20' },
    { id: 'jade',   name: '古渡翠玉珠', nameJa: '古渡翡翠玉',   nameEn: 'Antique Jade', price: 1400, baseCol: '#1c5e48', hiCol: '#98d6be', r: 12,   baseVal: 12, bounce: 0.80, hitBonus: 0, splitChance: 0,    slotAdd: 3, gravScale: 1, payMult: 1.3,    tag: '全袋穩賺', tagJa: '全袋強化',     tagEn: 'Slot Master',   hook: '袋袋加碼', hookJa: '全袋増額', hookEn: 'Every Pocket', chips: [['全袋倍率', '全袋倍率', 'All pockets', '+3']], stat: '全部底袋倍率 +3 · 落邊袋 45% 開花瓣', statJa: '全ポケット倍率 +3・端の入賞45%で開花', statEn: '+3 on every pocket · 45% petal from edge pockets' },
    { id: 'sakura', name: '夜櫻硝子玉', nameJa: '夜桜硝子玉',   nameEn: 'Yozakura',     price: 2000, baseCol: '#b84b68', hiCol: '#ffe6ec', r: 11,   baseVal: 11, bounce: 0.86, hitBonus: 0, splitChance: 0,    slotAdd: 0, gravScale: 0.82, payMult: 1.35, tag: '花瓣爆發', tagJa: '花弁爆発',     tagEn: 'Tulip Burst',   hook: '花開爆賞', hookJa: '満開大当', hookEn: 'Full Bloom', chips: [['開花進袋', '開花入賞', 'In bloom', 'x1.65']], stat: '花瓣開著時落袋 x1.65 · 50% 不消耗花瓣', statJa: '開花中の入賞 x1.65・50%で花弁を消費しない', statEn: 'Pockets x1.65 while petals are open · 50% to keep the petal' },
    { id: 'lucky7', name: '七福赤金珠', nameJa: '七福赤金玉',   nameEn: 'Lucky Seven',  price: 2800, baseCol: '#9e1f1b', hiCol: '#fde047', r: 12,   baseVal: 12, bounce: 0.83, hitBonus: 0, splitChance: 0,    slotAdd: 0, gravScale: 1, payMult: 1.55,    tag: '七連暴擊', tagJa: '七連鎖爆撃',   tagEn: 'Lucky 7',       hook: '七連大賞', hookJa: '七連大賞', hookEn: 'Lucky Sevens', chips: [['每 7 連擊', '7連鎖ごと', 'Every 7 combos', '+$77']], stat: '每 7 連擊：+$77 · 同時幣值 x1.35', statJa: '7連鎖ごと：+$77・玉価値も x1.35', statEn: 'Every 7 combos: +$77 · Also x1.35 value' },
    { id: 'shogun', name: '天下布武印', nameJa: '天下布武印',   nameEn: 'Shogun Seal',  price: 3800, baseCol: '#241c24', hiCol: '#f0d078', r: 12.5, baseVal: 10, bounce: 0.82, hitBonus: 0, splitChance: 0,    slotAdd: 0, gravScale: 1, payMult: 1.5, mainPay: 1.55,    tag: '御守大成', tagJa: '縁起物特化',   tagEn: 'Relic Scaling', hook: '御守加持', hookJa: '縁起全開', hookEn: 'Relic Power', chips: [['每級幣值', 'Lvごと価値', 'Value per Lv', '+6']], stat: '開局送 1 個御守 · 御守每 1 級，初值 +6 · 補給重抽半價', statJa: '開幕に縁起物 +1・縁起物1Lvごとに初値 +6・引き直し半額', statEn: 'Start with 1 relic · +6 base per relic level · Half-price rerolls' }
  ];

  // 儲值回饋限定彈珠：闖關、無盡、每日番付、對戰都能用。用的是通用欄位（初值、每擊加值、底袋倍率、雙發機率），沒有專屬機關
  const GIFT_MARBLES = [
    { id: 'kinshachi', gift: true, name: '金鯱鎏金珠', nameJa: '金鯱鍍金玉', nameEn: 'Golden Shachi', price: 0, baseCol: '#d9a520', hiCol: '#fff6c9', r: 12, baseVal: 14, bounce: 0.84, hitBonus: 2, splitChance: 0, slotAdd: 2, gravScale: 1, payMult: 1.5, mainPay: 2.25, tag: '全能鎏金', tagJa: '万能鍍金', tagEn: 'All-Rounder', hook: '撞袋雙賺', hookJa: '両取り', hookEn: 'Double Earner', chips: [['撞擊', '衝突', 'Hit', '+$2'], ['袋口', '入賞', 'Pocket', '+2']], stat: '初值 14 · 每次撞擊多 +$2 · 全底袋倍率 +2', statJa: '初値14・衝突ごとに +$2・全ポケット倍率 +2', statEn: 'Base 14 · +$2 per hit · +2 all slots' },
    { id: 'goyo', gift: true, name: '御用葵紋珠', nameJa: '御用葵紋玉', nameEn: 'Shogunate Crest', price: 0, baseCol: '#2a1a4a', hiCol: '#f5dc8c', r: 12, baseVal: 16, bounce: 0.84, hitBonus: 4, splitChance: 0.25, slotAdd: 3, gravScale: 1, payMult: 1.3, mainPay: 2.15, tag: '御用無雙', tagJa: '御用無双', tagEn: 'Peerless', hook: '三招齊發', hookJa: '三拍子', hookEn: 'Triple Threat', chips: [['撞擊', '衝突', 'Hit', '+$4'], ['袋口', '入賞', 'Pocket', '+3'], ['雙珠', '二玉', '2 balls', '25%']], stat: '初值 16 · 每次撞擊多 +$4 · 全底袋倍率 +3 · 25% 雙珠齊發', statJa: '初値16・衝突ごとに +$4・全ポケット倍率 +3・25%で二玉発射', statEn: 'Base 16 · +$4 per hit · +3 all slots · 25% twin-launch' }
  ];
  // ---- 主線御守（2026-12-13 使用者拍板：強力御守是給主線用的，不進對戰）----
  // 累計好禮拿到就永久擁有，主線闖關開局自動帶上；對戰、無盡、每日番付都不帶（那三個有排名）。伺服器項目名 relic:<id>
  const MAIN_CHARMS = {
    banner: { zh: '開張旗', ja: '開店旗', en: 'Opening Banner', val: 2, spend: 150,
      tip: ['第一顆先養大再進袋，賺得最多。', '最初の一玉を育ててから入賞させるのがコツ。', 'Grow your first ball before it lands.'],
      desc: v => [`每波第一顆有進帳的珠，進帳 x${v}`, `各波で最初に入賞した玉の収入 x${v}`, `The first paying ball each wave earns x${v}`] },
    pouch: { zh: '添玉囊', ja: '添え玉袋', en: 'Spare Pouch', val: 1, spend: 450,
      tip: ['多一顆珠就多一次機會，每一關都用得到。', '一玉増えるだけで、どの台でも余裕が出る。', 'One more ball is one more chance on every table.'],
      desc: v => [`每波多 ${v} 顆珠`, `各波の玉数 +${v}`, `+${v} ball every wave`] },
    hammer: { zh: '奪印鎚', ja: '奪印槌', en: 'Seal Hammer', val: 2, spend: 2500,
      tip: ['零件越早升星，後面幾波賺得越多。', '早く星を上げるほど後の波で稼げる。', 'Earlier stars pay off every later wave.'],
      desc: v => [`每波前 ${v} 次撞到零件，該零件當場 +1 星（最高 ★3）`, `各波で最初の ${v} 回、当たったパーツが即 +1星（最大★3）`, `First ${v} part hits each wave give that part +1 star (max ★3)`] },
    bulwark: { zh: '鐵壁柵', ja: '鉄壁柵', en: 'Iron Bulwark', val: 2, spend: 4400,
      tip: ['手氣差的珠不會白白浪費，帳單緊的關卡最有感。', '外れ玉が無駄にならず、請求の厳しい台で頼れる。', 'Bad drops are not wasted; shines on tight bills.'],
      desc: v => [`每波有 ${v} 次，珠落入最低倍或封鎖袋時免費彈回重射`, `各波 ${v} 回、最低倍率・封鎖袋に落ちた玉を無料で再発射`, `${v} times per wave, a ball in the worst or locked pocket relaunches free`] },
    rake: { zh: '金運熊手', ja: '金運熊手', en: 'Golden Rake', val: { mult: 1.6, cash: 100 }, spend: 8000,
      tip: ['瞄準中央大當的打法，一進袋就翻一截。', '中央の大当りを狙う人ほど強い。', 'Aim for the center jackpot and cash in.'],
      desc: v => [`落入中央大當袋時進帳 x${v.mult}，再加 $${v.cash}`, `中央の大当り袋で収入 x${v.mult}、さらに +$${v.cash}`, `Center jackpot pays x${v.mult}, plus $${v.cash}`] }
  };
  function mainCharmsOwned() { if (!Array.isArray(save.mainCharms)) save.mainCharms = []; return save.mainCharms; }
  // 這一局有帶就回傳效果值，沒帶回傳 null
  function mainCharmVal(id) { return run && run.mainCharms && run.mainCharms.includes(id) ? MAIN_CHARMS[id].val : null; }
  function marbleById(id) { return MARBLES.find(m => m.id === id) || GIFT_MARBLES.find(m => m.id === id); }

  // ---- 彈珠研磨（2026-12-13 使用者拍板：從 0 級開始、最多 3 級，用在主線闖關）----
  // Lv.1、Lv.2 是小補；Lv.3 很貴，但一次把初值、每擊加給、底袋倍率和落袋幣值全部拉上去
  const MARBLE_LV_MAX = 3;
  const MARBLE_LV_BONUS = [
    { baseVal: 0, hitBonus: 0, slotAdd: 0, valMult: 1 },
    { baseVal: 2, hitBonus: 1, slotAdd: 0, valMult: 1.05 },
    { baseVal: 5, hitBonus: 2, slotAdd: 1, valMult: 1.12 },
    { baseVal: 13, hitBonus: 5, slotAdd: 3, valMult: 1.4 }
  ];
  function clampMarbleLv(v) { return Math.max(0, Math.min(MARBLE_LV_MAX, Math.floor(Number(v) || 0))); }
  function marbleLv(id) { return clampMarbleLv((save.marbleLv || {})[id]); }
  // 升到 toLv 要幾顆金錠：Lv.3 是 Lv.2 的三倍以上
  function marbleUpCost(m, toLv) {
    // 研磨加成每顆都一樣，便宜珠子以前研磨也便宜（陰陽珠升三級 1,760 錠），底價至少照 1,200 算
    const base = Math.max(1200, m.gift ? 1200 : (m.price || 0));
    if (toLv <= 1) return Math.round(base * 0.25) + 80;
    if (toLv === 2) return Math.round(base * 0.6) + 200;
    return Math.round(base * 2) + 1000;
  }
  // 回傳「已經把研磨等級算進去」的彈珠副本，原始資料表不動
  function tunedMarble(m, lvOverride) {
    if (!m) return m;
    const lv = lvOverride == null ? marbleLv(m.id) : clampMarbleLv(lvOverride);
    const b = MARBLE_LV_BONUS[lv];
    return {
      ...m,
      lv,
      baseVal: m.baseVal + b.baseVal,
      hitBonus: (m.hitBonus || 0) + b.hitBonus,
      slotAdd: (m.slotAdd || 0) + b.slotAdd,
      valMult: b.valMult
    };
  }

  // ---- 魂（2026-12-15 使用者拍板）：彈珠磨滿三級、又用它打完 10 局，就得到它的魂，收在魂匣，裝到別顆珠上；越高級的珠魂格越多 ----
  // 每個模式都生效（2026-12-16 使用者拍板；研磨仍只限主線）。數字是本命的三到五成；mul＝倍率魂，一顆珠只能裝一個
  const SOUL_SLOTS = { brass: 1, glass: 1, iron: 1, taichi: 1, koban: 2, amber: 2, jade: 2, sakura: 2, lucky7: 3, shogun: 3, kinshachi: 3, goyo: 4 };
  const SOULS = {
    glass:  { name: '紅白魂', nameJa: '紅白の魂', nameEn: 'Glass Soul', fx: ['12 連擊', '12連鎖', '12 combos', 'x1.15'], col: '#ff8a70', ink: '#a82b24', mul: 1, val: 1.15 },
    iron:   { name: '黑鐵魂', nameJa: '黒鉄の魂', nameEn: 'Iron Soul', fx: ['大銅釘幣值', '大銅釘価値', 'Big peg value', '+2'], col: '#a9bdd6', ink: '#3f444a', val: 2 },
    taichi: { name: '陰陽魂', nameJa: '陰陽の魂', nameEn: 'Twin Soul', fx: ['雙發', '二玉発射', 'Double shot', '15%'], col: '#7fe0dc', ink: '#1f5e63', val: 0.15 },
    koban:  { name: '小判魂', nameJa: '小判の魂', nameEn: 'Koban Soul', fx: ['每撞零件', '部品ごと', 'Per part hit', '+$12'], col: '#ffd75e', ink: '#9a6a10', val: 12 },
    amber:  { name: '琥珀魂', nameJa: '琥珀の魂', nameEn: 'Amber Soul', fx: ['細釘幣值', '小銅釘価値', 'Fine pin value', '+3'], col: '#ffa64d', ink: '#b0560f', val: 3 },
    jade:   { name: '翠玉魂', nameJa: '翡翠の魂', nameEn: 'Jade Soul', fx: ['全袋倍率', '全袋倍率', 'All pockets', '+1'], col: '#7fe5ae', ink: '#1c5e48', val: 1 },
    sakura: { name: '夜櫻魂', nameJa: '夜桜の魂', nameEn: 'Sakura Soul', fx: ['開花進袋', '開花入賞', 'In bloom', 'x1.25'], col: '#ff9dbb', ink: '#b84b68', mul: 1, val: 1.25 },
    lucky7: { name: '七福魂', nameJa: '七福の魂', nameEn: 'Lucky Soul', fx: ['每 7 連擊', '7連鎖ごと', 'Every 7 combos', '+$35'], col: '#ff7a3c', ink: '#9e1f1b', val: 35 }
  };
  const SOUL_USES = 10;
  const marbleUses = id => Math.max(0, Math.floor(Number((save.marbleUses || {})[id]) || 0));
  const soulOwned = id => !!SOULS[id] && (save.unlockedMarbles || []).includes(id) && marbleLv(id) >= MARBLE_LV_MAX && marbleUses(id) >= SOUL_USES;
  // 這顆珠裝了哪些魂。存檔怎麼壞都只回傳合規的：有拿到、不是自己的魂、不重複、倍率魂一個、不超過魂格
  function soulFit(mid) {
    return featureOn('soul') ? soulClean(mid, (save.marbleSouls || {})[mid], soulOwned) : [];
  }
  function soulClean(mid, raw, has) {
    const out = [];
    if (Array.isArray(raw)) raw.forEach(id => {
      if (out.length >= (SOUL_SLOTS[mid] || 0) || id === mid || out.includes(id) || !Object.keys(SOULS).includes(id) || !has(id)) return;
      if (SOULS[id].mul && out.some(x => SOULS[x].mul)) return;
      out.push(id);
    });
    return out;
  }
  // 點魂匣裡的魂：裝上／拿下。回傳 'on'、'swap'（換掉另一個倍率魂）、'off'、'self'、'full'、'locked'
  function soulToggle(mid, id) {
    if (!soulOwned(id)) return 'locked';
    if (id === mid) return 'self';
    const f = soulFit(mid), at = f.indexOf(id), old = SOULS[id].mul ? f.findIndex(x => SOULS[x].mul) : -1;
    let res = 'on';
    if (at >= 0) { f.splice(at, 1); res = 'off'; }
    else if (old >= 0) { f[old] = id; res = 'swap'; }
    else if (f.length >= (SOUL_SLOTS[mid] || 0)) return 'full';
    else f.push(id);
    save.marbleSouls = { ...(save.marbleSouls || {}), [mid]: f };
    persist();
    return res;
  }
  // 開局用：把裝著的魂算進這顆珠（通用欄位直接加，其餘在撞擊／落袋時看 m.souls）
  function souledMarble(m, souls = soulFit(m.id)) {
    if (!souls.length) return m;
    return { ...m, souls, slotAdd: (m.slotAdd || 0) + (souls.includes('jade') ? SOULS.jade.val : 0), splitChance: (m.splitChance || 0) + (souls.includes('taichi') ? SOULS.taichi.val : 0) };
  }
  const hasSoul = (m, id) => !!m.souls && m.souls.includes(id);

  const THEMES = [
    { id: 'showa',   name: '昭和喫茶木台',   nameJa: '昭和喫茶木台',     nameEn: 'Showa Kissaten', price: 0,   woodHi: '#6e3f24', woodLo: '#361c0f', board: '#ecd9b7', boardDark: '#d6be92', ray: 'rgba(184, 51, 42, 0.08)',  rail: '#7d4120', pegBasic: '#c9973b', trail: 'rgba(168, 43, 36, 0.28)',  darkText: false, desc: '胡桃木紋框配米黃漆底與朝日放射紋。', descJa: '胡桃木枠に生成り漆盤面と朝日の放射紋。', descEn: 'Walnut frame with cream lacquer & rising sun rays.' },
    { id: 'ginza',   name: '銀座翡翠俱樂部', nameJa: '銀座翡翠クラブ',   nameEn: 'Ginza Emerald',  price: 90,  woodHi: '#54261d', woodLo: '#2b100b', board: '#1c4736', boardDark: '#123024', ray: 'rgba(240, 208, 120, 0.07)', rail: '#b5842e', pegBasic: '#e6c267', trail: 'rgba(240, 208, 120, 0.34)', darkText: true,  desc: '紅木外框搭配銀座深綠絨布與金線。', descJa: '紅木外枠に深緑ベルベットと金糸の銀座仕様。', descEn: 'Mahogany frame with deep emerald felt & gold trim.' },
    { id: 'asakusa', name: '淺草浮世群青',   nameJa: '浅草浮世群青',     nameEn: 'Asakusa Indigo', price: 120, woodHi: '#8a231c', woodLo: '#4f110c', board: '#1b314a', boardDark: '#112033', ray: 'rgba(243, 230, 203, 0.07)', rail: '#c9973b', pegBasic: '#f0cc75', trail: 'rgba(243, 230, 203, 0.3)',  darkText: true,  desc: '朱漆邊框與群青藍夜空和紙盤面。', descJa: '朱漆外枠に群青色の夜空和紙盤面。', descEn: 'Vermilion lacquer with Prussian indigo washi board.' },
    { id: 'teito',   name: '帝都黑鐵機關',   nameJa: '帝都黒鉄機関',     nameEn: 'Teito Ironwork', price: 140, woodHi: '#343940', woodLo: '#1a1d21', board: '#d6ccb8', boardDark: '#bfb299', ray: 'rgba(28, 21, 16, 0.06)',   rail: '#a84f27', pegBasic: '#a84f27', trail: 'rgba(168, 79, 39, 0.3)',   darkText: false, desc: '鑄鐵蒸氣機殼與紅銅鉚釘齒輪軌。', descJa: '鋳鉄蒸気筐体に赤銅リベットと歯車レール。', descEn: 'Cast-iron steam chassis with copper rivets.' },
    { id: 'kyoto',   name: '京都祇園朱金',   nameJa: '京都祇園朱金',     nameEn: 'Kyoto Gion',     price: 180, woodHi: '#7a1c17', woodLo: '#3d0b08', board: '#f2e0bd', boardDark: '#dec08e', ray: 'rgba(168, 43, 36, 0.1)',   rail: '#a82b24', pegBasic: '#d4a23c', trail: 'rgba(168, 43, 36, 0.34)',  darkText: false, desc: '朱紅大社塗裝配金箔漆面與扇紋。', descJa: '朱塗りの大社仕上げに金箔漆面と扇紋。', descEn: 'Shrine vermilion lacquer with gold leaf & fans.' },
    { id: 'onsen',   name: '熱海溫泉檜木',   nameJa: '熱海温泉檜木',     nameEn: 'Atami Hinoki',   price: 220, woodHi: '#876038', woodLo: '#4f341b', board: '#233b3b', boardDark: '#142626', ray: 'rgba(152, 214, 190, 0.08)', rail: '#c9973b', pegBasic: '#98d6be', trail: 'rgba(152, 214, 190, 0.32)', darkText: true,  desc: '檜木湯屋枠配碧玉青瓷深夜湯池。', descJa: '檜の湯屋枠に青磁色の深夜湯池盤面。', descEn: 'Hinoki cypress frame with celadon night-bath board.' }
  ];

  const UPGRADES = [
    { id: 'wrenchUses',    name: '拔釘巧手',   nameJa: '釘抜き名人',   nameEn: 'Master Puller',  max: 2, baseCost: 500, desc: '細釘也能拔：每波 1 根，2 級 2 根，不用拔釘次數，下一波長回來', descJa: '小釘も抜ける：各波1本、Lv2で2本。釘抜き回数は使わず、次の波で元に戻る', descEn: 'Pull fine pins too: 1 per wave, 2 at Lv2. Costs no pulls; they return next wave' },
    { id: 'tulipBoost',    name: '花瓣擴孔',   nameJa: '花弁拡幅',     nameEn: 'Wide Tulip',     max: 3, baseCost: 180, desc: '大當花瓣張開幅度加寬攔球，穿環多開層數且大當 +1 倍', descJa: '大当り花弁の開きを広げ、大当り倍率 +1', descEn: 'Wider center tulip petals & +1 jackpot multiplier' },
    { id: 'nudgeCap',      name: '拍中大當',   nameJa: '揺らし大当り', nameEn: 'Nudge Jackpot',  max: 3, baseCost: 130, desc: '拍台後 1.5 秒內進正中央，倍率再 +4／+7／+10；每級每波多拍 1 次', descJa: '台揺らしから1.5秒以内に中央へ入ると倍率 +4／+7／+10。Lvごとに揺らし +1回', descEn: 'Land center within 1.5s of a nudge for +4 / +7 / +10 multiplier; +1 nudge per wave per level' },
    { id: 'edgeSpring',    name: '邊溝護簧',   nameJa: '端溝ガード',   nameEn: 'Edge Bumpers',   max: 2, baseCost: 210, desc: '每波左右外側邊袋架設護簧（每級1次），落入邊溝彈回重打', descJa: '左右端ポケットに保護バネを設置（各Lv1回跳ね返し）', descEn: 'Install edge-pocket rescue springs (1 bounce/Lv)' },
    { id: 'starForge',     name: '同款配對',   nameJa: '同種ペア支給', nameEn: 'Paired Kit',     max: 2, baseCost: 220, desc: '開局手頭零件保底成對同款（Lv1一對、Lv2兩對可直升二星）', descJa: '開幕パーツが同種ペア保証（Lv2で二組★2直結）', descEn: 'Guarantees matching starter part pairs for ★2' },
    { id: 'draftSlots',    name: '雙倍金札',   nameJa: '二倍の金札',   nameEn: 'Golden Cards',   max: 2, baseCost: 250, desc: '過波補給變 4 張，其中 1 張是金札，拿到的份量加倍；2 級有 2 張金札，每波首次重抽免費', descJa: '補給が4枚になり、1枚は中身2倍の金札。Lv2は金札2枚＋各波初回の引き直し無料', descEn: '4 draft cards, 1 golden with double contents; Lv2: 2 golden and the first reroll each wave is free' },
    { id: 'extraDrops',    name: '珠匣擴容',   nameJa: '玉箱増量',     nameEn: 'Extra Marbles',  max: 3, baseCost: 160, desc: '每波多配發 1 枚彈珠，增加蓄力試探與觸發機關容錯', descJa: '各波の配給玉 +1個、試行回数と安定性向上', descEn: '+1 marble per wave' },
    { id: 'startRelic',    name: '開局御守',   nameJa: '開幕お守り',   nameEn: 'Starter Relic',  max: 2, baseCost: 340, desc: '進局隨機攜帶緣起物御守入場（每級 +1 枚），開局確立流派', descJa: '開始時にランダムな縁起物を1つ所持（Lvごと+1）', descEn: 'Start each run with +1 random relic per level' },
    { id: 'linkReach',     name: '注連繩加長', nameJa: '注連縄のばし', nameEn: 'Longer Ropes',   max: 2, baseCost: 250, desc: '零件離遠一點也能牽繩，每關多 3／6 處', descJa: '離れた部品にも縄が届く：各台で +3か所、+6か所', descEn: 'Ropes reach farther: 3, then 6 more spots on every table' },
    { id: 'tulipOpening',  name: '花見先開',   nameJa: '花見先開き',   nameEn: 'Pre-Open Tulip', max: 2, baseCost: 190, desc: '每波開局預先張開 1 層（Lv2 為 2 層）中央大當花瓣', descJa: '各波開始時に大当り花弁が1枚（Lv2で2枚）開放', descEn: 'Start each wave with 1 (Lv2: 2) tulip petals open' },
    { id: 'doubleDraft',   name: '一次拿兩張', nameJa: '二枚取り',     nameEn: 'Double Pick',    max: 2, baseCost: 250, desc: '每局第 1 次過波補給可以拿 2 張；2 級是前 2 次都可以', descJa: '各回、最初の補給で2枚もらえる。Lv2は最初の2回', descEn: 'Take 2 cards from your first wave draft each run; Lv2: first two drafts' },
    { id: 'lossRefund',    name: '落敗退票',   nameJa: '敗退払戻',     nameEn: 'Loss Refund',    max: 3, baseCost: 200, desc: '闖關沒過時，門票至少退回 60%、70%、80%', descJa: '突破失敗時、入場料を最低 60%・70%・80% 返金', descEn: 'Fail a stage and get at least 60%, 70%, 80% of the fee back' }
  ];

  // ===== 齒輪改造圖示：48 格座標，白圓底畫各項改造的道具 =====
  function drawUpgradeIcon(cv, id) {
    const c = cv.getContext('2d');
    const s = cv.width / 48;
    c.setTransform(s, 0, 0, s, 0, 0);
    c.clearRect(0, 0, 48, 48);
    const RED = '#a82b24', GOLD = '#c9973b', GOLD_HI = '#f5dc8c', PAPER = '#fff8ea', JADE = '#1c5e48', STEEL = '#8b929a', BLUE = '#24508f';
    // 圓底（外圈的齒由牆上的大齒輪畫）
    c.beginPath(); c.arc(24, 24, 22.6, 0, Math.PI * 2);
    c.fillStyle = PAPER; c.fill();
    c.lineWidth = 1.6; c.strokeStyle = '#160e0a'; c.stroke();
    // 中間道具（畫在 0.68 倍的小框裡）
    c.save();
    c.translate(24, 24); c.scale(0.68, 0.68); c.translate(-24, -24);
    c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK;
    const fs = () => { c.fill(); c.stroke(); };
    const ball = (x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col || '#d8dde2'; fs(); c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); };
    const tulip = (open) => {
      c.beginPath(); c.moveTo(24, 26); c.lineTo(24, 42); c.strokeStyle = JADE; c.stroke(); c.strokeStyle = INK;
      c.beginPath(); c.fillStyle = JADE; c.ellipse(18, 37, 5, 2.4, -0.5, 0, Math.PI * 2); fs();
      const sp = open ? 9 : 4;
      c.fillStyle = RED;
      c.beginPath(); c.moveTo(24, 28); c.quadraticCurveTo(24 - sp - 6, 22, 24 - sp, 10); c.quadraticCurveTo(21, 16, 24, 28); fs();
      c.beginPath(); c.moveTo(24, 28); c.quadraticCurveTo(24 + sp + 6, 22, 24 + sp, 10); c.quadraticCurveTo(27, 16, 24, 28); fs();
      c.beginPath(); c.moveTo(24, 28); c.quadraticCurveTo(19, 18, 24, 9); c.quadraticCurveTo(29, 18, 24, 28); c.fillStyle = '#d4543f'; fs();
    };
    if (id === 'wrenchUses') {
      // 釘子被拔起：釘＋拔釘鉗
      c.beginPath(); c.moveTo(14, 42); c.lineTo(34, 42); c.stroke();
      c.beginPath(); c.fillStyle = STEEL; c.rect(22.5, 18, 3, 20); fs();
      c.beginPath(); c.ellipse(24, 18, 6, 2.2, 0, 0, Math.PI * 2); fs();
      c.beginPath(); c.fillStyle = RED; c.moveTo(11, 6); c.lineTo(17, 6); c.lineTo(26, 14); c.lineTo(22, 17); c.closePath(); fs();
      c.beginPath(); c.fillStyle = GOLD; c.moveTo(37, 6); c.lineTo(31, 6); c.lineTo(22, 14); c.lineTo(26, 17); c.closePath(); fs();
      c.beginPath(); c.fillStyle = PAPER; c.arc(24, 13.5, 1.8, 0, Math.PI * 2); fs();
    } else if (id === 'tulipBoost') {
      tulip(true);
      c.strokeStyle = GOLD; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(7, 16); c.lineTo(3, 16); c.moveTo(5, 13.5); c.lineTo(3, 16); c.lineTo(5, 18.5); c.stroke();
      c.beginPath(); c.moveTo(41, 16); c.lineTo(45, 16); c.moveTo(43, 13.5); c.lineTo(45, 16); c.lineTo(43, 18.5); c.stroke();
    } else if (id === 'tulipOpening') {
      tulip(false);
      // 開幕旗號：小紅旗代表一開局就張開
      c.beginPath(); c.moveTo(38, 42); c.lineTo(38, 8); c.stroke();
      c.beginPath(); c.fillStyle = GOLD_HI; c.moveTo(38, 8); c.lineTo(46, 11.5); c.lineTo(38, 15); c.closePath(); fs();
    } else if (id === 'nudgeCap') {
      // 珠子被拍進中央的袋子，上面一顆星
      c.beginPath(); c.fillStyle = '#d9c39a'; c.moveTo(13, 24); c.lineTo(13, 44); c.lineTo(35, 44); c.lineTo(35, 24); fs();
      ball(24, 33, 7, GOLD_HI);
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.8 : 8.5; c.lineTo(24 + Math.cos(a) * r, 12 + Math.sin(a) * r); }
      c.closePath(); c.fillStyle = GOLD_HI; fs();
      c.strokeStyle = RED; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(3, 27); c.lineTo(8, 33); c.lineTo(3, 39); c.moveTo(45, 27); c.lineTo(40, 33); c.lineTo(45, 39); c.stroke();
    } else if (id === 'edgeSpring') {
      // 邊溝裡的彈簧把珠彈回去
      c.beginPath(); c.fillStyle = '#d9c39a'; c.moveTo(6, 22); c.lineTo(6, 44); c.lineTo(30, 44); c.lineTo(30, 22); fs();
      c.beginPath(); c.moveTo(10, 42); for (let i = 0; i < 5; i++) c.lineTo(i % 2 ? 12 : 24, 39 - i * 3.6); c.strokeStyle = STEEL; c.lineWidth = 2.8; c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.6;
      ball(30, 12, 5.5);
      c.strokeStyle = RED; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(20, 24); c.quadraticCurveTo(22, 14, 27, 13); c.stroke();
      c.beginPath(); c.moveTo(41, 30); c.lineTo(41, 20); c.moveTo(37.5, 23.5); c.lineTo(41, 19.5); c.lineTo(44.5, 23.5); c.stroke();
    } else if (id === 'starForge') {
      // 兩個同款零件合成星
      c.beginPath(); c.fillStyle = BLUE; c.roundRect(5, 24, 14, 14, 3); fs();
      c.beginPath(); c.fillStyle = BLUE; c.roundRect(29, 24, 14, 14, 3); fs();
      c.beginPath(); c.fillStyle = PAPER; c.arc(12, 31, 3, 0, Math.PI * 2); c.arc(36, 31, 3, 0, Math.PI * 2); fs();
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.2 : 9.5; c.lineTo(24 + Math.cos(a) * r, 13 + Math.sin(a) * r); }
      c.closePath(); c.fillStyle = GOLD_HI; fs();
    } else if (id === 'draftSlots') {
      // 四張籤扇開
      [-27, -9, 9, 27].forEach((deg, i) => {
        c.save(); c.translate(24, 42); c.rotate(deg * Math.PI / 180);
        c.beginPath(); c.fillStyle = i > 1 ? GOLD : PAPER; c.rect(-6, -34, 12, 28); fs();
        c.restore();
      });
      c.beginPath(); c.fillStyle = GOLD; c.arc(24, 42, 3, 0, Math.PI * 2); fs();
    } else if (id === 'extraDrops') {
      // 珠匣裡的珠＋加號
      c.beginPath(); c.fillStyle = '#7a4a2a'; c.rect(4, 24, 30, 18); fs();
      ball(12, 22, 5); ball(24, 22, 5); ball(18, 15, 5);
      c.beginPath(); c.fillStyle = RED; c.arc(38, 12, 7.5, 0, Math.PI * 2); fs();
      c.strokeStyle = PAPER; c.lineWidth = 2.6; c.beginPath(); c.moveTo(34, 12); c.lineTo(42, 12); c.moveTo(38, 8); c.lineTo(38, 16); c.stroke();
    } else if (id === 'startRelic') {
      // 御守袋
      c.beginPath(); c.fillStyle = RED; c.moveTo(15, 12); c.lineTo(33, 12); c.lineTo(35, 42); c.lineTo(13, 42); c.closePath(); fs();
      c.beginPath(); c.moveTo(18, 12); c.quadraticCurveTo(24, 2, 30, 12); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.6;
      c.beginPath(); c.fillStyle = PAPER; c.rect(19, 18, 10, 18); fs();
      c.fillStyle = RED; c.font = '900 9px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('守', 24, 27.5);
    } else if (id === 'linkReach') {
      // 兩顆零件中間牽一條注連繩，垂兩片紙垂
      c.beginPath(); c.moveTo(8, 17); c.quadraticCurveTo(24, 31, 40, 17); c.lineWidth = 8; c.stroke();
      c.lineWidth = 4; c.strokeStyle = GOLD_HI; c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.2; c.fillStyle = '#fff';
      [17, 31].forEach(x => { c.beginPath(); c.moveTo(x - 3, 25); c.lineTo(x + 3, 25); c.lineTo(x + 1, 32); c.lineTo(x + 5, 32); c.lineTo(x - 2, 42); c.lineTo(x - 1, 35); c.lineTo(x - 5, 35); c.closePath(); fs(); });
      c.lineWidth = 2.6;
      ball(8, 14, 6.5, RED); ball(40, 14, 6.5, BLUE);
    } else if (id === 'doubleDraft') {
      // 兩張紙札一起抽走
      [[-13, 17, '#d4543f'], [12, 31, BLUE]].forEach(([deg, x, col]) => {
        c.save(); c.translate(x, 25); c.rotate(deg * Math.PI / 180);
        c.beginPath(); c.fillStyle = PAPER; c.rect(-9, -16, 18, 32); fs();
        c.beginPath(); c.fillStyle = col; c.arc(0, -4, 5, 0, Math.PI * 2); fs();
        c.lineWidth = 2.2; c.beginPath(); c.moveTo(-4, 9); c.lineTo(4, 9); c.stroke();
        c.restore();
      });
    } else if (id === 'lossRefund') {
      // 入場券，下面一支箭頭繞回來
      c.beginPath(); c.fillStyle = '#e8c87a';
      c.moveTo(5, 7); c.lineTo(43, 7); c.lineTo(43, 13); c.arc(43, 16, 3, -Math.PI / 2, Math.PI / 2, true); c.lineTo(43, 25); c.lineTo(5, 25); c.lineTo(5, 19); c.arc(5, 16, 3, Math.PI / 2, -Math.PI / 2, true); c.closePath(); fs();
      c.setLineDash([2, 2.5]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(33, 9); c.lineTo(33, 23); c.stroke(); c.setLineDash([]);
      c.strokeStyle = RED; c.lineWidth = 4;
      c.beginPath(); c.moveTo(37, 31); c.quadraticCurveTo(36, 40, 26, 40); c.lineTo(14, 40); c.stroke();
      c.beginPath(); c.moveTo(19, 34); c.lineTo(12, 40); c.lineTo(19, 46); c.stroke();
    }
    c.restore();
  }
  function upgradeCost(u, lv) {
    // 2026-12-15 使用者嫌便宜：全改滿從約 8,400 錠調到約 20,500 錠（每級 x2、底價 x2），
    // 以前打到第 18 關的首通獎勵就夠全部改滿；已經買的等級不退不收
    return Math.round(u.baseCost * 2 * Math.pow(2, lv));
  }

  const STAGE_ENTRY_FEES = [
    0, 20, 35,
    45, 60, 80,
    95, 115, 140,
    160, 185, 220,
    240, 275, 320,
    350, 390, 440,
    480, 530, 600,
    650, 720, 800,
    880, 960, 1080,
    1180, 1300, 1500
  ];

  function stageEntryFee(st) {
    if (!st || st.id === 0) return 0;
    const base = STAGE_ENTRY_FEES[st.id] ?? (40 + st.ch * 120);
    return base;
  }

  // 齒輪「落敗退票」的保底；不給到 100%，輸了還是要有一點代價
  const LOSS_REFUND = [0, 0.6, 0.7, 0.8];
  function failRefund(fee, wavesCleared, totalWaves, firstTry = false) {
    if (fee <= 0) return 0;
    const ratio = firstTry ? 0.5 : 0.25 + 0.35 * Math.min(1, wavesCleared / Math.max(1, totalWaves));
    return Math.round(fee * Math.max(ratio, LOSS_REFUND[(save.upgrades || {}).lossRefund || 0] || 0));
  }

  // 最新一關（還沒過的第一關）的原價入場費；全過了就看最後一關
  function newestStageFee() {
    const next = STAGE_ENTRY_FEES.findIndex((_, i) => !save.clearedStages.includes(i));
    return STAGE_ENTRY_FEES[next < 0 ? STAGE_ENTRY_FEES.length - 1 : next];
  }
  // 重打免費的第壹關：給最新一關入場費的一半，缺錢時最多打 2 次就進得去（2026-12-15 使用者定案）。
  // 不能再高：已經貼近重打後段關卡的淨賺，再高大家只刷第壹關（sim/stage0-farm.test.mjs 會檢查）
  function stage0FarmReward(alreadyCleared) {
    return alreadyCleared ? Math.max(30, Math.ceil(newestStageFee() / 20) * 10) : STAGES[0].reward;
  }

  function endlessEntryFee() {
    return 30;
  }


  const BOSS_INFO = {
    tax:      { tag: '稅吏抽成', tagJa: '税吏徴収', tagEn: 'Tax Line',     desc: '過中線時未滿 5 連擊：幣值 -12%', descJa: '税吏の目：中線通過時に5連鎖未満なら価値12%徴収', descEn: 'Below 5 combos at midline: -12% ball value tax' },
    edgetrap: { tag: '邊袋封鎖', tagJa: '端袋封鎖', tagEn: 'Edge Lock',    desc: '最外側兩袋變 0 倍（開花瓣或有狐面可破）', descJa: '鉄壁の門番：最外端の袋が0倍（花弁開放・狐面で解除）', descEn: 'Outer edge slots pay 0 unless tulip open or Kitsune' },
    wind:     { tag: '黑市旋風', tagJa: '闇市旋風', tagEn: 'Crosswind',    desc: '左右輪流吹橫風', descJa: '闇市の突風：盤面に左右交互の横風が吹く', descEn: 'Alternating horizontal crosswinds push falling balls' },
    curtain:  { tag: '御簾遮蔽', tagJa: '御簾遮蔽', tagEn: 'Curtain',      desc: '花瓣沒開時，中央大當倍率減半', descJa: '花街の御簾：花弁未開放時は中央大当りの基礎倍率半減', descEn: 'Center jackpot halved unless tulip petals are open' },
    sekisho:  { tag: '關所盤查', tagJa: '関所改め', tagEn: 'Checkpoint',   desc: '最外側兩袋變 0 倍；過中線時未滿 5 連擊，幣值 -10%', descJa: '関所の検問：端袋0倍＆中線5連鎖未満で10%徴収', descEn: 'Outer slots 0 & -10% tax below 5 combos at midline' },
    blizzard: { tag: '吹雪冰簾', tagJa: '吹雪氷簾', tagEn: 'Blizzard',     desc: '吹橫風；花瓣沒開時，中央大當倍率減半', descJa: '北国の吹雪：横風＋花弁未開放時は中央倍率半減', descEn: 'Crosswinds + center jackpot halved without tulip' },
    tycoon:   { tag: '總裁雙煞', tagJa: '総裁双壁', tagEn: 'Tycoon Guard', desc: '吹橫風，還有兩道快速擋板', descJa: '帝都総裁：横風＋二段高速ブロックバー', descEn: 'Crosswinds + dual high-speed moving blockers' }
  };

  function pointToSegDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 0.001) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // Helper to generate dense Showa brass guide pins ('pin') + modifiable sockets ('basic'/'empty')
  // 金孔（2026-12-11）：怎麼擺都差不多的台，挑一個孔標金色，裝在上面的零件效果 ×1.5，讓「擺對」有明顯回報
  // 只用在單人闖關；對戰台不標
  const GOLD_SOCKETS = { 7: [365, 185], 18: [476, 210], 21: [185, 275], 25: [140, 325] };
  const GOLD_MUL = 1.5;
  // 倍率型零件（太鼓、雷鼓）：金孔把「多出來的倍率」放大 1.5 倍，例如 ×1.45 → ×1.68
  function goldMul(p, v) { return p.gold ? Math.round((1 + (v - 1) * GOLD_MUL) * 100) / 100 : v; }
  function markGoldSocket(pegs, stage, mode) {
    const g = mode !== 'versus' && stage && GOLD_SOCKETS[stage.id];
    if (g) pegs.forEach(p => { if (p.type !== 'pin' && p.x === g[0] && p.y === g[1]) p.gold = true; });
    return pegs;
  }
  function makeNailForest(sockets, walls = [], extraPins = []) {
    const list = [];
    sockets.forEach(s => list.push({ ...s, r: 14 }));
    const bumperSegs = [
      [22, 340, 50, 405], [50, 405, 22, 470],
      [CHUTE_X, 340, CHUTE_X - 28, 405], [CHUTE_X - 28, 405, CHUTE_X, 470]
    ];
    const isClear = (x, y) => {
      if (x < 62 || x > CHUTE_X - 48) return false;
      if (list.some(p => Math.hypot(p.x - x, p.y - y) < 52)) return false;
      if (walls.some(([x1, y1, x2, y2]) => pointToSegDist(x, y, x1, y1, x2, y2) < 56)) return false;
      if (bumperSegs.some(([x1, y1, x2, y2]) => pointToSegDist(x, y, x1, y1, x2, y2) < 44)) return false;
      return true;
    };
    const pinRows = [
      { y: 155, xs: [110, 175, 240, 315, 385, 450] },
      { y: 215, xs: [75, 142, 210, 278, 346, 414, 482] },
      { y: 315, xs: [68, 128, 188, 368, 428, 488] },
      { y: 465, xs: [72, 138, 204, 352, 418, 484] },
      { y: 585, xs: [65, 122, 182, 374, 434, 490] }
    ];
    pinRows.forEach(row => {
      row.xs.forEach(x => {
        if (isClear(x, row.y)) list.push({ x, y: row.y, r: 5.5, type: 'pin' });
      });
    });
    extraPins.forEach(([x, y]) => {
      if (isClear(x, y)) list.push({ x, y, r: 5.5, type: 'pin' });
    });
    return list;
  }

  // 對戰兩個人搶孔，單人設計的 10～12 個孔不夠：把部分小銅釘換成空釘孔，左右鏡像成對加入。
  // 只看位置、不用亂數，同一張台每次都一樣（重跑一致）。
  const VS_EXTRA_PAIRS = 4;
  // 各區風土機關佔的位置（座標同 stepPhysics 裡的機關判定），新孔要避開
  const VS_GIMMICK_ZONES = {
    0: [[128, 565, 52], [428, 565, 52]],          // 火山噴口
    1: [[278, 392, 84]],                          // 鳴門渦潮
    2: [[168, 302, 40], [223, 302, 40], [278, 302, 40], [333, 302, 40], [388, 302, 40]], // 移動鳥居的軌道
    3: [[126, 305, 52], [430, 305, 52]],          // 舞扇
    5: [[192, 335, 50], [364, 335, 50]],          // 冰稜鏡
    6: [[278, 300, 64]],                          // 祭太鼓
    9: [[198, 345, 54], [358, 345, 54]]           // 造幣齒輪
  };
  function vsSocketBlocked(x, y, ch) {
    if (Math.hypot(x - 278, y - 565) < 50) return true; // 中央大當花瓣
    if (ch === 4 && (x < 112 || x > CHUTE_X - 90) && y > 240 && y < 570) return true; // 兩側溫泉湯煙
    return (VS_GIMMICK_ZONES[ch] || []).some(([gx, gy, r]) => Math.hypot(x - gx, y - gy) < r);
  }
  function vsExpandSockets(list, stage) {
    const ch = (stage && stage.ch) || 0;
    // 移動擋板掃過的範圍也不能放孔
    const onMover = (x, y) => ((stage && stage.movers) || []).some(mv => Math.abs(mv.y - y) < 34 && x > mv.minX - mv.w / 2 - 20 && x < mv.maxX + mv.w / 2 + 20);
    const isSock = p => p.type !== 'pin';
    const rowPri = { 315: 0, 465: 1, 215: 2, 585: 3, 155: 4 };
    const pins = list.filter(p => p.type === 'pin' && p.x < 278 - 20 && rowPri[p.y] !== undefined);
    const pairs = [];
    pins.forEach(a => {
      const b = list.find(q => q.type === 'pin' && q.y === a.y && Math.abs(q.x - (556 - a.x)) <= 3);
      if (b) pairs.push([a, b]);
    });
    // 先挑中段的列、再挑靠中間的位置（太貼邊的孔珠子很少經過）
    pairs.sort((u, v) => (rowPri[u[0].y] - rowPri[v[0].y]) || (v[0].x - u[0].x));
    let added = 0;
    for (const [a, b] of pairs) {
      if (added >= VS_EXTRA_PAIRS) break;
      if (a.x < 70) continue;
      const far = pt => list.every(q => !isSock(q) || Math.hypot(q.x - pt.x, q.y - pt.y) >= 50);
      if (!far(a) || !far(b) || Math.abs(a.x - b.x) < 50 || vsSocketBlocked(a.x, a.y, ch) || vsSocketBlocked(b.x, b.y, ch) || onMover(a.x, a.y) || onMover(b.x, b.y)) continue;
      [a, b].forEach(pt => { pt.type = 'empty'; pt.r = 14; });
      added += 1;
    }
    // 小銅釘不夠換（斜牆多、牆不對稱的台）：在空地開新孔，避開牆、移動台、兩側保險桿
    if (added < VS_EXTRA_PAIRS && stage) {
      const walls = stage.walls || [];
      const bumpers = [[22, 340, 50, 405], [50, 405, 22, 470], [CHUTE_X, 340, CHUTE_X - 28, 405], [CHUTE_X - 28, 405, CHUTE_X, 470]];
      const ok = (x, y) => x >= 80 && x <= CHUTE_X - 60 && !vsSocketBlocked(x, y, ch)
        && list.every(q => Math.hypot(q.x - x, q.y - y) >= (q.type === 'pin' ? 24 : 50))
        && walls.every(([x1, y1, x2, y2]) => pointToSegDist(x, y, x1, y1, x2, y2) >= 40)
        && bumpers.every(([x1, y1, x2, y2]) => pointToSegDist(x, y, x1, y1, x2, y2) >= 44)
        && !onMover(x, y);
      const cands = [];
      for (const y of [300, 345, 430, 545, 250]) for (let x = 235; x >= 95; x -= 35) cands.push([x, y]);
      for (const [x, y] of cands) {
        if (added >= VS_EXTRA_PAIRS) break;
        const mx = 556 - x;
        if (!ok(x, y) || !ok(mx, y)) continue;
        list.push({ x, y, r: 14, type: 'empty' }, { x: mx, y, r: 14, type: 'empty' });
        added += 1;
      }
    }
    return list;
  }

  // 30 Stages across 10 Japan Regions (2 Normal + 1 Boss per Region)
  const STAGES = [
    // Chapter 0: 九州 (Opening)
    {
      id: 0, ch: 0, name: '壹 · 博多屋台陣', bills: [370, 950, 1950], reward: 80,
      slots: [1, 2, 5, 2, 1], walls: [], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 240, y: 255, type: 'basic' }, { x: 316, y: 255, type: 'empty' },
          { x: 185, y: 345, type: 'empty' }, { x: 278, y: 345, type: 'basic' }, { x: 371, y: 345, type: 'empty' },
          { x: 140, y: 425, type: 'basic' }, { x: 232, y: 425, type: 'empty' }, { x: 324, y: 425, type: 'empty' }, { x: 416, y: 425, type: 'basic' },
          { x: 165, y: 520, type: 'empty' }, { x: 278, y: 520, type: 'basic' }, { x: 391, y: 520, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 1, ch: 0, name: '貳 · 櫻島噴火口', bills: [470, 1200, 2480], reward: 110,
      slots: [2, 1, 6, 1, 2], walls: [[22, 485, 122, 585], [536, 485, 434, 585]], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 278, y: 195, type: 'empty' },
          { x: 205, y: 275, type: 'basic' }, { x: 278, y: 275, type: 'empty' }, { x: 351, y: 275, type: 'basic' },
          { x: 140, y: 365, type: 'empty' }, { x: 215, y: 365, type: 'basic' }, { x: 341, y: 365, type: 'basic' }, { x: 416, y: 365, type: 'empty' },
          { x: 205, y: 455, type: 'empty' }, { x: 278, y: 455, type: 'empty' }, { x: 351, y: 455, type: 'empty' },
          { x: 278, y: 525, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 2, ch: 0, name: '參 · 薩摩黑船砲', bills: [320, 760, 1380, 2050], reward: 160,
      slots: [1, 2, 7, 2, 1], walls: [[22, 240, 210, 365], [536, 240, 346, 365], [210, 415, 92, 530], [346, 415, 464, 530]], movers: [], boss: 'tax',
      buildPegs() {
        return makeNailForest([
          { x: 170, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 386, y: 185, type: 'empty' },
          { x: 240, y: 265, type: 'empty' }, { x: 316, y: 265, type: 'empty' },
          { x: 278, y: 388, type: 'empty' },
          { x: 212, y: 505, type: 'basic' }, { x: 278, y: 490, type: 'empty' }, { x: 344, y: 505, type: 'basic' },
          { x: 62, y: 560, type: 'empty' }, { x: 494, y: 560, type: 'empty' }
        ], this.walls);
      }
    },
    // Chapter 1: 四國
    {
      id: 3, ch: 1, name: '肆 · 道後湯屋台', bills: [570, 1560, 3280], reward: 185,
      slots: [2, 3, 6, 3, 2], walls: [],
      movers: [{ x: 278, y: 405, w: 110, h: 15, minX: 130, maxX: 426, speed: 145, dir: 1 }], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 140, y: 190, type: 'basic' }, { x: 232, y: 190, type: 'empty' }, { x: 324, y: 190, type: 'empty' }, { x: 416, y: 190, type: 'basic' },
          { x: 185, y: 275, type: 'empty' }, { x: 278, y: 275, type: 'basic' }, { x: 371, y: 275, type: 'empty' },
          { x: 155, y: 510, type: 'empty' }, { x: 240, y: 510, type: 'basic' }, { x: 316, y: 510, type: 'basic' }, { x: 401, y: 510, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 4, ch: 1, name: '伍 · 讚岐金刀比羅', bills: [560, 1420, 2750], reward: 225,
      slots: [4, 2, 6, 2, 4], walls: [[278, 250, 222, 335], [278, 250, 334, 335]], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 150, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 406, y: 185, type: 'empty' },
          { x: 118, y: 280, type: 'basic' }, { x: 438, y: 280, type: 'basic' },
          { x: 100, y: 380, type: 'empty' }, { x: 168, y: 445, type: 'empty' }, { x: 388, y: 445, type: 'empty' }, { x: 456, y: 380, type: 'empty' },
          { x: 120, y: 510, type: 'basic' }, { x: 215, y: 510, type: 'empty' }, { x: 341, y: 510, type: 'empty' }, { x: 436, y: 510, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 5, ch: 1, name: '陸 · 鳴門大渦潮', bills: [990, 2610, 5410, 8900], reward: 295,
      slots: [2, 3, 8, 3, 2], walls: [[22, 205, 165, 315], [536, 205, 391, 315]],
      movers: [
        { x: 205, y: 360, w: 98, h: 15, minX: 125, maxX: 430, speed: 160, dir: 1 },
        { x: 350, y: 510, w: 98, h: 15, minX: 125, maxX: 430, speed: 190, dir: -1 }
      ],
      boss: 'wind',
      buildPegs() {
        return makeNailForest([
          { x: 180, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 376, y: 185, type: 'empty' },
          { x: 214, y: 270, type: 'basic' }, { x: 278, y: 270, type: 'empty' }, { x: 342, y: 270, type: 'basic' },
          { x: 155, y: 435, type: 'empty' }, { x: 278, y: 435, type: 'empty' }, { x: 401, y: 435, type: 'empty' },
          { x: 195, y: 565, type: 'basic' }, { x: 361, y: 565, type: 'basic' }
        ], this.walls);
      }
    },
    // Chapter 2: 瀨戶
    {
      id: 6, ch: 2, name: '柒 · 海上大鳥居', bills: [760, 2000, 4150], reward: 280,
      slots: [2, 3, 7, 3, 2], walls: [[22, 205, 140, 285], [536, 205, 416, 285]], movers: [], boss: null,
      buildPegs() {
        // 2026-12-13 重排：拿掉擋在正中央的屋頂，兩側迴廊把珠子導向會移動的鳥居，鳥居下方的孔都打得到
        return makeNailForest([
          { x: 180, y: 180, type: 'basic' }, { x: 278, y: 180, type: 'empty' }, { x: 376, y: 180, type: 'basic' },
          { x: 222, y: 245, type: 'empty' }, { x: 334, y: 245, type: 'empty' },
          { x: 165, y: 370, type: 'empty' }, { x: 278, y: 360, type: 'basic' }, { x: 391, y: 370, type: 'empty' },
          { x: 222, y: 430, type: 'empty' }, { x: 334, y: 430, type: 'empty' },
          { x: 165, y: 525, type: 'basic' }, { x: 278, y: 500, type: 'empty' }, { x: 391, y: 525, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 7, ch: 2, name: '捌 · 尾道千光坂', bills: [1170, 3090, 6350], reward: 335,
      slots: [2, 4, 8, 4, 2], walls: [[22, 195, 195, 290], [536, 325, 361, 420], [22, 465, 185, 560]], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 368, y: 350, type: 'empty' }, { x: 365, y: 185, type: 'basic' },
          { x: 265, y: 275, type: 'basic' }, { x: 385, y: 275, type: 'empty' },
          { x: 165, y: 370, type: 'empty' }, { x: 278, y: 370, type: 'empty' },
          { x: 225, y: 465, type: 'basic' }, { x: 152, y: 455, type: 'empty' },
          { x: 278, y: 545, type: 'empty' }, { x: 405, y: 545, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 8, ch: 2, name: '玖 · 海賊水軍砦', bills: [900, 2260, 4190, 6580], reward: 425,
      slots: [2, 3, 9, 3, 2], walls: [[22, 225, 165, 335], [536, 225, 391, 335]],
      movers: [{ x: 278, y: 450, w: 108, h: 15, minX: 130, maxX: 426, speed: 175, dir: -1 }], boss: 'edgetrap',
      buildPegs() {
        return makeNailForest([
          { x: 180, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 376, y: 185, type: 'empty' },
          { x: 225, y: 275, type: 'empty' }, { x: 331, y: 275, type: 'empty' },
          { x: 165, y: 380, type: 'basic' }, { x: 278, y: 380, type: 'empty' }, { x: 391, y: 380, type: 'basic' },
          { x: 195, y: 535, type: 'empty' }, { x: 361, y: 535, type: 'empty' }
        ], this.walls);
      }
    },
    // Chapter 3: 京阪
    {
      id: 9, ch: 3, name: '拾 · 道頓堀水門', bills: [2480, 6320, 12750], reward: 400,
      slots: [2, 4, 8, 4, 2], walls: [[22, 340, 92, 392], [536, 340, 464, 392]],
      movers: [{ x: 278, y: 420, w: 104, h: 14, minX: 160, maxX: 396, speed: 165, dir: 1 }], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 170, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 386, y: 185, type: 'empty' },
          { x: 225, y: 275, type: 'basic' }, { x: 331, y: 275, type: 'empty' },
          { x: 165, y: 375, type: 'empty' }, { x: 391, y: 375, type: 'empty' },
          { x: 175, y: 515, type: 'basic' }, { x: 278, y: 515, type: 'empty' }, { x: 381, y: 515, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 10, ch: 3, name: '拾壹 · 清水大舞台', bills: [1800, 4990, 10330], reward: 470,
      slots: [1, 4, 9, 4, 1], walls: [[278, 210, 165, 315], [278, 210, 391, 315]],
      movers: [{ x: 278, y: 485, w: 108, h: 15, minX: 130, maxX: 426, speed: 165, dir: 1 }], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 145, y: 185, type: 'empty' }, { x: 411, y: 185, type: 'empty' },
          { x: 115, y: 385, type: 'basic' }, { x: 278, y: 160, type: 'empty' }, { x: 440, y: 245, type: 'basic' },
          { x: 175, y: 405, type: 'empty' }, { x: 278, y: 405, type: 'basic' }, { x: 476, y: 385, type: 'empty' },
          { x: 165, y: 555, type: 'empty' }, { x: 391, y: 555, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 11, ch: 3, name: '拾貳 · 花街太鼓陣', bills: [2280, 6070, 12690, 20800], reward: 590,
      slots: [2, 3, 10, 3, 2], walls: [[22, 465, 135, 565], [536, 465, 421, 565]],
      movers: [{ x: 278, y: 340, w: 100, h: 15, minX: 135, maxX: 421, speed: 175, dir: -1 }], boss: 'curtain',
      buildPegs() {
        return makeNailForest([
          { x: 165, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 391, y: 185, type: 'empty' },
          { x: 215, y: 265, type: 'basic' }, { x: 341, y: 265, type: 'basic' },
          { x: 165, y: 420, type: 'empty' }, { x: 278, y: 420, type: 'empty' }, { x: 391, y: 420, type: 'empty' },
          { x: 220, y: 525, type: 'basic' }, { x: 336, y: 525, type: 'basic' }
        ], this.walls);
      }
    },
    // Chapter 4: 箱根
    {
      id: 12, ch: 4, name: '拾參 · 登山鐵道橋', bills: [1830, 4720, 9670], reward: 575,
      slots: [2, 4, 9, 4, 2], walls: [[22, 205, 175, 310], [536, 365, 381, 470]], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 175, y: 185, type: 'basic' }, { x: 278, y: 185, type: 'empty' }, { x: 381, y: 185, type: 'empty' },
          { x: 245, y: 275, type: 'empty' }, { x: 365, y: 275, type: 'basic' },
          { x: 155, y: 385, type: 'empty' }, { x: 278, y: 385, type: 'empty' },
          { x: 195, y: 490, type: 'basic' }, { x: 295, y: 495, type: 'empty' }, { x: 405, y: 540, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 13, ch: 4, name: '拾肆 · 蘆之湖海賊船', bills: [2660, 7500, 16670], reward: 670,
      slots: [3, 3, 9, 3, 3], walls: [[135, 445, 225, 540], [421, 445, 331, 540]],
      movers: [{ x: 278, y: 260, w: 104, h: 14, minX: 130, maxX: 426, speed: 175, dir: 1 }], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 160, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 396, y: 185, type: 'empty' },
          { x: 150, y: 345, type: 'basic' }, { x: 278, y: 345, type: 'empty' }, { x: 406, y: 345, type: 'basic' },
          { x: 278, y: 430, type: 'empty' },
          { x: 75, y: 400, type: 'empty' }, { x: 278, y: 510, type: 'basic' }, { x: 481, y: 400, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 14, ch: 4, name: '拾伍 · 箱根關所番', bills: [2040, 5420, 11150, 17950], reward: 815,
      slots: [2, 4, 10, 4, 2], walls: [[22, 220, 165, 325], [536, 220, 391, 325]],
      movers: [{ x: 278, y: 445, w: 106, h: 15, minX: 130, maxX: 426, speed: 195, dir: 1 }], boss: 'sekisho',
      buildPegs() {
        return makeNailForest([
          { x: 185, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 371, y: 185, type: 'empty' },
          { x: 225, y: 275, type: 'basic' }, { x: 331, y: 275, type: 'basic' },
          { x: 165, y: 370, type: 'empty' }, { x: 278, y: 370, type: 'empty' }, { x: 391, y: 370, type: 'empty' },
          { x: 195, y: 530, type: 'empty' }, { x: 361, y: 530, type: 'empty' }
        ], this.walls);
      }
    },
    // Chapter 5: 蝦夷 (北海道)
    {
      id: 15, ch: 5, name: '拾陸 · 小樽運河燈', bills: [2600, 7420, 15750], reward: 800,
      slots: [2, 4, 10, 4, 2], walls: [[155, 225, 155, 355], [401, 225, 401, 355]],
      movers: [{ x: 278, y: 445, w: 108, h: 15, minX: 130, maxX: 426, speed: 185, dir: 1 }], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 220, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 336, y: 185, type: 'empty' },
          { x: 95, y: 295, type: 'basic' }, { x: 225, y: 295, type: 'empty' }, { x: 331, y: 295, type: 'empty' }, { x: 461, y: 295, type: 'basic' },
          { x: 215, y: 380, type: 'empty' }, { x: 341, y: 380, type: 'empty' },
          { x: 175, y: 525, type: 'basic' }, { x: 278, y: 525, type: 'empty' }, { x: 381, y: 525, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 16, ch: 5, name: '拾柒 · 函館五稜郭', bills: [2600, 7420, 16080], reward: 910,
      slots: [2, 4, 11, 4, 2], walls: [[22, 480, 135, 580], [536, 480, 421, 580]], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 278, y: 185, type: 'empty' },
          { x: 205, y: 265, type: 'basic' }, { x: 278, y: 265, type: 'empty' }, { x: 351, y: 265, type: 'basic' },
          { x: 140, y: 355, type: 'empty' }, { x: 240, y: 362, type: 'basic' }, { x: 316, y: 362, type: 'basic' }, { x: 416, y: 355, type: 'empty' },
          { x: 205, y: 445, type: 'empty' }, { x: 278, y: 445, type: 'empty' }, { x: 351, y: 445, type: 'empty' },
          { x: 278, y: 525, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 17, ch: 5, name: '拾捌 · 吹雪大雪山', bills: [3340, 8670, 17500, 30830], reward: 1090,
      slots: [2, 4, 12, 4, 2], walls: [[22, 225, 145, 315], [536, 225, 411, 315]],
      movers: [{ x: 278, y: 445, w: 112, h: 15, minX: 130, maxX: 426, speed: 205, dir: -1 }], boss: 'blizzard',
      buildPegs() {
        return makeNailForest([
          { x: 180, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 376, y: 185, type: 'empty' },
          { x: 225, y: 270, type: 'basic' }, { x: 440, y: 210, type: 'basic' },
          { x: 155, y: 375, type: 'empty' }, { x: 278, y: 375, type: 'empty' }, { x: 401, y: 375, type: 'empty' },
          { x: 205, y: 530, type: 'empty' }, { x: 332, y: 245, type: 'empty' }
        ], this.walls);
      }
    },
    // Chapter 6: 下町 (東京前哨)
    {
      id: 18, ch: 6, name: '拾玖 · 夕日鳥居台', bills: [2740, 7950, 17330], reward: 1060,
      slots: [2, 4, 10, 4, 2], walls: [], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 296, y: 175, type: 'basic' }, { x: 316, y: 255, type: 'empty' },
          { x: 185, y: 345, type: 'empty' }, { x: 278, y: 345, type: 'basic' }, { x: 476, y: 210, type: 'empty' },
          { x: 140, y: 425, type: 'basic' }, { x: 232, y: 425, type: 'empty' }, { x: 324, y: 425, type: 'empty' }, { x: 416, y: 425, type: 'basic' },
          { x: 165, y: 520, type: 'empty' }, { x: 278, y: 520, type: 'basic' }, { x: 391, y: 520, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 19, ch: 6, name: '貳拾 · 兩國雙漏斗', bills: [2660, 7950, 17920], reward: 1200,
      slots: [2, 3, 11, 3, 2], walls: [[22, 225, 195, 355], [536, 225, 361, 355]], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 80, y: 210, type: 'basic' }, { x: 278, y: 185, type: 'empty' }, { x: 476, y: 210, type: 'basic' },
          { x: 225, y: 265, type: 'empty' }, { x: 331, y: 265, type: 'empty' },
          { x: 278, y: 365, type: 'empty' },
          { x: 175, y: 435, type: 'basic' }, { x: 278, y: 435, type: 'empty' }, { x: 381, y: 435, type: 'basic' },
          { x: 135, y: 525, type: 'empty' }, { x: 230, y: 525, type: 'basic' }, { x: 326, y: 525, type: 'basic' }, { x: 421, y: 525, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 20, ch: 6, name: '貳拾壹 · 下町沙漏吏', bills: [2400, 7000, 14770, 24170], reward: 1440,
      slots: [2, 3, 12, 3, 2], walls: [[22, 240, 210, 365], [536, 240, 346, 365], [210, 415, 92, 530], [346, 415, 464, 530]], movers: [], boss: 'tax',
      buildPegs() {
        return makeNailForest([
          { x: 170, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 386, y: 185, type: 'empty' },
          { x: 240, y: 265, type: 'empty' }, { x: 316, y: 265, type: 'empty' },
          { x: 278, y: 388, type: 'empty' },
          { x: 212, y: 505, type: 'basic' }, { x: 278, y: 490, type: 'empty' }, { x: 344, y: 505, type: 'basic' },
          { x: 62, y: 560, type: 'empty' }, { x: 494, y: 560, type: 'empty' }
        ], this.walls);
      }
    },
    // Chapter 7: 淺草
    {
      id: 21, ch: 7, name: '貳拾貳 · 淺草擺錘塔', bills: [4160, 11520, 24400], reward: 1410,
      slots: [2, 4, 11, 4, 2], walls: [],
      movers: [{ x: 278, y: 405, w: 110, h: 15, minX: 130, maxX: 426, speed: 185, dir: 1 }], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 140, y: 190, type: 'basic' }, { x: 232, y: 190, type: 'empty' }, { x: 324, y: 190, type: 'empty' }, { x: 416, y: 190, type: 'basic' },
          { x: 185, y: 275, type: 'empty' }, { x: 278, y: 275, type: 'basic' }, { x: 260, y: 350, type: 'empty' },
          { x: 155, y: 510, type: 'empty' }, { x: 240, y: 510, type: 'basic' }, { x: 316, y: 510, type: 'basic' }, { x: 368, y: 350, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 22, ch: 7, name: '貳拾參 · 金龍雙分流', bills: [3340, 9600, 21250], reward: 1580,
      slots: [4, 2, 11, 2, 4], walls: [[278, 250, 195, 395], [278, 250, 361, 395]], movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 150, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 406, y: 185, type: 'empty' },
          { x: 118, y: 280, type: 'basic' }, { x: 438, y: 280, type: 'basic' },
          { x: 100, y: 380, type: 'empty' }, { x: 168, y: 445, type: 'empty' }, { x: 388, y: 445, type: 'empty' }, { x: 456, y: 380, type: 'empty' },
          { x: 120, y: 510, type: 'basic' }, { x: 60, y: 470, type: 'empty' }, { x: 496, y: 470, type: 'empty' }, { x: 436, y: 510, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 23, ch: 7, name: '貳拾肆 · 黑漆鐵土藏', bills: [6340, 19500, 44330, 70830], reward: 1890,
      slots: [2, 4, 12, 4, 2], walls: [[22, 205, 165, 315], [536, 205, 391, 315]],
      movers: [
        { x: 205, y: 360, w: 98, h: 15, minX: 125, maxX: 430, speed: 185, dir: 1 },
        { x: 350, y: 510, w: 98, h: 15, minX: 125, maxX: 430, speed: 210, dir: -1 }
      ],
      boss: 'edgetrap',
      buildPegs() {
        return makeNailForest([
          { x: 180, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 376, y: 185, type: 'empty' },
          { x: 214, y: 270, type: 'basic' }, { x: 278, y: 270, type: 'empty' }, { x: 342, y: 270, type: 'basic' },
          { x: 155, y: 435, type: 'empty' }, { x: 278, y: 435, type: 'empty' }, { x: 401, y: 435, type: 'empty' },
          { x: 195, y: 565, type: 'basic' }, { x: 361, y: 565, type: 'basic' }
        ], this.walls);
      }
    },
    // Chapter 8: 銀座
    {
      id: 24, ch: 8, name: '貳拾伍 · 銀座風車廊', bills: [4660, 14250, 32500], reward: 1840,
      slots: [2, 4, 12, 4, 2], walls: [],
      movers: [{ x: 278, y: 355, w: 105, h: 15, minX: 125, maxX: 430, speed: 195, dir: 1 }], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 165, y: 195, type: 'empty' }, { x: 278, y: 195, type: 'split' }, { x: 391, y: 195, type: 'empty' },
          { x: 220, y: 275, type: 'basic' }, { x: 336, y: 275, type: 'basic' },
          { x: 150, y: 430, type: 'empty' }, { x: 278, y: 430, type: 'empty' }, { x: 406, y: 430, type: 'empty' },
          { x: 215, y: 515, type: 'basic' }, { x: 341, y: 515, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 25, ch: 8, name: '貳拾陸 · 瓦斯三重門', bills: [6340, 18380, 45000], reward: 2080,
      slots: [2, 4, 12, 4, 2], walls: [],
      movers: [
        { x: 210, y: 260, w: 92, h: 14, minX: 120, maxX: 435, speed: 175, dir: 1 },
        { x: 340, y: 395, w: 92, h: 14, minX: 120, maxX: 435, speed: 195, dir: -1 },
        { x: 220, y: 520, w: 92, h: 14, minX: 120, maxX: 435, speed: 215, dir: 1 }
      ],
      boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 175, y: 185, type: 'basic' }, { x: 278, y: 185, type: 'empty' }, { x: 296, y: 455, type: 'basic' },
          { x: 140, y: 325, type: 'empty' }, { x: 278, y: 325, type: 'empty' }, { x: 416, y: 325, type: 'empty' },
          { x: 116, y: 455, type: 'basic' }, { x: 361, y: 455, type: 'basic' },
          { x: 155, y: 580, type: 'empty' }, { x: 401, y: 580, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 26, ch: 8, name: '貳拾柒 · 柳蔭黑市風', bills: [5000, 14450, 31890, 53330], reward: 2430,
      slots: [2, 4, 13, 4, 2], walls: [[22, 230, 175, 340], [536, 230, 381, 340]], movers: [], boss: 'wind',
      buildPegs() {
        return makeNailForest([
          { x: 185, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 371, y: 185, type: 'empty' },
          { x: 230, y: 275, type: 'empty' }, { x: 326, y: 275, type: 'empty' },
          { x: 278, y: 380, type: 'basic' },
          { x: 175, y: 465, type: 'empty' }, { x: 278, y: 465, type: 'empty' }, { x: 381, y: 465, type: 'empty' },
          { x: 215, y: 545, type: 'basic' }, { x: 341, y: 545, type: 'basic' }
        ], this.walls);
      }
    },
    // Chapter 9: 帝都 (Final Chapter)
    {
      id: 27, ch: 9, name: '貳拾捌 · 齒輪迷宮', bills: [9660, 28500, 73330], reward: 2480,
      slots: [2, 4, 13, 4, 2], walls: [],
      movers: [
        { x: 180, y: 303, w: 105, h: 15, minX: 125, maxX: 430, speed: 200, dir: 1 },
        { x: 370, y: 470, w: 105, h: 15, minX: 125, maxX: 430, speed: 220, dir: -1 }
      ],
      boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 155, y: 185, type: 'empty' }, { x: 238, y: 185, type: 'basic' }, { x: 318, y: 185, type: 'basic' }, { x: 401, y: 185, type: 'empty' },
          { x: 195, y: 238, type: 'empty' }, { x: 361, y: 238, type: 'empty' },
          { x: 145, y: 395, type: 'basic' }, { x: 278, y: 395, type: 'empty' }, { x: 411, y: 395, type: 'basic' },
          { x: 215, y: 535, type: 'empty' }, { x: 341, y: 535, type: 'empty' }
        ], this.walls);
      }
    },
    {
      id: 28, ch: 9, name: '貳拾玖 · 雙層天橋', bills: [10340, 27750, 70000], reward: 2800,
      slots: [3, 4, 14, 4, 3],
      walls: [[22, 210, 155, 300], [536, 210, 401, 300], [22, 475, 135, 565], [536, 475, 421, 565]],
      movers: [], boss: null,
      buildPegs() {
        return makeNailForest([
          { x: 215, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 341, y: 185, type: 'empty' },
          { x: 215, y: 280, type: 'basic' }, { x: 341, y: 280, type: 'basic' },
          { x: 165, y: 375, type: 'empty' }, { x: 278, y: 375, type: 'empty' }, { x: 391, y: 375, type: 'empty' },
          { x: 215, y: 465, type: 'empty' }, { x: 341, y: 465, type: 'empty' },
          { x: 278, y: 520, type: 'basic' }
        ], this.walls);
      }
    },
    {
      id: 29, ch: 9, name: '參拾 · 帝都總裁台', bills: [15340, 43330, 98000, 220830], reward: 3500,
      slots: [2, 5, 16, 5, 2], walls: [[22, 200, 160, 305], [536, 200, 396, 305]],
      movers: [
        { x: 240, y: 310, w: 96, h: 15, minX: 215, maxX: 341, speed: 210, dir: 1 },
        { x: 365, y: 505, w: 96, h: 15, minX: 125, maxX: 430, speed: 230, dir: -1 }
      ],
      boss: 'tycoon',
      buildPegs() {
        return makeNailForest([
          { x: 195, y: 185, type: 'empty' }, { x: 278, y: 185, type: 'basic' }, { x: 361, y: 185, type: 'empty' },
          { x: 225, y: 248, type: 'basic' }, { x: 331, y: 248, type: 'basic' },
          { x: 155, y: 435, type: 'empty' }, { x: 278, y: 435, type: 'empty' }, { x: 401, y: 435, type: 'empty' },
          { x: 215, y: 565, type: 'empty' }, { x: 341, y: 565, type: 'empty' }
        ], this.walls);
      }
    }
  ];

  // 失敗改為依波數退入場費後，第貳區（四國）起帳單整體 +20% 抵消風險下降；九州三關維持新手難度
  const LATE_BILL_SCALE = 1.2;
  // 2026-12-15 使用者實測第 20 關打到帳單 3.5 倍、第 18 關 3.2 倍 → 瀨戶起按地區再加碼
  // 逐關校準（sim/stage-expert.bench.mjs taichi:3、改造全滿）：讓「會打的機器人」最後一波營收÷帳單
  // 前段地區另設上限（四國 1.2、瀨戶 1.5、京阪 1.8、之後 2），免得新手配備打不過；
  // 使用者手打約是機器人的 2.5～3 倍，所以這份機器人量不到 1 的關卡實際上還是過得了
  // 落在 四國 1.8 → 瀨戶 1.4 → 京阪 1.15 → 箱根 1.0 → 蝦夷 0.9 → 下町 0.8 → 淺草 0.75 → 銀座 0.7 → 帝都 0.65
  const STAGE_BILL_FIT = [1,1,1,1.2,1.2,1.2,1.5,1.5,1.5,1.27,1.8,1.8,2.2,1.7,2.2,1.73,2.2,2.2,1.45,2.0,2.2,0.99,1.85,1.7,1.35,1.37,1.33,0.65,1.62,2.0];
  function chBillScale(ch, id) { return STAGE_BILL_FIT[id] || 1; }
  // 各波帳單的鬆緊（2026-12-15 使用者：繩子多才有爽感，規則不動，改把後面幾波的帳單拉高）
  // 實打第 7、8 關賺到帳單 15.6、14 倍，而第 1 波反而偏緊 → 第 1 波放鬆，連動開放後（第 5 關起）後段逐步調高，瀨戶最陡，京阪銜接
  // 量測：sim/link-spread.bench.mjs（會鋪盤湊繩子的機器人）
  // 2026-12-16 換上「注連繩加長」「一次拿兩張」後再拉一次：全滿時瀨戶末波多賺六到八成、四國京阪下町一到兩成半；銀座帝都本來就緊，不動
  const WAVE_BILL_FIT = { 1: [0.85, 1, 1.35, 1.75, 2.2], 2: [0.85, 1.1, 2, 3.2, 4.7], 3: [0.85, 1, 1.15, 1.35, 1.5], 6: [0.85, 0.95, 1.05, 1.1, 1.1] };
  const WAVE_BILL_FIT_REST = [0.85, 0.95, 1, 1, 1];
  STAGES.forEach(st => {
    if ((st.ch || 0) < CAMPAIGN_CHAPTERS && st.bills.length < 5) {
      let d = st.bills[st.bills.length - 1] - (st.bills[st.bills.length - 2] || 0);
      while (st.bills.length < 5) {
        d = Math.max(50, Math.round(d * 1.48 / 50) * 50);
        st.bills.push(st.bills[st.bills.length - 1] + d);
      }
    }
    if ((st.ch || 0) >= 1) st.bills = st.bills.map((b, w) => Math.round(b * LATE_BILL_SCALE * chBillScale(st.ch, st.id) * (((st.id > 3 && WAVE_BILL_FIT[st.ch]) || WAVE_BILL_FIT_REST)[w] || 1) / 50) * 50);
  });

  function isChapterUnlocked(chIdx) {
    if (chIdx <= 0) return true;
    if (STAGES.some(s => s.ch === chIdx && save.clearedStages.includes(s.id))) return true;
    const prevStages = STAGES.filter(s => s.ch === chIdx - 1);
    if (!prevStages.length) return true;
    // 2026-12-08 使用者要求：上一區的首領打倒才解鎖下一區（原本過 2 關就開）。已經打過關的地區不會再鎖回去
    return save.clearedStages.includes(prevStages[prevStages.length - 1].id);
  }

  function isStageUnlocked(st) {
    if (!isChapterUnlocked(st.ch)) return false;
    const idxInCh = st.id % 3;
    if (idxInCh === 0) return true;
    return save.clearedStages.includes(st.id) || save.clearedStages.includes(st.id - 1);
  }

  const CHAPTERS = ['壹·九州', '貳·四國', '參·瀨戶', '肆·京阪', '伍·箱根', '陸·蝦夷', '柒·下町', '捌·淺草', '玖·銀座', '拾·帝都', '挑戰'];

  // ---------- Daily Quests & Achievements ----------
  function getDailyQuests() {
    const rng = makeSeededRng('quests-' + getTodayKey());
    const pool = [
      { id: 'q_balls', title: '彈珠試手氣', titleJa: '試し打ち',   titleEn: 'Ball Launcher', target: 15,   key: 'ballsLaunched',  reward: 30, desc: '今日累計發射 15 顆彈珠', descJa: '本日累計 15 玉を発射する', descEn: 'Launch 15 balls today' },
      { id: 'q_cash',  title: '日進斗金',   titleJa: '商売繁盛',   titleEn: 'Daily Earner',  target: 2500, key: 'cashEarned',     reward: 35, desc: '今日累計賺取 $2,500 營收', descJa: '本日累計 $2,500 を稼ぐ', descEn: 'Earn $2,500 cash today' },
      { id: 'q_merge', title: '機關巧匠',   titleJa: 'からくり匠', titleEn: 'Tinkerer',      target: 4,    key: 'mergesOrSplits', reward: 30, desc: '今日升星零件或風車分流 4 次', descJa: '本日パーツ強化か分裂を 4 回行う', descEn: 'Upgrade or split 4 times today' },
      { id: 'q_waves', title: '連破帳單',   titleJa: '請求突破',   titleEn: 'Bill Crusher',  target: 6,    key: 'wavesCleared',   reward: 40, desc: '今日累計突破 6 個波次', descJa: '本日累計 6 波をクリアする', descEn: 'Clear 6 waves today' }
    ];
    return pool.sort(() => rng() - 0.5).slice(0, 3).map(q => ({ ...q, reward: questReward(q.reward) }));
  }
  // 懸賞金錠跟著最新一關入場費走：三張合計約七成入場費；前期至少給底價的兩倍（底價＝上面表裡的 reward）
  function questReward(base) { return Math.max(base * 2, Math.round(newestStageFee() * base / 150 / 10) * 10); }

  // 地區制霸：一區 3 關全過，當下發制霸賞＋送頭銜。舊的九州／四國／京阪制霸成就併進這裡（領過的不重發金錠）
  // ---- 功能照通關進度一項一項開（2026-12-15 重排，使用者：「功能都按通關進度解鎖，解鎖時提供教學」）----
  // at＝打過第幾關就開放。一關最多開一項；開放時跳一張會動的示範卡（FEAT_DEMO），
  // 要在盤面上用的功能，下一局再帶著玩家做一次（LESSONS）。新功能請排進空的關數，不要疊在同一關。
  const FEATURES = [
    { id: 'nudge', at: 1, zh: ['拍台', '拍一下機台，把珠子震回中間'], ja: ['台叩き', '台を叩いて、玉を真ん中へ戻す'], en: ['Nudge', 'Hit the machine to knock the ball back'] },
    { id: 'relics', at: 2, zh: ['御守', '過波可以挑，效果留到這局結束'], ja: ['お守り', '波クリアで選べる。効果はこの回ずっと'], en: ['Relics', 'Pick one after a wave. It lasts all run'] },
    { id: 'upgrades', at: 3, go: 'shop:upgrades', zh: ['齒輪改造', '花金錠，永久變強'], ja: ['歯車改造', '金塊でずっと強くなる'], en: ['Upgrades', 'Spend ingots, stay stronger for good'] },
    { id: 'link', at: 4, zh: ['注連連動', '相鄰異種零件牽繩，連撞觸發接力'], ja: ['注連連動', '隣り合う別部品を縄で繋ぎ連続発動'], en: ['Rope Relay', 'Link different adjacent parts to echo'] },
    { id: 'versus', at: 5, go: 'versus', cond: () => !!(save.ladder && save.ladder.games), zh: ['天下一番', '兩個人，搶同一張台'], ja: ['天下一番', '一台を二人で奪い合う'], en: ['Versus', 'Two players fight over one board'] },
    { id: 'marbles', at: 6, go: 'shop:marbles', zh: ['彈珠收藏', '換一顆珠，換一種打法'], ja: ['玉コレクション', '玉を替えると、打ち方も変わる'], en: ['Marbles', 'New marble, new playstyle'] },
    { id: 'branch', at: 7, zh: ['★3 改裝', '零件升到 ★3，兩種改法選一種'], ja: ['★3 改造', '★3 になったら、改造を 1 つ選ぶ'], en: ['★3 Mods', 'At ★3, choose one of two mods'] },
    { id: 'soul', at: 8, go: 'shop:marbles', zh: ['魂匣', '磨滿、用 10 局得\u2060魂，裝到別顆珠'], ja: ['魂匣', '磨き切って10回使うと魂が宿る。別の玉へ'], en: ['Soul Box', 'Max a marble and play it 10 times. Its soul fits another'] },
    { id: 'twists', at: 9, zh: ['店裡有驚喜', '盤面會跑出招財貓，快撞牠'], ja: ['店のハプニング', '招き猫が出たら、すぐ当てよう'], en: ['Surprises', 'A lucky cat may run by. Hit it!'] },
    { id: 'challenge', at: 12, go: 'challenge', zh: ['挑戰', '每天一張新台，打完看排名'], ja: ['チャレンジ', '毎日新しい台。順位もつく'], en: ['Challenges', 'A new board daily, with rankings'] }
  ];
  const featureMet = f => (save.clearedStages || []).includes(f.at - 1) || !!(f.cond && f.cond());
  function featureOn(id) {
    const f = FEATURES.find(x => x.id === id);
    if (!f) return true;
    if (Array.isArray(save.featSeen) && save.featSeen.includes(id)) return true;
    return featureMet(f);
  }
  // 盤面上的功能：只有主線闖關照進度開，每日、無盡、名台、對戰都已經是後面才開的模式
  const playOn = id => !run || run.mode !== 'campaign' || featureOn(id);
  function featureWhere(id) { const f = FEATURES.find(x => x.id === id); return f ? L(`打過第 ${f.at} 關`, `第${f.at}台クリア`, `Clear stage ${f.at}`) : ''; }
  // 商店分頁的紅點：齒輪改造／彈珠收藏剛解鎖、玩家還沒打開過時提醒「可以來這強化」
  function shopHasNew() {
    const seen = save.shopSeen || {};
    return (featureOn('upgrades') && !seen.upgrades) || (featureOn('marbles') && !seen.marbles);
  }
  function markShopSeen(view) {
    if (view !== 'upgrades' && view !== 'marbles') return;
    const seen = save.shopSeen || {};
    if (seen[view]) return;
    save.shopSeen = { ...seen, [view]: 1 };
    persist();
  }
  // 老玩家：已經達成的全部當作看過，不連跳說明卡；規則改過的「零件搭配」「三件成套」還是會教一次
  function featureMigrate() {
    if (save.featVer === 4 && Array.isArray(save.featSeen)) return;
    const had = Array.isArray(save.featSeen) ? save.featSeen : [];
    const met = FEATURES.filter(featureMet).map(f => f.id);
    save.featSeen = [...new Set([...had.filter(id => id !== 'grow' && id !== 'family'), ...((save.clearedStages || []).length > 0 ? met : [])])];
    const prevVer = save.featVer || 0;
    const prevDone = Array.isArray(save.lessonDone) ? save.lessonDone : save.featSeen.slice();
    save.lessonDone = prevDone.filter(id => id !== 'link' && id !== 'grow' && id !== 'family' && (prevVer >= 3 || id !== 'nudge'));
    save.featVer = 4;
  }
  // 下一個會開放的功能（結算畫面預告用）
  function featureNext() {
    const f = FEATURES.find(x => !featureOn(x.id));
    return f ? { f, name: L(f.zh[0], f.ja[0], f.en[0]), where: featureWhere(f.id) } : null;
  }
  // 回主頁時：剛達成、還沒看過的功能跳示範卡（一次一張，關掉後下一次回主頁再跳下一張）
  let featureRetry = 0;
  function featureAnnounce() {
    featureMigrate();
    const f = FEATURES.find(x => !save.featSeen.includes(x.id) && featureMet(x));
    const soul = f || !featureOn('soul') ? null : Object.keys(SOULS).find(id => soulOwned(id) && !(save.soulSeen || []).includes(id));
    if (!f && !soul) return;
    if (run || hubView.classList.contains('hidden')) return;
    // 有別的視窗（新國解禁、劇情、結算）開著就等它關掉再跳
    if (storyOpen || document.querySelector('.modal:not(.hidden)')) {
      if (featureRetry++ < 60) setTimeout(featureAnnounce, 800);
      return;
    }
    featureRetry = 0;
    if (soul) {
      save.soulSeen = [...(save.soulSeen || []), soul];
      persist();
      openSoulGain(soul);
      return;
    }
    save.featSeen.push(f.id);
    persist();
    openFeatureCard(f);
  }
  // 木招牌用的木紋
  function setWood(el) { if (el && !el.style.getPropertyValue('--wood')) el.style.setProperty('--wood', `url(${woodTexture('light')})`); }
  // 在畫布上循環播一段示範動畫（同時只播一段）；畫布離開畫面就自己停
  let featDemoRaf = 0;
  function playDemo(cv, demo) {
    if (featDemoRaf) cancelAnimationFrame(featDemoRaf);
    const c = cv.getContext('2d'), t0 = performance.now();
    const tick = now => {
      if (!cv.isConnected || !cv.offsetWidth) { featDemoRaf = 0; return; }
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, 300, 170);
      if (demo) demo(c, Math.max(0, now - t0) / 1000);
      featDemoRaf = requestAnimationFrame(tick);
    };
    featDemoRaf = requestAnimationFrame(tick);
  }
  // 木招牌＋一張紙札＋一句話＋按鈕。buttons：[字, 樣式, 動作]
  function openDemoPaper(o) {
    const old = document.getElementById('featModal');
    if (old) old.remove();
    const w = document.createElement('div');
    w.id = 'featModal';
    w.className = 'modal show-modal feat-modal';
    w.innerHTML = `<div class="show-tray"><h2 class="draft-sign">${escHtml(o.title)}</h2>
      <div class="show-paper demo-paper">${o.tag ? `<em class="draft-tag">${escHtml(o.tag)}</em>` : ''}
      <canvas class="demo-cv" width="600" height="340"></canvas>
      <p class="demo-say">${escHtml(o.say)}</p>${o.extra || ''}</div>
      <div class="show-actions"></div></div>`;
    setWood(w);
    o.buttons.forEach(([label, cls, fn]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `show-btn ${cls}`; b.textContent = label;
      b.addEventListener('click', () => { sfxWoodThud(); cancelAnimationFrame(featDemoRaf); featDemoRaf = 0; w.remove(); fn(); });
      w.querySelector('.show-actions').appendChild(b);
    });
    (eventModal.parentNode || document.body).appendChild(w);
    playDemo(w.querySelector('canvas'), o.demo);
  }
  // 新功能示範卡。info＝打到一半點「？」看說明：只有一個關閉鈕
  function openFeatureCard(f, info) {
    openDemoPaper({
      title: L(f.zh[0], f.ja[0], f.en[0]), tag: info ? '' : L('新開放', '新開放', 'NEW'),
      say: L(f.zh[1], f.ja[1], f.en[1]), extra: f.id === 'nudge' ? nudgeCostHtml() : '', demo: FEAT_DEMO[f.id],
      buttons: info ? [[L('知道了', 'わかった', 'Got it'), '', () => {}]]
        : [[L('等一下', 'あとで', 'Later'), 'ghost', () => renderHub()],
          [f.go ? L('去看看', '見に行く', 'Take me there') : L('去試試', '試しに行く', 'Try it'), '', () => featureGo(f.go || 'play')]]
    });
    if (!info) sfxRegionUnlock();
  }
  // 拍台的代價：三格數字，不寫句子
  function nudgeCostHtml() {
    const t = [[L('第 1 下', '1回目', '1st'), '−10%'], [L('第 2 下', '2回目', '2nd'), '−30%'], [L('第 3 下', '3回目', '3rd'), L('故障', '故障', 'Tilt')]];
    return `<div class="demo-chips">${t.map(([a, b], i) => `<span class="${i === 2 ? 'bad' : ''}"><small>${a}</small><b>${b}</b></span>`).join('')}</div>`;
  }
  // 示範動畫（畫布 300x170）。只用遊戲裡本來的零件、彈珠與剪影，每段 2.4～3 秒循環
  const fdPeg = (c, k, x, y, r = 19, lv = 1, spin = 0) => drawShowaPeg(c, k, x, y, r, THEMES[0], 0, spin, false, lv);
  const fdBall = (c, x, y, r = 9, i = 0) => drawMarbleShowa(c, MARBLES[i], x, y, r);
  const fdText = (c, t, x, y, px = 20, col = '#a82b24') => {
    c.save(); c.font = canvasFont(900, px); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = px * 0.28; c.strokeStyle = '#fff8ea'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); c.restore();
  };
  const fdRope = (c, x1, y1, x2, y2, hot = 0) => {
    c.save(); c.lineCap = 'round'; c.strokeStyle = hot > 0 ? '#fde047' : '#5c3419'; c.lineWidth = 8 + hot * 3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = '#c8342b'; c.lineWidth = 4.5; c.setLineDash([7, 7]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
  };
  // 沿路線走：pts＝[秒, x, y]，中間用拋物線補彈跳感
  const fdPath = (t, pts, hop = 16) => {
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) {
      const [a, x1, y1] = pts[i - 1], [b, x2, y2] = pts[i], k = (t - a) / (b - a);
      return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k - Math.sin(k * Math.PI) * hop];
    }
    const e = pts[pts.length - 1]; return [e[1], e[2]];
  };
  const fdSlots = c => ['x1', 'x2', 'x5', 'x2', 'x1'].forEach((m, i) => {
    c.fillStyle = i === 2 ? '#a82b24' : '#3a2113'; c.fillRect(32 + i * 48, 140, 45, 26);
    c.fillStyle = '#f7ebd2'; c.font = canvasFont(900, 14); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m, 54 + i * 48, 154);
  });
  const fdSil = (c, fn, col, x, y, sz, key) => { if (fn) c.drawImage(silCanvas(fn, col, 0, key), x - sz / 2, y - sz / 2, sz, sz); };
  const FEAT_DEMO = {
    nudge(c, s) {
      const t = s % 2.6, hit = t > 1 && t < 1.25;
      c.save(); if (hit) { c.translate(-7, 3); c.rotate(-0.025); }
      fdSlots(c);
      [[24, 'nudgeL', hit], [276, 'nudgeR', false]].forEach(([bx, ic, on]) => {
        const y = on ? 114 : 108;
        c.fillStyle = '#3a1c0d'; c.beginPath(); c.arc(bx, 114, 21, 0, 7); c.fill();
        c.fillStyle = on ? '#f0c649' : '#c8342b'; c.strokeStyle = '#1a120c'; c.lineWidth = 2.5; c.beginPath(); c.arc(bx, y, 20, 0, 7); c.fill(); c.stroke();
        c.drawImage(uiIconCanvas(ic, on ? '#a82b24' : '#f7ebd2'), bx - 13, y - 13, 26, 26);
      });
      const [x, y] = t < 1 ? fdPath(t, [[0, 206, 8], [1, 236, 72]], 0) : fdPath(t, [[1, 236, 72], [1.8, 150, 138]], 34);
      fdBall(c, x, y, 10); c.restore();
      if (hit) { c.strokeStyle = '#a82b24'; c.lineWidth = 4; c.lineCap = 'round'; [[40, 84, 50, 74], [46, 96, 60, 92], [28, 80, 30, 66]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }); }
      if (t > 1.8) fdText(c, 'x5', 150, 112, 26);
    },
    relics(c, s) {
      const t = s % 3;
      RELICS.slice(0, 3).forEach((r, i) => {
        const on = i === 1 && t > 1, x = 62 + i * 88, y = on ? 78 : 88;
        c.globalAlpha = t > 1 && i !== 1 ? 0.35 : 1;
        c.fillStyle = on ? '#fff8ea' : '#e4d3ac'; c.strokeStyle = on ? '#a82b24' : '#5c3419'; c.lineWidth = on ? 4 : 2;
        c.beginPath(); c.roundRect(x - 36, y - 52, 72, 104, 6); c.fill(); c.stroke();
        drawRelicSeal(c, r, x, y, 24); c.globalAlpha = 1;
      });
    },
    upgrades(c, s) {
      const n = Math.min(3, Math.floor((s % 3) / 0.75));
      c.drawImage(uiIconCanvas('gear', '#5c3419'), 44, 34, 96, 96);
      for (let i = 0; i < 3; i++) { const h = 34 + i * 26; c.fillStyle = i < n ? '#a82b24' : '#d8c59c'; c.strokeStyle = '#2b1b12'; c.lineWidth = 2; c.fillRect(170 + i * 34, 134 - h, 26, h); c.strokeRect(170 + i * 34, 134 - h, 26, h); }
    },
    link(c, s) {
      const t = s % 2.6, a = t > 0.6, b = t > 1.3;
      fdRope(c, 105, 100, 200, 92, b && t < 1.8 ? 1 : a && !b ? 0.5 : 0);
      fdPeg(c, 'gold', 105, 100, a && t < 0.75 ? 23 : 19); fdPeg(c, 'abacus', 200, 92, b && t < 1.45 ? 23 : 19);
      const [x, y] = fdPath(t, [[0, 78, 0], [0.6, 96, 76], [1.3, 196, 68], [2.3, 262, 190]], 26);
      fdBall(c, x, y);
      if (b) fdText(c, L('連動!', '連動!', 'RELAY!'), 152, 40, 26);
    },
    versus(c, s) {
      const t = s % 2.4;
      c.fillStyle = 'rgba(168,43,36,0.16)'; c.fillRect(0, 0, 150, 170); c.fillStyle = 'rgba(36,80,143,0.18)'; c.fillRect(150, 0, 150, 170);
      [[78, 70], [120, 112], [222, 70], [180, 112]].forEach(([x, y], i) => { c.strokeStyle = i < 2 ? '#a82b24' : '#24508f'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 23, 0, 7); c.stroke(); fdPeg(c, i % 2 ? 'mult' : 'gold', x, y, 16); });
      const [x, y] = fdPath(t, [[0, 40, 0], [0.8, 84, 46], [1.5, 130, 90], [2.2, 150, 150]], 18);
      fdBall(c, x, y, 9, 1); fdBall(c, 300 - x, y - 4, 9, 2);
    },
    marbles(c, s) {
      const t = (s * 0.7) % 5;
      for (let i = 0; i < 5; i++) { const d = (((i - t) % 5) + 7.5) % 5 - 2.5, k = Math.max(0.45, 1 - Math.abs(d) * 0.35); fdBall(c, 150 + d * 68, 84, 32 * k, i); }
    },
    soul(c, s) { // 磨滿 → 魂進匣 → 裝到另一顆珠
      const t = s % 4.2, n = Math.min(3, Math.floor(t / 0.35)), ease = k => k * k * (3 - 2 * k), seg = (a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
      c.fillStyle = '#4a1511'; c.fillRect(0, 0, 300, 170);
      c.fillStyle = '#120807'; c.strokeStyle = '#d9a53c'; c.lineWidth = 3; c.beginPath(); c.roundRect(120, 62, 60, 52, 5); c.fill(); c.stroke();
      c.fillStyle = '#6e1a15'; c.fillRect(127, 69, 46, 38);
      fdBall(c, 56, 84, 27, 7);
      for (let i = 0; i < 3; i++) { c.save(); c.translate(38 + i * 18, 132); c.rotate(Math.PI / 4); c.fillStyle = i < n ? '#f0d078' : 'rgba(0,0,0,.4)'; c.strokeStyle = '#f0d078'; c.lineWidth = 1.5; c.fillRect(-5, -5, 10, 10); c.strokeRect(-5, -5, 10, 10); c.restore(); }
      fdBall(c, 244, 84, 27, 8);
      fdText(c, `${Math.min(10, Math.floor(t / 0.11))}/10`, 56, 34, 22);
      if (t > 3.1) soulOrbit(c, ['sakura'], 244, 84, 36, 9, t, false);
      else if (t > 1.1) {
        const a = seg(1.1, 1.8), b = seg(2.3, 3.1);
        drawSoul(c, 'sakura', 56 + 94 * a + 94 * b, 84 - Math.sin((b > 0 ? b : a) * Math.PI) * 44, 15, t);
      }
      if (t > 3.1) fdText(c, 'x1.25', 244, 136, 24);
    },
    branch(c, s) {
      const t = s % 3.2, n = Math.min(3, 1 + Math.floor(t / 0.5));
      if (t < 1.6) { fdPeg(c, 'gold', 150, 96, 32, n); fdText(c, `★${n}`, 150, 30, 26); }
      else ['a', 'b'].forEach((k, i) => { const x = 92 + i * 116; c.fillStyle = i ? '#2d5f8a' : '#c8342b'; c.strokeStyle = '#1a120c'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 42, 22, 84, 122, 6); c.fill(); c.stroke(); fdSil(c, BRANCH_SIL[`gold_${k}`], '#fff8ea', x, 82, 70, `br_gold_${k}`); });
    },
    twists(c, s) {
      const t = s % 3, hit = t > 1.6, cx = hit ? 168 : 40 + t * 80;
      c.drawImage(silCanvas(EV_SIL.neko, EV_COL.neko, Math.sin(t * 9) * 0.3), cx - 42, 60 - (hit ? 8 : 0), 84, 84);
      const [x, y] = fdPath(t, [[0, 230, -20], [1.6, 176, 52], [2.6, 290, 190]], 12);
      fdBall(c, x, y);
      if (hit) fdText(c, '$$$', 168, 36, 30);
    },
    challenge(c, s) {
      const d = Math.floor(s / 0.9);
      c.drawImage(uiIconCanvas('challenge', '#a82b24'), 38, 30, 108, 108);
      c.fillStyle = '#fff8ea'; c.strokeStyle = '#2b1b12'; c.lineWidth = 3; c.fillRect(172, 34, 88, 100); c.strokeRect(172, 34, 88, 100);
      c.fillStyle = '#a82b24'; c.fillRect(172, 34, 88, 24);
      fdText(c, String(15 + d % 4), 216, 98, 42, '#2b1b12');
    }
  };
  // 「怎麼玩」的基本示範：跟 FEAT_DEMO 同一套畫布
  const BASIC_DEMO = {
    goal(c, s) {
      const k = Math.min(1, (s % 3.2) / 1.7), won = k >= 1;
      c.fillStyle = '#3a2113'; c.fillRect(40, 92, 196, 30); c.fillStyle = won ? '#a82b24' : '#c9973b'; c.fillRect(44, 96, 188 * k, 22);
      c.drawImage(uiIconCanvas('goal', '#a82b24'), 234, 58, 46, 46);
      fdText(c, `$${Math.round(850 * k)}`, 138, 58, 40, won ? '#a82b24' : '#2b1b12');
      if (won) { c.save(); c.translate(140, 108); c.rotate(-0.14); c.fillStyle = '#c8342b'; c.strokeStyle = '#fff3dc'; c.lineWidth = 3; c.beginPath(); c.roundRect(-46, -20, 92, 40, 5); c.fill(); c.stroke(); c.fillStyle = '#fff3dc'; c.font = canvasFont(900, 24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L('過關', 'クリア', 'CLEAR'), 0, 1); c.restore(); }
    },
    launch(c, s) {
      const t = s % 2.8, hold = t < 1.1, k = hold ? t / 1.1 : 0;
      c.strokeStyle = '#5c3419'; c.lineWidth = 5; c.beginPath(); c.moveTo(196, 166); c.lineTo(196, 34); c.quadraticCurveTo(190, 8, 150, 12); c.stroke(); c.beginPath(); c.moveTo(238, 166); c.lineTo(238, 24); c.stroke();
      const py = 112 + k * 26;
      c.strokeStyle = '#8a6d4b'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(i % 2 ? 208 : 226, py + 8 + i * (158 - py) / 6); c.stroke();
      c.fillStyle = '#a82b24'; c.fillRect(202, py, 30, 10);
      const [x, y] = hold ? [217, py - 11] : fdPath(t - 1.1, [[0, 217, 101], [0.28, 217, 22], [0.5, 170, 26], [1.1, 112, 92], [1.6, 76, 190]], 8);
      fdBall(c, x, y, 11);
      const b = hold ? 4 : 0;
      c.fillStyle = '#3a1c0d'; c.beginPath(); c.arc(66, 82, 37, 0, 7); c.fill();
      c.fillStyle = hold ? '#f0c649' : '#c8342b'; c.strokeStyle = '#1a120c'; c.lineWidth = 3; c.beginPath(); c.arc(66, 74 + b, 35, 0, 7); c.fill(); c.stroke();
      c.drawImage(uiIconCanvas('launch', hold ? '#a82b24' : '#f7ebd2'), 42, 50 + b, 48, 48);
    },
    place(c, s) {
      const t = s % 2.8, k = Math.min(1, Math.max(0, (t - 0.3) / 0.6)), e = k * k * (3 - 2 * k), on = k >= 1;
      [[70, 46], [150, 78], [230, 46]].forEach(([x, y]) => drawShowaPeg(c, 'empty', x, y, 19, THEMES[0], 0, 0, true, 1));
      c.fillStyle = '#3a2113'; c.fillRect(40, 126, 220, 40);
      ['gold', 'split', 'mult'].forEach((p, i) => { if (i || k <= 0) fdPeg(c, p, 80 + i * 70, 146, 15); });
      if (k > 0) fdPeg(c, 'gold', 80 + 70 * e, 146 - 68 * e, 15 + 6 * e + (on && t < 1.05 ? 5 : 0));
      if (t > 1.3) { const [x, y] = fdPath(t - 1.3, [[0, 118, -12], [0.5, 142, 48], [1.1, 214, 196]], 12); fdBall(c, x, y); }
      if (t > 1.8) fdText(c, '+$18', 198, 98, 26);
    },
    star(c, s) {
      const t = s % 3.4, n = Math.min(3, 1 + Math.floor(Math.max(0, t - 0.1) / 0.95)), f = (Math.max(0, t - 0.1) % 0.95) / 0.95, up = f < 0.18 && n > 1 && t < 2.9;
      fdPeg(c, 'gold', 150, 100, 36 + (up ? 7 : 0), n);
      if (n < 3 && f > 0.35) { const q = (f - 0.35) / 0.65; c.globalAlpha = 0.95; fdPeg(c, 'gold', 262 - 92 * q * q, 34 + 46 * q * q, 22); c.globalAlpha = 1; }
      fdText(c, '★'.repeat(n), 150, 30, 30);
    },
    pull(c, s) {
      const t = s % 2.8, k = Math.min(1, Math.max(0, (t - 0.9) / 0.6)), e = k * k * (3 - 2 * k);
      drawShowaPeg(c, 'empty', 106, 66, 22, THEMES[0], 0, 0, true, 1);
      c.drawImage(uiIconCanvas('pull', t > 0.5 ? '#a82b24' : '#5c3419'), 190, 26, 70, 70);
      c.fillStyle = '#3a2113'; c.fillRect(40, 126, 220, 40);
      fdPeg(c, 'gold', 106 + 44 * e, 66 + 80 * e, 24 - 8 * e, 2);
      if (k >= 1) fdText(c, '★★', 196, 146, 22, '#c9973b');
    },
    tulip(c, s) {
      const t = s % 2.8, on = t > 0.8;
      fdSlots(c);
      c.strokeStyle = on ? '#f0c649' : '#a82b24'; c.lineWidth = 5; c.beginPath(); c.arc(150, 62, 29, 0, 7); c.stroke();
      c.drawImage(uiIconCanvas('tulip', '#a82b24'), 130, 42, 40, 40);
      const [x, y] = fdPath(t, [[0, 112, -14], [0.8, 150, 62], [1.6, 194, 118], [2, 206, 190]], 8);
      fdBall(c, x, y);
      if (on) { c.fillStyle = '#a82b24'; c.fillRect(124, 134, 53, 34); fdText(c, 'x8', 150, 151, 25 + (t < 1.1 ? 6 : 0)); }
    },
    gimmick(c, s) {
      const t = s % 2.6, on = t > 0.9;
      [['#1c4e41', 'gimmick', 78], ['#8a2019', 'boss', 222]].forEach(([col, ic, x], i) => {
        const p = (i ? t > 1.6 : on && t < 1.6) ? 5 : 0;
        c.fillStyle = '#1a120c'; c.beginPath(); c.roundRect(x - 50, 42, 100, 92, 8); c.fill();
        c.fillStyle = col; c.strokeStyle = '#f0d078'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 50, 36 + p, 100, 90, 8); c.fill(); c.stroke();
        c.drawImage(uiIconCanvas(ic, '#f7ebd2'), x - 32, 49 + p, 64, 64);
      });
    }
  };
  const BASIC_PAGES = [
    ['goal', '賺過帳單，就過關', '請求額を超えればクリア', 'Beat the bill to clear'],
    ['launch', '按住，放開就發射', '長押しして、離すと発射', 'Hold, then release'],
    ['place', '零件裝進空釘孔', '部品を空き穴に付ける', 'Put parts in empty sockets'],
    ['star', '同款疊上去，升到 ★3', '同じ部品を重ねて ★3 まで', 'Stack the same part up to ★3'],
    ['pull', '裝錯可以拆，星星不會少', '外しても星は減らない', 'Pull a part out, keep its stars'],
    ['tulip', '穿過花瓣，中央倍率變高', '花を通ると、中央の倍率アップ', 'Pass the petals: center pays more'],
    ['gimmick', '點上面的牌子，看這關規則', '上の札で、この台のルール', 'Tap the tags up top for stage rules']
  ];
  function featureGo(go) {
    if (go === 'play') { // 盤面功能：直接到目前打到的那一區選台
      const st = STAGES.find(x => isStageUnlocked(x) && !(save.clearedStages || []).includes(x.id)) || STAGES[0];
      activeTab = 'stages'; activeChapter = st.ch || 0; hubStageView = 'region';
    } else if (go === 'shop:upgrades' || go === 'shop:marbles') {
      activeTab = 'shop';
      shopView = go === 'shop:upgrades' ? 'upgrades' : 'marbles';
    } else {
      activeTab = 'stages';
      hubStageView = go;
    }
    renderHub();
  }

  const REGION_CONQUER_REWARD = [70, 110, 130, 160, 190, 220, 250, 280, 320, 360];
  const REGION_CONQUER_LEGACY_ACH = { 0: 'ach_ch1', 1: 'ach_shikoku', 3: 'ach_gion' };
  const REGION_SHORT = [['九州', '九州', 'Kyushu'], ['四國', '四国', 'Shikoku'], ['瀨戶', '瀬戸', 'Seto'], ['京阪', '京阪', 'Kansai'], ['箱根', '箱根', 'Hakone'],
    ['蝦夷', '蝦夷', 'Ezo'], ['下町', '下町', 'Alley'], ['淺草', '浅草', 'Asakusa'], ['銀座', '銀座', 'Ginza'], ['帝都', '帝都', 'Teito']];
  function regionShort(ch) { const r = REGION_SHORT[ch] || REGION_SHORT[0]; return L(r[0], r[1], r[2]); }
  function nextRegionTarget() { for (let c = 0; c < CAMPAIGN_CHAPTERS; c++) if (!regionConquered(c)) return c; return -1; }
  function regionConquered(ch) {
    const st = STAGES.filter(s => s.ch === ch);
    return st.length > 0 && st.every(s => save.clearedStages.includes(s.id));
  }
  function conqueredCount() { let n = 0; for (let c = 0; c < CAMPAIGN_CHAPTERS; c++) if (regionConquered(c)) n++; return n; }
  /** 剛制霸就記下來並發金錠，回傳這次發的錠數；已發過或還沒制霸回傳 -1 */
  function grantRegionConquest(ch) {
    if (!Array.isArray(save.conqueredRegions)) save.conqueredRegions = [];
    if (save.conqueredRegions.includes(ch) || !regionConquered(ch)) return -1;
    save.conqueredRegions.push(ch);
    const legacy = REGION_CONQUER_LEGACY_ACH[ch];
    const amt = legacy && (save.claimedAch || []).includes(legacy) ? 0 : (REGION_CONQUER_REWARD[ch] || 0);
    save.gems += amt;
    return amt;
  }
  // 成就：一種一格印章，每格分好幾級 [目標, 金錠]，領完這級就換下一級。已達成的進度照算，不用重打
  // 第三欄是舊版成就的 id，領過的不重發；其他級的 id 是「種類:目標」
  const achSum = o => Object.values(o || {}).reduce((a, x) => a + (Number(x) || 0), 0);
  const ACH_CHAINS = [
    { id: 'stage',   icon: 'stages',  now: () => save.clearedStages.length, t: n => [`過 ${n} 關`, `${n}台クリア`, `${n} stages`], tiers: [[1, 30, 'ach_first'], [5, 60], [10, 120], [15, 240, 'ach_alljapan'], [20, 300], [25, 400]] },
    { id: 'boss',    icon: 'boss',    now: () => (save.clearedStages.includes(29) ? 1 : 0), t: () => ['打倒總裁', '総裁撃破', 'Final boss'], tiers: [[1, 450, 'ach_tycoon']] },
    { id: 'cash',    icon: 'cash',    money: true, now: () => save.stats.maxCashRun, t: n => [`一局 $${achNum(n)}`, `1回 $${achNum(n)}`, `$${achNum(n)} run`], tiers: [[3000, 45, 'ach_3k'], [20000, 110, 'ach_20k'], [100000, 200], [500000, 350], [1000000, 500]] },
    { id: 'star3',   glyph: '★3',     now: () => save.stats.star3Built, t: n => [`做 ${n} 個 ★3`, `★3 を${n}個`, `Build ${n} ★3`], tiers: [[1, 65, 'ach_star3'], [10, 100], [50, 200], [200, 400]] },
    { id: 'jackpot', icon: 'tulip',   now: () => save.stats.maxJackpotsRun, t: n => [`一局大當 ${n} 次`, `1回で大当り${n}`, `${n} jackpots a run`], tiers: [[5, 75, 'ach_jackpot5'], [10, 150], [20, 300]] },
    { id: 'link',    icon: 'rope',    now: () => save.stats.links, t: n => [`連動 ${n} 次`, `連動 ${n}回`, `${n} relays`], tiers: [[10, 40], [100, 100], [500, 200], [2000, 400]] },
    { id: 'balls',   icon: 'launch',  now: () => save.stats.balls, t: n => [`打 ${n} 顆珠`, `${n}玉打つ`, `Launch ${n}`], tiers: [[100, 40], [500, 100], [2000, 200], [5000, 400]] },
    { id: 'waves',   icon: 'goal',    now: () => Math.max(save.stats.waves, save.clearedStages.length * 5), t: n => [`過 ${n} 波`, `${n}波クリア`, `${n} waves`], tiers: [[20, 40], [100, 120], [300, 250], [1000, 500]] },
    { id: 'relicrun', glyph: '守',    now: () => save.stats.maxRelicsRun, t: n => [`一局 ${n} 個御守`, `1回でお守り${n}`, `${n} relics a run`], tiers: [[4, 80, 'ach_relic4'], [6, 150], [8, 300]] },
    { id: 'relics',  icon: 'codex',   now: () => save.discoveredRelics.length, t: n => [`見過 ${n} 種御守`, `お守り${n}種`, `Find ${n} relics`], tiers: [[5, 40], [10, 80], [15, 150], [21, 300]] },
    { id: 'marbles', icon: 'marble',  now: () => save.unlockedMarbles.length, t: n => [`${n} 種彈珠`, `玉 ${n}種`, `${n} marbles`], tiers: [[3, 60], [6, 120, 'ach_marble6'], [8, 250], [10, 500]] },
    { id: 'polish',  icon: 'balls',   now: () => achSum(save.marbleLv), t: n => [`研磨 ${n} 級`, `研磨 ${n}段`, `Polish ${n} lv`], tiers: [[1, 50], [3, 120], [9, 300]] },
    { id: 'gear',    icon: 'gear',    now: () => UPGRADES.reduce((a, u) => a + (Number(save.upgrades[u.id]) || 0), 0), t: n => [`改造 ${n} 級`, `改造 ${n}段`, `${n} upgrades`], tiers: [[3, 50], [10, 120], [20, 250], [28, 500, 'gear:29']] },
    { id: 'keeps',   icon: 'map',     now: () => (save.artifacts || []).length, t: n => [`${n} 件名物`, `名物 ${n}点`, `${n} keepsakes`], tiers: [[1, 50], [3, 120], [6, 250], [9, 500]] },
    { id: 'endless', icon: 'endless', now: () => save.endlessBestWave, t: n => [`無盡 ${n} 波`, `無尽 ${n}波`, `Endless ${n}`], tiers: [[8, 100, 'ach_endless8'], [10, 150], [12, 250], [15, 400]] },
    { id: 'quests',  icon: 'retry',   now: () => save.stats.quests, t: n => [`領 ${n} 張懸賞`, `懸賞 ${n}枚`, `${n} bounties`], tiers: [[5, 40], [20, 100], [60, 200], [150, 400]] },
    { id: 'daily',   icon: 'daily',   now: () => save.stats.dailies, t: n => [`每日番付 ${n} 天`, `日替わり ${n}日`, `${n} daily wins`], tiers: [[1, 30], [7, 120], [30, 400]] },
    { id: 'bots',    icon: 'bot',     now: () => achSum(save.vsBotWins), t: n => [`贏師傅 ${n} 次`, `師匠に${n}勝`, `Beat masters ${n}`], tiers: [[1, 30], [5, 80], [20, 200]] },
    { id: 'online',  icon: 'online',  now: () => (save.ladder || {}).wins, t: n => [`線上 ${n} 勝`, `オンライン${n}勝`, `${n} online wins`], tiers: [[1, 40], [10, 120], [50, 300], [100, 500]] },
    { id: 'conquer', icon: 'challenge', now: () => (save.conqueredRegions || []).length, t: n => [`制霸 ${n} 區`, `${n}地区制覇`, `${n} regions won`], tiers: [[1, 40], [3, 100], [6, 200], [10, 400]] }
  ];
  const ACH_TOTAL = ACH_CHAINS.reduce((a, c) => a + c.tiers.length, 0);
  function achNum(n) { return n >= 1e6 ? L(`${n / 1e4} 萬`, `${n / 1e4}万`, `${n / 1e6}M`) : n >= 1e4 ? L(`${Math.floor(n / 1e3) / 10} 萬`, `${Math.floor(n / 1e3) / 10}万`, `${Math.floor(n / 1e3)}K`) : Math.floor(n).toLocaleString('en-US'); }
  const achTierId = (c, i) => c.tiers[i][2] || `${c.id}:${c.tiers[i][0]}`;
  const achClaimedN = c => c.tiers.filter((_, i) => save.claimedAch.includes(achTierId(c, i))).length;
  // 一格現在的樣子：下一個還沒領的級；ready＝可領的級數
  function achState(c) {
    const cur = Math.max(0, Math.floor(Number(c.now()) || 0));
    const open = c.tiers.map((_, i) => i).filter(i => !save.claimedAch.includes(achTierId(c, i)));
    const i = open.length ? open[0] : c.tiers.length - 1;
    return { cur, i, goal: c.tiers[i][0], reward: c.tiers[i][1], done: !open.length, ready: open.filter(k => cur >= c.tiers[k][0]).length };
  }
  function achReadyN() { return ACH_CHAINS.reduce((a, c) => a + achState(c).ready, 0); }
  /** 領這一格的下一級，回傳金錠數；還不能領回傳 0 */
  function achClaim(c) {
    const s = achState(c);
    if (s.done || s.cur < s.goal) return 0;
    save.claimedAch.push(achTierId(c, s.i));
    save.gems += s.reward;
    return s.reward;
  }
  function achClaimAll() {
    let sum = 0;
    ACH_CHAINS.forEach(c => { let n; while ((n = achClaim(c)) > 0) sum += n; });
    return sum;
  }

  // 懸賞札與朱印的卡面：圖示＋幾個字，完整說明放在長按提示
  const QUEST_FACE = {
    q_balls: { icon: 'launch', what: ['打彈珠', '玉を打つ', 'Launch'], goal: ['15 顆', '15玉', '15'] },
    q_cash: { icon: 'cash', what: ['賺錢', '稼ぐ', 'Earn'], goal: ['$2,500', '$2,500', '$2,500'] },
    q_merge: { icon: 'gear', what: ['升星、分裂', '強化・分裂', 'Star / Split'], goal: ['4 次', '4回', '4x'] },
    q_waves: { icon: 'goal', what: ['過波', '波クリア', 'Clear'], goal: ['6 波', '6波', '6 waves'] }
  };

  // ---------- Cached Stage-Specific Showa Scenery Backboards ----------
  const boardCache = new Map();
  function drawDistrictScenery(c, stage, th) {
    const cx = CHUTE_X / 2;
    const ch = stage.ch || 0;
    const vistaImg = VISTA_IMAGES[ch];
    if (vistaImg && vistaImg.complete && vistaImg.naturalWidth > 0) {
      c.save();
      c.globalAlpha = th.darkText ? 0.16 : 0.13;
      const drawW = CHUTE_X - 24;
      const drawH = Math.round(drawW * 0.30);
      c.drawImage(vistaImg, 22, 48, drawW, drawH);
      c.restore();
    }
    const lineCol = th.darkText ? 'rgba(245, 228, 185, 0.13)' : 'rgba(64, 38, 22, 0.11)';
    const fillCol = th.darkText ? 'rgba(245, 228, 185, 0.065)' : 'rgba(64, 38, 22, 0.055)';
    const accentCol = th.darkText ? 'rgba(240, 208, 120, 0.14)' : 'rgba(168, 43, 36, 0.09)';

    c.save();
    c.strokeStyle = lineCol;
    c.fillStyle = fillCol;
    c.lineWidth = 2;

    if (ch === 0) {
      // Chapter 1 (下町夕暮): Mt. Fuji horizon + wooden shitamachi rooftops + utility pole
      c.beginPath();
      c.moveTo(22, 650); c.lineTo(135, 520); c.lineTo(220, 445); c.lineTo(335, 445); c.lineTo(420, 520); c.lineTo(CHUTE_X, 650);
      c.closePath(); c.fill(); c.stroke();
      // Snow cap
      c.beginPath();
      c.moveTo(205, 460); c.lineTo(235, 474); c.lineTo(265, 462); c.lineTo(295, 474); c.lineTo(350, 460);
      c.stroke();
      // Shitamachi gables
      c.fillRect(42, 610, 74, 70);
      c.beginPath(); c.moveTo(32, 610); c.lineTo(79, 578); c.lineTo(126, 610); c.closePath(); c.fill(); c.stroke();
      c.fillRect(415, 618, 86, 62);
      c.beginPath(); c.moveTo(405, 618); c.lineTo(458, 584); c.lineTo(511, 618); c.closePath(); c.fill(); c.stroke();
      // Stage-specific motif
      if (stage.id === 1) {
        c.beginPath(); c.arc(cx, 620, 125, Math.PI, 0); c.stroke();
      } else if (stage.id === 2) {
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          c.beginPath(); c.moveTo(cx + Math.cos(ang) * 28, 220 + Math.sin(ang) * 28);
          c.lineTo(cx + Math.cos(ang) * 76, 220 + Math.sin(ang) * 76); c.stroke();
        }
      } else if (stage.id === 3) {
        c.strokeStyle = accentCol;
        c.strokeRect(cx - 58, 360, 116, 80);
      }
    } else if (ch === 1) {
      // Chapter 2 (淺草夜祭): Five-Story Pagoda silhouette + Kaminarimon lantern + festival bunting
      const px = 92;
      for (let tier = 0; tier < 5; tier++) {
        const w = 78 - tier * 11;
        const y = 620 - tier * 38;
        c.fillRect(px - w * 0.35, y - 28, w * 0.7, 28);
        c.beginPath();
        c.moveTo(px - w * 0.65, y - 24); c.lineTo(px + w * 0.65, y - 24);
        c.lineTo(px + w * 0.45, y - 34); c.lineTo(px - w * 0.45, y - 34);
        c.closePath(); c.fill(); c.stroke();
      }
      c.beginPath(); c.moveTo(px, 434); c.lineTo(px, 405); c.stroke();
      // Giant Kaminarimon lantern on right
      c.fillStyle = accentCol;
      c.beginPath(); c.ellipse(455, 560, 34, 46, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillRect(435, 510, 40, 10); c.fillRect(435, 600, 40, 10);
      // Festival bunting arc
      c.beginPath(); c.moveTo(22, 115); c.quadraticCurveTo(cx, 175, CHUTE_X, 115); c.stroke();
    } else if (ch === 2) {
      // Chapter 3 (銀座霓虹): Ginza Wako Clock Tower + Art-Deco geometric fan-arches
      c.fillRect(cx - 46, 480, 92, 200);
      c.strokeRect(cx - 46, 480, 92, 200);
      c.fillRect(cx - 26, 425, 52, 55);
      c.strokeRect(cx - 26, 425, 52, 55);
      c.beginPath(); c.arc(cx, 452, 16, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(cx, 452); c.lineTo(cx, 440); c.moveTo(cx, 452); c.lineTo(cx + 10, 452); c.stroke();
      // Art-Deco geometric arches
      for (let r = 110; r <= 230; r += 40) {
        c.beginPath(); c.arc(cx, 660, r, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
      }
      c.strokeStyle = accentCol;
      c.beginPath(); c.moveTo(22, 210); c.lineTo(130, 140); c.moveTo(CHUTE_X, 210); c.lineTo(CHUTE_X - 108, 140); c.stroke();
    } else if (ch === 3) {
      // Chapter 4 (箱根湯本): Hayakawa arch bridge + Lake Ashi Torii + mountain ridges
      c.beginPath(); c.moveTo(22, 620); c.lineTo(145, 510); c.lineTo(278, 565); c.lineTo(415, 495); c.lineTo(CHUTE_X, 620); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(cx, 585, 130, Math.PI, 0); c.stroke();
      c.fillStyle = accentCol;
      c.fillRect(cx - 52, 470, 104, 10);
      c.fillRect(cx - 34, 480, 10, 62);
      c.fillRect(cx + 24, 480, 10, 62);
    } else if (ch === 4) {
      // Chapter 5 (祇園花街): Kamogawa wooden bridge + Yasaka Pagoda + hanging lanterns
      c.beginPath(); c.moveTo(22, 610); c.quadraticCurveTo(cx, 565, CHUTE_X, 610); c.stroke();
      c.beginPath(); c.moveTo(22, 624); c.quadraticCurveTo(cx, 579, CHUTE_X, 624); c.stroke();
      for (let bx = 70; bx < CHUTE_X; bx += 75) {
        c.fillRect(bx - 5, 595, 10, 60);
      }
      const gx = 435;
      for (let tier = 0; tier < 4; tier++) {
        const w = 66 - tier * 10;
        const y = 550 - tier * 34;
        c.fillRect(gx - w * 0.35, y - 22, w * 0.7, 22);
        c.beginPath(); c.moveTo(gx - w * 0.6, y - 20); c.lineTo(gx + w * 0.6, y - 20); c.lineTo(gx, y - 34); c.closePath(); c.fill(); c.stroke();
      }
    } else if (ch === 5) {
      // Chapter 6 (浪速大阪): Ebisubashi canal arch + Osaka Castle keep
      c.beginPath(); c.arc(cx, 620, 145, Math.PI, 0); c.stroke();
      c.fillRect(cx - 48, 490, 96, 95);
      c.fillRect(cx - 32, 450, 64, 40);
      c.beginPath(); c.moveTo(cx - 44, 450); c.lineTo(cx, 415); c.lineTo(cx + 44, 450); c.closePath(); c.fill(); c.stroke();
    } else if (ch === 6) {
      // Chapter 7 (瀨戶內海): Floating Itsukushima Torii + waves
      c.fillStyle = accentCol;
      c.fillRect(cx - 68, 465, 136, 12);
      c.fillRect(cx - 44, 477, 14, 88);
      c.fillRect(cx + 30, 477, 14, 88);
      for (let wy = 575; wy <= 635; wy += 24) {
        c.beginPath(); c.moveTo(40, wy); c.quadraticCurveTo(cx, wy - 14, CHUTE_X - 20, wy); c.stroke();
      }
    } else if (ch === 7) {
      // Chapter 8 (九州): Sakurajima volcano silhouette + harbor quay
      c.beginPath(); c.moveTo(22, 635); c.lineTo(180, 505); c.lineTo(240, 490); c.lineTo(310, 515); c.lineTo(CHUTE_X, 635); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(240, 460, 26, Math.PI, 0); c.stroke();
    } else if (ch === 8) {
      // Chapter 9 (蝦夷北海道): Otaru brick warehouses + snow-capped mountains
      c.fillRect(48, 540, 110, 100); c.strokeRect(48, 540, 110, 100);
      c.fillRect(390, 550, 110, 90); c.strokeRect(390, 550, 110, 90);
      c.beginPath(); c.moveTo(160, 580); c.lineTo(cx, 455); c.lineTo(390, 580); c.stroke();
    } else {
      // Chapter 10 (帝都金庫): Imperial brick dome + riveted vault frame + grand dial
      c.beginPath(); c.arc(cx, 540, 155, Math.PI, 0); c.stroke();
      c.fillRect(cx - 155, 540, 310, 140);
      c.strokeRect(cx - 155, 540, 310, 140);
      c.strokeStyle = accentCol;
      c.beginPath(); c.arc(cx, 340, 128, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        c.beginPath(); c.moveTo(cx + Math.cos(a) * 112, 340 + Math.sin(a) * 112);
        c.lineTo(cx + Math.cos(a) * 128, 340 + Math.sin(a) * 128); c.stroke();
      }
    }

    // District watermark seal in bottom-left playfield
    const seals = ['九州', '四國', '瀨戶', '京阪', '箱根', '蝦夷', '下町', '淺草', '銀座', '帝都'];
    c.fillStyle = accentCol;
    c.font = '900 22px "Shippori Mincho B1", "Noto Serif TC", serif';
    c.textAlign = 'left';
    c.fillText(seals[ch] || '昭和', 36, 650);
    c.restore();
  }

  function setCabinetLayout(vs) {
    cabL = vs ? VS_MIRROR - (W - 21) : 21;
    domeL = vs ? VS_MIRROR - (W - 155) : 155;
    const cw = W + (vs ? VS_PAD : 0);
    if (canvas.width !== cw) canvas.width = cw;
    canvas.style.aspectRatio = `${cw} / ${H}`;
  }

  function tracePlayfieldArch(c) {
    c.beginPath();
    c.moveTo(cabL, H - 21);
    c.lineTo(cabL, 155);
    c.arc(domeL, 155, 134, Math.PI, Math.PI * 1.5);
    c.lineTo(W - 155, 21);
    c.arc(W - 155, 155, 134, -Math.PI * 0.5, 0);
    c.lineTo(W - 21, H - 21);
    c.closePath();
  }

  function getStageBackboardCanvas(stage, th) {
    const pad = cabL < 0 ? VS_PAD : 0;
    const key = `${stage.id}_${th.id}_${pad}`;
    if (boardCache.has(key)) return boardCache.get(key);
    const off = document.createElement('canvas');
    off.width = W + pad;
    off.height = H;
    const c = off.getContext('2d');
    c.clearRect(0, 0, W + pad, H);
    c.translate(pad, 0);

    // Clip all interior board art cleanly inside the curved top arch
    c.save();
    tracePlayfieldArch(c);
    c.clip();

    const g = c.createRadialGradient(CHUTE_X / 2, H * 0.42, 40, CHUTE_X / 2, H * 0.48, H * 0.72);
    g.addColorStop(0, th.board);
    g.addColorStop(1, th.boardDark);
    c.fillStyle = g;
    c.fillRect(-pad, 0, W + pad, H);

    // Wood/paper grain
    c.strokeStyle = 'rgba(36, 25, 18, 0.035)';
    c.lineWidth = 2;
    for (let x = -pad; x < W; x += 9) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x + Math.sin(x * 0.07) * 5, H); c.stroke();
    }

    // Sunburst centered in main playfield
    const cx = CHUTE_X / 2;
    const cy = H * 0.46;
    c.save();
    c.translate(cx, cy);
    c.fillStyle = th.ray;
    for (let i = 0; i < 16; i++) {
      const a1 = (i / 16) * Math.PI * 2;
      const a2 = ((i + 0.45) / 16) * Math.PI * 2;
      c.beginPath(); c.moveTo(0, 0);
      c.lineTo(Math.cos(a1) * 520, Math.sin(a1) * 520);
      c.lineTo(Math.cos(a2) * 520, Math.sin(a2) * 520);
      c.closePath(); c.fill();
    }
    c.strokeStyle = th.ray;
    c.lineWidth = 4;
    c.beginPath(); c.arc(0, 0, 82, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, 68, 0, Math.PI * 2); c.stroke();
    c.fillStyle = th.ray;
    c.font = '900 40px "Noto Serif TC", serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('招福', 0, 2);
    c.restore();

    // District & Stage-Specific Scenery
    drawDistrictScenery(c, stage, th);

    // Seigaiha corner waves
    [[cabL + 13, 34], [W - 34, 34]].forEach(([sx, sy]) => {
      c.save();
      c.strokeStyle = th.ray;
      c.lineWidth = 2;
      for (let r = 24; r <= 96; r += 18) {
        c.beginPath(); c.arc(sx, sy, r, 0, Math.PI * 2); c.stroke();
      }
      c.restore();
    });

    // Shooter lane dark backing
    c.fillStyle = 'rgba(22, 14, 10, 0.16)';
    c.fillRect(CHUTE_X, 140, W - CHUTE_X - 20, H - 160);
    if (pad) c.fillRect(VS_MIRROR - CHUTE_X - (W - CHUTE_X - 20), 140, W - CHUTE_X - 20, H - 160);
    c.restore();

    // Crisp Outer Lacquer Rim + Inner Brass Arch Rim
    c.strokeStyle = '#160d08';
    c.lineWidth = 7;
    tracePlayfieldArch(c);
    c.stroke();

    c.strokeStyle = '#c9973b';
    c.lineWidth = 3.5;
    tracePlayfieldArch(c);
    c.stroke();

    boardCache.set(key, off);
    return off;
  }

  // ---------- Illustrators ----------
  // 金錠條：右上角計數器、商店、圖示都用這一個畫法，外型才會一致
  // (cx, by) 是底邊中心，w 是底邊寬；線寬沿用呼叫端的 lineWidth
  function drawIngotBar(c, cx, by, w) {
    const h = w * 0.5, t = w * 0.107;
    c.beginPath();
    c.moveTo(cx - w / 2 + t, by - h); c.lineTo(cx + w / 2 - t, by - h); c.lineTo(cx + w / 2, by); c.lineTo(cx - w / 2, by); c.closePath();
    c.fillStyle = '#c9973b'; c.fill(); c.stroke();
    c.fillStyle = '#f5dc8c';
    c.fillRect(cx - w / 2 + w * 0.214, by - h + w * 0.107, w * 0.571, w * 0.25);
  }
  // 御用金＝小判：直立橢圓金幣、橫向刻紋、中間朱紅「御」印。cx, cy 中心，w 寬（高約 1.4 倍）
  function drawKoban(c, cx, cy, w) {
    const rx = w / 2, ry = w * 0.7;
    c.save();
    c.translate(cx, cy);
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    const g = c.createLinearGradient(-rx, -ry, rx, ry);
    g.addColorStop(0, '#fff1b8'); g.addColorStop(0.45, '#e3b546'); g.addColorStop(1, '#a8761f');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(122, 80, 18, 0.45)'; c.lineWidth = Math.max(0.6, w * 0.035);
    for (let y = -ry + ry * 0.22; y < ry; y += ry * 0.2) { c.beginPath(); c.moveTo(-rx, y); c.lineTo(rx, y); c.stroke(); }
    c.restore();
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.stroke();
    // 朱印
    const k = w * 0.46;
    c.fillStyle = '#b8322a';
    c.beginPath(); c.rect(-k / 2, -k / 2, k, k); c.fill();
    if (w >= 18) {
      c.fillStyle = '#fff4dc';
      c.font = `900 ${Math.round(k * 0.82)}px "Noto Serif TC", serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('御', 0, k * 0.04);
    }
    c.restore();
  }
  function drawKobanIcon() {
    const cv = document.getElementById('kobanIcon');
    if (!cv) return;
    const c = cv.getContext('2d');
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 16, 22);
    c.strokeStyle = INK; c.lineWidth = 1.4;
    drawKoban(c, 8, 11, 13);
  }
  function drawIngot() {
    const c = ingotIcon.getContext('2d');
    c.clearRect(0, 0, 32, 22);
    c.strokeStyle = INK;
    c.lineWidth = 2;
    drawIngotBar(c, 16, 18, 28);
  }

  // ===== 御守圖樣（風格 1：劇情同源・濃墨剪影白線）=====
  // 對齊 story-art / 人物立繪語彙：純色圓底＋濃墨剪影＋細白線刻畫＋金／朱單點亮色，零漸層與貼紙白邊。
  const CA = { K: '#24160e', R: '#d8402f', Rd: '#9c241b', G: '#f3c552', Gd: '#c4881f', Gl: '#fff0b8', W: '#fff8ea', Wd: '#e0cb9e', J: '#3c9c74', Jd: '#1f6448', B: '#3a6db5', Bd: '#22457c', S: '#b4bec7', Sd: '#74808b', N: '#c08648', Nd: '#80501f', P: '#8a4a9c', Pd: '#5b2c6b' };
  const SIL = { ink: '#1a120c', washi: '#f3e6cb', red: '#b83a24', gold: '#d4a02c', indigo: '#284670', jade: '#1c5e48', ochre: '#8c5828' };
  const CHARM_BG = {
    maneki: SIL.red, heavy_anvil: SIL.red, koi_nobori: SIL.red, hikeshi_matoi: SIL.red, kiwami_seal: SIL.red, daruma_eye: SIL.red,
    fuku_mallet: SIL.ochre, tulip_spring: SIL.ochre, lucky_dice: SIL.ochre, golden_ticket: SIL.ochre, ebisu_hook: SIL.ochre,
    koban_pouch: SIL.jade, brass_polish: SIL.jade, red_thread: SIL.jade, kadomatsu: SIL.jade, tanuki_drum: SIL.jade,
    kitsune_mask: SIL.indigo, kazaguruma: SIL.indigo, kugi_nuki: SIL.indigo, oni_gawara: SIL.indigo, tengu_uchiwa: SIL.indigo,
    wide: SIL.indigo, toll: SIL.indigo, free: SIL.indigo, spare: SIL.indigo, bell: SIL.indigo, chest: SIL.indigo,
    banner: SIL.red, pouch: SIL.red, hammer: SIL.red, bulwark: SIL.red, rake: SIL.red
  };
  function charmPen(c, bgCol) {
    const p = d => (typeof d === 'string' ? new Path2D(d) : d);
    const isGold = col => col === CA.G || col === CA.Gl || col === CA.Gd;
    const isRed = col => (col === CA.R || col === CA.Rd) && bgCol !== SIL.red;
    const pen = {
      c,
      // 純平塗剪影：主體濃墨＋和紙細白線輪廓；金／朱僅作單點亮色
      f(d, col, _dark, w = 4) {
        const q = p(d);
        const fill = isGold(col) ? SIL.gold : isRed(col) ? SIL.red : SIL.ink;
        c.fillStyle = fill;
        c.fill(q);
        if (w) { c.strokeStyle = SIL.washi; c.lineWidth = 2.6; c.stroke(q); }
      },
      n(d, col) {
        c.fillStyle = isGold(col) ? SIL.gold : isRed(col) ? SIL.red : col === CA.K ? SIL.ink : SIL.washi;
        c.fill(p(d));
      },
      l(d, col, w) {
        c.strokeStyle = isGold(col) ? SIL.gold : isRed(col) ? SIL.red : SIL.washi;
        c.lineWidth = Math.max(2, w * 0.72);
        c.stroke(p(d));
      },
      // 繩子／長柄：白細描邊＋濃墨（或朱紅）實心線
      r(d, col, w) {
        const q = p(d);
        c.strokeStyle = SIL.washi; c.lineWidth = w + 3.2; c.stroke(q);
        c.strokeStyle = isGold(col) ? SIL.gold : isRed(col) ? SIL.red : SIL.ink; c.lineWidth = w; c.stroke(q);
      },
      e(x, y, rx, ry, rot = 0) { const q = new Path2D(); q.ellipse(x, y, rx, ry == null ? rx : ry, rot, 0, Math.PI * 2); return q; },
      b(x, y, w, h, r = 0) { const q = new Path2D(); q.roundRect(x, y, w, h, r); return q; },
      t(s, x, y, px) { c.fillStyle = SIL.washi; c.font = `900 ${px}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + px * 0.04); },
      at(x, y, a, fn) { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); },
      star(x, y, r, k = 0.42, n = 5) { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; d += `${i ? 'L' : 'M'}${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; } return `${d}Z`; },
      spark(x, y, r) { pen.f(pen.star(x, y, r, 0.3, 4), CA.Gl, CA.Gl, 2.5); },
      koban(x, y, w, a = 0) {
        pen.at(x, y, a, () => {
          c.fillStyle = SIL.gold; c.strokeStyle = SIL.washi; c.lineWidth = 2.4;
          c.beginPath(); c.ellipse(0, 0, w * 0.48, w * 0.72, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.strokeStyle = SIL.ink; c.lineWidth = 1.8;
          c.beginPath(); c.moveTo(-w * 0.22, -w * 0.22); c.lineTo(w * 0.22, -w * 0.22);
          c.moveTo(-w * 0.22, w * 0.22); c.lineTo(w * 0.22, w * 0.22); c.stroke();
        });
      }
    };
    return pen;
  }
  const CHARM_ART = {
    maneki(q) { // 白貓臉，紅項圈掛一顆大金鈴
      q.f('M20 46L17 10L40 22Q50 19 60 22L83 10L80 46Q84 64 70 72H30Q16 64 20 46Z', CA.W, CA.Wd);
      q.n('M24 32L23 20L34 26Z', CA.R); q.n('M76 32L77 20L66 26Z', CA.R);
      q.l('M28 45Q34 37 40 45M60 45Q66 37 72 45', CA.K, 4); q.n('M45 51H55L50 57Z', CA.R); q.l('M50 57V59Q45 64 41 60M50 59Q55 64 59 60', CA.K, 2.8);
      q.l('M12 48L25 51M12 59L25 57M88 48L75 51M88 59L75 57', CA.K, 2.6);
      q.f(q.b(26, 67, 48, 10, 5), CA.R, CA.Rd, 3.6, 3); q.f(q.e(50, 82, 14), CA.G, CA.Gd); q.l('M37 81H63M50 86V94', CA.K, 3.4); q.n(q.e(45, 75.5, 3.6, 2.2, -0.5), CA.Gl);
    },
    fuku_mallet(q) { // 打出小槌，敲出兩枚小判
      q.at(54, 42, -0.42, () => {
        q.f(q.b(-6, 8, 12, 46, 5), CA.N, CA.Nd); q.f(q.b(-38, -24, 76, 42, 9), CA.G, CA.Gd);
        q.f(q.b(-40, -27, 13, 48, 5), CA.R, CA.Rd, 4, 3); q.f(q.b(27, -27, 13, 48, 5), CA.R, CA.Rd, 4, 3);
        q.f(q.e(0, -3, 14), CA.W, CA.Wd, 3.4, 3); q.t('福', 0, -3, 19, CA.Rd);
      });
      q.koban(19, 78, 18, -0.4); q.koban(38, 86, 15, 0.3);
    },
    daruma_eye(q) {
      q.f('M50 6C80 6 93 34 90 60C88 84 72 95 50 95S12 84 10 60C7 34 20 6 50 6Z', CA.R, CA.Rd);
      q.f('M50 24C74 18 82 34 78 48C74 62 62 63 50 63S26 62 22 48C18 34 26 18 50 24Z', CA.W, CA.Wd, 3.6, 3);
      q.f(q.e(36, 45, 9.5), CA.W, CA.W, 3.4); q.n(q.e(37, 45.5, 5.6), CA.K); q.n(q.e(35, 43, 1.9), CA.W); q.f(q.e(64, 45, 9.5), CA.W, CA.W, 3.4);
      q.l('M24 32Q34 24 45 33M76 32Q66 24 55 33', CA.K, 5.6); q.l('M45 57Q50 60 55 57', CA.K, 3);
      q.l('M26 72Q32 84 44 82M74 72Q68 84 56 82', CA.G, 4.4); q.t('福', 50, 78, 16, CA.Gl); q.l('M22 26Q28 15 38 12', '#f58a74', 4);
    },
    koban_pouch(q) { // 紫錢袋，袋口露出小判
      q.koban(38, 22, 19, -0.3); q.koban(62, 22, 19, 0.3); q.koban(50, 19, 21);
      q.f('M34 40C20 48 9 62 12 78C14 92 28 95 50 95S86 92 88 78C91 62 80 48 66 40Z', CA.P, CA.Pd);
      q.f('M28 29Q36 35 42 30Q50 36 58 30Q64 35 72 29L66 43H34Z', CA.P, CA.Pd, 3.6, 3); q.f(q.b(29, 38, 42, 9, 4.5), CA.G, CA.Gd, 3.6, 3);
      q.r('M66 44Q80 48 78 60', CA.G, 3, 5); q.f(q.e(50, 70, 15.5), CA.W, CA.Wd, 3.6, 3); q.t('兩', 50, 70, 20, CA.Pd);
    },
    kazaguruma(q) {
      q.r('M50 46L58 94', CA.N, 5); const cols = [[CA.R, CA.Rd], [CA.G, CA.Gd], [CA.B, CA.Bd], [CA.W, CA.Wd]];
      cols.forEach(([a, b], i) => q.at(50, 42, i * Math.PI / 2, () => { q.f('M0 0V-38Q27 -39 30 -14Q18 -20 0 0Z', a, b, 3.8, 4); q.n('M3 -8V-34Q11 -33 16 -28Z', 'rgba(255,255,255,0.34)'); }));
      q.f(q.e(50, 42, 7), CA.G, CA.Gd, 3.6, 2);
    },
    kitsune_mask(q) {
      q.r('M20 50Q6 60 12 80M80 50Q94 60 88 80', CA.R, 3.4, 5); q.f(q.e(12, 84, 4.6, 7), CA.R, CA.Rd, 3); q.f(q.e(88, 84, 4.6, 7), CA.R, CA.Rd, 3);
      q.f('M17 5L40 25Q50 22 60 25L83 5Q89 34 81 52Q74 70 60 82Q55 95 50 95T40 82Q26 70 19 52Q11 34 17 5Z', CA.W, CA.Wd);
      q.n('M22 16L34 28L24 38Z', CA.R); q.n('M78 16L66 28L76 38Z', CA.R);
      q.f('M50 24L56 34L50 43L44 34Z', CA.G, CA.Gd, 2.8, 2); q.l('M26 45Q36 45 43 55M74 45Q64 45 57 55', CA.R, 8); q.l('M27 46Q36 46 42 54M73 46Q64 46 58 54', CA.K, 4.4);
      q.l('M27 62L38 65M30 70L39 70M73 62L62 65M70 70L61 70', CA.R, 3.4); q.n(q.e(50, 84, 5, 4), CA.K);
    },
    brass_polish(q) { // 打開的研磨膏罐，蓋子立在後面
      q.f(q.e(62, 34, 28), CA.G, CA.Gd); q.l(q.e(62, 34, 20), CA.Gd, 3); q.f(q.star(62, 34, 14), CA.R, CA.Rd, 3, 2);
      q.f('M10 56V82C10 98 74 98 74 82V56Z', CA.R, CA.Rd); q.n('M12 66C12 80 72 80 72 66V77C72 90 12 90 12 77Z', CA.G); q.l('M12 66C12 80 72 80 72 66M12 77C12 91 72 91 72 77', CA.K, 2.6);
      q.f(q.e(42, 56, 32, 12), CA.Gd, CA.Gd); q.f('M20 55Q24 45 36 48Q40 38 51 45Q62 45 64 55Q54 64 42 64T20 55Z', CA.W, CA.Wd, 3.4, 3); q.spark(18, 26, 14); q.spark(88, 70, 10);
    },
    tulip_spring(q) { // 彈簧當莖的鬱金香
      q.r('M50 60L40 69L60 78L40 87L50 95', CA.S, 4.2, 5.4);
      q.f('M36 92Q10 90 6 64Q32 64 36 92Z', CA.J, CA.Jd); q.f('M64 92Q90 90 94 64Q68 64 64 92Z', CA.J, CA.Jd);
      q.f('M38 14L50 5L62 14V50H38Z', CA.G, CA.Gd); q.f('M18 12Q36 20 46 58Q20 60 16 38Q14 24 18 12Z', CA.R, CA.Rd); q.f('M82 12Q64 20 54 58Q80 60 84 38Q86 24 82 12Z', CA.R, CA.Rd);
      q.f('M50 20Q68 36 60 58Q50 64 40 58Q32 36 50 20Z', CA.R, CA.Rd); q.l('M44 37Q42 45 45 52', '#f58a74', 4);
    },
    heavy_anvil(q) { // 鐵砧，小鎚正敲下去
      q.at(64, 25, 0.5, () => { q.f(q.b(-5, -2, 10, 40, 4), CA.N, CA.Nd); q.f(q.b(-21, -14, 42, 20, 4), CA.R, CA.Rd); });
      q.f('M6 48H76Q92 48 95 56Q84 66 66 66Q62 76 76 82V94H24V82Q38 76 34 66Q12 66 6 48Z', CA.S, CA.Sd); q.l('M16 53.5H74', CA.W, 4.4);
      q.l('M22 38L14 28M33 34L31 21M12 42L4 38', CA.G, 5); q.spark(24, 16, 10);
    },
    red_thread(q) { // 紅線蝴蝶結，兩頭各繫一枚五円
      q.r('M47 40Q38 56 27 68M53 40Q62 56 73 68', CA.R, 6);
      q.f('M48 34C34 8 8 8 9 29C10 48 34 46 48 34Z', CA.R, CA.Rd); q.f('M52 34C66 8 92 8 91 29C90 48 66 46 52 34Z', CA.R, CA.Rd);
      q.n(q.e(25, 29, 8, 5.5, 0.2), CA.W); q.n(q.e(75, 29, 8, 5.5, -0.2), CA.W); q.l(q.e(25, 29, 8, 5.5, 0.2), CA.K, 3); q.l(q.e(75, 29, 8, 5.5, -0.2), CA.K, 3);
      q.f(q.b(41, 25, 18, 18, 6), CA.R, CA.Rd, 4, 3);
      [25, 75].forEach(x => { q.f(q.e(x, 78, 16), CA.G, CA.Gd); q.l(q.e(x, 78, 11), CA.Gd, 2.4); q.f(q.e(x, 78, 5), CA.W, CA.W, 3); });
    },
    lucky_dice(q) { // 倒下的竹編壺，滾出兩顆骰子
      q.at(59, 36, 0.5, () => { q.c.scale(0.88, 0.88);
        q.f('M-28 -26H28L22 22Q0 32 -22 22Z', CA.N, CA.Nd); q.l('M-27 -12H27M-25 2H25M-14 -24L-11 26M0 -24V28M14 -24L11 26', CA.Nd, 3); q.f(q.b(-32, -32, 64, 12, 5), CA.G, CA.Gd, 4, 3);
      });
      const die = (x, y, s, a, pips, col) => q.at(x, y, a, () => { q.f(q.b(-s, -s, s * 2, s * 2, 5), CA.W, CA.Wd); pips.forEach(([u, v]) => q.n(q.e(u * s, v * s, pips.length === 1 ? s * 0.36 : s * 0.19), col)); });
      die(27, 64, 18, -0.2, [[0, 0]], CA.R); die(66, 78, 16, 0.24, [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]], CA.K);
    },
    kugi_nuki(q) { // 紅柄釘鉗，正把銅釘拔出木板
      q.f(q.b(5, 80, 90, 14, 3), CA.N, CA.Nd); q.l('M14 87H40M62 87H84', CA.Nd, 2.6);
      q.f('M28 52H36L34 82H30Z', CA.G, CA.Gd, 3.6, 2); q.f(q.b(21, 43, 22, 9, 4), CA.G, CA.Gd, 3.6, 3);
      q.at(34, 52, 0.8, () => {
        q.c.scale(0.86, 0.86); q.r('M4 -32Q22 -44 15 -70M-4 -32Q-22 -44 -15 -70', CA.R, 8, 7);
        q.f('M-4 -36Q-25 -24 -19 -4L-5 4L-6 -8Q-9 -18 6 -26Z', CA.S, CA.Sd, 4, 3); q.f('M4 -36Q25 -24 19 -4L5 4L6 -8Q9 -18 -6 -26Z', CA.S, CA.Sd, 4, 3); q.f(q.e(0, -30, 5.4), CA.G, CA.Gd, 3.4, 2);
      });
    },
    golden_ticket(q) {
      q.at(50, 50, -0.22, () => {
        q.f('M-45 -27H45V-8A8 8 0 0 0 45 8V27H-45V8A8 8 0 0 0 -45 -8Z', CA.G, CA.Gd); q.l('M-34 -19H14V19H-34Z', CA.Rd, 3); q.c.setLineDash([4, 5]); q.l('M23 -24V24', CA.K, 3); q.c.setLineDash([]);
        q.t('特等', -10, 0, 21, CA.Rd); q.l('M30 -12H36M30 0H33M30 12H36', CA.Rd, 3.4);
      });
      q.spark(80, 12, 11); q.spark(18, 88, 9);
    },
    tanuki_drum(q) { // 頂著葉子拍肚皮的狸
      q.f(q.e(26, 22, 9), CA.N, CA.Nd); q.f(q.e(74, 22, 9), CA.N, CA.Nd);
      q.f('M50 46C80 46 91 62 88 78C85 93 70 95 50 95S15 93 12 78C9 62 20 46 50 46Z', CA.N, CA.Nd); q.f(q.e(50, 73, 23, 19), CA.W, CA.Wd, 3.6, 3); q.l('M50 73Q50 62 60 66Q68 74 56 82Q42 86 37 75Q36 67 42 64', CA.R, 4.6);
      q.f('M50 15C74 15 81 28 80 38C79 51 66 55 50 55S21 51 20 38C19 28 26 15 50 15Z', CA.N, CA.Nd);
      q.n(q.e(35, 37, 10, 8, -0.4), CA.K); q.n(q.e(65, 37, 10, 8, 0.4), CA.K); q.n(q.e(36, 36, 3.6), CA.W); q.n(q.e(64, 36, 3.6), CA.W); q.f(q.e(50, 46, 9, 6), CA.W, CA.Wd, 2.6, 2); q.n(q.e(50, 43, 4, 3), CA.K);
      q.f('M50 17Q32 14 33 3Q46 -1 50 17Z', CA.J, CA.Jd, 3.4, 3); q.r('M15 70L27 69M85 70L73 69', CA.N, 8, 7);
    },
    oni_gawara(q) { // 鬼瓦：瓦片輪廓、金角金眼、獠牙
      q.f('M50 8Q76 8 82 32Q95 42 92 62Q98 76 86 90Q74 97 68 86H32Q26 97 14 90Q2 76 8 62Q5 42 18 32Q24 8 50 8Z', CA.S, CA.Sd);
      q.f('M30 28Q20 18 24 3Q36 8 41 22Z', CA.G, CA.Gd, 3.6, 3); q.f('M70 28Q80 18 76 3Q64 8 59 22Z', CA.G, CA.Gd, 3.6, 3);
      q.l('M22 34Q34 32 46 43M78 34Q66 32 54 43', CA.K, 6.5); q.f('M24 45Q34 42 43 50Q34 58 24 45Z', CA.G, CA.G, 3); q.f('M76 45Q66 42 57 50Q66 58 76 45Z', CA.G, CA.G, 3); q.n(q.e(35, 49, 2.8), CA.K); q.n(q.e(65, 49, 2.8), CA.K);
      q.f('M41 59Q50 50 59 59Q50 64 41 59Z', CA.Sd, CA.Sd, 3); q.f('M25 66Q50 74 75 66Q72 85 50 85T25 66Z', CA.Rd, CA.Rd, 3.6); q.f('M30 68L40 71L36 82Z', CA.W, CA.W, 2.8); q.f('M70 68L60 71L64 82Z', CA.W, CA.W, 2.8); q.n('M43 71H57V76H43Z', CA.W);
      q.l('M16 74Q10 84 18 86M84 74Q90 84 82 86', CA.Sd, 4);
    },
    ebisu_hook(q) { // 金釣針勾起一尾紅鯛
      q.l('M82 1V9', CA.K, 3); q.r('M82 14V36Q82 52 68 52Q58 52 57 43', CA.G, 6, 7); q.f(q.e(82, 11, 5), CA.G, CA.Gd, 3.6, 2);
      q.at(40, 64, -0.42, () => {
        q.f('M-19 -4L-43 -21Q-37 0 -43 21L-19 5Z', CA.R, CA.Rd); q.f('M-16 -15L-9 -29L-3 -24L3 -31L9 -25L16 -27L19 -14Z', CA.R, CA.Rd, 3.6, 3);
        q.f('M-25 0Q-6 -24 18 -18Q35 -12 36 1Q32 18 8 21Q-12 20 -25 0Z', CA.R, CA.Rd); q.n('M-12 12Q8 21 29 9Q18 20 6 19Q-6 18 -12 12Z', CA.W);
        q.n(q.e(21, -5, 5.4), CA.W); q.n(q.e(22, -5, 3), CA.K); q.l('M10 -13Q4 0 10 13M-3 -9Q-7 0 -3 8', '#ffb9a8', 3.6);
      });
    },
    kiwami_seal(q) { // 極印：鎚子把星印打進小判
      q.at(38, 62, -0.2, () => { q.f(q.e(0, 0, 27, 33), CA.G, CA.Gd); q.l('M-18 -18H18M-21 18H21', CA.Gd, 3); q.f(q.star(0, 0, 16), CA.R, CA.Rd, 3.4, 2); });
      q.at(68, 32, 0.72, () => { q.f(q.b(-5.5, -44, 11, 40, 5), CA.N, CA.Nd); q.f(q.b(-20, -12, 40, 25, 5), CA.S, CA.Sd); q.l('M-13 -5H10', CA.W, 4); });
      q.l('M22 22L15 13M36 17L35 5M10 35L2 30', CA.R, 5);
    },
    koi_nobori(q) { // 竹竿上兩尾鯉
      q.r('M14 10V95', CA.N, 5); q.f(q.e(14, 9, 7), CA.G, CA.Gd, 3.6, 2);
      const koi = (y, a, b) => q.at(0, y, 0, () => {
        q.f('M20 -15Q50 -22 72 -9L95 -17Q88 0 95 17L72 10Q50 20 20 15Z', a, b); q.f('M19 -15Q29 0 19 15Q11 0 19 -15Z', CA.W, CA.Wd, 3.4, 2);
        q.f(q.e(34, -3, 6.4), CA.W, CA.W, 3); q.n(q.e(35, -3, 3), CA.K); q.l('M46 -13Q53 0 46 13M57 -12Q64 0 57 12M68 -9Q74 0 68 9', CA.W, 3.4);
      });
      koi(32, CA.R, CA.Rd); koi(73, CA.B, CA.Bd);
    },
    kadomatsu(q) { // 門松：三支斜切竹、松枝、稻草束
      q.f('M8 64Q6 44 24 34Q22 48 32 60Z', CA.J, CA.Jd); q.f('M92 64Q94 44 76 34Q78 48 68 60Z', CA.J, CA.Jd);
      const bamboo = (x, y) => { q.f(`M${x - 9} ${y + 16}L${x + 9} ${y}V80H${x - 9}Z`, '#7fc08a', CA.J); q.f(`M${x - 9} ${y + 16}L${x + 9} ${y}V${y + 9}L${x - 9} ${y + 25}Z`, CA.W, CA.Wd, 3.2, 2); q.l(`M${x - 8} ${y + 38}H${x + 8}`, CA.K, 3); };
      bamboo(31, 22); bamboo(69, 18); bamboo(50, 3);
      q.f('M20 62H80L84 95H16Z', CA.G, CA.Gd); q.l('M32 80L30 93M44 80V93M56 80V93M68 80L70 93', CA.Gd, 3); q.f(q.b(15, 63, 70, 12, 5), CA.R, CA.Rd, 3.8, 3); q.f(q.e(50, 69, 10), CA.W, CA.Wd, 3.6, 2); q.n(q.e(50, 69, 4.6), CA.R);
    },
    hikeshi_matoi(q) { // 火消纏：丸印頭、白馬簾
      q.r('M50 40V96', CA.N, 6);
      for (let i = 0; i < 7; i++) { const x = (i - 3) * 11; q.f(`M${50 + x * 0.74 - 4} 46L${50 + x * 0.74 + 4} 46L${50 + x * 1.24 + 5} ${82 - Math.abs(i - 3) * 2.4}L${50 + x * 1.24 - 5} ${82 - Math.abs(i - 3) * 2.4}Z`, i % 2 ? CA.K : CA.W, i % 2 ? CA.K : CA.Wd, 3, 2); }
      q.f(q.b(20, 39, 60, 10, 4), CA.R, CA.Rd, 3.8, 3); q.f(q.e(50, 22, 19), CA.R, CA.Rd); q.f(q.e(50, 22, 10.5), CA.W, CA.Wd, 3.4, 2); q.n('M50 15L57 22L50 29L43 22Z', CA.K);
    },
    tengu_uchiwa(q) { // 八手葉的羽團扇
      [-1.32, 1.32, -0.88, 0.88, -0.44, 0.44, 0].forEach((a, i) => q.at(50, 60, a, () => { q.f('M0 4Q-13 -16 -8.5 -40L0 -54L8.5 -40Q13 -16 0 4Z', i % 2 ? CA.J : '#55b088', CA.Jd, 3.6, 3); q.l('M0 -8V-42', CA.Jd, 2.6); }));
      q.f(q.b(44.5, 58, 11, 37, 5), CA.R, CA.Rd); q.f(q.b(40, 56, 20, 10, 4), CA.G, CA.Gd, 3.6, 2); q.l('M46 76H54M46 84H54', CA.G, 3);
    },

    // ---- 對戰御守 ----
    wide(q) { // 拉桿：紅球、彈簧，兩側箭頭撐開
      q.f(q.b(24, 78, 52, 16, 4), CA.G, CA.Gd); q.r('M50 48L37 56L63 66L37 75L50 80', CA.S, 4.6, 5.4); q.f(q.e(50, 27, 21), CA.R, CA.Rd); q.n(q.e(43, 19, 6.4, 4.2, -0.6), '#ffc0b0');
      q.f('M4 52L20 37V45H29V59H20V67Z', CA.G, CA.Gd, 3.8, 2); q.f('M96 52L80 37V45H71V59H80V67Z', CA.G, CA.Gd, 3.8, 2);
    },
    toll(q) { // 大木印＋朱紅印文
      q.f(q.b(12, 70, 76, 25, 3), CA.W, CA.Wd, 3.8, 3); q.f(q.b(41, 4, 18, 24, 8), CA.N, CA.Nd); q.f('M38 26H62L78 44V64H22V44Z', CA.N, CA.Nd); q.f(q.b(20, 56, 60, 12, 3), CA.R, CA.Rd, 3.8, 3);
      q.t('收租', 50, 82.5, 19, CA.Rd); q.l('M32 46H56', '#e0b276', 4);
    },
    free(q) { // 免字符紙
      q.at(50, 50, 0.06, () => {
        q.f('M-27 -38L0 -47L27 -38V45H-27Z', CA.W, CA.Wd); q.f('M-27 -38L0 -47L27 -38V-25H-27Z', CA.R, CA.Rd, 4, 3); q.f(q.e(0, -35, 3.6), CA.G, CA.G, 2.6);
        q.f(q.e(0, 1, 20), CA.R, CA.Rd, 3.6, 3); q.t('免', 0, 1, 26, CA.W); q.l('M-16 30H16M-10 37H10', CA.K, 3.4);
      });
    },
    spare(q) { // 亮鋼珠放在座墊上，右上 +1
      q.f('M8 74Q50 62 92 74Q98 92 84 94Q50 86 16 94Q2 92 8 74Z', CA.B, CA.Bd); q.f(q.e(46, 46, 34), CA.S, CA.Sd, 4, 9); q.n(q.e(34, 32, 11, 7, -0.7), CA.W); q.l('M66 62Q58 72 46 73', '#dfe6ec', 4);
      q.f(q.e(78, 22, 18.5), CA.R, CA.Rd); q.t('+1', 77, 22, 21, CA.W);
    },
    bell(q) { // 大金鈴＋紅白繩
      q.r('M50 4V26', CA.R, 8, 7); q.l('M46 10L54 6M46 18L54 14', CA.W, 3); q.f('M50 22C76 22 88 40 88 58C88 80 70 92 50 92S12 80 12 58C12 40 24 22 50 22Z', CA.G, CA.Gd, 4, 8);
      q.f('M11 53H89V62H11Z', CA.Gd, CA.Gd, 3.6); q.n(q.e(32, 38, 10, 6, -0.6), CA.Gl); q.l('M50 72V90', CA.K, 6); q.n(q.e(50, 71, 7.5), CA.K); q.f('M50 26Q30 30 26 14Q42 8 50 26Z', CA.R, CA.Rd, 3.6, 3); q.f('M50 26Q70 30 74 14Q58 8 50 26Z', CA.R, CA.Rd, 3.6, 3);
    },
    chest(q) { // 開著的千兩箱
      q.f('M12 10H88V48H12Z', CA.Nd, '#5b3a22'); q.n('M24 12H33V46H24ZM67 12H76V46H67Z', CA.K);
      [[26, 42, -0.3], [74, 42, 0.3], [42, 34, -0.1], [59, 34, 0.15], [34, 48, 0.1], [50, 47, 0], [66, 48, -0.1]].forEach(([x, y, a]) => q.koban(x, y, 20, a));
      q.f('M8 54H92V95H8Z', CA.N, CA.Nd); q.n('M21 55H30V94H21ZM70 55H79V94H70Z', CA.K); q.l('M9 56H91M9 93H91', CA.K, 4.5); q.f(q.b(34, 62, 32, 24, 2), CA.W, CA.Wd, 3.2, 2); q.t('千兩', 50, 74, 14.5, CA.Rd);
    },

    // ---- 主線御守 ----
    banner(q) {
      q.r('M20 8V95M16 14H80', CA.N, 5.5); q.f('M28 19H82V80Q73 73 64 80T46 80T28 80Z', CA.R, CA.Rd); q.n('M30 22H80V29H30Z', CA.W); q.f(q.e(55, 51, 18.5), CA.W, CA.Wd, 3.6, 3); q.t('開', 55, 51, 25, CA.Rd); q.f(q.e(20, 8, 6), CA.G, CA.Gd, 3.6, 2);
    },
    pouch(q) { // 綠袋滿出三顆彈珠
      [[30, 22, CA.R, CA.Rd], [70, 22, CA.G, CA.Gd], [50, 17, CA.B, CA.Bd]].forEach(([x, y, a, b]) => { q.f(q.e(x, y, 14), a, b); q.n(q.e(x - 5, y - 6, 4, 2.6, -0.6), CA.W); });
      q.f('M30 40C14 50 7 64 10 78C13 92 28 95 50 95S87 92 90 78C93 64 86 50 70 40Z', CA.J, CA.Jd); q.f('M24 28Q33 34 41 29Q50 35 59 29Q67 34 76 28L70 43H30Z', CA.J, CA.Jd, 3.6, 3); q.f(q.b(26, 38, 48, 9, 4.5), CA.G, CA.Gd, 3.6, 3);
      q.f(q.e(50, 70, 16.5), CA.W, CA.Wd, 3.6, 3); q.t('玉', 50, 70, 22, CA.Jd);
    },
    hammer(q) { // 黑鐵大鎚砸出一顆星
      q.f(q.star(30, 72, 27, 0.48), CA.G, CA.Gd, 4, 4);
      q.at(62, 36, 0.7, () => { q.f(q.b(-6, 4, 12, 56, 5), CA.R, CA.Rd); q.f(q.b(-32, -20, 64, 32, 6), '#5a5f6b', '#343944'); q.f(q.b(-36, -23, 12, 38, 4), CA.G, CA.Gd, 3.6, 2); q.f(q.b(24, -23, 12, 38, 4), CA.G, CA.Gd, 3.6, 2); q.t('奪', 0, -4, 22, CA.Gl); });
    },
    bulwark(q) { // 鐵尖柵，把珠子彈回去
      q.f(q.e(50, 19, 13), CA.R, CA.Rd); q.n(q.e(45, 14, 3.6, 2.4, -0.6), CA.W); q.l('M26 30Q24 16 33 8M74 30Q76 16 67 8', CA.G, 5);
      [14, 32, 50, 68, 86].forEach(x => q.f(`M${x - 7} 50L${x} 36L${x + 7} 50V95H${x - 7}Z`, CA.S, CA.Sd, 3.8, 3)); q.f(q.b(4, 56, 92, 10, 3), CA.G, CA.Gd, 3.8, 3); q.f(q.b(4, 78, 92, 10, 3), CA.G, CA.Gd, 3.8, 3);
    },
    rake(q) { // 熊手：竹爪掛滿小判和紅花
      q.r('M50 48V96', CA.N, 6); [-34, -20.5, -7, 7, 20.5, 34].forEach(x => q.r(`M${50 + x * 0.32} 58L${50 + x} 20Q${50 + x} 8 ${50 + x * 0.8} 8`, CA.G, 4.4, 6));
      q.f('M14 44Q50 24 86 44L80 58Q50 44 20 58Z', CA.R, CA.Rd, 3.8, 3); q.koban(26, 50, 18, -0.4); q.koban(74, 50, 18, 0.4); q.f(q.e(50, 48, 16.5), CA.W, CA.Wd, 3.8, 3); q.t('福', 50, 48, 22, CA.Rd); q.r('M44 68L36 84M56 68L64 84', CA.R, 4, 5);
    }
  };
  const charmCv = {};
  function charmArt(id, framed = false) {
    const key = `${id}:${framed ? 1 : 0}`;
    if (charmCv[key]) return charmCv[key];
    const v = document.createElement('canvas'); v.width = v.height = 336;
    const rc = v.getContext('2d');
    rc.scale(3, 3); rc.translate(6, 6); rc.lineJoin = rc.lineCap = 'round';
    const bgCol = CHARM_BG[id] || SIL.red;
    if (framed) {
      rc.fillStyle = SIL.washi; rc.fillRect(2, 2, 96, 96);
      rc.strokeStyle = SIL.ink; rc.lineWidth = 3; rc.strokeRect(2, 2, 96, 96);
      rc.fillStyle = bgCol; rc.beginPath(); rc.arc(50, 50, 39, 0, Math.PI * 2); rc.fill();
    } else {
      rc.fillStyle = bgCol; rc.beginPath(); rc.arc(50, 50, 44, 0, Math.PI * 2); rc.fill();
      rc.strokeStyle = SIL.ink; rc.lineWidth = 2.6; rc.stroke();
    }
    if (typeof Path2D === 'function' && CHARM_ART[id]) {
      rc.save(); rc.translate(50, 50); rc.scale(0.76, 0.76); rc.translate(-50, -50);
      CHARM_ART[id](charmPen(rc, bgCol));
      rc.restore();
    }
    return charmCv[key] = v;
  }
  // DOM 用的小圖（對局中的御守列、側欄）
  const charmUrl = {};
  function charmImg(id) {
    if (!(id in charmUrl)) {
      try { const v = document.createElement('canvas'); v.width = v.height = 96; const c = v.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(charmArt(id, true), 0, 0, 96, 96); charmUrl[id] = v.toDataURL('image/png'); } catch (err) { charmUrl[id] = ''; }
    }
    return charmUrl[id] ? `<img class="charm-ico" src="${charmUrl[id]}" alt="">` : '';
  }
  // 圖上的字是線上字型，載好之前畫的先作廢，下次用到再重畫
  if (document.fonts && document.fonts.load) document.fonts.load('900 20px "Noto Serif TC"', '福兩特等收租免千開玉奪+1').then(() => { [charmCv, charmUrl].forEach(o => Object.keys(o).forEach(k => delete o[k])); }).catch(() => {});
  function drawRelicIcon(c, id, x, y, r) {
    const s = r * 2.15;
    c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(charmArt(id, false), x - s / 2, y - s / 2, s, s); c.restore();
  }

  function drawRelicSeal(c, relic, x, y, r) {
    const s = r * 2.12;
    c.save();
    c.imageSmoothingQuality = 'high';
    c.drawImage(charmArt(relic.id, true), x - s / 2, y - s / 2, s, s);
    c.restore();
  }

  function drawMarbleShowa(c, m, x, y, r, hasRecycle = false) {
    c.save();
    c.translate(x, y);
    if (hasRecycle) {
      c.strokeStyle = '#1c5e48';
      c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, r + 4, 0, Math.PI * 2); c.stroke();
    }
    c.fillStyle = m.baseCol;
    c.strokeStyle = INK;
    c.lineWidth = Math.max(2, r * 0.18);
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();

    // 有花紋的珠：亮面和花紋都以球心為準（以前亮面偏左上、花紋在正中，看起來像歪掉）；素面珠才用偏左上的反光
    const dot = (x1, y1, rr, col) => { c.fillStyle = col; c.beginPath(); c.arc(x1 * r, y1 * r, rr * r, 0, Math.PI * 2); c.fill(); };
    if (m.id === 'brass') {
      dot(0, 0, 0.72, m.hiCol);
      c.fillStyle = '#361c0f';
      c.fillRect(-r * 0.27, -r * 0.27, r * 0.54, r * 0.54);
    } else if (m.id === 'koban') {
      // 小判：直立橢圓＋兩道刻痕
      c.fillStyle = m.hiCol; c.strokeStyle = '#7a4a0c'; c.lineWidth = Math.max(1, r * 0.1);
      c.beginPath(); c.ellipse(0, 0, r * 0.46, r * 0.68, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-r * 0.24, -r * 0.2); c.lineTo(r * 0.24, -r * 0.2); c.moveTo(-r * 0.24, r * 0.2); c.lineTo(r * 0.24, r * 0.2); c.stroke();
    } else if (m.id === 'taichi') {
      // 太極：右半亮、上下兩個小半圓互咬，各點一眼
      c.fillStyle = m.hiCol;
      c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.fill();
      dot(0, -0.5, 0.5, m.hiCol); dot(0, 0.5, 0.5, m.baseCol);
      dot(0, -0.5, 0.15, m.baseCol); dot(0, 0.5, 0.15, m.hiCol);
    } else if (m.id === 'jade') {
      dot(0, 0, 0.72, m.hiCol); dot(0, 0, 0.32, '#113b2d');
    } else if (m.id === 'sakura') {
      for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * Math.PI * 0.4; dot(Math.cos(an) * 0.4, Math.sin(an) * 0.4, 0.27, m.hiCol); }
      dot(0, 0, 0.17, '#78223a');
    } else if (m.id === 'lucky7') {
      dot(0, 0, 0.74, m.hiCol);
      c.fillStyle = '#a82b24';
      c.font = `900 ${Math.round(r * 1.05)}px "Noto Serif TC", serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('七', 0, r * 0.06);
    } else if (m.id === 'shogun') {
      c.strokeStyle = '#c9973b'; c.lineWidth = Math.max(1.4, r * 0.13);
      c.beginPath(); c.arc(0, 0, r * 0.64, 0, Math.PI * 2); c.stroke();
      c.fillStyle = m.hiCol;
      c.beginPath(); c.moveTo(0, -r * 0.4); c.lineTo(r * 0.4, 0); c.lineTo(0, r * 0.4); c.lineTo(-r * 0.4, 0); c.closePath(); c.fill();
    } else if (m.id === 'goyo') {
      // 葵紋：三片圓葉
      for (let i = 0; i < 3; i++) { const an = -Math.PI / 2 + i * Math.PI * 2 / 3; dot(Math.cos(an) * 0.36, Math.sin(an) * 0.36, 0.3, m.hiCol); }
    } else {
      dot(-0.2, -0.2, 0.56, m.hiCol);
    }

    c.strokeStyle = INK;
    c.lineWidth = Math.max(2, r * 0.18);
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  function drawShowaPeg(c, type, x, y, r, th, hits = 0, spin = 0, pulse = false, level = 1, dir = 1) {
    const giftType = GIFT_PART_BASE[type] ? type : null;
    if (giftType) type = GIFT_PART_BASE[type]; // 回饋限定零件：外形沿用，最後加金環
    c.save();
    c.translate(x, y);

    if (type === 'plank') {
      // 木板＋中間一顆銅鉚釘（釘在原本的釘孔上）；二星金邊、三星朱邊
      const hl = PLANK_HL[Math.min(3, level) - 1] * (r / 14);
      const th2 = Math.max(4, r * 0.55);
      c.rotate(dir * Math.PI / 6);
      c.fillStyle = 'rgba(22, 14, 10, 0.32)';
      c.beginPath(); c.roundRect(-hl + 2, -th2 / 2 + 3, hl * 2, th2, th2 / 2); c.fill();
      c.fillStyle = '#a8702f';
      c.strokeStyle = level >= 3 ? '#a82b24' : level >= 2 ? '#f0d078' : INK;
      c.lineWidth = level >= 2 ? 2.4 : 1.8;
      c.beginPath(); c.roundRect(-hl, -th2 / 2, hl * 2, th2, th2 / 2); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(245, 220, 160, 0.55)';
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(-hl + th2 * 0.6, -th2 * 0.15); c.lineTo(hl - th2 * 0.6, -th2 * 0.15); c.stroke();
      c.fillStyle = '#d4a23c'; c.strokeStyle = INK; c.lineWidth = 1.2;
      c.beginPath(); c.arc(0, 0, Math.max(1.6, th2 * 0.32), 0, Math.PI * 2); c.fill(); c.stroke();
      c.restore();
      return;
    }

    if (type === 'pin') {
      c.fillStyle = 'rgba(22, 14, 10, 0.28)';
      c.beginPath(); c.arc(1.5, 2.5, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d4a23c';
      c.strokeStyle = INK;
      c.lineWidth = 1.6;
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#fff5cf';
      c.beginPath(); c.arc(-1.5, -1.5, 1.6, 0, Math.PI * 2); c.fill();
      c.restore();
      return;
    }

    if (type === 'empty') {
      if (pulse) {
        c.fillStyle = 'rgba(240, 208, 120, 0.32)';
        c.beginPath(); c.arc(0, 0, r * 0.9, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#4a3121';
      c.beginPath(); c.arc(0, 0, 6.2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#c9973b';
      c.lineWidth = 2;
      c.stroke();
      c.restore();
      return;
    }

    if (level >= 2) {
      c.strokeStyle = level >= 3 ? '#a82b24' : '#f5dc8c';
      c.lineWidth = level >= 3 ? 3 : 2;
      c.beginPath(); c.arc(0, 0, r + 4.5, 0, Math.PI * 2); c.stroke();
    }

    c.fillStyle = 'rgba(22, 14, 10, 0.35)';
    c.beginPath(); c.arc(2.5, 4.5, r * 0.95, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8c621d';
    c.beginPath(); c.arc(0, 0, r * 0.96, 0, Math.PI * 2); c.fill();

    if (type === 'basic') {
      c.fillStyle = th.pegBasic;
      c.strokeStyle = INK;
      c.lineWidth = 2.2;
      c.beginPath(); c.arc(0, 0, r * 0.76, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#fff3cf';
      c.beginPath(); c.arc(-r * 0.22, -r * 0.22, r * 0.22, 0, Math.PI * 2); c.fill();
    } else if (type === 'gold') {
      c.fillStyle = '#e0b13a';
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = Math.cos(a) * r * 1.05;
        const py = Math.sin(a) * r * 1.05;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#a82b24';
      c.fillRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64);
      c.strokeRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64);
    } else if (type === 'split') {
      c.rotate(spin);
      for (let i = 0; i < 6; i++) {
        c.save();
        c.rotate((i / 6) * Math.PI * 2);
        c.fillStyle = i % 2 === 0 ? '#a82b24' : '#f3e6cb';
        c.strokeStyle = INK;
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(0, 0); c.lineTo(r * 0.45, -r * 0.95); c.lineTo(r * 0.95, -r * 0.25);
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
      c.fillStyle = '#f0d078';
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, r * 0.32, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (type === 'mult') {
      c.fillStyle = '#a82b24';
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.beginPath(); c.arc(0, 0, r * 1.12, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#f5ebd4';
      c.beginPath(); c.arc(0, 0, r * 0.74, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#d4a23c';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        c.beginPath(); c.arc(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, 1.8, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#a82b24';
      c.beginPath(); c.arc(0, 0, r * 0.28, 0, Math.PI * 2); c.fill();
    } else if (type === 'piggy') {
      c.fillStyle = '#b8332a';
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.beginPath(); c.arc(0, 0, r * 1.02, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#f3e6cb';
      c.beginPath(); c.ellipse(0, -r * 0.16, r * 0.62, r * 0.36, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      for (let d = -1; d <= 1; d++) {
        c.fillStyle = (d + 1) < hits ? '#fde047' : '#2b1b12';
        c.beginPath(); c.arc(d * r * 0.4, r * 0.44, 2.5, 0, Math.PI * 2); c.fill();
      }
    } else if (type === 'magnet') {
      c.strokeStyle = INK;
      c.lineWidth = 2.2;
      c.fillStyle = '#a82b24';
      c.beginPath(); c.arc(0, 0, r * 0.98, Math.PI, 0); c.lineTo(r * 0.55, 0); c.arc(0, 0, r * 0.55, 0, Math.PI, true); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#255c8a';
      c.fillRect(-r * 0.98, 0, r * 0.43, r * 0.52); c.strokeRect(-r * 0.98, 0, r * 0.43, r * 0.52);
      c.fillRect(r * 0.55, 0, r * 0.43, r * 0.52); c.strokeRect(r * 0.55, 0, r * 0.43, r * 0.52);
    } else if (type === 'recycle') {
      c.fillStyle = '#1c5e48';
      c.strokeStyle = INK;
      c.lineWidth = 2.2;
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = '#f5dc8c';
      c.lineWidth = 2.4;
      c.beginPath(); c.arc(0, 0, r * 0.52, 0.3, Math.PI * 1.7); c.stroke();
    } else if (type === 'gong') {
      c.fillStyle = '#e8b948';
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.beginPath(); c.arc(0, 0, r * 1.08, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#b87f21';
      c.beginPath(); c.arc(0, 0, r * 0.45, 0, Math.PI * 2); c.fill(); c.stroke();
      for (let d = 0; d < 4; d++) {
        const a = (d / 4) * Math.PI * 2 - Math.PI / 4;
        c.fillStyle = d < hits ? '#a82b24' : '#361c0f';
        c.beginPath(); c.arc(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, 2.2, 0, Math.PI * 2); c.fill();
      }
    } else if (type === 'abacus') {
      c.fillStyle = '#5c3419';
      c.strokeStyle = INK;
      c.lineWidth = 2.2;
      c.fillRect(-r * 0.95, -r * 0.75, r * 1.9, r * 1.5);
      c.strokeRect(-r * 0.95, -r * 0.75, r * 1.9, r * 1.5);
      c.strokeStyle = '#f0d078'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-r * 0.8, -r * 0.25); c.lineTo(r * 0.8, -r * 0.25); c.moveTo(-r * 0.8, r * 0.25); c.lineTo(r * 0.8, r * 0.25); c.stroke();
      c.fillStyle = '#f5dc8c';
      [-0.45, 0.25].forEach(bx => {
        c.beginPath(); c.arc(bx * r, -r * 0.25, 2.6, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(-bx * r, r * 0.25, 2.6, 0, Math.PI * 2); c.fill();
      });
    } else if (type === 'fan') {
      c.fillStyle = '#a82b24';
      c.strokeStyle = INK;
      c.lineWidth = 2.2;
      c.beginPath(); c.arc(0, r * 0.2, r * 1.05, Math.PI * 1.15, Math.PI * 1.85); c.lineTo(0, r * 0.65); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#f5dc8c'; c.lineWidth = 1.4;
      [-0.35, 0, 0.35].forEach(ang => {
        c.beginPath(); c.moveTo(0, r * 0.55); c.lineTo(Math.sin(ang) * r * 0.9, -Math.cos(ang) * r * 0.7); c.stroke();
      });
    } else if (type === 'torii') {
      // 兩根朱柱＋上下兩道橫樑，中間空著（珠子會穿過）
      c.strokeStyle = INK; c.lineWidth = 1.6; c.fillStyle = '#c8342b';
      c.beginPath(); c.moveTo(-r * 1.15, -r * 0.78); c.quadraticCurveTo(0, -r * 1.02, r * 1.15, -r * 0.78); c.lineTo(r * 1.1, -r * 0.55); c.quadraticCurveTo(0, -r * 0.74, -r * 1.1, -r * 0.55); c.closePath(); c.fill(); c.stroke();
      c.fillRect(-r * 0.82, -r * 0.3, r * 1.64, r * 0.2); c.strokeRect(-r * 0.82, -r * 0.3, r * 1.64, r * 0.2);
      [-0.62, 0.62].forEach(px => { c.fillRect(px * r - r * 0.13, -r * 0.6, r * 0.26, r * 1.55); c.strokeRect(px * r - r * 0.13, -r * 0.6, r * 0.26, r * 1.55); });
    } else if (type === 'omikuji') {
      // 六角籤筒，頂上露一支籤
      c.fillStyle = '#f3e6cb'; c.strokeStyle = INK; c.lineWidth = 1.6;
      c.fillRect(-r * 0.12, -r * 1.15, r * 0.24, r * 0.6); c.strokeRect(-r * 0.12, -r * 1.15, r * 0.24, r * 0.6);
      c.fillStyle = '#a82b24'; c.lineWidth = 2.2;
      c.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; c.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85 + r * 0.12); }
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f5dc8c'; c.font = `900 ${Math.round(r * 0.9)}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('籤', 0, r * 0.16);
    } else if (type === 'saisen') {
      // 木箱，上面一排格柵
      c.fillStyle = '#7a4a22'; c.strokeStyle = INK; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-r * 1.05, -r * 0.45); c.lineTo(r * 1.05, -r * 0.45); c.lineTo(r * 0.9, r * 0.85); c.lineTo(-r * 0.9, r * 0.85); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#3a2212'; c.fillRect(-r * 0.85, -r * 0.45, r * 1.7, r * 0.42);
      c.strokeStyle = '#d4a23c'; c.lineWidth = 1.4;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * r * 0.34, -r * 0.45); c.lineTo(i * r * 0.34, -r * 0.03); c.stroke(); }
      c.fillStyle = '#f5dc8c'; c.font = `900 ${Math.round(r * 0.62)}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('賽錢', 0, r * 0.42);
    } else if (type === 'dohyo') {
      // 土色圓台＋草繩圈＋兩道白線
      c.fillStyle = '#c99a5b'; c.strokeStyle = INK; c.lineWidth = 2.2;
      c.beginPath(); c.arc(0, 0, r * 1.05, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = '#e8d6a0'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, r * 0.72, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#fff8ea'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-r * 0.3, -r * 0.18); c.lineTo(-r * 0.3, r * 0.18); c.moveTo(r * 0.3, -r * 0.18); c.lineTo(r * 0.3, r * 0.18); c.stroke();
    } else if (type === 'lantern') {
      c.fillStyle = '#c8342b';
      c.strokeStyle = INK;
      c.lineWidth = 2.2;
      c.beginPath(); c.ellipse(0, 0, r * 0.78, r * 0.98, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#241912';
      c.fillRect(-r * 0.45, -r * 1.02, r * 0.9, r * 0.24);
      c.fillRect(-r * 0.45, r * 0.78, r * 0.9, r * 0.24);
      c.fillStyle = '#fde047';
      c.beginPath(); c.arc(0, 0, r * 0.28, 0, Math.PI * 2); c.fill();
    }

    if (giftType) {
      c.strokeStyle = '#fde047'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, r * 1.3, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#8c621d'; c.lineWidth = 1; c.setLineDash([2.5, 2.5]);
      c.beginPath(); c.arc(0, 0, r * 1.3 + 2.2, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    }

    // Star pips on upgraded parts (★2 / ★3)
    if (level >= 2) {
      for (let s = 0; s < level; s++) {
        const sx = (s - (level - 1) / 2) * 7;
        c.fillStyle = '#fde047';
        c.strokeStyle = INK;
        c.lineWidth = 1;
        c.beginPath(); c.arc(sx, -r - 3, 2.5, 0, Math.PI * 2); c.fill(); c.stroke();
      }
    }

    c.restore();
  }

  function drawVinylRecord(c, rec, x, y, r) {
    c.save();
    c.translate(x, y);
    c.fillStyle = '#1d1916';
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(240, 208, 120, 0.22)';
    c.lineWidth = 1;
    [0.82, 0.68, 0.54].forEach(k => {
      c.beginPath(); c.arc(0, 0, r * k, 0, Math.PI * 2); c.stroke();
    });
    c.fillStyle = rec.labelCol;
    c.beginPath(); c.arc(0, 0, r * 0.42, 0, Math.PI * 2); c.fill();
    c.strokeStyle = rec.ringCol;
    c.lineWidth = 1.4;
    c.stroke();
    c.fillStyle = '#f3e6cb';
    c.beginPath(); c.arc(0, 0, 2.6, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  // 名物（2026-12-15 使用者：「目前名物只有墨色」）：彩色版畫。48 格座標，平塗色塊＋墨線，暗面用一塊半透明墨
  const KS_INK = '#2b1a10', KS_SHADE = 'rgba(43, 26, 16, 0.2)';
  const KS_ART = {
    art_sakurajima(P, c) { // 熔岩印：石印刻著噴煙的櫻島
      P.fill(KS_INK, () => c.roundRect(3, 3, 42, 42, 8)); P.fill('#6b5249', () => c.roundRect(5, 5, 38, 38, 6)); P.fill('#8a6c5f', () => c.roundRect(5, 5, 38, 8, 5));
      P.fill(KS_INK, () => c.roundRect(9, 9, 30, 30, 3)); P.fill('#e9c48a', () => c.roundRect(10.5, 10.5, 27, 27, 2));
      P.dot('#fff6e2', 24, 15, 3.4); P.dot('#fff6e2', 28.5, 14, 2.8); P.dot('#fff6e2', 32, 15.5, 2);
      P.poly(KS_INK, [[10.5, 35], [20, 18.5], [27.5, 18.5], [37.5, 35], [37.5, 37.5], [10.5, 37.5]]); P.poly('#b5392c', [[12, 35.8], [20.8, 20], [26.8, 20], [36, 35.8]]);
      P.poly('#f0a13a', [[20.8, 20], [26.8, 20], [28.5, 24], [26, 23.4], [25.6, 30], [23.4, 24.4], [21, 27], [19.4, 22.6]]); P.poly(KS_SHADE, [[26.8, 20], [36, 35.8], [28, 35.8]]);
    },
    art_itsukushima(P, c) { // 朱漆鈴
      P.ring(KS_INK, 5.2, 24, 7.5, 4.2); P.ring('#d9ab48', 2.4, 24, 7.5, 4.2); P.dot(KS_INK, 24, 43, 4.6); P.dot('#d9ab48', 24, 43, 3);
      const bell = () => { c.moveTo(11, 37); c.bezierCurveTo(16, 31, 12, 12, 24, 11.5); c.bezierCurveTo(36, 12, 32, 31, 37, 37); c.closePath(); };
      P.fill('#c8412c', bell); P.fill(KS_SHADE, () => { c.moveTo(27, 12); c.bezierCurveTo(36, 14, 32, 31, 37, 37); c.lineTo(28, 37); c.bezierCurveTo(30, 28, 30, 18, 27, 12); }); P.line('#f2a184', 2, [[18.6, 18], [17, 25]]); P.stroke(KS_INK, 2, bell);
      P.poly('#d9ab48', [[15, 27], [33, 27], [33.8, 31], [14.2, 31]]); P.line(KS_INK, 1.2, [[15, 27], [33, 27]]); P.line(KS_INK, 1.2, [[14.2, 31], [33.8, 31]]);
      P.fill('#d9ab48', () => c.roundRect(8, 35.5, 32, 5, 2)); P.stroke(KS_INK, 1.8, () => c.roundRect(8, 35.5, 32, 5, 2));
    },
    art_naruto(P, c) { // 漩渦貝：殼口朝右下
      const shell = () => { c.moveTo(43, 41); c.bezierCurveTo(30, 47, 5, 43, 4, 24); c.bezierCurveTo(4, 8, 22, 1, 33, 8); c.bezierCurveTo(45, 15, 46, 30, 43, 41); };
      P.fill('#2f7f8c', shell); P.fill('#e9c9a6', () => { c.moveTo(43, 41); c.bezierCurveTo(36, 43, 29, 39, 29.5, 33); c.bezierCurveTo(34, 33, 39, 28, 40, 20); c.bezierCurveTo(45, 26, 45, 34, 43, 41); });
      const pts = []; for (let a = 0; a <= Math.PI * 4.1; a += 0.15) { const q = 1 + a * 1.18; pts.push([21 + Math.cos(a) * q, 22 + Math.sin(a) * q]); }
      P.line('#f3ead2', 3.4, pts); P.line(KS_INK, 1, pts.map(p => [p[0] + 1.5, p[1] + 1.5])); P.stroke(KS_INK, 2, shell);
    },
    art_gion(P, c) { // 金箔扇：金地紅日
      const a0 = -Math.PI * 0.87, a1 = -Math.PI * 0.13, leaf = () => { c.arc(24, 39, 30, a0, a1); c.arc(24, 39, 12, a1, a0, true); c.closePath(); };
      for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0) * i / 6; P.line(KS_INK, 2.4, [[24, 41], [24 + Math.cos(a) * 14, 39 + Math.sin(a) * 14]]); }
      c.save(); c.translate(24, 39); c.scale(0.78, 0.98); c.translate(-24, -39);
      P.fill('#e2b84e', leaf); c.save(); c.beginPath(); leaf(); c.clip();
      P.dot('#c0392b', 24, 20, 7); [[8, 26], [14, 29], [37, 27], [42, 23]].forEach(([x, y]) => P.ell('#f6e3a8', x, y, 6, 1.8));
      for (let i = 0; i < 6; i += 2) P.fill(KS_SHADE, () => { const s = (a1 - a0) / 6; c.moveTo(24, 39); c.arc(24, 39, 31, a0 + s * i, a0 + s * (i + 1)); });
      c.restore(); P.stroke(KS_INK, 2.2, leaf); c.restore(); P.dot('#c0392b', 24, 41, 3); P.ring(KS_INK, 1.4, 24, 41, 3);
    },
    art_hakone(P, c) { // 寄木箱：拼木花紋
      P.fill('#3f6b54', () => c.rect(6, 18, 36, 25));
      for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { const X = 12 + x * 12, Y = 24.2 + y * 12.5; P.poly('#f0d9a4', [[X, Y - 6.2], [X + 6, Y], [X, Y + 6.2], [X - 6, Y]]); P.poly('#8a5230', [[X, Y - 6.2], [X + 6, Y], [X, Y + 6.2]]); P.poly('#b5392c', [[X, Y - 2.4], [X + 2.4, Y], [X, Y + 2.4], [X - 2.4, Y]]); }
      P.fill(KS_SHADE, () => c.rect(6, 18, 36, 3)); P.stroke(KS_INK, 2, () => c.rect(6, 18, 36, 25));
      P.fill('#d39a5c', () => c.roundRect(3, 8, 42, 10, 2)); for (let i = 0; i < 7; i++) P.poly('#7a4526', [[5 + i * 5.8, 16], [8 + i * 5.8, 10.5], [11 + i * 5.8, 16]].map(p => [Math.min(43.5, p[0]), p[1]])); P.stroke(KS_INK, 2, () => c.roundRect(3, 8, 42, 10, 2));
    },
    art_ezochi(P) { // 冰結晶：三根稜柱
      [[12, 17, 6, -0.28, '#8fc3cf'], [36, 20, 5.6, 0.3, '#7ab0c0'], [24, 4, 8, 0, '#a9d5dc']].forEach(([x, y, w, a, col]) => P.turn(x, 44, a, () => {
        const h = 44 - y, out = [[-w, 0], [-w, -h + w], [0, -h], [w, -h + w], [w, 0]];
        P.poly(col, out); P.poly('#eaf6f4', [[-w, 0], [-w, -h + w], [0, -h], [-w * 0.3, -h + w * 1.5], [-w * 0.3, 0]]); P.poly('#4d8798', [[w * 0.45, 0], [w * 0.45, -h + w * 1.4], [w, -h + w], [w, 0]]);
        P.line(KS_INK, 2, [...out, out[0]]);
      }));
      P.line(KS_INK, 2.4, [[3, 44.5], [45, 44.5]]);
    },
    art_shitamachi(P, c) { // 懷中錶：銅殼、象牙面、鍊子
      [[31, 6], [35.5, 4.5], [40, 6], [43.5, 9.5]].forEach(([x, y]) => P.ring(KS_INK, 1.8, x, y, 2)); P.fill('#c08a35', () => c.roundRect(20, 3.5, 8, 7, 2)); P.stroke(KS_INK, 1.8, () => c.roundRect(20, 3.5, 8, 7, 2));
      P.dot('#c98f3a', 24, 28, 18); P.fill(KS_SHADE, () => { c.arc(24, 28, 18, -0.7, 2.2); c.arc(20, 25, 17, 1.9, -0.5, true); }); P.ring(KS_INK, 2, 24, 28, 18); P.dot('#f8eed6', 24, 28, 13); P.ring(KS_INK, 1.4, 24, 28, 13);
      for (let i = 0; i < 12; i++) P.turn(24, 28, i * Math.PI / 6, () => P.line(KS_INK, i % 3 ? 0.9 : 2, [[0, -11.4], [0, i % 3 ? -10 : -8.6]]));
      P.line(KS_INK, 2, [[24, 28], [24, 19.5]]); P.line('#b5392c', 1.8, [[24, 28], [30.5, 31.5]]); P.dot(KS_INK, 24, 28, 1.8);
    },
    art_asakusa(P, c) { // 雷門燈籠
      const body = () => c.roundRect(7, 8, 34, 32, 13);
      P.fill('#c8372a', body); c.save(); c.beginPath(); body(); c.clip(); P.fill(KS_SHADE, () => c.rect(32, 6, 12, 36)); P.fill('#e8745a', () => c.rect(11, 6, 3, 36)); [14, 20, 28, 34].forEach(y => P.line('rgba(43, 26, 16, 0.55)', 1, [[6, y], [42, y]])); c.restore(); P.stroke(KS_INK, 2, body);
      P.fill(KS_INK, () => c.roundRect(17, 13, 14, 22, 2));
      P.poly('#f3d27a', [[25.5, 15], [19.5, 25], [23.6, 25], [21.5, 33], [28.8, 22.2], [24.6, 22.2], [27.4, 15]]);
      [[13, 3], [13, 39]].forEach(([x, y]) => { P.fill('#d9ab48', () => c.roundRect(x, y, 22, 6, 1.5)); P.stroke(KS_INK, 1.8, () => c.roundRect(x, y, 22, 6, 1.5)); });
    },
    art_ginza(P, c) { // 純金幣：方孔、麻葉光芒
      P.dot('#a8741f', 24, 25.5, 20.5); P.ring(KS_INK, 2, 24, 25.5, 20.5); P.dot('#e7bd4c', 24, 23, 20.5); P.ring(KS_INK, 2, 24, 23, 20.5); P.ring('#a8741f', 1.4, 24, 23, 16.6);
      for (let i = 0; i < 8; i++) P.turn(24, 23, i * Math.PI / 4, () => P.poly(i % 2 ? '#f8e6a4' : '#c08a2c', [[0, -15], [2.8, -8.5], [-2.8, -8.5]]));
      P.fill('#f8e6a4', () => c.rect(17.5, 16.5, 13, 13)); P.stroke(KS_INK, 1.6, () => c.rect(17.5, 16.5, 13, 13)); P.fill(KS_INK, () => c.rect(20.5, 19.5, 7, 7));
    }
  };
  function drawKeepsakeIcon(c, id, x, y, r, owned = true) {
    // 收到的畫彩色；還沒收到的留淡褐色剪影
    const sz = r * 2.3;
    if (!owned || !KS_ART[id]) { c.drawImage(uiIconCanvas(id, owned ? INK : '#bba788'), x - sz / 2, y - sz / 2, sz, sz); return; }
    c.save();
    c.translate(x - sz / 2, y - sz / 2); c.scale(sz / 48, sz / 48); c.lineJoin = 'round'; c.lineCap = 'round';
    KS_ART[id](flatPen(c), c);
    c.restore();
  }

  function drawHubBackdrop(chIdx, tab) {
    if (!hubBackdropCv) return;
    const c = hubBackdropCv.getContext('2d');
    const cw = hubBackdropCv.width;
    const ch = hubBackdropCv.height;
    c.clearRect(0, 0, cw, ch);

    const effectiveCh = tab === 'stages' ? chIdx : -1;
    // Ambient tinted washi wash
    const grad = c.createLinearGradient(0, 0, 0, ch);
    if (effectiveCh === 0) {
      grad.addColorStop(0, 'rgba(255, 214, 150, 0.22)');
      grad.addColorStop(0.55, 'rgba(243, 230, 203, 0.04)');
      grad.addColorStop(1, 'rgba(214, 114, 58, 0.22)');
    } else if (effectiveCh === 1) {
      grad.addColorStop(0, 'rgba(184, 51, 42, 0.14)');
      grad.addColorStop(0.55, 'rgba(243, 230, 203, 0.03)');
      grad.addColorStop(1, 'rgba(92, 26, 36, 0.20)');
    } else if (effectiveCh === 2) {
      grad.addColorStop(0, 'rgba(38, 122, 98, 0.14)');
      grad.addColorStop(0.55, 'rgba(243, 230, 203, 0.03)');
      grad.addColorStop(1, 'rgba(24, 78, 66, 0.19)');
    } else if (effectiveCh === 3) {
      grad.addColorStop(0, 'rgba(138, 48, 92, 0.14)');
      grad.addColorStop(0.55, 'rgba(243, 230, 203, 0.03)');
      grad.addColorStop(1, 'rgba(92, 32, 66, 0.19)');
    } else if (effectiveCh === 4) {
      grad.addColorStop(0, 'rgba(43, 102, 62, 0.14)');
      grad.addColorStop(0.55, 'rgba(243, 230, 203, 0.03)');
      grad.addColorStop(1, 'rgba(28, 66, 40, 0.20)');
    } else if (effectiveCh === 5) {
      grad.addColorStop(0, 'rgba(130, 96, 48, 0.16)');
      grad.addColorStop(0.55, 'rgba(243, 230, 203, 0.04)');
      grad.addColorStop(1, 'rgba(58, 42, 28, 0.22)');
    } else if (effectiveCh === 6) {
      grad.addColorStop(0, 'rgba(201, 151, 59, 0.18)');
      grad.addColorStop(0.55, 'rgba(243, 230, 203, 0.04)');
      grad.addColorStop(1, 'rgba(168, 43, 36, 0.18)');
    } else {
      grad.addColorStop(0, 'rgba(201, 151, 59, 0.08)');
      grad.addColorStop(1, 'rgba(110, 63, 36, 0.10)');
    }
    c.fillStyle = grad;
    c.fillRect(0, 0, cw, ch);

    // Subtle vintage Showa seigaiha / grid watermark
    c.strokeStyle = 'rgba(74, 49, 33, 0.05)';
    c.lineWidth = 1;
    for (let y = ch - 90; y <= ch + 20; y += 22) {
      for (let x = (y % 44 === 0 ? 0 : 22); x <= cw + 24; x += 44) {
        c.beginPath(); c.arc(x, y, 18, Math.PI, 0); c.stroke();
      }
    }

    // Bottom regional silhouette peeking behind Hub lower area
    c.save();
    c.fillStyle = effectiveCh === 2 ? 'rgba(20, 66, 54, 0.11)'
      : effectiveCh === 1 ? 'rgba(122, 28, 28, 0.11)'
      : effectiveCh === 3 ? 'rgba(48, 34, 22, 0.12)'
      : 'rgba(110, 63, 36, 0.10)';
    if (effectiveCh === 0) {
      // Mt. Fuji + Shitamachi tiled roofs
      c.beginPath();
      c.moveTo(40, ch); c.lineTo(155, ch - 82); c.lineTo(195, ch - 82); c.lineTo(310, ch);
      c.closePath(); c.fill();
      c.fillRect(0, ch - 34, 96, 34);
      c.fillRect(cw - 110, ch - 42, 110, 42);
    } else if (effectiveCh === 1) {
      // Pagoda & Kaminarimon gate
      for (let t = 0; t < 4; t++) {
        const w = 86 - t * 14;
        c.fillRect(cw * 0.5 - w / 2, ch - 30 - t * 18, w, 14);
      }
      c.fillRect(cw * 0.5 - 3, ch - 108, 6, 22);
    } else if (effectiveCh === 2) {
      // Ginza Clocktower & deco skyline
      c.fillRect(22, ch - 65, 58, 65);
      c.fillRect(cw * 0.5 - 36, ch - 92, 72, 92);
      c.beginPath(); c.arc(cw * 0.5, ch - 66, 14, 0, Math.PI * 2); c.fill();
      c.fillRect(cw - 88, ch - 72, 64, 72);
    } else if (effectiveCh === 3) {
      // Imperial bank dome & gears
      c.beginPath(); c.arc(cw * 0.5, ch - 46, 56, Math.PI, 0); c.fill();
      c.fillRect(40, ch - 46, cw - 80, 46);
    } else if (effectiveCh === 4) {
      // Torii gates
      c.fillRect(cw * 0.5 - 64, ch - 76, 128, 12);
      c.fillRect(cw * 0.5 - 48, ch - 76, 12, 76);
      c.fillRect(cw * 0.5 + 36, ch - 76, 12, 76);
    }
    c.restore();
  }

  function drawChapterVista(cv, chIdx) {
    const c = cv.getContext('2d');
    const cw = cv.width;
    const ch = cv.height;
    c.clearRect(0, 0, cw, ch);

    if (chIdx === 0) {
      // Ch 0: Shitamachi Sunset Alley + Mt. Fuji + Dagashiya roofs
      const sky = c.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, '#c85a32');
      sky.addColorStop(0.55, '#e8964a');
      sky.addColorStop(1, '#f4cf86');
      c.fillStyle = sky; c.fillRect(0, 0, cw, ch);
      // Crimson sunset disc
      c.fillStyle = '#a82b24';
      c.beginPath(); c.arc(cw * 0.66, 36, 18, 0, Math.PI * 2); c.fill();
      // Mt. Fuji silhouette + snow cap
      c.fillStyle = '#4a3121';
      c.beginPath(); c.moveTo(118, ch); c.lineTo(188, 20); c.lineTo(212, 20); c.lineTo(282, ch); c.closePath(); c.fill();
      c.fillStyle = '#fbf4e4';
      c.beginPath(); c.moveTo(188, 20); c.lineTo(212, 20); c.lineTo(226, 33); c.lineTo(210, 30); c.lineTo(200, 35); c.lineTo(189, 30); c.lineTo(174, 33); c.closePath(); c.fill();
      // Wooden dagashiya tiled roofs left & right
      c.fillStyle = '#2b1b12';
      c.beginPath(); c.moveTo(0, 44); c.lineTo(116, 44); c.lineTo(132, 58); c.lineTo(0, 58); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(cw, 40); c.lineTo(cw - 120, 40); c.lineTo(cw - 134, 55); c.lineTo(cw, 55); c.closePath(); c.fill();
      c.fillStyle = '#3d2416';
      c.fillRect(0, 58, 124, 18); c.fillRect(cw - 126, 55, 126, 21);
      // Warm lit shoji windows
      c.fillStyle = '#f5dc8c';
      [18, 42, 66, cw - 38, cw - 66, cw - 94].forEach(wx => c.fillRect(wx, 61, 14, 10));
      // Utility pole & sagging telegraph wires
      c.strokeStyle = '#241912'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(96, 8); c.lineTo(96, ch); c.moveTo(86, 15); c.lineTo(106, 15); c.stroke();
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(48, 26, 96, 15); c.quadraticCurveTo(230, 30, cw, 14); c.stroke();
      // Flying dusk birds
      c.lineWidth = 1.4;
      [[295, 22], [312, 16], [326, 25]].forEach(([bx, by]) => {
        c.beginPath(); c.moveTo(bx - 5, by); c.quadraticCurveTo(bx - 2, by - 3, bx, by); c.quadraticCurveTo(bx + 2, by - 3, bx + 5, by); c.stroke();
      });
    } else if (chIdx === 1) {
      // Ch 1: Asakusa Lantern Festival + Five-Story Pagoda + Sumida Fireworks
      const sky = c.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, '#1f1629');
      sky.addColorStop(0.58, '#662328');
      sky.addColorStop(1, '#b8422b');
      c.fillStyle = sky; c.fillRect(0, 0, cw, ch);
      // Golden fireworks bursts
      [[86, 24, 15], [306, 20, 13]].forEach(([fx, fy, fr]) => {
        c.strokeStyle = '#f5dc8c'; c.lineWidth = 1.2;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          c.beginPath(); c.moveTo(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4);
          c.lineTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr); c.stroke();
        }
      });
      // Five-Story Pagoda silhouette on left-center
      c.fillStyle = '#24140e';
      for (let t = 0; t < 5; t++) {
        const w = 52 - t * 7;
        const y = 58 - t * 10;
        c.beginPath(); c.moveTo(155 - w / 2 - 4, y + 6); c.lineTo(155, y); c.lineTo(155 + w / 2 + 4, y + 6); c.closePath(); c.fill();
        c.fillRect(155 - w * 0.35, y + 6, w * 0.7, 4);
      }
      c.fillRect(154, 8, 2, 12);
      // Kaminarimon Giant Lantern center-right
      c.fillStyle = '#3b1e14';
      c.fillRect(225, 36, 68, 40);
      c.fillStyle = '#d93829';
      c.beginPath(); c.ellipse(259, 54, 13, 16, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#241912'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#241912'; c.fillRect(251, 37, 16, 4); c.fillRect(251, 68, 16, 4);
      // Garland of glowing chochin lanterns across top
      c.strokeStyle = '#241912'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(0, 12); c.quadraticCurveTo(cw * 0.5, 28, cw, 12); c.stroke();
      for (let x = 28; x <= cw - 28; x += 38) {
        const y = 12 + Math.sin((x / cw) * Math.PI) * 9;
        c.fillStyle = x % 76 === 28 ? '#e64b35' : '#f5dc8c';
        c.beginPath(); c.ellipse(x, y + 6, 5.5, 7, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      }
    } else if (chIdx === 2) {
      // Ch 2: Ginza Modern Nocturne + Clocktower + Streetcar + Willow
      const sky = c.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, '#0f2d28');
      sky.addColorStop(0.6, '#1c4d41');
      sky.addColorStop(1, '#2b6a58');
      c.fillStyle = sky; c.fillRect(0, 0, cw, ch);
      // Moon
      c.fillStyle = '#f5dc8c';
      c.beginPath(); c.arc(68, 22, 11, 0, Math.PI * 2); c.fill();
      // Ginza Clocktower
      c.fillStyle = '#2a221c';
      c.fillRect(166, 22, 54, 54);
      c.fillStyle = '#3d3026';
      c.fillRect(178, 10, 30, 14);
      c.fillStyle = '#fbf4e4';
      c.beginPath(); c.arc(193, 22, 8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#241912'; c.lineWidth = 1.3; c.stroke();
      // Retro neon vertical signs
      c.fillStyle = '#a82b24'; c.fillRect(242, 16, 16, 40);
      c.fillStyle = '#c9973b'; c.fillRect(264, 24, 15, 34);
      c.strokeStyle = '#f5dc8c'; c.lineWidth = 1;
      c.strokeRect(242, 16, 16, 40); c.strokeRect(264, 24, 15, 34);
      // Streetcar at bottom
      c.fillStyle = '#f3e6cb'; c.fillRect(88, 52, 64, 18);
      c.fillStyle = '#a82b24'; c.fillRect(88, 62, 64, 8);
      c.fillStyle = '#241912';
      [96, 108, 120, 132, 144].forEach(wx => c.fillRect(wx, 55, 7, 5));
      // Swaying willow branches on right
      c.strokeStyle = '#89c4a8'; c.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        c.beginPath(); c.moveTo(318 + i * 10, 6); c.quadraticCurveTo(312 + i * 10, 32, 322 + i * 10, 56); c.stroke();
      }
    } else if (chIdx === 3) {
      // Ch 3: Teito Imperial Mint Vault + Searchlights + Brick Dome + Gears
      const sky = c.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, '#1f1814');
      sky.addColorStop(0.55, '#3b2b20');
      sky.addColorStop(1, '#5c412c');
      c.fillStyle = sky; c.fillRect(0, 0, cw, ch);
      // Sweeping brass searchlights
      c.fillStyle = 'rgba(240, 208, 120, 0.14)';
      c.beginPath(); c.moveTo(192, 60); c.lineTo(80, 0); c.lineTo(135, 0); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(192, 60); c.lineTo(255, 0); c.lineTo(310, 0); c.closePath(); c.fill();
      // Interlocking clockwork gears in corners
      [[42, 42, 22], [cw - 44, 40, 24]].forEach(([gx, gy, gr]) => {
        c.strokeStyle = '#c9973b'; c.lineWidth = 2;
        c.beginPath(); c.arc(gx, gy, gr * 0.72, 0, Math.PI * 2); c.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          c.beginPath(); c.moveTo(gx + Math.cos(a) * gr * 0.72, gy + Math.sin(a) * gr * 0.72);
          c.lineTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr); c.stroke();
        }
      });
      // Imperial Bank Dome & Brick Wings
      c.fillStyle = '#7a3328';
      c.fillRect(108, 42, 168, 34);
      c.fillStyle = '#3b2a20';
      c.beginPath(); c.arc(192, 42, 34, Math.PI, 0); c.fill();
      c.strokeStyle = '#f0d078'; c.lineWidth = 1.5; c.stroke();
      // Viaduct arches
      c.fillStyle = '#241912';
      for (let ax = 122; ax <= 248; ax += 28) {
        c.beginPath(); c.arc(ax, 76, 9, Math.PI, 0); c.fill();
      }
    } else {
      // Ch 4: Thousand-Torii Challenge Hall
      const sky = c.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, '#361614');
      sky.addColorStop(0.55, '#7a251d');
      sky.addColorStop(1, '#c45b2c');
      c.fillStyle = sky; c.fillRect(0, 0, cw, ch);
      // Perspective Torii corridor
      [0.34, 0.52, 0.75, 1.0].forEach(s => {
        const tw = 90 * s;
        const th = 56 * s;
        const y = 66 - th;
        c.fillStyle = '#b8332a';
        c.strokeStyle = '#241912'; c.lineWidth = 1.5;
        c.fillRect(cw * 0.5 - tw * 0.55, y, tw * 1.1, 6 * s);
        c.fillRect(cw * 0.5 - tw * 0.36, y + 6 * s, 6 * s, th - 6 * s);
        c.fillRect(cw * 0.5 + tw * 0.36 - 6 * s, y + 6 * s, 6 * s, th - 6 * s);
      });
      // Auspicious golden clouds
      c.fillStyle = 'rgba(245, 220, 140, 0.7)';
      c.fillRect(24, 18, 56, 6); c.fillRect(36, 26, 44, 5);
      c.fillRect(cw - 82, 16, 56, 6); c.fillRect(cw - 76, 24, 42, 5);
    }

    // Subtle vintage halftone border inside vista
    c.strokeStyle = 'rgba(240, 208, 120, 0.35)';
    c.lineWidth = 1;
    c.strokeRect(2, 2, cw - 4, ch - 4);
  }

  function drawStageMiniSchematic(cv, st, th) {
    const c = cv.getContext('2d');
    const cw = cv.width;
    const ch = cv.height;

    const vistaImg = st.id === 9 && VISTA_OSAKA_IMG.complete && VISTA_OSAKA_IMG.naturalWidth > 0 ? VISTA_OSAKA_IMG : VISTA_IMAGES[st.ch];
    if (vistaImg && vistaImg.complete && vistaImg.naturalWidth > 0) {
      const iw = vistaImg.naturalWidth;
      const ih = vistaImg.naturalHeight;
      const sliceW = Math.min(iw, Math.round(ih * (cw / ch)));
      const pan = ((st.id % 3) / 2) * Math.max(0, iw - sliceW);
      c.drawImage(vistaImg, pan, 0, sliceW, ih, 0, 0, cw, ch);
    } else {
      c.fillStyle = th.board;
      c.fillRect(0, 0, cw, ch);
    }

    // Soft cream veil so board schematic stays crisp over Shin-hanga art
    c.fillStyle = 'rgba(246, 236, 214, 0.50)';
    c.fillRect(0, 0, cw, ch);

    const sx = cw / CHUTE_X;
    const sy = ch / H;
    c.strokeStyle = th.rail;
    c.lineWidth = 2;
    st.walls.forEach(([x1, y1, x2, y2]) => {
      c.beginPath(); c.moveTo(x1 * sx, y1 * sy); c.lineTo(x2 * sx, y2 * sy); c.stroke();
    });
    c.fillStyle = '#a82b24';
    st.movers.forEach(mv => {
      c.fillRect((mv.x - mv.w / 2) * sx, (mv.y - mv.h / 2) * sy, mv.w * sx, Math.max(3, mv.h * sy));
    });
    st.buildPegs().forEach(p => {
      c.fillStyle = p.type === 'pin' ? '#8c621d' : p.type === 'basic' ? th.pegBasic : 'rgba(36, 25, 18, 0.34)';
      c.beginPath(); c.arc(p.x * sx, p.y * sy, p.type === 'pin' ? 1.1 : 2.2, 0, Math.PI * 2); c.fill();
    });
  }

  function renderDrums(container, value, minDigits = 4) {
    const str = String(Math.max(0, Math.round(value))).padStart(minDigits, '0');
    if (container.dataset.drumVal === str) return;
    container.dataset.drumVal = str;
    container.innerHTML = '';
    for (const ch of str) {
      const span = document.createElement('span');
      span.className = 'drum-digit';
      span.textContent = ch;
      container.appendChild(span);
    }
  }

  // ---------- Hub Logic ----------
  let activeTab = 'stages';
  // 商店分頁：'upgrades' 齒輪改造 | 'marbles' 彈珠收藏 | 'cosmetics' 對戰外觀鋪 | 'store' 金錠／御用金兌換
  // 2026-12-13 使用者回報：點商店直接看到儲值觀感不好，預設改成落在「齒輪改造」（還沒解鎖就落在彈珠收藏），
  // 兌換所移到最後一頁，只有自己點計數器或金錠不足時才直接帶過去。
  let shopView = 'marbles';
  let marbleSel = null, upgSel = null; // 彈珠盒、齒輪牆目前點著哪一個
  function defaultShopView() { return featureOn('upgrades') ? 'upgrades' : 'marbles'; }
  let codexView = 'quests'; // 手帖懸賞分頁：'quests' 懸賞任務 | 'keepsake' 名物帳
  let hubStageView = 'parlor'; // 'parlor' | 'map' | 'region' | 'challenge' | 'versus'；首頁一律是店面
  let parlorDisplayCh = null;
  let parlorDemoRaf = null;
  let activeVistaFxRafs = [];
  function stopAllVistaFx() {
    activeVistaFxRafs.forEach(id => cancelAnimationFrame(id));
    activeVistaFxRafs = [];
  }
  function stopParlorDemo() {
    if (parlorDemoRaf) {
      cancelAnimationFrame(parlorDemoRaf);
      parlorDemoRaf = null;
    }
    stopAllVistaFx();
  }
  const vistaImgCache = {};
  const VISTA_MOTION_PRESETS = [
    { swayEnd: 0.34, swayAmp: 2.2, swaySpeed: 1.4, waterStart: 0.72, waterAmp: 2.6, shimmer: 'rgba(253, 224, 71, 0.16)' }, // 0 Asakusa
    { swayEnd: 0.25, swayAmp: 1.8, swaySpeed: 1.8, waterStart: 0.48, waterAmp: 4.4, shimmer: 'rgba(125, 211, 252, 0.22)' }, // 1 Naruto
    { swayEnd: 0.30, swayAmp: 2.2, swaySpeed: 1.2, waterStart: 0.56, waterAmp: 3.4, shimmer: 'rgba(253, 224, 71, 0.20)' }, // 2 Seto
    { swayEnd: 0.44, swayAmp: 3.0, swaySpeed: 1.5, waterStart: 0.68, waterAmp: 2.6, shimmer: 'rgba(255, 205, 220, 0.18)' }, // 3 Kyoto
    { swayEnd: 0.36, swayAmp: 2.5, swaySpeed: 1.3, waterStart: 0.62, waterAmp: 3.2, shimmer: 'rgba(248, 250, 252, 0.18)' }, // 4 Hakone
    { swayEnd: 0.38, swayAmp: 2.8, swaySpeed: 1.7, waterStart: 0.66, waterAmp: 2.8, shimmer: 'rgba(186, 230, 253, 0.20)' }, // 5 Ezochi
    { swayEnd: 0.30, swayAmp: 1.8, swaySpeed: 1.2, waterStart: 0.68, waterAmp: 2.8, shimmer: 'rgba(251, 146, 60, 0.18)' }, // 6 Shitamachi
    { swayEnd: 0.32, swayAmp: 2.4, swaySpeed: 1.5, waterStart: 0.64, waterAmp: 3.2, shimmer: 'rgba(249, 115, 22, 0.18)' }, // 7 Kyushu
    { swayEnd: 0.22, swayAmp: 1.4, swaySpeed: 1.3, waterStart: 0.72, waterAmp: 3.0, shimmer: 'rgba(103, 232, 249, 0.22)' }, // 8 Ginza
    { swayEnd: 0.34, swayAmp: 2.4, swaySpeed: 1.4, waterStart: 0.66, waterAmp: 3.0, shimmer: 'rgba(253, 224, 71, 0.20)' }, // 9 Teito
    { swayEnd: 0, swayAmp: 0, swaySpeed: 0, waterStart: 1, waterAmp: 0, shimmer: 'rgba(0, 0, 0, 0)' }  // 10 Challenge：鳥居是建築，不做樹梢搖晃與水波
  ];
  function getVistaImage(src) {
    if (!src) return null;
    if (!vistaImgCache[src]) {
      const img = new Image();
      img.src = src;
      vistaImgCache[src] = img;
    }
    return vistaImgCache[src];
  }
  const VISTA_FOCUS = [72, 72, 85, 74, 74, 50, 50, 55, 52, 58]; // 店面風景裁切時對準各地主景（%）
  function startRegionVistaFx(cv, chIdx, imgSrc, overImg = false) { // overImg：底下已有原圖，只疊水光與飄落物
    if (!cv) return;
    const vc = cv.getContext('2d');
    const vw = cv.width, vh = cv.height;
    const preset = VISTA_MOTION_PRESETS[chIdx] || VISTA_MOTION_PRESETS[0];
    const vistaImg = getVistaImage(imgSrc);
    const count = chIdx === 8 ? 24 : 18;
    const pts = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * vw,
      y: Math.random() * vh,
      vx: (chIdx === 8 ? -28 : (chIdx === 3 || chIdx === 5) ? -14 : 0) + (Math.random() - 0.5) * 14,
      vy: (chIdx === 0 || chIdx === 4 || chIdx === 7 || chIdx === 9) ? -(12 + Math.random() * 18) : (chIdx === 8 ? 115 + Math.random() * 45 : 14 + Math.random() * 18),
      sz: chIdx === 4 ? 10 + Math.random() * 14 : 2 + Math.random() * 3,
      phase: Math.random() * Math.PI * 2,
      idx: i
    }));
    let lastTs = performance.now();
    const tick = (now) => {
      if (!document.body.contains(cv)) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now * 0.001;
      vc.clearRect(0, 0, vw, vh);

      // Real-time scanline displacement: top canopy sway + bottom water harmonic ripples
      if (vistaImg && vistaImg.complete && vistaImg.naturalWidth > 0) {
        const iw = vistaImg.naturalWidth, ih = vistaImg.naturalHeight;
        const scale = Math.max(vw / iw, vh / ih);
        const sw = vw / scale, sh = vh / scale;
        const sx = (iw - sw) * 0.5;
        const sy = (ih - sh) * 0.49;
        if (!overImg) vc.drawImage(vistaImg, sx, sy, sw, sh, 0, 0, vw, vh);

        // 風景圖是一整張畫，整條橫切晃動會連塔和房子一起晃（2026-12-11 拿掉），只留水面閃光
        const swayBottom = 0;
        for (let y = 0; y < swayBottom; y += 3) {
          const hStrip = Math.min(3, swayBottom - y);
          const falloff = 1 - y / swayBottom;
          const dx = (Math.sin(t * preset.swaySpeed + y * 0.045) * 0.7 + Math.sin(t * preset.swaySpeed * 1.7 - y * 0.025) * 0.3) * preset.swayAmp * falloff;
          const srcY = sy + (y / vh) * sh;
          const srcH = (hStrip / vh) * sh;
          vc.drawImage(vistaImg, sx, srcY, sw, srcH, dx, y, vw, hStrip);
        }

        const waterY = preset.waterAmp > 0 ? Math.round(vh * preset.waterStart) : vh;
        for (let y = vh; y < vh; y += 2) {
          const hStrip = Math.min(2, vh - y);
          const depth = (y - waterY) / Math.max(1, vh - waterY);
          const dx = (Math.sin(y * 0.26 - t * 2.9) * 0.72 + Math.sin(y * 0.12 + t * 1.8) * 0.28) * preset.waterAmp * depth;
          const srcY = sy + (y / vh) * sh;
          const srcH = (hStrip / vh) * sh;
          vc.drawImage(vistaImg, sx, srcY, sw, srcH, dx, y, vw, hStrip);
        }

        vc.fillStyle = preset.shimmer;
        for (let s = 0; s < 4; s++) {
          const syLine = waterY + ((s + 0.5) / 4) * (vh - waterY);
          const sxLine = vw * (0.18 + s * 0.19) + Math.sin(t * 1.4 + s * 1.7) * 26;
          const wLine = 18 + Math.sin(t * 2.1 + s) * 10;
          vc.fillRect(sxLine, syLine, wLine, 1.2);
        }
      }

      // Subtle atmospheric sheen per region
      if (chIdx === 1) {
        // Naruto swirling current arcs
        vc.strokeStyle = 'rgba(125, 211, 252, 0.24)';
        vc.lineWidth = 1.6;
        for (let a = 0; a < 3; a++) {
          const ang = now * 0.0014 + a * 2.1;
          vc.beginPath();
          vc.arc(vw * 0.52, vh * 0.62, 18 + a * 14, ang, ang + 1.8);
          vc.stroke();
        }
      } else if (chIdx === 2) {
        // Seto sea ripples
        vc.strokeStyle = 'rgba(253, 224, 71, 0.22)';
        vc.lineWidth = 1.1;
        for (let r = 0; r < 4; r++) {
          const ry = vh * 0.68 + r * 7;
          const rx = vw * 0.5 + Math.sin(now * 0.001 + r) * 24;
          vc.beginPath();
          vc.moveTo(rx - 22, ry);
          vc.lineTo(rx + 22, ry);
          vc.stroke();
        }
      }

      pts.forEach(p => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.phase += dt * 2.4;
        if (chIdx === 3 || chIdx === 5) p.x += Math.sin(p.phase) * 10 * dt;
        if (p.y < -16) { p.y = vh + 12; p.x = Math.random() * vw; }
        if (p.y > vh + 16) { p.y = -12; p.x = Math.random() * vw; }
        if (p.x < -16) p.x = vw + 12;
        if (p.x > vw + 16) p.x = -12;

        if (chIdx === 0 || chIdx === 7) {
          // Kyushu embers / Asakusa festival sparks
          vc.fillStyle = p.idx % 2 === 0 ? 'rgba(253, 224, 71, 0.72)' : 'rgba(249, 115, 22, 0.68)';
          vc.beginPath(); vc.arc(p.x, p.y, p.sz * 0.65, 0, Math.PI * 2); vc.fill();
        } else if (chIdx === 3) {
          // Kyoto sakura petals
          vc.save();
          vc.translate(p.x, p.y);
          vc.rotate(p.phase);
          vc.fillStyle = p.idx % 3 === 0 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(255, 205, 220, 0.78)';
          vc.beginPath(); vc.ellipse(0, 0, p.sz * 1.1, p.sz * 0.55, 0, 0, Math.PI * 2); vc.fill();
          vc.restore();
        } else if (chIdx === 4) {
          // Hakone rising steam mist
          vc.fillStyle = 'rgba(248, 250, 252, 0.14)';
          vc.beginPath(); vc.arc(p.x, p.y, p.sz, 0, Math.PI * 2); vc.fill();
        } else if (chIdx === 5) {
          // Ezochi falling snow
          vc.fillStyle = 'rgba(255, 255, 255, 0.78)';
          vc.beginPath(); vc.arc(p.x, p.y, p.sz * 0.6, 0, Math.PI * 2); vc.fill();
        } else if (chIdx === 8) {
          // Ginza neon rain
          vc.strokeStyle = p.idx % 2 === 0 ? 'rgba(244, 114, 182, 0.52)' : 'rgba(103, 232, 249, 0.5)';
          vc.lineWidth = 1.1;
          vc.beginPath(); vc.moveTo(p.x, p.y); vc.lineTo(p.x - 3, p.y + 11); vc.stroke();
        } else {
          // Shitamachi dusk / Teito gold foil / Seto & Shikoku mist motes
          vc.fillStyle = p.idx % 2 === 0 ? 'rgba(253, 224, 71, 0.52)' : 'rgba(243, 230, 203, 0.45)';
          vc.fillRect(p.x, p.y, p.sz * 0.85, p.sz * 0.85);
        }
      });

      const rid = requestAnimationFrame(tick);
      activeVistaFxRafs.push(rid);
    };
    const initId = requestAnimationFrame(tick);
    activeVistaFxRafs.push(initId);
  }
  function startParlorDemo(cv, chIdx, mObj) {
    stopParlorDemo();
    if (!cv) return;
    const dCtx = cv.getContext('2d');
    const dw = cv.width, dh = cv.height;
    const pegs = [];
    for (let r = 0; r < 3; r++) {
      const cols = r % 2 === 0 ? 7 : 6;
      const y = (34 + r * 30) * dh / 150;
      for (let c = 0; c < cols; c++) {
        const x = (dw / (cols + 1)) * (c + 1);
        pegs.push({ x, y, r: 3.2, flash: 0 });
      }
    }
    const gColors = ['#e86830', '#2a85a3', '#d13429', '#d94862', '#3f8a78', '#5bc0eb', '#c8342b', '#fde047', '#b02d6e', '#e6b84d'];
    const gCol = gColors[chIdx % gColors.length] || '#fde047';
    const balls = [];
    const sparks = [];
    let spawnTimer = 0.2;
    let lastTs = performance.now();

    const tick = (now) => {
      if (!document.body.contains(cv) || hubView.classList.contains('hidden')) {
        parlorDemoRaf = null;
        return;
      }
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      spawnTimer -= dt;
      if (spawnTimer <= 0 && balls.length < 3) {
        spawnTimer = 1.45;
        balls.push({
          x: dw * (0.28 + Math.random() * 0.44),
          y: -8,
          vx: (Math.random() - 0.5) * 70,
          vy: 25 + Math.random() * 35,
          r: 6.5,
          alpha: 0.92
        });
      }

      dCtx.clearRect(0, 0, dw, dh);
      // Faint glowing pins & 2 regional nodes
      pegs.forEach((p, idx) => {
        if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 3);
        const isNode = idx === 8 || idx === 11;
        dCtx.fillStyle = isNode ? gCol : (p.flash > 0 ? '#fde047' : 'rgba(245, 220, 140, 0.48)');
        dCtx.globalAlpha = isNode ? (0.55 + p.flash * 0.45) : (0.45 + p.flash * 0.55);
        dCtx.beginPath();
        dCtx.arc(p.x, p.y, isNode ? p.r + 1.8 : p.r, 0, Math.PI * 2);
        dCtx.fill();
      });
      dCtx.globalAlpha = 1;

      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.vy += 290 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < b.r + 10) { b.x = b.r + 10; b.vx = Math.abs(b.vx) * 0.8; }
        if (b.x > dw - b.r - 10) { b.x = dw - b.r - 10; b.vx = -Math.abs(b.vx) * 0.8; }
        pegs.forEach(p => {
          const dx = b.x - p.x, dy = b.y - p.y;
          const dist = Math.hypot(dx, dy);
          const minD = b.r + p.r;
          if (dist < minD && dist > 0.01) {
            const nx = dx / dist, ny = dy / dist;
            b.x = p.x + nx * minD;
            b.y = p.y + ny * minD;
            const dot = b.vx * nx + b.vy * ny;
            if (dot < 0) {
              b.vx = (b.vx - 2 * dot * nx) * 0.84;
              b.vy = (b.vy - 2 * dot * ny) * 0.84;
              p.flash = 1;
              for (let s = 0; s < 3; s++) {
                sparks.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 55, life: 0.45 });
              }
            }
          }
        });
        if (b.y > dh - 24) b.alpha -= dt * 3;
        if (b.alpha <= 0 || b.y > dh + 16) {
          balls.splice(i, 1);
          continue;
        }
        dCtx.save();
        dCtx.globalAlpha = Math.max(0, b.alpha);
        drawMarbleShowa(dCtx, mObj, b.x, b.y, b.r, false);
        dCtx.restore();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        if (sp.life <= 0) { sparks.splice(i, 1); continue; }
        dCtx.fillStyle = gCol;
        dCtx.globalAlpha = sp.life * 2;
        dCtx.fillRect(sp.x, sp.y, 2, 2);
      }
      dCtx.globalAlpha = 1;
      parlorDemoRaf = requestAnimationFrame(tick);
    };
    parlorDemoRaf = requestAnimationFrame(tick);
  }
  let activeChapter = 0;

  let mapBackdropCache = null;
  function getMapBackdropCanvas(W_M, H_M) {
    if (mapBackdropCache) return mapBackdropCache;
    const off = document.createElement('canvas');
    off.width = W_M; off.height = H_M;
    const g = off.getContext('2d');

    // 1. Deep Showa Ukiyo-e Bokashi Prussian-Indigo Sea
    const sea = g.createRadialGradient(W_M * 0.44, H_M * 0.46, 55, W_M * 0.5, H_M * 0.5, W_M * 0.76);
    sea.addColorStop(0, '#274d5c');
    sea.addColorStop(0.55, '#193541');
    sea.addColorStop(1, '#0e1f27');
    g.fillStyle = sea;
    g.fillRect(0, 0, W_M, H_M);

    // 2. Warm Coastal Bathymetry Halos along the Japanese Archipelago
    [
      [120, 625, 130], [250, 520, 145], [375, 435, 130],
      [525, 375, 155], [610, 250, 125], [670, 135, 155]
    ].forEach(([hx, hy, hr]) => {
      const halo = g.createRadialGradient(hx, hy, 12, hx, hy, hr);
      halo.addColorStop(0, 'rgba(218, 192, 132, 0.22)');
      halo.addColorStop(1, 'rgba(218, 192, 132, 0)');
      g.fillStyle = halo;
      g.beginPath(); g.arc(hx, hy, hr, 0, Math.PI * 2); g.fill();
    });

    // 3. Tactile Washi Fiber Grain (deterministic pseudo-noise)
    const img = g.getImageData(0, 0, W_M, H_M);
    const d = img.data;
    let seed = 1958;
    for (let i = 0; i < d.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const n = ((seed >>> 24) & 15) - 7;
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    g.putImageData(img, 0, 0);

    // 4. Tiled Seigaiha Wave Engravings + Brass Rhumb Lines
    g.strokeStyle = 'rgba(232, 214, 174, 0.065)';
    g.lineWidth = 1.2;
    for (let y = 40; y < H_M; y += 58) {
      const offsetX = ((y / 58) % 2) * 38;
      for (let x = offsetX; x < W_M + 40; x += 76) {
        for (let r = 10; r <= 24; r += 7) {
          g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke();
        }
      }
    }
    g.strokeStyle = 'rgba(209, 164, 78, 0.13)';
    g.lineWidth = 1;
    [[-0.1, 0.25], [0.22, 0.55], [0.5, 0.85], [0.78, 1.15]].forEach(([a]) => {
      g.beginPath();
      g.moveTo(72, 74);
      g.lineTo(72 + Math.cos(a) * 950, 74 + Math.sin(a) * 950);
      g.stroke();
    });

    // 5. Traditional Golden Suyari-Gasumi (すやり霞) Cloud Bands
    const drawCloud = (cx, cy, w) => {
      g.fillStyle = 'rgba(218, 184, 112, 0.16)';
      g.strokeStyle = 'rgba(218, 184, 112, 0.35)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.roundRect(cx, cy, w, 14, 7);
      g.roundRect(cx + 22, cy + 12, w * 0.68, 11, 5.5);
      g.fill(); g.stroke();
    };
    drawCloud(36, 768, 168);
    drawCloud(610, 26, 176);

    // 外框由 .japan-map-inner 的 CSS 邊框負責；畫布會等比縮放置中，這裡再畫框會在寬螢幕變成裡面多一個方框

    mapBackdropCache = off;
    return off;
  }

  function drawShowaJapanMap(cv) {
    const c = cv.getContext('2d');
    const W_M = cv.width;   // 820
    const H_M = cv.height;  // 860
    c.clearRect(0, 0, W_M, H_M);
    c.drawImage(getMapBackdropCanvas(W_M, H_M), 0, 0);

    // Top-Left Cartographic Title Cartouche + 8-Point Brass Compass Rose
    c.save();
    c.translate(72, 74);
    c.fillStyle = 'rgba(20, 12, 8, 0.45)';
    c.beginPath(); c.arc(0, 2, 33, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fbf3df';
    c.strokeStyle = '#c9973b';
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = '#3a2618';
    c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, 0, 23, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      c.fillStyle = i % 2 === 0 ? (i === 0 ? '#a82b24' : '#241912') : '#c9973b';
      c.beginPath();
      c.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
      c.lineTo(Math.cos(a + 0.32) * 7, Math.sin(a + 0.32) * 7);
      c.lineTo(0, 0);
      c.lineTo(Math.cos(a - 0.32) * 7, Math.sin(a - 0.32) * 7);
      c.closePath(); c.fill();
    }
    c.restore();

    // Classic Round Brass Tokyo-Teito Magnifying Lens + Deep Edo Bay + Curved Sumida River
    const mx = 606; const my = 668; const mr = 156;
    c.save();
    c.strokeStyle = 'rgba(240, 208, 120, 0.62)';
    c.lineWidth = 2.2;
    c.setLineDash([7, 5]);
    c.beginPath(); c.moveTo(558, 390); c.lineTo(mx - mr * 0.72, my - mr * 0.64); c.stroke();
    c.beginPath(); c.moveTo(576, 392); c.lineTo(mx + mr * 0.72, my - mr * 0.64); c.stroke();
    c.setLineDash([]);

    c.fillStyle = 'rgba(8, 12, 16, 0.55)';
    c.beginPath(); c.arc(mx, my + 7, mr + 5, 0, Math.PI * 2); c.fill();
    const bay = c.createRadialGradient(mx, my, 20, mx, my, mr);
    bay.addColorStop(0, '#1e3c47');
    bay.addColorStop(1, '#0f2027');
    c.fillStyle = bay;
    c.strokeStyle = '#180f09';
    c.lineWidth = 6;
    c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = '#c9973b';
    c.lineWidth = 3;
    c.beginPath(); c.arc(mx, my, mr - 6, 0, Math.PI * 2); c.stroke();

    // S-curved Sumida River, cross-canal & 3 miniature vermilion Edo bridges inside the circular lens
    c.save();
    c.beginPath(); c.arc(mx, my, mr - 9, 0, Math.PI * 2); c.clip();
    c.strokeStyle = '#c9973b';
    c.lineWidth = 17;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(604, 514);
    c.bezierCurveTo(620, 585, 586, 690, 600, 822);
    c.stroke();
    c.strokeStyle = '#2a5f6e';
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(604, 514);
    c.bezierCurveTo(620, 585, 586, 690, 600, 822);
    c.stroke();

    c.strokeStyle = '#245261';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(452, 654);
    c.quadraticCurveTo(598, 636, 760, 662);
    c.stroke();

    [[609, 578], [600, 656], [597, 742]].forEach(([bx, by]) => {
      c.fillStyle = '#a82b24';
      c.strokeStyle = '#f5dc8c';
      c.lineWidth = 1;
      c.fillRect(bx - 13, by - 3, 26, 6);
      c.strokeRect(bx - 13, by - 3, 26, 6);
    });
    c.restore();

    c.restore();
  }

  function buildShowaJapanMapSvg(onSelect, onLocked, onHover, dojo) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'japan-map-svg');
    svg.setAttribute('viewBox', '0 0 820 860');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    const TERRITORIES = [
      {
        ch: 0, lx: 120, ly: 624, bbox: [38, 508, 152, 238],
        shortZh: '九州', shortJa: '九州', shortEn: 'Kyushu',
        numZh: '壹', numJa: '一', numEn: '1',
        paths: [
          'M 96,518 L 136,512 L 166,528 L 174,562 L 164,598 L 182,638 L 168,694 L 146,740 L 128,722 L 124,690 L 114,724 L 96,736 L 88,698 L 106,668 L 76,650 L 62,610 L 72,580 L 54,562 L 74,536 Z',
          'M 42,576 L 56,570 L 58,594 L 44,598 Z'
        ]
      },
      {
        ch: 1, lx: 270, ly: 542, bbox: [172, 474, 182, 122],
        shortZh: '四國', shortJa: '四国', shortEn: 'Shikoku',
        numZh: '貳', numJa: '二', numEn: '2',
        paths: ['M 188,530 L 216,506 L 252,494 L 272,478 L 298,494 L 336,496 L 348,524 L 328,554 L 316,582 L 296,562 L 266,562 L 244,590 L 222,576 L 194,558 L 176,544 Z']
      },
      {
        ch: 2, lx: 202, ly: 434, bbox: [98, 382, 212, 110],
        shortZh: '瀨戶', shortJa: '瀬戸', shortEn: 'Seto',
        numZh: '參', numJa: '三', numEn: '3',
        paths: [
          'M 102,462 L 136,424 L 182,402 L 240,388 L 298,386 L 304,452 L 256,468 L 212,472 L 174,486 L 122,486 Z',
          'M 284,462 L 296,456 L 302,472 L 288,476 Z'
        ]
      },
      {
        ch: 3, lx: 374, ly: 430, bbox: [300, 344, 140, 186],
        shortZh: '京阪', shortJa: '京阪', shortEn: 'Kansai',
        numZh: '肆', numJa: '四', numEn: '4',
        paths: ['M 302,386 L 344,366 L 376,348 L 418,354 L 434,404 L 432,456 L 416,502 L 388,524 L 360,512 L 352,476 L 336,464 L 306,456 Z']
      },
      {
        ch: 4, lx: 526, ly: 374, bbox: [420, 278, 212, 176],
        shortZh: '箱根', shortJa: '箱根', shortEn: 'Hakone',
        numZh: '伍', numJa: '五', numEn: '5',
        paths: ['M 424,354 L 448,322 L 456,282 L 480,292 L 484,316 L 524,302 L 564,292 L 606,318 L 620,368 L 626,412 L 604,424 L 594,394 L 570,406 L 560,438 L 538,432 L 516,422 L 484,442 L 444,448 L 432,412 Z']
      },
      {
        ch: 5, lx: 666, ly: 134, bbox: [560, 40, 224, 180],
        shortZh: '蝦夷', shortJa: '蝦夷', shortEn: 'Ezo',
        numZh: '陸', numJa: '六', numEn: '6',
        paths: [
          'M 564,172 L 578,136 L 608,108 L 628,44 L 664,58 L 716,84 L 774,98 L 764,132 L 778,158 L 744,176 L 710,174 L 680,214 L 644,188 L 604,176 L 580,192 Z'
        ]
      },
      {
        ch: 6, lx: 676, ly: 596, bbox: [600, 520, 154, 148],
        shortZh: '下町', shortJa: '下町', shortEn: 'Alley',
        numZh: '柒', numJa: '七', numEn: '7',
        paths: ['M 612,525 A 144,144 0 0,1 749,654 Q 682,668 610,642 Q 624,584 612,525 Z']
      },
      {
        ch: 7, lx: 534, ly: 594, bbox: [460, 520, 150, 138],
        shortZh: '淺草', shortJa: '浅草', shortEn: 'Asakusa',
        numZh: '捌', numJa: '八', numEn: '8',
        paths: ['M 464,646 A 144,144 0 0,1 596,525 Q 608,582 594,638 Q 532,626 464,646 Z']
      },
      {
        ch: 8, lx: 532, ly: 726, bbox: [460, 640, 144, 174],
        shortZh: '銀座', shortJa: '銀座', shortEn: 'Ginza',
        numZh: '玖', numJa: '九', numEn: '9',
        paths: ['M 463,662 Q 530,642 590,654 Q 578,726 592,810 A 144,144 0 0,1 463,662 Z']
      },
      {
        ch: 9, lx: 676, ly: 728, bbox: [592, 650, 160, 166],
        shortZh: '帝都', shortJa: '帝都', shortEn: 'Teito',
        numZh: '拾', numJa: '十', numEn: '10',
        paths: ['M 608,658 Q 680,682 749,670 A 144,144 0 0,1 608,811 Q 594,728 608,658 Z']
      }
    ];

    const defs = document.createElementNS(NS, 'defs');
    TERRITORIES.forEach(t => {
      const cp = document.createElementNS(NS, 'clipPath');
      cp.setAttribute('id', `clipPlate${t.ch}`);
      t.paths.forEach(d => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        cp.appendChild(p);
      });
      defs.appendChild(cp);
    });
    svg.appendChild(defs);

    // Ambient Drifting Woodblock Sea Clouds
    const ambientG = document.createElementNS(NS, 'g');
    ambientG.setAttribute('class', 'map-ambient');
    ambientG.setAttribute('pointer-events', 'none');
    [
      { cls: 'map-cloud c1', d: 'M 40,140 Q 95,118 155,134 Q 210,120 265,140 Q 215,158 150,152 Q 90,162 40,140 Z' },
      { cls: 'map-cloud c2', d: 'M 320,220 Q 375,202 425,218 Q 475,204 520,222 Q 470,238 415,232 Q 365,240 320,220 Z' },
      { cls: 'map-cloud c3', d: 'M 190,710 Q 250,690 315,706 Q 370,692 420,712 Q 365,728 300,722 Q 240,730 190,710 Z' }
    ].forEach(c => {
      const cp = document.createElementNS(NS, 'path');
      cp.setAttribute('d', c.d);
      cp.setAttribute('class', c.cls);
      ambientG.appendChild(cp);
    });
    [
      { x: 80,  y: 290, cls: 'map-wave w1' },
      { x: 240, y: 210, cls: 'map-wave w2' },
      { x: 450, y: 140, cls: 'map-wave w3' },
      { x: 290, y: 770, cls: 'map-wave w4' },
      { x: 755, y: 390, cls: 'map-wave w5' }
    ].forEach(w => {
      const wp = document.createElementNS(NS, 'path');
      wp.setAttribute('d', `M ${w.x},${w.y} q 10,-6 20,0 t 20,0`);
      wp.setAttribute('class', w.cls);
      ambientG.appendChild(wp);
    });
    svg.appendChild(ambientG);

    // Progression route connecting territories 0..9
    const routePts = TERRITORIES.map(t => [t.lx, t.ly]);
    const unlockedPts = [routePts[0]];
    for (let i = 0; i < routePts.length - 1; i++) {
      const unlockedSeg = isChapterUnlocked(i + 1);
      if (unlockedSeg) unlockedPts.push(routePts[i + 1]);
      const ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', routePts[i][0]); ln.setAttribute('y1', routePts[i][1]);
      ln.setAttribute('x2', routePts[i + 1][0]); ln.setAttribute('y2', routePts[i + 1][1]);
      ln.setAttribute('stroke', unlockedSeg ? '#f0d078' : 'rgba(220,200,160,0.28)');
      ln.setAttribute('stroke-width', unlockedSeg ? '3' : '1.8');
      ln.setAttribute('stroke-dasharray', '7 5');
      if (unlockedSeg) ln.setAttribute('class', 'route-line-active');
      ln.setAttribute('pointer-events', 'none');
      svg.appendChild(ln);
    }
    if (unlockedPts.length >= 2) {
      const routeD = unlockedPts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt[0]},${pt[1]}`).join(' ');
      const cruiser = document.createElementNS(NS, 'circle');
      cruiser.setAttribute('r', '4.5');
      cruiser.setAttribute('class', 'route-cruiser');
      cruiser.setAttribute('pointer-events', 'none');
      const anim = document.createElementNS(NS, 'animateMotion');
      anim.setAttribute('dur', `${Math.max(4.5, unlockedPts.length * 1.4)}s`);
      anim.setAttribute('repeatCount', 'indefinite');
      anim.setAttribute('path', routeD);
      cruiser.appendChild(anim);
      svg.appendChild(cruiser);
    }

    let frontierCh = 0;
    for (let ch = 0; ch < CAMPAIGN_CHAPTERS; ch++) {
      if (isChapterUnlocked(ch)) {
        const stList = STAGES.filter(s => s.ch === ch);
        if (stList.some(s => !save.clearedStages.includes(s.id))) frontierCh = ch;
      }
    }

    TERRITORIES.forEach(t => {
      const chStages = STAGES.filter(s => s.ch === t.ch);
      const clearedCount = chStages.filter(s => save.clearedStages.includes(s.id)).length;
      const unlocked = isChapterUnlocked(t.ch);
      const allClear = clearedCount >= chStages.length && chStages.length > 0;
      const isFrontier = unlocked && t.ch === frontierCh;
      const [bx, by, bw, bh] = t.bbox;
      const combinedD = t.paths.join(' ');

      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', `svg-plate ${unlocked ? '' : 'locked-plate'} ${isFrontier ? 'frontier-plate' : ''} ${allClear ? 'cleared-plate' : ''} ${t.ch === 9 ? 'teito-svg' : ''}`);
      g.setAttribute('data-ch', String(t.ch));

      // 1. 3D Carved Woodblock Extrusion Base
      t.paths.forEach(d => {
        const sh = document.createElementNS(NS, 'path');
        sh.setAttribute('d', d);
        sh.setAttribute('fill', '#091217');
        sh.setAttribute('transform', 'translate(0, 7)');
        sh.setAttribute('opacity', '0.72');
        g.appendChild(sh);

        const woodEdge = document.createElementNS(NS, 'path');
        woodEdge.setAttribute('d', d);
        woodEdge.setAttribute('fill', '#4a2e1a');
        woodEdge.setAttribute('transform', 'translate(0, 3.5)');
        g.appendChild(woodEdge);
      });

      // 2. Clipped Shin-Hanga Artwork Inside Territory Silhouette (zero <rect>)
      const clipG = document.createElementNS(NS, 'g');
      clipG.setAttribute('clip-path', `url(#clipPlate${t.ch})`);

      const baseFill = document.createElementNS(NS, 'path');
      baseFill.setAttribute('d', combinedD);
      baseFill.setAttribute('fill', '#d8c39e');
      clipG.appendChild(baseFill);

      const imgEl = document.createElementNS(NS, 'image');
      imgEl.setAttribute('href', `./vista_ch${t.ch}.webp`);
      imgEl.setAttribute('x', bx); imgEl.setAttribute('y', by);
      imgEl.setAttribute('width', bw); imgEl.setAttribute('height', bh);
      imgEl.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      imgEl.setAttribute('class', unlocked ? 'plate-vista-img' : 'plate-vista-img locked');
      clipG.appendChild(imgEl);

      const glaze = document.createElementNS(NS, 'path');
      glaze.setAttribute('d', combinedD);
      glaze.setAttribute('fill', !unlocked ? 'rgba(38, 28, 18, 0.44)' : allClear ? 'rgba(255, 228, 160, 0.06)' : 'rgba(24, 14, 8, 0.3)');
      glaze.setAttribute('pointer-events', 'none');
      clipG.appendChild(glaze);
      g.appendChild(clipG);

      // Lake Biwa inland water feature on Kansai (ch 3)
      if (t.ch === 3) {
        const biwa = document.createElementNS(NS, 'path');
        biwa.setAttribute('d', 'M 384,380 L 398,376 L 402,394 L 390,402 L 382,392 Z');
        biwa.setAttribute('fill', unlocked ? '#245261' : '#3a4b52');
        biwa.setAttribute('stroke', '#e8c468');
        biwa.setAttribute('stroke-width', '1.2');
        biwa.setAttribute('pointer-events', 'none');
        g.appendChild(biwa);
      }

      // 3. Crisp Outer Ink Stroke + Gold-Foil Coastline Trim
      t.paths.forEach(d => {
        const inkRim = document.createElementNS(NS, 'path');
        inkRim.setAttribute('d', d);
        inkRim.setAttribute('fill', 'none');
        inkRim.setAttribute('stroke', '#1a1009');
        inkRim.setAttribute('stroke-width', '3.2');
        inkRim.setAttribute('stroke-linejoin', 'round');
        g.appendChild(inkRim);

        const goldRim = document.createElementNS(NS, 'path');
        goldRim.setAttribute('d', d);
        goldRim.setAttribute('fill', 'none');
        goldRim.setAttribute('stroke', unlocked ? (t.ch === 9 ? '#fde047' : '#e8c468') : 'rgba(220, 200, 160, 0.42)');
        goldRim.setAttribute('stroke-width', '1.5');
        goldRim.setAttribute('stroke-linejoin', 'round');
        goldRim.setAttribute('class', 'plate-coast-rim');
        goldRim.setAttribute('pointer-events', 'none');
        g.appendChild(goldRim);

        if (isFrontier) {
          const glow = document.createElementNS(NS, 'path');
          glow.setAttribute('d', d);
          glow.setAttribute('fill', 'none');
          glow.setAttribute('stroke', '#fde047');
          glow.setAttribute('stroke-width', '3.8');
          glow.setAttribute('class', 'plate-frontier-glow');
          g.appendChild(glow);
        }
      });

      // 4. Direct Outlined Calligraphy on Landmass (zero rectangular boxes)
      const txt = document.createElementNS(NS, 'text');
      txt.setAttribute('x', t.lx);
      txt.setAttribute('y', t.ly + 4);
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('class', 'plate-title');
      txt.textContent = L(t.shortZh, t.shortJa, t.shortEn);
      g.appendChild(txt);

      // 地名下面只放一個記號：鎖頭、三個圓點、或制霸印
      if (!unlocked) {
        const lk = document.createElementNS(NS, 'g');
        lk.setAttribute('transform', `translate(${t.lx}, ${t.ly + 30})`);
        lk.setAttribute('pointer-events', 'none');
        lk.innerHTML = '<path d="M -6,-2 V -8 A 6,6 0 0,1 6,-8 V -2" fill="none" stroke="#dfd3bc" stroke-width="4"/><rect x="-11" y="-3" width="22" height="17" rx="3" fill="#dfd3bc" stroke="#211811" stroke-width="1.5"/><circle cx="0" cy="5" r="2.8" fill="#211811"/>';
        g.appendChild(lk);
      } else {
        if (!allClear) chStages.forEach((s, i) => {
          const dot = document.createElementNS(NS, 'circle');
          dot.setAttribute('cx', t.lx - 24 + i * 24); dot.setAttribute('cy', t.ly + 26); dot.setAttribute('r', '8');
          dot.setAttribute('fill', save.clearedStages.includes(s.id) ? '#c8342b' : '#fbf4e4');
          dot.setAttribute('stroke', '#241912'); dot.setAttribute('stroke-width', '2.5');
          dot.setAttribute('pointer-events', 'none');
          g.appendChild(dot);
        });
        if (allClear) {
          // 制霸朱印：橫式，斜蓋在地名下面
          const sx = t.lx, sy = t.ly + 30;
          const sealG = document.createElementNS(NS, 'g');
          sealG.setAttribute('class', 'plate-conquer-seal');
          sealG.setAttribute('transform', `rotate(-6 ${sx} ${sy})`);
          sealG.setAttribute('pointer-events', 'none');
          sealG.innerHTML = `<rect x="${sx - 33}" y="${sy - 16}" width="66" height="32" rx="4" fill="#a82b24" stroke="#fbf4e4" stroke-width="2"/><text x="${sx}" y="${sy + 9}" text-anchor="middle" font-size="25" font-weight="900" fill="#fff8ea">${L('制霸', '制覇', 'WON')}</text>`;
          g.appendChild(sealG);
        }
      }

      g.addEventListener('mouseenter', () => { if (onHover) onHover(t.ch); });
      g.addEventListener('mouseleave', () => { if (onHover) onHover(null); });
      g.addEventListener('click', () => {
        if (!unlocked) onLocked(t.ch);
        else onSelect(t.ch);
      });
      svg.appendChild(g);
      if (isFrontier) {
        [0, 1].forEach(ri => {
          const rip = document.createElementNS(NS, 'circle');
          rip.setAttribute('cx', String(t.lx));
          rip.setAttribute('cy', String(t.ly));
          rip.setAttribute('r', '26');
          rip.setAttribute('class', `frontier-ripple ${ri === 1 ? 'delay' : ''}`);
          rip.setAttribute('pointer-events', 'none');
          svg.appendChild(rip);
        });
      }
    });

    // 東北：對戰道場的入口。不做成關卡木板（沒有厚度、沒有金邊），是一般陸地上蓋一座道場。
    // dojo = { open: 是否已開放, onOpen, onLocked, hint }
    {
      const vg = document.createElementNS(NS, 'g');
      const dojoOpen = !!(dojo && dojo.open);
      vg.setAttribute('class', `map-dojo ${dojoOpen ? 'open' : 'locked'}`);
      vg.setAttribute('role', 'button');
      vg.setAttribute('aria-label', L('天下一番', '天下一番', 'Versus Dojo'));
      vg.style.cursor = 'pointer';
      const vd = 'M 548,294 L 564,242 L 578,202 L 614,198 L 642,222 L 648,266 L 622,318 Z';
      const defs = document.createElementNS(NS, 'defs');
      defs.innerHTML = '<linearGradient id="tohokuLand" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#6b6553"/><stop offset="1" stop-color="#4b4a3d"/></linearGradient>';
      vg.appendChild(defs);
      const vShadow = document.createElementNS(NS, 'path');
      vShadow.setAttribute('d', vd);
      vShadow.setAttribute('fill', '#091217');
      vShadow.setAttribute('transform', 'translate(0, 3)');
      vShadow.setAttribute('opacity', '0.45');
      vg.appendChild(vShadow);
      const vFace = document.createElementNS(NS, 'path');
      vFace.setAttribute('d', vd);
      vFace.setAttribute('fill', 'url(#tohokuLand)');
      vFace.setAttribute('stroke', '#1d1a14');
      vFace.setAttribute('stroke-width', '1.2');
      vg.appendChild(vFace);
      // 山稜（奧羽山脈）
      const ridge = document.createElementNS(NS, 'path');
      ridge.setAttribute('d', 'M 582,226 l 6,-9 l 6,9 M 596,246 l 7,-10 l 7,10 M 588,268 l 6,-9 l 6,9 M 606,284 l 5,-8 l 5,8 M 616,228 l 5,-8 l 5,8');
      ridge.setAttribute('fill', 'none');
      ridge.setAttribute('stroke', 'rgba(232, 220, 190, 0.32)');
      ridge.setAttribute('stroke-width', '1.4');
      ridge.setAttribute('stroke-linejoin', 'round');
      vg.appendChild(ridge);
      // 松樹點
      [[570, 280], [576, 288], [628, 260], [620, 300], [604, 212], [636, 240]].forEach(([px, py]) => {
        const pine = document.createElementNS(NS, 'circle');
        pine.setAttribute('cx', String(px)); pine.setAttribute('cy', String(py)); pine.setAttribute('r', '2.2');
        pine.setAttribute('fill', '#2f4a36'); pine.setAttribute('opacity', '0.85');
        vg.appendChild(pine);
      });
      // 道場建築：石台、木柱、反翹屋頂
      const bx = 600, by = 246;
      const zoomT = `translate(${bx},${by}) scale(1.5) translate(${-bx},${-by})`;
      const bld = document.createElementNS(NS, 'g');
      bld.setAttribute('pointer-events', 'none');
      bld.setAttribute('transform', zoomT);
      bld.innerHTML =
        `<rect x="${bx - 19}" y="${by + 9}" width="38" height="5" rx="1" fill="#3a3328" stroke="#1d1a14" stroke-width="1"/>` +
        `<rect x="${bx - 14}" y="${by - 4}" width="28" height="13" fill="${dojoOpen ? '#e9dcc0' : '#9c968a'}" stroke="#1d1a14" stroke-width="1"/>` +
        `<rect x="${bx - 4}" y="${by + 1}" width="8" height="8" fill="#2a2119"/>` +
        `<path d="M ${bx - 24},${by - 3} Q ${bx - 14},${by - 7} ${bx - 10},${by - 15} L ${bx + 10},${by - 15} Q ${bx + 14},${by - 7} ${bx + 24},${by - 3} Z" fill="${dojoOpen ? '#7a2a22' : '#5a5148'}" stroke="#1d1a14" stroke-width="1.1"/>` +
        `<path d="M ${bx - 8},${by - 15} L ${bx},${by - 21} L ${bx + 8},${by - 15} Z" fill="${dojoOpen ? '#8e3329' : '#625a50'}" stroke="#1d1a14" stroke-width="1"/>` +
        `<circle cx="${bx}" cy="${by - 9}" r="2.6" fill="${dojoOpen ? '#e7c46a' : '#8a8274'}"/>`;
      vg.appendChild(bld);
      // 名牌
      const tag = document.createElementNS(NS, 'g');
      tag.setAttribute('pointer-events', 'none');
      tag.setAttribute('transform', zoomT);
      const tagW = 78;
      tag.innerHTML =
        `<rect x="${bx - tagW / 2}" y="${by + 18}" width="${tagW}" height="23" rx="3" fill="${dojoOpen ? '#a82b24' : '#4a443c'}" stroke="${dojoOpen ? '#f0d58a' : '#8a8274'}" stroke-width="1.1"/>` +
        `<text x="${bx}" y="${by + 35.5}" text-anchor="middle" font-size="16.5" font-weight="900" fill="#fff8ea">${L('天下一番', '天下一番', 'Versus')}</text>`;
      vg.appendChild(tag);
      if (dojoOpen) {
        const rip = document.createElementNS(NS, 'circle');
        rip.setAttribute('cx', String(bx)); rip.setAttribute('cy', String(by));
        rip.setAttribute('r', '26');
        rip.setAttribute('class', 'frontier-ripple');
        rip.setAttribute('pointer-events', 'none');
        vg.appendChild(rip);
      }
      vg.addEventListener('mouseenter', () => { if (dojo && dojo.onHover) dojo.onHover(true); });
      vg.addEventListener('mouseleave', () => { if (dojo && dojo.onHover) dojo.onHover(false); });
      vg.addEventListener('click', () => {
        if (!dojo) return;
        if (dojoOpen) dojo.onOpen(); else dojo.onLocked();
      });
      svg.appendChild(vg);
    }

    // Foreground Drifting Sakura & Gold Foil Flecks
    const petalG = document.createElementNS(NS, 'g');
    petalG.setAttribute('class', 'map-petals');
    petalG.setAttribute('pointer-events', 'none');
    [
      { x: 140, y: 120, cls: 'map-petal p1' },
      { x: 380, y: 90,  cls: 'map-petal p2' },
      { x: 690, y: 240, cls: 'map-petal p3' },
      { x: 250, y: 490, cls: 'map-petal p4' },
      { x: 510, y: 450, cls: 'map-petal p5' },
      { x: 740, y: 520, cls: 'map-petal p6' }
    ].forEach(pt => {
      const el = document.createElementNS(NS, 'ellipse');
      el.setAttribute('cx', String(pt.x));
      el.setAttribute('cy', String(pt.y));
      el.setAttribute('rx', '4.2');
      el.setAttribute('ry', '2.4');
      el.setAttribute('class', pt.cls);
      petalG.appendChild(el);
    });
    svg.appendChild(petalG);

    // Animated Magnetic Compass Needle at (72, 74)
    const compassG = document.createElementNS(NS, 'g');
    compassG.setAttribute('class', 'map-compass-needle');
    compassG.setAttribute('pointer-events', 'none');
    const northTri = document.createElementNS(NS, 'polygon');
    northTri.setAttribute('points', '72,53 76,74 68,74');
    northTri.setAttribute('fill', '#a82b24');
    const southTri = document.createElementNS(NS, 'polygon');
    southTri.setAttribute('points', '72,95 76,74 68,74');
    southTri.setAttribute('fill', '#c9973b');
    const rivet = document.createElementNS(NS, 'circle');
    rivet.setAttribute('cx', '72'); rivet.setAttribute('cy', '74'); rivet.setAttribute('r', '3');
    rivet.setAttribute('fill', '#f5dc8c'); rivet.setAttribute('stroke', '#241912'); rivet.setAttribute('stroke-width', '1');
    compassG.appendChild(northTri);
    compassG.appendChild(southTri);
    compassG.appendChild(rivet);
    svg.appendChild(compassG);

    return svg;
  }

  function applyLocale() {
    document.documentElement.dataset.lang = (save && save.settings && save.settings.lang) || 'zh-Hant';
    const sb = document.querySelector('.strip-back');
    if (sb) sb.textContent = L('‹ 返回大廳', '‹ ロビーへ戻る', '‹ Lobby');
    stripMark.textContent = L('昭和遊技場', '昭和遊技場', 'SHOWA PARLOR');
    document.querySelector('.sign-title-col h1').textContent = L('昭和遊技場', '昭和遊技場', 'SHOWA PARLOR');
    document.querySelector('.sign-sub').textContent = ((save && save.settings && save.settings.lang) === 'en') ? '昭和遊技場' : 'SHOWA PARLOR';
    document.querySelector('.ingot-nums small').textContent = L('金錠', '金塊', 'INGOTS');
    const ingotBox = document.querySelector('.ingot-box');
    if (ingotBox) ingotBox.title = L('持有金錠', '所持金塊', 'Ingots');
    if (editNameBtn && editNameBtn.firstChild) {
      editNameBtn.firstChild.textContent = ''; // 招牌上只放圓章＋名字，標籤省掉
      const lastTxt = editNameBtn.lastChild;
      if (lastTxt && lastTxt.nodeType === 3) { lastTxt.textContent = ''; editNameBtn.insertAdjacentHTML('beforeend', uiIcon('edit')); }
      editNameBtn.title = L('改名字', '名前を変更', 'Edit name');
    }
    const loadMid = document.querySelector('.loadout-mid');
    if (loadMid && loadMid.childNodes.length >= 2) loadMid.childNodes[0].textContent = L('珠：', '玉：', 'Ball: ');
    setIcon(openGuideBtn, 'help', L('玩法說明', '遊び方', 'How to play'));
    setIcon(settingsBtn, 'gear', L('設定', '設定', 'Settings'));
    const hgb = document.getElementById('hubGuideBtn'), hsb = document.getElementById('hubSettingsBtn');
    setIcon(hgb, 'help', L('玩法說明', '遊び方', 'How to play'));
    setIcon(hsb, 'gear', L('設定', '設定', 'Settings'));
    if (musicMenuBtn) musicMenuBtn.textContent = L('曲目', '曲目', 'BGM');
    updateSignboardVinyl();
    const tabNames = {
      stages: L('關卡', 'ステージ', 'Stages'),
      marbles: L('彈珠收藏', '玉コレクション', 'Marbles'),
      upgrades: L('齒輪改造', '歯車改造', 'Upgrades'),
      codex: L('手帖懸賞', '手帖', 'Codex'),
      story: L('劇情', '物語', 'Story'),
      shop: L('商店', '売店', 'Shop'),
      rank: L('排行', '順位', 'Ranking')
    };
    bTabs.forEach(t => { const nm = tabNames[t.dataset.tab]; if (nm) t.innerHTML = `${uiIcon(t.dataset.tab)}<span>${nm}</span>`; });
    setIcon(backToHubBtn, 'home', L('回主頁', 'ホームへ', 'Home'));
    setIcon(gameHelpBtn, 'help', L('玩法說明', '遊び方', 'How to play'));
    setIcon(restartStageBtn, 'retry', L('重新開始', 'やり直し', 'Restart'));
    const odoCash = document.querySelector('.odo-tag:not(.bill)');
    const odoBill = document.querySelector('.odo-tag.bill');
    setIcon(odoCash, 'cash', L('本波營收', 'この波の売上', 'Cash this wave'));
    setIcon(odoBill, 'goal', L('過波目標', '突破目標', 'Bill to beat'));
    const trayLbl = document.querySelector('.tray-lbl');
    setIcon(trayLbl, 'balls', L('剩餘彈珠', '残り玉', 'Balls left'));
    const plungerLbl = plungerBtn ? plungerBtn.querySelector('.plunger-lbl') : null;
    if (plungerLbl) plungerLbl.innerHTML = `${uiIcon('launch')}<span>${L('發射', '発射', 'LAUNCH')}</span>`;
    if (plungerBtn) plungerBtn.title = L('按住蓄力，放開彈射！', '長押しで溜めて離して発射！', 'Hold to charge, release to launch!');

    // Modals
    if (nameModal) {
      const h = nameModal.querySelector('h2');
      if (h) h.textContent = L('你的名字', 'お名前', 'Your name');
      playerNameInput.setAttribute('aria-label', L('玩家名稱', '打ち師名', 'Player name'));
      closeNameBtn.textContent = L('返回', '戻る', 'Back');
      saveNameBtn.textContent = L('確定', '決定', 'OK');
      setIcon(randomNameBtn, 'dice', L('隨機取名', 'おまかせ', 'Random name'));
    }
    if (guideModal) {
      const h = guideModal.querySelector('h2');
      if (h) h.textContent = L('怎麼玩', '遊び方', 'How to Play');
      if (startPracticeBtn) startPracticeBtn.textContent = L('到第壹關練習', '第1台で練習', 'Practice Stage 1');
      if (closeGuideBtn) closeGuideBtn.textContent = L('關閉', '閉じる', 'Close');
    }
    if (closeMusicBtn) closeMusicBtn.textContent = L('關閉', '閉じる', 'Close');
    document.querySelectorAll('.modal-back').forEach(b => { b.textContent = modalBackText(); });
    if (draftModal) {
      const h = draftModal.querySelector('h2');
      if (h) h.textContent = L('過波！挑一張', '突破！1枚選ぶ', 'Cleared! Pick one');
    }
    if (modalHubBtn) modalHubBtn.innerHTML = `${uiIcon('home')}<span>${L('回主頁', 'ホームへ', 'Home')}</span>`;
    if (modalRetryBtn) modalRetryBtn.innerHTML = `${uiIcon('retry')}<span>${L('再打一次', 'もう一度', 'Retry')}</span>`;
    if (modalReviveAdBtn) modalReviveAdBtn.textContent = L('看廣告復活 (+2 彈珠)', '広告で復活 (+2玉)', 'Watch Ad: Revive (+2 Balls)');
    if (modalDoubleAdBtn) modalDoubleAdBtn.textContent = doubleAdText();

    settingsTitle.textContent = L('設定', '設定', 'Settings');
    lblLang.textContent = L('語言', '言語', 'Language');
    bgmVolRange.value = save.settings.bgmVol ?? 80;
    sfxVolRange.value = save.settings.sfxVol ?? 85;
    bgmVolRange.setAttribute('aria-label', L('音樂音量', '音楽の音量', 'Music volume'));
    sfxVolRange.setAttribute('aria-label', L('音效音量', '効果音の音量', 'Sound volume'));
    syncKnobs();
    const lever = (b, on) => { if (b) { b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); } };
    lblShake.textContent = L('震動', '振動', 'Shake');
    lever(shakeToggleBtn, save.settings.shake !== false);
    if (lblMixAudio) lblMixAudio.textContent = L('邊聽自己的歌', '自分の曲も流す', 'Keep my music');
    lever(mixAudioToggleBtn, !!save.settings.mixAudio);
    if (lblMixAudioNote) { // 只有「配樂會換成合成版」這件事要講，其他情況不放字
      lblMixAudioNote.textContent = L('遊戲配樂會換成簡單版', 'ゲームの曲は簡易版になります', 'Game music switches to a simple version');
      lblMixAudioNote.classList.toggle('hidden', !save.settings.mixAudio || audioSessionSupported());
    }
    openNameFromSetBtn.innerHTML = `${uiIcon('account')}<b>${escHtml(save.playerName || L('取個名字', '名前を決める', 'Set a name'))}</b><em>${L('改名', '変更', 'Edit')}</em>`;
    closeSettingsBtn.textContent = L('完成', '完了', 'Done');
    { const li = Math.max(0, [...langPills].findIndex(p => p.dataset.lang === (save.settings.lang || 'zh-Hant'))), nd = document.getElementById('dialNeedle'); if (nd) nd.style.setProperty('--at', li); }
    langPills.forEach(p => p.classList.toggle('active', p.dataset.lang === (save.settings.lang || 'zh-Hant')));
    updateAudioButtons();
  }

  function applyCabinetTheme(th) {
    cabinetShell.style.background = `repeating-linear-gradient(92deg, rgba(255,220,170,0.03) 0px, rgba(255,220,170,0.03) 3px, transparent 3px, transparent 11px), linear-gradient(170deg, ${th.woodHi}, ${th.woodLo})`;
  }

  function getDailyConfig() {
    const today = getTodayKey();
    const rng = makeSeededRng('daily-' + today);
    const stageIdx = Math.floor(rng() * STAGES.length);
    const marbleIdx = Math.floor(rng() * MARBLES.length);
    // 番付全員同一組緣起物：要解鎖的不放進來，免得有人沒解鎖卻先拿到
    const relicPool = [...RELICS].sort(() => rng() - 0.5).filter(r => !r.unlockWave);
    return {
      today,
      stage: STAGES[stageIdx],
      marble: MARBLES[marbleIdx],
      relics: [relicPool[0].id, relicPool[1].id]
    };
  }

  function renderHub() {
    featureMigrate();
    setTimeout(() => { if (!run && !hubView.classList.contains('hidden')) featureAnnounce(); }, 700);
    stopParlorDemo();
    ensureDailyFresh();
    if (previewRecordId && musicModal.classList.contains('hidden')) {
      stopRecordPreview(false);
    }
    const frontierStage = STAGES.find(st => isStageUnlocked(st) && !(save.clearedStages || []).includes(st.id)) || STAGES[STAGES.length - 1];
    const frontierCh = frontierStage ? (frontierStage.ch || 0) : 0;
    const displayCh = (hubStageView === 'parlor' && parlorDisplayCh !== null && isChapterUnlocked(parlorDisplayCh)) ? parlorDisplayCh : frontierCh;
    if (activeTab === 'stages') {
      document.body.dataset.chapter = hubStageView === 'region' ? String(activeChapter) : (hubStageView === 'challenge' ? '4' : (hubStageView === 'parlor' ? String(displayCh) : '0'));
    } else {
      delete document.body.dataset.chapter;
    }
    hubView.classList.remove('hidden');
    gameView.classList.add('hidden');
    draftModal.classList.add('hidden');
    endModal.classList.add('hidden');

    const mObj = marbleById(save.equippedMarble) || MARBLES[0];
    const tObj = THEMES.find(t => t.id === save.equippedTheme) || THEMES[0];
    applyCabinetTheme(tObj);
    updateAudioButtons();
    applyLocale();
    drawHubBackdrop(hubStageView === 'region' ? activeChapter : (hubStageView === 'challenge' ? 6 : (hubStageView === 'parlor' ? displayCh : 0)), activeTab);
    if (pendingIngotFly) {
      const fly = pendingIngotFly;
      pendingIngotFly = null;
      hubGemsEl.textContent = Math.max(0, save.gems - fly.amount);
      requestAnimationFrame(() => playIngotFly(fly));
    } else {
      hubGemsEl.textContent = save.gems;
    }
    updateHubKoban();
    { const pl = document.getElementById('ingotPlus'); if (pl) pl.classList.toggle('hidden', !(adTvOn() && adTvLeft() > 0)); }
    hubPlayerName.textContent = save.playerName || L('昭和打珠師', '昭和打ち師', 'Player');
    if (editNameBtn) editNameBtn.dataset.initial = Array.from(hubPlayerName.textContent.trim())[0] || '客';
    { const th = vsTitleHtml(); if (th) hubPlayerName.insertAdjacentHTML('afterbegin', th); }
    hubEquippedMarble.textContent = T(mObj, 'name');
    { const lm = hubEquippedMarble.parentElement; if (lm && mObj.baseCol) lm.style.setProperty('--mcol', mObj.baseCol); }

    const clearedCnt = (save.clearedStages || []).length;
    const tabUnlocked = {
      stages: true,
      marbles: true,
      cosmetics: true,
      upgrades: featureOn('upgrades'),
      codex: clearedCnt >= 2,
      story: true,
      shop: featureOn('upgrades'),
      // 排行榜同時放對戰排位與天下御免成績：對戰先開就讓它出現，不用等天下御免
      rank: featureOn('versus') || featureOn('challenge')
    };
    if (hubKeepsakeBtn) {
      const kCount = (save.artifacts || []).length;
      const kSets = ARTIFACT_SETS.filter(s => hasArtifactSet(s.id)).length;
      hubKeepsakeBtn.textContent = kSets > 0
        ? L(`名物 ${kCount}/9 ★${kSets}組`, `名物 ${kCount}/9 ★${kSets}`, `Keepsakes ${kCount}/9 ★${kSets}`)
        : L(`名物 ${kCount}/9`, `名物 ${kCount}/9`, `Keepsakes ${kCount}/9`);
      hubKeepsakeBtn.classList.toggle('has-set', kSets > 0);
    }
    if (!tabUnlocked[activeTab]) activeTab = 'stages';
    if (activeTab === 'shop' && !tabUnlocked[shopView] && shopView !== 'store') shopView = 'marbles';
    // 齒輪改造、彈珠收藏收在商店底下
    const viewTab = activeTab === 'shop' && shopView !== 'store' ? shopView : activeTab;
    if (activeTab === 'shop') markShopSeen(shopView);
    bTabs.forEach(t => {
      const ok = tabUnlocked[t.dataset.tab] !== false;
      t.classList.toggle('hidden', !ok);
      t.classList.toggle('active', t.dataset.tab === activeTab);
      t.classList.toggle('has-new', (t.dataset.tab === 'shop' && shopHasNew()) || (t.dataset.tab === 'codex' && achReadyN() > 0));
    });
    if ((hubStageView === 'challenge' || hubStageView === 'versus') && !featureOn(hubStageView)) hubStageView = 'parlor';
    hubContent.innerHTML = '';
    hubContent.classList.toggle('stages-layout', activeTab === 'stages');
    hubContent.classList.toggle('parlor-layout', activeTab === 'stages' && hubStageView === 'parlor');
    hubContent.classList.toggle('map-layout', activeTab === 'stages' && hubStageView === 'map');
    hubContent.classList.toggle('mode-layout', (activeTab === 'stages' && (hubStageView === 'challenge' || hubStageView === 'versus')) || viewTab === 'shop');

    if (activeTab === 'stages') {
      const unlockedChapters = [];
      const newlyUnlocked = [];
      for (let k = 0; k < CAMPAIGN_CHAPTERS; k++) {
        if (isChapterUnlocked(k)) {
          unlockedChapters.push(k);
          if (!save.seenUnlockedChapters) save.seenUnlockedChapters = [0];
          if (!save.seenUnlockedChapters.includes(k)) {
            save.seenUnlockedChapters.push(k);
            newlyUnlocked.push(k);
          }
        }
      }
      if (newlyUnlocked.length) {
        persist();
        playChapterStory(newlyUnlocked[0], () => openUnlockModal(newlyUnlocked[0]));
      }

      // 店面不再有子分頁；番付圖、天下御免、對戰道場是從店面點進去的頁面，頂端只留一條「返回店面」
      if (hubStageView === 'map' || hubStageView === 'challenge' || hubStageView === 'versus') {
        const bar = document.createElement('div');
        bar.className = 'sub-filter-bar back-bar';
        setWood(bar);
        const back = document.createElement('button');
        back.className = 'sub-pill';
        back.type = 'button';
        back.textContent = L('‹ 店面', '‹ 店頭', '‹ Parlor');
        back.addEventListener('click', () => { hubStageView = 'parlor'; sfxWoodThud(); renderHub(); });
        const ttl = document.createElement('span');
        ttl.className = 'region-nav-title';
        ttl.textContent = hubStageView === 'map'
          ? L('地圖', '地図', 'Map')
          : hubStageView === 'challenge'
            ? L('挑戰', 'チャレンジ', 'Challenges')
            : L('天下一番', '天下一番', 'Versus');
        bar.appendChild(back);
        bar.appendChild(ttl);
        hubContent.appendChild(bar);
      }

      if (hubStageView === 'parlor') {
        const ci = CHAPTER_I18N[displayCh] || CHAPTER_I18N[0];
        const vi = CHAPTER_VISTA_INFO[displayCh] || CHAPTER_VISTA_INFO[0];
        const gm = REGION_GIMMICKS[displayCh] || REGION_GIMMICKS[0];
        const sr = REGION_SYNERGY_REASON[displayCh] || REGION_SYNERGY_REASON[0];
        const fStages = STAGES.filter(st => st.ch === displayCh);
        const fCleared = fStages.filter(st => (save.clearedStages || []).includes(st.id)).length;
        const fConquered = fStages.length > 0 && fCleared >= fStages.length;
        const displayStage = fStages.find(st => isStageUnlocked(st) && !(save.clearedStages || []).includes(st.id)) || fStages[fStages.length - 1] || frontierStage;
        const fFee = stageEntryFee(displayStage);
        const canAffordNext = save.gems >= fFee;
        const synOk = isMarbleSynergy(displayCh, mObj.id);
        const recoIds = REGION_MARBLE_RECO[displayCh] || [];
        const recoNames = recoIds.map(id => {
          const rm = MARBLES.find(m => m.id === id);
          return rm ? T(rm, 'name') : id;
        }).join(' / ');
        const ownedRecoId = null;
        const regArtSt = fStages.find(st => getStageArtifact(st.id));
        const regArtInfo = regArtSt ? getStageArtifact(regArtSt.id) : null;
        const regArtOwned = !!(regArtInfo && (save.artifacts || []).includes(regArtInfo.piece.id));
        const showPaging = unlockedChapters.length >= 2;
        // 入場券：「捌 · 尾道千光坂」「VIII. Onomichi Slope」拆成關號與站名
        const [, ticketNo, ticketName] = stageTitle(displayStage).match(/^(\S+?)(?: · |\. )(.+)$/) || [0, displayStage.id + 1, stageTitle(displayStage)];

        const hero = document.createElement('div');
        hero.className = 'parlor-hero-card';
        const claimableQ = getDailyQuests().find(q => (save.dailyStats[q.key] || 0) >= q.target && !(save.claimedDailyQuests || []).includes(q.id));
        hero.innerHTML = `
          <div id="parlorVista" class="parlor-vista-wrap${fConquered ? ' conquered' : ''}" role="button" tabindex="0" aria-label="${L('地圖', '地図', 'Map')}">
            <img class="parlor-vista-img" src="./vista_ch${displayCh}.webp" style="object-position:${VISTA_FOCUS[displayCh] ?? 50}% 50%" alt="" />
            ${fConquered ? `<span class="vista-conquer-seal" aria-hidden="true">${L('制霸', '制覇', 'WON')}</span>` : ''}
            <canvas id="parlorVistaFxCv" class="vista-fx-cv" width="390" height="150"></canvas>
            <canvas id="parlorDemoCv" class="parlor-demo-cv" width="390" height="150"></canvas>
            <div class="parlor-glass-sheen" aria-hidden="true"></div>
            <div class="parlor-lantern-garland" aria-hidden="true">
              <span class="p-lantern"></span><span class="p-lantern cream"></span><span class="p-lantern"></span>
              <span class="p-lantern cream"></span><span class="p-lantern"></span><span class="p-lantern cream"></span><span class="p-lantern"></span>
            </div>
            ${showPaging ? `<button id="parlorPrevChBtn" class="parlor-vista-nav prev" type="button" title="上一地區">‹</button><button id="parlorNextChBtn" class="parlor-vista-nav next" type="button" title="下一地區">›</button>` : ''}
            <div class="parlor-vista-overlay">
              <div class="parlor-vista-bottom" id="parlorVistaBottom">
                <strong>${L(gm.zh, gm.ja, gm.en)}<i class="vista-more">ⓘ</i></strong>
                <small>${L(gm.descZh, gm.descJa, gm.descEn)}</small>
              </div>
            </div>
            ${fConquered ? '' : `<span class="vista-pips" role="img" aria-label="${L(`過了 ${fCleared} 關，共 ${fStages.length} 關`, `${fStages.length}台中${fCleared}台クリア`, `${fCleared} of ${fStages.length} cleared`)}">${fStages.map(st => `<i class="${(save.clearedStages || []).includes(st.id) ? 'on' : ''}"></i>`).join('')}</span>`}
          </div>
          <div class="home-shelf">
            <div class="shelf-item${featureOn('marbles') ? ' tappable' : ''}" id="parlorMarbleItem">
              <canvas id="parlorMarbleCv" width="144" height="144"></canvas>
              <strong>${T(mObj, 'name')}</strong>
            </div>
            ${regArtInfo ? `<div class="shelf-item${tabUnlocked.codex ? ' tappable' : ''}" id="parlorKsItem">
              <canvas id="parlorKsCv" width="144" height="144"></canvas>
              <strong>${T(regArtInfo.piece, 'name')}</strong>
              ${regArtOwned ? '' : `<em>$${regArtInfo.piece.minScore.toLocaleString()}</em>`}
            </div>` : ''}
            <button id="parlorRegionBtn" class="shelf-item tappable" type="button">
              ${uiIcon('stages')}
              <strong>${L('關卡列表', '盤一覧', 'All stages')}</strong>
            </button>
          </div>
          <div class="home-ticket-wrap">
            <button id="parlorPlayBtn" class="home-ticket${canAffordNext ? '' : ' low-gems'}" type="button">
              ${canAffordNext ? `<i class="ticket-no">${ticketNo}</i>` : ''}
              <span class="ticket-main"><strong>${canAffordNext ? ticketName : L(`打第壹關 +${stage0FarmReward(true)}`, `第壱関 +${stage0FarmReward(true)}`, `Stage 1 +${stage0FarmReward(true)}`)}</strong>${canAffordNext ? '' : `<small>${L('門票', '入場料', 'Fee')} <i class="pu ingot"></i>${fFee}</small>`}</span>
              <span class="ticket-stub"><b>${canAffordNext && displayStage.boss ? L('首領戰', 'ボス戦', 'BOSS') : L('開始', '開始', 'START')}</b><small>${canAffordNext && fFee > 0 ? `<i class="pu ingot"></i>${fFee}` : L('免費', '無料', 'Free')}</small></span>
            </button>
          </div>
          ${claimableQ ? `<button id="parlorFarmBtn" class="enamel-btn secondary hot parlor-quest-btn" type="button">${L(`懸賞可領 +${claimableQ.reward} 錠 ›`, `懸賞受取 +${claimableQ.reward} ›`, `Quest reward +${claimableQ.reward} ›`)}</button>` : ''}
        `;
        const pMarbleCtx = hero.querySelector('#parlorMarbleCv').getContext('2d');
        pMarbleCtx.scale(3, 3);
        drawMarbleShowa(pMarbleCtx, mObj, 24, 24, 19, false);
        const pMarbleItem = hero.querySelector('#parlorMarbleItem');
        if (pMarbleItem && featureOn('marbles')) {
          pMarbleItem.addEventListener('click', () => {
            activeTab = 'shop';
            shopView = 'marbles';
            renderHub();
            sfxWoodThud();
          });
        }
        const pKsCv = hero.querySelector('#parlorKsCv');
        if (pKsCv && regArtInfo) {
          const kc = pKsCv.getContext('2d');
          kc.scale(3, 3);
          drawKeepsakeIcon(kc, regArtInfo.piece.id, 24, 24, 20, regArtOwned);
        }
        // 風景窗的高度跟著螢幕變，畫布照實際比例開，珠子才不會變橢圓
        requestAnimationFrame(() => {
          const demoCv = hero.querySelector('#parlorDemoCv'), fxCv = hero.querySelector('#parlorVistaFxCv');
          if (!demoCv.clientWidth) return;
          demoCv.height = fxCv.height = Math.round(390 * demoCv.clientHeight / demoCv.clientWidth);
          startParlorDemo(demoCv, displayCh, mObj);
          startRegionVistaFx(fxCv, displayCh, `./vista_ch${displayCh}.webp`, true);
        });
        if (showPaging) {
          const curIdx = unlockedChapters.indexOf(displayCh);
          hero.querySelector('#parlorPrevChBtn').addEventListener('click', () => {
            const nextIdx = (curIdx - 1 + unlockedChapters.length) % unlockedChapters.length;
            parlorDisplayCh = unlockedChapters[nextIdx];
            sfxWoodThud();
            renderHub();
          });
          hero.querySelector('#parlorNextChBtn').addEventListener('click', () => {
            const nextIdx = (curIdx + 1) % unlockedChapters.length;
            parlorDisplayCh = unlockedChapters[nextIdx];
            sfxWoodThud();
            renderHub();
          });
        }
        const swapBtn = hero.querySelector('#parlorQuickSwapBtn');
        if (swapBtn && ownedRecoId) {
          swapBtn.addEventListener('click', () => {
            save.equippedMarble = ownedRecoId;
            persist();
            sfxChinJara();
            renderHub();
          });
        }
        hero.querySelector('#parlorPlayBtn').addEventListener('click', () => {
          startStage(canAffordNext ? displayStage.id : 0, 'campaign');
        });
        hero.querySelector('#parlorRegionBtn').addEventListener('click', () => {
          activeChapter = displayCh;
          hubStageView = 'region';
          sfxWoodThud();
          renderHub();
        });
        const farmBtn = hero.querySelector('#parlorFarmBtn');
        if (farmBtn) farmBtn.addEventListener('click', () => { activeTab = 'codex'; codexView = 'quests'; sfxWoodThud(); renderHub(); });
        // 整張店面圖就是地圖入口；左右換區的箭頭、機關說明各做各的事
        const vista = hero.querySelector('#parlorVista');
        const openMap = () => { hubStageView = 'map'; sfxWoodThud(); renderHub(); };
        vista.addEventListener('click', e => { if (!e.target.closest('.parlor-vista-nav, #parlorVistaBottom')) openMap(); });
        vista.addEventListener('keydown', e => { if (e.target === vista && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openMap(); } });
        // 機關說明平常只顯示一行，點一下展開全文
        const vBottom = hero.querySelector('#parlorVistaBottom');
        vBottom.addEventListener('click', () => vBottom.classList.toggle('expanded'));
        const ksItem = hero.querySelector('#parlorKsItem');
        if (ksItem && tabUnlocked.codex) {
          ksItem.addEventListener('click', () => { activeTab = 'codex'; codexView = 'keepsake'; sfxWoodThud(); renderHub(); });
        }
        hubContent.appendChild(hero);

        // 對戰道場、天下御免：店面下方布暖簾入口
        const norenWrap = document.createElement('div');
        norenWrap.className = 'parlor-noren-wrap';
        norenWrap.innerHTML = '<div class="noren-rod" aria-hidden="true"></div>';
        const modes = document.createElement('div');
        modes.className = 'parlor-mode-row';
        {
          const vOn = featureOn('versus'), cOn = featureOn('challenge');
          const lockLabel = go => {
            const f = FEATURES.find(x => x.id === go);
            return f ? L(`第 ${f.at} 關開放`, `第${f.at}台で開放`, `Stage ${f.at}`) : featureWhere(go);
          };
          const card = (go, on, name, sub, cls) =>
            `<button type="button" class="parlor-mode-card${on ? '' : ' locked'}${cls}" data-${on ? 'go' : 'lock'}="${go}">${on ? '' : `<span class="noren-lock">${uiIcon('lock')}</span>`}${uiIcon(go)}<span class="pm-text"><b>${name}</b>` +
            `<small>${escHtml(on ? sub : lockLabel(go))}</small></span></button>`;
          const lad = save.ladder;
          modes.innerHTML =
            card('versus', vOn, L('天下一番', '天下一番', 'Versus'), lad && lad.games > 0 ? `${ladderTierName(lad.rating)} ${lad.rating}${L(' 分', '', ' pts')}` : L('一台定勝負', '一台で決着', 'Win the board'), ' versus') +
            card('challenge', cOn, L('挑戰', 'チャレンジ', 'Challenges'), `${L('本週：', '', '')}${T(getWeekConfig().rule, 'name')}`, '');
          modes.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { hubStageView = b.dataset.go; sfxWoodThud(); renderHub(); }));
          modes.querySelectorAll('[data-lock]').forEach(b => b.addEventListener('click', () => { sfxWoodThud(); walletToast(L(`${featureWhere(b.dataset.lock)}後開放`, `${featureWhere(b.dataset.lock)}で開放`, `${featureWhere(b.dataset.lock)} to unlock`)); }));
        }
        norenWrap.appendChild(modes);
        hubContent.appendChild(norenWrap);

        if (walletOn() && featureOn('versus')) hubContent.appendChild(homeFriendsPanel());
      } else if (hubStageView === 'map') {

        const mapCard = document.createElement('div');
        mapCard.className = 'japan-map-card';
        const defaultFooter = newlyUnlocked.length
          ? L(`新開放：${regionShort(newlyUnlocked[0])}`, `新開放：${regionShort(newlyUnlocked[0])}`, `New: ${regionShort(newlyUnlocked[0])}`)
          : L('選一個地區', '地域を選ぶ', 'Pick a region');

        mapCard.innerHTML = `
          <div class="japan-map-inner">
            <canvas class="japan-map-cv" width="820" height="860"></canvas>
          </div>
          <div class="map-footer-bar">
            <span id="mapStatusMsg">${defaultFooter}</span>
            <strong title="${L('制霸', '制覇', 'Conquered')}">${uiIcon('goal')}${conqueredCount()}/${CAMPAIGN_CHAPTERS}</strong>
          </div>
        `;
        drawShowaJapanMap(mapCard.querySelector('canvas'));
        const inner = mapCard.querySelector('.japan-map-inner');
        const statusMsgEl = mapCard.querySelector('#mapStatusMsg');

        const svgMap = buildShowaJapanMapSvg(
          ch => {
            activeChapter = ch;
            hubStageView = 'region';
            sfxWoodThud();
            renderHub();
          },
          ch => {
            sfxLockClink();
            const need = Math.max(0, nextRegionTarget()); // 現在該打的那一區
            if (statusMsgEl) statusMsgEl.textContent = L(`先制霸${regionShort(need)}`, `先に${regionShort(need)}を制覇`, `Conquer ${regionShort(need)} first`);
          },
          ch => {
            if (!statusMsgEl) return;
            if (ch === null) { statusMsgEl.textContent = defaultFooter; return; }
            const gm = REGION_GIMMICKS[ch];
            if (gm) statusMsgEl.textContent = `${regionShort(ch)} · ${L(gm.shortZh, gm.shortJa, gm.shortEn)}`;
          },
          {
            open: clearedCnt >= 2,
            onOpen: () => { hubStageView = 'versus'; sfxWoodThud(); renderHub(); },
            onLocked: () => {
              sfxLockClink();
              if (statusMsgEl) statusMsgEl.textContent = L('過 2 關後開放', '2盤クリアで開放', 'Clear 2 stages first');
            },
            onHover: on => {
              if (!statusMsgEl) return;
              statusMsgEl.textContent = on ? L('和其他玩家對打', '他のプレイヤーと対戦', 'Battle other players') : defaultFooter;
            }
          }
        );
        inner.appendChild(svgMap);
        hubContent.appendChild(mapCard);
      } else if (hubStageView === 'region') {
        if (!isChapterUnlocked(activeChapter)) activeChapter = 0;
        const chObj = CHAPTER_I18N[activeChapter] || CHAPTER_I18N[0];
        const chClearedCount = STAGES.filter(s => s.ch === activeChapter && save.clearedStages.includes(s.id)).length;

        const bar = document.createElement('div');
        bar.className = 'sub-filter-bar region-nav-bar';
        setWood(bar);

        const mapBtn = document.createElement('button');
        mapBtn.className = 'sub-pill';
        setIcon(mapBtn, 'home', L('店面', '店頭', 'Parlor'));
        mapBtn.addEventListener('click', () => { hubStageView = 'parlor'; parlorDisplayCh = activeChapter; sfxWoodThud(); renderHub(); });

        const prevBtn = document.createElement('button');
        prevBtn.className = 'sub-pill';
        prevBtn.textContent = '‹';
        prevBtn.addEventListener('click', () => { activeChapter = (activeChapter + CAMPAIGN_CHAPTERS - 1) % CAMPAIGN_CHAPTERS; renderHub(); });

        const titleSpan = document.createElement('span');
        titleSpan.className = 'region-nav-title';
        titleSpan.innerHTML = `${L(chObj.zh, chObj.ja, chObj.en)}<span class="region-dots" role="img" aria-label="${chClearedCount}/3">${[0, 1, 2].map(i => `<i class="${i < chClearedCount ? 'on' : ''}"></i>`).join('')}</span>`;

        const nextBtn = document.createElement('button');
        nextBtn.className = 'sub-pill';
        nextBtn.textContent = '›';
        nextBtn.addEventListener('click', () => {
          const nextCh = (activeChapter + 1) % CAMPAIGN_CHAPTERS;
          if (!isChapterUnlocked(nextCh)) { sfxLockClink(); hubStageView = 'map'; renderHub(); return; }
          activeChapter = nextCh;
          renderHub();
        });

        bar.appendChild(mapBtn);
        bar.appendChild(prevBtn);
        bar.appendChild(titleSpan);
        bar.appendChild(nextBtn);
        hubContent.appendChild(bar);

        // Quick-Marble Bar + Regional Affinity Badge + Shopkeeper Loaner Marble
        const qmBar = document.createElement('div');
        qmBar.className = 'quick-marble-bar';
        qmBar.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
        const ownedMarbles = MARBLES.filter(m => save.unlockedMarbles.includes(m.id));
        ownedMarbles.forEach(m => {
          const isActive = !pendingLoanerMarbleId && save.equippedMarble === m.id;
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `qm-chip ${isActive ? 'active' : ''}`;
          chip.setAttribute('aria-label', T(m, 'name'));
          chip.innerHTML = `<canvas width="108" height="108"></canvas>${isActive ? `<span>${T(m, 'name')}</span>` : ''}`;
          { const c = chip.querySelector('canvas').getContext('2d'); c.scale(6, 6); drawMarbleShowa(c, m, 9, 9, 7); }
          chip.addEventListener('click', () => {
            pendingLoanerMarbleId = null;
            save.equippedMarble = m.id;
            persist();
            sfxWoodThud();
            renderHub();
          });
          qmBar.appendChild(chip);
        });
        const loanCandidate = MARBLES.find(m => !save.unlockedMarbles.includes(m.id));
        if (loanCandidate) {
          const loanOn = pendingLoanerMarbleId === loanCandidate.id;
          const lChip = document.createElement('button');
          lChip.type = 'button';
          lChip.className = `qm-chip loaner ${loanOn ? 'active' : ''}`;
          lChip.innerHTML = `<canvas width="108" height="108"></canvas><span>${loanOn ? T(loanCandidate, 'name') : L('借', '借', 'Loan')}</span>`;
          lChip.setAttribute('aria-label', `${L('店主借珠', '貸出玉', 'Loan')} ${T(loanCandidate, 'name')}`);
          { const c = lChip.querySelector('canvas').getContext('2d'); c.scale(6, 6); drawMarbleShowa(c, loanCandidate, 9, 9, 7); }
          lChip.addEventListener('click', () => {
            pendingLoanerMarbleId = loanOn ? null : loanCandidate.id;
            sfxChinJara();
            renderHub();
          });
          qmBar.appendChild(lChip);
        }
        hubContent.appendChild(qmBar);

        const gmInfo = REGION_GIMMICKS[activeChapter] || REGION_GIMMICKS[0];
        const regionStages = STAGES.filter(st => st.ch === activeChapter);
        const vistaCard = document.createElement('div');
        vistaCard.className = 'chapter-vista-card';
        vistaCard.innerHTML = `
          <div class="vista-inner">
            <img class="vista-art-img" src="./vista_ch${activeChapter}.webp" alt="" />
            <canvas class="vista-fx-cv" width="400" height="106"></canvas>
            <div class="vista-caption-bar">
              <span>${L(gmInfo.zh, gmInfo.ja, gmInfo.en)}<i class="vista-q">?</i></span>
              <small>${L(gmInfo.descZh, gmInfo.descJa, gmInfo.descEn)}</small>
            </div>
          </div>
        `;
        vistaCard.addEventListener('click', () => vistaCard.classList.toggle('open'));
        startRegionVistaFx(vistaCard.querySelector('.vista-fx-cv'), activeChapter, `./vista_ch${activeChapter}.webp`);
        hubContent.appendChild(vistaCard);

        if (regionStages.some(st => isStageUnlocked(st) && stageEntryFee(st) > save.gems)) {
          const lowBanner = document.createElement('div');
          lowBanner.className = 'low-gems-banner';
          lowBanner.innerHTML = `<span>${L(`金錠不夠？第壹關免費，+${stage0FarmReward(true)} 錠`, `金塊不足？第壱関は無料で +${stage0FarmReward(true)}`, `Short on ingots? Stage 1 is free: +${stage0FarmReward(true)}`)}</span>`;
          hubContent.appendChild(lowBanner);
        }

        const rack = document.createElement('div');
        rack.className = 'stage-rack full-span-card';
        rack.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
        hubContent.appendChild(rack);
        regionStages.forEach(st => {
          const cleared = save.clearedStages.includes(st.id);
          const stUnlocked = isStageUnlocked(st);
          const best = save.bestScores[st.id] || 0;
          const fee = stageEntryFee(st);
          const canAfford = save.gems >= fee;
          // 和結算一致：重打第壹關給 28，其餘給 max(35, 首通的 72%)
          const repeatEst = st.id === 0 ? stage0FarmReward(true) : Math.max(35, Math.round(st.reward * 0.72));
          const card = document.createElement('div');
          card.className = `stage-tix${st.boss ? ' boss' : ''}${!stUnlocked ? ' locked' : cleared ? ' cleared' : ' next'}`;
          const artDrop = getStageArtifact(st.id);
          const hasArt = !!artDrop && (save.artifacts || []).includes(artDrop.piece.id);
          const bi = st.boss ? BOSS_INFO[st.boss] : null;
          const [stNo, ...stRest] = stageTitle(st).split(' · ');
          // 平常只看得到：縮圖、關名、最高分、名物圖示、開始鈕；其餘點卡片才展開
          card.innerHTML = `
            <div class="tix-row">
              <span class="tix-pic"><canvas class="mini-board-cv" width="64" height="82"></canvas>${cleared ? `<em>${L('完納', '完納', 'PAID')}</em>` : ''}</span>
              <div class="stage-main">
                <h3>${stRest.length ? `<b class="stage-no">${stNo}</b>${stRest.join(' · ')}` : stNo}</h3>
                <div class="stage-chips">
                  ${bi ? `<span class="boss" title="${T(bi, 'tag')}">${uiIcon('boss')}${best > 0 ? '' : L('首領', 'ボス', 'Boss')}</span>` : ''}
                  ${best > 0 ? `<span title="${L('最高', '最高', 'Best')}">${uiIcon('challenge')}${best}</span>` : ''}
                  ${artDrop ? `<span class="ks"><canvas class="keepsake-mini-cv" data-ks="${artDrop.piece.id}" data-owned="${hasArt ? 1 : 0}" width="44" height="44"></canvas></span>` : ''}
                  <i class="stage-caret"></i>
                </div>
              </div>
              <button class="stage-go" ${stUnlocked ? '' : 'disabled'} aria-label="${stUnlocked ? L('開始', '開始', 'Play') : L('先過上一關', '前の盤をクリア', 'Clear the previous stage')}">${
                !stUnlocked
                  ? uiIcon('lock')
                  : `<b>${L('開始', '開始', 'Play')}</b><small class="${canAfford ? '' : 'short'}">${fee > 0 ? `<i class="pu ingot"></i>${fee}` : L('免費', '無料', 'Free')}</small>`
              }</button>
            </div>
              <dl class="stage-more">
                ${bi ? `<dt>${T(bi, 'tag')}</dt><dd>${T(bi, 'desc')}</dd>` : ''}
                <dt>${L('帳單', '請求', 'Bills')}</dt><dd>${st.bills.map(b => `$${b}`).join(' → ')}</dd>
                <dt>${L('獎金', '賞金', 'Reward')}</dt><dd><i class="pu ingot"></i>${cleared ? repeatEst : st.reward}</dd>
                ${artDrop ? `<dt>${L('名物', '名物', 'Keepsake')}</dt><dd>${T(artDrop.piece, 'name')} ${hasArt ? '✓' : `$${artDrop.piece.minScore}`}</dd>` : ''}
              </dl>
          `;
          drawStageMiniSchematic(card.querySelector('.mini-board-cv'), st, tObj);
          const ksCv = card.querySelector('.keepsake-mini-cv');
          if (ksCv) {
            drawKeepsakeIcon(ksCv.getContext('2d'), ksCv.dataset.ks, 22, 22, 18, ksCv.dataset.owned === '1');
          }
          const btn = card.querySelector('button');
          if (stUnlocked) btn.addEventListener('click', e => {
            e.stopPropagation();
            if (!canAfford) {
              if (adTvOn() && adTvLeft() > 0) { openAdTv(fee - save.gems); return; }
              walletToast(L(`金錠不足（需 ${fee}），請先打免費第壹關賺門票`, `金塊不足（${fee}必要）— 第壱関で稼げます`, `Need ${fee} ingots — play Stage 1 free`));
              return;
            }
            startStage(st.id, 'campaign');
          });
          card.addEventListener('click', () => card.classList.toggle('expanded'));
          rack.appendChild(card);
        });
      } else {
        renderModeView(hubStageView === 'versus' ? 'versus' : 'challenge');
      }
    }
    if (activeTab === 'shop') {
      const sBar = document.createElement('div');
      sBar.className = 'sub-filter-bar shop-sub-bar';
      [
        { id: 'upgrades', label: L('齒輪改造', '歯車改造', 'Upgrades') },
        { id: 'marbles', label: L('彈珠收藏', '玉コレクション', 'Marbles') },
        { id: 'cosmetics', label: L('對戰外觀', '対戦装飾', 'Looks') },
        { id: 'store', label: walletOn() ? L('御用金兌換', '御用金両替', 'Koban') : L('金錠兌換', '金塊両替', 'Ingots') }
      ].forEach(o => {
        // 沒解鎖的也列出來（上鎖），讓玩家知道商店底下還有這一頁可以變強
        const locked = o.id !== 'store' && !tabUnlocked[o.id];
        const b = document.createElement('button');
        b.className = `sub-pill ${shopView === o.id ? 'active' : ''}${locked ? ' locked' : ''}`;
        b.innerHTML = `${uiIcon({ upgrades: 'gear', marbles: 'marble', cosmetics: 'fan', store: 'ingot' }[o.id])}<span>${escHtml(locked ? `${o.label}（${featureWhere(o.id)}）` : o.label)}</span>`;
        b.addEventListener('click', () => {
          if (locked) { sfxWoodThud(); walletToast(L(`${featureWhere(o.id)}後開放`, `${featureWhere(o.id)}で開放`, `${featureWhere(o.id)} to unlock`)); return; }
          if (shopView !== o.id) { shopView = o.id; sfxWoodThud(); renderHub(); }
        });
        sBar.appendChild(b);
      });
      hubContent.appendChild(sBar);
    }
    if (activeTab === 'stages') {
      // 上面已處理
    } else if (activeTab === 'story') {
      renderStoryTab();
    } else if (activeTab === 'rank') {
      renderRankTab();
    } else if (viewTab === 'shop') {
      renderShopTab();
    } else if (viewTab === 'cosmetics') {
      mountVsShop();
    } else if (viewTab === 'marbles') {
      if (!featureOn('marbles')) {
        const note = document.createElement('div');
        note.className = 'feature-lock-note';
        note.textContent = L(`其他彈珠：${featureWhere('marbles')}後開放`, `他の玉：${featureWhere('marbles')}で開放`, `More marbles: ${featureWhere('marbles')}`);
        hubContent.appendChild(note);
      }
      hubContent.appendChild(buildMarbleBox());
    } else if (viewTab === 'upgrades') {
      hubContent.appendChild(buildGearWall());
    } else if (activeTab === 'codex') {
      const cBar = document.createElement('div');
      cBar.className = 'sub-filter-bar';
      [
        { id: 'quests', label: L('懸賞任務', '懸賞任務', 'Quests') },
        { id: 'keepsake', label: L(`名物帳 ${(save.artifacts || []).length}/9`, `名物帳 ${(save.artifacts || []).length}/9`, `Keepsakes ${(save.artifacts || []).length}/9`) }
      ].forEach(opt => {
        const b = document.createElement('button');
        b.className = `sub-pill ${codexView === opt.id ? 'active' : ''}`;
        b.textContent = opt.label;
        b.addEventListener('click', () => { if (codexView !== opt.id) { codexView = opt.id; sfxWoodThud(); renderHub(); } });
        cBar.appendChild(b);
      });
      hubContent.appendChild(cBar);
      if (codexView === 'keepsake') {
      // 名物陳列棚：上面是下一件要拿的，下面三個木架，一架一套
      const owned = save.artifacts || [];
      const pieces = ARTIFACT_SETS.flatMap(x => x.pieces).sort((a, b) => a.stageId - b.stageId);
      const stageNo = p => L(`第 ${p.stageId + 1} 關`, `第${p.stageId + 1}台`, `Stage ${p.stageId + 1}`);
      const money = p => `$${p.minScore.toLocaleString('en-US')}`;
      const goPiece = p => { const st = STAGES[p.stageId]; activeTab = 'stages'; activeChapter = st.ch || 0; hubStageView = 'region'; sfxWoodThud(); renderHub(); };
      const paintPiece = (cv, p, got) => { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawKeepsakeIcon(c, p.id, cv.width / 2, cv.height / 2, cv.width * 0.4, got); };
      const openPiece = p => {
        const got = owned.includes(p.id), open = isStageUnlocked(STAGES[p.stageId]);
        openModeSheet({
          title: T(p, 'name'), badge: got ? L('已收藏', '所持済', 'Owned') : stageNo(p), jade: got,
          draw: cv => paintPiece(cv, p, got),
          sheet: () => ({
            story: got && ARTIFACT_LORE[p.id] ? T(ARTIFACT_LORE[p.id], 'zh') : '',
            info: got ? [] : [L(`一局賺到 <b>${money(p)}</b> 就帶回家`, `1回で <b>${money(p)}</b> 稼げば持ち帰り`, `Earn <b>${money(p)}</b> in one run to take it home`)],
            buttons: got ? [] : [{ label: open ? L(`去${stageNo(p)}`, `${stageNo(p)}へ`, `Go to ${stageNo(p)}`) : L('還沒開放', '未開放', 'Locked'), disabled: !open, onClick: () => goPiece(p) }]
          })
        });
      };
      const nextP = pieces.find(p => !owned.includes(p.id));
      const head = document.createElement('div');
      head.id = 'keepsakeShowcaseBanner';
      head.className = `ks-next full-span-card${nextP ? '' : ' all'}`;
      head.innerHTML = nextP
        ? `<canvas width="216" height="216"></canvas><div class="ks-next-txt"><small>${L('下一件', '次の一品', 'Next')}・${stageNo(nextP)}</small><b>${escHtml(T(nextP, 'name'))}</b><em>${money(nextP)}</em></div>`
        : `<div class="ks-next-txt"><b>${L('九件收齊', '九品そろい踏み', 'All nine collected')}</b></div>`;
      if (nextP) {
        paintPiece(head.querySelector('canvas'), nextP, false);
        if (isStageUnlocked(STAGES[nextP.stageId])) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'show-btn ks-go'; b.textContent = L('出發', '行く', 'Go');
          b.addEventListener('click', () => goPiece(nextP));
          head.appendChild(b);
        }
      }
      hubContent.appendChild(head);
      const cab = document.createElement('div');
      cab.className = 'ks-cab full-span-card';
      setWood(cab);
      cab.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
      hubContent.appendChild(cab);
      ARTIFACT_SETS.forEach(setObj => {
        const done = hasArtifactSet(setObj.id);
        const n = setObj.pieces.filter(p => owned.includes(p.id)).length;
        const shelf = document.createElement('section');
        shelf.className = `ks-shelf${done ? ' done' : ''}`;
        shelf.innerHTML = `<header><b>${escHtml(T(setObj, 'name'))}</b>${done ? `<em>${L('發動中', '発動中', 'ACTIVE')}</em>` : ''}<span>${n}/${setObj.pieces.length}</span></header><div class="ks-row" style="--ks-n:${setObj.pieces.length}"></div><div class="ks-plank"></div>
          <footer>${T(setObj, 'bonusDesc').split(/\s*[·・&]\s*/).map((x, k) => `<span class="${done || (k === 0 && setObj.half && n >= setObj.half) ? 'on' : ''}">${setObj.half && k === 0 ? `<i>${L(`${setObj.half} 件`, `${setObj.half}点`, `${setObj.half} pcs`)}</i>` : ''}${escHtml(x)}</span>`).join('')}</footer>`;
        const row = shelf.querySelector('.ks-row');
        setObj.pieces.forEach(p => {
          const got = owned.includes(p.id);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `ks-item${got ? ' owned' : ''}`;
          b.innerHTML = `<canvas width="192" height="192"></canvas><span>${got ? escHtml(T(p, 'name')) : stageNo(p)}</span>`;
          paintPiece(b.querySelector('canvas'), p, got);
          b.addEventListener('click', () => { sfxWoodThud(); openPiece(p); });
          row.appendChild(b);
        });
        cab.appendChild(shelf);
      });
      }

      if (codexView === 'quests') {
      // ---- 本日懸賞：木板上貼三張懸賞札 ----
      const quests = getDailyQuests();
      const qState = q => {
        const cur = Math.min(q.target, save.dailyStats[q.key] || 0);
        return { cur, done: cur >= q.target, claimed: save.claimedDailyQuests.includes(q.id) };
      };
      const now = new Date();
      const left = Math.max(0, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now);
      const hh = Math.floor(left / 3600000), mm = Math.floor(left / 60000) % 60;
      const woodHead = (title, side, cls) => {
        const d = document.createElement('div');
        d.className = `codex-head full-span-card ${cls || ''}`;
        d.innerHTML = `<h3>${title}</h3>${side ? `<small>${side}</small>` : ''}`;
        setWood(d);
        return d;
      };
      const board = document.createElement('div');
      board.className = 'bounty-board full-span-card';
      board.style.setProperty('--beam', `url(${woodTexture('back')})`);
      board.appendChild(woodHead(L('今日懸賞', '本日の懸賞', 'Today\'s Bounties'), L(`${hh} 時 ${mm} 分後換新`, `あと ${hh}時間${mm}分`, `${hh}h ${mm}m left`), 'hang'));
      const slips = document.createElement('div');
      slips.className = 'bounty-slips';
      const claimQuest = q => {
        if (save.claimedDailyQuests.includes(q.id)) return;
        save.gems += q.reward;
        passAddPts(PASS.quest);
        save.claimedDailyQuests.push(q.id);
        save.stats.quests = (save.stats.quests || 0) + 1;
        persist(); sfxChinJara(); renderHub();
      };
      quests.forEach(q => {
        const { cur, done, claimed } = qState(q);
        const face = QUEST_FACE[q.id];
        const slip = document.createElement(done && !claimed ? 'button' : 'div');
        if (done && !claimed) { slip.type = 'button'; slip.addEventListener('click', () => claimQuest(q)); }
        slip.className = `bounty-slip ${claimed ? 'claimed' : done ? 'ready' : ''}`;
        slip.title = T(q, 'desc');
        slip.innerHTML = `<span class="bounty-art">${uiIcon(face.icon)}</span><strong>${L(...face.what)}</strong><b>${L(...face.goal)}</b>
          <i class="bounty-bar"><u style="width:${Math.round(cur / q.target * 100)}%"></u><span>${q.target >= 1000 ? `$${cur.toLocaleString('en-US')}` : `${cur} / ${q.target}`}</span></i>
          <em>${done && !claimed ? `${L('領', '受取', 'Claim')} ` : ''}<canvas width="96" height="66"></canvas>+${q.reward}</em>${claimed ? `<span class="bounty-stamp">${L('領訖', '受取済', 'PAID')}</span>` : ''}`;
        const ic = slip.querySelector('canvas').getContext('2d');
        ic.scale(3, 3); ic.strokeStyle = '#241912'; ic.lineWidth = 1.2; ic.lineJoin = 'round';
        drawIngotBar(ic, 16, 19, 28);
        slips.appendChild(slip);
      });
      board.appendChild(slips);
      hubContent.appendChild(board);
      if (adTvOn()) hubContent.appendChild(buildAdTvCard());

      // ---- 成就：一頁朱印。可領的排前面、點印就領，領完換下一級 ----
      const achHead = woodHead(L('成就', '実績', 'Achievements'), `${ACH_CHAINS.reduce((a, c) => a + achClaimedN(c), 0)} / ${ACH_TOTAL}`);
      if (achReadyN() >= 2) {
        const all = document.createElement('button');
        all.type = 'button'; all.className = 'seal-all';
        all.textContent = L('全部領取', 'まとめて受取', 'Claim all');
        all.addEventListener('click', () => {
          const n = achClaimAll();
          if (!n) return;
          persist(); sfxChinJara(); renderHub();
          walletToast(L(`成就 +${n.toLocaleString()} 錠`, `実績 +${n.toLocaleString()} 金塊`, `Achievements +${n.toLocaleString()} ingots`));
        });
        achHead.insertBefore(all, achHead.lastElementChild);
      }
      hubContent.appendChild(achHead);
      const achGrid = document.createElement('div');
      achGrid.className = 'seal-book full-span-card';
      const achOrder = s => (s.ready ? 0 : s.done ? 2 : 1);
      ACH_CHAINS.map(c => ({ c, s: achState(c) })).sort((x, y) => achOrder(x.s) - achOrder(y.s)).forEach(({ c, s }) => {
        const ready = s.ready > 0;
        const cell = document.createElement(ready ? 'button' : 'div');
        cell.className = `seal-cell ${s.done ? 'claimed' : ready ? 'ready' : 'locked'}`;
        const prog = `${c.money ? '$' : ''}${achNum(Math.min(s.cur, s.goal))} / ${achNum(s.goal)}`;
        cell.title = prog;
        const got = achClaimedN(c);
        cell.innerHTML = `<span class="seal-ring">${c.glyph ? `<span>${c.glyph}</span>` : uiIcon(c.icon)}</span>
          <span class="seal-pips">${c.tiers.length > 1 ? c.tiers.map((_, k) => `<i${k < got ? ' class="on"' : ''}></i>`).join('') : ''}</span>
          <b>${L(...c.t(c.money ? s.goal : s.goal.toLocaleString('en-US')))}</b>
          ${s.done || ready ? '' : `<span class="seal-bar"><u style="width:${Math.round(Math.min(1, s.cur / s.goal) * 100)}%"></u><span>${c.money || s.goal >= 300 ? achNum(s.cur) : `${s.cur}/${s.goal}`}</span></span>`}
          <em>${s.done ? '✓' : `${ready ? `${L('領', '受取', 'Get')} ` : ''}+${s.reward}`}</em>`;
        if (ready) {
          cell.type = 'button';
          cell.addEventListener('click', () => { if (achClaim(c)) { persist(); sfxChinJara(); renderHub(); } });
        }
        achGrid.appendChild(cell);
      });
      hubContent.appendChild(achGrid);

      // ---- 御守圖鑑：只排圖，點了才看名字和效果 ----
      hubContent.appendChild(woodHead(L('御守', 'お守り', 'Relics'), `${save.discoveredRelics.length} / ${RELICS.length}`));
      const relicGrid = document.createElement('div');
      relicGrid.className = 'relic-book full-span-card';
      const relicOrder = r => (save.discoveredRelics.includes(r.id) ? 0 : 1);
      RELICS.slice().sort((x, y) => relicOrder(x) - relicOrder(y)).forEach(rel => {
        const seen = save.discoveredRelics.includes(rel.id);
        const shut = !seen && !relicUnlocked(rel); // 要打無盡才開的：掛鎖
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `relic-cell ${seen ? '' : 'unseen'}`;
        cell.setAttribute('aria-label', seen || shut ? T(rel, 'name') : L('還沒拿過', '未入手', 'Not found yet'));
        cell.innerHTML = seen ? `<canvas class="relic-art" width="144" height="144"></canvas>` : shut ? uiIcon('lock') : '<span>？</span>';
        const art = cell.querySelector('canvas');
        if (art) drawRelicIcon(art.getContext('2d'), rel.id, 72, 72, 56);
        cell.addEventListener('click', () => {
          sfxWoodThud();
          openDemoPaper({
            title: seen || shut ? T(rel, 'name') : L('還沒拿過', '未入手', 'Not Found Yet'),
            demo: dc => { if (seen) drawRelicSeal(dc, rel, 150, 85, 62); else dc.drawImage(uiIconCanvas(shut ? 'lock' : 'help', '#8a6d4b'), 100, 35, 100, 100); },
            say: seen ? T(rel, 'desc') : shut ? L(`無盡打到第 ${rel.unlockWave} 波開放`, `無尽 ${rel.unlockWave} 波で開放`, `Reach wave ${rel.unlockWave} in Endless`) : L('過波時挑挑看', '波クリアで選んでみよう', 'Look for it after a wave'),
            buttons: [[L('知道了', 'わかった', 'Got it'), '', () => {}]]
          });
        });
        relicGrid.appendChild(cell);
      });
      hubContent.appendChild(relicGrid);
      }
    }
    updateSidePanels();
  }

  // ===== 劇情分頁：序章、十區、終章，看過的可以重播 =====
  function renderStoryTab() {
      // ---- 劇情回顧：序章、十區、終章，看過的可以重播 ----
      const cleared = save.clearedStages || [];
      const entries = [{ kind: 'prologue' }];
      CHAPTER_STORY.forEach((st, ch) => entries.push({ kind: 'chapter', ch }));
      entries.push({ kind: 'epilogue' });
      const NUM = ['壹', '貳', '參', '肆', '伍', '陸', '漆', '捌', '玖', '拾'];
      const info = e => {
        if (e.kind === 'prologue') return {
          scene: 1, bg: 7, num: L('序', '序', '0'), title: L('序章・爺爺的店', '序章・祖父の請求書', 'Prologue'),
          sub: L('十家老店，都欠了錢', '十軒の老舗、十枚の請求書', 'Ten old shops, ten bills'),
          open: true, parts: [{ on: true, t: L('旁白', '語り', 'Narration') }],
          play: () => ({ badge: L('序章', '序章', 'PROLOGUE'), title: L('爺爺的店', '祖父の請求書', "Grandpa's Bill"), lines: storyLines(STORY_PROLOGUE) })
        };
        if (e.kind === 'epilogue') {
          const on = cleared.includes(29);
          return {
            scene: 20, bg: 9, num: L('終', '終', 'Fin'), title: L('終章・老店復興', '終章・老舗復興', 'Epilogue'),
            sub: on ? L('十家老店都亮著燈', '十軒すべてに灯がともる', 'All ten shops stay lit') : L('打倒帝都總裁台後解鎖', '帝都総裁台を倒すと開放', 'Defeat the President to unlock'),
            open: on, parts: [{ on, t: L('結局', '結末', 'Ending') }],
            play: () => ({ badge: L('終章', '終章', 'FINALE'), title: L('老店復興', '老舗復興', 'The Parlor Revived'), lines: storyLines(STORY_EPILOGUE) })
          };
        }
        const ch = e.ch, st = CHAPTER_STORY[ch], ci = CHAPTER_I18N[ch] || CHAPTER_I18N[0];
        const open = isChapterUnlocked(ch);
        const bossOn = cleared.includes(ch * 3 + 2);
        return {
          bg: ch, num: L(NUM[ch], NUM[ch], String(ch + 1)), title: open ? L(ci.zh, ci.ja, ci.en) : L('？？？', '？？？', '???'),
          sub: open ? `${T(st, 'speaker')} ／ ${L('首領', '大将', 'Boss')}：${bossOn ? T(st, 'boss') : '？？？'}` : L('解鎖這一區後開放', 'この地域を開放すると解禁', 'Unlock this region first'),
          open,
          parts: [{ on: open, t: L('旅途', '旅路', 'Journey') }, { on: bossOn, t: L('首領', '大将', 'Boss') }],
          play: () => {
            const lines = chapterJourneyLines(ch);
            if (bossOn) lines.push({ who: bossWho(ch), face: `bs${ch}`, text: T(st, 'bossQuote') }, { who: bossWho(ch), face: `bs${ch}`, text: T(st, 'bossDefeat') });
            return { badge: L(`第${NUM[ch]}區`, `第${NUM[ch]}区`, `REGION ${ch + 1}`), title: L(ci.zh, ci.ja, ci.en), lines };
          }
        };
      };
      const infos = entries.map(info);
      const openCnt = infos.filter(x => x.open).length;
      const sBanner = document.createElement('div');
      sBanner.className = 'codex-head full-span-card';
      setWood(sBanner);
      sBanner.innerHTML = `<h3>${L('老店復興', '老舗復興', 'The Parlor Revived')}</h3><small>${openCnt}/${infos.length}</small>`;
      hubContent.appendChild(sBanner);
      const reel = document.createElement('div');
      reel.className = 'kami-rack full-span-card';
      reel.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
      infos.forEach(x => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `kami-card${x.open ? '' : ' locked'}`;
        const boss = x.parts[1];
        card.innerHTML = `<span class="story-thumb" style="background-image:url('./vista_ch${x.bg}.webp')">${x.open ? '' : uiIcon('lock')}${boss && x.open ? `<i class="kami-boss${boss.on ? ' on' : ''}" title="${boss.t}">${uiIcon('boss')}</i>` : ''}</span><b>${x.title}</b>`;
        // 縮圖跟劇情裡同一套剪影畫；畫不出來就留著原本的遠景圖
        const tc = document.createElement('canvas');
        if (window.drawStoryScene && window.drawStoryScene(tc, x.scene || 10 + x.bg, save.settings.lang)) card.querySelector('.story-thumb').prepend(tc);
        card.addEventListener('click', () => {
          if (!x.open) { sfxLockClink(); return; }
          sfxWoodThud();
          const o = x.play();
          playStory({ bg: x.bg, badge: o.badge, title: o.title, lines: o.lines });
        });
        reel.appendChild(card);
      });
      hubContent.appendChild(reel);
  }

  // ===== 排行榜分頁：自己的位階、位階表、線上前 50 名 =====
  // 資料來自線上排位（vs_me／vs_leaderboard），只讀不寫，打開這頁不會建立任何帳號。
  const rankState = { me: null, top: null, loading: false, error: false, stale: true };
  async function rankFetch() {
    if (rankState.loading) return;
    rankState.loading = true; rankState.error = false; rankState.stale = false;
    try {
      const lad = save.ladder && ladderValidId(save.ladder.id) ? save.ladder : null;
      // 只讀資料：不走 ladderRpc（它會呼叫 authEnsure，沒有登入資料時會匿名註冊一個帳號）。
      // 已經有登入資料就帶上，沒有就只用公開金鑰，逛排行榜不會建立任何帳號。
      const read = async (fn, body) => {
        const h = { 'Content-Type': 'application/json', apikey: NET_CFG.anonKey };
        const sess = authLoad();
        const tok = sess && sess.expires_at - Date.now() / 1000 > 60 ? sess.access_token : null;
        if (tok) h.Authorization = `Bearer ${tok}`;
        else if (/^eyJ/.test(NET_CFG.anonKey)) h.Authorization = `Bearer ${NET_CFG.anonKey}`;
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 8000);
        try {
          const res = await fetch(`${NET_CFG.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, { method: 'POST', headers: h, body: JSON.stringify(body || {}), signal: ctl.signal });
          if (!res.ok) throw new Error(`${fn} ${res.status}`);
          return await res.json();
        } finally { clearTimeout(timer); }
      };
      const [me, top] = await Promise.all([
        lad ? read('vs_me', { p_id: lad.id }).catch(() => null) : Promise.resolve(null),
        read('vs_leaderboard', { p_limit: 50 })
      ]);
      rankState.me = me; rankState.top = top || [];
      if (me && save.ladder) { save.ladder.rating = me.rating; save.ladder.games = me.games; save.ladder.wins = me.wins; persist(); ladderGrantRewards(); }
    } catch (_) {
      rankState.error = true;
    }
    rankState.loading = false;
    if (activeTab === 'rank' && !hubView.classList.contains('hidden')) renderHub();
  }
  // ===== 無盡千本排行榜（supabase/endless.sql）=====
  // 打完一場無盡就上傳（波數、結算金額、花了幾秒）；伺服器只留每個帳號最好的一筆
  const endlessRank = { me: null, top: null, loading: false, error: false, stale: true };
  async function endlessSubmit(wave, cash, secs) {
    if (!netHasServer() || !(wave > 0)) return;
    try {
      const r = await ladderRpc('endless_submit', { p_name: ladderName(), p_wave: wave, p_cash: cash, p_secs: secs });
      endlessRank.stale = true;
      if (r && r.rank && endDesc && !endModal.classList.contains('hidden')) {
        endNote(L(`無盡榜第 ${r.rank} 名${r.new_best ? '，個人新高！' : ''}`,
          `無尽ランキング ${r.rank}位${r.new_best ? '・自己ベスト！' : ''}`,
          `Endless board #${r.rank}${r.new_best ? ', new best!' : ''}`));
      }
    } catch (_) { /* 連不上就算了，下次打完再傳 */ }
  }
  function boardReader() {
    // 只讀：跟 rankFetch 一樣不呼叫 authEnsure，逛排行榜不會建立帳號
    const h = { 'Content-Type': 'application/json', apikey: NET_CFG.anonKey };
    const sess = authLoad();
    const tok = sess && sess.expires_at - Date.now() / 1000 > 60 ? sess.access_token : null;
    if (tok) h.Authorization = `Bearer ${tok}`;
    else if (/^eyJ/.test(NET_CFG.anonKey)) h.Authorization = `Bearer ${NET_CFG.anonKey}`;
    const base = `${NET_CFG.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/`;
    const call = async (fn, body) => {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 8000);
      try {
        const res = await fetch(base + fn, { method: 'POST', headers: h, body: JSON.stringify(body || {}), signal: ctl.signal });
        if (!res.ok) throw new Error(`${fn} ${res.status}`);
        return await res.json();
      } finally { clearTimeout(timer); }
    };
    return { tok, call };
  }
  async function endlessFetch() {
    if (endlessRank.loading) return;
    endlessRank.loading = true; endlessRank.error = false; endlessRank.stale = false;
    try {
      const { tok, call } = boardReader();
      const [me, top] = await Promise.all([tok ? call('endless_me').catch(() => null) : Promise.resolve(null), call('endless_board', { p_limit: 50 })]);
      endlessRank.me = me; endlessRank.top = top || [];
    } catch (_) { endlessRank.error = true; }
    endlessRank.loading = false;
    if (activeTab === 'rank' && !hubView.classList.contains('hidden')) renderHub();
  }
  // ===== 本週名台排行榜（supabase/weekly.sql）=====
  const weekRank = { me: null, top: null, last: null, loading: false, error: false, stale: true, key: '' };
  async function weeklySubmit(key, cash, secs) {
    if (!netHasServer() || !(cash > 0)) return;
    try {
      const r = await ladderRpc('weekly_submit', { p_name: ladderName(), p_week: key, p_cash: cash, p_secs: secs });
      weekRank.stale = true;
      if (r && r.rank && endDesc && run && run.week && !endModal.classList.contains('hidden')) {
        endNote(L(`本週第 ${r.rank} 名`, `今週 ${r.rank}位`, `#${r.rank} this week`));
      }
    } catch (_) { /* 連不上就算了，下次打完再傳 */ }
  }
  async function weeklyFetch() {
    if (weekRank.loading || !netHasServer()) return;
    weekRank.loading = true; weekRank.error = false; weekRank.stale = false;
    const key = weekInfo().key;
    try {
      const { tok, call } = boardReader();
      const [me, top, last] = await Promise.all([tok ? call('weekly_me').catch(() => null) : Promise.resolve(null), call('weekly_board', { p_back: 0, p_limit: 50 }), call('weekly_board', { p_back: 1, p_limit: 3 })]);
      weekRank.me = me; weekRank.top = top || []; weekRank.last = last || []; weekRank.key = key;
      weekGrantTitles(me && me.best_rank);
    } catch (_) { weekRank.error = true; }
    weekRank.loading = false;
    if (activeTab === 'rank' && rankView === 'weekly' && !hubView.classList.contains('hidden')) renderHub();
  }
  // 歷週最好的名次換頭銜；伺服器留著每週成績，換手機重裝也領得回來
  function weekGrantTitles(best) {
    if (!(best > 0)) return;
    vsCosEnsure();
    const got = VS_COS.title.filter(it => it.week && best <= it.week && !save.vsCos.owned.includes(`title:${it.id}`));
    if (!got.length) return;
    got.forEach(it => save.vsCos.owned.push(`title:${it.id}`));
    persist();
    const it = got[0], nm = L(it.zh, it.ja, it.en);
    walletToast(L(`名台番付第 ${best} 名，送你頭銜「${nm}」`, `名台番付 ${best}位、称号「${nm}」を進呈`, `Weekly Table #${best}: title "${nm}" unlocked`));
  }
  let rankView = 'ladder';
  // 整頁包成一塊，最下面那條「你的名札」才黏得住捲動區底部
  function rankPage() {
    const page = document.createElement('div');
    page.className = 'rank-page full-span-card';
    page.style.setProperty('--wood', `url(${woodTexture('light')})`);
    page.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    page.style.setProperty('--wood-beam', `url(${woodTexture('beam')})`);
    hubContent.appendChild(page);
    // 無盡千本與名台要等天下御免解鎖才有得比；只剩一頁就不放切換
    if (!featureOn('challenge')) { rankView = 'ladder'; return page; }
    const sw = document.createElement('div');
    sw.className = 'rank-switch';
    [['ladder', L('線上排位', 'オンライン', 'Versus')], ['weekly', L('本週名台', '今週の名台', 'Weekly')], ['endless', L('無盡千本', '無尽千本', 'Endless')]].forEach(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = rankView === id ? 'on' : '';
      b.setAttribute('aria-pressed', String(rankView === id));
      b.textContent = label;
      b.addEventListener('click', () => { if (rankView === id) return; sfxWoodThud(); rankView = id; renderHub(); hubContent.scrollTop = 0; });
      sw.appendChild(b);
    });
    page.appendChild(sw);
    return page;
  }
  // 名札底下位子小，一萬以上用短寫
  function rankMoney(v) {
    const n = Math.floor(Number(v) || 0);
    if (n < 10000) return `$${n.toLocaleString()}`;
    const cut = (x, u) => `$${x >= 100 ? Math.floor(x) : Math.floor(x * 10) / 10}${u}`;
    if (L('', '', 'en')) return n >= 1e9 ? cut(n / 1e9, 'B') : n >= 1e6 ? cut(n / 1e6, 'M') : cut(n / 1e3, 'K');
    return n >= 1e8 ? cut(n / 1e8, L('億', '億', '')) : cut(n / 1e4, L('萬', '万', ''));
  }
  // 直寫名字的字級：照字數縮，英數字算半格多；縮到太小就折成兩行
  function rankNameStyle(name, room, max) {
    let w = 0;
    for (const ch of String(name)) w += /[A-Z@%&]/.test(ch) ? 0.98 : ch.charCodeAt(0) < 256 ? 0.66 : 1.04;
    const two = room / w < 10.5;
    const px = Math.max(8.5, Math.min(max, room / Math.max(1, two ? w / 2 + 0.6 : w)));
    return `font-size:${px.toFixed(1)}px${two ? ';white-space:normal;word-break:break-all' : ''}`;
  }
  // 番付：前三名掛木札，第 4 名起越往下字越小；最下面黏著自己的名札
  // o = { state, rows:[{name,val,col}], rank, gap(row, 誰), lead(row), play, locked, retry, extra }
  function rankBanzuke(page, o) {
    const rows = o.rows || [], ready = o.state === 'ok';
    const isMe = i => !!(o.rank && o.rank === i + 1 && rows[i]);
    const top = document.createElement('div');
    top.className = 'bz-top';
    top.innerHTML = [1, 0, 2].map(i => {
      const r = ready ? rows[i] : null;
      const txt = r ? r.name : o.state === 'loading' ? '…' : L('空位', '空席', 'Open');
      const tag = !r && !o.locked && (ready || o.state === 'error') ? 'button' : 'div';
      return `<${tag} ${tag === 'button' ? 'type="button"' : ''} class="bz-plate p${i + 1} ${r ? '' : 'open'} ${isMe(i) ? 'me' : ''}" ${r && r.col ? `style="--tc:${r.col}"` : ''}>` +
        `<i class="bz-no">${i + 1}</i><span class="bz-wood"><b style="${rankNameStyle(txt, i ? 84 : 108, i ? 25 : 34)}">${escHtml(txt)}</b></span><em>${r ? r.val : ''}</em></${tag}>`;
    }).join('') + `<button type="button" class="bz-refresh" aria-label="${L('重新整理', '更新', 'Refresh')}" ${o.state === 'loading' || o.state === 'offline' ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.2-5.1M17.5 2.8v4.6h-4.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    top.querySelectorAll('button.bz-plate').forEach(b => b.addEventListener('click', o.state === 'error' ? o.retry : o.play));
    top.querySelector('.bz-refresh').addEventListener('click', () => { sfxWoodThud(); o.retry(); });
    page.appendChild(top);

    if (ready && rows.length > 3) {
      const paper = document.createElement('div');
      paper.className = 'bz-paper';
      // 段：4～9 六格大字、10～17 八格、之後八格小字
      [[3, 9, 'a', 6, 74, 21], [9, 17, 'b', 8, 62, 16], [17, 50, 'c', 8, 54, 13]].forEach(([from, to, cls, cols, room, max]) => {
        if (rows.length <= from) return;
        const end = Math.min(to, Math.max(rows.length, from + cols));
        let h = '';
        for (let i = from; i < end; i++) {
          const r = rows[i];
          h += r ? `<div class="bz-col ${isMe(i) ? 'me' : ''}"><i>${i + 1}</i><b style="${rankNameStyle(r.name, room, max)}">${escHtml(r.name)}</b><em>${r.val}</em></div>` : `<div class="bz-col"><i>${i + 1}</i><b></b><em></em></div>`;
        }
        paper.insertAdjacentHTML('beforeend', `<div class="bz-row ${cls}">${h}</div>`);
      });
      page.appendChild(paper);
    }
    if (o.extra) page.appendChild(o.extra);

    let main = '', sub = '', act = o.play;
    const me = o.rank || 0;
    if (o.state === 'offline') { main = L('沒有連線', '未接続', 'Offline'); act = null; }
    else if (o.state === 'error') { main = L('連不上排行', 'つながりません', 'No connection'); sub = L('再試一次', 'もう一度', 'Try again'); act = o.retry; }
    else if (o.state === 'loading') { main = L('讀取中…', '読み込み中…', 'Loading…'); act = null; }
    else if (!me) { main = L('還沒上榜', '番付外', 'Not ranked'); sub = o.locked || L('去打一場', '一戦いく', 'Play now'); if (o.locked) act = null; }
    else {
      main = L(`第 <b>${me}</b> 名`, `<b>${me}</b> 位`, `#<b>${me}</b>`);
      if (me === 1) sub = rows[1] ? o.lead(rows[1]) : L('名札掛在最上面', '一番上に掲示中', 'Top of the board');
      else {
        const near = rows[me - 2], aim = near || rows[rows.length - 1];
        if (aim) sub = o.gap(aim, near ? `<u>${escHtml(aim.name)}</u>` : L(`第 ${rows.length} 名`, `${rows.length}位`, `#${rows.length}`));
      }
      if (o.locked) act = null;
    }
    const bar = document.createElement(act ? 'button' : 'div');
    if (act) bar.type = 'button';
    bar.className = 'bz-me';
    bar.innerHTML = `<strong>${main}</strong><span>${sub}</span>${act ? '<i aria-hidden="true"></i>' : ''}`;
    if (act) bar.addEventListener('click', act);
    page.appendChild(bar);
  }
  const rankStateOf = (s, online) => !online ? 'offline' : s.error ? 'error' : !s.top ? 'loading' : 'ok';
  const rankGapText = (n, who) => L(`再 ${n}${/\d$/.test(n) ? ' ' : ''}追上${who}`, `${who}まで あと ${n}`, `${n} behind ${who}`);
  const rankTieText = who => L(`和${who}同分`, `${who}と同点`, `Tied with ${who}`);
  const rankLeadText = (n, who) => L(`領先${who} ${n}`, `${who}に ${n} 差`, `${n} ahead of ${who}`);

  // 無盡千本：一波一座鳥居，沿著山路往上
  function endlessToriiSvg(mine, best) {
    const N = Math.max(10, mine, best ? best.wave : 0), n = Math.min(36, N), W = 340, H = 214;
    const at = t => { // t 0 = 山腳、1 = 山頂
      const s = 1 - 0.8 * Math.pow(t, 0.62);
      return { x: 226 + Math.sin(t * 5.4 + 0.5) * 78 * (1 - t * 0.42), y: 206 - 168 * Math.pow(t, 0.74), s };
    };
    const tOf = w => Math.max(0, Math.min(1, (w - 1) / (N - 1)));
    const f = v => v.toFixed(1);
    const gate = (t, lit) => {
      const { x, y, s } = at(t), u = 31 * s, h = u * 1.75;
      const red = lit ? '#d8432b' : '#4a352c', dark = lit ? '#7c1a10' : '#2c1d16', cap = lit ? '#241410' : '#17100c';
      return `<g>${lit ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(u * 1.1)}" ry="${f(u * 0.22)}" fill="#ffb347" opacity="0.22"/>` : ''}` +
        `<path d="M${f(x - u * 0.72)} ${f(y)}L${f(x - u * 0.6)} ${f(y - h)}h${f(u * 0.2)}L${f(x - u * 0.5)} ${f(y)}zM${f(x + u * 0.72)} ${f(y)}L${f(x + u * 0.6)} ${f(y - h)}h${f(-u * 0.2)}L${f(x + u * 0.5)} ${f(y)}z" fill="${red}"/>` +
        `<path d="M${f(x - u * 0.8)} ${f(y - h * 0.72)}h${f(u * 1.6)}v${f(u * 0.15)}h${f(-u * 1.6)}z" fill="${dark}"/>` +
        `<path d="M${f(x - u * 1.08)} ${f(y - h - u * 0.2)}Q${f(x)} ${f(y - h + u * 0.02)} ${f(x + u * 1.08)} ${f(y - h - u * 0.2)}L${f(x + u)} ${f(y - h + u * 0.16)}Q${f(x)} ${f(y - h + u * 0.28)} ${f(x - u)} ${f(y - h + u * 0.16)}z" fill="${red}"/>` +
        `<path d="M${f(x - u * 1.14)} ${f(y - h - u * 0.32)}Q${f(x)} ${f(y - h - u * 0.08)} ${f(x + u * 1.14)} ${f(y - h - u * 0.32)}L${f(x + u * 1.08)} ${f(y - h - u * 0.16)}Q${f(x)} ${f(y - h + u * 0.06)} ${f(x - u * 1.08)} ${f(y - h - u * 0.16)}z" fill="${cap}"/></g>`;
    };
    let path = '', gates = '';
    for (let i = 0; i <= 40; i++) { const p = at(i / 40); path += `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`; }
    for (let i = n - 1; i >= 0; i--) { const t = i / (n - 1); gates += gate(t, mine > 0 && t <= tOf(mine) + 1e-6); }
    const flag = (w, text, cls) => {
      const p = at(tOf(w)), len = [...text].reduce((a, ch) => a + (ch.charCodeAt(0) < 256 ? 7.4 : 12.8), 14);
      const y = Math.max(2, p.y - 31 * p.s * 2.15 - 26), x = Math.max(len / 2 + 3, Math.min(W - len / 2 - 3, p.x));
      return `<g class="${cls}"><path d="M${f(x)} ${f(y + 19)}l-4 0l4 6l4 -6z"/><rect x="${f(x - len / 2)}" y="${f(y)}" width="${f(len)}" height="20" rx="2"/><text x="${f(x)}" y="${f(y + 14.6)}" text-anchor="middle">${escHtml(text)}</text></g>`;
    };
    const near = best && mine > 0 && Math.abs(tOf(best.wave) - tOf(mine)) < 0.16; // 兩面旗太近就只留自己的
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${path}" fill="none" stroke="#e8c98a" stroke-opacity="0.16" stroke-width="7" stroke-linecap="round"/>${gates}` +
      (best && best.wave > 0 && !near ? flag(best.wave, `${[...best.name].slice(0, 6).join('')} ${best.wave}`, 'tf-top') : '') +
      (mine > 0 ? flag(mine, `${L('你', 'あなた', 'You')} ${mine}`, 'tf-me') : '') + '</svg>';
  }
  function renderEndlessRank(page) {
    const online = netHasServer();
    if (online && endlessRank.stale && !endlessRank.loading) endlessFetch();
    const me = endlessRank.me, rows = endlessRank.top || [];
    const bestW = Math.max(save.endlessBestWave || 0, me ? me.best_wave : 0);
    const bestC = Math.max(save.endlessBestCash || 0, me ? Number(me.best_cash) : 0);
    const isTop = !!(me && me.rank === 1);
    const scene = document.createElement('div');
    scene.className = 'rk-scene rk-torii';
    scene.innerHTML = endlessToriiSvg(bestW, rows[0] && !isTop ? { name: rows[0].name, wave: rows[0].best_wave } : null) +
      `<div class="rk-fig"><b>${bestW}</b><small>${L('波', '波', bestW === 1 ? 'wave' : 'waves')}</small>${bestC > 0 ? `<em>${rankMoney(bestC)}</em>` : ''}</div>`;
    page.appendChild(scene);
    // 先比波數，同波再比營收
    const diff = r => {
      const w = Math.abs(r.best_wave - me.best_wave), c = Math.abs(Number(r.best_cash) - Number(me.best_cash));
      return w ? L(`${w} 波`, `${w} 波`, `${w} wave${w === 1 ? '' : 's'}`) : c ? rankMoney(c) : '';
    };
    rankBanzuke(page, {
      state: rankStateOf(endlessRank, online), rank: me && me.rank,
      rows: rows.map(r => ({ ...r, val: L(`${r.best_wave} 波`, `${r.best_wave}波`, `W${r.best_wave}`) })),
      gap: (r, who) => diff(r) ? rankGapText(diff(r), who) : rankTieText(who),
      lead: r => { const who = `<u>${escHtml(r.name)}</u>`; return diff(r) ? rankLeadText(diff(r), who) : rankTieText(who); },
      play: () => { sfxWoodThud(); activeTab = 'stages'; hubStageView = 'challenge'; renderHub(); },
      retry: () => { endlessRank.stale = true; renderHub(); }
    });
  }

  function renderWeekRank(page) {
    const online = netHasServer(), wk = getWeekConfig(), ws = weekState();
    const fresh = weekRank.key === wk.key; // 換週後舊名單不能當成這週的
    if (online && (weekRank.stale || (weekRank.top && !fresh)) && !weekRank.loading) weeklyFetch();
    const me = weekRank.me && weekRank.me.rank && weekRank.me.week === wk.key ? weekRank.me : null;
    const rows = fresh ? weekRank.top || [] : [];
    const best = Math.max(ws.best, me ? Number(me.cash) : 0);
    const titles = VS_COS.title.filter(t => t.week).sort((a, b) => a.week - b.week);
    const spot = t => t.week === 1 ? L('第 1 名', '1位', '#1') : L(`前 ${t.week} 名`, `${t.week}位以内`, `Top ${t.week}`);
    // 離下一條頭銜布還差多少
    const aim = [...titles].reverse().find(t => !me || me.rank > t.week);
    const gate = aim && rows[aim.week - 1], need = gate ? Math.max(0, Number(gate.cash) - (me ? Number(me.cash) : 0)) : 0;
    const chase = !online || weekRank.error || !rows.length ? ''
      : !aim ? L('守到星期一', '月曜まで守ろう', 'Hold it until Monday')
        : need > 0 ? L(`再 <b>${rankMoney(need)}</b> 進${spot(aim)}`, `あと <b>${rankMoney(need)}</b> で${spot(aim)}`, `<b>${rankMoney(need)}</b> to ${spot(aim)}`) : '';
    const scene = document.createElement('div');
    scene.className = 'rk-scene rk-week';
    scene.style.setProperty('--vista', `url('./vista_ch${wk.stage.ch || 0}.webp')`);
    scene.innerHTML = '<div class="rk-cab"><canvas width="120" height="172"></canvas></div>' +
      `<div class="rk-week-main"><strong>${escHtml(stageTitle(wk.stage))}</strong><small>${escHtml(T(wk.rule, 'name'))}・${weekLeftText(wk.endsAt)}</small>` +
      `<b class="rk-cash">${rankMoney(best)}</b>${chase ? `<p>${chase}</p>` : ''}</div>` +
      `<div class="rk-noren">${titles.map(t => `<span class="${me && me.rank <= t.week ? 'on' : ''}">${L('', '', t.en).includes(spot(t)) ? '' : `<small>${spot(t)}</small>`}<b>${escHtml(L(t.zh, t.ja, t.en))}</b></span>`).join('')}</div>`;
    page.appendChild(scene);
    const th = THEMES.find(t => t.id === save.equippedTheme) || THEMES[0], cv = scene.querySelector('canvas');
    const paint = () => drawStageMiniSchematic(cv, wk.stage, th);
    paint();
    const im = VISTA_IMAGES[wk.stage.ch];
    if (im && !im.complete) im.addEventListener('load', () => { if (cv.isConnected) paint(); }, { once: true });

    let extra = null;
    if (online && !weekRank.error && weekRank.last && weekRank.last.length) {
      extra = document.createElement('div');
      extra.className = 'bz-last';
      extra.innerHTML = `<strong>${L('上週', '先週', 'Last week')}</strong>${weekRank.last.slice(0, 3).map((r, i) => `<span><i>${i + 1}</i><b>${escHtml(r.name)}</b></span>`).join('')}`;
    }
    const diff = r => { const c = Math.abs(Number(r.cash) - Number(me.cash)); return c ? rankMoney(c) : ''; };
    rankBanzuke(page, {
      state: online && !weekRank.error && !fresh ? 'loading' : rankStateOf(weekRank, online), rank: me && me.rank, extra,
      rows: rows.map(r => ({ ...r, val: rankMoney(r.cash) })),
      gap: (r, who) => diff(r) ? rankGapText(diff(r), who) : rankTieText(who),
      lead: r => { const who = `<u>${escHtml(r.name)}</u>`; return diff(r) ? rankLeadText(diff(r), who) : rankTieText(who); },
      play: () => { sfxWoodThud(); startStage(wk.stage.id, 'weekly'); },
      retry: () => { weekRank.stale = true; renderHub(); }
    });
  }

  // 木紋貼圖（固定算式，不用亂數）：light 正面檜木、back 還沒翻過來的背面、beam 橫樑
  const woodCache = {};
  function woodTexture(kind) {
    if (woodCache[kind] !== undefined) return woodCache[kind];
    let url = '';
    try {
      const beam = kind === 'beam', W = beam ? 480 : 160, H = beam ? 60 : 320;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      const [base, dark, lite] = { light: ['#d9ab68', '#7a4716', '#f7dca6'], back: ['#5b3a22', '#24130a', '#85583a'], beam: ['#4a2a16', '#160a05', '#7d4d2b'] }[kind];
      c.fillStyle = base; c.fillRect(0, 0, W, H);
      const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
      const across = beam ? H : W, along = beam ? W : H;
      const knot = across * 0.68, knotAt = along * 0.62; // 一個節眼，木紋繞著它走
      for (let i = 0; i < across * 1.3; i++) {
        const p0 = hash(i) * across, w = 0.4 + hash(i + 300) * 1.5;
        c.strokeStyle = hash(i + 700) > 0.36 ? dark : lite;
        c.globalAlpha = 0.05 + hash(i + 900) * 0.2;
        c.lineWidth = w;
        c.beginPath();
        for (let q = 0; q <= along; q += 8) {
          const d = (q - knotAt) / 30, off = p0 - knot;
          const p = p0 + Math.sin(q * 0.012 + p0 * 0.035) * 4 + (beam ? 0 : Math.sign(off || 1) * 9 * Math.exp(-d * d) * Math.exp(-Math.abs(off) / 26));
          if (beam) c.lineTo(q, p); else c.lineTo(p, q);
        }
        c.stroke();
      }
      if (!beam) { c.globalAlpha = 0.5; c.fillStyle = dark; c.beginPath(); c.ellipse(knot, knotAt, 3.4, 8, 0, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
      url = cv.toDataURL('image/png');
    } catch (err) { url = ''; }
    return (woodCache[kind] = url);
  }

  function renderRankTab() {
    const page = rankPage();
    if (rankView === 'endless') { renderEndlessRank(page); return; }
    if (rankView === 'weekly') { renderWeekRank(page); return; }
    const online = netHasServer();
    if (online && rankState.stale && !rankState.loading) rankFetch();
    const lad = save.ladder || null;
    const me = rankState.me;
    const rating = me ? me.rating : (lad && lad.rating) || 1000;
    const games = me ? me.games : (lad && lad.games) || 0;
    const wins = me ? me.wins : (lad && lad.wins) || 0;
    const tier = ladderTier(rating);
    const ti = LADDER_TIERS.indexOf(tier);
    const next = LADDER_TIERS[ti + 1] || null;
    const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const goVersus = () => { sfxWoodThud(); activeTab = 'stages'; hubStageView = 'versus'; renderHub(); };

    // ---- 自己的位階：道場牆上的木名札 ----
    ladderGrantRewards();
    const peakTi = LADDER_TIERS.indexOf(ladderTier(Math.max((lad && lad.peak) || 0, games > 0 ? rating : 0)));
    const catShort = { crest: L('珠紋', '玉紋', 'Crest'), trail: L('拖尾', '軌跡', 'Trail'), seal: L('落款', '落款', 'Seal'), title: L('頭銜', '称号', 'Title') };
    const frac = next ? Math.max(0, Math.min(1, (rating - tier.min) / (next.min - tier.min))) : 1;
    const losses = me ? me.losses : Math.max(0, games - wins);
    const record = games > 0
      ? `<span>${L(`<b>${wins}</b> 勝 <b>${losses}</b> 敗`, `<b>${wins}</b> 勝 <b>${losses}</b> 敗`, `<b>${wins}</b>W <b>${losses}</b>L`)}</span><span>${L('勝率', '勝率', 'Win')} <b>${Math.round(wins / Math.max(1, games) * 100)}%</b></span>`
      : '';
    const mine = document.createElement('div');
    mine.className = 'dojo-me';
    mine.innerHTML =
      `<div class="dm-top"><div class="dm-plate" style="--tc:${tier.col}"><b>${L(tier.zh, tier.ja, tier.en)}</b></div>` +
      `<div class="dm-main"><strong>${esc(ladderName())}</strong>${vsTitleHtml() ? `<small>${vsTitleHtml()}</small>` : ''}` +
      `<b class="dm-rating">${rating}<small>${L('分', '', ' pts')}</small></b>` +
      `<div class="dm-bar"><i style="width:${Math.round(frac * 100)}%"></i></div>` +
      `<p>${next ? L(`再 <b>${next.min - rating}</b> 分升「${next.zh}」`, `あと <b>${next.min - rating}</b> で「${next.ja}」`, `<b>${next.min - rating}</b> more to ${next.en}`) : L('已是最高位階', '最高位です', 'Top tier reached')}</p></div></div>` +
      (record ? `<div class="dm-record">${record}</div>` : '') +
      `<div class="dm-rail">${LADDER_TIERS.map((t, i) => `<button type="button" class="dm-tag ${i <= ti ? 'up' : ''} ${i === ti ? 'cur' : ''}" style="--tc:${t.col}" data-i="${i}" aria-label="${L(t.zh, t.ja, t.en)} ${t.min}"><b>${L(t.zh, t.ja, ['N', 'III', 'II', 'I', 'M', 'GM', 'B'][i])}</b></button>`).join('')}</div>` +
      `<div class="dm-perk"></div>`;
    const pickTag = i => {
      const t = LADDER_TIERS[i], gifts = ladderTierGifts(i), got = games > 0 && i <= peakTi;
      mine.querySelectorAll('.dm-tag').forEach((el, j) => el.classList.toggle('pick', i === j));
      mine.querySelector('.dm-perk').innerHTML =
        `<b>${L(t.zh, t.ja, t.en)}</b><span>${t.min}${L(' 分', '', ' pts')}</span>` +
        `<span class="dm-fee">${LADDER_FEES[i] ? `${uiIcon('ingot')}${LADDER_FEES[i]}${L('／場', '／戦', '/match')}` : L('免入場費', '入場無料', 'Free entry')}</span>` +
        (gifts.length ? `<em class="${got ? 'got' : ''}">${gifts.map(g => `${catShort[g.cat]}「${esc(L(g.it.zh, g.it.ja, g.it.en))}」`).join(' ')}${got ? ' ✓' : ''}</em>` : '');
    };
    mine.querySelectorAll('.dm-tag').forEach(el => el.addEventListener('click', () => { sfxWoodThud(); pickTag(+el.dataset.i); }));
    pickTag(next ? ti + 1 : ti);
    page.appendChild(mine);

    // ---- 前 50 名：番付 ----
    const pts = n => L(`${n} 分`, `${n}`, `${n} pts`);
    const unlockAt = FEATURES.find(f => f.id === 'versus').at;
    rankBanzuke(page, {
      state: rankStateOf(rankState, online), rank: me && me.rank,
      rows: (rankState.top || []).map(r => ({ ...r, val: r.rating, col: ladderTier(r.rating).col })),
      gap: (r, who) => r.rating > rating ? rankGapText(pts(r.rating - rating), who) : rankTieText(who),
      lead: r => { const who = `<u>${escHtml(r.name)}</u>`; return rating > r.rating ? rankLeadText(pts(rating - r.rating), who) : rankTieText(who); },
      play: goVersus, locked: featureOn('versus') ? '' : L(`打過第 ${unlockAt} 關開放`, `第${unlockAt}面クリアで開放`, `Clear stage ${unlockAt} first`),
      retry: () => { rankState.stale = true; renderHub(); }
    });
  }

  // ===== 天下御免／對戰道場：圖示磚＋下拉細節面板 =====
  // 磚塊只放圖示、標題、一行短句、狀態章；細節和按鈕收進面板，長規則再收進「規則」摺疊
  function drawModeIcon(cv, id) {
    const c = cv.getContext('2d');
    const s = cv.width / 48;
    c.setTransform(s, 0, 0, s, 0, 0);
    c.clearRect(0, 0, 48, 48);
    c.lineWidth = 2.4;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = INK;
    const RED = '#a82b24', GOLD = '#c9973b', PAPER = '#fff8ea', JADE = '#1c5e48', BLUE = '#24508f';
    const fillStroke = () => { c.fill(); c.stroke(); };
    const text = (t, x, y, sz, col) => { c.fillStyle = col; c.font = `900 ${sz}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
    c.beginPath();
    if (id === 'daily') {
      c.fillStyle = PAPER; c.rect(8, 11, 32, 30); fillStroke();
      c.beginPath(); c.fillStyle = RED; c.rect(8, 11, 32, 8); fillStroke();
      c.beginPath(); c.moveTo(16, 7); c.lineTo(16, 14); c.moveTo(32, 7); c.lineTo(32, 14); c.stroke();
      c.beginPath(); c.strokeStyle = RED; c.lineWidth = 2.2; c.arc(24, 30, 7, 0, Math.PI * 2); c.stroke();
      text('日', 24, 30.5, 9, RED);
    } else if (id === 'weekly') {
      // 掛著金牌的彈珠台
      c.fillStyle = JADE; c.rect(9, 6, 30, 36); fillStroke();
      c.beginPath(); c.fillStyle = PAPER; c.arc(24, 22, 11, Math.PI, 0); c.lineTo(35, 36); c.lineTo(13, 36); c.closePath(); fillStroke();
      c.fillStyle = INK; [[19, 20], [29, 20], [24, 26], [18, 30], [30, 30]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.5, 0, Math.PI * 2); c.fill(); });
      c.beginPath(); c.fillStyle = GOLD; c.arc(37, 37, 8, 0, Math.PI * 2); fillStroke();
      text('週', 37, 37.5, 9, INK);
    } else if (id === 'endless') {
      c.fillStyle = RED;
      c.moveTo(4, 12); c.quadraticCurveTo(24, 7, 44, 12); c.lineTo(42, 17); c.quadraticCurveTo(24, 13, 6, 17); c.closePath(); fillStroke();
      c.beginPath(); c.rect(9, 21, 30, 4); fillStroke();
      c.beginPath(); c.rect(13, 17, 5, 26); fillStroke();
      c.beginPath(); c.rect(30, 17, 5, 26); fillStroke();
    } else if (id === 'bot') {
      c.fillStyle = PAPER; c.arc(24, 27, 13, 0, Math.PI * 2); fillStroke();
      c.beginPath(); c.fillStyle = RED; c.rect(11, 17, 26, 6); fillStroke();
      c.beginPath(); c.moveTo(37, 20); c.lineTo(44, 14); c.moveTo(37, 20); c.lineTo(45, 23); c.strokeStyle = RED; c.lineWidth = 3; c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(18, 28); c.lineTo(21, 28); c.moveTo(27, 28); c.lineTo(30, 28); c.moveTo(20, 34); c.quadraticCurveTo(24, 37, 28, 34); c.stroke();
    } else if (id === 'local') {
      [[15, RED], [33, BLUE]].forEach(([x, col]) => {
        c.beginPath(); c.fillStyle = PAPER; c.rect(x - 2, 20, 4, 18); fillStroke();
        c.beginPath(); c.fillStyle = INK; c.rect(x - 6, 37, 12, 5); fillStroke();
        c.beginPath(); c.fillStyle = col; c.arc(x, 13, 7, 0, Math.PI * 2); fillStroke();
      });
    } else if (id === 'friends') {
      // 兩個人並肩（紅、藍）
      [[17, RED], [31, BLUE]].forEach(([x, col]) => {
        c.beginPath(); c.fillStyle = PAPER; c.arc(x, 17, 6.5, 0, Math.PI * 2); fillStroke();
        c.beginPath(); c.fillStyle = col; c.moveTo(x - 11, 41); c.quadraticCurveTo(x - 11, 27, x, 27); c.quadraticCurveTo(x + 11, 27, x + 11, 41); c.closePath(); fillStroke();
      });
    } else if (id === 'online') {
      c.fillStyle = JADE; c.arc(24, 26, 5, 0, Math.PI * 2); fillStroke();
      c.strokeStyle = JADE; c.lineWidth = 3;
      [10, 17].forEach(r => {
        c.beginPath(); c.arc(24, 26, r, -Math.PI * 0.8, -Math.PI * 0.2); c.stroke();
        c.beginPath(); c.arc(24, 26, r, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
      });
    } else if (id === 'ladder') {
      c.fillStyle = PAPER; c.rect(5, 26, 12, 16); fillStroke();
      c.beginPath(); c.fillStyle = GOLD; c.rect(18, 14, 12, 28); fillStroke();
      c.beginPath(); c.fillStyle = PAPER; c.rect(31, 31, 12, 11); fillStroke();
      text('1', 24, 23, 11, INK); text('2', 11, 33, 9, INK); text('3', 37, 36.5, 8, INK);
    } else if (id === 'ingot' || id === 'ingot2' || id === 'ingot3') {
      // 一條／一疊三條／一堆六條，和右上角的金錠同一個畫法
      const bars = id === 'ingot' ? [[24, 36, 36]]
        : id === 'ingot2' ? [[14, 42, 20], [34, 42, 20], [24, 31, 20]]
          : [[10, 44, 14], [24, 44, 14], [38, 44, 14], [17, 36, 14], [31, 36, 14], [24, 28, 14]];
      c.lineWidth = id === 'ingot' ? 2.4 : 1.8;
      bars.forEach(([x, y, w]) => drawIngotBar(c, x, y, w));
    } else if (id === 'koban' || id === 'koban2' || id === 'koban3') {
      // 御用金：一枚／兩枚交疊／三枚扇開
      c.lineWidth = 2;
      const coins = id === 'koban' ? [[24, 25, 24, 0]]
        : id === 'koban2' ? [[17, 26, 20, -0.22], [31, 25, 20, 0.18]]
          : [[12, 28, 17, -0.4], [36, 28, 17, 0.4], [24, 24, 19, 0]];
      coins.forEach(([x, y, w, a]) => { c.save(); c.translate(x, y); c.rotate(a); drawKoban(c, 0, 0, w); c.restore(); });
    } else if (id === 'starter') {
      c.fillStyle = RED; c.rect(9, 20, 30, 22); fillStroke();
      c.beginPath(); c.rect(7, 14, 34, 7); fillStroke();
      c.beginPath(); c.fillStyle = GOLD; c.rect(21, 14, 6, 28); fillStroke();
      c.beginPath(); c.moveTo(24, 14); c.quadraticCurveTo(14, 2, 12, 12); c.closePath(); c.moveTo(24, 14); c.quadraticCurveTo(34, 2, 36, 12); c.closePath(); fillStroke();
    } else if (id === 'monthly') {
      c.fillStyle = PAPER; c.rect(8, 11, 32, 30); fillStroke();
      c.beginPath(); c.fillStyle = JADE; c.rect(8, 11, 32, 8); fillStroke();
      text('30', 24, 31, 13, INK);
    } else if (id === 'member') {
      c.fillStyle = INK; c.moveTo(4, 20); c.lineTo(24, 7); c.lineTo(44, 20); c.closePath(); fillStroke();
      c.beginPath(); c.fillStyle = PAPER; c.rect(10, 20, 28, 21); fillStroke();
      text('道', 24, 31, 15, RED);
    } else if (id === 'charm') {
      c.strokeStyle = GOLD; c.lineWidth = 2.4; c.arc(24, 9, 5, Math.PI, 0); c.stroke();
      c.strokeStyle = INK; c.beginPath(); c.fillStyle = RED;
      c.moveTo(14, 14); c.lineTo(34, 14); c.lineTo(34, 42); c.lineTo(14, 42); c.closePath(); fillStroke();
      c.beginPath(); c.fillStyle = PAPER; c.rect(19, 20, 10, 16); fillStroke();
      text('守', 24, 28.5, 9, RED);
    } else if (typeof id === 'string' && id.startsWith('seal:')) {
      // 朱印字樣（新開放說明卡用）
      c.fillStyle = PAPER; c.arc(24, 24, 17, 0, Math.PI * 2); fillStroke();
      c.beginPath(); c.strokeStyle = RED; c.lineWidth = 2; c.arc(24, 24, 13, 0, Math.PI * 2); c.stroke();
      text(id.slice(5), 24, 25, 15, RED);
    } else if (id === 'pass') {
      c.fillStyle = PAPER; c.rect(10, 12, 28, 26); fillStroke();
      c.beginPath(); c.fillStyle = GOLD; c.rect(6, 9, 4, 32); fillStroke();
      c.beginPath(); c.rect(38, 9, 4, 32); fillStroke();
      c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath();
      [19, 25, 31].forEach(y => { c.moveTo(15, y); c.lineTo(33, y); }); c.stroke();
    } else if (id === 'piggy') {
      c.fillStyle = '#8a6a46'; c.ellipse(24, 31, 15, 12, 0, 0, Math.PI * 2); fillStroke();
      c.beginPath(); c.fillStyle = INK; c.rect(19, 18, 10, 3); fillStroke();
      c.beginPath(); c.fillStyle = GOLD; c.arc(24, 10, 6, 0, Math.PI * 2); fillStroke();
      text('両', 24, 32, 11, '#f5dc8c');
    } else if (id === 'account') {
      c.fillStyle = PAPER; c.arc(20, 16, 8, 0, Math.PI * 2); fillStroke();
      c.beginPath(); c.moveTo(5, 42); c.quadraticCurveTo(6, 26, 20, 26); c.quadraticCurveTo(34, 26, 35, 42); c.closePath(); fillStroke();
      c.beginPath(); c.fillStyle = GOLD; c.arc(36, 30, 5, 0, Math.PI * 2); fillStroke();
      c.beginPath(); c.lineWidth = 3; c.strokeStyle = GOLD; c.moveTo(36, 35); c.lineTo(36, 45); c.moveTo(36, 41); c.lineTo(40, 41); c.stroke();
    } else {
      c.fillStyle = PAPER; c.arc(24, 24, 16, 0, Math.PI * 2); fillStroke();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  // 入口牌圖示：跟主頁、頁籤同一套單色剪影（同機雙人＝兩支拉桿、排位＝頒獎台）；沒有剪影的才用彩色小圖
  const TILE_SIL = { local: 'versus', ladder: 'rank' };
  function drawTileIcon(cv, id) {
    const sil = TILE_SIL[id] || id;
    if (typeof sil !== 'string' || !UI_ICONS[sil]) { drawModeIcon(cv, id); return; }
    const c = cv.getContext('2d'), w = cv.width, pad = w * 0.1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w);
    c.drawImage(uiIconCanvas(sil, INK), pad, pad, w - pad * 2, w - pad * 2);
  }
  const escHtml = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  // tile: { icon, title, tag, badge, jade, dim, sheet() → { info, rules, buttons: [{ label, sub, cls, disabled, onClick }] } }
  // 模式入口：一面木架，每個模式掛一塊木牌
  function appendModeTiles(tiles) {
    const rack = document.createElement('div');
    rack.className = 'mode-rack full-span-card';
    setWood(rack);
    rack.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    tiles.forEach(t => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `mode-plaque${t.dim ? ' dim' : ''}${t.wide ? ' wide' : ''}`;
      el.innerHTML = `<canvas width="144" height="144"></canvas>
        <b>${escHtml(t.title)}</b><small>${t.tagHtml ? (t.tag || '') : escHtml(t.tag || '')}</small>
        ${t.badge ? `<em class="${t.jade ? 'jade' : ''}">${escHtml(t.badge)}</em>` : ''}`;
      drawTileIcon(el.querySelector('canvas'), t.icon);
      el.addEventListener('click', () => (t.open ? t.open() : openModeSheet(t)));
      rack.appendChild(el);
    });
    hubContent.appendChild(rack);
  }
  function appendModeHeading(text) {
    const h = document.createElement('div');
    h.className = 'mode-heading';
    h.textContent = text;
    hubContent.appendChild(h);
  }
  // 彈窗左上角的「‹ 返回」：捲到哪裡都看得到，等同按最下面的關閉
  function modalBackText() { return L('‹ 返回', '‹ 戻る', '‹ Back'); }
  function addModalBack(modal, onBack) {
    const card = modal && modal.querySelector('.modal-card');
    if (!card) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'modal-back'; b.textContent = modalBackText();
    b.addEventListener('click', () => { sfxWoodThud(); onBack(); });
    card.prepend(b);
  }
  let modeSheetEl = null;
  function closeModeSheet() { if (modeSheetEl) modeSheetEl.classList.add('hidden'); }
  let modeSheetTile = null;
  // 掛招牌＋一張紙。sheet() 可給：
  // lead 大字一句、facts [[項目, 內容]]、relics [緣起物 id]、goals 三段目標、info 其他行、rules 摺疊、
  // tags 木札按鈕（挑師傅）、deals 兌換台、buttons 一般按鈕、noBack 不放返回鈕
  function openModeSheet(t) {
    modeSheetTile = t;
    if (!modeSheetEl) {
      modeSheetEl = document.createElement('div');
      modeSheetEl.className = 'modal show-modal mode-sheet hidden';
      modeSheetEl.innerHTML = '<div class="show-tray fit"><h2 class="draft-sign"></h2><div class="ms-body"></div><div class="show-actions"></div></div>';
      vsModal.parentNode.appendChild(modeSheetEl);
      setWood(modeSheetEl);
      modeSheetEl.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
      modeSheetEl.addEventListener('click', e => { if (e.target === modeSheetEl) closeModeSheet(); });
    }
    const d = t.sheet();
    modeSheetEl.querySelector('h2').textContent = t.title;
    const info = (d.info || []).slice();
    const badge = d.badge != null ? d.badge : t.badge;
    const lead = d.lead != null ? d.lead : d.story || d.facts || d.deals ? '' : info.shift() || '';
    const body = modeSheetEl.querySelector('.ms-body');
    body.innerHTML = d.deals ? xchBoardHtml(d.deals) : `<div class="show-paper ms-paper">
        <div class="ms-top"><canvas width="216" height="216"></canvas><div>${badge ? `<b class="ms-badge${t.jade ? ' jade' : ''}">${escHtml(badge)}</b>` : ''}${lead ? `<div class="ms-lead">${lead}</div>` : ''}${d.story ? `<div class="ms-lead ms-story">${escHtml(d.story)}</div>` : ''}</div></div>
        ${d.facts ? `<dl class="ms-facts">${d.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''}
        ${d.relics ? `<div class="ms-relics">${d.relics.map(id => `<span><canvas width="144" height="144" data-relic="${id}"></canvas><b>${escHtml(T(RELICS.find(r => r.id === id), 'name'))}</b></span>`).join('')}</div>` : ''}
        ${d.goals ? `<div class="ms-goals">${d.goals}</div>` : ''}
        ${info.length ? `<div class="ms-lines">${info.map(x => `<div>${x}</div>`).join('')}</div>` : ''}
        ${d.rules ? `<details class="ms-rules"><summary>${L('規則', 'ルール', 'Rules')}</summary>${tipsHtml(d.rules)}</details>` : ''}
      </div>${d.tags ? '<div class="ms-tags"></div>' : ''}`;
    const hc = body.querySelector('.ms-top canvas');
    if (hc) { if (t.draw) t.draw(hc); else drawTileIcon(hc, t.icon); } // t.draw：自己畫圖示（儲值回饋用）
    body.querySelectorAll('[data-relic]').forEach(cv => drawRelicIcon(cv.getContext('2d'), cv.dataset.relic, 72, 72, 56));
    const bind = (btn, b) => {
      btn.type = 'button';
      btn.disabled = !!b.disabled;
      if (!b.disabled && b.onClick) btn.addEventListener('click', () => { closeModeSheet(); b.onClick(); });
    };
    (d.deals || []).forEach((b, i) => bind(body.querySelectorAll('.xch-row')[i], b));
    (d.tags || []).forEach(b => {
      const btn = document.createElement('button');
      btn.className = 'wood-tag';
      btn.innerHTML = `${escHtml(b.label)}<small>${b.disabled ? uiIcon('lock') : ''}${escHtml(b.sub || '')}</small>`;
      bind(btn, b);
      body.querySelector('.ms-tags').appendChild(btn);
    });
    const row = modeSheetEl.querySelector('.show-actions'), list = d.buttons || [];
    row.innerHTML = '';
    row.classList.toggle('stack', list.length > (d.noBack ? 2 : 1));
    const add = (b, cls) => {
      const btn = document.createElement('button');
      btn.className = `show-btn ${cls}`;
      btn.innerHTML = `<span>${escHtml(b.label)}${b.sub ? `<small>${escHtml(b.sub)}</small>` : ''}</span>`;
      bind(btn, b);
      row.appendChild(btn);
      return btn;
    };
    const back = () => { add({ label: L('返回', '戻る', 'Back'), onClick: sfxWoodThud }, 'ghost').dataset.esc = ''; };
    if (!d.noBack && list.length < 2) back();
    list.forEach(b => add(b, b.cls === 'secondary' ? 'ghost' : ''));
    if (!d.noBack && list.length > 1) back();
    if (d.noBack && row.firstChild) row.firstChild.dataset.esc = '';
    modeSheetEl.classList.remove('hidden');
    body.scrollTop = 0;
  }
  function goShop() { closeModeSheet(); activeTab = 'shop'; shopView = 'store'; renderHub(); }

  function renderModeView(view) {
    if (view === 'challenge') {
      const vistaInfo = CHAPTER_VISTA_INFO[CAMPAIGN_CHAPTERS] || CHAPTER_VISTA_INFO[0];
      const vistaCard = document.createElement('div');
      vistaCard.className = 'chapter-vista-card';
      vistaCard.innerHTML = `
        <div class="vista-inner">
          <img class="vista-art-img" src="./vista_challenge.webp" alt="" />
          <canvas class="vista-fx-cv" width="400" height="106"></canvas>
          <div class="vista-caption-bar">
            <span>${L(vistaInfo.zh, vistaInfo.ja, vistaInfo.en)}</span>
            <small>${L(vistaInfo.subZh, vistaInfo.subJa, vistaInfo.subEn)}</small>
          </div>
        </div>
      `;
      startRegionVistaFx(vistaCard.querySelector('.vista-fx-cv'), 10, './vista_challenge.webp');
      hubContent.appendChild(vistaCard);
      const dc = getDailyConfig();
      const dailyDone = save.dailyClearedDate === dc.today;
      const dailyBest = save.dailyBest[dc.today] || 0;
      const wk = getWeekConfig(), ws = weekState();
      const eFee = endlessEntryFee();
      const eCan = save.gems >= eFee;
      appendModeTiles([
        {
          icon: 'weekly', wide: true, title: L('本週名台', '今週の名台', 'Weekly Table'),
          // 每一段各自不斷行，窄螢幕只會在「・」處換行，不會把規則名稱拆成兩半
          tag: [stageTitle(wk.stage), T(wk.rule, 'name'), weekLeftText(wk.endsAt)].map(x => `<span class="nb">${escHtml(x)}</span>`).join('・'),
          tagHtml: true,
          badge: ws.got >= 3 ? L('滿貫', '満貫', 'ALL') : `+${WEEK_REWARDS[ws.got]}`, jade: ws.got >= 3,
          sheet: () => ({
            badge: weekLeftText(wk.endsAt), lead: escHtml(T(wk.rule, 'desc')),
            facts: [
              [L('盤面', '盤面', 'Board'), escHtml(stageTitle(wk.stage))],
              [L('彈珠', '玉', 'Marble'), escHtml(T(wk.marble, 'name'))],
              [L('最高', '最高', 'Best'), `$${ws.best.toLocaleString()}`]
            ],
            relics: wk.relics,
            goals: wk.tiers.map((t, i) => `<span class="${i < ws.got ? 'done' : ''}"><b>$${t.toLocaleString()}</b><small>${i < ws.got ? L('已領', '受取済', 'Claimed') : `<i class="pu ingot"></i>+${WEEK_REWARDS[i]}`}</small></span>`).join(''),
            rules: L('免入場費，不限次數\n固定打五波，比總營收\n盤面、彈珠、改造人人相同；自己的強化、御守、名物不算\n三段目標，每週各領一次金錠\n星期一零點（台灣時間）換台，前 10 名有頭銜', '入場料なし、回数制限なし\n5波固定、合計売上で勝負\n盤面・玉・改造は全員同じ。自分の強化・御守・名物は無効\n目標3段、毎週1回ずつ受取\n月曜0時（台湾時間）に更新、上位10名に称号', 'Free entry, unlimited tries\nAlways five waves; total cash is your score\nSame board, marble and upgrades for all; your own boosts do not apply\nThree goals, each pays once a week\nResets Monday 00:00 Taiwan time; top 10 earn titles'),
            buttons: [
              { label: L('開打', '挑戦する', 'Play'), onClick: () => startStage(wk.stage.id, 'weekly') },
              { label: L('看排行', '番付を見る', 'Ranking'), cls: 'secondary', onClick: () => { activeTab = 'rank'; rankView = 'weekly'; renderHub(); } }
            ]
          })
        },
        {
          icon: 'daily', title: L('每日番付', '本日の番付', 'Daily'),
          tag: dailyDone ? L(`今日最高 $${dailyBest}`, `本日最高 $${dailyBest}`, `Best $${dailyBest}`) : L('每天換一張台', '毎日一盤', 'New board daily'),
          badge: dailyDone ? L('濟', '済', 'OK') : '+140', jade: dailyDone,
          sheet: () => ({
            badge: '', lead: dailyDone ? L('今天打通了', '本日クリア済み', 'Cleared today') : L('第一次打通 +140 金錠', '初クリアで金塊 +140', 'First clear: +140 ingots'),
            facts: [
              [L('盤面', '盤面', 'Board'), escHtml(stageTitle(dc.stage))],
              [L('彈珠', '玉', 'Marble'), escHtml(T(dc.marble, 'name'))],
              [L('最高', '最高', 'Best'), `$${dailyBest.toLocaleString()}`]
            ],
            relics: dc.relics,
            rules: L('每天換盤面、彈珠和緣起物\n第一次過關 +140 金錠\n可以重打刷最高分', '毎日、盤面・玉・縁起物が変わる\n初回クリアで金塊 +140\n何度でも最高点に挑戦可', 'New board, marble and relics daily\nFirst clear: +140 ingots\nReplay for a high score'),
            buttons: [{ label: dailyDone ? L('再打一次', '再挑戦', 'Play Again') : L('開始挑戰', '挑戦する', 'Play Daily'), onClick: () => startStage(dc.stage.id, 'daily') }]
          })
        },
        {
          icon: 'endless', title: L('無盡千本', '無尽千本', 'Endless'),
          tag: L(`最高 ${save.endlessBestWave} 波`, `最高 ${save.endlessBestWave} 波`, `Best W${save.endlessBestWave}`),
          sheet: () => ({
            lead: L('每過 1 波 +20 金錠', '1波ごとに金塊 +20', '+20 ingots per wave'),
            facts: [
              [L('最高', '最高', 'Best'), `${save.endlessBestWave} ${L('波', '波', 'waves')}・$${save.endlessBestCash.toLocaleString()}`],
              [L('入場', '入場料', 'Entry'), `<i class="pu ingot"></i>${eFee}`]
            ].concat(RELICS.filter(r => !relicUnlocked(r)).map(r => [L(`第 ${r.unlockWave} 波`, `${r.unlockWave}波`, `Wave ${r.unlockWave}`), L(`拿到「${r.name}」`, `「${r.nameJa}」解放`, `Unlocks ${r.nameEn}`)])),
            rules: L('無限波次：每 3 波換盤面並加贈緣起物，每 4 波出現首領詞綴。', '無限ウェーブ：3波ごとに盤面変更と縁起物、4波ごとにボス規則。', 'Infinite waves: new board and relic every 3 waves, boss rule every 4.'),
            buttons: eCan
              ? [{ label: L('進入無盡挑戰', '無尽に挑む', 'Enter Endless'), onClick: () => startStage(0, 'endless') }]
              : [{ label: L(`金錠不足（需 ${eFee}）`, `金塊不足（${eFee}）`, `Need ${eFee}`), disabled: true, cls: 'secondary' }, { label: L('去兌換', '両替所へ', 'Get Ingots'), onClick: goShop }]
          })
        }
      ]);
      return;
    }
    // 對戰道場（東北）
    const dojoCard = document.createElement('div');
    dojoCard.className = 'chapter-vista-card dojo-story-card';
    dojoCard.innerHTML = `
      <div class="vista-inner">
        <img class="vista-art-img" src="./vista_dojo.webp" alt="" />
        <canvas class="vista-fx-cv" width="400" height="106"></canvas>
        <div class="vista-caption-bar">
          <span>${L(MODE_STORY.dojo.title, MODE_STORY.dojo.titleJa, MODE_STORY.dojo.titleEn)}</span>
          <small>${L(MODE_STORY.dojo.sub, MODE_STORY.dojo.subJa, MODE_STORY.dojo.subEn)}</small>
        </div>
      </div>
    `;
    startRegionVistaFx(dojoCard.querySelector('.vista-fx-cv'), 5, './vista_dojo.webp');
    hubContent.appendChild(dojoCard);
    const bw = save.vsBotWins || {};
    const totalBotWins = Object.values(bw).reduce((a, b) => a + (b || 0), 0);
    const netOk = netAvailable();
    const vsRules = L('三回合兩勝，比每回合營收\n每回合有一個事件，雙方都受影響\n流程：選彈珠 → 輪流挑零件 → 輪流擺 → 同時發射\n每顆珠限時 5 秒\n撞到對手零件要付過路費\n用 3 顆不同的珠撞到，就把它搶過來\n零件放虛線圈的洞，拉桿停在金色區就會打中：營收 x1.15～1.35',
      '3回戦2本先取、各回の売上で勝負\n毎回イベント1つ、両者に適用\n玉選び → ドラフト → 交互に配置 → 同時発射\n1球5秒以内\n相手の部品に当たると通行料\n別々の玉で3回当てると奪取\n点線の穴に置き、金色ゾーンで離すと命中：x1.15〜1.35',
      'Best of 3, highest cash wins each round\nOne shared event per round\nPick a marble → draft parts → place in turn → fire together\n5 seconds per ball\nHitting a rival part costs a toll\nHit it with 3 different balls to steal it\nPlace parts in dashed holes and release in gold to hit them: x1.15-1.35');
    const tiles = [
      {
        icon: 'bot', title: L('店內師傅', '店の師匠', 'House Masters'),
        tag: L('一個人練對戰', '一人で対戦練習', 'Practice solo'),
        badge: totalBotWins ? L(`勝 ${totalBotWins}`, `${totalBotWins}勝`, `${totalBotWins} W`) : '',
        sheet: () => ({
          lead: L('挑一位師傅', '師匠を選ぶ', 'Pick a master'),
          rules: L('見習：常漏放零件，適合熟悉規則\n熟手：會挑好零件\n名人：把零件放在最熱的孔\n師範：幾乎拉拉正中，贏名人一場後開放', '見習い・熟練・名人・師範の順に強くなります。師範は名人に1勝で解放。', 'Apprentice → Journeyman → Master → Grandmaster (beat the Master to unlock).'),
          tags: Object.keys(VS_BOT_LEVELS).map(k => ({
            label: L(VS_BOT_LEVELS[k].zh, VS_BOT_LEVELS[k].ja, VS_BOT_LEVELS[k].en),
            sub: vsBotUnlocked(k) ? L(`勝 ${bw[k] || 0}`, `${bw[k] || 0}勝`, `${bw[k] || 0} wins`) : L('先贏名人', '名人に1勝', 'Beat Master'),
            cls: k === 'skilled' ? 'primary' : 'secondary',
            disabled: !vsBotUnlocked(k),
            onClick: () => startVersus(null, null, k, [vsMyLoadout(), []], [vsMySouls(), {}])
          }))
        })
      },
      {
        icon: 'local', title: L('同機雙人', '二人対戦', 'Local Versus'),
        tag: L('一台機台兩人搶孔', '一台を二人で', 'Two players, one cabinet'),
        sheet: () => ({
          lead: L('各按自己那邊的拉桿', '自分の側のレバーを引く', 'Each pulls their own lever'),
          rules: vsRules + L('\n鍵盤：紅 F／藍 J', '\nキーボード：赤F／青J', '\nKeyboard: Red F / Blue J'),
          buttons: [{ label: L('開始對戰', '対戦開始', 'Start'), onClick: () => startVersus(null, null, null, null, [vsMySouls(), vsMySouls()]) }]
        })
      },
      {
        icon: 'online', title: L('線上對戰', 'オンライン', 'Online'),
        tag: L('房號找朋友對打', '部屋番号で友達と', 'Room code with a friend'),
        badge: netOk ? '' : L('準備中', '準備中', 'Soon'), dim: !netOk,
        sheet: () => ({
          lead: L('把四位數房號給朋友', '4桁の部屋番号を友達に', 'Share a 4-digit room code'),
          rules: vsRules,
          buttons: [netOk && !ladderCanPayFee()
            ? { label: L(`金錠不足（入場費 ${ladderMyFee()} 錠）`, `金塊不足（入場料 ${ladderMyFee()}）`, `Need ${ladderMyFee()} ingots to enter`), disabled: true, cls: 'secondary' }
            : netOk
            ? { label: L('開房／加入', '部屋を作る／参加', 'Host / Join'), sub: ladderMyFee() ? (ladderFeeByKoban(ladderMyFee()) ? L(`排位入場費 ${feeInKoban(ladderMyFee())} 御用金`, `入場料 御用金 ${feeInKoban(ladderMyFee())}`, `Entry fee ${feeInKoban(ladderMyFee())} Koban`) : L(`排位入場費 ${ladderMyFee()} 錠`, `入場料 ${ladderMyFee()}`, `Entry fee ${ladderMyFee()}`)) : '', onClick: () => netShow('menu') }
            : { label: L('連線伺服器尚未設定', 'サーバー未設定', 'Server not configured'), disabled: true, cls: 'secondary' }]
            .concat(netOk && walletOn() && ladderMyFee() > 0 ? [{
              label: ladderFeeKoban() ? L('入場費改回金錠付', '入場料を金塊に戻す', 'Pay fees with ingots') : L('入場費改用御用金付', '入場料を御用金で払う', 'Pay fees with Koban'), cls: 'secondary',
              onClick: () => { save.feeKoban = !save.feeKoban; persist(); sfxWoodThud(); if (modeSheetTile) openModeSheet(modeSheetTile); }
            }] : [])
        })
      }
    ];
    if (netHasServer()) {
      const lad = save.ladder && save.ladder.id ? save.ladder : null;
      const ranked = lad && lad.games > 0;
      tiles.push({
        icon: 'ladder', title: L('排位賽', 'オンライン番付', 'Ranking'),
        tag: ranked ? L(`${lad.rating} 分・${lad.wins}/${lad.games} 勝`, `${lad.rating}・${lad.wins}/${lad.games}勝`, `${lad.rating} · ${lad.wins}/${lad.games} W`) : L('打一場線上對戰上榜', '1戦で番付入り', 'Play online to rank'),
        badge: ranked ? ladderTierName(lad.rating) : L('未上榜', '未登録', 'Unranked'), jade: true,
        sheet: () => ({
          lead: ranked ? L(`${lad.rating} 分`, `${lad.rating} 点`, `${lad.rating} pts`) : L('打一場線上對戰就上榜', 'オンライン対戦1戦で番付入り', 'Play one online match to get ranked'),
          facts: ranked ? [[L('戰績', '戦績', 'Record'), L(`${lad.games} 場 ${lad.wins} 勝`, `${lad.games}戦 ${lad.wins}勝`, `${lad.wins} of ${lad.games} won`)]] : null,
          rules: L(`贏加分、輸扣分\n階級：見習 → 三等 → 二等 → 一等 → 名人 → 達人 → 番長\n二等起每場要入場費（${LADDER_FEES.filter(x => x).join('／')} 錠）\n一等起，升階送專屬珠紋與落款`, '勝てば加点、負ければ減点。', 'Win to gain, lose to drop. Tiers rise with rating.'),
          buttons: [{ label: L('看排行榜', '番付を見る', 'View Ranking'), cls: 'secondary', onClick: () => { activeTab = 'rank'; rankView = 'ladder'; renderHub(); } }]
        })
      });
      tiles.push({ icon: 'friends', title: L('好友名冊', '友達名簿', 'Friends'), tag: L('加好友・看誰開房', '友達・部屋', 'Add · join rooms'), open: () => openFriends() });
    }
    appendModeTiles(tiles);
    hubContent.appendChild(buildCharmPouch());
  }

  // ===== 對戰道場：御守袋（解鎖的自動帶上，點一下關掉／再帶上）=====
  function buildCharmPouch() {
    const st = vsCharmState();
    const testMode = walletTest();
    const card = document.createElement('div');
    card.className = 'omamori-bag full-span-card';
    const onIds = vsMyCharmIds();
    card.innerHTML = `<div class="bag-neck" aria-hidden="true"></div>
      <div class="bag-head"><b>${L('御守袋', '御守袋', 'Charm Pouch')}</b><span>${L(`帶 ${onIds.length} 個`, `${onIds.length} 個`, `${onIds.length} on`)}</span></div>
      <div class="bag-grid"></div>
      ${testMode && st.unlocked.length ? `<button type="button" class="bag-reset">${L('全部重設', 'リセット', 'Reset')}</button>` : ''}`;
    const grid = card.querySelector('.bag-grid');
    Object.keys(VS_CHARMS).forEach(id => {
      const ch = VS_CHARMS[id];
      const unlocked = st.unlocked.includes(id);
      const on = unlocked && !st.off.includes(id);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `bag-charm ${on ? 'on' : unlocked ? 'off' : 'locked'}`;
      const cv = document.createElement('canvas');
      cv.width = cv.height = 96;
      drawCharmBadge(cv, id);
      cell.appendChild(cv);
      const price = ch.spend ? `NT$${ch.spend.toLocaleString()}` : L('新手包', '初心者パック', 'Starter');
      cell.insertAdjacentHTML('beforeend', `<b>${escHtml(L(ch.zh, ch.ja, ch.en))}</b><small>${unlocked ? (on ? L('帶著', '装備中', 'On') : L('沒帶', '外し中', 'Off')) : `${uiIcon('lock')}${price}`}</small>`);
      cell.title = L(...ch.desc(ch.val));
      cell.addEventListener('click', () => {
        if (!unlocked) {
          if (!testMode) { sfxLockClink(); walletToast(`${L(ch.zh, ch.ja, ch.en)}：${L(...ch.desc(ch.val))}`); return; }
          if (walletOn()) { walletDo('sp_test_toggle', { p_item: `charm:${id}` }, () => renderHub()); return; }
          st.unlocked.push(id);
        } else if (on) st.off.push(id);
        else st.off = st.off.filter(x => x !== id);
        sfxWoodThud();
        persist();
        renderHub();
      });
      grid.appendChild(cell);
    });
    const reset = card.querySelector('.bag-reset');
    if (reset) reset.addEventListener('click', async () => {
      if (walletOn()) {
        for (const id of st.unlocked.slice()) { try { await walletRpc('sp_test_toggle', { p_item: `charm:${id}` }); } catch (e) { walletToast(walletErrText(e)); break; } }
        sfxWoodThud(); renderHub(); return;
      }
      save.vsCharms = { unlocked: [], off: [] }; persist(); sfxWoodThud(); renderHub();
    });
    return card;
  }

  // ===== 商店：儲值回饋（買金錠累計到門檻附贈的，不另外賣；封頂 NT$10,000；2026-12-09 全部門檻 x0.2）=====
  // 御守的門檻寫在 VS_CHARMS.spend；這裡是御守以外的回饋。規格第 10.2 節。
  // 2026-12-08 使用者拍板：不放商店裡買得到的東西，只有金錠和「回饋才有」的彈珠（GIFT_MARBLES）與零件（GIFT_PART_BASE）。
  // ingot = 金錠數；gmarble = 回饋限定彈珠；gpart = 回饋限定零件。之後由伺服器依累積消費發放。
  const SPEND_REWARDS = [
    // 2026-12-13 使用者拍板：NT$150 / 450 / 2,500 / 4,400 / 8,000 這五檔是主線御守（開張旗、添玉囊、奪印鎚、鐵壁柵、金運熊手），門檻寫在 MAIN_CHARMS
    { spend: 30, ingot: 300 }, { spend: 60, ingot: 600 }, { spend: 300, ingot: 1200 }, { spend: 800, ingot: 2400 },
    { spend: 1000, gpart: 'senryo' }, { spend: 1300, ingot: 3000 }, { spend: 2000, gmarble: 'kinshachi' },
    { spend: 5000, gpart: 'raiko' }, { spend: 6000, ingot: 9000 },
    { spend: 9000, gmarble: 'goyo' }
  ];
  const SPEND_KIND = {
    charm: ['對戰御守', '対戦御守', 'VS Charm'], mcharm: ['主線御守', 'ステージ御守', 'Stage Charm'], ingot: ['御用金', '御用金', 'Koban'],
    gmarble: ['限定彈珠', '限定玉', 'Gift Marble'], gpart: ['限定零件', '限定パーツ', 'Gift Part']
  };
  // 全部檔位（御守＋其他回饋），依門檻由低到高
  function spendLadder() {
    const tiers = Object.keys(VS_CHARMS).map(id => ({ spend: VS_CHARMS[id].spend, charm: id }))
      .concat(Object.keys(MAIN_CHARMS).map(id => ({ spend: MAIN_CHARMS[id].spend, mcharm: id })), SPEND_REWARDS);
    return tiers.sort((a, b) => a.spend - b.spend);
  }
  function giftPartsOwned() { if (!Array.isArray(save.giftParts)) save.giftParts = []; return save.giftParts; }
  // 一檔回饋的顯示資料：{ kind, name, draw(cv), lines }
  function spendRewardInfo(t) {
    const blank = cv => { const c = cv.getContext('2d'); const s = cv.width / 48; c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, 48, 48); return c; };
    const only = L('商店買不到，只有累計好禮拿得到。', 'ショップでは買えない、特典限定。', 'Not sold anywhere; milestone gift only.');
    if (t.charm) {
      const ch = VS_CHARMS[t.charm];
      return { kind: 'charm', name: L(ch.zh, ch.ja, ch.en), draw: cv => drawCharmBadge(cv, t.charm), lines: [`<b>${escHtml(L(...ch.desc(ch.val)))}</b>`, escHtml(L(...ch.tip))] };
    }
    if (t.mcharm) {
      const ch = MAIN_CHARMS[t.mcharm];
      return { kind: 'mcharm', name: L(ch.zh, ch.ja, ch.en), draw: cv => drawCharmBadge(cv, t.mcharm), lines: [`<b>${escHtml(L(...ch.desc(ch.val)))}</b>`, escHtml(L(...ch.tip)),
        L('只在主線闖關生效，自動帶上', '入手後、ステージ挑戦で毎回自動装備。対戦・無限・日替わりでは使えません。', 'Auto-equipped in every stage run. Not used in Versus, Endless or Daily.'), only] };
    }
    if (t.ingot) {
      const icon = t.ingot >= 6000 ? 'ingot3' : t.ingot >= 1200 ? 'ingot2' : 'ingot';
      return { kind: 'ingot', name: t.ingot.toLocaleString(), draw: cv => drawModeIcon(cv, goldIcon(icon)), lines: [walletOn()
        ? L(`御用金 ${t.ingot.toLocaleString()}，直接加進持有的御用金。`, `御用金 ${t.ingot.toLocaleString()} を加算。`, `${t.ingot.toLocaleString()} Koban added to your total.`)
        : L(`金錠 ${t.ingot.toLocaleString()}，直接加進持有的金錠。`, `金塊 ${t.ingot.toLocaleString()} を加算。`, `${t.ingot.toLocaleString()} ingots added to your total.`)] };
    }
    if (t.gpart) {
      const pt = PARTS[t.gpart];
      return {
        kind: 'gpart', name: L(pt.name, pt.nameJa, pt.nameEn), draw: cv => drawShowaPeg(blank(cv), t.gpart, 24, 24, 15, THEMES[0], 0, 0.3, false, 1),
        lines: [`<b>${escHtml(pt.short)}</b>　${escHtml(L(pt.desc, pt.descJa, pt.descEn))}`, L('所有模式開局都多帶 1 個', '入手後、ステージ・無限・日替わり・対戦の開始時に1個持ち込み。', 'Once owned, you start every run and every versus match with one.'), only]
      };
    }
    const m = GIFT_MARBLES.find(x => x.id === t.gmarble);
    return {
      kind: 'gmarble', name: L(m.name, m.nameJa, m.nameEn), draw: cv => drawMarbleShowa(blank(cv), m, 24, 24, 15),
      lines: [`${marbleHook(m)}<details class="marble-more"><summary>${L('詳細數值', '詳しい数値', 'Details')}</summary>${marbleTips(m)}</details>`, L('到彈珠分頁換上。所有模式都能用', '玉タブで装備。ステージ・無限・日替わりで使用、対戦でも選べます。', 'Equip it in the Marbles tab for stage, endless and daily runs; also selectable in Versus.'), only]
    };
  }
  function buildCharmLadder() {
    const st = vsCharmState();
    const testMode = walletTest();
    const spent = Math.max(0, Number(walletOn() ? walletState().spend : save.spendTotal) || 0); // 累計儲值：由伺服器給（Google Play 收據驗證後加）
    const tiers = spendLadder();
    const owns = t => t.charm ? st.unlocked.includes(t.charm)
      : t.gmarble ? save.unlockedMarbles.includes(t.gmarble)
      : t.gpart ? giftPartsOwned().includes(t.gpart)
      : t.mcharm ? mainCharmsOwned().includes(t.mcharm)
      : spent >= t.spend;
    const next = tiers.find(t => !owns(t));
    const money = n => `NT$${n.toLocaleString()}`;
    const at = t => t.spend ? money(t.spend) : L('新手包', '初心者パック', 'Starter');
    const card = document.createElement('div');
    card.className = 'charm-pouch charm-ladder full-span-card';
    card.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    card.innerHTML = `<div class="charm-pouch-head"><strong>${L('累計好禮', '累計特典', 'Milestone Gifts')}</strong><span>${L(`累計 ${money(spent)}`, `累計 ${money(spent)}`, `Total ${money(spent)}`)}</span></div>
      <div class="spend-road"></div>`;
    const road = card.querySelector('.spend-road');
    let nextCell = null;
    tiers.forEach(t => {
      const own = owns(t);
      const info = spendRewardInfo(t);
      const gift = !!(t.gmarble || t.gpart || t.mcharm);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `spend-cell${t.charm ? ' charm' : ''}${gift ? ' gift' : ''} ${own ? 'on' : t === next ? 'next' : 'locked'}`;
      const cv = document.createElement('canvas');
      cv.width = cv.height = 96;
      info.draw(cv);
      cell.appendChild(cv);
      const meta = document.createElement('span');
      meta.className = 'spend-cell-meta';
      meta.innerHTML = `<i>${escHtml(L(...SPEND_KIND[info.kind]))}</i><b>${escHtml(info.name)}</b><small>${escHtml(own ? L('已拿到', '入手済み', 'Owned') : at(t))}</small>`;
      cell.appendChild(meta);
      const title = t.charm ? info.name : `${L(...SPEND_KIND[info.kind])}・${info.name}`;
      // 試玩期間（還沒接帳單）：限定彈珠與零件可以先解鎖試用，也可以收回
      const tryBtn = !gift || !testMode ? [] : [{
        label: own ? L('試玩期間：收回', '試用をやめる', 'Stop trial') : L('試玩期間：先拿來試用', '試遊期間：試用する', 'Test period: try it'), cls: own ? 'secondary' : 'primary',
        onClick: () => {
          if (walletOn()) { walletDo('sp_test_toggle', { p_item: t.gmarble ? `marble:${t.gmarble}` : t.mcharm ? `relic:${t.mcharm}` : `gpart:${t.gpart}` }, () => { sfxChinJara(); renderHub(); }); return; }
          if (t.gmarble) {
            if (own) { save.unlockedMarbles = save.unlockedMarbles.filter(x => x !== t.gmarble); if (save.equippedMarble === t.gmarble) save.equippedMarble = 'brass'; }
            else { save.unlockedMarbles.push(t.gmarble); save.equippedMarble = t.gmarble; }
          } else if (t.mcharm) {
            const mc = mainCharmsOwned();
            if (own) save.mainCharms = mc.filter(x => x !== t.mcharm); else mc.push(t.mcharm);
          } else {
            const gp = giftPartsOwned();
            if (own) save.giftParts = gp.filter(x => x !== t.gpart); else gp.push(t.gpart);
          }
          persist(); sfxChinJara(); renderHub();
        }
      }];
      cell.addEventListener('click', () => openModeSheet({
        draw: info.draw, title, badge: own ? L('已拿到', '入手済み', 'Owned') : at(t), jade: own,
        sheet: () => ({
          info: info.lines.concat(own ? [] : [`<span class="ms-note">${escHtml(t.spend
            ? L(`累計儲值滿 ${money(t.spend)} 自動送。`, `累計 ${money(t.spend)} で進呈。`, `Granted at ${money(t.spend)} total top-up.`)
            : L('新手包附贈。', '初心者パックに付属。', 'Comes with the Starter Pack.'))}</span>`]),
          buttons: tryBtn
        })
      }));
      road.appendChild(cell);
      if (t === next) nextCell = cell;
    });
    // 一打開就捲到下一檔
    if (nextCell) requestAnimationFrame(() => { road.scrollLeft = Math.max(0, nextCell.offsetLeft - road.offsetLeft - 8); });
    return card;
  }

  // ===== 伺服器記帳（supabase/wallet.sql）=====
  // 2026-12-08 拍板：金錠留在手機給單機用；御用金只在伺服器記帳，對戰外觀、通行證付費線、儲錢罐、儲值包都用它。
  // 擁有物（外觀、頭銜、御守、回饋限定彈珠與零件、當月通行證付費線）以伺服器為準：
  // 每次同步把伺服器的清單蓋回存檔（save.vsCos.owned、save.vsCharms、save.unlockedMarbles、save.giftParts、save.pass、save.piggy），
  // 改存檔只能撐到下一次同步。沒有連伺服器的版本（netHasServer() 為 false）維持舊的本機邏輯。
  const WALLET_CATS = ['crest', 'trail', 'seal', 'title'];
  const PASS_GOLD_FREE = [4, 9]; // 通行證免費線這兩階（第 5、10 階）給御用金，其餘是金錠
  function walletOn() { return netHasServer(); }
  function walletState() {
    if (!save.wallet || typeof save.wallet !== 'object') save.wallet = { gold: 0, piggy: 0, spend: 0, owned: [], passClaims: [], season: '', test: true, synced: 0 };
    const w = save.wallet;
    if (!Array.isArray(w.owned)) w.owned = [];
    if (!Array.isArray(w.passClaims)) w.passClaims = [];
    return w;
  }
  function walletGold() { return walletOn() ? walletState().gold : save.gems; }
  function walletTest() { return walletOn() ? walletState().test !== false : !shopBillingReady(); }
  // 有伺服器時御用金畫成小判，沒有時照舊畫金錠
  function goldIcon(id) { return walletOn() ? String(id).replace('ingot', 'koban') : id; }
  // 大廳招牌右上：金錠旁邊的御用金
  function updateHubKoban() {
    const box = document.getElementById('kobanBox');
    if (!box) return;
    box.classList.toggle('hidden', !walletOn());
    const v = document.getElementById('hubKoban');
    if (v) v.textContent = walletState().gold.toLocaleString();
  }
  function goldUnit() { return walletOn() ? L('御用金', '御用金', 'Koban') : L('金錠', '金塊', 'Ingots'); }
  // 伺服器的狀態蓋回存檔
  function walletApply(st) {
    if (!st || typeof st !== 'object' || !Array.isArray(st.owned)) return;
    const w = walletState();
    w.gold = Number(st.gold) || 0; w.piggy = Number(st.piggy) || 0; w.spend = Number(st.spend) || 0;
    w.owned = st.owned.slice(); w.passClaims = Array.isArray(st.pass_claims) ? st.pass_claims.slice() : [];
    w.season = st.season || ''; w.test = st.test !== false; w.synced = Date.now();
    w.monthlyUntil = st.monthly_until || ''; w.memberUntil = st.member_until || '';
    if (st.code) w.code = String(st.code);
    w.feeRate = Number(st.fee_rate) || 1; // 入場費 1 御用金抵幾錠（伺服器還沒更新就是 1）
    w.xchToday = Number(st.xch_today) || 0; w.giftsToday = Number(st.gifts_today) || 0;
    // 換金錠：伺服器記這支手機累計換了多少，手機補上還沒拿到的差額（回應掉了也會在下次同步補）
    if (st.gem_out != null) {
      const out = Number(st.gem_out) || 0, got = Number(save.walletGemIn) || 0;
      if (out > got) { save.gems += (out - got) * XCH_RATE; hubGemsEl.textContent = save.gems; }
      save.walletGemIn = Math.max(got, out);
    }
    const has = pre => w.owned.filter(k => k.startsWith(pre)).map(k => k.slice(pre.length));
    // 對戰外觀：伺服器的＋手機判斷的連勝成就與名台名次頭銜（錢包伺服器沒有這兩種資料）
    vsCosEnsure();
    const streakTitles = VS_COS.title.filter(it => it.week || (it.ach && it.ach.k === 'streak')).map(it => `title:${it.id}`);
    save.vsCos.owned = w.owned.filter(k => WALLET_CATS.includes(k.split(':')[0]))
      .concat(save.vsCos.owned.filter(k => streakTitles.includes(k) && !w.owned.includes(k)));
    save.vsCos.equip.forEach(eq => WALLET_CATS.forEach(cat => { if (!vsCosOwned(cat, eq[cat])) eq[cat] = VS_COS[cat][0].id; }));
    // 御守、回饋限定零件與彈珠
    const ch = vsCharmState();
    ch.unlocked = has('charm:').filter(id => VS_CHARMS[id]);
    ch.off = ch.off.filter(id => ch.unlocked.includes(id));
    save.mainCharms = has('relic:').filter(id => MAIN_CHARMS[id]);
    save.giftParts = has('gpart:').filter(id => GIFT_PART_BASE[id]);
    const giftIds = GIFT_MARBLES.map(m => m.id), gm = has('marble:').filter(id => giftIds.includes(id));
    save.unlockedMarbles = save.unlockedMarbles.filter(id => !giftIds.includes(id)).concat(gm);
    if (giftIds.includes(save.equippedMarble) && !gm.includes(save.equippedMarble)) save.equippedMarble = 'brass';
    // 通行證：付費線開通、付費線與免費線第 5／10 階的領取紀錄
    const ps = passState();
    if (w.season === ps.season) {
      const claimed = tr => w.passClaims.filter(r => r.startsWith(`${ps.season}:${tr}:`)).map(r => Number(r.split(':')[2]));
      ps.paid = w.owned.includes(`pass:${ps.season}`);
      ps.p = claimed('p');
      ps.f = ps.f.filter(i => !PASS_GOLD_FREE.includes(i)).concat(claimed('f'));
    }
    piggyState().n = w.piggy;
    persist();
    updateHubKoban();
  }
  // 呼叫伺服器的錢包函式，成功就把結果蓋回存檔
  async function walletRpc(fn, body) {
    const st = await ladderRpc(fn, body);
    walletApply(st);
    return st;
  }
  let walletPending = null;
  // 同步：領線上對戰獎勵、位階獎勵、儲值回饋；第一次順便把手機裡買過的外觀搬上去
  function walletSync() {
    if (!walletOn()) return Promise.resolve(null);
    if (walletPending) return walletPending;
    walletPending = (async () => {
      let st;
      // 帶裝置碼（換金錠用）；伺服器還是舊版就不帶
      try { st = await ladderRpc('sp_sync', { p_dev: walletDev() }); } catch (_) { st = await ladderRpc('sp_sync'); }
      if (st && st.import_ok && !save.walletImported) {
        vsCosEnsure();
        // 只送買得到的（有價格的）；位階、成就、通行證頭銜伺服器自己會判斷
        const mine = save.vsCos.owned.filter(k => { const [c, id] = k.split(':'); return WALLET_CATS.includes(c) && vsCosItem(c, id).price > 0; });
        try { st = await ladderRpc('sp_import', { p_items: mine }); } catch (_) {}
        save.walletImported = true;
      }
      walletApply(st);
      // 月卡今天還沒領就順手領（伺服器會擋重領；舊版伺服器沒有這支就算了）
      if (st && st.monthly_ready && !walletSync.claiming) {
        walletSync.claiming = true;
        try {
          const st2 = await ladderRpc('sp_monthly_claim');
          if (st2) { st = st2; walletApply(st2); walletToast(L(`月卡今日份 +${SHOP_MONTHLY.daily} 御用金`, `月パス本日分 +${SHOP_MONTHLY.daily}`, `Monthly card: +${SHOP_MONTHLY.daily} Koban`)); }
        } catch (_) {} finally { walletSync.claiming = false; }
      }
      const gf = st && st.gained && Array.isArray(st.gained.gifts) ? st.gained.gifts : [];
      if (gf.length) {
        const names = gf.map(g => { const [c, id] = String(g.item).split(':'); return WALLET_CATS.includes(c) ? L(vsCosItem(c, id).zh, vsCosItem(c, id).ja, vsCosItem(c, id).en) : g.item; });
        walletToast(gf.length === 1
          ? L(`${gf[0].from} 送你「${names[0]}」！到對戰外觀鋪換上吧。`, `${gf[0].from} から「${names[0]}」が届きました！`, `${gf[0].from} sent you "${names[0]}"!`)
          : L(`收到 ${gf.length} 份禮物：${names.join('、')}`, `贈り物 ${gf.length} 件：${names.join('・')}`, `${gf.length} gifts: ${names.join(', ')}`));
      }
      return st;
    })().finally(() => { walletPending = null; });
    return walletPending;
  }
  // 畫面要用錢包時：超過 1 分鐘沒同步就背景同步，回來再重畫
  function walletRefresh(redraw) {
    if (!walletOn() || walletPending || Date.now() - (walletState().synced || 0) < 60000) return;
    walletSync().then(() => { if (redraw) redraw(); }).catch(() => {});
  }
  // 錢包操作失敗時的提示
  function walletErrText(e) {
    const m = String(e && e.message || '');
    return /not enough/.test(m) ? L('御用金不夠。', '御用金が足りません。', 'Not enough Koban.')
      : /too often/.test(m) ? L('太快了，等一下再試。', '少し待ってから。', 'Too soon. Try again later.')
      : /season over/.test(m) ? L('這一季已經結束。', '今季は終了しました。', 'This season has ended.')
      : /no such code/.test(m) ? L('查不到這個碼，請確認 6 個英數字。', 'そのコードは見つかりません。', 'Code not found.')
      : /gift self/.test(m) ? L('不能送給自己。', '自分には贈れません。', 'You cannot gift yourself.')
      : /friend self/.test(m) ? L('不能加自己。', '自分は追加できません。', 'You cannot add yourself.')
      : /friend limit/.test(m) ? L('好友已滿 50 人。', '友達は50人までです。', 'Friend list is full (50).')
      : /their friends full/.test(m) ? L('對方的好友已滿。', '相手の友達がいっぱいです。', 'Their friend list is full.')
      : /gift limit/.test(m) ? L('今天已經送 3 次了，明天再來。', '本日の贈答は3回まで。', 'Gift limit (3 a day) reached.')
      : /they own it/.test(m) ? L('對方已經有這個了。', '相手はもう持っています。', 'They already own it.')
      : /not ranked/.test(m) ? L('還沒有排位資料。', 'ランク情報がありません。', 'No ranked profile yet.')
      : L('連不上伺服器，請稍後再試。', 'サーバーに接続できません。', 'Server unreachable. Try again later.');
  }
  function walletDo(fn, body, after) {
    sfxWoodThud();
    return walletRpc(fn, body).then(st => { if (after) after(st); return st; })
      .catch(e => { sfxLockClink(); walletToast(walletErrText(e)); return null; });
  }
  // 畫面下方的一行提示（幾秒後消失）
  function walletToast(text) {
    let el = document.getElementById('walletToast');
    if (!el) { el = document.createElement('div'); el.id = 'walletToast'; el.className = 'wallet-toast'; document.body.appendChild(el); }
    el.textContent = text;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(walletToast.t);
    walletToast.t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // 這支手機的裝置碼（換金錠時記帳用；清資料或換手機就是新的碼，不會重領）
  function walletDev() {
    if (!/^[A-Za-z0-9]{8,40}$/.test(save.walletDev || '')) {
      const a = 'abcdefghijkmnpqrstuvwxyz23456789', buf = new Uint8Array(20);
      if (globalThis.crypto && crypto.getRandomValues) crypto.getRandomValues(buf); else for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 256);
      save.walletDev = Array.from(buf, x => a[x % a.length]).join('');
      persist();
    }
    return save.walletDev;
  }

  // ---- 好友名冊：用好友碼互加；看位階、在線、開著的房號（點「加入」直接進房） ----
  const FRIEND_MAX = 50;
  let friendsEl = null, friendsData = null, friendsRecent = null, friendsTimer = 0, friendsDel = null, friendsInput = '', friendsFound = null;
  function friendRoomSet(code) { if (walletOn()) ladderRpc('sp_room', { p_room: code }).catch(() => {}); }
  function openFriends() {
    if (!walletOn()) { walletToast(L('要連上伺服器才能用好友名冊。', 'サーバー接続が必要です。', 'Needs the server.')); return; }
    friendsFound = null;
    if (!friendsEl) {
      friendsEl = document.createElement('div');
      friendsEl.className = 'modal show-modal friends-modal';
      friendsEl.innerHTML = '<div class="show-tray fit"><h2 class="draft-sign"></h2><div class="fr-book"><div class="friends-body"></div></div><div class="show-actions"><button class="show-btn ghost" type="button" data-esc></button></div></div>';
      setWood(friendsEl);
      vsModal.parentNode.appendChild(friendsEl);
      friendsEl.querySelector('.show-actions button').addEventListener('click', closeFriends);
      friendsEl.addEventListener('click', e => { if (e.target === friendsEl) closeFriends(); });
    }
    friendsDel = null;
    friendsEl.classList.remove('hidden');
    renderFriends();
    friendsLoad();
    ladderRpc('sp_gift_opps').then(l => { friendsRecent = Array.isArray(l) ? l : []; renderFriends(); }).catch(() => { friendsRecent = []; });
    clearInterval(friendsTimer);
    friendsTimer = setInterval(() => { if (!friendsEl || friendsEl.classList.contains('hidden')) { clearInterval(friendsTimer); return; } friendsLoad(); }, 15000);
  }
  // 首頁直接攤開的好友面板：開房的排最前、再來在線的，最多 4 位；點空白處打開完整名冊
  // authBooted：開遊戲的登入流程（含 Google 導回）跑完才抓名冊，免得搶先開出匿名帳號蓋掉 Google 登入
  let friendsAt = 0, homeFriendsTimer = 0, authBooted = false;
  function homeFriendsPanel() {
    const el = document.createElement('div');
    el.className = 'home-friends';
    const paint = () => {
      const d = friendsData;
      const list = d && Array.isArray(d.friends) ? d.friends.slice() : null;
      const rank = f => f.room ? 0 : f.online ? 1 : 2;
      if (list) list.sort((x, y) => rank(x) - rank(y));
      const on = list ? list.filter(f => f.online || f.room).length : 0;
      const seal = f => `<span class="hf-one"><i class="fr-stamp${f.room ? ' room' : f.online ? ' on' : ''}">${escHtml([...String(f.name || '?')][0])}</i>${f.room
        ? `<button type="button" data-join="${escHtml(String(f.room))}">${L('加入', '参加', 'Join')}</button>` : `<b>${escHtml(f.name)}</b>`}</span>`;
      const say = !list ? (d && d.error ? L('連不上伺服器', '接続できません', 'Offline') : L('讀取中…', '読み込み中…', 'Loading…')) : list.length ? '' : L('加好友', '友達追加', 'Add friends');
      el.innerHTML = `<strong>${L('好友名冊', '友達名簿', 'Friends')}${on ? `<small>${L(`在線 ${on}`, `在線 ${on}`, `${on} on`)}</small>` : ''}</strong>
        ${say ? `<span class="hf-say">${say}</span>` : `<span class="hf-seals">${list.slice(0, 4).map(seal).join('')}</span>`}<em>›</em>`;
      el.querySelectorAll('[data-join]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); sfxWoodThud(); netJoin(b.dataset.join); }));
    };
    const load = () => !authBooted ? Promise.resolve() : ladderRpc('sp_friend_list').then(d => { friendsData = d; friendsAt = Date.now(); if (el.isConnected) paint(); })
      .catch(() => { if (!friendsData) { friendsData = { error: true }; if (el.isConnected) paint(); } });
    el.addEventListener('click', () => { sfxWoodThud(); openFriends(); });
    paint();
    if (!friendsData || friendsData.error || Date.now() - friendsAt > 20000) load();
    clearInterval(homeFriendsTimer);
    homeFriendsTimer = setInterval(() => {
      if (!el.isConnected) { clearInterval(homeFriendsTimer); return; }
      if (!document.hidden && (!friendsEl || friendsEl.classList.contains('hidden'))) load();
    }, 30000);
    return el;
  }
  function closeFriends() {
    if (friendsEl) friendsEl.classList.add('hidden');
    clearInterval(friendsTimer);
    const hp = document.querySelector('.home-friends');
    if (hp && hp.parentNode) { friendsAt = 0; hp.replaceWith(homeFriendsPanel()); } // 關掉名冊時重抓一次，首頁才是最新的
  }
  function friendsLoad() {
    return ladderRpc('sp_friend_list').then(d => { friendsData = d; friendsAt = Date.now(); renderFriends(); })
      .catch(() => { if (!friendsData) { friendsData = { error: true }; renderFriends(); } });
  }
  function friendsDo(fn, body, okText) {
    sfxWoodThud();
    return ladderRpc(fn, body).then(d => { friendsData = d; if (okText) walletToast(okText); renderFriends(); })
      .catch(e => { sfxLockClink(); walletToast(walletErrText(e)); });
  }
  function renderFriends() {
    if (!friendsEl || friendsEl.classList.contains('hidden')) return;
    friendsEl.querySelector('h2').textContent = L('好友名冊', '友達名簿', 'Friends');
    friendsEl.querySelector('.show-actions button').textContent = L('闔上', '閉じる', 'Close');
    const d = friendsData;
    const code = (d && d.code) || walletState().code || '';
    const list = d && Array.isArray(d.friends) ? d.friends : null;
    const have = new Set((list || []).map(f => f.code));
    const recent = (friendsRecent || []).filter(o => o && o.code && !have.has(o.code));
    const tierOf = f => f.rating != null && f.games > 0 ? `${ladderTierName(f.rating)}・${f.rating}` : L('尚未排位', '未ランク', 'Unranked');
    // 名冊一行：印章（名字第一個字，顏色看狀態）、名字與位階、右邊一個動作
    const line = (f, attr, act) => {
      const st = f.room ? 'room' : f.online ? 'on' : 'off';
      const word = { room: L('開房中', '部屋で待機', 'Hosting'), on: L('在線', 'オンライン', 'Online'), off: L('離線', 'オフライン', 'Offline') }[st];
      return `<div class="fr-line ${st}" ${attr}><i class="fr-stamp" title="${word}">${escHtml([...String(f.name || '?')][0])}</i>
        <div class="fr-who"><b>${escHtml(f.name)}</b><small>${escHtml(tierOf(f))}${st === 'off' ? '' : ` <em>${word}</em>`}</small></div>${act}</div>`;
    };
    const row = f => {
      const sure = friendsDel === f.code;
      return line(f, `data-code="${escHtml(f.code)}"`, `${f.room && !sure ? `<button type="button" class="fr-go" data-act="join">${L('加入', '参加', 'Join')}</button>` : ''}
        <button type="button" class="fr-cross${sure ? ' sure' : ''}" data-act="del" aria-label="${L('刪除好友', '削除', 'Remove')}">${sure ? L('刪除？', '削除？', 'Remove?') : '×'}</button>`);
    };
    const rank = f => f.room ? 0 : f.online ? 1 : 2;
    const shown = (list || []).slice().sort((x, y) => rank(x) - rank(y));
    const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('.fr-search input');
    const body = friendsEl.querySelector('.friends-body');
    body.innerHTML = `
      <div class="fr-search"><input type="text" maxlength="12" autocomplete="off" spellcheck="false" placeholder="${L('朋友的名字', '友達の名前', "Friend's name")}" value="${escHtml(friendsInput)}"><button type="button" class="fr-go">${L('找人', '検索', 'Find')}</button></div>
      ${friendsFound ? (friendsFound.length ? friendsFound.map(o => line(o, '', o.friend ? `<span class="fr-has">${L('已是好友', '友達', 'Friend')}</span>` : `<button type="button" class="fr-go" data-add="${escHtml(o.code)}">${L('加好友', '追加', 'Add')}</button>`)).join('')
        : `<p class="fr-say">${L('找不到。對方要先登記排位名札', '見つかりません（相手の名札登録が必要）', 'Not found. They must join the ladder first')}</p>`) : ''}
      ${recent.length ? `<h4>${L('最近的對手', '最近の相手', 'Recent rivals')}</h4><div class="fr-recent">${recent.map(o => `<button type="button" data-add="${escHtml(o.code)}">＋ ${escHtml(o.name)}</button>`).join('')}</div>` : ''}
      <h4>${L('好友', '友達', 'Friends')}${shown.length ? `<small>${shown.length}／${FRIEND_MAX}</small>` : ''}</h4>
      ${list == null
        ? `<p class="fr-say">${d && d.error ? L('連不上伺服器', 'サーバーに接続できません', 'Server unreachable') : L('讀取中…', '読み込み中…', 'Loading…')}</p>`
        : shown.length ? shown.map(row).join('') : `<p class="fr-say">${L('還是空白的一頁', 'まだ白紙です', 'A blank page')}</p>`}
      ${code ? `<p class="fr-mine">${L('我的好友碼', '私のコード', 'My code')}<b>${escHtml(code)}</b></p>` : ''}`;
    const inp = body.querySelector('.fr-search input');
    if (typing) { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } // 每 15 秒更新時別打斷輸入
    inp.addEventListener('input', () => { friendsInput = inp.value; });
    const search = () => {
      const q = String(inp.value || '').trim();
      if (!q) { walletToast(L('先輸入朋友的名字。', '名前を入力してください。', 'Enter a name first.')); return; }
      sfxWoodThud();
      ladderRpc('sp_friend_find', { p_q: q }).then(r => { friendsFound = Array.isArray(r) ? r : []; renderFriends(); })
        .catch(e => { sfxLockClink(); walletToast(walletErrText(e)); });
    };
    body.querySelector('.fr-search button').addEventListener('click', search);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') search(); });
    body.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => friendsDo('sp_friend_add', { p_code: b.dataset.add }, L('已加為好友', '友達に追加しました', 'Friend added'))
      .then(() => { friendsInput = ''; friendsFound = null; renderFriends(); })));
    body.querySelectorAll('.fr-line[data-code]').forEach(r => {
      const f = (list || []).find(x => x.code === r.dataset.code);
      if (!f) return;
      r.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
        const act = b.dataset.act;
        if (act === 'join') { closeFriends(); netJoin(String(f.room)); }
        else if (act === 'del') {
          if (friendsDel === f.code) { friendsDel = null; friendsDo('sp_friend_remove', { p_code: f.code }, L(`已刪除 ${f.name}`, `${f.name} を削除`, `Removed ${f.name}`)); }
          else { friendsDel = f.code; renderFriends(); }
        }
      }));
    });
  }

  // ---- 御用金換金錠：1 比 5，不設上限（使用者 2026-12-13 從 1:1 改成 1:5；金錠是單機用的，換了不能換回） ----
  // 伺服器只記「這支手機累計花了多少御用金去換」，乘幾倍由這裡算，所以改匯率不用動資料庫
  const XCH_RATE = 5;
  function xchDeal(n) {
    const get = (n * XCH_RATE).toLocaleString();
    return {
      give: n.toLocaleString(), get, disabled: !(n > 0 && n <= walletGold()),
      onClick: () => walletDo('sp_exchange', { p_n: n, p_dev: walletDev() }, () => { sfxChinJara(); walletToast(L(`金錠 +${get}`, `金塊 +${get}`, `Ingots +${get}`)); renderHub(); })
    };
  }
  // 兌換台：上面是自己的御用金，下面每一列「付幾枚小判 → 拿幾條金錠」
  function xchBoardHtml(deals) {
    return `<div class="xch-board">
      <div class="xch-purse"><span>${L('持有', '所持', 'You have')}</span><i class="pu koban"></i><b>${walletGold().toLocaleString()}</b></div>
      ${deals.map(b => `<button class="xch-row"><span class="xch-give"><i class="pu koban"></i>${b.give}</span><i class="xch-arrow"></i><span class="xch-get"><i class="pu ingot"></i>${b.get}</span></button>`).join('')}
    </div><p class="show-say">${L('換了不能換回來', '戻すことはできません', 'This cannot be undone')}</p>`;
  }
  function xchTile() {
    const all = Math.floor(walletGold() / 10) * 10;
    return {
      icon: 'ingot', title: L('換金錠', '金塊に両替', 'Get Ingots'),
      sheet: () => ({
        deals: [20, 100, 200].concat(all > 200 ? [all] : []).map(xchDeal),
        buttons: [{ label: L('買御用金', '御用金を買う', 'Buy Koban'), onClick: goShop }]
      })
    };
  }

  // ---- 排位入場費改付御用金（玩家自己切換；御用金不夠就照舊扣金錠） ----
  function ladderFeeKoban() { return walletOn() && !!save.feeKoban; }
  // 用御用金付入場費：照兌換率折算、無條件進位，折算率以伺服器給的為準
  function feeInKoban(fee) { return Math.ceil(fee / (walletState().feeRate || 1)); }
  function ladderFeeByKoban(fee) { return fee > 0 && ladderFeeKoban() && walletGold() >= feeInKoban(fee); }
  function ladderCanPayFee() { const f = ladderMyFee(); return f <= 0 || save.gems >= f || ladderFeeByKoban(f); }

  // ===== 儲錢罐：2026-12-15 使用者要求從商店拿掉、勝場不再存；只留讀存檔與伺服器同步用的欄位 =====
  // 2026-12-13 調降：原本 cap 3,000／一場 60（NT$90 開出約等於直購 NT$480，5.3 倍）
  const PIGGY = { cap: 1000, onlineWin: 30, botWin: 8, price: 90 };
  function piggyState() {
    if (!save.piggy || typeof save.piggy !== 'object') save.piggy = { n: 0 };
    save.piggy.n = Math.max(0, Math.min(PIGGY.cap, Math.round(save.piggy.n) || 0));
    return save.piggy;
  }

  // ===== 賽季通行證：每月一季，打對戰拿點數升階；免費線人人有，付費線要開通（規格第 10.4 節）=====
  // paid 最後一階的 'title' = 當月限定頭銜（VS_COS.title 裡帶 pass: 月份 的那一款）
  const PASS = {
    step: 100, price: 150, onlineWin: 40, onlineLose: 15, botWin: 15,
    // 對戰以外也給點（給得比對戰少）：闖關首次過關／重打過關、每日番付當天第一次完納、無盡每波（封頂）、手帖懸賞每領一個
    firstClear: 20, reClear: 5, daily: 25, endlessWave: 2, endlessCap: 20, quest: 10,
    // 免費線：金錠那幾階 = 最新一關入場費 × freeFee，最少給 freeMin（passFree）；free 只剩御用金那兩階（第 5、10 階，跟伺服器一致）在用
    free: [30, 30, 40, 40, 50, 50, 60, 60, 80, 100],
    freeFee: [0.3, 0.3, 0.4, 0.4, 0.5, 0.5, 0.5, 0.6, 1, 1.2], freeMin: [80, 80, 100, 120, 150, 150, 150, 180, 250, 300],
    paid: [200, 200, 250, 250, 300, 300, 350, 350, 400, 'title']
  };
  const PASS_MONTHS = [['睦月', '睦月', 'Mutsuki'], ['如月', '如月', 'Kisaragi'], ['彌生', '弥生', 'Yayoi'], ['卯月', '卯月', 'Uzuki'], ['皐月', '皐月', 'Satsuki'], ['水無月', '水無月', 'Minazuki'],
    ['文月', '文月', 'Fumizuki'], ['葉月', '葉月', 'Hazuki'], ['長月', '長月', 'Nagatsuki'], ['神無月', '神無月', 'Kannazuki'], ['霜月', '霜月', 'Shimotsuki'], ['師走', '師走', 'Shiwasu']];
  function passSeason() { const d = new Date(); return { id: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, m: d.getMonth() + 1 }; }
  function passState() {
    const se = passSeason();
    if (!save.pass || typeof save.pass !== 'object' || save.pass.season !== se.id) save.pass = { season: se.id, pts: 0, paid: false, f: [], p: [], v2: true };
    if (!Array.isArray(save.pass.f)) save.pass.f = [];
    if (!Array.isArray(save.pass.p)) save.pass.p = [];
    return save.pass;
  }
  /** 免費線第 i 階給多少（i 從 0 數）。御用金那兩階由伺服器發，數字固定 */
  function passFree(i) {
    if (walletOn() && PASS_GOLD_FREE.includes(i)) return PASS.free[i];
    return Math.max(PASS.freeMin[i], Math.round(newestStageFee() * PASS.freeFee[i] / 10) * 10);
  }
  // 2026-12-15 免費線金錠調高：這一季先領過的補差額，只補一次。回傳補了多少
  function passTopUp() {
    const ps = passState();
    if (ps.v2) return 0;
    ps.v2 = true;
    const n = ps.f.filter(i => !PASS_GOLD_FREE.includes(i)).reduce((a, i) => a + passFree(i) - PASS.free[i], 0);
    save.gems += n;
    persist();
    return n;
  }
  // 加通行證點數（滿階就不再加）。回傳實際加了幾點
  function passAddPts(n) {
    if (!(n > 0)) return 0;
    const ps = passState(), cap = PASS.step * PASS.free.length, before = ps.pts || 0;
    ps.pts = Math.min(cap, before + Math.round(n));
    return ps.pts - before;
  }
  // 對戰打完：加通行證點數。online = 線上對戰（否則是店內師傅）。回傳要顯示的文字
  function vsMatchRewards(online, won) {
    const pts = online ? (won ? PASS.onlineWin : PASS.onlineLose) : (won ? PASS.botWin : 0);
    // 儲錢罐 2026-12-15 拿掉（使用者要求），勝場不再存錠
    passAddPts(pts);
    if (pts) persist();
    return pts ? L(`通行證 +${pts} 點`, `パス +${pts}`, `Pass +${pts}`) : '';
  }
  const PASS_STAMPS = ['tulip', 'art_itsukushima', 'fan', 'art_naruto', 'art_asakusa', 'art_ezochi', 'art_ginza', 'boss', 'art_hakone', 'challenge'];
  // 版面是「集印帳」（2026-12-13 使用者選定 A 版）：升一階蓋一個朱印，白底免費、金底付費
  function buildPassCard() {
    const ps = passState(), se = passSeason(), test = walletTest();
    const topUp = passTopUp();
    if (topUp > 0) {
      if (hubGemsEl) hubGemsEl.textContent = save.gems;
      walletToast(L(`集印帳金錠調高，補發 ${topUp} 錠`, `集印帳の金塊が増量、差額 ${topUp} を進呈`, `Stamp rewards raised: +${topUp} ingots`));
    }
    walletRefresh(() => { if (activeTab === 'shop' && !hubView.classList.contains('hidden')) renderHub(); });
    const N = PASS.free.length;
    const lv = Math.min(N, Math.floor(ps.pts / PASS.step));
    const mn = PASS_MONTHS[se.m - 1];
    const titleIt = VS_COS.title.find(x => x.pass === se.m);
    const card = document.createElement('div');
    card.className = 'pass-card full-span-card';
    const into = lv >= N ? PASS.step : ps.pts % PASS.step;
    card.innerHTML = `<div class="pass-head"><strong>${L(`${mn[0]}・集印帳`, `${mn[1]}・集印帳`, `${mn[2]} Stamps`)}</strong>
      <span class="pass-next"><small>${lv >= N ? L('集滿了', '満願', 'Complete') : L('下一印', '次の印', 'Next')}</small><i style="--p:${into / PASS.step * 100}%"></i><b>${lv >= N ? '' : `${into}/${PASS.step}`}</b></span></div>
      <div class="pass-grid"></div><div class="pass-act"></div>`;
    const road = card.querySelector('.pass-grid');
    for (let i = 0; i < N; i++) {
      const reached = lv > i;
      const fGot = ps.f.includes(i), pGot = ps.p.includes(i);
      const canF = reached && !fGot, canP = reached && ps.paid && !pGot;
      const isTitle = PASS.paid[i] === 'title';
      const paidTxt = isTitle ? L(titleIt.zh, titleIt.ja, titleIt.en) : L(`${PASS.paid[i]} 錠`, `${PASS.paid[i]}`, `${PASS.paid[i]}`);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'pass-cell';
      const goldF = walletOn() && PASS_GOLD_FREE.includes(i);
      const unit = k => `<i class="pu ${k ? 'koban' : 'ingot'}"></i>`;
      const open = canF || canP;
      // 每一階一個圖案。淡印＝還沒到；朱印＝蓋過了；紅底「領」＝有東西可拿
      const top = open ? `<em class="pass-stamp go">${L('領', '受取', 'GET')}</em>` : `<em class="pass-stamp${reached ? ' done' : ''}">${uiIcon(PASS_STAMPS[i])}</em>`;
      cell.innerHTML = `<small>${i + 1}</small><span class="pass-sq">${top}</span>` +
        `<span class="pass-row${fGot ? ' got' : ''}${passFree(i) >= 1000 ? ' big' : ''}">${passFree(i)}${unit(goldF)}</span>` +
        `<span class="pass-row paid${pGot ? ' got' : ''}${isTitle ? ' title' : ''}">${isTitle ? escHtml(paidTxt) : `${PASS.paid[i]}${unit(walletOn())}`}</span>`;
      cell.setAttribute('aria-label', L(`第 ${i + 1} 階：免費 ${passFree(i)}，付費線 ${paidTxt}${open ? '，可領取' : ''}`, `${i + 1}段：無料 ${passFree(i)}、有料 ${paidTxt}`, `Tier ${i + 1}: free ${passFree(i)}, paid ${paidTxt}${open ? ', ready to claim' : ''}`));
      cell.addEventListener('click', async () => {
        if (!canF && !canP) { sfxLockClink(); return; }
        if (walletOn()) {
          // 金錠的那幾階在手機上發；御用金與頭銜由伺服器發
          const tracks = [];
          if (canF) { if (PASS_GOLD_FREE.includes(i)) tracks.push('f'); else { save.gems += passFree(i); ps.f.push(i); persist(); } }
          if (canP) tracks.push('p');
          for (const tr of tracks) {
            try { await walletRpc('sp_pass_claim', { p_season: ps.season, p_track: tr, p_tier: i }); } catch (e) { walletToast(walletErrText(e)); }
          }
          if (canP && isTitle && vsCosOwned('title', titleIt.id)) { save.vsCos.equip[0].title = titleIt.id; persist(); }
          sfxChinJara(); renderHub();
          return;
        }
        if (canF) { save.gems += passFree(i); ps.f.push(i); }
        if (canP) {
          if (isTitle) { vsCosEnsure(); const key = `title:${titleIt.id}`; if (!save.vsCos.owned.includes(key)) save.vsCos.owned.push(key); save.vsCos.equip[0].title = titleIt.id; }
          else save.gems += PASS.paid[i];
          ps.p.push(i);
        }
        persist(); sfxChinJara(); renderHub();
      });
      road.appendChild(cell);
    }
    const act = card.querySelector('.pass-act');
    const rule = document.createElement('button');
    rule.type = 'button'; rule.className = 'marble-q'; rule.textContent = '?';
    rule.setAttribute('aria-label', L('規則', 'ルール', 'Rules'));
    rule.addEventListener('click', () => openModeSheet({
      icon: 'pass', title: L('賽季通行證', 'シーズンパス', 'Season Pass'), badge: `NT$${PASS.price}`,
      sheet: () => ({ info: [
        L(`每 ${PASS.step} 點升一階，共 ${N} 階。白底免費、金底付費`, `${PASS.step} ごとに1段で印をひとつ、全${N}段。白は無料、金は有料ライン。`, `One stamp per ${PASS.step} points, ${N} tiers. White rows are free, gold rows are the paid track.`),
        tipsHtml(L(
          `線上對戰：贏 +${PASS.onlineWin}、輸 +${PASS.onlineLose}\n贏店內師傅 +${PASS.botWin}\n闖關：首次 +${PASS.firstClear}、重打 +${PASS.reClear}\n每日番付第一次完納 +${PASS.daily}\n無盡每波 +${PASS.endlessWave}（一場最多 +${PASS.endlessCap}）\n手帖懸賞每個 +${PASS.quest}`,
          `オンライン対戦：勝ち +${PASS.onlineWin}、負け +${PASS.onlineLose}\n師匠に勝利 +${PASS.botWin}\nステージ：初回 +${PASS.firstClear}、再クリア +${PASS.reClear}\n日替わり初完納 +${PASS.daily}\n無限1波 +${PASS.endlessWave}（最大 +${PASS.endlessCap}）\n手帖の懸賞1件 +${PASS.quest}`,
          `Online versus: win +${PASS.onlineWin}, loss +${PASS.onlineLose}\nBeat a house master +${PASS.botWin}\nStages: first clear +${PASS.firstClear}, repeat +${PASS.reClear}\nFirst daily clear +${PASS.daily}\nEndless: +${PASS.endlessWave} per wave (max +${PASS.endlessCap})\nEach quest +${PASS.quest}`)),
        L(`付費線 NT$${PASS.price}：每階多領一份，滿階送當月頭銜「${titleIt.zh}」`, `無料ラインは毎段金塊。有料ライン（NT$${PASS.price}）は追加報酬と今月限定称号「${titleIt.ja}」。`, `The free track pays ingots every tier. The paid track (NT$${PASS.price}) adds a second reward per tier and this month's exclusive title.`),
        L('每月 1 日重新計算，已領的不收回', '毎月1日にリセット。受け取った報酬は残ります。', 'Resets on the 1st of each month. Claimed rewards are kept.')
      ] })
    }));
    card.querySelector('.pass-head').appendChild(rule);
    const buy = document.createElement('button');
    buy.type = 'button';
    const back = PASS.paid.slice(0, lv).reduce((a, x) => a + (Number(x) || 0), 0);
    const total = PASS.paid.reduce((a, x) => a + (Number(x) || 0), 0);
    const buySub = back > 0
      ? L(`現在開通立刻補領 ${back.toLocaleString()} ${goldUnit()}`, `今なら ${back.toLocaleString()} ${goldUnit()} をすぐ受取`, `Claim ${back.toLocaleString()} ${goldUnit()} right away`)
      : L(`整季 ${total.toLocaleString()} ${goldUnit()}＋限定頭銜`, `計 ${total.toLocaleString()} ${goldUnit()}＋限定称号`, `${total.toLocaleString()} ${goldUnit()} + exclusive title`);
    if (ps.paid) { buy.className = 'show-btn worn'; buy.textContent = L('付費線已開通', '有料ライン開通済み', 'Paid track active'); buy.disabled = true; }
    else if (test) {
      buy.className = 'show-btn gold'; buy.textContent = L('試玩期間：先開通付費線', '試遊期間：有料ラインを開通', 'Test period: unlock paid track');
      buy.addEventListener('click', () => {
        if (walletOn()) { walletDo('sp_test_pass', null, () => { sfxChinJara(); renderHub(); }); return; }
        ps.paid = true; persist(); sfxChinJara(); renderHub();
      });
    } else if (shopBillingReady()) {
      const pp = iapPriceLabel('pass_paid', PASS.price);
      buy.className = 'show-btn gold';
      buy.textContent = iapBusy === 'pass_paid' ? L('結帳中…', '処理中…', 'Processing…') : L(`開通付費線 ${pp}`, `有料ライン ${pp}`, `Paid track ${pp}`);
      buy.disabled = !!iapBusy || shopNeedsLink();
      buy.addEventListener('click', () => iapBuy('pass_paid'));
    } else {
      const pp = iapPriceLabel('pass_paid', PASS.price);
      buy.className = 'show-btn gold';
      buy.textContent = L(`付費線 ${pp}・上架後開放`, `有料ライン ${pp}・近日`, `Paid track ${pp} · soon`);
      buy.disabled = true;
    }
    if (!ps.paid) { const sm = document.createElement('small'); sm.textContent = buySub; buy.appendChild(sm); }
    act.appendChild(buy);
    return card;
  }

  // ===== 靈火：全用柔光點疊出來，不描線；珠子維持原本外貌 =====
  const SOUL_GLOW = {};
  function soulGlow(col) {
    if (SOUL_GLOW[col]) return SOUL_GLOW[col];
    const k = document.createElement('canvas'); k.width = k.height = 64;
    const q = k.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32), v = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16));
    const t = (d, a) => `rgba(${v.map(x => Math.round(d < 0 ? x * (1 + d) : x + (255 - x) * d))},${a})`;
    [[0, t(0.55, 1)], [0.3, t(0.1, 0.65)], [0.65, t(-0.1, 0.18)], [1, t(0, 0)]].forEach(([p, x]) => g.addColorStop(p, x));
    q.fillStyle = g; q.fillRect(0, 0, 64, 64);
    return (SOUL_GLOW[col] = k);
  }
  function soulPuff(c, col, x, y, r, a) { c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(soulGlow(col), x - r, y - r, r * 2, r * 2); }
  // mini＝繞著珠子的小火（不畫裡面那顆珠）；day＝畫在米色盤面上（加亮會洗成白色，改用正常疊色）
  function drawSoul(c, id, x, y, r, t, mini = false, day = false) {
    const so = SOULS[id], n = mini ? (day ? 5 : 9) : 22;
    c.save(); c.translate(x, y);
    if (!day) { c.globalCompositeOperation = 'lighter'; soulPuff(c, so.col, 0, 0, r * 2.2, 0.35); }
    for (let i = 0; i < n; i++) {
      const p = (t * 0.75 + i / n + (i * 0.37) % 0.1) % 1;
      soulPuff(c, day ? so.ink : so.col, Math.sin(i * 2.4 + t * 2.6 + p * 4) * r * 0.42 * (1 - p * 0.5), r * 0.55 - p * r * 2.5, r * (1.02 - p * 0.82), (1 - p) * (day ? 0.9 : 0.62) * Math.min(1, p * 6));
    }
    soulPuff(c, day ? so.col : '#fff3d0', 0, r * 0.32, r * (day ? 1.1 : 0.85), day ? 1 : 0.75);
    c.restore();
    if (!mini) drawMarbleShowa(c, marbleById(id), x, y + r * 0.35, r * 0.43);
  }
  function soulOrbit(c, souls, x, y, dist, r, t, day) {
    souls.forEach((id, i) => { const a = t * 1.5 + i * Math.PI * 2 / souls.length; drawSoul(c, id, x + Math.cos(a) * dist, y + Math.sin(a) * dist, r, t + i, true, day); });
  }
  function drawSoulRing(c, x, y, r) { // 魂格：銅圈凹槽
    const ring = c.createLinearGradient(x - r, y - r, x + r, y + r), well = c.createRadialGradient(x, y + r * 0.3, r * 0.2, x, y, r);
    [[0, '#fff0bd'], [0.35, '#b9822c'], [0.6, '#6e4512'], [0.85, '#e0b04a'], [1, '#8a5c16']].forEach(([p, v]) => ring.addColorStop(p, v));
    [[0, '#2a100b'], [0.75, '#120504'], [1, '#000']].forEach(([p, v]) => well.addColorStop(p, v));
    const disc = (q, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, q, 0, Math.PI * 2); c.fill(); };
    disc(r * 1.14, 'rgba(0,0,0,.4)'); disc(r * 1.06, ring); disc(r * 0.9, well);
  }
  const soulStill = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // 一直重畫到畫布離開畫面為止；關掉動態效果的人只畫一張
  function soulLoop(el, paint) {
    const still = soulStill();
    let seen = false;
    const tick = now => {
      if (!el.isConnected) { if (!seen) { seen = true; requestAnimationFrame(tick); } return; }
      seen = true;
      if (el.offsetWidth) paint(still ? 1 : now / 1000);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const soulFx = id => `<small>${escHtml(L(SOULS[id].fx[0], SOULS[id].fx[1], SOULS[id].fx[2]))}</small><b>${escHtml(SOULS[id].fx[3])}</b>`;
  const soulReady = mid => soulFit(mid).length < (SOUL_SLOTS[mid] || 0) && Object.keys(SOULS).some(id => id !== mid && soulOwned(id) && !soulFit(mid).includes(id) && !(SOULS[id].mul && soulFit(mid).some(x => SOULS[x].mul)));
  // 彈珠頁的入口：漆匣一條，上面就是這顆珠的魂格
  function buildSoulStrip(m, owned) {
    const n = SOUL_SLOTS[m.id] || 0, b = document.createElement('button');
    b.type = 'button'; b.className = 'soul-strip'; b.disabled = !owned;
    b.innerHTML = `<b>${L('魂匣', '魂匣', 'Soul Box')}</b><canvas width="${n * 80}" height="88" style="width:${n * 40}px"></canvas>${owned && soulReady(m.id) ? `<em>${L('可裝', '空きあり', 'Open')}</em>` : ''}`;
    const c = b.querySelector('canvas').getContext('2d');
    soulLoop(b, t => {
      const f = soulFit(m.id);
      c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, n * 40, 44);
      for (let i = 0; i < n; i++) { drawSoulRing(c, 20 + i * 40, 23, 15); if (f[i]) drawSoul(c, f[i], 20 + i * 40, 22, 9.5, t + i); }
    });
    b.addEventListener('click', () => { sfxWoodThud(); openSoulBox(m.id); });
    return b;
  }
  const SOUL_POS = { 1: [-90], 2: [180, 0], 3: [180, -90, 0], 4: [155, -135, -45, 25] };
  const soulSlotPos = n => SOUL_POS[n].map(d => [Math.cos(d * Math.PI / 180) * 104, Math.sin(d * Math.PI / 180) * 74]);
  let soulFelt = null;
  // 魂匣：上面是珠子與魂格，下面是八格漆匣。點匣裡的魂裝上，再點一次（或點魂格）拿下
  function openSoulBox(mid) {
    const old = document.getElementById('soulModal');
    if (old) old.remove();
    const mine = MARBLES.concat(GIFT_MARBLES).filter(m => save.unlockedMarbles.includes(m.id));
    let cur = mine.find(m => m.id === mid) || mine[0], fly = [], sayT = 0;
    const w = document.createElement('div');
    w.id = 'soulModal'; w.className = 'modal show-modal soul-modal';
    w.innerHTML = `<div class="show-tray"><h2 class="draft-sign">${L('魂匣', '魂匣', 'Soul Box')}</h2>
      <div class="soul-stage"><canvas></canvas><div class="soul-slots"></div>
        <button type="button" class="soul-turn prev" aria-label="${L('上一顆', '前の玉', 'Previous')}">‹</button><button type="button" class="soul-turn next" aria-label="${L('下一顆', '次の玉', 'Next')}">›</button>
        <button type="button" class="marble-q" aria-label="${L('說明', '説明', 'Help')}">?</button></div>
      <p class="soul-say" role="status"></p>
      <div class="soul-box">${Object.keys(SOULS).map(id => `<button type="button" class="soul-cell" data-id="${id}"><canvas width="156" height="156"></canvas><span></span></button>`).join('')}</div>
      <div class="show-actions"><button type="button" class="show-btn">${L('好了', '閉じる', 'Done')}</button></div></div>`;
    setWood(w);
    const cv = w.querySelector('.soul-stage canvas'), c = cv.getContext('2d'), say = w.querySelector('.soul-say'), slots = w.querySelector('.soul-slots');
    const cells = [...w.querySelectorAll('.soul-cell')].map(el => ({ el, id: el.dataset.id, c: el.querySelector('canvas').getContext('2d') }));
    const rest = () => {
      const any = Object.keys(SOULS).some(soulOwned);
      say.classList.remove('hot');
      say.textContent = !any ? L('磨滿、用滿 10 局，得到它的魂', '磨き切って10回使うと魂が宿る', 'Max a marble, play it 10 times')
        : !save.soulTip ? L('點下面的魂，裝到珠上', '下の魂をタップして込める', 'Tap a soul below to fit it') : T(cur, 'name');
    };
    const tell = t => { say.textContent = t; say.classList.add('hot'); clearTimeout(sayT); sayT = setTimeout(rest, 1800); };
    const put = (id, el) => {
      const res = soulToggle(cur.id, id);
      if (res === 'locked') { sfxWoodThud(); tell(L(`${T(marbleById(id), 'name')}：磨滿、用滿 ${SOUL_USES} 局`, `${T(marbleById(id), 'name')}：磨き切って${SOUL_USES}回使う`, `${T(marbleById(id), 'name')}: max it, play ${SOUL_USES} times`)); return; }
      if (res === 'self') { sfxWoodThud(); tell(L('這顆珠本來就會', 'この玉は元から使える', 'This marble already does that')); return; }
      if (res === 'full') { sfxWoodThud(); tell(L('魂格滿了，先拿下一個', '満杯。先に一つ外そう', 'Full. Take one out first')); return; }
      if (res === 'off') sfxWoodThud();
      else {
        sfxChinJara();
        if (!soulStill() && el) {
          const a = el.getBoundingClientRect(), b = cv.getBoundingClientRect(), i = soulFit(cur.id).indexOf(id), p = soulSlotPos(SOUL_SLOTS[cur.id])[i];
          fly.push({ id, k: 0, from: [a.left + a.width / 2 - b.left, Math.min(b.height + 10, a.top - b.top)], to: [b.width / 2 + p[0], b.height / 2 + 12 + p[1]] });
        }
        if (!save.soulTip) { save.soulTip = 1; persist(); }
      }
      draw();
      if (res === 'swap') tell(L('倍率魂只能裝一個，已換上', '倍率の魂は一つだけ。入れ替えた', 'Only one multiplier soul. Swapped'));
      else if (res === 'on') tell(`${T(SOULS[id], 'name')}　${L(SOULS[id].fx[0], SOULS[id].fx[1], SOULS[id].fx[2])} ${SOULS[id].fx[3]}`);
    };
    function draw() {
      const f = soulFit(cur.id), n = SOUL_SLOTS[cur.id];
      slots.innerHTML = '';
      soulSlotPos(n).forEach(([x, y], i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.style.left = `calc(50% + ${x}px)`; b.style.top = `calc(50% + ${y + 12}px)`;
        b.setAttribute('aria-label', f[i] ? L(`拿下${T(SOULS[f[i]], 'name')}`, `${T(SOULS[f[i]], 'name')}を外す`, `Remove ${T(SOULS[f[i]], 'name')}`) : L('空的魂格', '空きの魂枠', 'Empty slot'));
        b.addEventListener('click', () => { if (f[i]) put(f[i]); else tell(L('點下面的魂，裝到珠上', '下の魂をタップして込める', 'Tap a soul below to fit it')); });
        slots.appendChild(b);
      });
      const hint = save.soulTip ? null : cells.find(x => soulOwned(x.id) && x.id !== cur.id);
      cells.forEach(x => {
        const own = soulOwned(x.id), lv = save.unlockedMarbles.includes(x.id) ? marbleLv(x.id) : 0;
        x.el.className = `soul-cell${own ? '' : ' locked'}${f.includes(x.id) ? ' in' : ''}${x.id === cur.id && own ? ' self' : ''}${hint === x ? ' hint' : ''}`;
        x.el.setAttribute('aria-label', T(SOULS[x.id], 'name'));
        x.el.querySelector('span').innerHTML = own ? soulFx(x.id) : `<i>${L('磨', '研磨', 'Lv')} <b>${lv}/${MARBLE_LV_MAX}</b></i><i>${L('用', '使用', 'Use')} <b>${Math.min(SOUL_USES, marbleUses(x.id))}/${SOUL_USES}</b></i>`;
      });
      rest();
    }
    const size = () => { const b = cv.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1); if (cv.width !== Math.round(b.width * d)) { cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d); } c.setTransform(d, 0, 0, d, 0, 0); return [b.width, b.height]; };
    const paint = t => {
      const [W, H2] = size(), f = soulFit(cur.id), P = soulSlotPos(SOUL_SLOTS[cur.id]), cx = W / 2, cy = H2 / 2 + 12, flying = id => fly.some(q => q.id === id);
      if (!soulFelt) { // 絨布細毛
        soulFelt = document.createElement('canvas'); soulFelt.width = soulFelt.height = 160;
        const q = soulFelt.getContext('2d'); q.lineWidth = 0.7;
        for (let i = 0; i < 5200; i++) { const a = Math.random() * 6.28, x = Math.random() * 160, y = Math.random() * 160; q.strokeStyle = i % 2 ? 'rgba(255,190,170,.09)' : 'rgba(20,0,0,.16)'; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); q.stroke(); }
      }
      c.clearRect(0, 0, W, H2); c.fillStyle = c.createPattern(soulFelt, 'repeat'); c.fillRect(0, 0, W, H2);
      P.forEach(([dx, dy], i) => {
        const x = cx + dx, y = cy + dy, id = f[i];
        if (id && !flying(id)) { // 一道光連進珠心
          const g = c.createLinearGradient(x, y, cx, cy); g.addColorStop(0, SOULS[id].col); g.addColorStop(1, 'rgba(255,255,255,0)');
          c.strokeStyle = g; c.lineWidth = 5 + Math.sin(t * 4 + i) * 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + cx) / 2 + Math.sin(t * 2 + i) * 12, (y + cy) / 2 + Math.cos(t * 2 + i) * 9, cx, cy); c.stroke();
        }
        drawSoulRing(c, x, y, 24);
        if (id && !flying(id)) drawSoul(c, id, x, y, 14, t + i);
      });
      c.save(); c.translate(cx + 6, cy + 42); c.scale(1, 0.3); const sh = c.createRadialGradient(0, 0, 0, 0, 0, 62); sh.addColorStop(0, 'rgba(0,0,0,.85)'); sh.addColorStop(0.5, 'rgba(0,0,0,.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sh; c.fillRect(-64, -64, 128, 128); c.restore();
      drawMarbleShowa(c, cur, cx, cy, 43);
      const on = f.filter(id => !flying(id));
      soulOrbit(c, on, cx, cy, 55, 7, t, false);
      fly = fly.filter(q => {
        q.k = Math.min(1, q.k + 0.045); const e = 1 - Math.pow(1 - q.k, 3);
        drawSoul(c, q.id, q.from[0] + (q.to[0] - q.from[0]) * e, q.from[1] + (q.to[1] - q.from[1]) * e - Math.sin(e * Math.PI) * 50, 14 + Math.sin(e * Math.PI) * 8, t);
        return q.k < 1;
      });
      cells.forEach((x, i) => {
        x.c.setTransform(3, 0, 0, 3, 0, 0); x.c.clearRect(0, 0, 52, 52);
        if (!soulOwned(x.id)) { x.c.globalAlpha = 0.4; drawMarbleShowa(x.c, marbleById(x.id), 26, 28, 13); x.c.globalAlpha = 1; }
        else if (!f.includes(x.id)) drawSoul(x.c, x.id, 26, 31, 13, t + i * 0.7);
      });
    };
    const turn = d => { cur = mine[(mine.indexOf(cur) + d + mine.length) % mine.length]; fly = []; clearTimeout(sayT); sfxBrassPin(4); draw(); };
    w.querySelector('.prev').addEventListener('click', () => turn(-1));
    w.querySelector('.next').addEventListener('click', () => turn(1));
    if (mine.length < 2) w.querySelectorAll('.soul-turn').forEach(b => b.remove());
    w.querySelector('.marble-q').addEventListener('click', () => { sfxWoodThud(); openFeatureCard(FEATURES.find(x => x.id === 'soul'), true); });
    cells.forEach(x => x.el.addEventListener('click', () => put(x.id, x.el)));
    w.querySelector('.show-btn').addEventListener('click', () => { sfxWoodThud(); clearTimeout(sayT); w.remove(); marbleSel = cur.id; renderHub(); });
    (eventModal.parentNode || document.body).appendChild(w);
    draw();
    soulLoop(w, paint);
  }
  // 磨滿得到魂：先亮相，再帶去裝在另一顆珠上
  function openSoulGain(id) {
    const so = SOULS[id], own = save.unlockedMarbles.filter(x => x !== id && SOUL_SLOTS[x]);
    const to = own.includes(save.equippedMarble) ? save.equippedMarble : own.sort((a, b) => SOUL_SLOTS[b] - SOUL_SLOTS[a])[0];
    openDemoPaper({
      title: T(so, 'name'), tag: L('得到魂', '魂を入手', 'NEW SOUL'), say: `${L(so.fx[0], so.fx[1], so.fx[2])} ${so.fx[3]}`,
      demo: (c, s) => {
        c.fillStyle = '#4a1511'; c.fillRect(0, 0, 300, 170);
        const k = Math.min(1, s / 0.9), e = 1 - Math.pow(1 - k, 3);
        soulPuff(c, so.col, 150, 92, 60 + e * 70, 0.4 * e); c.globalAlpha = 1;
        drawSoul(c, id, 150, 120 - e * 18, 12 + e * 26, s);
      },
      buttons: to ? [[L('等一下', 'あとで', 'Later'), 'ghost', () => {}], [L('裝上', '込める', 'Fit it'), '', () => openSoulBox(to)]] : [[L('收進魂匣', '魂匣へ', 'Keep it'), '', () => {}]]
    });
    sfxRegionUnlock();
  }

  // ===== 彈珠盒（2026-12-15）：一格一顆珠的木盒，點珠子滾到上面的絨布墊 =====
  function buildMarbleBox() {
    const list = MARBLES.concat(GIFT_MARBLES).filter(m => featureOn('marbles') || m.id === 'brass' || m.id === 'glass' || save.unlockedMarbles.includes(m.id));
    const box = document.createElement('section');
    box.className = 'mbox full-span-card';
    box.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    box.innerHTML = '<div class="mbox-stage"></div><div class="mbox-tray"></div>';
    const stage = box.querySelector('.mbox-stage'), tray = box.querySelector('.mbox-tray');
    const cells = {};
    const paintStage = roll => {
      const m = list.find(x => x.id === marbleSel);
      const owned = save.unlockedMarbles.includes(m.id), eq = save.equippedMarble === m.id;
      const lv = marbleLv(m.id), tm = tunedMarble(m, lv);
      // 「?」裡的數值：還能研磨就寫成「現在 → 磨完」，兩邊都是 0 的不列
      const nx = owned && lv < MARBLE_LV_MAX ? tunedMarble(m, lv + 1) : null;
      const statRows = [
        [L('初值', '初値', 'Base'), x => String(x.baseVal)],
        [L('每撞', '衝突毎', 'Per hit'), x => `+$${x.hitBonus || 0}`],
        [L('每袋', '全袋', 'Slots'), x => `+${x.slotAdd || 0}`],
        [L('落袋', '入賞', 'Payout'), x => `x${Number((x.valMult * (x.mainPay || x.payMult || 1)).toFixed(2))}`]
      ].map(([k, f]) => [k, f(tm), f(nx || tm)]).filter(([, now, next]) => now !== next || (now !== '+$0' && now !== '+0'));
      stage.innerHTML = `
        <div class="mbox-cushion"><canvas width="330" height="330"></canvas></div>
        <div class="mbox-info">
          <div class="mbox-name"><h3>${escHtml(T(m, 'name'))}</h3><button type="button" class="marble-q" aria-label="${L('詳細數值', '詳しい数値', 'Details')}">?</button></div>
          ${marbleHook(m)}
        </div>
        <div class="mbox-detail">${marbleTips(m)}<dl>${statRows.map(([k, now, next]) => `<dt>${k}</dt><dd>${now}${now === next ? '' : ` → <b>${next}</b>`}</dd>`).join('')}</dl>${nx ? `<small>${L('→ 再研磨一級（闖關用）', '→ 次の研磨（ステージ用）', '→ next polish (stages only)')}</small>` : ''}</div>
        <div class="mbox-acts"></div>`;
      const cv = stage.querySelector('canvas');
      drawMarbleShowa(cv.getContext('2d'), m, 165, 165, 132);
      if (roll && cv.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cv.animate([{ transform: 'translateX(150%) rotate(400deg)' }, { transform: 'translateX(-7%) rotate(-18deg)', offset: 0.78 }, { transform: 'none' }], { duration: 430, easing: 'cubic-bezier(.2,.7,.3,1)' });
      }
      stage.querySelector('.marble-q').addEventListener('click', () => stage.classList.toggle('show-detail'));
      const acts = stage.querySelector('.mbox-acts');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'show-btn';
      if (eq) {
        btn.className += ' worn'; btn.textContent = L('使用中', '使用中', 'In use'); btn.disabled = true;
      } else if (owned) {
        btn.textContent = L('換上', '使う', 'Use');
        btn.addEventListener('click', () => { save.equippedMarble = m.id; persist(); sfxWoodThud(); renderHub(); });
      } else if (m.gift) {
        btn.className += ' ghost'; btn.textContent = L('累計好禮送', '累計特典', 'Gift only'); btn.disabled = true;
      } else {
        btn.innerHTML = `${L('買', '購入', 'Buy')}<span class="cost"><i class="pu ingot"></i>${m.price.toLocaleString()}</span>`;
        btn.disabled = save.gems < m.price;
        btn.addEventListener('click', () => {
          if (save.gems >= m.price) {
            save.gems -= m.price; save.unlockedMarbles.push(m.id); save.equippedMarble = m.id;
            persist(); sfxChinJara(); renderHub();
          }
        });
      }
      acts.appendChild(btn);
      // 研磨：擁有的彈珠從 Lv.0 磨到 Lv.3，Lv.2→Lv.3 貴很多但數值跳得大；只在主線生效
      if (owned) {
        const pips = `<span class="marble-pips" role="img" aria-label="Lv.${lv}">${[1, 2, 3].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</span>`;
        const up = document.createElement('button');
        up.type = 'button'; up.className = 'show-btn ghost polish';
        if (lv >= MARBLE_LV_MAX) {
          const wait = featureOn('soul') && SOULS[m.id] && !soulOwned(m.id); // 磨滿了還差幾局才有魂
          up.innerHTML = `${pips}${wait ? L(`得魂 ${marbleUses(m.id)}/${SOUL_USES} 局`, `魂まで ${marbleUses(m.id)}/${SOUL_USES}回`, `Soul ${marbleUses(m.id)}/${SOUL_USES}`) : L('磨滿', '研磨最大', 'Max')}`; up.disabled = true; up.classList.add('worn');
        } else {
          const cost = marbleUpCost(m, lv + 1);
          up.innerHTML = `<span class="lbl">${L('研磨', '研磨', 'Polish')}${pips}</span><span class="cost"><i class="pu ingot"></i>${cost.toLocaleString()}</span>`;
          up.disabled = save.gems < cost;
          up.addEventListener('click', () => {
            if (save.gems < cost) return;
            save.gems -= cost;
            save.marbleLv = { ...(save.marbleLv || {}), [m.id]: lv + 1 };
            persist(); sfxChinJara(); renderHub();
          });
        }
        acts.appendChild(up);
      }
      if (featureOn('soul')) stage.appendChild(buildSoulStrip(m, owned));
    };
    if (!list.some(m => m.id === marbleSel)) marbleSel = list.some(m => m.id === save.equippedMarble) ? save.equippedMarble : list[0].id;
    list.forEach(m => {
      const owned = save.unlockedMarbles.includes(m.id), eq = save.equippedMarble === m.id, lv = marbleLv(m.id);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `mbox-cell${owned ? ' owned' : ''}${m.id === marbleSel ? ' sel' : ''}`;
      const tag = eq ? `<em class="use">${L('使用中', '使用中', 'In use')}</em>`
        : owned ? (lv ? `<em class="lv">${'<i></i>'.repeat(lv)}</em>` : '')
        : m.gift ? `<em>${L('好禮', '特典', 'Gift')}</em>`
        : `<em class="${save.gems >= m.price ? 'can' : ''}"><i class="pu ingot"></i>${m.price.toLocaleString()}</em>`;
      b.innerHTML = `<span class="mbox-well"><canvas width="198" height="198"></canvas>${tag}</span><b>${escHtml(T(m, 'name'))}</b>`;
      drawMarbleShowa(b.querySelector('canvas').getContext('2d'), m, 99, 99, 78);
      b.addEventListener('click', () => {
        if (marbleSel === m.id) return;
        cells[marbleSel].classList.remove('sel');
        marbleSel = m.id; b.classList.add('sel');
        stage.classList.remove('show-detail');
        sfxMarbleKnock(m.id); paintStage(true);
      });
      cells[m.id] = b;
      tray.appendChild(b);
    });
    paintStage(false);
    return box;
  }

  // ===== 齒輪牆（2026-12-15）：十二項改造＝十二顆互相咬合的齒輪，改一級整面牆轉起來 =====
  const GEAR_WALL = ['tulipBoost', 'tulipOpening', 'edgeSpring', 'linkReach', 'wrenchUses', 'nudgeCap', 'extraDrops', 'starForge', 'draftSlots', 'startRelic', 'doubleDraft', 'lossRefund'];
  // 每項只講一個數字：[中, 日, 英]、等級 → 顯示值（改平衡時要跟實際公式一起改）
  const UPG_FX = {
    tulipBoost:    [['大當倍率', '大当り倍率', 'Jackpot multi'], v => `+${2 + v}`],
    tulipOpening:  [['開波先開花瓣', '開始時の花弁', 'Petals at start'], v => `${v}`],
    edgeSpring:    [['邊溝救珠（每邊）', '端溝で救出（片側）', 'Edge saves (each side)'], v => `${v}`],
    linkReach:     [['每關多牽繩', '縄の追加／台', 'Extra ropes / table'], v => `+${LINK_REACH[v]}`],
    wrenchUses:    [['每波可拔細釘', '小釘抜き／波', 'Fine pins / wave'], v => L(`${v} 根`, `${v}本`, `${v}`)],
    nudgeCap:      [['拍進正中央', '揺らして中央', 'Nudged into center'], v => `+${NUDGE_JP[v]}`],
    extraDrops:    [['每波彈珠', '配給玉／波', 'Marbles / wave'], v => `${5 + v}`],
    starForge:     [['開局成對零件', '開幕の同種ペア', 'Starting pairs'], v => `${v}`],
    draftSlots:    [['補給的金札', '補給の金札', 'Golden cards'], v => L(`${v} 張`, `${v}枚`, `${v}`)],
    startRelic:    [['開局御守', '開幕お守り', 'Starting relics'], v => `${v}`],
    doubleDraft:   [['一次拿兩張', '二枚取り', 'Double picks'], v => L(`${v} 次`, `${v}回`, `x${v}`)],
    lossRefund:    [['沒過關退票', '敗退時の返金', 'Refund on loss'], v => v ? `${Math.round(LOSS_REFUND[v] * 100)}%` : '25%']
  };
  const GEAR_TEETH = 16;
  function drawWallGear(cv, state, odd) {
    const c = cv.getContext('2d'), W = cv.width, N = GEAR_TEETH;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W);
    c.setTransform(W / 112, 0, 0, W / 112, W / 2, W / 2); // 一格寬＝100，節圓半徑 50，齒頂伸到隔壁
    const [hi, mid, lo] = { max: ['#fff0b4', '#dba93f', '#8a5c16'], on: ['#e0b273', '#a86c35', '#5c3416'], off: ['#a49c92', '#6f675f', '#3a342f'] }[state];
    const p = Math.PI * 2 / N, off = odd ? p / 2 : 0;
    c.beginPath();
    for (let i = 0; i < N; i++) {
      const a = i * p + off;
      [[-0.3, 45.5], [-0.17, 53.5], [0.17, 53.5], [0.3, 45.5]].forEach(([k, r]) => c.lineTo(Math.cos(a + p * k) * r, Math.sin(a + p * k) * r));
    }
    c.closePath();
    c.moveTo(30, 0); c.arc(0, 0, 30, 0, Math.PI * 2, true);
    const g = c.createRadialGradient(0, 0, 28, 0, 0, 54);
    g.addColorStop(0, lo); g.addColorStop(0.22, mid); g.addColorStop(0.55, hi); g.addColorStop(0.72, mid); g.addColorStop(1, lo);
    c.fillStyle = g; c.fill('evenodd');
    c.lineWidth = 1.8; c.strokeStyle = '#160e0a'; c.lineJoin = 'round'; c.stroke();
    // 輪身的鉚釘：轉動時看得出在轉
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + off;
      c.beginPath(); c.arc(Math.cos(a) * 37.5, Math.sin(a) * 37.5, 2.6, 0, Math.PI * 2);
      c.fillStyle = '#2a1a10'; c.fill();
    }
  }
  // 拔釘巧手：每波能拔幾根細釘。名台用公定改造，維持原本「多拔 1 次」，達標分數才不用重算
  const pinPullMax = () => (soloExtras() ? Math.min(2, upg('wrenchUses')) : 0);
  const canPullPin = () => run.pinPulls > 0 || (hasRelic('kugi_nuki') && run.wrenchLeft >= 2);
  function buildGearWall() {
    const ups = GEAR_WALL.map(id => UPGRADES.find(u => u.id === id)).filter(Boolean);
    const lvOf = u => Math.min(u.max, save.upgrades[u.id] || 0);
    const sec = document.createElement('section');
    sec.className = 'gwall full-span-card';
    sec.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    sec.innerHTML = '<div class="gwall-plate"></div><div class="gwall-board"></div>';
    const plate = sec.querySelector('.gwall-plate'), board = sec.querySelector('.gwall-board');
    if (!ups.some(u => u.id === upgSel)) upgSel = (ups.find(u => lvOf(u) < u.max && save.gems >= upgradeCost(u, lvOf(u))) || ups.find(u => lvOf(u) < u.max) || ups[0]).id;
    const cells = {};
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isOdd = i => (i % 4 + Math.floor(i / 4)) % 2 === 1;
    // 相鄰兩顆反向轉，轉整數齒停下來還是咬著
    const spin = (teeth, ms) => {
      if (still) return;
      ups.forEach((u, i) => {
        const cv = cells[u.id].querySelector('.gear');
        if (cv.animate) cv.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${(isOdd(i) ? -1 : 1) * teeth * 360 / GEAR_TEETH}deg)` }], { duration: ms, easing: 'cubic-bezier(.3,0,.25,1)' });
      });
    };
    const dots = (lv, max) => Array.from({ length: max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('');
    const paintCell = (u, i) => {
      const lv = lvOf(u), b = cells[u.id], max = lv >= u.max;
      b.className = `gwall-cell${max ? ' max' : lv ? ' on' : ''}${u.id === upgSel ? ' sel' : ''}`;
      drawWallGear(b.querySelector('.gear'), max ? 'max' : lv ? 'on' : 'off', isOdd(i));
      b.querySelector('.gwall-dots').innerHTML = dots(lv, u.max);
    };
    const paintPlate = () => {
      const u = ups.find(x => x.id === upgSel), lv = lvOf(u), max = lv >= u.max, cost = upgradeCost(u, lv);
      const [lbl, val] = UPG_FX[u.id];
      plate.innerHTML = `<div class="gwall-name"><h3>${escHtml(T(u, 'name'))}</h3><span class="gwall-dots">${dots(lv, u.max)}</span><button type="button" class="marble-q" aria-label="${L('說明', '説明', 'Details')}">?</button></div>
        <div class="gwall-row"><div class="gwall-fx"><small>${L(...lbl)}</small><b>${max ? val(lv) : `<s>${val(lv)}</s><i>➜</i>${val(lv + 1)}`}</b></div></div>
        <p class="gwall-desc">${escHtml(T(u, 'desc'))}</p>`;
      plate.querySelector('.marble-q').addEventListener('click', () => plate.classList.toggle('show-detail'));
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = `show-btn${max ? ' worn' : ''}`;
      if (max) { btn.textContent = L('改滿', 'MAX', 'MAX'); btn.disabled = true; }
      else {
        btn.innerHTML = `${L('改造', '改造', 'Upgrade')}<span class="cost"><i class="pu ingot"></i>${cost.toLocaleString()}</span>`;
        btn.disabled = save.gems < cost;
        btn.addEventListener('click', () => {
          if (save.gems < cost || (save.upgrades[u.id] || 0) >= u.max) return;
          save.gems -= cost; save.upgrades[u.id] = lv + 1;
          persist(); sfxChinJara();
          hubGemsEl.textContent = save.gems;
          ups.forEach(paintCell); paintPlate(); spin(4, 1000);
        });
      }
      plate.querySelector('.gwall-row').appendChild(btn);
    };
    ups.forEach((u, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<canvas class="gear" width="336" height="336"></canvas><canvas class="ico" width="168" height="168"></canvas><span class="gwall-dots"></span><span class="gwall-tag"><b>${escHtml(T(u, 'name'))}</b></span>`;
      cells[u.id] = b;
      drawUpgradeIcon(b.querySelector('.ico'), u.id);
      b.addEventListener('click', () => {
        if (upgSel === u.id) return;
        upgSel = u.id; plate.classList.remove('show-detail');
        ups.forEach(x => cells[x.id].classList.toggle('sel', x.id === upgSel));
        paintPlate(); sfxGearTick(); spin(1, 320);
      });
      board.appendChild(b);
      paintCell(u, i);
    });
    paintPlate();
    return sec;
  }

  // ===== 商店分頁 =====
  // 付費品項一律走 Google Play 帳單（見下面的 IAP_PRODUCTS）；這裡的新台幣只是沒接到商店時的備援顯示
  const SHOP_INGOT_PACKS = [
    { n: 150, price: 30, icon: 'ingot' }, { n: 825, price: 150, icon: 'ingot' }, { n: 1750, price: 300, icon: 'ingot2' },
    { n: 3750, price: 590, icon: 'ingot2' }, { n: 8250, price: 1190, icon: 'ingot3' }, { n: 17500, price: 2390, icon: 'ingot3' }
  ];
  const SHOP_MONTHLY = { now: 500, daily: 50, price: 150 }; // 月卡：立刻 500＋每天 50×30＝2,000，約同價直購 825 的 2.4 倍
  // 2026-12-13 調降：原本 600＋120×30＝4,200（5.1 倍），月卡比最大包還划算 4 倍，三個大額包形同陳列品
  // 新手包：御用金數與價格（NT$），另含御守一個、限定落款。
  // 估價（御用金）：使用者定整包約 NT$600 → 御守 600＋落款 1,200（加上 1,500 御用金共 3,300）。
  // 總價值換成 NT$ 用同價御用金包的匯率（NT$150＝825），算出來約 NT$600、75% OFF。
  const SHOP_STARTER = { n: 1500, price: 150, charmVal: 600, sealVal: 1200 };
  // ---------- Google Play 帳單（cordova-plugin-purchase，掛在 window.CdvPurchase）----------
  // 流程：手機付完款拿到 purchaseToken → sp_purchase_claim 記成待查證 → 查證伺服器拿 Google Play
  //       Developer API 核對 → sp_purchase_done 才入帳。手機這邊一毛錢都不加，改存檔也沒用。
  // 這份目錄要跟 supabase/wallet.sql 的 sp_products 一致（商品 ID、新台幣定價），改了兩邊都要改。
  const IAP_PRODUCTS = [
    { id: 'gold_150',   nt: 30 },   { id: 'gold_825',   nt: 150 },  { id: 'gold_1750',  nt: 300 },
    { id: 'gold_3750',  nt: 590 },  { id: 'gold_8250',  nt: 1190 }, { id: 'gold_17500', nt: 2390 },
    { id: 'starter_pack', nt: 150, once: true },
    { id: 'monthly_card', nt: 150 },
    { id: 'dojo_pass',    nt: 150 },
    { id: 'piggy_open',   nt: 90 },
    { id: 'pass_paid',    nt: 150 }
  ];
  let iapReady = false;      // 商店目錄抓到了，可以賣
  let iapBusy = '';          // 正在結帳的商品 ID
  const iapPrices = {};      // 商品 ID → Google Play 給的在地化價格字串（例如 NT$150、¥600）

  function iapPlugin() { const C = globalThis.CdvPurchase; return C && C.store ? C : null; }
  function shopBillingReady() { return iapReady && !!iapPlugin(); }
  // 有接到商店就用 Google Play 的在地化價格，沒有就顯示我們自己的新台幣定價
  function iapPriceLabel(id, nt) { return iapPrices[id] || `NT$${Number(nt || 0).toLocaleString()}`; }
  function iapRepaint() { if (activeTab === 'shop' && !run && !hubView.classList.contains('hidden')) renderHub(); }

  function iapInit() {
    const C = iapPlugin();
    if (!C || iapInit.done) return;
    iapInit.done = true;
    const store = C.store, P = C.Platform.GOOGLE_PLAY;
    store.verbosity = C.LogLevel.WARNING;
    store.register(IAP_PRODUCTS.map(x => ({
      id: x.id, type: x.once ? C.ProductType.NON_CONSUMABLE : C.ProductType.CONSUMABLE, platform: P
    })));
    store.when()
      .productUpdated(() => { iapReadPrices(store); iapRepaint(); })
      .approved(tr => iapApprove(tr))
      .finished(() => { iapBusy = ''; iapRepaint(); });
    store.error(e => {
      iapBusy = '';
      // 使用者自己按取消不用再吵他
      if (!e || e.code !== C.ErrorCode.PAYMENT_CANCELLED) {
        walletToast(L('購買沒有完成，請稍後再試。', '購入が完了しませんでした。', 'The purchase did not go through.'));
      }
      iapRepaint();
    });
    store.initialize([P])
      .then(() => { iapReady = true; iapReadPrices(store); iapRepaint(); })
      .catch(() => { iapInit.done = false; });
  }
  function iapReadPrices(store) {
    IAP_PRODUCTS.forEach(x => {
      const prod = store.get(x.id);
      const offer = prod && typeof prod.getOffer === 'function' ? prod.getOffer() : null;
      const price = offer && offer.pricingPhases && offer.pricingPhases[0] && offer.pricingPhases[0].price;
      if (price) iapPrices[x.id] = price;
    });
  }

  // 付款完成：先把收據記到伺服器（待查證），記成功才 finish（消耗）。
  // 沒記成功就不 finish，CdvPurchase 下次開遊戲會把這筆再送一次，錢不會白花。
  async function iapApprove(tr) {
    const id = tr && tr.products && tr.products[0] && tr.products[0].id;
    const np = (tr && tr.nativePurchase) || {};
    const token = np.purchaseToken || np.token || '';
    if (!id || !token) { try { tr.finish(); } catch (_) {} return; }
    try {
      await ladderRpc('sp_purchase_claim', { p_product: id, p_token: token, p_order: np.orderId || null });
    } catch (e) {
      walletToast(walletErrText(e));
      return;
    }
    try { tr.finish(); } catch (_) {}
    walletToast(L('收到了，正在對帳…', '受け取りました。確認中…', 'Received. Confirming…'));
    iapAwait();
  }
  // 等查證伺服器處理完（約一分鐘內）。查完 sp_sync 就會把御用金帶回來。
  function iapAwait(left) {
    const n = left == null ? 12 : left;
    walletSync().then(st => {
      if (st && Number(st.pending_buys) > 0) {
        if (n > 0) { setTimeout(() => iapAwait(n - 1), 5000); return; }
        walletToast(L('還在對帳，稍後重開遊戲就會入帳。', '確認中です。後ほど反映されます。', 'Still confirming; it will arrive shortly.'));
      } else {
        walletToast(L('入帳完成。', '受け取り完了。', 'All set.'));
      }
      renderHub();
    }).catch(() => {});
  }

  function iapBuy(id) {
    const C = iapPlugin();
    if (!shopBillingReady() || !C || iapBusy) return;
    const prod = C.store.get(id);
    const offer = prod && typeof prod.getOffer === 'function' ? prod.getOffer() : null;
    if (!offer) { walletToast(L('這個商品現在拿不到，請稍後再試。', '商品を取得できません。', 'That product is unavailable right now.')); return; }
    iapBusy = id;
    iapRepaint();
    Promise.resolve(C.store.order(offer)).catch(() => { iapBusy = ''; iapRepaint(); });
  }

  // 第一次儲值前提醒綁定 Google：訪客帳號的購買只綁在這支手機上
  function shopNeedsLink() { return netHasServer() && !authLinked(); }
  // 付費品項的說明頁。productId 要在 IAP_PRODUCTS 裡；nt 是沒接到商店時的備援價格。
  function shopPaidSheet(lines, nt, productId) {
    return () => {
      const warn = shopNeedsLink();
      const price = iapPriceLabel(productId, nt);
      const ready = shopBillingReady();
      const buy = ready
        ? { label: iapBusy === productId ? L('結帳中…', '処理中…', 'Processing…') : price,
            disabled: !!iapBusy || warn, cls: 'primary', onClick: () => iapBuy(productId) }
        : { label: L(`${price}・上架後開放`, `${price}・近日`, `${price} · after launch`), disabled: true, cls: 'secondary' };
      return {
        info: lines.concat([
          warn ? `<span class="ms-warn">${L('你還是訪客帳號：買的東西只綁在這支手機上，換手機或清除資料就沒了。建議先綁定 Google 帳號。', 'ゲストのままだと購入品はこの端末だけに紐付きます。先に Google 連携を。', 'As a guest, purchases stay on this device only. Link Google first.')}</span>` : '',
          ready
            ? `<span class="ms-note">${L('透過 Google Play 帳單付款，入帳前會先由伺服器核對收據。', 'Google Play で決済し、サーバーがレシートを確認してから反映されます。', 'Paid through Google Play; the server checks the receipt before crediting.')}</span>`
            : `<span class="ms-note">${L('價格暫定。上架後透過 Google Play 帳單購買。', '価格は仮。リリース後 Google Play で購入。', 'Tentative price. Purchased via Google Play billing after launch.')}</span>`
        ].filter(Boolean)),
        buttons: warn
          ? [{ label: L('先綁定 Google 帳號', '先に Google 連携', 'Link Google First'), onClick: () => openAccountSheet() }, buy]
          : [buy]
      };
    };
  }
  // 方案卡（月卡、道場會員）：整列寬的票券／木札，不用小圖示磚
  // 月卡／會員還剩幾天（伺服器給的到期時間；沒買或過期＝0）
  function planDaysLeft(until) {
    const ms = until ? Date.parse(until) - Date.now() : 0;
    return ms > 0 ? Math.ceil(ms / 86400000) : 0;
  }
  // 六包各是一樣東西：幾枚小判 → 封包 → 三方 → 錢袋 → 千兩箱 → 疊起來的千兩箱
  function drawGoldPile(cv, i) {
    const c = cv.getContext('2d');
    if (!walletOn()) { const t = document.createElement('canvas'); t.width = t.height = 192; drawModeIcon(t, ['ingot', 'ingot', 'ingot2', 'ingot2', 'ingot3', 'ingot3'][i]); c.drawImage(t, (cv.width - 192) / 2, cv.height - 196); return; }
    c.scale(cv.width / 108, cv.width / 108);
    c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round';
    const coin = (x, y, w, a) => { c.save(); c.translate(x, y); c.rotate(a || 0); c.lineWidth = 1.3; drawKoban(c, 0, 0, w); c.restore(); };
    const shape = (col, d, w = 1.5) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); c.lineWidth = w; c.stroke(p); };
    const fill = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const text = (s, x, y, px, col) => { c.fillStyle = col; c.font = `900 ${px}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    // 一堆小判：後排往前排畫，底部由箱緣或袋口擋住
    const heap = (x, y, list, w) => list.forEach(([dx, dy, a]) => coin(x + dx, y + dy, w, a));
    const chest = (x, y, w, h) => {
      const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#c68a4c'); g.addColorStop(1, '#7c4a22');
      c.fillStyle = g; c.lineWidth = 1.6; c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.fill(); c.stroke();
      [-0.34, 0.34].forEach(k => { fill('#241912', x + w * k - 3, y - h, 6, h); fill('#d9ae55', x + w * k - 1, y - h + 4, 2, 2); fill('#d9ae55', x + w * k - 1, y - 6, 2, 2); });
      fill('#241912', x - w / 2, y - h, w, 3.4); fill('#241912', x - w / 2, y - 3.4, w, 3.4);
      fill('#f7ebd2', x - 14, y - h / 2 - 7.5, 28, 15); c.lineWidth = 1; c.strokeRect(x - 14, y - h / 2 - 7.5, 28, 15);
      text('千兩', x, y - h / 2 + 0.6, 11, '#a5332a');
    };
    const F = 73;
    if (i === 0) { coin(38, F - 16, 22, -0.35); coin(70, F - 16, 22, 0.35); coin(54, F - 17, 24); }
    else if (i === 1) { // 紙包封金
      coin(32, F - 18, 24, -0.3); coin(76, F - 18, 24, 0.3);
      shape('#fff6e2', `M36 ${F - 40}H72V${F}H36Z`); shape('#ead9b6', `M36 ${F - 40}H72L66 ${F - 33}H42Z`, 1);
      fill('#b8322a', 36, F - 23, 36, 8); shape('#b8322a', `M46 ${F - 27}H62V${F - 11}H46Z`, 1.2); text('封', 54, F - 18.4, 12, '#fff4dc');
    } else if (i === 2) { // 三方
      heap(54, F - 34, [[-11, -10, -0.25], [11, -10, 0.25], [0, -13, 0], [-20, 0, -0.4], [20, 0, 0.4], [-7, 1, -0.1], [8, 1, 0.1]], 19);
      shape('#f7ebd2', `M32 ${F - 24}L54 ${F - 14}L76 ${F - 24}L70 ${F - 12}H38Z`, 1.2);
      shape('#e0b06c', `M22 ${F - 27}H86V${F - 19}H22Z`); shape('#c98f4c', `M34 ${F - 19}H74L77 ${F}H31Z`); c.fillStyle = '#3b2114'; c.beginPath(); c.arc(54, F - 9, 5, 0, Math.PI * 2); c.fill();
    } else if (i === 3) { // 錢袋
      heap(54, F - 48, [[-10, -2, -0.4], [10, -2, 0.4], [0, -6, 0]], 18);
      shape('#b8322a', `M40 ${F - 42}C36 ${F - 36} 20 ${F - 26} 20 ${F - 12}C20 ${F - 2} 30 ${F} 54 ${F}S88 ${F - 2} 88 ${F - 12}C88 ${F - 26} 72 ${F - 36} 68 ${F - 42}Z`);
      shape('#d4574a', `M36 ${F - 49}Q41 ${F - 44} 45 ${F - 49}Q50 ${F - 44} 54 ${F - 49}Q58 ${F - 44} 63 ${F - 49}Q67 ${F - 44} 72 ${F - 49}L68 ${F - 39}H40Z`, 1.3);
      shape('#f0d078', `M38 ${F - 41}H70V${F - 36}H38Z`, 1.2); c.fillStyle = '#f7ebd2'; c.beginPath(); c.arc(54, F - 17, 11, 0, Math.PI * 2); c.fill(); c.lineWidth = 1.2; c.stroke(); text('福', 54, F - 16.4, 15, '#a5332a');
      coin(17, F - 10, 14, -0.5); coin(92, F - 10, 14, 0.5);
    } else if (i === 4) { // 開著的千兩箱
      shape('#6b3d1c', `M22 ${F - 58}H86V${F - 30}H22Z`); fill('#241912', 32, F - 58, 6, 28); fill('#241912', 70, F - 58, 6, 28);
      heap(54, F - 34, [[-21, -5, -0.3], [-7, -10, -0.1], [8, -10, 0.15], [22, -5, 0.35], [-14, 3, 0.1], [0, 1, 0], [15, 3, -0.1]], 18);
      chest(54, F, 72, 31);
    } else { // 兩箱疊起來，滿到掉出來
      heap(54, F - 55, [[-20, -1, -0.3], [-7, -5, -0.1], [8, -5, 0.15], [21, -1, 0.35], [0, 2, 0]], 16);
      chest(54, F - 26, 62, 26); chest(54, F, 80, 26);
      coin(11, F - 12, 16, -0.4); coin(97, F - 12, 16, 0.4); coin(22, F - 10, 15, 0.2); coin(86, F - 10, 15, -0.2);
    }
  }
  function renderShopTab() {
    walletRefresh(() => { if (activeTab === 'shop' && !hubView.classList.contains('hidden')) renderHub(); });
    const U = goldUnit();
    // 招牌＋錢箱；綁定帳號收成一行
    const sign = document.createElement('div');
    sign.className = 'kx-sign full-span-card';
    setWood(sign);
    sign.innerHTML = `<h3>${walletOn() ? L('御用金兌換所', '御用金両替所', 'Koban Exchange') : L('金錠兌換所', '金塊両替所', 'Ingot Exchange')}</h3>
      <span class="kx-purse"><canvas width="66" height="78"></canvas><b>${(walletOn() ? walletGold() : save.gems).toLocaleString()}</b></span>`;
    { const c = sign.querySelector('canvas').getContext('2d'); c.scale(3, 3); c.strokeStyle = INK; c.lineWidth = 1.4; if (walletOn()) drawKoban(c, 11, 13, 17); else drawIngotBar(c, 11, 18, 20); }
    hubContent.appendChild(sign);
    if (netHasServer()) {
      authLoad();
      const linked = authLinked();
      const acc = document.createElement('button');
      acc.type = 'button';
      acc.className = `kx-acc full-span-card${linked ? ' linked' : ''}`;
      acc.innerHTML = `${uiIcon('account')}<span>${linked
        ? L('已綁定 Google', 'Google 連携済み', 'Google linked')
        : L('訪客帳號：先綁定 Google 再購買', 'ゲスト：購入前に Google 連携を', 'Guest: link Google before buying')}</span><i>›</i>`;
      acc.addEventListener('click', () => openAccountSheet());
      hubContent.appendChild(acc);
    }

    // 主打：新手包（限購一次，買過就不再擺出來）
    // 折扣：整包估價（御用金＋御守＋落款，見 SHOP_STARTER）對售價打幾折
    const sN = SHOP_STARTER.n, sP = SHOP_STARTER.price;
    const sRef = SHOP_INGOT_PACKS.find(p => p.price === sP) || SHOP_INGOT_PACKS[0];
    const sWorth = Math.round((sN + SHOP_STARTER.charmVal + SHOP_STARTER.sealVal) * sRef.price / sRef.n / 10) * 10;
    const sOff = Math.round((1 - sP / sWorth) * 100);
    const sBonusTxt = L(`整包價值約 NT$${sWorth.toLocaleString()}，${sOff}% OFF`, `価値 約NT$${sWorth.toLocaleString()}・${sOff}% OFF`, `Worth ~NT$${sWorth.toLocaleString()}, ${sOff}% off`);
    const starter = {
      icon: 'starter', title: L('新手包', '初心者パック', 'Starter Pack'), badge: iapPriceLabel('starter_pack', sP),
      sheet: shopPaidSheet([
        L(`${U} ${sN}・寬口拉桿御守・限定勝利落款`, `${U}${sN}・広口レバー御守・限定落款`, `${sN} ${U} · Wide Plunger charm · exclusive seal`),
        L(`${sBonusTxt}（含御守與限定落款的估價）。`, `${sBonusTxt}（御守・落款の概算込み）。`, `${sBonusTxt} (charm and seal value included).`)
      ], sP, 'starter_pack')
    };
    if (!vsCosOwned('seal', 'hatsu')) {
      const hero = document.createElement('button');
      hero.type = 'button';
      hero.className = 'kx-hero full-span-card';
      const hSeal = VS_COS.seal.find(x => x.id === 'hatsu');
      hero.innerHTML = `<span class="kx-hero-head"><strong>${escHtml(starter.title)}</strong><small>${L('限購一次', '1回限り', 'Once only')}</small></span>
        ${sOff > 0 ? `<span class="kx-off"><b>${sOff}%</b>OFF</span>` : ''}
        <span class="kx-hero-items">
          <span><canvas width="144" height="144"></canvas><b>${sN.toLocaleString()}</b></span>
          <span><canvas width="144" height="144"></canvas><b>${L('寬口拉桿', '広口レバー', 'Wide Plunger')}</b></span>
          <span><span class="kx-seal"><i class="hanko-seal vs-seal seal-hatsu">${escHtml(L(hSeal.zh, hSeal.ja, hSeal.en))}</i></span><b>${L('限定落款', '限定落款', 'Win seal')}</b></span>
        </span>
        <span class="kx-price big">${escHtml(iapPriceLabel('starter_pack', sP))}</span>`;
      const [c1, c2] = hero.querySelectorAll('canvas');
      drawModeIcon(c1, goldIcon('ingot3'));
      drawCharmBadge(c2, 'wide');
      hero.addEventListener('click', () => openModeSheet(starter));
      hubContent.appendChild(hero);
    }

    // 錢架：越大包堆得越高、越划算；價格寫在木架邊的牌子上
    const base = SHOP_INGOT_PACKS[0].n / SHOP_INGOT_PACKS[0].price;
    const packs = document.createElement('div');
    packs.className = 'kx-shelf full-span-card';
    packs.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    setWood(packs);
    SHOP_INGOT_PACKS.forEach((p, i) => {
      const bonus = Math.round((p.n / p.price / base - 1) * 100);
      const ribbon = i === 1 ? L('人氣', '人気', 'Hot') : i === SHOP_INGOT_PACKS.length - 1 ? L('最划算', '一番お得', 'Best') : '';
      const t = {
        icon: goldIcon(p.icon), title: `${p.n} ${U}`, badge: iapPriceLabel(`gold_${p.n}`, p.price), jade: true,
        sheet: shopPaidSheet([`${U} ${p.n}` + (bonus > 0 ? L(`（比最小包多 ${bonus}%）`, `（+${bonus}%）`, ` (+${bonus}%)`) : '')], p.price, `gold_${p.n}`)
      };
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'kx-pack';
      el.innerHTML = `<span class="kx-pile"><em class="${ribbon ? 'hot' : ''}">${ribbon} ${bonus > 0 ? `+${bonus}%` : ''}</em><canvas width="324" height="225"></canvas></span>
        <span class="kx-lip"><b>${p.n.toLocaleString()}</b><span class="kx-price">${escHtml(iapPriceLabel(`gold_${p.n}`, p.price))}</span></span>`;
      drawGoldPile(el.querySelector('canvas'), i);
      el.addEventListener('click', () => openModeSheet(t));
      packs.appendChild(el);
    });
    hubContent.appendChild(packs);

    // 月卡、道場會員：兩張並排紙札。月卡總量約為同價直接買的 2.4 倍
    const M = SHOP_MONTHLY;
    const mTotal = M.now + M.daily * 30;
    const mSame = (SHOP_INGOT_PACKS.find(p => p.price === M.price) || { n: M.price * 5 }).n;
    const mTimes = Math.round(mTotal / mSame * 10) / 10;
    const w = walletState();
    const mLeft = planDaysLeft(w.monthlyUntil), dLeft = planDaysLeft(w.memberUntil);
    const leftTag = n => n > 0 ? `<em class="kx-left">${L(`剩 ${n} 天`, `残り${n}日`, `${n} days left`)}</em>` : '';
    const mPrice = iapPriceLabel('monthly_card', M.price), dPrice = iapPriceLabel('dojo_pass', 150);
    const plans = document.createElement('div');
    plans.className = 'kx-plans full-span-card';
    const addPlan = (tone, t, html) => {
      const el = document.createElement('button');
      el.type = 'button'; el.className = `kx-plan ${tone}`; el.innerHTML = html;
      el.addEventListener('click', () => openModeSheet(t));
      plans.appendChild(el);
    };
    addPlan('month', {
      icon: 'monthly', title: L('月卡', '月パス', 'Monthly Card'), badge: mPrice,
      sheet: shopPaidSheet([
        L(`買下立刻拿 ${M.now} ${U}，之後 30 天每天登入領 ${M.daily}，合計 ${mTotal.toLocaleString()} ${U}（同價直購的 ${mTimes} 倍）。`, `即時${M.now}、以後30日間毎日${M.daily}、計${mTotal.toLocaleString()}（同額購入の${mTimes}倍）。`, `${M.now} now, then ${M.daily} a day for 30 days: ${mTotal.toLocaleString()} total (${mTimes}x the same-price pack).`)
      ], M.price, 'monthly_card')
    }, `<strong>${L('月卡', '月パス', 'Monthly Card')}</strong>${leftTag(mLeft)}
      <span class="kx-plan-body"><small>${L('30 天合計', '30日合計', '30-day total')}</small><b>${mTotal.toLocaleString()}</b><span>${L(`立刻 ${M.now}＋每天 ${M.daily}`, `即時 ${M.now}＋毎日 ${M.daily}`, `${M.now} now + ${M.daily}/day`)}</span></span>
      <span class="kx-price big">${escHtml(mPrice)}</span>`);
    addPlan('dojo', {
      icon: 'member', title: L('道場會員', '道場会員', 'Dojo Pass'), badge: dPrice,
      sheet: shopPaidSheet([
        L('師範難度、對局覆盤、無限師傅練習，30 天', '師範・振返り・無制限練習が30日間。', 'Grandmaster difficulty, match review and unlimited practice for 30 days.'),
        L('不會自動續訂，到期前再買一次會往後接。目前試玩期間這些都免費開放。', '自動更新はありません。試遊期間は無料開放中。', 'It does not auto-renew; buying again extends it. Free during the test period.')
      ], 150, 'dojo_pass')
    }, `<strong>${L('道場會員', '道場会員', 'Dojo Pass')}</strong>${leftTag(dLeft)}
      <span class="kx-plan-body"><small>${L('不自動續訂', '自動更新なし', 'No auto-renewal')}</small><b>${L('30 天', '30日', '30 days')}</b><span>${L('師範・覆盤・練習', '師範・振返り・練習', 'Master · Review · Drills')}</span></span>
      <span class="kx-price big">${escHtml(dPrice)}</span>`);
    hubContent.appendChild(plans);
    hubContent.appendChild(buildPassCard());
    // 累計回饋卡放最下面：不放標題、不放說明文字，點格子才看細節
    hubContent.appendChild(buildCharmLadder());
  }

  // 右上角金錠計數器：今天還有廣告可看就開電視，看完了就開商店
  const hubIngotBox = hubGemsEl.closest('.ingot-box');

  /** 記下這局要飛的金錠：要在結算框還開著時量位置 */
  function queueIngotFly() {
    if (!run || !(run.lastReward > 0 || run.conquerBonus > 0)) return;
    const amount = run.lastReward + (run.doubledReward ? run.adBonus : 0) + (run.conquerBonus || 0);
    const r = endGemReward.getBoundingClientRect();
    const x = r.width ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r.height ? r.top + r.height / 2 : window.innerHeight / 2;
    pendingIngotFly = { amount, x, y };
  }

  /** 金錠一顆顆從 (x,y) 噴開再飛進計數器；每到一顆數字往上跳、計數器彈一下，最後一顆補齊實際持有數 */
  function playIngotFly({ amount, x, y }) {
    const finalVal = save.gems;
    const startVal = Math.max(0, finalVal - amount);
    const target = (ingotIcon && ingotIcon.getBoundingClientRect()) || (hubIngotBox && hubIngotBox.getBoundingClientRect());
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!target || !target.width || hubView.classList.contains('hidden') || reduce || !document.body.animate) {
      hubGemsEl.textContent = finalVal;
      return;
    }
    const tx = target.left + target.width / 2;
    const ty = target.top + target.height / 2;
    const count = Math.max(4, Math.min(12, Math.ceil(amount / 15)));
    let src = '';
    try { src = ingotIcon.toDataURL(); } catch (_) { src = ''; }
    const layer = document.createElement('div');
    layer.className = 'ingot-fly-layer';
    document.body.appendChild(layer);
    let landed = 0;
    for (let i = 0; i < count; i++) {
      const el = document.createElement(src ? 'img' : 'span');
      el.className = 'ingot-fly';
      if (src) { el.src = src; el.alt = ''; }
      layer.appendChild(el);
      // 先往四周噴開一點，再沿弧線收進計數器
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.6;
      const spread = 28 + Math.random() * 34;
      const bx = x + Math.cos(ang) * spread;
      const by = y + Math.sin(ang) * spread * 0.7;
      const mx = (bx + tx) / 2 + (Math.random() - 0.5) * 60;
      const my = Math.min(by, ty) - 40 - Math.random() * 50;
      const anim = el.animate([
        { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(0.4)`, opacity: 0 },
        { transform: `translate(${bx}px, ${by}px) translate(-50%, -50%) scale(1.15)`, opacity: 1, offset: 0.28 },
        { transform: `translate(${mx}px, ${my}px) translate(-50%, -50%) scale(1)`, opacity: 1, offset: 0.62 },
        { transform: `translate(${tx}px, ${ty}px) translate(-50%, -50%) scale(0.55)`, opacity: 0.9 }
      ], { duration: 760, delay: i * 70, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'both' });
      anim.onfinish = () => {
        el.remove();
        landed += 1;
        hubGemsEl.textContent = landed >= count ? finalVal : startVal + Math.round(amount * landed / count);
        if (hubIngotBox) {
          hubIngotBox.classList.remove('ingot-hit');
          void hubIngotBox.offsetWidth;
          hubIngotBox.classList.add('ingot-hit');
        }
        if (landed >= count) {
          sfxChinJara();
          layer.remove();
          setTimeout(() => { if (hubIngotBox) hubIngotBox.classList.remove('ingot-hit'); }, 400);
        } else {
          sfxBrassPin(landed * 3);
        }
      };
    }
  }
  if (hubIngotBox) {
    hubIngotBox.setAttribute('role', 'button');
    hubIngotBox.tabIndex = 0;
    hubIngotBox.addEventListener('click', () => { if (hubView.classList.contains('hidden')) return; if (adTvOn() && adTvLeft() > 0) openAdTv(); else goShop(); });
  }
  // 御用金計數器（帶「＋」）：點了直接跳兌換金錠；鍵盤 Enter／空白也能開
  const hubKobanBox = document.getElementById('kobanBox');
  if (hubKobanBox) {
    hubKobanBox.setAttribute('role', 'button');
    hubKobanBox.tabIndex = 0;
    hubKobanBox.addEventListener('click', () => { if (!hubView.classList.contains('hidden')) openModeSheet(xchTile()); });
    hubKobanBox.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !hubView.classList.contains('hidden')) { e.preventDefault(); openModeSheet(xchTile()); } });
  }
  bTabs.forEach(t => t.addEventListener('click', () => {
    activeTab = t.dataset.tab;
    if (activeTab === 'stages') {
      hubStageView = 'parlor';
      parlorDisplayCh = null;
    }
    if (activeTab === 'codex') codexView = 'quests';
    if (activeTab === 'shop') shopView = defaultShopView();
    if (activeTab === 'rank') rankState.stale = true;
    renderHub();
  }));

  // ---------- Gameplay Engine ----------
  let run = null;

  function relicLv(id) {
    return (run && run.relicLevels && run.relicLevels[id]) || 0;
  }

  // 要先解鎖的緣起物（名匠釘拔）：無盡千本最高紀錄到 unlockWave 波才會出現在補給、開局贈送與老闆事件裡
  function relicUnlocked(r) { return !r.unlockWave || (save.endlessBestWave || 0) >= r.unlockWave; }

  function hasRelic(id) {
    return relicLv(id) > 0;
  }

  function grantRelic(id) {
    if (!run) return;
    if (!run.relicLevels) run.relicLevels = {};
    const cur = run.relicLevels[id] || 0;
    if (cur >= 3) return;
    run.relicLevels[id] = cur + 1;
    if (!run.relics.includes(id)) run.relics.push(id);
    if (!save.discoveredRelics.includes(id)) save.discoveredRelics.push(id);
    if (run.relics.length > save.stats.maxRelicsRun) save.stats.maxRelicsRun = run.relics.length;
    if (id === 'tulip_spring') run.tulipOpen = Math.max(run.tulipOpen, 1 + run.relicLevels[id]);
    if (id === 'kugi_nuki') run.wrenchLeft = (run.wrenchLeft || 0) + 1;
    if (id === 'tanuki_drum') run.dropsLeft = (run.dropsLeft || 0) + 1;
    if (id === 'oni_gawara') run.nudgesLeft = (run.nudgesLeft || 0) + 1;
    persist();
  }

  // 開局零件（2026-12-15 使用者：「零件太少，每局都長很像」）：第二區起每局隨機抽種類，
  // 至少一種是賺錢主力；偏弱的零件多給 1 個補回來。總數跟以前固定配給一樣
  const STARTER_MAIN = ['gold', 'mult', 'fan', 'abacus', 'omikuji'];
  const STARTER_WEAK = ['magnet', 'gong', 'lantern', 'piggy', 'recycle', 'saisen', 'dohyo'];
  function drawStarterParts(inv, ch) {
    // 12-15 第二輪：使用者「起始零件太多」→ 總數砍到約一半，零件要靠補給慢慢湊
    const [kinds, total] = ch <= 2 ? [2, 3] : ch <= 4 ? [2, 4] : ch <= 6 ? [3, 5] : [3, 6];
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const chosen = [pick(STARTER_MAIN)];
    const rest = randomPartKeys().filter(k => k !== chosen[0]).sort(() => Math.random() - 0.5);
    while (chosen.length < kinds) chosen.push(rest.shift());
    chosen.forEach(k => { inv[k] = 1; });
    for (let i = chosen.length; i < total; i++) { const k = chosen[i % chosen.length]; inv[k] += 1; }
    chosen.forEach(k => { if (STARTER_WEAK.includes(k) && inv[k] < 2) inv[k] += 1; });
  }

  // 第一次打第一關：只給教學要用的兩種零件，補給也只出基本款
  const firstStageRun = mode => mode === 'campaign' && !(save.clearedStages || []).length;
  const BASIC_PARTS = ['gold', 'split', 'mult', 'fan'];

  function buildStarterInventory(stageCh = 0, mode = 'campaign') {
    const inv = {};
    Object.keys(PARTS).forEach(k => { inv[k] = 0; });
    if (mode === 'weekly') { inv.split = 2; inv.gold = 1; inv.mult = 1; return inv; } // 全員一樣：改造、回饋零件都不算
    if (mode === 'daily') {
      inv.split = 2; inv.gold = 1; inv.mult = 1;
    } else if (mode === 'campaign') {
      if (stageCh === 0) {
        inv.split = 1; inv.gold = 1; // 第一區配合教學，固定風車＋小判砧
      } else {
        drawStarterParts(inv, stageCh);
      }
    } else {
      inv.split = 1; inv.gold = 1;
    }

    const sf = save.upgrades.starForge || 0;
    const firstKind = Object.keys(inv).find(k => inv[k] > 0) || 'split';
    if (sf >= 1) inv[firstKind] = Math.max(2, inv[firstKind] + 1);
    if (sf >= 2) {
      const k2 = ['gold', 'mult', 'fan'][Math.floor(Math.random() * 3)];
      inv[k2] = Math.max(2, (inv[k2] || 0) + 1);
    } else if (stageCh === 0 && mode !== 'daily' && !firstStageRun(mode)) {
      const keys = randomPartKeys().filter(k => inv[k] === 0);
      const kExtra = keys[Math.floor(Math.random() * keys.length)];
      inv[kExtra] = 1;
    }
    // 儲值回饋限定零件：拿到的每種開局多帶 1 個（每日番付也給，使用者 2026-12-08 拍板）
    (Array.isArray(save.giftParts) ? save.giftParts : []).forEach(k => { if (GIFT_PART_BASE[k]) inv[k] = (inv[k] || 0) + 1; });
    return inv;
  }

  function renderPartDrawer() {
    if (!run) return;
    pegShop.innerHTML = '';
    const keys = Object.keys(PARTS).concat(Object.keys(GIFT_PART_BASE));
    const visibleKeys = keys.filter(k => (run.inventory[k] || 0) > 0);
    // 手上沒有的不畫灰卡，空格補到 5 格；超過 6 種改兩排
    const dense = visibleKeys.length > 6;
    pegShop.style.setProperty('--part-cols', String(dense ? Math.ceil(visibleKeys.length / 2) : Math.max(5, visibleKeys.length)));
    pegShop.classList.toggle('dense-two-row', dense);
    const drawerEl = document.getElementById('mechDrawer');
    if (!drawerEl.dataset.wood) { drawerEl.dataset.wood = '1'; setWood(drawerEl); drawerEl.style.setProperty('--wood-back', `url(${woodTexture('back')})`); }
    drawerEl.classList.toggle('no-parts', !visibleKeys.length); // 用完就收起整排空格，把位置讓給拔釘
    visibleKeys.forEach(k => {
      const pt = PARTS[k];
      const count = run.inventory[k] || 0;
      const hasMate = linkLive() && run.pegs.some(p => linkable(p) && linkBase(p.type) !== linkBase(k));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `part-key ${!run.wrenchMode && run.selectedPeg === k ? 'active' : ''} ${hasMate ? 'has-mate' : ''}`;
      btn.title = T(pt, 'name');
      btn.setAttribute('aria-label', `${T(pt, 'name')} ×${count}`);
      btn.innerHTML = `<canvas width="132" height="132"></canvas><span class="part-count">${count}</span>`;
      const pc = btn.querySelector('canvas').getContext('2d');
      pc.scale(3, 3); // 顯示約 42px，畫三倍大才清楚
      drawShowaPeg(pc, k, 22, 22, 16, run.theme, 2, 0.3, false, 1);
      btn.addEventListener('click', () => {
        run.wrenchMode = false;
        run.selectedPeg = k;
        renderPartDrawer();
        updatePlayHUD();
      });
      // 盤面上這款只有一個（還沒★3）：卡片左上角「升★」直接升那一個，不用再去點盤面
      const upPeg = count > 0 && !run.wrenchMode ? partQuickUpPeg(k) : null;
      if (upPeg) {
        const up = document.createElement('span');
        up.className = 'part-quick-up';
        up.setAttribute('role', 'button');
        up.textContent = L('升★', '★上げ', '★UP');
        up.title = L('直接升盤面上那一個', '盤面の1個を強化', 'Upgrade the one on the board');
        up.addEventListener('click', ev => {
          ev.stopPropagation();
          run.selectedPeg = k;
          if (run.vs) vsInput(run.vs.placer, 'place', { pegId: upPeg.id, part: k });
          else soloStarUp(upPeg, k);
          renderPartDrawer();
          updatePlayHUD();
        });
        btn.appendChild(up);
      }
      pegShop.appendChild(btn);
    });
    if (!dense && visibleKeys.length) for (let i = visibleKeys.length; i < 5; i++) {
      const b = document.createElement('i');
      b.className = 'part-blank';
      pegShop.appendChild(b);
    }
  }

  // 「升★」捷徑的對象：盤面上這款零件剛好一個、還沒滿★3（對戰只看自己擺的，而且要輪到自己擺）
  function partQuickUpPeg(k) {
    if (!run || !run.pegs || k === 'plank') return null;
    let mine = run.pegs.filter(p => p.type === k);
    if (run.vs) {
      const vs = run.vs;
      if (vs.phase !== 'place') return null;
      if (net && vs.placer !== net.side) return null;
      mine = mine.filter(p => p.owner === vs.placer);
    }
    return mine.length === 1 && (mine[0].level || 1) < 3 ? mine[0] : null;
  }
  // 點盤面上已裝的零件：手頭還有同款、但目前選的是別款 → 只把底下的零件列切到那一款（再點一次才升星）
  // 手頭沒有同款時照舊（用選的零件替換、舊的退回手頭）
  function pegTapSelectsPart(peg) {
    if (!run || run.wrenchMode || !peg || !isModPeg(peg) || peg.type === run.selectedPeg) return false;
    if ((run.inventory[peg.type] || 0) <= 0) return false;
    run.selectedPeg = peg.type;
    const pt = PARTS[peg.type];
    if (peg.type === 'plank') addPopup(peg.x, peg.y, L('已選導板・再點翻轉', '導き板選択・もう一度で反転', 'Plank selected · tap to flip'), '#2b1910');
    else addPopup(peg.x, peg.y, (peg.level || 1) >= 3
      ? L(`已選${pt ? T(pt, 'name') : ''}・已滿★3`, `${pt ? T(pt, 'name') : ''}選択・★3済`, `${pt ? T(pt, 'name') : 'Part'} selected · ★3`)
      : L(`已選${pt ? T(pt, 'name') : ''}・再點升星`, `${pt ? T(pt, 'name') : ''}選択・もう一度で★上げ`, `${pt ? T(pt, 'name') : 'Part'} selected · tap again to upgrade`), '#2b1910');
    sfxWoodThud();
    renderPartDrawer();
    updatePlayHUD();
    return true;
  }
  // 單人：同款零件疊上去升星（盤面點擊與「升★」捷徑共用）
  function soloStarUp(peg, part) {
    if (!peg || peg.type !== part || (peg.level || 1) >= 3 || (run.inventory[part] || 0) <= 0) return false;
    peg.level = (peg.level || 1) + 1;
    peg.spinVel = 15;
    run.inventory[part] -= 1;
    save.dailyStats.mergesOrSplits = (save.dailyStats.mergesOrSplits || 0) + 1;
    if (peg.level === 3) save.stats.star3Built = (save.stats.star3Built || 0) + 1;
    if (peg.level === 3 && !run.vs && playOn('branch') && BRANCHES[peg.type]) { peg.branch = null; setTimeout(() => openBranchPick(peg), 120); }
    coachStarred();
    persist();
    addPopup(peg.x, peg.y, peg.level === 3 ? L('極三星!','★3極み!','★3 MAX!') : L('升二星!','★2強化!','★2 UP!'), '#a82b24');
    triggerHaptic([12, 18, 22]);
    sfxChinJara();
    return true;
  }

  function currentWaveBill() {
    if (!run) return 0;
    let base = 0;
    if (run.mode === 'endless') base = Math.round(300 * Math.pow(1.58, run.wave));
    else if (run.week) base = WEEK_BILLS[Math.min(run.wave, WEEK_WAVES - 1)];
    else if (run.mode === 'daily') {
      const dailyBills = [650, 1850, 4400, 8800];
      base = dailyBills[Math.min(run.wave, dailyBills.length - 1)];
    } else {
      base = run.stage.bills[run.wave];
    }
    const mutMult = (run.mutator && run.mutator.id === 'heavy_tax') ? 1.12 : 1;
    return Math.round(base * (run.eventBillMult || 1) * mutMult);
  }

  function currentBoss() {
    if (!run) return null;
    if (run.mode === 'endless') {
      const step = 4;
      if (run.wave > 0 && run.wave % step === step - 1) {
        const list = ['tax', 'edgetrap', 'wind', 'curtain', 'sekisho', 'blizzard', 'tycoon'];
        return list[Math.floor(run.wave / step) % list.length];
      }
      return null;
    }
    return run.stage.boss || null;
  }

  function startStage(stageId, mode = 'campaign', forceCoach = false, opts = {}) {
    stopParlorDemo();
    if (previewRecordId) stopRecordPreview(false);
    ensureDailyFresh();
    let stage = STAGES[stageId];
    let marble = marbleById(save.equippedMarble) || MARBLES[0];
    if (mode === 'versus') marble = MARBLES[0];
    let isLoaner = false;
    if (pendingLoanerMarbleId && mode !== 'daily' && mode !== 'weekly' && mode !== 'versus') {
      const lm = MARBLES.find(m => m.id === pendingLoanerMarbleId);
      if (lm) { marble = lm; isLoaner = true; }
      pendingLoanerMarbleId = null;
    }
    if (mode === 'campaign') marble = tunedMarble(marble); // 研磨只用在主線；對戰、無盡與每日番付有排名，維持原廠數值
    const theme = THEMES.find(t => t.id === save.equippedTheme) || THEMES[0];
    const starterRelics = [];
    const week = mode === 'weekly' ? getWeekConfig() : null;
    const ups = week ? WEEK_UPS : (save.upgrades || {});

    let entryFee = 0;
    if (mode === 'endless' && !forceCoach) {
      const fee = endlessEntryFee();
      if (save.gems < fee) {
        const short = fee - save.gems;
        if (adTvOn() && adTvLeft() > 0) { run = null; renderHub(); openAdTv(short); return; }
        alert(L(`金錠不夠（無盡要 ${fee} 錠）。可先打免費第壹關賺取門票。`, `金塊不足（無尽は ${fee} 必要）。無料の第壱関で稼げます。`, `Not enough ingots (Endless needs ${fee}). Play Stage 1 free to earn ingots.`));
        run = null;
        renderHub();
        return;
      }
      if (fee > 0) {
        save.gems -= fee;
        persist();
      }
      entryFee = fee;
    } else if (mode === 'campaign' && !forceCoach) {
      const fee = stageEntryFee(stage);
      if (fee > 0) {
        if (save.gems < fee) {
          const short = fee - save.gems;
          if (adTvOn() && adTvLeft() > 0) { run = null; renderHub(); openAdTv(short); return; }
          walletToast(L(`金錠不足（需 ${fee}），請先打免費第壹關賺取門票`, `金塊不足（${fee}必要）— 第壱関で稼げます`, `Need ${fee} ingots — play Stage 1 free to earn entry fee`));
          run = null;
          renderHub();
          return;
        }
        save.gems -= fee;
        persist();
      }
      entryFee = fee;
    }

    if (mode === 'daily') {
      const dc = getDailyConfig();
      stage = dc.stage;
      // 每日番付原本大家用同一顆指定彈珠；裝著回饋限定彈珠的人改用自己那顆（使用者 2026-12-08 拍板）
      marble = marble && marble.gift ? marble : dc.marble;
      dc.relics.forEach(r => starterRelics.push(r));
    }

    if (week) { stage = week.stage; marble = week.marble; week.relics.forEach(r => starterRelics.push(r)); }
    if (mode !== 'versus') marble = souledMarble(marble); // 魂每個模式都生效；對戰在 vsMarble 依雙方各自的魂算

    const relicDrops = mode === 'versus' || week ? 0 : (ups.startRelic || 0) + (marble.id === 'shogun' ? 1 : 0);
    for (let rIdx = 0; rIdx < relicDrops; rIdx++) {
      const unpicked = RELICS.filter(r => !starterRelics.includes(r.id) && relicUnlocked(r));
      if (unpicked.length) starterRelics.push(unpicked[Math.floor(Math.random() * unpicked.length)].id);
    }

    applyCabinetTheme(theme);
    const inv = buildStarterInventory(stage.ch || 0, mode);

    const pickedMutator = week ? week.rule : (forceCoach || !save.tutorialDone || mode === 'versus' || (mode === 'campaign' && (stage.ch || 0) === 0) || !featureOn('twists'))
      ? null
      : RUN_MUTATORS[Math.floor(Math.random() * RUN_MUTATORS.length)];
    const craftSetBonus = !week && hasArtifactSet('craft') ? 1 : 0;
    if (week && week.rule.parts) weekGiveParts(inv, week.rule.parts);
    const mutPullBonus = (pickedMutator && pickedMutator.id === 'craftsman_day') ? 1 : 0;
    const mutTulipBonus = (pickedMutator && pickedMutator.id === 'tulip_bloom') ? 2 : (pickedMutator && pickedMutator.id === 'lucky_wind') ? 1 : 0;
    if (pickedMutator && pickedMutator.id === 'craftsman_day') {
      const pKeys = randomPartKeys();
      const rk = pKeys[Math.floor(Math.random() * pKeys.length)];
      inv[rk] = (inv[rk] || 0) + 1;
    }

    const initSpeed = BALL_SPEED;

    const vsSeed = mode === 'versus' ? (vsNextSeed || vsNewSeed()) : null;
    vsNextSeed = null;
    run = {
      simRng: vsSeed ? makeSeededRng(`vs-${vsSeed}`) : null,
      vsSeed,
      vsFixed: mode === 'versus',
      t0: Date.now(),
      mode,
      entryFee,
      stage, marble, theme,
      mutator: pickedMutator,
      synergyActive: isMarbleSynergy(stage.ch || 0, marble.id),
      extraLuckyNextWave: 0,
      wave: 0,
      week,
      dropsLeft: 5 + (ups.extraDrops || 0) + ((week && week.rule.drops) || 0) + (mode === 'campaign' && !forceCoach && mainCharmsOwned().includes('pouch') ? MAIN_CHARMS.pouch.val : 0), // 添玉囊（主線御守）
      ballsThisWave: 0,
      cash: 0,
      basicBonus: 0,
      inventory: inv,
      selectedPeg: 'split',
      wrenchMode: false,
      wrenchLeft: 1 + (mode === 'weekly' ? ups.wrenchUses || 0 : 0) + (marble.id === 'brass' ? 1 : 0) + craftSetBonus + mutPullBonus,
      nudgesLeft: mode === 'campaign' && !featureOn('nudge') ? 0 : 2 + (ups.nudgeCap || 0) + ((week && week.rule.nudges) || 0),
      nudgeCd: 0,
      nudgeKickX: 0,
      edgeSpringsLeft: [ups.edgeSpring || 0, ups.edgeSpring || 0],
      relics: [],
      relicLevels: {},
      mainCharms: mode === 'campaign' && !forceCoach ? Object.keys(MAIN_CHARMS).filter(id => mainCharmsOwned().includes(id)) : [],
      hammerUsed: 0,
      bannerUsed: false,
      bulwarkUsed: 0,
      rerollsUsed: 0,
      jackpotsHit: 0,
      saisenPot: 0,
      coachStep: (forceCoach || !save.tutorialDone) ? 1 : 0,
      coachTargetId: null,
      speed: initSpeed,
      plungerPull: 0,
      plungerDir: 1,
      charging: false,
      tulipOpen: (ups.tulipOpening || 0) + craftSetBonus + mutTulipBonus,
      tulipCd: 0,
      bulbTimer: 0,
      gimmick: { ch: stage.ch || 0, cd: 0, lanternHits: 0, drumFlash: 0, fanFlash: [0, 0], prismFlash: [0, 0], gearFlash: [0, 0], gateFlash: 0, vortexFlash: 0, ventFlash: [0, 0], t: 0 },
      pegs: markGoldSocket(mode === 'versus' ? vsExpandSockets(stage.buildPegs(), stage) : stage.buildPegs(), stage, mode).map((p, idx) => ({ ...p, id: idx, hole: p.type === 'empty', level: 1, charge: 0, hits: 0, flash: 0, spin: 0, spinVel: 0, lucky: false })),
      // 對戰拿掉高處的移動擋板：它會把拉桿瞄得到的洞幾乎全擋住
      movers: stage.movers.filter(mv => mode !== 'versus' || mv.y >= 300).map(mv => ({ ...mv })),
      balls: [],
      particles: [],
      coins: [],
      pillars: [],
      lands: [],
      slams: [],
      waveHold: 0,
      rings: [],
      popups: [],
      shake: 0,
      hitStop: 0,
      slowMoTimer: 0,
      slowMoScale: 1,
      feverFlash: 0,
      eventBillMult: 1,
      eventSlotBonus: 0,
      eventEdgeZero: false,
      eventBaseValBonus: 0,
      eventsSeen: 0,
      isLoanerMarble: isLoaner,
      useMarble: !isLoaner && mode !== 'versus' && marble.id === save.equippedMarble ? marble.id : '', // 打完這局算用過一次（借來的不算）
      gameOver: false
    };
    { const gp = run.pegs.find(p => p.gold); if (gp) addPopup(gp.x, gp.y - 24, L("金孔：零件效果 ×1.5", "金穴：部品効果 ×1.5", "Gold socket: parts ×1.5"), "#8a5a12"); }

    starterRelics.forEach(rid => grantRelic(rid));
    // 名匠釘拔券 2026-12-13 起不再販售（改成無盡解鎖）；之前買的照樣用得掉。第壹關不吃券
    run.pinPulls = pinPullMax();
    if (mode === 'campaign' && stage.id !== 0 && (save.kugiTicket || 0) > 0 && !hasRelic('kugi_nuki')) {
      save.kugiTicket -= 1;
      grantRelic('kugi_nuki');
    }
    gameView.classList.toggle('vs-mode', mode === 'versus');
    gameView.classList.toggle('no-nudge', !playOn('nudge'));
    setCabinetLayout(mode === 'versus');
    vsBar.classList.toggle('hidden', mode !== 'versus');
    vsModal.classList.add('hidden');
    if (mode === 'versus') initVersusState();
    assignLuckyPegs();
    if (stage.id === 0 && (forceCoach || !save.tutorialDone)) {
      const centerPeg = run.pegs.find(p => Math.abs(p.x - 278) < 12 && Math.abs(p.y - 345) < 12);
      const topPeg = run.pegs.find(p => Math.abs(p.x - 316) < 12 && Math.abs(p.y - 255) < 12);
      if (centerPeg) centerPeg.type = 'split';
      if (topPeg) topPeg.type = 'gold';
    }
    document.body.dataset.chapter = String(stage.ch || 0);

    hubView.classList.add('hidden');
    gameView.classList.remove('hidden');
    draftModal.classList.add('hidden');
    endModal.classList.add('hidden');
    renderPartDrawer();
    updatePlayHUD();
    updateCoachUI();
    cgGameplayStart();
    closeBossIntro(false);
    lessonStart();
    // 說明只在第一次遇到時跳：同一區、同一個首領、同一種變異看過就不再擋畫面（上方標籤隨時點得開）
    hideBoardRuleBanner();
    if (run.coachStep) return;
    const ch = stage.ch || 0;
    const seenRule = save.ruleSeen && typeof save.ruleSeen === 'object' ? save.ruleSeen : (save.ruleSeen = {});
    const bossIntro = mode === 'campaign' && stage.id % 3 === 2;
    const key = bossIntro ? `b${ch}` : mode === 'versus' ? `v${ch}` : `r${ch}`;
    const isNew = !seenRule[key];
    const mutKey = run.mutator && !run.week ? `m_${run.mutator.id}` : '';
    const mutNew = mutKey && !seenRule[mutKey];
    if (stage.id === 0 && firstStageRun(mode)) { showBillStamp(400); return; }
    if (isNew) seenRule[key] = 1;
    if (mutNew) seenRule[mutKey] = 1;
    if (isNew || mutNew) persist();
    if (isNew) {
      if (!bossIntro && !run.lesson) showBoardRuleBanner(4500);
      showRegionArrivalStamp(ch, bossIntro ? stage : null);
    } else {
      if (mutNew && !run.lesson) showBoardRuleBanner(4500);
      showBillStamp(400);
    }
  }

  // 劇情過場：全螢幕地區遠景＋底部對話框，逐字顯示，點一下換下一句
  const storyScene = document.getElementById('storyScene');
  const storyBg = document.getElementById('storyBg');
  const storyBadge = document.getElementById('storyBadge');
  const storyTitle = document.getElementById('storyTitle');
  const storyName = document.getElementById('storyName');
  const storyText = document.getElementById('storyText');
  const storyNext = document.getElementById('storyNext');
  const storySkipBtn = document.getElementById('storySkipBtn');
  const storyFace = document.getElementById('storyFace');
  let storyCurFace = null;
  const storyStage = document.getElementById('storyStage');
  let storyCurScene = 0;
  // 劇情畫面：每句台詞在木框裡配一張剪影畫，換畫時舊的往旁邊抽走。
  // line.scene 沒寫就用該區的畫（10＋章節），見 story-art.js
  function storySetScene(n) {
    if (!storyStage || n === storyCurScene) return;
    storyCurScene = n;
    const win = storyStage.querySelector('.story-stage-win');
    const cv = n && window.drawStoryScene ? document.createElement('canvas') : null;
    const ok = !!cv && window.drawStoryScene(cv, n, save.settings.lang);
    storyStage.classList.toggle('hidden', !ok);
    storyScene.classList.toggle('has-stage', ok);
    if (!ok) { win.innerHTML = ''; return; }
    win.querySelectorAll('.out').forEach(o => o.remove());
    const old = win.lastElementChild;
    if (old) { old.className = 'out'; setTimeout(() => old.remove(), 520); cv.className = 'in'; }
    win.appendChild(cv);
  }
  let storyOpen = false;
  let storyQueue = [];
  let storyIdx = 0;
  let storyDefBg = 0;
  let storyCurBg = -1;
  let storyHint = '';
  let storyFull = '';
  let storyTyping = null;
  let storyDone = null;
  function playStory(opts, onDone) {
    if (!storyScene || !opts.lines || !opts.lines.length) { if (onDone) onDone(); return; }
    storyOpen = true;
    storyQueue = opts.lines;
    storyIdx = 0;
    storyDefBg = opts.bg || 0;
    storyCurBg = -1;
    storyCurFace = null;
    storyCurScene = -1;
    if (storyStage) storyStage.querySelector('.story-stage-win').innerHTML = '';
    storyHint = opts.endHint || '';
    storyDone = onDone || null;
    storyBadge.textContent = opts.badge || '';
    storyBadge.classList.toggle('hidden', !opts.badge);
    storyTitle.textContent = opts.title || '';
    storySkipBtn.textContent = L('略過', 'スキップ', 'Skip');
    if (run) run.charging = false;
    storyScene.classList.remove('hidden', 'story-in');
    void storyScene.offsetWidth;
    storyScene.classList.add('story-in');
    storyShowLine();
  }
  function storyShowLine() {
    const line = storyQueue[storyIdx];
    const bg = line.bg != null ? line.bg : storyDefBg;
    if (bg !== storyCurBg) {
      storyCurBg = bg;
      storyBg.src = `./vista_ch${bg}.webp`;
      storyBg.classList.remove('story-pan');
      void storyBg.offsetWidth;
      storyBg.classList.add('story-pan');
    }
    storySetScene(line.scene || 10 + bg);
    if (storyFace) {
      const f = line.face || null;
      if (f !== storyCurFace) {
        storyCurFace = f;
        const ok = f && window.drawStoryPortrait ? window.drawStoryPortrait(storyFace, f) : false;
        storyFace.classList.toggle('hidden', !ok);
        if (ok) { storyFace.classList.remove('face-in'); void storyFace.offsetWidth; storyFace.classList.add('face-in'); }
      }
    }
    storyName.textContent = line.who || '';
    storyName.classList.toggle('hidden', !line.who);
    storyText.classList.toggle('narration', !line.who);
    storyNext.textContent = '';
    storyFull = line.text || '';
    let n = 0;
    // 先用整句量好高度，打字時對話框才不會一路長高、把上面的畫擠小
    storyText.style.minHeight = '';
    storyText.textContent = storyFull;
    storyText.style.minHeight = `${storyText.offsetHeight}px`;
    storyText.textContent = '';
    if (storyTyping) clearInterval(storyTyping);
    storyTyping = setInterval(() => {
      n += 1;
      storyText.textContent = storyFull.slice(0, n);
      if (n >= storyFull.length) storyFinishTyping();
    }, 34);
  }
  function storyFinishTyping() {
    if (storyTyping) { clearInterval(storyTyping); storyTyping = null; }
    storyText.textContent = storyFull;
    const last = storyIdx >= storyQueue.length - 1;
    storyNext.textContent = last && storyHint ? `${storyHint} ▶` : '▼';
  }
  function storyAdvance() {
    if (!storyOpen) return;
    if (storyTyping) { storyFinishTyping(); return; }
    if (storyIdx < storyQueue.length - 1) { storyIdx += 1; storyShowLine(); }
    else closeStory(true);
  }
  function closeStory(runCb = true) {
    if (!storyOpen) return;
    storyOpen = false;
    if (storyTyping) { clearInterval(storyTyping); storyTyping = null; }
    storyScene.classList.add('hidden');
    const cb = storyDone;
    storyDone = null;
    if (runCb && cb) cb();
  }
  if (storyScene) storyScene.addEventListener('pointerdown', e => {
    if (e.target === storySkipBtn) return;
    e.preventDefault();
    storyAdvance();
  });
  if (storySkipBtn) storySkipBtn.addEventListener('click', e => { e.stopPropagation(); closeStory(true); });
  // 新區解鎖：先播這一區的旅途，再開機關說明
  function playChapterStory(ch, onDone) {
    const story = CHAPTER_STORY[ch];
    const ci = CHAPTER_I18N[ch];
    if (!story || !ci) { onDone(); return; }
    playStory({
      bg: ch,
      badge: L('旅途', '旅路', 'JOURNEY'),
      title: L(ci.zh, ci.ja, ci.en),
      lines: chapterJourneyLines(ch)
    }, onDone);
  }

  // 首領開場：全螢幕過場，點完才開打，期間不能蓄力
  let bossIntroOpen = false;
  function closeBossIntro(showRule = true) {
    if (!bossIntroOpen) return;
    bossIntroOpen = false;
    closeStory(false);
    if (regionArrivalStamp) regionArrivalStamp.classList.add('hidden');
    if (showRule && run) showBoardRuleBanner(4500);
    if (showRule && run) showBillStamp(300);
  }

  // 每波開頭：帳單大印（使用者回報其他玩家看不懂目標）。四字招牌＋大數字，不寫說明句
  function showBillStamp(delay = 0) {
    if (!regionArrivalStamp || !run || run.vs || run.mode === 'endless') return;
    setTimeout(() => {
      if (!run || run.vs || (arrivalStampTimer && !regionArrivalStamp.classList.contains('hidden'))) return;
      const total = run.week ? WEEK_WAVES : run.mode === 'daily' ? 4 : run.stage.bills.length;
      if (arrivalRegionBadge) arrivalRegionBadge.textContent = L(`第 ${run.wave + 1} / ${total} 波`, `第 ${run.wave + 1} / ${total} 波`, `WAVE ${run.wave + 1} / ${total}`);
      if (arrivalRegionTitle) arrivalRegionTitle.textContent = L(`帳單 $${currentWaveBill().toLocaleString()}`, `請求 $${currentWaveBill().toLocaleString()}`, `BILL $${currentWaveBill().toLocaleString()}`);
      if (arrivalRegionSub) arrivalRegionSub.textContent = L(`珠 ${run.dropsLeft} 顆・打到就過波`, `玉 ${run.dropsLeft} 個・届けば突破`, `${run.dropsLeft} balls · reach it to clear`);
      regionArrivalStamp.classList.add('bill');
      regionArrivalStamp.classList.remove('hidden');
      regionArrivalStamp.style.animation = 'none';
      void regionArrivalStamp.offsetWidth;
      regionArrivalStamp.style.animation = '';
      if (arrivalStampTimer) clearTimeout(arrivalStampTimer);
      arrivalStampTimer = setTimeout(() => { regionArrivalStamp.classList.add('hidden'); regionArrivalStamp.classList.remove('bill'); arrivalStampTimer = null; }, 1850);
    }, delay);
  }

  let arrivalStampTimer = null;
  function showRegionArrivalStamp(ch, stage) {
    if (!regionArrivalStamp) return;
    if (arrivalStampTimer) { clearTimeout(arrivalStampTimer); arrivalStampTimer = null; }
    const ci = CHAPTER_I18N[ch] || CHAPTER_I18N[0];
    const gm = REGION_GIMMICKS[ch] || REGION_GIMMICKS[0];
    const story = CHAPTER_STORY[ch] || CHAPTER_STORY[0];
    if (stage && story) {
      regionArrivalStamp.classList.add('hidden');
      bossIntroOpen = true;
      playStory({
        bg: ch,
        badge: L('首領關', '大将戦', 'BOSS'),
        title: stageTitle(stage),
        lines: [{ who: bossWho(ch), face: `bs${ch}`, text: T(story, 'bossQuote') }],
        endHint: L('點一下開打', 'タップで開始', 'Tap to begin')
      }, () => closeBossIntro());
      return;
    }
    regionArrivalStamp.classList.remove('bill');
    if (arrivalRegionBadge) arrivalRegionBadge.textContent = L('地區進軍', '地域進軍', 'NEW REGION');
    if (arrivalRegionTitle && ci) arrivalRegionTitle.textContent = L(ci.zh, ci.ja, ci.en);
    if (arrivalRegionSub && gm) arrivalRegionSub.textContent = L(`風土機關：${gm.zh}`, `風土からくり：${gm.ja}`, `Rule: ${gm.en}`);
    regionArrivalStamp.classList.remove('hidden');
    // Restart CSS keyframe animation
    regionArrivalStamp.style.animation = 'none';
    void regionArrivalStamp.offsetWidth;
    regionArrivalStamp.style.animation = '';
    arrivalStampTimer = setTimeout(() => {
      regionArrivalStamp.classList.add('hidden');
      arrivalStampTimer = null;
      showBillStamp(150);
    }, 1850);
  }

  function assignLuckyPegs() {
    if (!run || !run.pegs) return;
    run.pegs.forEach(p => { p.lucky = false; });
    const pool = run.pegs.filter(p => p.type !== 'empty');
    if (!pool.length) return;
    let count = 2 + ((run.mutator && run.mutator.id === 'golden_fever') ? 1 : 0) + (run.extraLuckyNextWave || 0) + ((run.week && run.week.rule.lucky) || 0) + vsEv('lucky', 0);
    run.extraLuckyNextWave = 0;
    count = Math.min(count, pool.length);
    if (run.vs) {
      // 對戰：幸運釘左右鏡像成對出現，不會開局就整組落在某一方那半邊
      let left = count;
      while (left > 0 && pool.length) {
        const picked = pool.splice(Math.floor(simRand() * pool.length), 1)[0];
        picked.lucky = true;
        left -= 1;
        const mi = pool.findIndex(q => Math.abs(q.y - picked.y) < 4 && Math.abs(q.x - (VS_MIRROR - picked.x)) < 8);
        if (mi >= 0) { pool.splice(mi, 1)[0].lucky = true; left -= 1; }
      }
      return;
    }
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(simRand() * pool.length);
      const picked = pool.splice(idx, 1)[0];
      if (picked) picked.lucky = true;
    }
  }

  let unlockTargetChapter = 0;
  function closeUnlockModal() {
    if (unlockModal) unlockModal.classList.add('hidden');
  }
  function openUnlockModal(chapterIdx) {
    if (!unlockModal) return;
    unlockTargetChapter = chapterIdx;
    const station = k => { const c = CHAPTER_I18N[k] || CHAPTER_I18N[0]; return L(c.zh, c.ja, c.en).split(/[·.]/).pop(); };
    const vi = CHAPTER_VISTA_INFO[chapterIdx] || CHAPTER_VISTA_INFO[0];
    const gm = REGION_GIMMICKS[chapterIdx] || REGION_GIMMICKS[0];
    unlockSeal.textContent = L('開通', '開通', 'OPEN');
    unlockFrom.textContent = station(Math.max(0, chapterIdx - 1));
    unlockTitle.textContent = station(chapterIdx);
    unlockSub.textContent = L(vi.zh, vi.ja, vi.en).split('・').pop();
    unlockVistaImg.src = `./vista_ch${chapterIdx}.webp`;
    unlockVistaImg.style.objectPosition = `${VISTA_FOCUS[chapterIdx] ?? 50}% 50%`;
    unlockMetaBox.innerHTML = `${uiIcon('gimmick')}<div><b>${escHtml(L(gm.zh, gm.ja, gm.en))}</b><span>${escHtml(L(gm.descZh, gm.descJa, gm.descEn))}</span></div>`;
    unlockGoBtn.textContent = L('出發', '出発', 'Depart');
    unlockCloseBtn.textContent = L('晚點再去', 'あとで', 'Later');
    unlockModal.classList.remove('hidden');
    // 畫布照車票上的實際大小開，只疊水光與飄落物
    unlockVistaFxCv.width = unlockVistaImg.offsetWidth || 320;
    unlockVistaFxCv.height = unlockVistaImg.offsetHeight || 160;
    startRegionVistaFx(unlockVistaFxCv, chapterIdx, `./vista_ch${chapterIdx}.webp`, true);
    sfxRegionUnlock();
  }
  if (unlockGoBtn) {
    unlockGoBtn.addEventListener('click', () => {
      closeUnlockModal();
      activeChapter = unlockTargetChapter;
      parlorDisplayCh = unlockTargetChapter;
      hubStageView = 'parlor';
      activeTab = 'stages';
      sfxWoodThud();
      renderHub();
    });
  }
  if (unlockCloseBtn) {
    unlockCloseBtn.addEventListener('click', () => closeUnlockModal());
  }

  let boardRuleTimer = null;
  function hideBoardRuleBanner() {
    if (boardRuleTimer) { clearTimeout(boardRuleTimer); boardRuleTimer = null; }
    if (boardRuleBanner) boardRuleBanner.classList.add('hidden');
  }

  function showBoardRuleBanner(autoHideMs = 0) {
    if (!run || !boardRuleBanner) return;
    if (boardRuleTimer) { clearTimeout(boardRuleTimer); boardRuleTimer = null; }
    const gm = REGION_GIMMICKS[run.stage.ch || 0];
    const boss = currentBoss();
    if (boardRuleBadge) boardRuleBadge.textContent = L('風土機關', '風土からくり', 'Board Rule');
    if (boardRuleTitle && gm) boardRuleTitle.textContent = L(gm.zh, gm.ja, gm.en);
    if (boardRuleCloseBtn) boardRuleCloseBtn.textContent = L('知悉', '了解', 'OK');
    let bodyText = gm ? L(gm.descZh, gm.descJa, gm.descEn) : '';
    if (run.mutator) {
      bodyText += `\n【${T(run.mutator, 'name')}】${T(run.mutator, 'desc')}`;
    }
    if (run.synergyActive) {
      const sr = REGION_SYNERGY_REASON[run.stage.ch || 0];
      if (sr) bodyText += `\n${L(sr.zh, sr.ja, sr.en)}`;
    }
    if (boss && BOSS_INFO[boss]) {
      bodyText += `\n【${T(BOSS_INFO[boss], 'tag')}】${T(BOSS_INFO[boss], 'desc')}`;
    }
    setTips(boardRuleBody, bodyText);
    boardRuleBanner.classList.remove('hidden');
    if (autoHideMs > 0) {
      boardRuleTimer = setTimeout(() => hideBoardRuleBanner(), autoHideMs);
    }
  }

  let tourStepIdx = 0;
  function getTourSteps() {
    const next = L('下一步', '次へ', 'Next');
    return [
      { target: '.mech-hud', title: L('賺到這個數字就過關', 'この金額に届けばクリア', 'Reach this number to win'), body: L('{cash} 現在的錢\n{goal} 這一波要賺到', '{cash} 今の売上\n{goal} この波の目標', '{cash} your cash\n{goal} this wave\'s target'), btn: next },
      { target: '.drawer-left', title: L('選零件，點盤面的孔', '部品を選んで、穴を押す', 'Pick a part, tap a hole'), body: L('同款疊上去會升星，最高 ★3\n{pull} 可以拆回來', '同じ部品を重ねると★アップ（最大★3）\n{pull} で取り外せる', 'Stack the same part for stars, max ★3\n{pull} takes a part back'), btn: next },
      playOn('nudge') ? { target: '#nudgeDeck', title: L('珠子掉歪時，拍一下', '玉がそれたら、台を叩く', 'Ball drifting? Nudge it'), body: L('拍一下 -10%，再拍 -30%\n拍第 3 下，機台會故障', '1回で -10%、2回目は -30%\n3回目で台が故障', 'First nudge -10%, second -30%\nThe third one tilts the table'), btn: next } : null,
      { target: '#plungerBtn', title: L('按住，放開就發射', '長押しして、離すと発射', 'Hold, then release'), body: L('按越久，打越遠', '長く押すほど遠くへ', 'Hold longer to shoot farther'), btn: L('開打！', '打つ！', 'Play!') }
    ].filter(Boolean);
  }

  function positionTourElements(targetSel) {
    if (!tourOverlay || !tourSpotlight || !tourCard) return;
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 720;
    const cardW = tourCard.offsetWidth || Math.min(340, vw - 24);
    const cardH = tourCard.offsetHeight || 190;
    const targetEl = targetSel ? document.querySelector(targetSel) : null;
    if (!targetEl) {
      tourSpotlight.classList.add('backdrop-only');
      tourSpotlight.style.left = `${Math.round(vw / 2)}px`;
      tourSpotlight.style.top = `${Math.round(vh / 2)}px`;
      tourSpotlight.style.width = '0px';
      tourSpotlight.style.height = '0px';
      tourCard.style.left = `${Math.max(12, Math.round((vw - cardW) / 2))}px`;
      tourCard.style.top = `${Math.max(12, Math.round((vh - cardH) / 2))}px`;
      return;
    }
    const r = targetEl.getBoundingClientRect();
    const pad = 6;
    const sx = Math.max(4, r.left - pad);
    const sy = Math.max(4, r.top - pad);
    const sw = Math.min(vw - sx - 4, r.width + pad * 2);
    const sh = Math.min(vh - sy - 4, r.height + pad * 2);
    tourSpotlight.classList.remove('backdrop-only');
    tourSpotlight.style.left = `${Math.round(sx)}px`;
    tourSpotlight.style.top = `${Math.round(sy)}px`;
    tourSpotlight.style.width = `${Math.round(sw)}px`;
    tourSpotlight.style.height = `${Math.round(sh)}px`;

    const placeBelow = r.top < vh * 0.52;
    let cy = placeBelow ? (sy + sh + 12) : (sy - cardH - 12);
    cy = Math.max(12, Math.min(vh - cardH - 12, cy));
    let cx = r.left + r.width / 2 - cardW / 2;
    cx = Math.max(12, Math.min(vw - cardW - 12, cx));
    tourCard.style.left = `${Math.round(cx)}px`;
    tourCard.style.top = `${Math.round(cy)}px`;
  }

  function renderTourStep() {
    const steps = getTourSteps();
    const st = steps[tourStepIdx] || steps[0];
    if (tourStepTag) tourStepTag.textContent = `${L('昭和遊技場', '昭和遊技場', 'Showa Parlor')} · ${tourStepIdx + 1}/${steps.length}`;
    if (tourTitle) tourTitle.textContent = st.title;
    setTips(tourBody, st.body);
    renderCoachExtra(tourExtra, st.extra || '');
    if (tourSkipBtn) tourSkipBtn.textContent = L('略過', 'スキップ', 'Skip');
    if (tourNextBtn) tourNextBtn.textContent = st.btn;
    if (tourDots) {
      tourDots.innerHTML = steps.map((_, i) => `<span class="tour-dot ${i === tourStepIdx ? 'active' : ''}"></span>`).join('');
    }
    positionTourElements(st.target);
  }

  function openSpotlightTour() {
    if (!tourOverlay) return;
    tourStepIdx = 0;
    tourOverlay.classList.remove('hidden');
    if (coachBanner) coachBanner.classList.add('hidden');
    renderTourStep();
  }

  function closeSpotlightTour(markDone = true) {
    if (!tourOverlay) return;
    tourOverlay.classList.add('hidden');
    if (markDone) {
      save.tutorialDone = true;
      persist();
    }
    updateCoachUI();
  }

  if (tourSkipBtn) tourSkipBtn.addEventListener('click', () => closeSpotlightTour(true));
  if (tourNextBtn) tourNextBtn.addEventListener('click', () => {
    const steps = getTourSteps();
    if (tourStepIdx < steps.length - 1) {
      tourStepIdx += 1;
      renderTourStep();
    } else {
      closeSpotlightTour(true);
    }
  });
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('resize', () => {
      if (tourOverlay && !tourOverlay.classList.contains('hidden')) {
        const st = getTourSteps()[tourStepIdx];
        if (st) positionTourElements(st.target);
      }
    });
    window.addEventListener('keydown', e => {
      if (e.code === 'Escape' && tourOverlay && !tourOverlay.classList.contains('hidden')) {
        e.preventDefault();
        closeSpotlightTour(true);
        return;
      }
      // Esc 關掉可以直接關的彈窗（設定、點唱機、手習帳、解禁慶祝）；要做選擇的彈窗不處理
      if (e.key === 'Escape') {
        const ESC_CLOSE = [['nameModal', 'closeNameBtn'], ['settingsModal', 'closeSettingsBtn'], ['musicModal', 'closeMusicBtn'], ['guideModal', 'closeGuideBtn'], ['unlockModal', 'unlockCloseBtn'], ['netModal', 'netCloseBtn']];
        for (const [mid, bid] of ESC_CLOSE) {
          const m = document.getElementById(mid);
          const b = document.getElementById(bid);
          if (m && b && !m.classList.contains('hidden')) { e.preventDefault(); b.click(); return; }
        }
        // 其他有「‹ 返回」的彈窗（好友、排行榜、覆盤、名札、線上房間）
        const back = [...document.querySelectorAll('.modal:not(.hidden) .modal-back, .modal:not(.hidden) [data-esc]')].pop();
        if (back) { e.preventDefault(); back.click(); }
      }
    });
  }

  // ---- 介面圖示：單色剪影，顏色跟著所在位置的文字（CSS 遮罩＋currentColor）----
  // k.* 塗實、k.cut.* 挖空；48×48 座標
  // 拍台：一隻張開的手往 dir 那邊推，前面一個箭頭、後面兩條速度線
  const slapHand = (k, dir) => {
    k.turn(24 - dir * 3, 25, dir * 0.2, () => {
      const bx = (x, y, w, h, r) => k.box(dir > 0 ? x : -x - w, y, w, h, r);
      bx(-11, -13, 5, 20, 2.5); bx(-5.2, -20, 5, 26, 2.5); bx(0.6, -21, 5, 26, 2.5); bx(6.4, -17, 5, 22, 2.5); // 四指
      bx(-11, -1, 22.4, 20, 7); // 掌
      k.line([[-dir * 8, 12], [-dir * 18, 1]], 5.6); // 大拇指
    });
    const X = x => (dir > 0 ? x : 48 - x);
    k.line([[X(39), 17], [X(46), 25], [X(39), 33]], 4.4);
  };
  const UI_ICONS = {
    rope(k) { // 注連繩結
      k.dot(13, 18, 11.5); k.dot(35, 18, 11.5); k.cut.dot(13, 18, 5); k.cut.dot(35, 18, 5);
      k.poly([[19, 22], [26, 25], [17, 46], [8, 42]]); k.poly([[29, 22], [22, 25], [31, 46], [40, 42]]); k.box(17, 11, 14, 15, 4);
    },
    stages(k) { // 彈珠台
      k.box(8, 3, 32, 42, 5); k.cut.poly([[13, 40], [13, 20], [16, 12], [24, 8], [32, 12], [35, 20], [35, 40]]);
      k.dot(24, 16, 4); [[18, 25], [30, 25], [24, 31]].forEach(p => k.dot(p[0], p[1], 2.6)); k.box(17, 36, 3, 5); k.box(28, 36, 3, 5);
    },
    codex(k) { // 任務單
      k.box(8, 7, 32, 38, 3); k.cut.box(15, 1, 18, 12, 3); k.box(17, 2, 14, 8, 2);
      [19, 28, 37].forEach(y => { k.cut.line([[13, y], [16, y + 3], [21, y - 3]], 3); k.cut.line([[26, y], [34, y]], 3); });
    },
    story(k) { // 翻開的書
      k.poly([[3, 9], [13, 8], [22.5, 13], [22.5, 42], [13, 37], [3, 38]]); k.poly([[45, 9], [35, 8], [25.5, 13], [25.5, 42], [35, 37], [45, 38]]);
    },
    shop(k) { // 掛布棚的店面
      k.box(8, 18, 32, 26); k.cut.box(4, 16, 40, 10);
      for (let i = 0; i < 5; i++) { k.box(4 + i * 8.2, 5, 7, 14); k.dot(7.5 + i * 8.2, 19, 3.5); }
      k.cut.box(26, 29, 9, 15); k.cut.box(13, 30, 9, 7);
    },
    rank(k) { k.box(3, 30, 13, 15); k.box(17.5, 23, 13, 22); k.box(32, 35, 13, 10); k.star(24, 11, 10); },
    lock(k) { k.arc(24, 18, 10, Math.PI, Math.PI * 2, 5); k.box(11.5, 17, 5, 8); k.box(31.5, 17, 5, 8); k.box(7, 22, 34, 23, 4); k.cut.dot(24, 32, 3.6); k.cut.box(22.4, 32, 3.2, 7); },
    help(k) { k.dot(24, 24, 21); k.cut.text('?', 24, 26, 34); },
    gear(k) {
      const pts = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; [[-0.32, 15], [-0.2, 22], [0.2, 22], [0.32, 15]].forEach(([d, r]) => pts.push([24 + Math.cos(a + d) * r, 24 + Math.sin(a + d) * r])); }
      k.poly(pts); k.cut.dot(24, 24, 7);
    },
    home(k) { k.poly([[24, 3], [46, 23], [2, 23]]); k.box(9, 25, 30, 19); k.cut.box(19.5, 30, 9, 14); },
    retry(k) { k.arc(24, 26, 15, -Math.PI * 0.2, Math.PI * 1.3, 6.5); k.poly([[24, 1], [24, 21], [8, 11]]); },
    cash(k) { k.dot(24, 24, 21); k.cut.ring(24, 24, 16.5, 2.2); k.cut.text('$', 24, 25.5, 27); },
    goal(k) { k.box(8, 3, 5, 42, 2); k.poly([[16, 5], [44, 15], [16, 26]]); },
    balls(k) { k.dot(13, 34, 10.5); k.dot(35, 34, 10.5); k.dot(24, 14.5, 10.5); },
    pull(k) { // 釘子往上拔
      k.box(4, 8, 24, 8, 3); k.poly([[12, 18], [20, 18], [20, 35], [16, 43], [12, 35]]); k.arrow(38, 44, 38, 8);
    },
    nudgeL(k) { slapHand(k, -1); },
    nudgeR(k) { slapHand(k, 1); },
    nudge(k) { // 機台歪一下
      k.turn(24, 24, 0.2, () => { k.box(-11, -19, 22, 38, 4); k.cut.box(-7, -14, 14, 19, 5); });
      k.line([[4, 13], [8, 19], [4, 25]], 3.6); k.line([[44, 23], [40, 29], [44, 35]], 3.6);
    },
    launch(k) { // 拉桿：珠子坐在彈簧上，底下是握把
      k.dot(24, 9.5, 8.5); k.box(12, 20, 24, 5, 2);
      k.line([[31, 27], [17, 30], [31, 33.5], [17, 37]], 3); k.box(13, 39, 22, 8, 3);
    },
    tulip(k) { k.poly([[8, 4], [17, 13], [24, 2], [31, 13], [40, 4], [40, 20], [34, 28], [24, 31], [14, 28], [8, 20]]); k.box(22, 31, 4, 15); k.poly([[26, 45], [29, 36], [41, 32], [37, 42]]); },
    dice(k) { k.box(5, 5, 38, 38, 8); [[15, 15], [33, 15], [24, 24], [15, 33], [33, 33]].forEach(p => k.cut.dot(p[0], p[1], 4)); },
    boss(k) { // 鬼面
      k.dot(24, 27, 18); k.poly([[6, 1], [18, 10], [8, 22]]); k.poly([[42, 1], [30, 10], [40, 22]]);
      k.cut.poly([[12, 20], [21, 25], [14, 29]]); k.cut.poly([[36, 20], [27, 25], [34, 29]]); k.cut.box(15, 34, 18, 5, 2);
    },
    match(k) { k.ring(16.5, 24, 11, 6.5); k.cut.ring(31.5, 24, 11, 10.5); k.ring(31.5, 24, 11, 6.5); },
    edit(k) { k.turn(24, 24, Math.PI / 4, () => { k.box(-5, -24, 10, 25, 2); k.box(-5, 3.5, 10, 4); k.poly([[-5, 10], [5, 10], [0, 24]]); }); },
    gimmick(k) { // 機關：風車
      for (let i = 0; i < 4; i++) k.turn(24, 24, i * Math.PI / 2, () => k.poly([[1, -5], [1, -22], [12, -20], [17, -10]]));
      k.dot(24, 24, 4.5);
    },
    map(k) { // 摺疊地圖
      k.poly([[3, 9], [15, 4], [15, 39], [3, 44]]); k.poly([[18, 4], [30, 9], [30, 44], [18, 39]]); k.poly([[33, 9], [45, 4], [45, 39], [33, 44]]);
      k.cut.line([[7, 35], [12, 29]], 3); k.cut.line([[21, 25], [27, 27]], 3); k.cut.dot(39, 17, 3.6);
    },
    versus(k) { // 兩支拉桿
      [13, 35].forEach(x => { k.dot(x, 13, 10); k.box(x - 2.5, 22, 5, 14); k.box(x - 9, 37, 18, 8, 2); });
    },
    challenge(k) { // 獎盃
      k.ring(12, 14, 7, 4); k.ring(36, 14, 7, 4); k.cut.box(11, 0, 26, 24);
      k.poly([[12, 3], [36, 3], [35, 18], [30, 26], [24, 29], [18, 26], [13, 18]]); k.box(21, 28, 6, 9); k.box(12, 38, 24, 7, 2); k.cut.star(24, 14, 7);
    },
    marble(k) { k.dot(24, 24, 20); k.cut.arc(24, 24, 13, Math.PI * 1.05, Math.PI * 1.45, 4); },
    fan(k) { // 摺扇
      for (let i = 0; i < 5; i++) { const g = 0.05, p = Math.PI * 0.72 / 5, a0 = -Math.PI * 0.86 + i * p + g / 2, a1 = a0 + p - g, at = (r, a) => [24 + Math.cos(a) * r, 43 + Math.sin(a) * r]; k.poly([at(6, a0), at(36, a0), at(37, (a0 + a1) / 2), at(36, a1), at(6, a1)]); }
      k.cut.arc(24, 43, 17, -Math.PI, 0, 2.6); k.dot(24, 43, 3.6);
    },
    // 以下給天下一番／挑戰／商店的入口牌（2026-12-15 畫風統一：入口牌一律單色剪影）
    bot(k) { // 店內師傅：綁頭巾的笑臉
      k.dot(24, 28, 17); k.cut.box(3, 13, 42, 10); k.box(5, 14.5, 34, 7, 2);
      k.poly([[38, 15], [47, 9], [45, 19]]); k.poly([[38, 20], [47, 26], [41, 28]]);
      k.cut.dot(17.5, 29, 2.6); k.cut.dot(30.5, 29, 2.6); k.cut.arc(24, 33, 7, Math.PI * 0.15, Math.PI * 0.85, 2.8);
    },
    online(k) { // 線上：電波
      k.dot(24, 24, 5.5);
      [11.5, 19.5].forEach(r => { k.arc(24, 24, r, -Math.PI * 0.28, Math.PI * 0.28, 4); k.arc(24, 24, r, Math.PI * 0.72, Math.PI * 1.28, 4); });
    },
    friends(k) { // 好友：兩個人
      k.dot(32, 13, 7.5); k.box(19, 24, 28, 22, 12);
      k.cut.dot(16, 15, 10); k.cut.box(-1, 23, 33, 26, 14);
      k.dot(16, 15, 7.5); k.box(2, 26, 28, 20, 12);
    },
    daily(k) { // 每日：月曆
      k.box(5, 8, 38, 36, 4); k.cut.box(9, 18, 30, 22, 1); k.box(12, 3, 5, 10, 2); k.box(31, 3, 5, 10, 2);
      [[13, 22], [21.5, 22], [30, 22], [13, 30], [21.5, 30]].forEach(p => k.box(p[0], p[1], 5.5, 5.5, 1));
    },
    weekly(k) { // 本週名台：月曆上一顆星
      k.box(5, 8, 38, 36, 4); k.cut.box(9, 18, 30, 22, 1); k.box(12, 3, 5, 10, 2); k.box(31, 3, 5, 10, 2); k.star(24, 29.5, 10);
    },
    endless(k) { k.ring(14.5, 24, 9, 5.5); k.ring(33.5, 24, 9, 5.5); }, // 無盡：∞
    pass(k) { // 通行證：集印帳
      k.box(8, 3, 32, 42, 3); k.cut.box(12, 7, 24, 34, 2); k.ring(24, 19, 7.5, 3.6); k.box(15, 31, 18, 3.4, 1); k.box(15, 36.5, 12, 3.4, 1);
    },
    starter(k) { // 新手包：禮盒
      k.box(6, 19, 36, 26, 2); k.box(3, 12, 42, 8, 2); k.cut.box(21.5, 12, 5, 33); k.box(22.5, 12, 3, 33);
      k.ring(17.5, 7.5, 5, 3.4); k.ring(30.5, 7.5, 5, 3.4);
    },
    monthly(k) { // 月卡：剪票缺口的定期券
      k.box(2, 11, 44, 26, 3); k.cut.dot(2, 24, 5.5); k.cut.dot(46, 24, 5.5);
      for (let y = 14; y < 35; y += 5) k.cut.box(31, y, 2, 2.6);
      k.cut.text('30', 18, 25, 14);
    },
    member(k) { // 道場會員：掛起來的木札
      k.line([[15, 13], [24, 3], [33, 13]], 2.6); k.box(10, 12, 28, 33, 2); k.cut.box(14, 16, 20, 25, 1);
      [20, 26.5, 33].forEach(y => k.box(17.5, y, 13, 3.2, 1));
    },
    account(k) { k.dot(24, 14, 9); k.box(6, 27, 36, 20, 14); }, // 帳號：人像
    // 名物帳九件信物（2026-12-15 畫風統一：信物也改單色剪影）
    art_sakurajima(k) { k.box(5, 5, 38, 38, 7); k.cut.box(11, 11, 26, 26, 2); k.poly([[24, 15], [33, 32], [15, 32]]); k.cut.box(21, 13, 6, 5); }, // 熔岩印：方印裡一座火山
    art_itsukushima(k) { // 朱漆鈴
      k.ring(24, 7, 4.5, 3); k.poly([[13, 36], [15, 19], [24, 11], [33, 19], [35, 36]]); k.box(9, 34, 30, 5, 2);
      k.cut.line([[16, 26], [32, 26]], 2.4); k.dot(24, 43, 4);
    },
    art_naruto(k) { // 漩渦貝
      const pts = []; for (let t = 0; t <= Math.PI * 4.2; t += 0.12) { const r = 2 + t * 1.45; pts.push([24 + Math.cos(t) * r, 24 + Math.sin(t) * r]); }
      k.line(pts, 4.6);
    },
    art_gion(k) { UI_ICONS.fan(k); }, // 金箔扇
    art_hakone(k) { // 寄木箱：蓋子＋一排菱紋
      k.box(3, 9, 42, 8, 2); k.box(6, 19, 36, 25, 2);
      [12, 20, 28, 36].forEach(x => k.cut.poly([[x, 26], [x + 4, 31], [x, 36], [x - 4, 31]]));
    },
    art_ezochi(k) { // 冰結晶
      for (let i = 0; i < 6; i++) k.turn(24, 24, i * Math.PI / 3, () => { k.box(-2, -22, 4, 22, 1); k.line([[-6.5, -18], [0, -12], [6.5, -18]], 3.2); });
      k.dot(24, 24, 4.5);
    },
    art_shitamachi(k) { // 懷中錶
      k.box(20, 3, 8, 6, 2); k.dot(24, 28, 18); k.cut.dot(24, 28, 13.5);
      k.box(22.8, 18, 2.4, 11, 1); k.line([[24, 28], [31, 32]], 2.6); k.dot(24, 28, 2.5);
    },
    art_asakusa(k) { // 雷門燈籠
      k.box(15, 2, 18, 5, 1); k.box(15, 41, 18, 5, 1); k.box(8, 7, 32, 34, 14);
      [16, 24, 32].forEach(y => k.cut.line([[10, y], [38, y]], 1.8));
    },
    art_ginza(k) { k.dot(24, 24, 20); k.cut.ring(24, 24, 15.5, 2.2); k.cut.box(20, 20, 8, 8, 1); }, // 純金幣：方孔
    ingot(k) { k.poly([[12, 11], [36, 11], [46, 38], [2, 38]]); k.cut.poly([[16, 16], [32, 16], [35, 25], [13, 25]]); k.poly([[18.5, 18.5], [29.5, 18.5], [31.5, 22.5], [16.5, 22.5]]); }
  };
  function uiIconPen(c) {
    const make = mode => {
      const paint = () => { c.globalCompositeOperation = mode; c.fillStyle = c.strokeStyle = '#000'; };
      return {
        poly(pts) { paint(); c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); },
        box(x, y, w, h, r) { paint(); c.beginPath(); c.roundRect(x, y, w, h, r || 0); c.fill(); },
        dot(x, y, r) { paint(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); },
        ell(x, y, rx, ry, a) { paint(); c.beginPath(); c.ellipse(x, y, rx, ry, a || 0, 0, Math.PI * 2); c.fill(); },
        arc(x, y, r, a0, a1, w) { paint(); c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke(); },
        ring(x, y, r, w) { this.arc(x, y, r, 0, Math.PI * 2, w); },
        line(pts, w) { paint(); c.lineWidth = w; c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.stroke(); },
        text(t, x, y, sz) { paint(); c.font = `900 ${sz}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); },
        star(x, y, r, kk) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * (kk || 0.45) : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } this.poly(p); },
        arrow(x1, y1, x2, y2) {
          const a = Math.atan2(y2 - y1, x2 - x1), n = Math.hypot(x2 - x1, y2 - y1);
          this.turn(x1, y1, a, () => this.poly([[0, -3.5], [n - 11, -3.5], [n - 11, -10], [n, 0], [n - 11, 10], [n - 11, 3.5], [0, 3.5]]));
        },
        turn(x, y, a, fn) { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); }
      };
    };
    const k = make('source-over');
    k.cut = make('destination-out');
    c.lineJoin = 'round'; c.lineCap = 'round';
    return k;
  }
  // 剪影畫成指定顏色的 48 格畫布；arg 給會動的圖（招手、光芒轉）用。有 key 才快取
  const silCache = {};
  function silCanvas(fn, col, arg, key) {
    if (key && silCache[key]) return silCache[key];
    const cv = document.createElement('canvas');
    cv.width = cv.height = 144;
    const c = cv.getContext('2d');
    c.scale(3, 3);
    fn(uiIconPen(c), arg || 0);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, 48, 48);
    if (key) silCache[key] = cv;
    return cv;
  }
  // 盤面事件：招財貓（正面坐姿、朱色）與四種限時目標
  const EV_SIL = {
    neko(k, w) {
      k.ell(24, 33, 13, 11.5); k.ell(24, 18, 11.5, 9.5);
      k.poly([[13.5, 15], [14.5, 4.5], [21, 10]]); k.poly([[34.5, 15], [33.5, 4.5], [27, 10]]);
      k.turn(36.5, 20, 0.15 + w, () => k.box(-3.6, -15, 7.2, 16, 3.6));
      k.box(9, 41, 30, 5, 2);
      k.cut.arc(19.5, 18.5, 2.4, Math.PI * 1.1, Math.PI * 1.9, 1.6); k.cut.arc(28.5, 18.5, 2.4, Math.PI * 1.1, Math.PI * 1.9, 1.6);
      k.cut.line([[13, 26.5], [35, 26.5]], 2.2);
      k.cut.dot(24, 30, 2.6);
      k.cut.ell(24, 36.5, 5.5, 3.4); k.ell(24, 36.5, 3.6, 1.8);
    },
    kin(k, t) {
      for (let i = 0; i < 8; i++) k.turn(24, 24, i * Math.PI / 4 + t, () => k.poly([[-2.4, -14], [2.4, -14], [0, -21]]));
      k.dot(24, 24, 12); k.cut.box(20.5, 20.5, 7, 7, 1); k.cut.arc(24, 24, 9.5, 0, Math.PI * 2, 1.2);
    },
    koban(k, t) {
      k.ell(24, 24, 11, 16);
      for (let i = -2; i <= 2; i++) k.cut.line([[17, 24 + i * 4], [31, 24 + i * 4]], 1.1);
      k.cut.box(20.5, 9.5, 7, 5, 1); k.cut.box(20.5, 33.5, 7, 5, 1); k.dot(24, 12, 1.5); k.dot(24, 36, 1.5);
      const sc = 0.6 + 0.4 * Math.sin(t * 4); k.star(40, 8, 4 * sc, 0.3); k.star(8, 38, 3 * sc, 0.3);
    },
    tsuchi(k, t) {
      k.turn(24, 26, Math.sin(t * 3) * 0.25, () => {
        k.box(-12, -16, 24, 15, 4); k.box(-2.5, -2, 5, 20, 2);
        k.cut.dot(-6, -8.5, 3.2); k.cut.dot(6, -8.5, 3.2); k.dot(-6, -8.5, 1.4); k.dot(6, -8.5, 1.4);
        k.cut.line([[-12, -12], [12, -12]], 1);
      });
      const sc = 0.5 + 0.5 * Math.sin(t * 5); k.star(39, 9, 4.5 * sc + 1, 0.3); k.star(9, 12, 3 * sc + 1, 0.3);
    },
    hoshi(k, t) {
      k.turn(24, 24, Math.sin(t * 2) * 0.12, () => k.star(0, 0, 17, 0.48));
      k.cut.dot(24, 25, 5); k.dot(24, 25, 3);
      for (let i = 0; i < 4; i++) { const a = t * 1.6 + i * Math.PI / 2; k.dot(24 + Math.cos(a) * 21, 24 + Math.sin(a) * 21, 1.6); }
    }
  };
  const EV_COL = { neko: '#a82b24', kin: '#c9871a', koban: '#c9871a', tsuchi: '#a82b24', hoshi: '#c9871a' };
  // ★3 改裝分支：每個分支一張剪影（花札版型，白色印在紅／藍底上）
  const BRANCH_SIL = {
    gold_a(k) { [0, 1, 2, 3].forEach(i => { k.ell(24, 38 - i * 7, 14 - i, 5); k.cut.line([[11 + i, 38 - i * 7], [37 - i, 38 - i * 7]], 1); }); k.ell(24, 10, 10, 4.5); k.cut.box(21.5, 8.5, 5, 3, 0.5); },
    gold_b(k) { k.box(10, 30, 28, 8, 2); k.box(16, 38, 16, 6, 1); k.poly([[6, 30], [42, 30], [38, 26], [10, 26]]); [[10, 12, 4], [24, 6, 4.5], [38, 13, 4], [17, 19, 3], [32, 20, 3]].forEach(([x, y, rr]) => { k.dot(x, y, rr); k.cut.box(x - rr * 0.35, y - rr * 0.35, rr * 0.7, rr * 0.7, 0.3); }); },
    mult_a(k) { k.dot(24, 26, 17); k.cut.dot(24, 26, 12.5); k.dot(24, 26, 10); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.cut.dot(24 + Math.cos(a) * 15, 26 + Math.sin(a) * 15, 1.1); } k.cut.arc(24, 26, 5, 0, Math.PI * 1.3, 2.2); k.turn(9, 7, 0.8, () => k.box(-2, -2, 4, 16, 2)); k.turn(39, 7, -0.8, () => k.box(-2, -2, 4, 16, 2)); k.dot(5, 4, 3); k.dot(43, 4, 3); },
    mult_b(k) { k.dot(15, 26, 11); k.cut.dot(15, 26, 7.5); k.dot(15, 26, 5.5); [9, 15, 21].forEach((rr, i) => k.arc(24, 26, rr, -0.6, 0.6, 2.6 - i * 0.4)); k.dot(44, 14, 3.4); k.line([[34, 22], [40, 17]], 1.6); },
    split_a(k) { for (let i = 0; i < 8; i++) k.turn(24, 22, i * Math.PI / 4, () => k.poly([[0, 0], [5, -15], [11, -9]])); k.cut.dot(24, 22, 3.5); k.dot(24, 22, 2); k.box(22.5, 26, 3, 18, 1); },
    split_b(k) { for (let i = 0; i < 6; i++) k.turn(20, 22, i * Math.PI / 3, () => k.poly([[0, 0], [4, -12], [9, -7]])); k.cut.dot(20, 22, 2.8); k.box(18.5, 25, 3, 19, 1); k.arc(28, 22, 15, -1.2, 0.9, 2.4); k.arc(28, 22, 10, -1.0, 0.6, 2); k.poly([[40, 12], [44, 8], [44, 14]]); },
    piggy_a(k) { k.ell(24, 27, 16, 17); k.cut.ell(24, 21, 9, 7); k.dot(20, 21, 2.4); k.dot(28, 21, 2.4); k.cut.arc(24, 36, 8, 0.2, Math.PI - 0.2, 2); k.cut.line([[10, 30], [16, 28]], 1.4); k.cut.line([[38, 30], [32, 28]], 1.4); },
    piggy_b(k) { k.ell(22, 27, 15, 16); k.cut.ell(22, 21, 8.5, 6.5); k.dot(18.5, 21, 2.4); k.cut.arc(25.5, 21, 2.2, 0, Math.PI * 2, 1); k.cut.arc(22, 35, 7, 0.2, Math.PI - 0.2, 2); k.cut.line([[9, 30], [14, 28]], 1.3); k.cut.line([[35, 30], [30, 28]], 1.3); k.star(41, 8, 6, 0.35); k.line([[35, 14], [38, 11]], 1.6); },
    magnet_a(k) { k.arc(20, 22, 12, Math.PI, 0, 7); k.box(8, 22, 7, 10, 1); k.box(25, 22, 7, 10, 1); k.cut.box(8, 28, 7, 2, 0); k.cut.box(25, 28, 7, 2, 0); k.dot(38, 36, 7); k.cut.box(36, 34, 4, 4, 0.5); },
    magnet_b(k) { k.arc(24, 26, 10, Math.PI, 0, 6); k.box(14, 26, 6, 9, 1); k.box(28, 26, 6, 9, 1); [16, 21].forEach((rr, i) => k.arc(24, 26, rr, Math.PI * 1.08, Math.PI * 1.92, 2 - i * 0.4)); k.dot(6, 40, 2.4); k.dot(42, 40, 2.4); },
    recycle_a(k) { k.arc(24, 24, 13, -0.3, Math.PI * 1.6, 5); k.poly([[31, 6], [40, 13], [29, 16]]); k.box(21.5, 17, 5, 14, 1); k.box(17, 21.5, 14, 5, 1); },
    recycle_b(k) { k.arc(18, 24, 10, -0.4, Math.PI * 1.5, 4); k.poly([[22, 10], [29, 15], [20, 17]]); k.arc(30, 24, 10, Math.PI - 0.4, Math.PI * 2.5, 4); k.poly([[26, 38], [19, 33], [28, 31]]); },
    gong_a(k) { k.box(5, 5, 38, 4, 1); k.box(5, 5, 4, 39, 1); k.box(39, 5, 4, 39, 1); k.line([[18, 9], [18, 13]], 1.4); k.line([[30, 9], [30, 13]], 1.4); k.dot(24, 26, 13); k.cut.dot(24, 26, 9); k.dot(24, 26, 5); },
    gong_b(k) { k.dot(18, 26, 12); k.cut.dot(18, 26, 8); k.dot(18, 26, 4.5); k.poly([[34, 6], [44, 6], [37, 18], [43, 18], [30, 40], [34, 23], [28, 23]]); },
    abacus_a(k) { k.box(5, 10, 28, 28, 3); k.cut.box(9, 14, 20, 20, 1); k.box(9, 21, 20, 2, 0); [12.5, 19, 25.5].forEach(x => { k.box(x - 0.6, 14, 1.2, 20, 0); k.dot(x, 17, 2.6); k.dot(x, 27, 2.6); k.dot(x, 31, 2.6); }); k.dot(39, 33, 7); k.cut.box(37, 31, 4, 4, 0.5); },
    abacus_b(k) { k.box(2, 14, 44, 20, 3); k.cut.box(5, 17, 38, 14, 1); k.box(5, 21.5, 38, 1.6, 0); for (let x = 8; x <= 40; x += 5.3) { k.box(x - 0.5, 17, 1, 14, 0); k.dot(x, 19.3, 2); k.dot(x, 25.5, 2); k.dot(x, 28.5, 2); } },
    fan_a(k) { k.poly([[24, 40], [4, 16], [10, 9], [18, 5], [30, 5], [38, 9], [44, 16]]); k.cut.arc(24, 40, 18, Math.PI * 1.2, Math.PI * 1.8, 1.5); for (let i = 1; i < 6; i++) { const a = Math.PI * (1.2 + 0.6 * i / 6); k.cut.line([[24 + Math.cos(a) * 20, 40 + Math.sin(a) * 20], [24 + Math.cos(a) * 33, 40 + Math.sin(a) * 33]], 1.1); } k.dot(24, 40, 3); },
    fan_b(k) { k.poly([[16, 40], [2, 22], [7, 15], [14, 11], [24, 11], [30, 15]]); for (let i = 1; i < 5; i++) { const a = Math.PI * (1.25 + 0.5 * i / 5); k.cut.line([[16 + Math.cos(a) * 14, 40 + Math.sin(a) * 14], [16 + Math.cos(a) * 26, 40 + Math.sin(a) * 26]], 1); } [[30, 22, 44], [32, 29, 46], [30, 36, 42]].forEach(([x, y, x2]) => k.line([[x, y], [x2, y]], 2.2)); k.arc(43, 25, 3, -Math.PI / 2, Math.PI / 2, 2); },
    lantern_a(k) { k.box(16, 4, 16, 4, 1); k.box(16, 40, 16, 4, 1); k.ell(24, 24, 15, 16); for (let i = -2; i <= 2; i++) k.cut.line([[11, 24 + i * 5], [37, 24 + i * 5]], 0.9); [[18, 17], [30, 17], [24, 27], [16, 30], [32, 30]].forEach(([x, y]) => { k.cut.ell(x, y, 2.6, 1.6); k.dot(x, y, 0.9); }); },
    lantern_b(k) { k.box(17, 16, 14, 3, 1); k.box(17, 42, 14, 3, 1); k.ell(24, 30, 11, 12); k.cut.ell(24, 30, 4, 6); k.poly([[24, 0], [29, 9], [27, 14], [21, 14], [19, 9]]); k.cut.poly([[24, 6], [26, 11], [22, 11]]); },
    torii_a(k) { k.poly([[1, 9], [47, 9], [44, 15], [4, 15]]); k.box(7, 18, 34, 4, 0.5); k.box(22, 14, 4, 5, 0); k.box(10, 14, 5, 32, 1); k.box(33, 14, 5, 32, 1); },
    torii_b(k) { [[0, 1], [9, 0.75], [16, 0.55]].forEach(([dx, sc]) => { const x = 4 + dx * 1.6, w = 40 * sc, y = 10 + dx * 0.6; k.box(x, y, w, 3 * sc + 1, 0.5); k.box(x + w * 0.15, y, 3 * sc + 0.5, 32 * sc, 0.5); k.box(x + w * 0.8, y, 3 * sc + 0.5, 32 * sc, 0.5); }); },
    omikuji_a(k) { k.poly([[14, 18], [34, 18], [32, 44], [16, 44]]); k.cut.line([[16, 24], [32, 24]], 1.4); k.cut.line([[16.5, 38], [31.5, 38]], 1.4); k.turn(26, 18, 0.25, () => k.box(-2, -16, 4, 18, 1)); k.star(38, 6, 5, 0.35); k.star(12, 9, 3.5, 0.35); },
    omikuji_b(k) { k.box(14, 14, 20, 30, 4); k.poly([[14, 18], [24, 8], [34, 18]]); k.cut.box(18, 22, 12, 14, 2); k.box(20.5, 24, 7, 10, 1); k.arc(24, 7, 4, Math.PI * 0.9, Math.PI * 2.1, 2); k.line([[22, 9], [19, 15]], 1.6); k.line([[26, 9], [29, 15]], 1.6); },
    saisen_a(k) { k.poly([[5, 24], [43, 24], [39, 44], [9, 44]]); k.cut.box(9, 24, 30, 6, 0); for (let x = 11; x <= 37; x += 5) k.box(x - 0.8, 24, 1.6, 6, 0); [[16, 8], [26, 4], [34, 12], [22, 15]].forEach(([x, y]) => { k.dot(x, y, 3.6); k.cut.box(x - 1.2, y - 1.2, 2.4, 2.4, 0.2); }); },
    saisen_b(k) { k.poly([[5, 20], [43, 20], [39, 42], [9, 42]]); k.cut.box(9, 20, 30, 6, 0); for (let x = 11; x <= 37; x += 5) k.box(x - 0.8, 20, 1.6, 6, 0); k.cut.box(18, 30, 12, 8, 1); k.box(20.5, 32.5, 7, 3, 0.5); k.arc(24, 10, 6, Math.PI, 0, 3); k.box(16, 10, 16, 9, 1.5); k.cut.dot(24, 14, 1.6); },
    dohyo_a(k) { k.ell(24, 38, 21, 7); k.cut.ell(24, 37, 15, 4.5); k.ell(24, 37, 13, 3.5); k.dot(24, 12, 5); k.ell(24, 24, 9, 8); k.box(14, 22, 4, 9, 2); k.box(30, 22, 4, 9, 2); k.cut.box(15, 27, 18, 3, 0); },
    dohyo_b(k) { k.ell(30, 38, 16, 6); k.cut.ell(30, 37, 11, 3.6); k.turn(16, 20, -0.15, () => { k.box(-8, -6, 14, 16, 5); [-6, -2, 2].forEach(x => k.box(x, -13, 3.2, 9, 1.6)); k.box(5, -2, 4, 8, 2); }); k.line([[25, 20], [42, 20]], 2.6); k.poly([[42, 15], [47, 20], [42, 25]]); }
  };

  const uiIconCv = {}, uiIconUrl = {};
  // 畫布版（盤面上用），col 不給就是黑色剪影
  function uiIconCanvas(id, col) {
    const key = `${id}|${col || ''}`;
    if (!uiIconCv[key]) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 144;
      const c = cv.getContext('2d');
      c.scale(3, 3);
      UI_ICONS[id](uiIconPen(c));
      if (col) { c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, 48, 48); }
      uiIconCv[key] = cv;
    }
    return uiIconCv[key];
  }
  function uiIcon(id) {
    if (!(id in uiIconUrl)) {
      try { uiIconUrl[id] = uiIconCanvas(id).toDataURL('image/png'); } catch (err) { uiIconUrl[id] = ''; }
    }
    const u = uiIconUrl[id];
    return u ? `<i class="ui-ico" aria-hidden="true" style="-webkit-mask-image:url(${u});mask-image:url(${u})"></i>` : '';
  }
  // 按鈕放圖示：label 給報讀與長按提示；text 是圖示旁邊還要留的字（數字、短名）
  function setIcon(el, id, label, text, after) {
    if (!el) return;
    const key = `${id}|${label}|${text || ''}`;
    if (el.dataset.ico === key) return;
    el.dataset.ico = key;
    const t = text ? `<span>${escHtml(text)}</span>` : '';
    el.innerHTML = after ? t + uiIcon(id) : uiIcon(id) + t;
    el.setAttribute('aria-label', text ? `${label} ${text}` : label);
    el.title = label;
  }
  // 說明文字裡的 {cash} 這類記號換成同一個圖示
  function withIcons(html) { return html.replace(/\{(\w+)\}/g, (m, id) => UI_ICONS[id] ? uiIcon(id) : m); }

  // ---- 說明一律條列：文字裡用換行分條，一條就照原樣顯示 ----
  function tipsHtml(text) {
    const li = String(text || '').split('\n').map(x => x.trim()).filter(Boolean);
    return li.length > 1 ? `<ul class="tips">${li.map(x => `<li>${withIcons(escHtml(x))}</li>`).join('')}</ul>` : withIcons(escHtml(li[0] || ''));
  }
  function setTips(el, text) { if (el) el.innerHTML = tipsHtml(text); }
  // 彈珠介紹：招牌（hook）＋大數字（chips），不寫句子；完整數值收在「詳細數值」裡
  function marbleHook(m) {
    return `<span class="marble-hook"><b>${escHtml(T(m, 'hook'))}</b><span class="marble-chips${m.chips.length > 1 ? ' multi' : ''}">${m.chips.map(c => `<i><small>${escHtml(L(c[0], c[1], c[2]))}</small><em>${escHtml(c[3])}</em></i>`).join('')}</span></span>`;
  }
  // 彈珠特性：資料裡用「 · 」（日文「・」）分隔，一項一條
  function marbleTips(m) { return `<ul class="tips">${T(m, 'stat').split(/ · |・/).map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>`; }

  // ---- 手習圖解：釘位四種、零件說明（場上提示與「？」導覽共用）----
  const PEG_KINDS = [
    { type: 'empty', zh: ['空釘孔', '珠子會直接穿過。裝上零件才有用'], ja: ['空き釘穴', '玉は素通り。部品を付けて使う'], en: ['Empty socket', 'Balls pass through. Put a part here'] },
    { type: 'basic', zh: ['大銅釘', '撞到給小錢，也能換成零件'], ja: ['大銅釘', '当たると小銭。部品に交換も可'], en: ['Big brass peg', 'Small cash. Can be swapped for a part'] },
    { type: 'pin', zh: ['細銅釘', '固定的，只負責讓珠子轉向'], ja: ['小銅釘', '固定。玉の向きを変えるだけ'], en: ['Fine pin', 'Fixed. Only steers the ball'] },
    { type: 'lucky', zh: ['幸運釘 ★', '有亮圈，撞到多給一筆賞金'], ja: ['幸運釘 ★', '光る釘。当たると賞金追加'], en: ['Lucky peg ★', 'Glowing. Pays bonus cash once'] }
  ];
  // kind：'pegs' 釘位四種；'part' 目前選的零件；'parts' 手頭零件清單；其他＝清空
  function renderCoachExtra(el, kind) {
    if (!el) return;
    el.innerHTML = '';
    el.className = `coach-extra ${kind ? `kind-${kind}` : 'hidden'}`;
    if (!kind) return;
    const th = (run && run.theme) || THEMES[0];
    const row = (name, desc, draw) => {
      const d = document.createElement('div');
      d.className = 'coach-kind';
      const cv = document.createElement('canvas');
      cv.width = 64; cv.height = 64; // 顯示 32px，畫兩倍大才不會糊
      const c = cv.getContext('2d');
      c.scale(2, 2);
      draw(c);
      const txt = document.createElement('div');
      const b = document.createElement('b'); b.textContent = name;
      const s = document.createElement('span'); s.textContent = desc;
      txt.appendChild(b); txt.appendChild(s);
      d.appendChild(cv); d.appendChild(txt);
      el.appendChild(d);
    };
    if (kind === 'pegs') {
      PEG_KINDS.forEach(k => {
        const t = L(k.zh, k.ja, k.en);
        const [name, desc] = Array.isArray(t) ? t : [L(k.zh[0]), L(k.zh[1])];
        row(name, desc, c => {
          drawShowaPeg(c, k.type === 'lucky' ? 'basic' : k.type, 16, 16, k.type === 'pin' ? 5.5 : k.type === 'lucky' ? 9 : 11, th, 0, 0, k.type === 'empty', 1);
          if (k.type === 'lucky') { c.strokeStyle = '#fde047'; c.lineWidth = 2; c.beginPath(); c.arc(16, 16, 13, 0, Math.PI * 2); c.stroke(); }
        });
      });
      return;
    }
    const keys = kind === 'part'
      ? [run && run.selectedPeg].filter(k => PARTS[k])
      : Object.keys((run && run.inventory) || {}).filter(k => PARTS[k] && run.inventory[k] > 0).slice(0, 4);
    (keys.length ? keys : ['split', 'gold']).forEach(k => row(T(PARTS[k], 'name'), T(PARTS[k], 'desc'), c => drawShowaPeg(c, k, 16, 16, 11, th, 2, 0.3, false, 1)));
  }

  // 第一關教學三步，做到就過：1 打第一珠 → 2 裝一個零件 → 3 疊同款升星。釘子種類、拆回等細節收在「？」
  const COACH_LAST = 3;
  function coachGo(step) {
    if (!run) return;
    run.coachStep = step > COACH_LAST ? 0 : step;
    if (!run.coachStep) { save.tutorialDone = true; persist(); showBillStamp(500); }
    updateCoachUI();
  }
  function coachStarPeg() {
    const p = run && run.pegs.find(q => q.id === run.coachTargetId);
    return p && p.type !== 'plank' && PARTS[p.type] && (p.level || 1) < 3 && (run.inventory[p.type] || 0) > 0 ? p : null;
  }
  // 裝好一個零件：補一個同款，接著教升星；沒有同款可疊（或裝的是導板）就直接結束
  function coachPlaced(peg) {
    if (!run || run.coachStep !== 2) return;
    run.coachTargetId = peg.id;
    if (!save.tutorialBonusUsed && peg.type !== 'plank') {
      save.tutorialBonusUsed = true;
      run.inventory[peg.type] = (run.inventory[peg.type] || 0) + 1;
      persist();
    }
    coachGo(coachStarPeg() ? 3 : 4);
  }
  function coachStarred() {
    if (run && (run.coachStep === 2 || run.coachStep === 3)) coachGo(4);
  }

  function updateCoachUI() {
    pegShop.classList.remove('pulse-highlight');
    plungerBtn.classList.remove('pulse-highlight');
    wrenchBtn.classList.remove('pulse-highlight');
    if (!run || !run.coachStep || run.coachAwaitLand || (tourOverlay && !tourOverlay.classList.contains('hidden'))) {
      coachBanner.classList.add('hidden');
      if (run && run.coachStep === 1 && !run.coachAwaitLand && plungerBtn) plungerBtn.classList.add('pulse-highlight');
      return;
    }
    coachBanner.classList.remove('hidden', 'done');
    coachSkipBtn.textContent = L('略過', 'スキップ', 'Skip');
    const st = Math.min(run.coachStep, COACH_LAST);
    coachStepTag.textContent = `${st}/${COACH_LAST}`;
    renderCoachExtra(coachExtra, '');
    coachNextBtn.classList.add('hidden');
    coachBody.textContent = '';
    (st > 1 ? pegShop : plungerBtn).classList.add('pulse-highlight');
    if (st === 1) {
      coachTitle.textContent = L('按住，放開就發射', '長押しして、離すと発射', 'Hold, then release');
      setTips(coachBody, L('{cash} 賺到 {goal} 就過關', '{cash} が {goal} に届けばクリア', 'Get {cash} up to {goal} to win'));
    } else if (st === 2) {
      coachTitle.textContent = L('選零件，裝到盤面上', '部品を選んで、盤面に付ける', 'Pick a part, place it');
    } else {
      coachTitle.textContent = L('同款再疊一個，變更強', '同じ部品を重ねて強化', 'Stack the same part to power up');
    }
  }

  function updateSidePanels() {
    if (!sidePanelLeft || !sidePanelRight) return;
    const mObj = run ? run.marble : tunedMarble(marbleById(save.equippedMarble) || MARBLES[0]);
    const st = run ? run.stage : STAGES[0];
    const gm = REGION_GIMMICKS[st.ch || 0];
    const boss = run ? currentBoss() : st.boss;
    const selPart = run ? PARTS[run.selectedPeg] : null;

    if (run) {
      const mainCharmsHtml = run.mainCharms.map(id => `<div class="side-kv"><span>${charmImg(id)}${L(MAIN_CHARMS[id].zh, MAIN_CHARMS[id].ja, MAIN_CHARMS[id].en)}</span><strong>${L('主線','ステージ','Stage')}</strong></div>`).join('');
      const relicsHtml = run.relics.length
        ? run.relics.map(rid => {
            const r = RELICS.find(x => x.id === rid);
            const lv = relicLv(rid);
            return r ? `<div class="side-kv"><span>${charmImg(rid)}${T(r, 'name')}</span><strong>Lv.${lv}</strong></div>` : '';
          }).join('')
        : `<div class="side-body">${L('尚未取得緣起物（突破波次後抽選）', 'まだ縁起物がありません', 'None yet — pick after clearing a wave!')}</div>`;

      sidePanelLeft.innerHTML = `
        <div class="side-card dark">
          <div class="side-title">${stageTitle(st)}</div>
          <div class="side-body">${gm ? `<strong>${L(gm.zh, gm.ja, gm.en)}</strong><br>${L(gm.descZh, gm.descJa, gm.descEn)}` : ''}</div>
        </div>
        ${boss && BOSS_INFO[boss] ? `
          <div class="side-card">
            <div class="side-title">${L('首領詞綴','ボス規則','Boss Rule')} · ${T(BOSS_INFO[boss], 'tag')}</div>
            <div class="side-body">${T(BOSS_INFO[boss], 'desc')}</div>
          </div>` : ''}
        <div class="side-card">
          <div class="side-title">${L('持有緣起物御守','所持縁起物','Active Relics')} (${run.relics.length})</div>
          ${mainCharmsHtml}${relicsHtml}
        </div>
      `;
      sidePanelRight.innerHTML = `
        <div class="side-card">
          <div class="side-title">${L('裝填彈珠','装備中の玉','Equipped Marble')}</div>
          <div class="side-body"><strong>${T(mObj, 'name')}</strong>${marbleHook(mObj)}</div>
        </div>
        ${selPart ? `
          <div class="side-card">
            <div class="side-title">${L('選取零件','選択パーツ','Selected Part')} · ${T(selPart, 'name')}</div>
            <div class="side-body">${T(selPart, 'desc')}</div>
          </div>` : ''}
        <div class="side-card dark">
          <div class="side-title">${L('操作指引','操作ガイド','Controls')}</div>
          <div class="side-body">
            • ${L('點空釘孔 / 大銅釘改裝，同款疊裝升 ★2/★3', '穴クリックで設置・同種重ねで★強化', 'Click sockets to build; stack to ★2/★3')}<br>
            • ${L('按住拉桿或 Space 蓄力發射', 'レバーまたはSpace長押しで発射', 'Hold Plunger or Space to launch')}<br>
            • ${L('下落中 A/D 或 ←/→ 拍台微晃', '落下中に A/D・左右キーで台揺らし', 'A/D or Arrows mid-drop to nudge')}
          </div>
        </div>
      `;
    } else {
      sidePanelLeft.innerHTML = `
        <div class="side-card dark">
          <div class="side-title">${L('昭和遊技場 · 巡業情報','昭和遊技場・案内','Showa Parlor · Tour')}</div>
          <div class="side-kv"><span>${L('通關進度','クリア数','Stages')}</span><strong>${save.clearedStages.length}/${STAGES.length}</strong></div>
          <div class="side-kv"><span>${L('解鎖彈珠','所持玉','Marbles')}</span><strong>${save.unlockedMarbles.length}/10</strong></div>
          <div class="side-kv"><span>${L('緣起圖鑑','縁起物','Relics')}</span><strong>${save.discoveredRelics.length}/${RELICS.length}</strong></div>
          <div class="side-kv"><span>${L('地方名物','地方名物','Keepsakes')}</span><strong>${(save.artifacts || []).length}/9</strong></div>
        </div>
        <div class="side-card">
          <div class="side-title">${L('賺金錠秘訣','稼ぎのコツ','Pro Tips')}</div>
          <div class="side-body">
            1. ${L('第壹關免費開台，金錠不足時可隨時重打賺取門票！', '第壱関は無料。金塊が足りない時はいつでも稼げます！', 'Stage 1 is FREE — replay anytime to earn entry fees!')}<br>
            2. ${L('在「商店」升級齒輪改造或研磨彈珠，可大幅提升過關與賺金錠效率。', '「売店」で歯車改造や玉の研磨を進めると突破力が上がります。', 'Upgrade gears or polish marbles in the Shop to boost earnings.')}
          </div>
        </div>
      `;
      sidePanelRight.innerHTML = `
        <div class="side-card">
          <div class="side-title">${L('目前裝填彈珠','装備中の玉','Equipped Marble')}</div>
          <div class="side-body"><strong>${T(mObj, 'name')}</strong>${marbleHook(mObj)}</div>
        </div>
        <div class="side-card dark">
          <div class="side-title">${L('操作指引','操作ガイド','Controls')}</div>
          <div class="side-body">
            • ${L('金錠不足時，可隨時免費重打第壹關賺取門票', '金塊不足時は無料の第壱関で入場料を稼げます', 'Short on ingots? Replay Stage 1 free for entry fees')}<br>
            • ${L('Space 發射 ｜ A/D 拍台微晃', 'Space発射 ｜ A/D 台揺らし', 'Space: Launch | A/D: Nudge')}
          </div>
        </div>
      `;
    }
  }

  function updatePlayHUD() {
    if (!run) return;
    if (!gameView.dataset.wood) {
      gameView.dataset.wood = '1'; setWood(gameView);
      gameView.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
      gameView.style.setProperty('--wood-beam', `url(${woodTexture('beam')})`);
    }
    const stName = stageTitle(run.stage).split(' · ').pop().replace(/^[IVXL]+\. /, ''); // 木招牌只寫店名，關號在關卡票上看得到
    const totalWaves = run.week ? WEEK_WAVES : run.mode === 'endless' ? '∞' : (run.mode === 'daily' ? 4 : run.stage.bills.length);
    const modeTag = run.mode === 'endless' ? L('無盡', '無尽', 'Endless') : run.mode === 'daily' ? L('每日', '本日', 'Daily') : run.week ? L('名台', '名台', 'Weekly') : '';
    stageShortTitle.textContent = modeTag ? `${modeTag} · ${stName}` : stName;
    waveVal.textContent = `${run.wave + 1}/${totalWaves}`;
    waveVal.title = L(`第 ${run.wave + 1} 波`, `第 ${run.wave + 1} 波`, `Wave ${run.wave + 1}`);

    const boss = currentBoss();
    const gm = REGION_GIMMICKS[run.stage.ch || 0];
    let showBadges = false;
    if (gimmickTag && gm) {
      gimmickTag.innerHTML = `${uiIcon('gimmick')}${escHtml(L(gm.zh, gm.ja, gm.en))}`;
      gimmickTag.title = L(gm.descZh, gm.descJa, gm.descEn);
      gimmickTag.classList.remove('hidden');
      showBadges = true;
    } else if (gimmickTag) {
      gimmickTag.classList.add('hidden');
    }
    if (mutatorTag && run.mutator) {
      mutatorTag.innerHTML = uiIcon('dice') + escHtml(run.week ? L(`本週·${run.mutator.name}`, `今週·${run.mutator.nameJa}`, `Week: ${run.mutator.nameEn}`) : L(`${run.mutator.name}`, `${run.mutator.nameJa}`, `${run.mutator.nameEn}`));
      mutatorTag.title = T(run.mutator, 'desc');
      mutatorTag.classList.remove('hidden');
      showBadges = true;
    } else if (mutatorTag && vsEvent()) {
      const ev = vsEvent();
      mutatorTag.innerHTML = uiIcon('dice') + escHtml(L(ev.zh, ev.ja, ev.en));
      mutatorTag.title = L(...ev.desc);
      mutatorTag.classList.remove('hidden');
      showBadges = true;
    } else if (mutatorTag) {
      mutatorTag.classList.add('hidden');
    }
    if (synergyTag && run.synergyActive) {
      const sr = REGION_SYNERGY_REASON[run.stage.ch || 0];
      synergyTag.innerHTML = uiIcon('match') + escHtml(sr ? L(sr.shortZh, sr.shortJa, sr.shortEn) : L('相性佳', '相性◎', 'Synergy'));
      synergyTag.title = sr ? L(sr.zh, sr.ja, sr.en) : '';
      synergyTag.classList.remove('hidden');
      showBadges = true;
    } else if (synergyTag) {
      synergyTag.classList.add('hidden');
    }
    const famTag = document.getElementById('famTag');
    if (famTag) famTag.classList.add('hidden');
    if (boss && BOSS_INFO[boss]) {
      bossTag.innerHTML = uiIcon('boss') + escHtml(T(BOSS_INFO[boss], 'tag'));
      bossTag.title = T(BOSS_INFO[boss], 'desc');
      bossTag.classList.remove('hidden');
      showBadges = true;
    } else {
      bossTag.classList.add('hidden');
    }
    if (hudBadgeBar) hudBadgeBar.classList.toggle('hidden', !showBadges);

    renderDrums(cashDrums, run.cash, 4);
    renderDrums(billDrums, run.week ? weekNextTier(run.cash, run.week.tiers) : currentWaveBill(), 4);
    plungerBtn.disabled = run.dropsLeft <= 0 || run.gameOver || !draftModal.classList.contains('hidden');

    setIcon(wrenchBtn, 'pull', L('拔釘：拆回零件', '釘抜き：部品を回収', 'Pull: take a part back'), `×${run.wrenchLeft + (run.pinPulls || 0)}`);
    wrenchBtn.dataset.name = L('拔釘', '釘抜き', 'Pull');
    wrenchBtn.classList.toggle('active', !!run.wrenchMode);
    wrenchBtn.disabled = run.wrenchLeft <= 0 && !canPullPin();
    {
      const k = run.selectedPeg, inv = run.inventory || {}, sh = PART_SHORT[k];
      const html = run.wrenchMode
        ? `<b>${run.pinPulls > 0 ? run.wrenchLeft > 0 ? L(`零件 ${run.wrenchLeft}・細釘 ${run.pinPulls}`, `部品 ${run.wrenchLeft}・小釘 ${run.pinPulls}`, `Parts ${run.wrenchLeft} · Pins ${run.pinPulls}`) : L(`細釘 ${run.pinPulls}`, `小釘 ${run.pinPulls}`, `Pins ${run.pinPulls}`) : hasRelic('kugi_nuki') ? L('點零件或細釘拆掉', '部品か小釘を外す', 'Tap a part or fine pin') : L('點零件拆回', '部品を押して回収', 'Tap a part to take it back')}</b>`
        : k && inv[k] > 0 && PARTS[k] ? `<b>${escHtml(T(PARTS[k], 'name'))}</b>${sh ? `<span>${escHtml(L(...sh))}</span>` : ''}${linkLive() && LINK_ECHO[k] ? `<em>${uiIcon('rope')}${linkEchoText(k)}</em>` : ''}`
          : Object.keys(inv).some(x => inv[x] > 0) ? `<span>${L('選一個零件', '部品を選ぶ', 'Pick a part')}</span>` : `<span>${L('零件用完了', '部品なし', 'No parts left')}</span>`;
      if (drawerHint.dataset.k !== html) { drawerHint.dataset.k = html; drawerHint.innerHTML = html; }
    }

    const nLeft = run.nudgesLeft || 0;
    if (run.nudgeWave !== run.wave) { run.nudgeWave = run.wave; run.nudgeMax = 0; }
    run.nudgeMax = Math.max(run.nudgeMax || 0, nLeft);
    const nKey = `${nLeft}/${run.nudgeMax}/${L('zh', 'ja', 'en')}`;
    if (nudgeCountVal && nudgeCountVal.dataset.k !== nKey) {
      nudgeCountVal.dataset.k = nKey;
      nudgeCountVal.innerHTML = `<span class="nudge-name">${L('拍台', '台叩き', 'NUDGE')}${run.nudgeMax > 10 ? `×${nLeft}` : ''}<i>?</i></span><span class="nudge-lamps">${Array.from({ length: Math.min(10, run.nudgeMax) }, (_, i) => `<b class="${i < nLeft ? 'on' : ''}"></b>`).join('')}</span>`;
      setIcon(nudgeLeftBtn, 'nudgeL', L('拍台：珠子往左', '台を叩く：玉を左へ', 'Nudge ball left'));
      setIcon(nudgeRightBtn, 'nudgeR', L('拍台：珠子往右', '台を叩く：玉を右へ', 'Nudge ball right'));
    }
    if (nudgeLeftBtn) nudgeLeftBtn.disabled = nLeft <= 0 || run.gameOver;
    if (nudgeRightBtn) nudgeRightBtn.disabled = nLeft <= 0 || run.gameOver;

    const lang = (save && save.settings && save.settings.lang) || 'zh-Hant';
    const relicKey = `${run.mainCharms.join(',')}|${run.relics.map(rid => `${rid}:${relicLv(rid)}`).join(',')}|${lang}`;
    if (relicStrip.dataset.key !== relicKey) {
      relicStrip.dataset.key = relicKey;
      relicStrip.innerHTML = '';
      run.mainCharms.forEach(id => {
        const ch = MAIN_CHARMS[id];
        const chip = document.createElement('span');
        chip.className = 'relic-chip relic-upgraded';
        chip.innerHTML = charmImg(id);
        chip.title = `${L(ch.zh, ch.ja, ch.en)}：${L(...ch.desc(ch.val))}`;
        chip.addEventListener('click', () => addPopup(CHUTE_X / 2, 110, chip.title, '#2b1910'));
        relicStrip.appendChild(chip);
      });
      run.relics.forEach(rid => {
        const rel = RELICS.find(r => r.id === rid);
        if (!rel) return;
        const lv = relicLv(rid);
        const chip = document.createElement('span');
        chip.className = `relic-chip ${lv >= 2 ? 'relic-upgraded' : ''}`;
        chip.innerHTML = `${charmImg(rid)}${lv >= 2 ? lv : ''}`;
        const up = RELIC_UP_DESC[rid] && RELIC_UP_DESC[rid][lv - 1]; // 升過級就講現在這一級的效果
        const say = lv >= 2 && up ? L(up[0], up[1], up[2]) : T(rel, 'desc');
        chip.title = `${T(rel, 'name')} Lv.${lv}: ${say}`;
        chip.addEventListener('click', () => addPopup(CHUTE_X / 2, 110, chip.title, '#2b1910'));
        relicStrip.appendChild(chip);
      });
    }

    const rackKey = `${run.dropsLeft}|${run.marble.id}`;
    if (marbleRack.dataset.key !== rackKey) {
      marbleRack.dataset.key = rackKey;
      marbleRack.innerHTML = '';
      for (let i = 0; i < run.dropsLeft; i++) {
        const dot = document.createElement('span');
        dot.className = 'rack-coin';
        dot.style.background = run.marble.baseCol;
        marbleRack.appendChild(dot);
      }
    }
    updateSidePanels();
    if (run.vs) updateVersusUI(true);
  }

  function spawnSpark(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 130;
      run.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 0.4, maxLife: 0.4, color });
    }
  }

  // ---- 落袋小判噴泉＋光柱（2026-12-13 使用者回報：彈珠落袋底部太平淡）----
  // 倍率越高噴越多小判，袋口同時升起一道金色光柱
  // 這裡只影響畫面，所以用自己的亂數（不碰 simRand，免得動到對戰重播與關卡模擬的結果）
  let fxSeed = 2463534242;
  function fxRand() {
    fxSeed = (Math.imul(fxSeed, 1664525) + 1013904223) >>> 0;
    return fxSeed / 4294967296;
  }
  function spawnSlotBurst(x, mult, big) {
    if (!run) return;
    const m = Math.max(1, mult || 1);
    const count = Math.min(26, 5 + m * 2) + (big ? 8 : 0);
    for (let i = 0; i < count; i++) {
      const spread = big ? 300 : 150;
      run.coins.push({
        x: x + (fxRand() - 0.5) * 16,
        y: H - 44 - fxRand() * 8,
        vx: (fxRand() - 0.5) * spread,
        vy: -(260 + fxRand() * (big ? 330 : 190)),
        rot: fxRand() * Math.PI,
        rotV: (fxRand() - 0.5) * 14,
        life: 0.75 + fxRand() * 0.45,
        maxLife: 1.2
      });
    }
    run.pillars.push({
      x,
      w: big ? 50 : 24 + Math.min(18, m * 2),
      h: big ? 230 : 120 + Math.min(80, m * 10),
      life: big ? 1 : 0.8,
      maxLife: 1
    });
    if (big) run.rings.push({ x, y: H - 56, r: 24, maxR: 190, color: '#f7d774', life: 1 });
  }

  // 袋口閃光＋跳出來的大字金額。tier：0 落空、1 一般袋、2 高倍袋、3 中央大當
  function spawnLanding(slotIdx, earned, mult, saved) {
    const tier = earned <= 0 ? 0 : slotIdx === 2 ? 3 : mult >= 5 ? 2 : 1;
    run.lands.push({ slot: slotIdx, earned, mult, tier, saved: !!saved, t: 0, dur: tier === 3 ? 1.35 : 0.95 });
    if (run.lands.length > 8) run.lands.shift();
  }

  function stepLandings(dt) {
    run.lands = run.lands.filter(l => { l.t += dt; return l.t < l.dur; });
    run.slams = run.slams.filter(s => { s.life -= dt * 4.5; return s.life > 0; });
  }

  // 袋子本身亮起來（畫在袋子上面、金幣下面）
  function drawLandingFlash(c) {
    const slotW = (CHUTE_X - 22) / 5;
    run.lands.forEach(l => {
      const k = 1 - Math.min(1, l.t / 0.55);
      if (k <= 0) return;
      const x = 22 + l.slot * slotW + 4, w = slotW - 8;
      c.save();
      c.globalAlpha = k;
      if (l.tier === 0) {
        c.fillStyle = 'rgba(90, 80, 70, 0.75)';
        c.fillRect(x, H - 92, w, 72);
      } else {
        const gr = c.createLinearGradient(0, H - 20, 0, H - 190 - l.tier * 60);
        gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.3, 'rgba(253, 210, 60, 0.85)'); gr.addColorStop(1, 'rgba(253, 210, 60, 0)');
        c.fillStyle = gr;
        c.fillRect(x, H - 190 - l.tier * 60, w, 170 + l.tier * 60);
        c.strokeStyle = l.tier === 3 ? '#a82b24' : '#fff3c0';
        c.lineWidth = 5;
        c.strokeRect(x, H - 66, w, 44);
      }
      c.restore();
    });
  }

  // 大字金額：先放大彈出再上飄，大當再加一行「大當」
  function drawLandingText(c) {
    const slotW = (CHUTE_X - 22) / 5;
    run.lands.forEach((l, i) => {
      const p = l.t / l.dur;
      const pop = l.t < 0.12 ? 0.5 + (l.t / 0.12) * 0.75 : l.t < 0.22 ? 1.25 - ((l.t - 0.12) / 0.1) * 0.25 : 1;
      const size = [20, 28, 36, 46][l.tier];
      const txt = l.tier === 0 ? L('落空', 'はずれ', 'MISS') : `+$${l.earned.toLocaleString('en-US')}`;
      c.save();
      c.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
      c.font = `900 ${size}px "Noto Serif TC", serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      const half = c.measureText(txt).width / 2 + 8;
      const x = Math.max(24 + half, Math.min(CHUTE_X - 4 - half, 22 + (l.slot + 0.5) * slotW));
      const y = H - 128 - (i % 3) * 8 - p * 34;
      c.translate(x, y);
      c.scale(pop, pop);
      const line = (t, dy, fill, edge, lw) => { c.lineWidth = lw; c.strokeStyle = edge; c.strokeText(t, 0, dy); c.fillStyle = fill; c.fillText(t, 0, dy); };
      if (l.tier === 0) line(txt, 0, '#8c7a66', '#fbf5e6', 5);
      else if (l.tier === 1) line(txt, 0, '#ffe27a', '#3a1a0c', 7);
      else line(txt, 0, '#ffe27a', '#a82b24', 9);
      if (l.tier === 3) { c.font = `900 27px "Noto Serif TC", serif`; line(l.saved ? L('拍進大當！', '叩いて大当り！', 'NUDGED IN!') : L('大當！', '大当り！', 'JACKPOT!'), -42, '#fff8ea', '#a82b24', 8); }
      else if (l.saved && l.tier > 0) { c.font = `900 17px "Noto Serif TC", serif`; line(L('拍得好', 'ナイス叩き', 'Nice nudge'), -size * 0.5 - 14, '#fff8ea', '#3a1a0c', 5); }
      c.restore();
    });
  }

  // 拍台那一側的衝擊線
  function drawSlams(c) {
    run.slams.forEach(s => {
      const a = Math.max(0, s.life), side = s.dir < 0 ? CHUTE_X - 6 : 26, d = s.dir;
      c.save();
      c.globalAlpha = a;
      c.strokeStyle = '#fde047';
      c.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        const y = 420 + i * 34, len = (1 - a) * 60 + 26 - Math.abs(i) * 5;
        c.lineWidth = 6 - Math.abs(i);
        c.beginPath(); c.moveTo(side + d * (1 - a) * 30, y); c.lineTo(side + d * ((1 - a) * 30 + len), y + i * 7); c.stroke();
      }
      c.restore();
    });
  }

  function addPopup(x, y, text, color) {
    run.popups.push({
      x, y: y - 24,
      vx: (Math.random() - 0.5) * 18,
      text, color, life: 36
    });
  }

  function addRunCash(amount) {
    if (!run || !Number.isFinite(amount) || amount <= 0) return;
    const safeAmt = Math.min(500000, Math.round(amount));
    run.cash = Math.min(99999999, run.cash + safeAmt);
    if (run.vs) {
      const o = run.vs.ctx === 1 ? 1 : 0;
      const chest = vsCharmVal(o, 'chest');
      if (chest) {
        const extra = Math.round(safeAmt * chest);
        run.cash = Math.min(99999999, run.cash + extra);
        run.vs.cash[o] += extra;
        run.vs.roundCash[o] += extra;
      }
      run.vs.cash[o] += safeAmt;
      run.vs.roundCash[o] += safeAmt;
    }
    save.dailyStats.cashEarned = (save.dailyStats.cashEarned || 0) + safeAmt;
  }

  function addGimmickCash(baseAmount) {
    if (!run || !Number.isFinite(baseAmount) || baseAmount <= 0) return 0;
    const artMul = hasArtifactSet('folk') ? 1.20 : 1;
    const finalAmt = Math.round(baseAmount * artMul);
    addRunCash(finalAmt);
    return finalAmt;
  }

  function getPlungerExit(power) {
    const norm = Math.max(0, Math.min(1, (power - 0.22) / 0.78));
    return {
      x: 465,
      y: 45,
      vx: -(30 + norm * 540),
      vy: 30
    };
  }

  function launchFromPlunger(power, owner = 0, valMult = 1) {
    if (!run || run.gameOver || run.dropsLeft <= 0 || !draftModal.classList.contains('hidden')) return;
    maybeSpawnBoardEv();
    const kobanAdd = (!run.vs && run.kobanBuff) || 0;
    if (run.vs) {
      if (run.vs.phase !== 'play' || run.vs.drops[owner] <= 0) return;
      run.vs.drops[owner] -= 1;
    }
    run.dropsLeft -= 1;
    run.ballsThisWave = (run.ballsThisWave || 0) + 1;
    save.dailyStats.ballsLaunched = (save.dailyStats.ballsLaunched || 0) + 1;
    if (!run.vs) save.stats.balls = (save.stats.balls || 0) + 1;
    const m = run.vs ? vsMarble(owner) : run.marble;
    const speedY = -(1020 + power * 580);

    const makeBall = (dy) => ({
      x: 557,
      y: 650 + dy,
      vx: 0,
      vy: speedY,
      owner,
      r: m.r,
      val: m.baseVal
        + Math.floor((run.stage && run.stage.ch ? run.stage.ch : 0) * 1.5)
        + (run.eventBaseValBonus || 0)
        + kobanAdd
        + (!run.vs && hasArtifactSet('folk') ? 3 : 0)
        + (run.mutator && run.mutator.id === 'hot_brass' ? 2 : 0)
        + (m.id === 'shogun' ? Object.values(run.relicLevels || {}).reduce((a, b) => a + b, 0) * 6 : 0)
        + (m.id === 'brass' ? run.pegs.filter(p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin' && p.type !== 'plank').length * 2 : 0),
      combos: 0,
      splitUsed: false,
      thin: false,
      nudgeN: 0,
      hasRecycle: false,
      recycleLeft: 0,
      recycleBonus: 0,
      recycleUsed: 0,
      anvilUsed: false,
      taxed: false,
      gimmickUsed: false,
      gatePassed: false,
      steamCount: 0,
      mintBoost: 1,
      inPlay: false,
      launchPower: power,
      chuteDist: -dy,
      twinSpread: dy > 0 ? (simRand() < 0.5 ? -22 : 22) : 0,
      anchorX: 557,
      anchorY: 650 + dy,
      anchorTime: 0,
      escapeCount: 0,
      phaseTimer: 0,
      pegCd: {},
      pegHits: {},
      trail: []
    });

    const nBefore = run.balls.length;
    run.balls.push(makeBall(0));
    if (m.splitChance > 0 && simRand() < m.splitChance) {
      const twin = makeBall(24);
      twin.val = Math.max(3, Math.round(twin.val * 0.65));
      twin.thin = true;
      run.balls.push(twin);
      addPopup(run.vs && owner === 0 ? VS_MIRROR - 490 : 490, 120, L('雙珠齊發','二玉発射','DOUBLE!'), '#1f5e63');
    }
    if (valMult !== 1) for (let i = nBefore; i < run.balls.length; i++) run.balls[i].val = Math.round(run.balls[i].val * valMult);
    // 門松注連：本波前幾顆自帶返魂印（落最低倍／封鎖袋免費重射）
    const kdLv = relicLv('kadomatsu');
    if (kdLv > 0 && (run.ballsThisWave || 1) <= kdLv) {
      for (let i = nBefore; i < run.balls.length; i++) {
        const nb = run.balls[i];
        nb.recycleLeft = Math.max(nb.recycleLeft || 0, 1 - (nb.recycleUsed || 0));
        nb.recycleBonus = Math.max(nb.recycleBonus || 0, 10);
        nb.hasRecycle = nb.recycleLeft > 0;
      }
      addPopup(490, 150, L('門松·返魂', '門松·返魂', 'PINE REBIRTH'), '#1c5e48');
    }
    // 火消纏：本波最後一顆彈珠拚一發大的
    const hmLv = relicLv('hikeshi_matoi');
    if (hmLv > 0 && run.dropsLeft <= 0) {
      const hmMul = hmLv === 3 ? 2.6 : hmLv === 2 ? 2.0 : 1.6;
      for (let i = nBefore; i < run.balls.length; i++) run.balls[i].val = Math.min(9999, Math.round(run.balls[i].val * hmMul));
      addPopup(490, 178, `${L('火消纏 x', '火消纏 x', 'MATOI x')}${hmMul}`, '#a82b24');
    }
    if (run.coachStep === 1 && !run.coachAwaitLand) {
      run.coachAwaitLand = true;
      updateCoachUI();
    }
    sfxPlungerLaunch(power);
    updatePlayHUD();
  }

  const RELIC_UP_DESC = {
    maneki:        [null, ['每 5 擊改為 +$50 現金', '5ヒット毎に +$50 現金', '+$50 cash every 5 hits'], ['每 5 擊改為 +$85 現金', '5ヒット毎に +$85 現金', '+$85 cash every 5 hits']],
    fuku_mallet:   [null, ['中央大當袋改為額外 +4', '中央大当り枠が +4 に増加', 'Center jackpot slot +4'], ['中央大當袋改為額外 +7', '中央大当り枠が +7 に増加', 'Center jackpot slot +7']],
    daruma_eye:    [null, ['達摩甕與銅鑼所需次數再 -1（最低1/2）', '達磨と銅鑼の必要回数 -1（最小1/2）', 'Daruma & Gong hits needed -1 (min 1/2)'], ['達摩甕與銅鑼爆發賞金與加成 ×1.5', '達磨と銅鑼の報酬と強化 ×1.5', 'Daruma & Gong burst bonus ×1.5']],
    koban_pouch:   [null, ['過波利息升至 +20%（上限 $1,600）', '波クリア利息 +20%（上限 $1,600）', 'Wave interest +20% (cap $1,600)'], ['過波利息升至 +30%（上限 $3,000）', '波クリア利息 +30%（上限 $3,000）', 'Wave interest +30% (cap $3,000)']],
    kazaguruma:    [null, ['風車分裂加成改為 +$6', '風車分裂強化が +$6 に上昇', 'Split bonus +$6'], ['風車分裂加成改為 +$11', '風車分裂強化が +$11 に上昇', 'Split bonus +$11']],
    kitsune_mask:  [null, ['左右邊角袋基礎倍率至少 x6', '左右端ポケットの基礎倍率 最低 x6', 'Edge pockets min base x6'], ['左右邊角袋基礎倍率至少 x9', '左右端ポケットの基礎倍率 最低 x9', 'Edge pockets min base x9']],
    brass_polish:  [null, ['全場細銅釘每次額外 +$11 現金', '全ての小銅釘ヒット毎に +$11', 'All fine pins +$11 cash per hit'], ['全場細銅釘每次額外 +$18 現金', '全ての小銅釘ヒット毎に +$18', 'All fine pins +$18 cash per hit']],
    tulip_spring:  [null, ['每波開局自動張開 3 層大當花瓣', '各波開始時に大当り花弁が3層開放', 'Start each wave with 3 Tulip levels'], ['每波開局自動張開 4 層大當花瓣', '各波開始時に大当り花弁が4層開放', 'Start each wave with 4 Tulip levels']],
    heavy_anvil:   [null, ['首擊大零件幣值倍率升至 x2.3', '大パーツ初撃の価値倍率 x2.3', 'First modded peg hit x2.3 value'], ['首擊大零件幣值倍率升至 x3.0', '大パーツ初撃の価値倍率 x3.0', 'First modded peg hit x3.0 value']],
    red_thread:    [null, ['吸金磁石改為 +$55 現金且幣值 +$24', '招財磁石が +$55 現金＆価値 +$24 に強化', 'Gold Magnet grants +$55 cash & +$24 val'], ['吸金磁石改為 +$90 現金且幣值 +$40', '招財磁石が +$90 現金＆価値 +$40 に強化', 'Gold Magnet grants +$90 cash & +$40 val']],
    lucky_dice:    [null, ['落袋 45% 機率觸發「丁半 x1.7」', '入賞時45%で「丁半 x1.7」発動', '45% chance on pocket for Cho-Han x1.7'], ['落袋 60% 機率觸發「丁半 x2.0」', '入賞時60%で「丁半 x2.0」発動', '60% chance on pocket for Cho-Han x2.0']],
    kugi_nuki:     [null, ['每波拔釘改為 +2', '各波の釘抜き +2', '+2 pulls per wave'], ['每波拔釘改為 +3', '各波の釘抜き +3', '+3 pulls per wave']],
    golden_ticket: [null, ['每波前 2 次重抽免費，且過波贈 +$120', '各波2回まで引き直し無料＆波クリア +$120', '2 free rerolls/wave & +$120 wave bonus'], ['全場重抽永久免費，且過波贈 +$250', '全波で引き直し永久無料＆波クリア +$250', 'Unlimited free rerolls & +$250 wave bonus']],
    tanuki_drum:   [null, ['每波配給彈珠改為 +2 顆', '各波の配給玉 +2個', '+2 balls per wave'], ['每波配給彈珠改為 +3 顆', '各波の配給玉 +3個', '+3 balls per wave']],
    oni_gawara:    [null, ['每波拍台次數改為 +2 次', '各波の台揺らし +2回', '+2 nudges per wave'], ['每波拍台次數改為 +3 次', '各波の台揺らし +3回', '+3 nudges per wave']],
    ebisu_hook:    [null, ['左二、右二袋改為 +$110 現金', '2・4番袋が +$110 現金に', '2nd/4th pockets give +$110'], ['左二、右二袋改為 +$180 現金', '2・4番袋が +$180 現金に', '2nd/4th pockets give +$180']],
    kiwami_seal:   [null, ['★2 +$22、★3 +$46 現金', '★2 +$22・★3 +$46 現金', '★2 +$22, ★3 +$46 cash'], ['★2 +$36、★3 +$75 現金', '★2 +$36・★3 +$75 現金', '★2 +$36, ★3 +$75 cash']],
    koi_nobori:    [null, ['提前到 10 連擊，幣值 ×1.40', '10連鎖で発動・価値 ×1.40', 'Triggers at 10 combos, ×1.40'], ['提前到 8 連擊，幣值 ×1.55', '8連鎖で発動・価値 ×1.55', 'Triggers at 8 combos, ×1.55']],
    kadomatsu:     [null, ['每波前 2 顆彈珠自帶返魂印', '各波の2玉目まで返魂印', 'First 2 balls per wave carry Rebirth'], ['每波前 3 顆彈珠自帶返魂印', '各波の3玉目まで返魂印', 'First 3 balls per wave carry Rebirth']],
    hikeshi_matoi: [null, ['最後一顆彈珠幣值 ×2.0', '最後の1玉の価値 ×2.0', 'Last ball ×2.0 value'], ['最後一顆彈珠幣值 ×2.6', '最後の1玉の価値 ×2.6', 'Last ball ×2.6 value']],
    tengu_uchiwa:  [null, ['每次拍台改為 +$30 現金', '台揺らしごとに +$30 現金', '+$30 cash per nudge'], ['每次拍台改為 +$55 現金', '台揺らしごとに +$55 現金', '+$55 cash per nudge']]
  };

  function buildDraftPicks() {
    const partAmt = (run && run.mode === 'campaign' && (run.stage.ch || 0) >= 3) ? 3 : 2;
    // 導板一次只給 1 片：它會佔掉一個釘孔，多了反而把盤面塞滿
    const basicOnly = run && firstStageRun(run.mode);
    const partPool = Object.keys(PARTS).filter(k => !basicOnly || BASIC_PARTS.includes(k)).map(k => { const n = k === 'plank' || basicOnly ? 1 : partAmt; return {
      kind: 'part', key: k, amt: n,
      title: `${T(PARTS[k], 'name')} ×${n}`,
      desc: T(PARTS[k], 'desc')
    }; });
    const unownedRelics = RELICS.filter(r => relicLv(r.id) === 0 && (run && run.week ? !r.unlockWave : relicUnlocked(r))).map(r => ({
      kind: 'relic', relic: r,
      title: `${L('御守','縁起物','Relic')} · ${T(r, 'name')}`,
      desc: T(r, 'desc')
    }));
    const upgradeRelics = RELICS.filter(r => relicLv(r.id) > 0 && relicLv(r.id) < 3).map(r => {
      const curLv = relicLv(r.id);
      const tup = RELIC_UP_DESC[r.id] && RELIC_UP_DESC[r.id][curLv];
      const nextHint = tup ? L(tup[0], tup[1], tup[2]) : T(r, 'desc');
      return {
        kind: 'relic', relic: r,
        title: `${L('御守升級','縁起昇格','Relic Up')} · ${T(r, 'name')} Lv.${curLv}→${curLv + 1}`,
        desc: nextHint
      };
    });
    const passives = [
      { kind: 'passive_pins', title: L('銅釘磨亮','全銅釘研磨','Polish All Pins'), desc: L('撞到銅釘多 $4','このプレイの全銅釘の獲得現金 +$4','All basic pegs grant +$4 per hit this run') },
      { kind: 'passive_balls', title: L('備用彈珠補給','予備玉の補給','Extra Marbles'), desc: L('下一波多 2 顆珠','次の波で配給玉 +2個','Gain +2 extra balls next wave') }
    ];
    const wildcards = [
      { kind: 'wild_golden_rain', title: L('黃金雨','万能·黄金の驟雨','Wild: Golden Rain'), desc: L('馬上拿到帳單 22% 的現金','即座に請求額22%の現金＋次波の幸運釘 +1個','Gain 22% of wave bill now & +1 Lucky Peg next wave') },
      { kind: 'wild_overclock',   title: L('齒輪超頻','万能·歯車超頻','Wild: Gear Overclock'), desc: L('隨機 2 個零件升一星','盤面の改造パーツ2個を+1★強化（不足時は補充）','Upgrade 2 random modded pegs +1★ (or +2 parts)') },
      { kind: 'wild_mystery_box', title: L('福袋','万能·昭和福袋','Wild: Showa Lucky Bag'), desc: L('隨機 3 個零件','ランダムパーツ3個＋無料釘抜き +1回','Gain 3 random parts + 1 free peg pull') }
    ];

    const count = (hasRelic('golden_ticket') || (upNow().draftSlots || 0) >= 1) ? 4 : 3;
    if (!featureOn('relics')) { unownedRelics.length = 0; upgradeRelics.length = 0; }
    const picks = [];
    if (upgradeRelics.length > 0 && (unownedRelics.length === 0 || Math.random() < 0.45)) {
      picks.push(upgradeRelics[Math.floor(Math.random() * upgradeRelics.length)]);
    } else if (unownedRelics.length > 0) {
      picks.push(unownedRelics[Math.floor(Math.random() * unownedRelics.length)]);
    }
    if (!basicOnly && Math.random() < 0.35 && picks.length < count) {
      picks.push(wildcards[Math.floor(Math.random() * wildcards.length)]);
    }
    // 補給至少 2 張零件卡（三張時被萬用卡佔掉就剩 1 張），優先給這局手上還沒有的種類
    const have = k => (run && run.inventory && run.inventory[k] > 0) || (run && run.pegs && run.pegs.some(p => p.type === k));
    const fresh = partPool.filter(x => !have(x.key)).sort(() => Math.random() - 0.5);
    const owned = partPool.filter(x => have(x.key)).sort(() => Math.random() - 0.5);
    const partFirst = [...fresh, ...owned];
    while (picks.length < count && picks.filter(x => x.kind === 'part').length < 2 && partFirst.length) picks.push(partFirst.shift());
    const restPool = [...partPool, ...passives, ...upgradeRelics, ...unownedRelics]
      .filter(x => !picks.includes(x))
      .sort(() => Math.random() - 0.5);
    while (picks.length < count && restPool.length > 0) {
      picks.push(restPool.shift());
    }
    // 齒輪「雙倍金札」（單機）：導板多了沒用、御守已經 2 級以上加倍會浪費，這兩種不變金
    if (soloExtras()) {
      picks.filter(x => x.key !== 'plank' && !(x.kind === 'relic' && relicLv(x.relic.id) >= 2))
        .sort(() => Math.random() - 0.5).slice(0, upg('draftSlots')).forEach(x => {
          x.gold = true;
          if (x.amt) x.amt *= 2;
          const up = x.kind === 'relic' && RELIC_UP_DESC[x.relic.id] && RELIC_UP_DESC[x.relic.id][relicLv(x.relic.id) + 1];
          if (up) x.desc = L(...up); // 一次跳兩級，說明寫跳完的效果
        });
    }
    return picks;
  }

  function draftRerollCost() {
    const gtLv = relicLv('golden_ticket');
    let freeLimit = gtLv >= 3 ? 999 : gtLv === 2 ? 2 : (gtLv === 1 || (upNow().draftSlots || 0) >= 2) ? 1 : 0;
    if (hasArtifactHalf('imperial')) freeLimit = Math.max(freeLimit, 1);
    if (run.rerollsUsed < freeLimit) return 0;
    let cost = 40 + run.rerollsUsed * 30;
    if (run.marble && run.marble.id === 'shogun') cost = Math.max(5, Math.round(cost * 0.5));
    if (run.mutator && run.mutator.id === 'penny_pincher') cost = Math.max(5, Math.round(cost * 0.5));
    return cost;
  }

  // 過波紙札的卡面：[大字, 小字]，三語。沒列到的（御守）只放說明
  const DRAFT_FACE = {
    gold: [['+$18', '+$18', '+$18'], ['每撞一下', '当たるたび', 'per hit']],
    split: [['1→2', '1→2', '1→2'], ['一顆變兩顆', '玉が2つに', 'ball splits']],
    mult: [['×1.45', '×1.45', '×1.45'], ['彈飛珠子', '玉を弾く', 'bounces balls']],
    piggy: [['+$90', '+$90', '+$90'], ['撞滿 3 次', '3回当てる', 'after 3 hits']],
    magnet: [['吸珠子', '吸い寄せ', 'Pull'], ['擦過就給錢', '触れると小銭', 'cash on graze']],
    recycle: [['重打', '再発射', 'Retry'], ['掉進最差的袋子時', '最低の袋に落ちたら', 'from worst pocket']],
    gong: [['+$15', '+$15', '+$15'], ['撞 4 次，全場都加', '4回で全玉に', 'all balls, 4 hits']],
    abacus: [['連加', '連鎖', 'Combo'], ['撞越多下，加越多', '当たるほど増える', 'more per hit']],
    fan: [['+$20', '+$20', '+$20'], ['把珠子吹回上面', '玉を上へ戻す', 'blows ball up']],
    plank: [['改道', '改道', 'Turn'], ['再點一次可翻轉', 'もう一度で反転', 'tap to flip']],
    torii: [['×1.45', '×1.45', '×1.45'], ['珠子穿過去', '玉がくぐる', 'pass through']],
    omikuji: [['×1.6', '×1.6', '×1.6'], ['大吉才有，小心凶', '大吉のとき。凶に注意', 'if lucky']],
    saisen: [['+$40', '+$40', '+$40'], ['先存著，進中央全領', '貯めて中央で受取', 'banked, center pays']],
    dohyo: [['+5 倍', '+5倍', '+x5'], ['推進正中央', '中央へ押し出す', 'shoved to center']],
    lantern: [['蓄熱', '蓄熱', 'Heat'], ['越撞越亮，越給錢', '当たるほど稼ぐ', 'more per hit']],
    passive_pins: [['+$4', '+$4', '+$4'], ['每撞一次銅釘', '銅釘に当たるたび', 'per brass pin']],
    passive_balls: [['+2 顆', '+2玉', '+2'], ['下一波多兩顆珠', '次の波', 'balls next wave']],
    wild_overclock: [['★+1', '★+1', '★+1'], ['隨機 2 個零件', '部品2個', '2 random parts']],
    wild_mystery_box: [['3 個', '3個', '×3'], ['隨機零件', 'ランダム部品', 'random parts']]
  };
  const DRAFT_FACE_GOLD = {
    passive_pins: [['+$8', '+$8', '+$8'], ['每撞一次銅釘', '銅釘に当たるたび', 'per brass pin']],
    passive_balls: [['+4 顆', '+4玉', '+4'], ['下一波多四顆珠', '次の波', 'balls next wave']],
    wild_overclock: [['★+1', '★+1', '★+1'], ['隨機 4 個零件', '部品4個', '4 random parts']],
    wild_mystery_box: [['6 個', '6個', '×6'], ['隨機零件', 'ランダム部品', 'random parts']]
  };
  function draftFace(pk) {
    if (pk.kind === 'wild_golden_rain') return [`+$${Math.max(40, Math.round(currentWaveBill() * 0.22)) * (pk.gold ? 2 : 1)}`, L('馬上入袋', '即受取', 'right now')];
    const g = pk.gold && DRAFT_FACE_GOLD[pk.kind];
    if (g) return [L(...g[0]), L(...g[1])];
    const f = DRAFT_FACE[pk.kind === 'part' ? pk.key : pk.kind];
    return f ? [L(...f[0]), L(...f[1])] : ['', pk.desc];
  }
  // 紙札底圖：一色平塗＋放射光，零件朱、御守藍、其他金
  const DRAFT_TONE = { part: ['#a5332a', '#b8463a'], relic: ['#1f4752', '#2b5a66'], other: ['#b98a2c', '#c99b3e'] };
  function drawDraftArt(cv, pk) {
    const S = 88; // 畫面上的寬高
    const k = 3;
    cv.width = cv.height = S * k;
    const c = cv.getContext('2d');
    c.scale(k, k);
    const [bg, ray] = DRAFT_TONE[pk.kind] || DRAFT_TONE.other;
    c.fillStyle = bg; c.fillRect(0, 0, S, S);
    c.fillStyle = ray;
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      c.beginPath(); c.moveTo(S / 2, S / 2); c.lineTo(S / 2 + Math.cos(a) * S, S / 2 + Math.sin(a) * S);
      c.lineTo(S / 2 + Math.cos(a + 0.26) * S, S / 2 + Math.sin(a + 0.26) * S); c.closePath(); c.fill();
    }
    c.fillStyle = '#f7ebd2'; c.beginPath(); c.arc(S / 2, S / 2, 37, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#d9ae55'; c.lineWidth = 1.5; c.beginPath(); c.arc(S / 2, S / 2, 34, 0, Math.PI * 2); c.stroke();
    c.translate(S / 2, S / 2); c.scale(1.75, 1.75);
    if (pk.kind === 'part') drawShowaPeg(c, pk.key, 0, 0, 14, run.theme, 2, 0.3, false, 1);
    else if (pk.kind === 'relic') drawRelicIcon(c, pk.relic.id, 0, 0, 16);
    else if (pk.kind === 'passive_balls') drawMarbleShowa(c, run.marble, 0, 0, 13, true);
    else c.drawImage(uiIconCanvas({ passive_pins: 'marble', wild_golden_rain: 'cash', wild_overclock: 'gear', wild_mystery_box: 'starter' }[pk.kind], '#3a2618'), -12, -12, 24, 24);
  }

  // 拿一張補給。金札份量加倍：零件的 amt 已經乘好，其他種類做兩次
  function applyDraftPick(pk) {
    for (let n = pk.gold && pk.kind !== 'part' ? 2 : 1; n > 0; n--) {
      if (pk.kind === 'part') {
        run.inventory[pk.key] = (run.inventory[pk.key] || 0) + (pk.amt || 2);
        run.selectedPeg = pk.key;
      } else if (pk.kind === 'relic') {
        grantRelic(pk.relic.id);
      } else if (pk.kind === 'passive_pins') {
        run.basicBonus += 4;
      } else if (pk.kind === 'passive_balls') {
        run.dropsLeft += 2;
      } else if (pk.kind === 'wild_golden_rain') {
        const rainCash = Math.max(40, Math.round(currentWaveBill() * 0.22));
        addRunCash(rainCash);
        run.extraLuckyNextWave = (run.extraLuckyNextWave || 0) + 1;
      } else if (pk.kind === 'wild_overclock') {
        const modded = run.pegs.filter(pg => pg.type !== 'empty' && pg.type !== 'basic' && pg.type !== 'pin' && pg.type !== 'plank' && (pg.level || 1) < 3);
        if (modded.length > 0) {
          for (let k = Math.min(2, modded.length); k > 0; k--) {
            const idx = Math.floor(Math.random() * modded.length);
            const pickedPeg = modded.splice(idx, 1)[0];
            if (pickedPeg) {
              pickedPeg.level = (pickedPeg.level || 1) + 1;
              if (pickedPeg.level === 3) save.stats.star3Built = (save.stats.star3Built || 0) + 1;
            }
          }
        } else {
          const pKeys = randomPartKeys();
          for (let k = 0; k < 2; k++) {
            const rk = pKeys[Math.floor(Math.random() * pKeys.length)];
            run.inventory[rk] = (run.inventory[rk] || 0) + 1;
          }
        }
      } else if (pk.kind === 'wild_mystery_box') {
        const pKeys = randomPartKeys();
        for (let k = 0; k < 3; k++) {
          const rk = pKeys[Math.floor(Math.random() * pKeys.length)];
          run.inventory[rk] = (run.inventory[rk] || 0) + 1;
        }
        run.wrenchLeft += 1;
      }
    }
  }

  function renderDraftChoices() {
    const picks = buildDraftPicks();
    draftChoices.innerHTML = '';
    draftChoices.classList.remove('picked');
    draftChoices.classList.toggle('four', picks.length > 3);
    picks.forEach(pk => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `draft-card ${DRAFT_TONE[pk.kind] ? pk.kind : 'other'}${pk.gold ? ' gold' : ''}`;
      btn.style.setProperty('--i', String(picks.indexOf(pk)));
      const cv = document.createElement('canvas');
      drawDraftArt(cv, pk);
      const [big, small] = draftFace(pk);
      const up = pk.kind === 'relic' ? relicLv(pk.relic.id) : 0;
      const name = pk.kind === 'part' ? T(PARTS[pk.key], 'name') : pk.kind === 'relic' ? T(pk.relic, 'name') : pk.title;
      const tag = pk.kind === 'part' ? (pk.amt > 1 ? `×${pk.amt}` : '') : pk.kind === 'relic' ? (up || pk.gold ? `Lv.${up + (pk.gold ? 2 : 1)}` : L('御守', '御守', 'Charm')) : '';
      const txt = document.createElement('div');
      txt.className = 'draft-txt';
      txt.innerHTML = `<strong>${name}</strong>${big ? `<b>${big}</b>` : ''}<span>${small}</span>`;
      if (tag) { const tg = document.createElement('em'); tg.className = 'draft-tag'; tg.textContent = tag; btn.appendChild(tg); }
      if (pk.gold) { const gd = document.createElement('i'); gd.className = 'draft-gold'; gd.textContent = L('雙倍', '2倍', '×2'); btn.appendChild(gd); }
      btn.appendChild(cv);
      btn.appendChild(txt);
      btn.addEventListener('click', () => {
        if (!run || draftChoices.classList.contains('picked') || btn.classList.contains('chosen')) return;
        run.draftPicks = (run.draftPicks || 1) - 1;
        const more = run.draftPicks > 0; // 齒輪「一次拿兩張」：第一張蓋章後留在畫面上繼續挑
        if (!more) draftChoices.classList.add('picked');
        btn.classList.add('chosen');
        draftRerollBtn.disabled = true;
        applyDraftPick(pk);
        sfxChinJara();
        if (more) {
          paintDraftHead();
          const cashNow = document.getElementById('draftCash');
          if (cashNow) cashNow.innerHTML = `${uiIcon('cash')}${Math.floor(run.cash)}`;
          renderPartDrawer();
          updatePlayHUD();
          return;
        }
        const picked = run;
        setTimeout(() => { // 蓋章演完才收
          if (run !== picked) return;
          draftModal.classList.add('hidden');
          renderPartDrawer();
          updatePlayHUD();
          cgGameplayStart();
          showBillStamp(250);
        }, 480);
      });
      draftChoices.appendChild(btn);
    });

    const cost = draftRerollCost();
    draftRerollBtn.innerHTML = `${uiIcon('retry')}<span>${L('換一批', '引き直し', 'Reroll')}</span><b>${cost === 0 ? L('免費', '無料', 'Free') : `$${cost}`}</b>`;
    const cashEl = document.getElementById('draftCash');
    if (cashEl) cashEl.innerHTML = `${uiIcon('cash')}${Math.floor(run.cash)}`;
    draftRerollBtn.disabled = run.cash < cost;
  }

  // 看盤面：卡片縮到最下面一排，盤面整個露出來。單機過波與對戰選秀共用，記住上次的選擇
  function applyDraftPeek() {
    const on = save.settings.draftPeek !== false; // 預設就看得到盤面
    [['draftModal', 'draftPeekBtn'], ['vsDraft', 'vsDraftPeekBtn']].forEach(([m, b]) => {
      const mo = document.getElementById(m), bt = document.getElementById(b);
      if (mo) mo.classList.toggle('peek', on);
      if (bt) bt.innerHTML = `${on ? '' : uiIcon('stages')}<span>${on ? L('放大卡片', 'カードを拡大', 'Enlarge') : L('看盤面', '盤面を見る', 'See board')}</span>`;
    });
  }
  ['draftPeekBtn', 'vsDraftPeekBtn'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', () => { save.settings.draftPeek = save.settings.draftPeek === false; persist(); sfxWoodThud(); applyDraftPeek(); });
  });

  // 補給的標題與提示：能拿兩張時多一塊牌子，縮小看盤面時也看得到
  function paintDraftHead() {
    const two = run.draftPicksMax > 1, left = run.draftPicks, boss = currentBoss(), h = draftModal.querySelector('h2');
    if (h) h.textContent = two ? L('過波！挑兩張', '突破！2枚選ぶ', 'Cleared! Pick two') : L('過波！挑一張', '突破！1枚選ぶ', 'Cleared! Pick one');
    draftDesc.innerHTML = (two ? `<b class="draft-left">${left > 1 ? L('拿 2 張', '2枚', 'Take 2') : L('再拿 1 張', 'あと1枚', '1 more')}</b>` : '')
      + (boss && BOSS_INFO[boss] ? `${uiIcon('boss')}<span>${T(BOSS_INFO[boss], 'desc')}</span>` : '');
    draftDesc.classList.toggle('hidden', !draftDesc.innerHTML);
  }

  function openWaveDraft() {
    applyDraftPeek();
    cgGameplayStop();
    run.rerollsUsed = 0;
    run.draftsSeen = (run.draftsSeen || 0) + 1;
    run.draftPicks = run.draftPicksMax = run.draftsSeen <= upg('doubleDraft') ? 2 : 1;
    paintDraftHead();
    renderDraftChoices();
    sfxDraftOpen();
    setWood(draftModal);
    draftModal.classList.remove('hidden');
  }

  draftRerollBtn.addEventListener('click', () => {
    if (!run) return;
    const cost = draftRerollCost();
    if (run.cash < cost) return;
    run.cash -= cost;
    run.rerollsUsed += 1;
    sfxWoodThud();
    updatePlayHUD();
    renderDraftChoices();
  });

  // 結算的獎勵廣告：一般是獎勵 x2；拿到的是退票時只補到原價，不能輸了還倒賺
  const doubleAdText = () => run && run.adFullRefund ? L('看廣告全額退票', '広告で全額返金', 'Watch Ad: Full Refund') : L('看廣告金錠 ×2', '広告で金塊 ×2', 'Watch Ad: 2x Ingots');

  function finishRun(won) {
    run.gameOver = true;
    if (run.useMarble) save.marbleUses = { ...(save.marbleUses || {}), [run.useMarble]: marbleUses(run.useMarble) + 1 };
    cgGameplayStop();
    let reward = 0;
    const shortfall = won ? 0 : Math.max(0, Math.round(currentWaveBill() - run.cash));
    let firstClear = false;
    let dailyFirst = false;
    let conquerInfo = null;
    let weekRes = null;
    let newBest = false;
    if (run.week) {
      const cash = Math.round(run.cash), reach = run.week.tiers.filter(t => cash >= t).length;
      const ws = weekState(), same = ws.key === run.week.key; // 打到一半跨週：照樣傳榜讓伺服器判斷，獎勵不發
      weekRes = { cash, reach, record: same && cash > ws.best, from: same ? ws.got : 3 };
      if (same) {
        ws.best = Math.max(ws.best, cash);
        for (let i = ws.got; i < reach; i++) reward += WEEK_REWARDS[i];
        ws.got = Math.max(ws.got, reach);
      }
      weeklySubmit(run.week.key, cash, Math.round((Date.now() - (run.t0 || Date.now())) / 1000));
    } else if (run.mode === 'endless') {
      reward = run.wave * 20;
      endlessSubmit(run.wave, Math.round(run.cash), Math.round((Date.now() - (run.t0 || Date.now())) / 1000));
      const newRelic = RELICS.find(r => r.unlockWave && !relicUnlocked(r) && run.wave >= r.unlockWave);
      newBest = run.wave > (save.endlessBestWave || 0);
      if (newBest) save.endlessBestWave = run.wave;
      run.unlockedRelic = newRelic || null;
      if (run.cash > save.endlessBestCash) save.endlessBestCash = Math.round(run.cash);
    } else if (run.mode === 'daily') {
      const today = getTodayKey();
      const prev = save.dailyBest[today] || 0;
      if (run.cash > prev) save.dailyBest[today] = Math.round(run.cash);
      if (won && save.dailyClearedDate !== today) {
        save.dailyClearedDate = today;
        dailyFirst = true;
        save.stats.dailies = (save.stats.dailies || 0) + 1;
        reward = 140;
      } else {
        reward = won ? 65 : Math.max(12, run.wave * 8);
      }
    } else {
      const alreadyCleared = save.clearedStages.includes(run.stage.id);
      if (won) {
        reward = run.stage.id === 0
          ? stage0FarmReward(alreadyCleared)
          : (alreadyCleared ? Math.max(35, Math.round(run.stage.reward * 0.72)) : run.stage.reward);
      } else {
        const wavesCleared = Math.max(0, run.wave - 1);
        reward = run.entryFee > 0
          ? failRefund(run.entryFee, wavesCleared, (run.stage.bills && run.stage.bills.length) || 5, !alreadyCleared)
          : Math.max(10, run.wave * 10);
      }
      const prevBest = save.bestScores[run.stage.id] || 0;
      newBest = won && prevBest > 0 && run.cash > prevBest;
      if (run.cash > prevBest) save.bestScores[run.stage.id] = Math.round(run.cash);
      firstClear = won && !alreadyCleared;
      if (won && !alreadyCleared) save.clearedStages.push(run.stage.id);
      if (firstClear && (run.stage.ch || 0) < CAMPAIGN_CHAPTERS) {
        const amt = grantRegionConquest(run.stage.ch || 0);
        if (amt >= 0) conquerInfo = { ch: run.stage.ch || 0, amt };
      }
    }

    if (run.cash > save.stats.maxCashRun) save.stats.maxCashRun = Math.round(run.cash);
    if (run.jackpotsHit > save.stats.maxJackpotsRun) save.stats.maxJackpotsRun = run.jackpotsHit;
    if (won && run.mode === 'campaign' && hasArtifactSet('imperial')) {
      reward = Math.round(reward * 1.15);
    }
    save.gems += reward;
    // 賽季通行證點數
    const passPts = passAddPts(weekRes ? (weekRes.from < 1 && weekRes.reach >= 1 ? PASS.daily : 0) : run.mode === 'endless' ? Math.min(PASS.endlessCap, run.wave * PASS.endlessWave)
      : run.mode === 'daily' ? (dailyFirst ? PASS.daily : 0)
      : won ? (firstClear ? PASS.firstClear : PASS.reClear) : 0);

    let endKsInfo = null;
    if (won && run.mode === 'campaign') {
      const artInfo = getStageArtifact(run.stage.id);
      if (artInfo && !(save.artifacts || []).includes(artInfo.piece.id)) {
        const finalCash = Math.round(run.cash);
        const reqScore = artInfo.piece.minScore || 0;
        if (finalCash >= reqScore) {
          if (!Array.isArray(save.artifacts)) save.artifacts = [];
          save.artifacts.push(artInfo.piece.id);
          const setDone = hasArtifactSet(artInfo.set.id);
          const totalInSet = artInfo.set.pieces.length;
          const ownedInSet = artInfo.set.pieces.filter(p => save.artifacts.includes(p.id)).length;
          endKsInfo = { id: artInfo.piece.id, owned: true };
          endKsInfo.text = `<b>${escHtml(T(artInfo.piece, 'name'))}</b><small>${setDone ? L(`整套到手！${artInfo.set.bonusDesc}`, `セット完成！${artInfo.set.bonusDescJa}`, `Set complete! ${artInfo.set.bonusDescEn}`) : L(`名物到手 ${ownedInSet}/${totalInSet}`, `名物を獲得 ${ownedInSet}/${totalInSet}`, `Keepsake ${ownedInSet}/${totalInSet}`)}</small>`;
          sfxRegionUnlock();
        } else {
          endKsInfo = { id: artInfo.piece.id, owned: false };
          const diff = reqScore - finalCash;
          endKsInfo.text = `<b>${escHtml(T(artInfo.piece, 'name'))}</b><small>${L(`再多賺 ${money(diff)} 就到手`, `あと ${money(diff)} で獲得`, `${money(diff)} more to get it`)}</small>`;
        }
      }
    }
    persist();

    if (endArtifactBox) {
      endArtifactBox.classList.toggle('hidden', !endKsInfo);
      endArtifactBox.classList.toggle('miss', !!endKsInfo && !endKsInfo.owned);
      if (endKsInfo) {
        endArtifactBox.innerHTML = `<canvas width="120" height="120"></canvas><div>${endKsInfo.text}</div>`;
        const ecv = endArtifactBox.querySelector('canvas');
        if (ecv) { const ec = ecv.getContext('2d'); ec.scale(3, 3); drawKeepsakeIcon(ec, endKsInfo.id, 20, 20, 15, endKsInfo.owned); }
      }
    }

    renderEndConquer(conquerInfo);
    { // 剛開放／下一個開放的功能
      const box = document.getElementById('endFeat');
      if (box) {
        const fresh = won && run.mode === 'campaign' ? FEATURES.find(x => !(save.featSeen || []).includes(x.id) && featureMet(x)) : null;
        const nx = fresh ? null : featureNext();
        box.innerHTML = fresh ? `<em>${L('新開放', '新開放', 'NEW')}</em><div><b>${escHtml(L(fresh.zh[0], fresh.ja[0], fresh.en[0]))}</b></div>`
          : nx ? `${uiIcon('lock')}<div><b>${escHtml(nx.name)}</b><small>${escHtml(L(`${nx.where}開放`, `${nx.where}で開放`, nx.where))}</small></div>` : '';
        box.classList.toggle('fresh', !!fresh);
        box.classList.toggle('hidden', run.mode !== 'campaign' || (!fresh && !nx));
      }
    }
    run.conquerBonus = conquerInfo ? conquerInfo.amt : 0;

    const isCampaignFinale = firstClear && run.mode === 'campaign' && run.stage.id === 29;
    const defeatStory = won && run.mode === 'campaign' && run.stage.id % 3 === 2 ? CHAPTER_STORY[run.stage.ch || 0] : null;
    const endless = run.mode === 'endless', cash = Math.round(run.cash);
    // 一張帳單只放：招牌、朱印、一個大數字、一行小字，其他都收成圖示加數字
    let seal, title, big, cap, tone = 'win', note = '';
    if (weekRes) {
      const next = run.week.tiers[weekRes.reach];
      seal = L(['參加', '達標', '大達標', '滿貫'][weekRes.reach], ['参加', '達成', '大達成', '満貫'][weekRes.reach], ['DONE', 'GOAL', 'GOAL 2', 'ALL'][weekRes.reach]);
      title = L('本週名台', '今週の名台', 'Weekly Table');
      cap = weekRes.record ? L('本週新高', '今週の自己ベスト', 'New weekly best') : L(`本週最高 ${money(weekState().best)}`, `今週の最高 ${money(weekState().best)}`, `Weekly best ${money(weekState().best)}`);
      big = money(cash);
      note = next ? L(`再 ${money(next - cash)} 到下一段`, `次の段まで ${money(next - cash)}`, `${money(next - cash)} to the next goal`) : '';
      tone = 'mid';
    } else if (endless) {
      seal = newBest ? L('新紀錄', '新記録', 'BEST') : L('結算', '精算', 'DONE');
      title = L('無盡千本組', '無尽千本組', 'Endless');
      cap = L(`賺了 ${money(cash)}`, `売上 ${money(cash)}`, `Earned ${money(cash)}`);
      big = L(`第 ${run.wave} 波`, `${run.wave} 波`, `Wave ${run.wave}`);
      tone = 'mid';
    } else if (won) {
      seal = isCampaignFinale ? L('老店復興', '老舗復興', 'REVIVED') : L('完納', '完納', 'CLEAR');
      title = isCampaignFinale ? L('老店重新開張', '浅草の店、再び開く', 'Open Again!') : L('過關！', 'クリア！', 'Cleared!');
      cap = newBest ? L('個人新高', '自己ベスト', 'New best') : L('賺了', '売上', 'Earned');
      big = money(cash);
      if (isCampaignFinale) note = L('十家店的錢，全部還清', '十枚の請求書、すべて完済', 'All ten bills are paid');
    } else {
      seal = L('破產', '破産', 'BUST');
      title = L('差一點！', 'あと少し！', 'So close!');
      cap = L('還差', 'あと', 'Short by');
      big = money(shortfall);
      tone = 'lose';
      note = (run.entryFee > 0 && reward > 0 ? L(`退還入場費 ${reward} 錠 · `, `入場料返還 ${reward} · `, `Fee refund ${reward} · `) : '')
        + (featureOn('upgrades') ? L('變強：商店 → 齒輪改造', '強化：売店 → 歯車改造', 'Get stronger: Shop → Upgrades')
          : L('換個擺法試試，或先打第壹關賺門票', '配置を変えて再挑戦、または第壱関で稼ごう', 'Try another layout or farm Stage 1'));
    }
    if (run.unlockedRelic) note = L(`新御守「${run.unlockedRelic.name}」`, `新しい縁起物「${run.unlockedRelic.nameJa}」`, `New relic: ${run.unlockedRelic.nameEn}`) + (note ? `\n${note}` : '');
    setWood(endModal);
    endModal.classList.remove('win', 'mid', 'lose');
    endModal.classList.add(tone);
    endSeal.textContent = seal;
    endSeal.classList.toggle('long', seal.length > 2);
    endTitle.textContent = title;
    endDesc.textContent = note;
    document.getElementById('endScene').src = `./vista_${(run.stage.ch || 0) < CAMPAIGN_CHAPTERS ? `ch${run.stage.ch || 0}` : 'challenge'}.webp`;
    const capEl = document.getElementById('endCap');
    capEl.textContent = cap;
    capEl.classList.toggle('best', newBest || !!(weekRes && weekRes.record));
    const bar = document.getElementById('endBar');
    bar.classList.toggle('hidden', tone !== 'lose');
    if (tone === 'lose') {
      const bill = currentWaveBill();
      bar.innerHTML = `<i style="width:${Math.max(3, Math.min(100, Math.round(cash / Math.max(1, bill) * 100)))}%"></i><span>${money(cash)} / ${money(bill)}</span>`;
    }
    endCountUp(document.getElementById('endCash'), big, tone === 'lose' || endless ? 0 : cash);
    const icv = document.getElementById('endIngotCv'), ic = icv && icv.getContext('2d');
    if (ic) { ic.setTransform(3, 0, 0, 3, 0, 0); ic.clearRect(0, 0, 32, 22); ic.strokeStyle = '#241912'; ic.lineWidth = 1.2; ic.lineJoin = 'round'; drawIngotBar(ic, 16, 19, 28); }
    endGemReward.textContent = `+${reward}`;
    document.getElementById('endGemNote').textContent = !won && run.entryFee > 0 && reward > 0 ? L('退還門票', '入場料返還', 'fee refund') : '';
    const passEl = document.getElementById('endPassGain');
    passEl.classList.toggle('hidden', !passPts);
    passEl.innerHTML = passPts ? `${uiIcon('pass')}<strong>+${passPts}</strong>` : '';
    modalHubBtn.classList.toggle('ghost', tone === 'lose');
    modalRetryBtn.classList.toggle('ghost', tone !== 'lose');
    run.lastReward = reward;
    run.adFullRefund = !won && run.mode === 'campaign' && run.entryFee > 0;
    run.adBonus = run.adFullRefund ? Math.max(0, run.entryFee - reward) : reward;
    run.doubledReward = false;
    if (won && (run.stage.boss || run.stage.id === 29)) cgHappytime();
    if (modalReviveAdBtn) {
      modalReviveAdBtn.disabled = false;
      modalReviveAdBtn.classList.toggle('hidden', !(cgAdsAvailable && !won && !run.week && !run.revivedOnce));
    }
    if (modalDoubleAdBtn) {
      modalDoubleAdBtn.disabled = false;
      modalDoubleAdBtn.textContent = doubleAdText();
      modalDoubleAdBtn.classList.toggle('hidden', !(cgAdsAvailable && run.adBonus > 0 && !run.doubledReward));
    }
    endModal.classList.remove('hidden');
    // 首領關過關：結算畫面上方先播首領敗陣台詞，首通帝都總裁台再接結局
    if (defeatStory) {
      const lines = [{ who: bossWho(run.stage.ch || 0), face: `bs${run.stage.ch || 0}`, text: T(defeatStory, 'bossDefeat') }];
      if (isCampaignFinale) lines.push(...storyLines(STORY_EPILOGUE));
      playStory({
        bg: run.stage.ch || 0,
        badge: isCampaignFinale ? L('終章', '終章', 'FINALE') : L('首領敗陣', '大将撃破', 'BOSS DOWN'),
        title: isCampaignFinale ? L('老店復興', '老舗復興', 'The Parlor Revived') : stageTitle(run.stage),
        lines
      }, conquerInfo ? playConquerStamp : null);
    } else if (conquerInfo) {
      setTimeout(playConquerStamp, 420);
    }
  }

  const money = n => `$${Math.round(n).toLocaleString('en-US')}`;
  // 連線名次晚一點才回來，接在小字下面
  function endNote(t) { endDesc.textContent = endDesc.textContent ? `${endDesc.textContent}\n${t}` : t; }
  // 大數字從 0 跳上去；減少動態時直接顯示
  function endCountUp(el, text, to) {
    el.textContent = text;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!(to > 0) || reduce || !document.body.animate) return;
    const t0 = performance.now(), token = el._tok = {};
    const step = now => {
      if (el._tok !== token) return;
      const k = Math.min(1, Math.max(0, now - t0) / 700);
      el.textContent = k < 1 ? money(to * (1 - Math.pow(1 - k, 3))) : text;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // 結算框裡的制霸朱印：剛好打完一區最後一關時出現
  function renderEndConquer(info) {
    let el = document.getElementById('endConquerBox');
    if (!el) {
      el = document.createElement('div');
      el.id = 'endConquerBox';
      el.className = 'end-conquer hidden';
      const ref = endModal.querySelector('#endArtifactBox');
      ref.parentNode.insertBefore(el, ref);
    }
    if (!info) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    const nm = regionShort(info.ch);
    const t = L(`${nm}制霸`, `${nm}制覇`, `${nm} Champ`);
    el.innerHTML = `<span class="conquer-stamp">${L('制霸', '制覇', 'WON')}</span>
      <div class="conquer-txt"><b>${t}</b>
      ${info.amt > 0 ? `<small>${L(`制霸賞 +${info.amt} 錠`, `制覇賞 +${info.amt}`, `Bonus +${info.amt} ingots`)}</small>` : ''}</div>`;
    el.classList.remove('hidden', 'go');
  }
  function playConquerStamp() {
    const el = document.getElementById('endConquerBox');
    if (!el || el.classList.contains('hidden') || endModal.classList.contains('hidden')) return;
    el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
    setTimeout(() => { sfxChinJara(); triggerHaptic(40); }, 260);
  }


  // ===================== 同機雙人對戰（VERSUS） =====================
  // 所有對戰操作都經過 vsAction(玩家, 動作, 資料)：日後做線上對戰時，
  // 只要把這些動作送到對方手機、由房主端執行同一套規則即可。
  const VS_KEYS = ['KeyF', 'KeyJ'];
  const VS_ROUNDS = 3;
  const VS_DROPS = 5;
  const VS_TOLL_PER_STAR = 30; // 過路費：每星幾錢，直接從撞到的人本回合營收扣（2026-12-14 由 8 調高）
  const VS_SIDES = [
    { zh: '紅方', ja: '赤組', en: 'Red', col: '#b8322a', hi: '#ffd9cf', trail: 'rgba(184, 50, 42, 0.34)', key: 'F' },
    { zh: '藍方', ja: '青組', en: 'Blue', col: '#24508f', hi: '#d5e6ff', trail: 'rgba(36, 80, 143, 0.34)', key: 'J' }
  ];
  const VS_ROUND_PARTS = ['gold', 'split', 'mult', 'piggy', 'gong', 'lantern', 'abacus', 'fan', 'magnet'];
  const VS_SHOT_STEPS = 600; // 每顆珠限時 5 秒（每秒 120 步），時間到自動射出
  // 回合事件：每回合開始翻一張、雙方同享，同一場不重複。數值由 vsEv() 讀，沒有的欄位用預設值
  const VS_EVENTS = [
    { id: 'center', center: 4, zh: '大當祭', ja: '大当祭', en: 'Jackpot Fair', desc: ['中袋倍率 +4', '中央枠の倍率 +4', 'Center pocket +4'] },
    { id: 'toll', toll: 2, zh: '租金漲價', ja: '通行料値上げ', en: 'Rent Hike', desc: ['過路費 ×2', '通行料 ×2', 'Tolls ×2'] },
    { id: 'moon', grav: 0.75, zh: '月夜台', ja: '月夜台', en: 'Moonlit Table', desc: ['重力變輕，珠子撞更多', '重力が軽く、玉がよく当たる', 'Low gravity, more hits'] },
    { id: 'gold', lucky: 4, zh: '滿天金釘', ja: '満天の金釘', en: 'Lucky Sky', desc: ['幸運釘多 4 顆', 'ラッキー釘 +4', '4 extra lucky pegs'] },
    { id: 'steal', steal: 2, zh: '奪台日', ja: '奪取の日', en: 'Raid Day', desc: ['撞對手零件 2 次就奪走', '2回当てれば奪取', 'Steal parts in 2 hits'] },
    { id: 'sweet', sweet: 1.6, zh: '好手氣', ja: '絶好調', en: 'Hot Hands', desc: ['金色區變寬 60%', 'ゾーン幅 +60%', 'Gold zone 60% wider'] },
    { id: 'ball', balls: 1, zh: '加碼一珠', ja: '玉ひとつ追加', en: 'Bonus Ball', desc: ['每人多 1 顆珠', '各自の玉 +1', '+1 ball each'] }
  ];
  function vsEvent() { return (run && run.vs && VS_EVENTS.find(e => e.id === run.vs.event)) || null; }
  function vsEv(key, def) { const e = vsEvent(); return e && e[key] != null ? e[key] : def; }
  function vsEventText() { const e = vsEvent(); return e ? `${L(e.zh, e.ja, e.en)}：${L(...e.desc)}` : ''; }
  const VS_DRAFT_POOL = 5;   // 每回合選秀池：先手 1 → 後手 2 → 先手 1，剩 1 個作廢
  const VS_STEAL_HITS = 3;   // 對手零件被「不同顆」珠子撞到 3 次就易主（自己的珠子撞到會重置）
  // 對戰外觀（只改外觀，不影響數值）。價格單位：金錠
  const VS_COS = {
    crest: [
      { id: 'none', zh: '無紋', ja: '無地', en: 'Plain', price: 0, g: '' },
      { id: 'star', zh: '七曜', ja: '七曜', en: 'Seven Stars', price: 800, g: '★' },
      { id: 'sakura', zh: '櫻紋', ja: '桜紋', en: 'Blossom', price: 800, g: '✿' },
      { id: 'fuku', zh: '福瓢', ja: '福瓢', en: 'Lucky Gourd', price: 2000, g: '福' },
      { id: 'sho', zh: '勝蟲', ja: '勝虫', en: 'Dragonfly', price: 2500, g: '勝' },
      { id: 'ryu', zh: '龍鱗', ja: '龍鱗', en: 'Dragon Scales', price: 3500, g: '龍' },
      { id: 'rai', zh: '稻妻', ja: '稲妻', en: 'Lightning', price: 4500, g: '雷' },
      // 四季主題（原本做成季節限定，使用者嫌輪替太久，改成隨時可買）
      { id: 'q_cho', zh: '揚羽蝶', ja: '揚羽蝶', en: 'Swallowtail', price: 3000, g: '蝶' },
      { id: 'q_hanabi', zh: '花火', ja: '花火', en: 'Fireworks', price: 3000, g: '火' },
      { id: 'q_momiji', zh: '紅葉', ja: '紅葉', en: 'Maple', price: 3000, g: '楓' },
      { id: 'q_yuki', zh: '雪輪', ja: '雪輪', en: 'Snow Ring', price: 3000, g: '雪' },
      // 位階獎勵：買不到，升上該位階就送（rank = LADDER_TIERS 的索引）
      { id: 'mei', zh: '名人紋', ja: '名人紋', en: 'Master Crest', rank: 4, g: '名' },
      { id: 'tatsu', zh: '達人紋', ja: '達人紋', en: 'Grandmaster Crest', rank: 5, g: '達' },
      { id: 'ban', zh: '番長紋', ja: '番長紋', en: 'Boss Crest', rank: 6, g: '番' }
    ],
    trail: [
      { id: 'plain', zh: '本色', ja: '標準', en: 'Classic', price: 0 },
      { id: 'ink', zh: '墨染', ja: '墨染', en: 'Ink', price: 800 },
      { id: 'spark', zh: '線香花火', ja: '線香花火', en: 'Sparkler', price: 2500 },
      { id: 'nishiki', zh: '金箔', ja: '金箔', en: 'Gold Leaf', price: 4000 },
      { id: 'q_fubuki', zh: '花吹雪', ja: '花吹雪', en: 'Petal Storm', price: 3000 },
      { id: 'q_hotaru', zh: '螢火', ja: '蛍火', en: 'Fireflies', price: 3000 },
      { id: 'q_ochiba', zh: '落葉', ja: '落葉', en: 'Falling Leaves', price: 3000 },
      { id: 'q_konayuki', zh: '粉雪', ja: '粉雪', en: 'Powder Snow', price: 3000 }
    ],
    seal: [
      { id: 'win', zh: '優勝', ja: '優勝', en: 'WIN', price: 0 },
      { id: 'hatsu', zh: '初陣', ja: '初陣', en: '初陣', starter: true }, // 新手包限定（伺服器入帳時發 seal:hatsu）
      { id: 'tenka', zh: '天下一', ja: '天下一', en: '天下一', price: 800 },
      { id: 'ippon', zh: '一本', ja: '一本', en: '一本', price: 800 },
      { id: 'daisho', zh: '大勝利', ja: '大勝利', en: '大勝利', price: 2000 },
      { id: 'muso', zh: '無雙', ja: '無双', en: '無雙', price: 2500 },
      { id: 'senryo', zh: '千兩', ja: '千両', en: '千兩', price: 3000 },
      { id: 'q_hanami', zh: '花見', ja: '花見', en: '花見', price: 2500 },
      { id: 'q_matsuri', zh: '夏祭', ja: '夏祭', en: '夏祭', price: 2500 },
      { id: 'q_tsukimi', zh: '月見', ja: '月見', en: '月見', price: 2500 },
      { id: 'q_yukimi', zh: '雪見', ja: '雪見', en: '雪見', price: 2500 },
      // 位階落款：不直接寫位階名，改用各自的勝利詞（升上該位階就送）
      { id: 'r_itto', zh: '見事', ja: '見事', en: '見事', rank: 3 },
      { id: 'r_meijin', zh: '妙手', ja: '妙手', en: '妙手', rank: 4 },
      { id: 'r_tatsujin', zh: '神技', ja: '神技', en: '神技', rank: 5 },
      { id: 'r_bancho', zh: '覇道', ja: '覇道', en: '覇道', rank: 6 }
    ],
    // 頭銜：掛在名札前面，大廳、排行榜、對戰名條都會顯示，對手也看得到。帶 rank 的是位階獎勵、帶 ach 的是對戰成就，都買不到
    title: [
      { id: 'none', zh: '無頭銜', ja: 'なし', en: 'None', price: 0 },
      { id: 'joren', zh: '常連客', ja: '常連客', en: 'Regular', ach: { k: 'games', n: 10 } },
      { id: 'tamaun', zh: '珠運亨通', ja: '玉運上々', en: 'Lucky Shot', ach: { k: 'streak', n: 3 } },
      { id: 'kanban', zh: '看板打手', ja: '看板打ち', en: 'Marquee Player', ach: { k: 'wins', n: 20 } },
      { id: 'yakusha', zh: '千兩役者', ja: '千両役者', en: 'Star of the Show', ach: { k: 'streak', n: 5 } },
      { id: 't_itto', zh: '一等打手', ja: '一等打ち', en: 'First-Class', rank: 3 },
      { id: 't_meijin', zh: '打珠名人', ja: '玉打ち名人', en: 'Master', rank: 4 },
      { id: 't_tatsujin', zh: '遊技達人', ja: '遊技達人', en: 'Grandmaster', rank: 5 },
      { id: 't_bancho', zh: '帝都番長', ja: '帝都番長', en: 'Boss of Teito', rank: 6 },
      // 本週名台的名次頭銜（week = 幾名以內）
      { id: 'w_1', zh: '名台之主', ja: '名台の主', en: 'Table Champion', week: 1 },
      { id: 'w_3', zh: '名台三傑', ja: '名台三傑', en: 'Weekly Top 3', week: 3 },
      { id: 'w_10', zh: '名台十傑', ja: '名台十傑', en: 'Weekly Top 10', week: 10 },
      // 賽季通行證付費線滿階的當月限定頭銜（pass = 月份）
      { id: 's_01', zh: '睦月之星', ja: '睦月の星', en: 'Star of Mutsuki', pass: 1 },
      { id: 's_02', zh: '如月之星', ja: '如月の星', en: 'Star of Kisaragi', pass: 2 },
      { id: 's_03', zh: '彌生之星', ja: '弥生の星', en: 'Star of Yayoi', pass: 3 },
      { id: 's_04', zh: '卯月之星', ja: '卯月の星', en: 'Star of Uzuki', pass: 4 },
      { id: 's_05', zh: '皐月之星', ja: '皐月の星', en: 'Star of Satsuki', pass: 5 },
      { id: 's_06', zh: '水無月之星', ja: '水無月の星', en: 'Star of Minazuki', pass: 6 },
      { id: 's_07', zh: '文月之星', ja: '文月の星', en: 'Star of Fumizuki', pass: 7 },
      { id: 's_08', zh: '葉月之星', ja: '葉月の星', en: 'Star of Hazuki', pass: 8 },
      { id: 's_09', zh: '長月之星', ja: '長月の星', en: 'Star of Nagatsuki', pass: 9 },
      { id: 's_10', zh: '神無月之星', ja: '神無月の星', en: 'Star of Kannazuki', pass: 10 },
      { id: 's_11', zh: '霜月之星', ja: '霜月の星', en: 'Star of Shimotsuki', pass: 11 },
      { id: 's_12', zh: '師走之星', ja: '師走の星', en: 'Star of Shiwasu', pass: 12 },
      // 地區制霸頭銜：該區 3 關全過就有（region = 地區編號），手機自己判斷，伺服器不管
      ...REGION_SHORT.map(([zh, ja, en], ch) => ({ id: `c_${ch}`, zh: `${zh}制霸`, ja: `${ja}制覇`, en: `${en} Champ`, region: ch }))
    ]
  };
  const VS_COS_CATS = ['crest', 'trail', 'seal', 'title'];
  // 頭銜文字（沒掛回傳空字串）。o 省略 = 自己在外觀鋪裝的；給 o = 對戰中那一方
  function vsTitleText(o) {
    let id;
    if (o == null) { vsCosEnsure(); id = save.vsCos.equip[0].title; } else id = vsCos(o).title;
    const it = vsCosItem('title', id);
    return it.id === 'none' ? '' : L(it.zh, it.ja, it.en);
  }
  // 頭銜牌的 HTML（每款自己的配色 nt-<id>）
  function vsTitleHtmlOf(it) { return it.id === 'none' ? '' : `<em class="name-title nt-${it.id}"><span>${escHtml(L(it.zh, it.ja, it.en))}</span></em>`; }
  function vsTitleHtml(o) {
    let id;
    if (o == null) { vsCosEnsure(); id = save.vsCos.equip[0].title; } else id = vsCos(o).title;
    return vsTitleHtmlOf(vsCosItem('title', id));
  }
  // 對戰成就進度：線上場數、勝場、最長連勝
  function vsAchProgress(k) {
    const lad = save.ladder || {};
    return k === 'games' ? (lad.games || 0) : k === 'wins' ? (lad.wins || 0) : ((save.vsAch && save.vsAch.best) || 0);
  }
  function vsAchText(a) {
    return a.k === 'games' ? L(`線上對戰打滿 ${a.n} 場`, `オンライン ${a.n} 戦`, `Play ${a.n} online matches`)
      : a.k === 'wins' ? L(`線上對戰累計 ${a.n} 勝`, `オンライン通算 ${a.n} 勝`, `Win ${a.n} online matches`)
      : L(`線上對戰 ${a.n} 連勝`, `オンライン ${a.n} 連勝`, `${a.n} online wins in a row`);
  }
  // 對戰平衡：每顆彈珠的落袋倍率（依模擬對戰勝率調整，讓每顆對基本彈珠約五五波）
  const VS_MARBLE_VAL = { brass: 1, glass: 0.60, iron: 0.64, taichi: 0.75, koban: 0.83, amber: 0.78, jade: 0.79, sakura: 0.87, lucky7: 0.74, shogun: 1.18,
    // 回饋限定彈珠：刻意比「五五波」強。sim/vs-marble.bench.mjs 實測（同級師傅、對基本珠、基準線 53%）：
    // 金鯱 0.86 → 58%；葵紋 0.95 → 68%，再帶滿六個御守 → 86%（2026-12-08，使用者要葵紋更強）
    kinshachi: 0.86, goyo: 0.95 };
  function vsMarbleVal(id) { return VS_MARBLE_VAL[id] || 1; }
  const vsBar = document.getElementById('vsBar');
  const vsPhaseText = document.getElementById('vsPhaseText');
  const vsReadyBtn = document.getElementById('vsReadyBtn');
  const vsModal = document.getElementById('vsModal');
  const vsModalSeal = document.getElementById('vsModalSeal');
  const vsModalTitle = document.getElementById('vsModalTitle');
  const vsModalDesc = document.getElementById('vsModalDesc');
  const vsScoreEl = document.getElementById('vsScore');
  const vsBoard = document.getElementById('vsBoard');
  const vsModalNextBtn = document.getElementById('vsModalNextBtn');
  const vsModalHomeBtn = document.getElementById('vsModalHomeBtn');
  const vsModalReviewBtn = document.getElementById('vsModalReviewBtn');
  const vsPlungerBtns = [document.getElementById('vsPlunger0'), document.getElementById('vsPlunger1')];
  const vsSkinCache = {};

  function vsSideName(o) { const bn = vsBotName(o); if (bn) return bn; const sd = VS_SIDES[o]; return L(sd.zh, sd.ja, sd.en); }

  function vsCosItem(cat, id) { return VS_COS[cat].find(x => x.id === id) || VS_COS[cat][0]; }
  function vsCosSanitize(c) {
    const o = {};
    VS_COS_CATS.forEach(cat => { o[cat] = vsCosItem(cat, c && c[cat]).id; });
    return o;
  }
  function vsCosEnsure() {
    if (!save.vsCos || typeof save.vsCos !== 'object') save.vsCos = { owned: [], equip: [] };
    if (!Array.isArray(save.vsCos.owned)) save.vsCos.owned = [];
    const eq = Array.isArray(save.vsCos.equip) ? save.vsCos.equip : [];
    save.vsCos.equip = [0, 1].map(i => vsCosSanitize(eq[i]));
  }
  function vsCosOwned(cat, id) {
    const it = vsCosItem(cat, id);
    if (it.region != null) return regionConquered(it.region);
    return it.price === 0 || save.vsCos.owned.includes(`${cat}:${id}`);
  }
  function vsCos(o) { return (run && run.vs && run.vs.cos && run.vs.cos[o]) || vsCosSanitize(null); }

  // 平塗筆：每一筆自己帶顏色，沒有漸層、沒有發光。珠紋（家紋）、拖尾、名物共用
  function flatPen(c) {
    const P = {
      fill(col, fn) { c.fillStyle = col; c.beginPath(); fn(c); c.fill(); },
      poly(col, pts) { P.fill(col, () => { pts.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); }); },
      dot(col, x, y, q) { P.fill(col, () => c.arc(x, y, q, 0, Math.PI * 2)); },
      ell(col, x, y, rx, ry, a) { P.fill(col, () => c.ellipse(x, y, rx, ry, a || 0, 0, Math.PI * 2)); },
      stroke(col, w, fn) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); fn(c); c.stroke(); },
      line(col, w, pts) { P.stroke(col, w, () => pts.forEach(p => c.lineTo(p[0], p[1]))); },
      ring(col, w, x, y, q) { P.stroke(col, w, () => c.arc(x, y, q, 0, Math.PI * 2)); },
      turn(x, y, a, fn) { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); }
    };
    return P;
  }
  // 小圖案（單位長 = 1，畫之前先縮放）
  const PETAL = c => { c.moveTo(0, 0.5); c.bezierCurveTo(-0.62, 0.16, -0.5, -0.4, -0.16, -0.52); c.lineTo(0, -0.34); c.lineTo(0.16, -0.52); c.bezierCurveTo(0.5, -0.4, 0.62, 0.16, 0, 0.5); };
  const MAPLE = c => {
    [[-128, 0.6], [-64, 0.94], [0, 1], [64, 0.94], [128, 0.6]].forEach(([d, q], i, all) => {
      const a = (d - 90) * Math.PI / 180, pt = (an, k) => [Math.cos(an) * k, Math.sin(an) * k];
      if (!i) c.moveTo(0, 0.16);
      c.lineTo(...pt(a - 0.34, q * 0.66)); c.lineTo(...pt(a - 0.17, q * 0.7)); c.lineTo(...pt(a, q)); c.lineTo(...pt(a + 0.17, q * 0.7)); c.lineTo(...pt(a + 0.34, q * 0.66));
      if (i < all.length - 1) c.lineTo(...pt((d + all[i + 1][0] - 180) / 2 * Math.PI / 180, 0.4));
    });
    c.lineTo(0.05, 0.2); c.lineTo(0.07, 0.95); c.lineTo(-0.05, 0.95); c.closePath();
  };
  const flakeLines = (P, col, w, q) => { for (let i = 0; i < 6; i++) P.turn(0, 0, i * Math.PI / 3, () => { P.line(col, w, [[0, 0], [0, -q]]); P.line(col, w, [[-q * 0.3, -q * 0.86], [0, -q * 0.52], [q * 0.3, -q * 0.86]]); }); };
  // 珠紋（2026-12-15 重畫，使用者嫌舊版俗氣）：家紋。草木染底色＋單色剪影，珠子半徑 = 1。
  // 底色都用沉的；白紋是買的，金紋只給位階。mate＝外圈慢慢繞的小伴紋
  const KAMON_INK = '#f7ebd2', KAMON_GOLD = '#dcb765';
  const KAMON = {
    star: { dye: '#23395b', mate: 'dot', art(P, f) { P.dot(f, 0, 0, 0.25); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; P.dot(f, Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0.2); } } },
    sakura: { dye: '#84364a', mate: 'petal', art(P, f, d, c) {
      for (let i = 0; i < 5; i++) P.turn(0, 0, i * Math.PI * 2 / 5, () => { c.save(); c.translate(0, -0.42); c.scale(0.62, 0.68); P.fill(f, PETAL); c.restore(); P.line(d, 0.045, [[0, -0.1], [0, -0.36]]); P.dot(d, 0, -0.38, 0.055); });
      P.dot(d, 0, 0, 0.1);
    } },
    fuku: { dye: '#4f5b2c', mate: 'dot', art(P, f, d) {
      P.dot(f, 0, 0.27, 0.44); P.dot(f, 0, -0.3, 0.28); P.poly(f, [[-0.14, -0.2], [0.14, -0.2], [0.18, 0.05], [-0.18, 0.05]]);
      P.line(f, 0.1, [[0, -0.5], [0.04, -0.68], [0.18, -0.74]]); P.line(d, 0.075, [[-0.3, -0.07], [0.3, -0.07]]); P.line(d, 0.05, [[0.04, -0.07], [0.17, 0.14]]); P.line(d, 0.05, [[0.04, -0.07], [-0.07, 0.17]]);
    } },
    sho: { dye: '#1f2742', mate: 'dash', art(P, f, d) { P.turn(0, 0, 0.5, () => {
      [-1, 1].forEach(s => { P.ell(f, s * 0.42, -0.34, 0.4, 0.125, -s * 0.22); P.ell(f, s * 0.38, -0.02, 0.35, 0.115, s * 0.24); });
      P.ell(d, 0, -0.22, 0.14, 0.34); P.dot(f, 0, -0.56, 0.13); P.ell(f, 0, -0.2, 0.09, 0.25); P.poly(f, [[-0.06, 0.04], [0.06, 0.04], [0.045, 0.76], [-0.045, 0.76]]);
    }); } },
    ryu: { dye: '#1f4a3d', mate: 'tri', art(P, f) { [[0, -0.64], [-0.37, 0.02], [0.37, 0.02]].forEach(([x, y]) => P.poly(f, [[x, y], [x + 0.34, y + 0.58], [x - 0.34, y + 0.58]])); } },
    rai: { dye: '#3d2f52', mate: 'dash', art(P, f, d, c) { c.save(); c.scale(1.06, 0.84); c.rotate(Math.PI / 4); c.lineJoin = 'miter'; P.line(f, 0.16, [[-0.5, 0.5], [-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.17, 0.5], [-0.17, -0.17], [0.18, -0.17], [0.18, 0.2]]); c.restore(); } },
    q_cho: { dye: '#5b4672', mate: 'dot', art(P, f, d, c) {
      [-1, 1].forEach(s => { c.save(); c.scale(s, 1);
        P.fill(f, () => { c.moveTo(0.05, -0.08); c.bezierCurveTo(0.14, -0.66, 0.74, -0.84, 0.78, -0.42); c.bezierCurveTo(0.8, -0.1, 0.4, 0.02, 0.05, 0.02); });
        P.fill(f, () => { c.moveTo(0.05, 0.06); c.bezierCurveTo(0.5, 0.0, 0.72, 0.28, 0.5, 0.5); c.lineTo(0.46, 0.74); c.bezierCurveTo(0.28, 0.66, 0.1, 0.5, 0.05, 0.06); });
        P.dot(d, 0.52, -0.42, 0.1); P.dot(d, 0.34, -0.2, 0.06); P.dot(d, 0.38, 0.32, 0.08);
        P.line(f, 0.045, [[0.02, -0.3], [0.12, -0.56], [0.22, -0.68]]); c.restore(); });
      P.ell(f, 0, 0.02, 0.065, 0.36);
    } },
    q_hanabi: { dye: '#22283c', mate: 'dash', art(P, f) { for (let i = 0; i < 16; i++) P.turn(0, 0, i * Math.PI / 8, () => { const q = i % 2 ? 0.5 : 0.74; P.line(f, 0.05, [[0, -0.2], [0, -q]]); P.dot(f, 0, -q, i % 2 ? 0.05 : 0.07); }); P.dot(f, 0, 0, 0.1); } },
    q_momiji: { dye: '#8f4325', mate: 'leaf', art(P, f, d, c) { c.save(); c.translate(0, 0.02); c.scale(0.8, 0.8); P.fill(f, MAPLE); c.restore(); } },
    q_yuki: { dye: '#3b6670', mate: 'dot', art(P, f, d) { P.dot(f, 0, 0, 0.74); P.dot(d, 0, 0, 0.6); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; P.dot(d, Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0.16); P.stroke(f, 0.11, c => c.arc(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.2, a + Math.PI - 1.15, a + Math.PI + 1.15)); } flakeLines(P, f, 0.07, 0.42); } },
    // 位階：黑紫朱三種重色配金紋
    mei: { dye: '#43294f', gold: 1, art(P, f, d, c) { [-0.72, 0.72].forEach(a => P.turn(0, 0, a, () => {
      const feather = k => cc => { cc.moveTo(0, -0.8 * k); cc.bezierCurveTo(0.28 * k, -0.6, 0.24 * k, 0.1, 0.1 * k, 0.4); cc.lineTo(-0.1 * k, 0.4); cc.bezierCurveTo(-0.24 * k, 0.1, -0.28 * k, -0.6, 0, -0.8 * k); };
      P.fill(d, feather(1.28)); P.fill(f, feather(1)); P.line(f, 0.07, [[0, 0.3], [0, 0.74]]); P.line(d, 0.045, [[0, -0.6], [0, 0.4]]);
      [-0.36, -0.1].forEach(y => { P.line(d, 0.05, [[-0.2, y - 0.08], [0, y + 0.08], [0.2, y - 0.08]]); });
    })); } },
    tatsu: { dye: '#7d261c', gold: 2, art(P, f, d, c) { for (let i = 0; i < 3; i++) P.turn(0, 0, i * Math.PI * 2 / 3, () => {
      P.dot(f, 0, -0.36, 0.24);
      P.fill(f, () => { const n = 14, span = 2.15, at = (q, k) => [Math.cos(-Math.PI / 2 + k * span) * q, Math.sin(-Math.PI / 2 + k * span) * q];
        for (let s = 0; s <= n; s++) c.lineTo(...at(0.6 + 0.14 * s / n, s / n));
        for (let s = n; s >= 0; s--) c.lineTo(...at(0.36 + 0.38 * Math.pow(s / n, 0.7), s / n)); c.closePath(); });
    }); } },
    ban: { dye: '#17120e', gold: 3, art(P, f, d) { const dia = q => [[0, -q], [q, 0], [0, q], [-q, 0]]; P.poly(f, dia(0.8)); P.poly(d, dia(0.68)); P.poly(f, dia(0.58)); P.poly(d, dia(0.25)); } }
  };
  const KAMON_MATE = {
    dot(P, f) { P.dot(f, 0, 0, 1.5); },
    dash(P, f) { P.line(f, 1.5, [[-2.6, 0], [2.6, 0]]); },
    tri(P, f) { P.poly(f, [[0, -2.4], [2.3, 1.7], [-2.3, 1.7]]); },
    petal(P, f, c) { c.scale(4.4, 4.4); P.fill(f, PETAL); },
    leaf(P, f, c) { c.scale(3.6, 3.6); P.fill(f, MAPLE); }
  };
  function drawVsCrest(c, crestId, x, y, r) {
    const it = vsCosItem('crest', crestId), k = KAMON[it.id];
    if (!k) return;
    const t = performance.now() / 1000, TAU = Math.PI * 2, P = flatPen(c);
    const f = k.gold ? KAMON_GOLD : KAMON_INK, R = r + 7.5; // 外圈半徑：在紅藍歸屬圈外面
    c.save();
    c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'butt';
    P.dot(k.dye, 0, 0, r * 0.97);
    P.ring(f, Math.max(0.8, r * 0.06), 0, 0, r * 0.9);
    c.save(); c.scale(r, r); k.art(P, f, k.dye, c); c.restore();
    if (k.gold) {
      // 位階越高、外圈的弧越長：一道、兩道、整圈加四顆釘
      const span = [0, 0.9, 1.35, TAU / 4 - 0.3][k.gold], n = [0, 2, 2, 4][k.gold];
      for (let i = 0; i < n; i++) {
        const a = t * 0.5 + i * TAU / n;
        P.stroke('rgba(23, 18, 14, 0.75)', 3.2, () => c.arc(0, 0, R, a, a + span)); P.stroke(f, 1.7, () => c.arc(0, 0, R, a, a + span));
        if (k.gold > 1) P.turn(Math.cos(a - 0.15) * R, Math.sin(a - 0.15) * R, a, () => { P.poly('#17120e', [[0, -3.4], [3.4, 0], [0, 3.4], [-3.4, 0]]); P.poly(f, [[0, -2.2], [2.2, 0], [0, 2.2], [-2.2, 0]]); });
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const a = t * 0.6 + i * TAU / 3;
        [[k.dye, 1.6], [f, 1]].forEach(([col, sc]) => P.turn(Math.cos(a) * R, Math.sin(a) * R, a + Math.PI / 2, () => { c.scale(sc, sc); KAMON_MATE[k.mate](P, col, c); }));
      }
    }
    c.restore();
  }

  // 拖尾（2026-12-15 重畫）：一筆越後面越細的筆觸，加上少少的東西飄著；顏色都用沉的，不發光
  function drawVsTrail(c, b, styleOverride) {
    const o = b.owner || 0, style = styleOverride || vsCos(o).trail, tr = b.trail, n = tr.length;
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (!style || style === 'plain') {
      c.strokeStyle = VS_SIDES[o].trail; c.lineWidth = b.r * 1.1;
      c.beginPath(); tr.forEach(pt => c.lineTo(pt.x, pt.y)); c.stroke(); c.restore();
      return;
    }
    const P = flatPen(c), now = performance.now() / 1000;
    // 整筆畫成一個從細到粗的形狀，才不會一節一節疊出圓點。off＝往旁邊偏多少（毛筆的飛白）
    const nrm = i => { const a = tr[Math.max(0, i - 1)], d = tr[Math.min(n - 1, i + 1)], len = Math.hypot(d.x - a.x, d.y - a.y) || 1; return [-(d.y - a.y) / len, (d.x - a.x) / len]; };
    const brush = (col, w, al, off = 0) => {
      if (n < 2) return;
      c.globalAlpha = al;
      P.fill(col, () => {
        for (let i = 0; i < n; i++) { const v = nrm(i), q = off + b.r * w * 0.5 * i / (n - 1); c.lineTo(tr[i].x + v[0] * q, tr[i].y + v[1] * q); }
        for (let i = n - 1; i >= 0; i--) { const v = nrm(i), q = off - b.r * w * 0.5 * i / (n - 1); c.lineTo(tr[i].x + v[0] * q, tr[i].y + v[1] * q); }
        c.closePath();
      });
      c.globalAlpha = 1;
    };
    // 沿路撒東西：step＝隔幾點放一個；往後越淡、越往下飄
    const strew = (step, spread, fn) => {
      for (let i = 0; i < n; i += step) {
        const k = (i + 1) / n, h1 = ((i * 37) % 11) / 10 - 0.5, h2 = ((i * 23 + 5) % 13) / 12 - 0.5;
        c.globalAlpha = 0.5 + 0.5 * k;
        P.turn(tr[i].x + h1 * b.r * spread, tr[i].y + h2 * b.r * spread + (1 - k) * 5, 0, () => fn(i, k, h1, h2));
      }
      c.globalAlpha = 1;
    };
    if (style === 'ink') {
      brush('#1b1512', 1.6, 0.66); brush('#1b1512', 0.26, 0.5, b.r * 0.95); brush('#1b1512', 0.16, 0.45, -b.r * 1.0);
    } else if (style === 'spark') {
      brush('#9a5a2c', 0.9, 0.6);
      strew(2, 1.2, i => { const sd = i * 1.7 + Math.floor(now * 9 + i) * 2.1; for (let j = 0; j < 5; j++) { const a = sd + j * 1.257, q = 3 + ((i + j * 3) % 4) * 1.3; P.line('#d98f45', 0.9, [[Math.cos(a) * 1.2, Math.sin(a) * 1.2], [Math.cos(a) * q, Math.sin(a) * q]]); P.dot('#f4dcae', Math.cos(a) * q, Math.sin(a) * q, 0.8); } });
    } else if (style === 'nishiki') {
      brush('#a07a30', 1.2, 0.5);
      strew(1, 2.8, (i, k, h1, h2) => { c.rotate(i * 1.3 + now * 0.8); c.scale(0.35 + 0.65 * Math.abs(Math.cos(now * 1.6 + i)), 1); const q = 2.8 + (h1 + 0.5) * 2.4; P.poly(['#c99a3f', '#e6cc86', '#a87a2a'][i % 3], [[-q, -q * 0.5], [q * 0.4, -q], [q, q * 0.3], [-q * 0.3, q * 0.8]]); });
    } else if (style === 'q_fubuki') {
      brush('#c98d95', 1.2, 0.4);
      strew(1, 2.8, i => { c.rotate(now * 1.4 + i * 1.1); c.scale(6, 7); P.fill(i % 3 ? '#e3aeb3' : '#b9616f', PETAL); });
    } else if (style === 'q_hotaru') {
      brush('#4b5a36', 1.2, 0.45);
      strew(2, 2.6, i => { const bl = 0.5 + 0.5 * Math.sin(now * 2.6 + i * 1.3), al = c.globalAlpha; c.globalAlpha = al * 0.3 * bl; P.dot('#c9d685', 0, 0, 6); c.globalAlpha = al * (0.45 + 0.55 * bl); P.dot('#eef3bd', 0, 0, 2.2); });
    } else if (style === 'q_ochiba') {
      brush('#8f5a34', 1.2, 0.4);
      strew(2, 2.6, i => { c.rotate(now * 1.1 + i); c.scale(6.4, 6.4); P.fill(['#a8482a', '#7d2c22', '#bd8538'][(i / 2) % 3], MAPLE); });
    } else if (style === 'q_konayuki') {
      brush('#6f9299', 1.3, 0.45);
      strew(1, 3, (i, k, h1) => { if (i % 4) P.dot('#fbf7ec', 0, 0, 1.5 + (h1 + 0.5) * 1.7); else { c.rotate(i + now * 0.4); flakeLines(P, '#fbf7ec', 1.1, 5.4); } });
    }
    c.restore();
  }

  function versusMarbleSkin(m, o) { return vsMarble(o); }
  // 對戰中每一方本回合使用的彈珠：不算研磨，算這一方裝在這顆珠上的魂
  const vsMarMemo = [null, null]; // 物理每一步都會問，同一顆珠、同一組魂只算一次
  function vsMarble(o) {
    const id = run && run.vs && run.vs.mar ? run.vs.mar[o] : null;
    const m = marbleById(id) || MARBLES[0], souls = (run && run.vs && run.vs.souls && run.vs.souls[o] || {})[m.id];
    if (!souls) return m;
    const k = m.id + souls.join(), memo = vsMarMemo[o];
    return memo && memo.k === k ? memo.m : (vsMarMemo[o] = { k, m: souledMarble(m, souls) }).m;
  }
  function vsSoulOrbit(c, o, x, y, r) { const s = vsMarble(o).souls; if (s) soulOrbit(c, s, x, y, r + 8, 5, performance.now() / 1000, true); }
  function drawVsOwnerRing(c, o, x, y, r) {
    c.save();
    c.strokeStyle = VS_SIDES[o].col;
    c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, r + 3, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  function pickVersusStage() {
    const pool = STAGES.filter(st => !st.boss && st.id !== 0 && isChapterUnlocked(st.ch));
    const list = pool.length ? pool : [STAGES[1]];
    return list[Math.floor(Math.random() * list.length)].id;
  }

  // 對戰種子：伺服器配對時會發；沒有就自己產生（同機、好友房）
  let vsNextSeed = null;
  let vsNextBot = null; // 店內師傅難度（null = 兩個真人）
  function vsNewSeed() { return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`; }
  // ---- 對戰御守（付費小優勢，排位也有效）----
  // 每方每場六個都能帶（不能重複）。沒有等級：每個御守效果固定，各自有一個帳號累積消費門檻（spend，新台幣；0 = 新手包送），見規格第 10.2 節。
  // 實測校準：node sim/vs-charm.test.mjs 加 BENCH_N=100；目標單一御守勝率 +3～6 個百分點。
  // 線上排位時由伺服器把雙方的御守寫進對局紀錄，賽後重跑一起算；本機不能自己決定對手帶什麼。
  const SPARE_ROUNDS_TXT = [null, ['第 3 回合', '第3回戦', 'round 3'], ['第 2、3 回合', '第2・3回戦', 'rounds 2-3'], ['每回合', '毎回戦', 'every round']];
  // 依解鎖金額由低到高排列（商店也照這個順序）
  const VS_CHARMS = {
    // 甜蜜區寬度倍率 w、正中倍率 p（沒帶時正中 x1.35）
    wide: { zh: '寬口拉桿', ja: '広口レバー', en: 'Wide Plunger', val: { w: 1.48, p: 1.51 }, spend: 0,
      tip: ['拉桿比較好拉準，新手最好上手。', 'レバーが合わせやすく初心者向け。', 'Easier to time; great for beginners.'],
      desc: v => [`甜蜜區寬 ${Math.round((v.w - 1) * 100)}%、正中 x${v.p}`, `ゾーン幅 +${Math.round((v.w - 1) * 100)}%・ど真ん中 x${v.p}`, `Zone ${Math.round((v.w - 1) * 100)}% wider, Perfect x${v.p}`] },
    // 自己零件收的過路費倍率
    toll: { zh: '收租印', ja: '徴収印', en: 'Rent Seal', val: 1.15, spend: 200,
      tip: ['零件擺得多、守得住的人最划算。', 'パーツを多く守る人向け。', 'Best when you hold many parts.'],
      desc: v => [`自己零件的過路費 x${v}`, `自分のパーツの通行料 x${v}`, `Your parts charge ${v}x toll`] },
    // 剋收租印：自己的珠撞到對手零件時，對手收的過路費打折
    free: { zh: '免租符', ja: '免租札', en: 'Toll Pass', val: 0.85, spend: 600,
      tip: ['專門剋收租印。', '徴収印への対策。', 'Counters the Rent Seal.'],
      desc: v => [`對手向你收的過路費 x${v}`, `相手に払う通行料 x${v}`, `Tolls you pay x${v}`] },
    // 後 r 個回合各多 1 顆珠，這顆的幣值倍率 v（多一顆完整的珠勝率差太多，所以打折）
    spare: { zh: '備用珠', ja: '予備玉', en: 'Spare Ball', val: { r: 1, v: 0.26 }, spend: 1600,
      tip: ['最後一回合多一顆珠，多一次撞零件、搶台的機會。', '最終回戦に一発多く撃てる。', 'One more shot in the final round.'],
      desc: v => [`${SPARE_ROUNDS_TXT[v.r][0]}多 1 顆珠（幣值 x${v.v}）`, `${SPARE_ROUNDS_TXT[v.r][1]}に玉 +1（価値 x${v.v}）`, `+1 ball in ${SPARE_ROUNDS_TXT[v.r][2]} (value x${v.v})`] },
    // 招福鈴：自己的珠撞到幸運釘時，拿到的錢 x val
    bell: { zh: '招福鈴', ja: '招福鈴', en: 'Lucky Bell', val: 3, spend: 3600,
      tip: ['幸運釘賺得多，搶幸運釘的局面最有用。', 'ラッキー釘を狙う展開で強い。', 'Strong when you chase lucky pegs.'],
      desc: v => [`撞到幸運釘拿 x${v}`, `ラッキー釘の報酬 x${v}`, `Lucky peg payout x${v}`] },
    // 千兩箱：自己每筆進帳多 val（整場營收 x(1+val)）
    chest: { zh: '千兩箱', ja: '千両箱', en: 'Treasure Chest', val: 0.06, spend: 10000,
      tip: ['什麼打法都吃得到，穩穩多賺一點。', 'どんな戦い方でも少し多く稼げる。', 'A steady bonus whatever your style.'],
      desc: v => [`所有進帳 +${Math.round(v * 100)}%`, `全ての収入 +${Math.round(v * 100)}%`, `All income +${Math.round(v * 100)}%`] }
  };

  // 御守徽章：金框＋放射光底。對戰御守藍底、主線御守朱底
  function drawCharmBadge(cv, id) {
    const c = cv.getContext('2d'), [a, b] = MAIN_CHARMS[id] ? ['#8e2a20', '#a5392d'] : ['#22457c', '#2f5a99'];
    c.setTransform(cv.width / 48, 0, 0, cv.width / 48, 0, 0);
    c.clearRect(0, 0, 48, 48);
    c.save();
    c.beginPath(); c.roundRect(1, 1, 46, 46, 7); c.clip();
    c.fillStyle = a; c.fillRect(0, 0, 48, 48); c.fillStyle = b;
    for (let i = 0; i < 12; i++) { const t = i / 6 * Math.PI; c.beginPath(); c.moveTo(24, 24); c.lineTo(24 + Math.cos(t) * 40, 24 + Math.sin(t) * 40); c.lineTo(24 + Math.cos(t + 0.26) * 40, 24 + Math.sin(t + 0.26) * 40); c.closePath(); c.fill(); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.roundRect(0.8, 0.8, 46.4, 46.4, 7); c.stroke();
    const g = c.createLinearGradient(0, 0, 48, 48); g.addColorStop(0, '#f5dc8c'); g.addColorStop(0.5, '#c9973b'); g.addColorStop(1, '#f5dc8c');
    c.strokeStyle = g; c.lineWidth = 1.8; c.beginPath(); c.roundRect(2.5, 2.5, 43, 43, 5.4); c.stroke();
    drawRelicIcon(c, id, 24, 24, 17.6);
  }
  // DOM 用：包一層 span
  function charmBadgeEl(id, px) {
    const wrap = document.createElement('span');
    wrap.className = 'charm-badge';
    wrap.style.width = wrap.style.height = `${px}px`;
    const cv = document.createElement('canvas');
    cv.width = cv.height = px * 2;
    if (GIFT_PART_BASE[id]) {
      const c = cv.getContext('2d'); const k = cv.width / 48;
      c.setTransform(k, 0, 0, k, 0, 0);
      drawShowaPeg(c, id, 24, 24, 14, THEMES[0], 0, 0.3, false, 1);
      wrap.appendChild(cv); wrap.title = L(PARTS[id].name, PARTS[id].nameJa, PARTS[id].nameEn);
      return wrap;
    }
    drawCharmBadge(cv, id);
    wrap.appendChild(cv);
    const ch = VS_CHARMS[id];
    wrap.title = L(ch.zh, ch.ja, ch.en);
    return wrap;
  }
  // 每方最多帶 VS_CHARM_MAX 個、不能重複。每方接受 null、'wide'、{ id } 或它們的陣列；
  // 存成 [[{ id }, …], [{ id }, …]]（舊紀錄帶的 lv 直接忽略，超過上限的丟掉）
  const VS_CHARM_MAX = 6; // 六個御守都能同時帶
  function vsCharmSanitize(c) {
    if (!Array.isArray(c)) return [[], []];
    return [0, 1].map(i => {
      const raw = Array.isArray(c[i]) ? c[i] : (c[i] == null ? [] : [c[i]]);
      const out = [];
      raw.forEach(x => {
        const id = typeof x === 'string' ? x : (x && x.id);
        if (GIFT_PART_BASE[id]) { if (!out.some(o => o.id === id)) out.push({ id }); return; } // 回饋限定零件：不佔御守名額
        if (VS_CHARMS[id] && !out.some(o => o.id === id) && out.filter(o => VS_CHARMS[o.id]).length < VS_CHARM_MAX) out.push({ id });
      });
      return out;
    });
  }
  // 自己的御守：unlocked = 已解鎖（之後由伺服器依累積消費給），off = 已解鎖但自己關掉不帶
  // 付款還沒接上前（shopBillingReady() 為 false）是試玩模式：點未解鎖的格子可以直接解鎖試用
  function vsCharmState() {
    if (!save.vsCharms || typeof save.vsCharms !== 'object') save.vsCharms = { unlocked: [], off: [] };
    const st = save.vsCharms;
    st.unlocked = (Array.isArray(st.unlocked) ? st.unlocked : []).filter((id, i, a) => VS_CHARMS[id] && a.indexOf(id) === i);
    st.off = (Array.isArray(st.off) ? st.off : []).filter((id, i, a) => st.unlocked.includes(id) && a.indexOf(id) === i);
    return st;
  }
  // 這一場要帶的御守 id（已解鎖且沒關掉，照商店順序）
  function vsMyCharmIds() {
    const st = vsCharmState();
    return Object.keys(VS_CHARMS).filter(id => st.unlocked.includes(id) && !st.off.includes(id));
  }
  // 這一場帶進對戰的東西：御守＋拿到的回饋限定零件
  function vsMyLoadout() { return vsMyCharmIds().concat((Array.isArray(save.giftParts) ? save.giftParts : []).filter(k => GIFT_PART_BASE[k])); }
  // 這一場帶進對戰的魂：{ 彈珠 id: [魂 id…] }，只列有裝的
  function vsMySouls() { return vsSoulSanitize([Object.fromEntries(Object.keys(SOUL_SLOTS).map(id => [id, soulFit(id)]))])[0]; }
  // 對手送來的、紀錄裡的都先過這一關：魂格數、不裝自己、不重複、倍率魂一個
  function vsSoulSanitize(s) {
    return [0, 1].map(i => {
      const raw = (Array.isArray(s) && s[i]) || {}, out = {};
      Object.keys(SOUL_SLOTS).forEach(id => { const f = soulClean(id, raw[id], () => true); if (f.length) out[id] = f; });
      return out;
    });
  }
  function vsCharmList(charms, o) { const l = charms && charms[o]; return Array.isArray(l) ? l : (l ? [l] : []); }
  function vsCharmOn(o, id) { return !!(run && run.vs && vsCharmList(run.vs.charms, o).some(c => c.id === id)); }
  function vsCharmVal(o, id) { return vsCharmOn(o, id) ? VS_CHARMS[id].val : null; }
  function vsSweetGood(o) { const v = vsCharmVal(o, 'wide'); return VS_SWEET_GOOD * (v ? v.w : 1) * vsEv('sweet', 1); }
  function vsSweetPerfect(o) { const v = vsCharmVal(o, 'wide'); return VS_SWEET_PERFECT * (v ? v.w : 1) * vsEv('sweet', 1); }
  // 這一方這回合有幾顆珠（備用珠御守會多給）
  function vsRoundDrops(o, round, charms) {
    const has = vsCharmList(charms, o).some(c => c.id === 'spare');
    const extra = has && round >= VS_ROUNDS - VS_CHARMS.spare.val.r ? 1 : 0;
    return VS_DROPS + extra;
  }
  let vsNextCharms = null;
  let vsNextSouls = null;
  let vsHintNext = null;

  function startVersus(stageId, seed, botLevel, charms, souls) {
    vsModal.classList.add('hidden');
    vsNextSeed = seed || vsNewSeed();
    vsNextBot = net ? null : (botLevel || null);
    vsNextCharms = vsCharmSanitize(charms);
    vsNextSouls = vsSoulSanitize(souls);
    startStage(stageId == null ? pickVersusStage() : stageId, 'versus');
  }

  function initVersusState() {
    const starter = o => {
      const inv = { ...Object.fromEntries(Object.keys(PARTS).map(k => [k, 0])), split: 1, gold: 1 };
      vsCharmList(vsNextCharms, o).forEach(c => { if (GIFT_PART_BASE[c.id]) inv[c.id] = 1; }); // 回饋限定零件：開局各 1 個
      return inv;
    };
    vsCosEnsure();
    const mine = save.vsCos.equip[0];
    const cos = net
      ? (net.role === 'host' ? [mine, vsCosSanitize(net.peerCos)] : [vsCosSanitize(null), mine])
      : [mine, save.vsCos.equip[1]];
    run.inventory = null;
    run.wrenchLeft = 0;
    run.nudgesLeft = 0;
    run.edgeSpringsLeft = [0, 0];
    run.vs = {
      phase: 'place',
      round: 0,
      placer: 0,
      placeOrder: [0, 1],
      inv: [starter(0), starter(1)],
      drops: [vsRoundDrops(0, 0, vsNextCharms), vsRoundDrops(1, 0, vsNextCharms)],
      charge: [{ on: false, pull: 0, dir: 1 }, { on: false, pull: 0, dir: 1 }],
      cash: [0, 0],
      roundCash: [0, 0],
      wins: [0, 0],
      steals: [0, 0],
      cos,
      mar: ['brass', 'brass'],
      marLock: [false, false],
      syn: [false, false],
      draft: null,
      matchId: net && net.role === 'host' ? `${net.code}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}` : null,
      lids: [null, null],
      ctx: 0,
      uiKey: '',
      bot: vsNextBot ? vsMakeBot(1, vsNextBot, run.vsSeed || '') : null, // 店內師傅固定坐藍方
      charms: vsNextCharms || [[], []], // 雙方帶的對戰御守（每方最多 6 個）
      souls: net && net.role === 'guest' ? [{}, vsMySouls()] : vsNextSouls || [{}, {}], // 雙方各顆珠裝的魂
      event: null,      // 這回合的事件 id
      evUsed: [],
      clock: [VS_SHOT_STEPS, VS_SHOT_STEPS], // 這顆珠還剩幾步要射出
      autos: [0, 0],    // 超時自動射出幾次（線上加入者靠它知道自己的蓄力被收走了）
      step: 0,          // 已跑完的固定步數（每步 1/120 秒）
      pending: [],      // 延遲補償排定的發射 { at, o, pwr }
      log: []           // 操作紀錄 { s: 第幾步之後套用, o, type, data }，伺服器重跑用
    };
    // 覆盤資料：只記錄、不參與模擬，也不放進 run.vs（快照與重跑都不受影響）
    run.vsReview = { heat: [], shots: [], steal: [], money: [] };
    run.vsHint = vsHintNext && vsHintNext.stage === run.stage.id ? vsHintNext : null; // 覆盤選「照建議再戰」帶過來的洞位
    vsHintNext = null;
    if (vsLadderLine) vsLadderLine.textContent = '';
    run.dropsLeft = run.vs.drops[0] + run.vs.drops[1];
    versusStartMarble(0);
    gameView.classList.add('vs-mode');
    vsBar.classList.remove('hidden');
  }

  function versusSetPlacer(o) {
    run.vs.placer = o;
    run.inventory = run.vs.inv[o];
    const first = Object.keys(run.inventory).find(k => run.inventory[k] > 0);
    run.selectedPeg = first || 'split';
    run.wrenchMode = false;
    renderPartDrawer();
  }

  const isModPeg = p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin';

  // 選彈珠：每回合開始雙方各選一顆（線上為盲選，兩邊都決定後才公開）
  function versusStartMarble(first) {
    const vs = run.vs;
    vs.phase = 'marble';
    vs.nextFirst = first;
    const left = VS_EVENTS.filter(e => !vs.evUsed.includes(e.id));
    vs.event = left[Math.floor(simRand() * left.length)].id;
    vs.evUsed.push(vs.event);
    vs.drops = [0, 1].map(o => vsRoundDrops(o, vs.round, vs.charms) + vsEv('balls', 0));
    run.dropsLeft = vs.drops[0] + vs.drops[1];
    vs.marLock = [false, false];
    vs.placer = first;
    vsMarbleSel = null;
    run.inventory = Object.fromEntries(Object.keys(PARTS).map(k => [k, 0]));
    run.selectedPeg = null;
    renderPartDrawer();
  }
  let vsMarbleSel = null;

  // 選秀：從共用池輪流挑零件（先佈陣的人先挑：先 1 → 後 2 → 先 1）
  function versusStartDraft(first) {
    const vs = run.vs;
    const bag = VS_ROUND_PARTS.slice();
    const pool = [];
    while (pool.length < VS_DRAFT_POOL && bag.length) pool.push({ k: bag.splice(Math.floor(simRand() * bag.length), 1)[0], by: -1 });
    vs.placeOrder = [first, 1 - first];
    vs.draft = { pool, order: [first, 1 - first, 1 - first, first], idx: 0 };
    vs.phase = 'draft';
    vs.placer = first;
    run.inventory = Object.fromEntries(Object.keys(PARTS).map(k => [k, 0]));
    run.selectedPeg = null;
    run.wrenchMode = false;
    renderPartDrawer();
  }

  // ---- 拉桿金色區：由零件擺的位置決定 ----
  // 用跟實際珠子同一套碰撞推算「這個力道會先撞到哪顆釘」。會直接打中自己零件的那段力道就是金色區，
  // 打中對手零件的那段標成對手的顏色（沒有加成，但撞得到就能搶）。
  const VS_SWEET_PERFECT = 0.035;
  const VS_SWEET_GOOD = 0.09;
  const VS_SWEET_MULT = { perfect: 1.35, good: 1.15 };
  const VS_AIM_STEP = 0.01;
  // 會把珠子彈開或吸走的風土機關：撞到就不再往下推算
  const VS_AIM_STOPS = {
    0: [[128, 565, 24], [428, 565, 24]], 1: [[278, 392, 50]], 3: [[126, 305, 24], [430, 305, 24]],
    6: [[278, 300, 21]], 9: [[198, 345, 22], [358, 345, 22]]
  };
  // 回傳第一顆撞到的釘；passed 收途中穿過的空洞，path 收畫瞄準線用的點
  function vsTraceRows(br) {
    // 依高度分格，每一步只比對附近的釘
    const rows = [];
    run.pegs.forEach(p => {
      for (let k = Math.max(0, Math.floor((p.y - p.r - br) / 40)); k <= Math.floor((p.y + p.r + br) / 40); k++) (rows[k] || (rows[k] = [])).push(p);
    });
    return rows;
  }
  function vsTrace(o, pwr, passed, path, rows) {
    const m = vsMarble(o);
    if (!rows) rows = vsTraceRows(m.r);
    const pad = m.r + 6;
    const ex = getPlungerExit(pwr);
    const b = { x: ex.x, y: ex.y, vx: ex.vx, vy: ex.vy, r: m.r };
    if (o === 0) { b.x = VS_MIRROR - b.x; b.vx = -b.vx; }
    const dt = VS_FIXED_DT / 3;
    const grav = 680 * (m.gravScale || 1) * ((run.mutator && run.mutator.id === 'lucky_wind') ? 0.92 : (run.week && run.week.rule.grav) || vsEv('grav', 1));
    const stops = VS_AIM_STOPS[run.gimmick ? run.gimmick.ch : (run.stage.ch || 0)] || [];
    const keep = run.simRng;
    run.simRng = () => 0.5; // 推算不可以動到對局的亂數
    let hit = null;
    for (let i = 0; i < 620 && !hit; i++) {
      if (path && i % 12 === 0) path.push([b.x, b.y]);
      b.vy += grav * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      bounceDome(b);
      if (b.x > CHUTE_X - pad) {
        resolveSegmentCollision(b, CHUTE_X, 145, CHUTE_X, H - 22, 0.78, null);
        resolveSegmentCollision(b, CHUTE_X, 22, CHUTE_X, 145, 0.8, null);
      }
      if (stops.some(([x, y, r]) => (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y) < (r + b.r) * (r + b.r))) break;
      if (b.y > 320) {
        resolveSegmentCollision(b, 22, 340, 50, 405, 1.05, null);
        resolveSegmentCollision(b, 50, 405, 22, 470, 1.05, null);
        resolveSegmentCollision(b, CHUTE_X, 340, CHUTE_X - 28, 405, 1.05, null);
        resolveSegmentCollision(b, CHUTE_X - 28, 405, CHUTE_X, 470, 1.05, null);
      }
      for (const w of run.stage.walls) {
        if (b.x < Math.min(w[0], w[2]) - pad || b.x > Math.max(w[0], w[2]) + pad || b.y < Math.min(w[1], w[3]) - pad || b.y > Math.max(w[1], w[3]) + pad) continue;
        resolveSegmentCollision(b, w[0], w[1], w[2], w[3], m.bounce, null, true);
      }
      // 移動擋板掃得到的範圍：擋不擋得到要看時機，不往下推算
      if (b.y > H - 100 || run.movers.some(v => Math.abs(b.y - v.y) < pad && b.x > v.minX - v.w / 2 - pad && b.x < v.maxX + v.w / 2 + pad)) break;
      for (const p of rows[Math.floor(b.y / 40)] || []) {
        const dx = b.x - p.x, dy = b.y - p.y, d = b.r + p.r;
        if (dx >= d || dx <= -d || dy >= d || dy <= -d) continue;
        if (p.pulled || dx * dx + dy * dy >= d * d) continue;
        if (p.type === 'empty') { if (passed) passed.add(p.id); continue; }
        hit = p;
        break;
      }
    }
    if (path) path.push([b.x, b.y]);
    run.simRng = keep;
    return hit;
  }
  let vsAimCache = [null, null];
  function vsAimKey(o) {
    let k = `${run.stage.id}|${run.vs.mar[o]}|${run.vs.event}|${run.stage.walls.length}`;
    for (const p of run.pegs) k += `,${p.type}${p.owner == null ? '' : p.owner}`;
    return k;
  }
  // 盤面沒變就用上次算好的。zones＝目前瞄得到的零件；holes＝放了零件就瞄得到的洞
  function vsAim(o) {
    const key = vsAimKey(o);
    if (vsAimCache[o] && vsAimCache[o].run === run && vsAimCache[o].key === key) return vsAimCache[o];
    const runs = {}; // 釘 id → 連續力道區段 [起, 迄]
    const add = (id, i) => {
      const list = runs[id] || (runs[id] = []);
      const last = list[list.length - 1];
      if (last && last[1] === i - 1) last[1] = i; else list.push([i, i]);
    };
    const rows = vsTraceRows(vsMarble(o).r);
    const n = Math.round(0.78 / VS_AIM_STEP);
    for (let i = 0; i <= n; i++) {
      const passed = new Set();
      const hit = vsTrace(o, 0.22 + i * VS_AIM_STEP, passed, null, rows);
      passed.forEach(id => add(id, i));
      if (hit) add(hit.id, i);
    }
    const zones = [];
    const holes = [];
    run.pegs.forEach(p => {
      if (p.type === 'pin') return;
      const list = (runs[p.id] || []).filter(x => x[1] - x[0] >= 2); // 太窄的不算，按不準
      if (!list.length) return;
      holes.push(p.id);
      if (p.owner == null || !isModPeg(p)) return;
      const best = list.reduce((a, x) => (x[1] - x[0] > a[1] - a[0] ? x : a));
      const lo = 0.22 + (best[0] - 0.5) * VS_AIM_STEP, hi = 0.22 + (best[1] + 0.5) * VS_AIM_STEP;
      zones.push({ id: p.id, owner: p.owner, type: p.type, level: p.level || 1, c: (lo + hi) / 2, half: Math.min(VS_SWEET_GOOD, (hi - lo) / 2) });
    });
    zones.sort((a, b) => a.c - b.c);
    return (vsAimCache[o] = { run, key, zones, holes });
  }
  // 自己零件的金色區；寬口拉桿、好手氣會把它放寬
  function vsZones(o) {
    const w = vsSweetGood(o) / VS_SWEET_GOOD;
    return vsAim(o).zones.filter(z => z.owner === o).map(z => ({ ...z, half: z.half * w, perfect: Math.min(vsSweetPerfect(o), z.half * w * 0.5) }));
  }
  function vsNearZone(o, pwr) {
    let best = null;
    vsZones(o).forEach(z => { if (!best || Math.abs(pwr - z.c) < Math.abs(pwr - best.c)) best = z; });
    return best;
  }
  // 備用珠：這回合手上的珠比標準多，最先發的那顆就是備用珠（幣值打折）
  function vsSpareMult(o) {
    const v = vsCharmVal(o, 'spare');
    return v && run.vs.drops[o] > VS_DROPS + vsEv('balls', 0) ? v.v : 1;
  }
  function vsShotMult(o, pwr) {
    const vs = run.vs;
    const spare = vsSpareMult(o);
    const z = vsNearZone(o, pwr);
    const d = z ? Math.abs(pwr - z.c) : 9;
    const grade = !z ? null : d <= z.perfect ? 'perfect' : d <= z.half ? 'good' : null;
    if (run.vsReview) run.vsReview.shots.push({ o, round: vs.round, pwr: Math.round(pwr * 1000) / 1000, sweet: z ? z.c : null, grade: grade || 'miss' });
    if (!grade) return spare;
    const wv = vsCharmVal(o, 'wide');
    const mult = grade === 'perfect' && wv ? wv.p : VS_SWEET_MULT[grade];
    const label = grade === 'perfect' ? L('正中！', 'ど真ん中！', 'PERFECT!') : L('好球', 'ナイス', 'GOOD');
    addPopup(o === 0 ? VS_MIRROR - 490 : 490, 160, `${label}${T(PARTS[z.type], 'name')} x${mult}`, VS_SIDES[o].col);
    return mult * spare;
  }

  function vsAction(o, type, data = {}) {
    if (!run || !run.vs || run.gameOver) return false;
    const vs = run.vs;
    vs.log.push({ s: vs.step, o, type, data: { ...data } });
    if (type === 'chargeEnd' || type === 'chargeHold') { if (vs.charge[o].on) vs.clock[o] = VS_SHOT_STEPS; }
    if (type === 'chargeHold') {
      // 線上延遲補償：先收桿，指定步數後才真正發射（取代原本的 setTimeout，結果才可重現）
      const c = vs.charge[o];
      if (!c.on) return false;
      c.on = false;
      const pwr = Math.max(0.22, c.pull);
      c.pull = 0;
      vs.pending.push({ at: vs.step + Math.max(1, data.steps | 0), o, pwr, mult: vsShotMult(o, pwr) });
      return true;
    }
    if (type === 'chargeStart') {
      if (vs.phase !== 'play' || vs.drops[o] <= 0 || vs.charge[o].on) return false;
      vs.charge[o] = { on: true, pull: 0.22, dir: 1 };
      return true;
    }
    if (type === 'chargeEnd') {
      const c = vs.charge[o];
      if (!c.on) return false;
      c.on = false;
      // 線上加入者會附上自己畫面上放開時的力道（避免延遲讓甜蜜區判定跑掉）；只接受合法範圍
      const pwr = Math.max(0.22, Math.min(1, Number.isFinite(data.pwr) ? data.pwr : c.pull));
      c.pull = 0;
      if (vs.phase === 'play' && vs.drops[o] > 0) launchFromPlunger(pwr, o, vsShotMult(o, pwr));
      return true;
    }
    if (type === 'place') {
      if (vs.phase !== 'place' || vs.placer !== o) return false;
      const peg = run.pegs.find(p => p.id === data.pegId);
      const part = data.part;
      const inv = vs.inv[o];
      if (!peg || peg.type === 'pin' || !part || (inv[part] || 0) <= 0) return false;
      if (isModPeg(peg) && peg.owner !== o) {
        addPopup(peg.x, peg.y, L('對手的零件', '相手のパーツ', "Rival's part"), VS_SIDES[1 - o].col);
        return false;
      }
      if (peg.type === part) {
        if ((peg.level || 1) >= 3) return false;
        peg.level = (peg.level || 1) + 1;
        peg.spinVel = 15;
        addPopup(peg.x, peg.y, peg.level === 3 ? L('極三星!', '★3極み!', '★3 MAX!') : L('升二星!', '★2強化!', '★2 UP!'), VS_SIDES[o].col);
        sfxChinJara();
      } else {
        if (isModPeg(peg)) inv[peg.type] = (inv[peg.type] || 0) + (peg.level || 1);
        peg.type = part;
        peg.level = 1; peg.hits = 0; peg.charge = 0; peg.spin = 0; peg.spinVel = 12;
        sfxWoodThud();
      }
      peg.owner = o;
      inv[part] -= 1;
      if (inv[part] <= 0) {
        const nextPart = Object.keys(inv).find(k => inv[k] > 0);
        if (nextPart) run.selectedPeg = nextPart;
      }
      renderPartDrawer();
      updatePlayHUD();
      return true;
    }
    if (type === 'marble') {
      if (vs.phase !== 'marble' || vs.marLock[o]) return false;
      if (!net && vs.marLock[0] === false && o === 1) return false; // 同機：紅方先選
      const mo = marbleById(data.id);
      if (!mo) return false;
      vs.mar[o] = mo.id;
      vs.marLock[o] = true;
      if (vs.marLock[0] && vs.marLock[1]) {
        const ch = run.stage.ch || 0;
        vs.syn = [0, 1].map(k => isMarbleSynergy(ch, vs.mar[k]));
        addPopup(CHUTE_X / 2, 150, `${T(vsMarble(0), 'name')}　VS　${T(vsMarble(1), 'name')}`, '#2b1910');
        versusStartDraft(vs.nextFirst == null ? 0 : vs.nextFirst);
      }
      sfxWoodThud();
      updatePlayHUD();
      return true;
    }
    if (type === 'pick') {
      const d = vs.draft;
      if (vs.phase !== 'draft' || !d || d.order[d.idx] !== o) return false;
      const slot = d.pool[data.idx | 0];
      if (!slot || slot.by >= 0) return false;
      slot.by = o;
      vs.inv[o][slot.k] = (vs.inv[o][slot.k] || 0) + 1;
      d.idx += 1;
      sfxWoodThud();
      if (d.idx >= d.order.length) {
        vs.phase = 'place';
        versusSetPlacer(vs.placeOrder[0]);
        addPopup(CHUTE_X / 2, 130, L(`${vsSideName(vs.placeOrder[0])}先佈陣`, `${vsSideName(vs.placeOrder[0])}から配置`, `${vsSideName(vs.placeOrder[0])} places first`), VS_SIDES[vs.placeOrder[0]].col);
      }
      updatePlayHUD();
      return true;
    }
    if (type === 'next') {
      if (vs.phase !== 'round') return false;
      versusNextRound(vs.nextFirst == null ? 0 : vs.nextFirst);
      return true;
    }
    if (type === 'rematch') {
      if (vs.phase !== 'over') return false;
      startVersus(run.stage.id, null, vs.bot ? vs.bot.level : null, vs.charms, vs.souls);
      if (net && net.role === 'host') netSendWelcome();
      return true;
    }
    if (type === 'ready') {
      if (vs.phase !== 'place' || vs.placer !== o) return false;
      if (o === vs.placeOrder[0]) {
        versusSetPlacer(vs.placeOrder[1]);
      } else {
        vs.phase = 'play';
        vs.clock = [0, 1].map(() => VS_SHOT_STEPS + 120); // 開打告示那一秒不算
        run.inventory = { ...vs.inv[o] };
        Object.keys(run.inventory).forEach(k => { run.inventory[k] = 0; });
        renderPartDrawer();
        sfxShowaJackpot(1);
      }
      updatePlayHUD();
      return true;
    }
    return false;
  }

  // ===== 店內師傅（對戰 AI）=====
  // 只靠規則：不偷看對手盲選的彈珠，操作一律走 vsAction（跟真人一樣進操作紀錄），
  // 自己的亂數另外一條，不吃對局種子的亂數，所以不會改變盤面本身的結果。
  const VS_BOT_LEVELS = {
    novice: { zh: '見習師傅', ja: '見習い師匠', en: 'Apprentice', smart: 0, think: [80, 160], gap: [160, 320], syn: 0, upgrade: 0, skip: 0.35, aimErr: 0.25 },
    skilled: { zh: '熟手師傅', ja: '熟練の師匠', en: 'Journeyman', smart: 0.7, think: [55, 120], gap: [120, 240], syn: 0.5, upgrade: 1, skip: 0.1, aimErr: 0.12 },
    master: { zh: '名人師傅', ja: '名人師匠', en: 'Master', smart: 1, think: [40, 90], gap: [90, 190], syn: 1, upgrade: 2.5, skip: 0, aimErr: 0.06 },
    // 師範：幾乎每拉都正中，放零件時更怕被對手撞走（opp 加重）、更愛疊等級。
    // 出手節奏跟名人一樣：實測出手更快反而比較弱（原因還沒查明）
    shihan: { zh: '師範', ja: '師範', en: 'Grandmaster', smart: 1, think: [40, 90], gap: [90, 190], syn: 1, upgrade: 3.2, skip: 0, aimErr: 0.022, opp: 1.1, heatW: 7.5 }
  };
  // 難度解鎖：師範要先贏過名人一次。之後有付款時，這裡可以改成「買了就開」
  function vsBotUnlocked(level) {
    if (level !== 'shihan') return true;
    const bw = save.vsBotWins || {};
    return (bw.master || 0) >= 1 || (bw.shihan || 0) >= 1;
  }
  const VS_BOT_AIM_W = 3; // 放零件時，拉桿瞄得到的洞加幾分
  const VS_BOT_PART_VALUE = { mult: 9, gold: 8, split: 8, gong: 7, lantern: 7, piggy: 6, abacus: 5, magnet: 4, fan: 4, recycle: 3 };
  function vsMakeBot(side, level, seed) {
    return {
      side,
      level: VS_BOT_LEVELS[level] ? level : 'skilled',
      rng: makeSeededRng(`bot-${seed}-${side}`),
      wait: 0,
      aim: 0.5,
      phase: '',
      heat: {},          // 看過的彈珠撞了哪些釘孔 { 釘孔: [紅方撞幾次, 藍方撞幾次] }
      seen: new WeakMap()
    };
  }
  function vsBotName(o) {
    const bot = run && run.vs && run.vs.bot;
    if (!bot || bot.side !== o) return null;
    const lv = VS_BOT_LEVELS[bot.level];
    return L(lv.zh, lv.ja, lv.en);
  }
  function vsBotRange(bot, range) { return range[0] + Math.floor(bot.rng() * (range[1] - range[0] + 1)); }
  function vsBotWatch(bot) {
    run.balls.forEach(b => {
      if (!b.pegHits) return;
      const prev = bot.seen.get(b) || {};
      for (const id in b.pegHits) {
        const d = b.pegHits[id] - (prev[id] || 0);
        if (d > 0) (bot.heat[id] || (bot.heat[id] = [0, 0]))[b.owner || 0] += d;
      }
      bot.seen.set(b, { ...b.pegHits });
    });
  }
  // 對戰只能用自己買到的彈珠（2026-12-13 使用者拍板）；回饋限定珠要在這台手機拿到才列出來
  function vsOwnedMarbles() {
    const own = MARBLES.filter(m => save.unlockedMarbles.includes(m.id))
      .concat(GIFT_MARBLES.filter(g => save.unlockedMarbles.includes(g.id)));
    return own.length ? own : [MARBLES[0]];
  }
  // 師傅也從玩家買到的那幾顆裡挑（不用回饋限定珠），兩邊用的彈珠才對等
  function vsBotMarble(bot) {
    const pool = MARBLES.filter(m => save.unlockedMarbles.includes(m.id));
    const list = pool.length ? pool : [MARBLES[0]];
    return list[Math.floor(bot.rng() * list.length)].id;
  }
  function vsBotPick(bot, cfg, d) {
    const free = d.pool.map((x, i) => (x.by < 0 ? i : -1)).filter(i => i >= 0);
    if (bot.rng() >= cfg.smart) return free[Math.floor(bot.rng() * free.length)];
    const o = bot.side;
    const canStack = k => run.pegs.some(p => p.owner === o && p.type === k && (p.level || 1) < 3) || (run.vs.inv[o][k] || 0) > 0;
    let best = free[0];
    let bestS = -Infinity;
    free.forEach(i => {
      const k = d.pool[i].k;
      const sc = (VS_BOT_PART_VALUE[k] || 3) + (canStack(k) ? cfg.upgrade : 0) + bot.rng() * 0.8;
      if (sc > bestS) { bestS = sc; best = i; }
    });
    return best;
  }
  function vsBotPlace(bot, cfg) {
    const o = bot.side;
    const inv = run.vs.inv[o];
    const parts = Object.keys(inv).filter(k => inv[k] > 0);
    if (!parts.length) return null;
    parts.sort((a, b) => (VS_BOT_PART_VALUE[b] || 3) - (VS_BOT_PART_VALUE[a] || 3));
    const part = parts[0];
    const cands = run.pegs.filter(p => p.type !== 'pin' && (!isModPeg(p) || (p.owner === o && p.type === part && (p.level || 1) < 3)));
    if (!cands.length) return null;
    const smart = bot.rng() < cfg.smart;
    const holes = smart ? vsAim(o).holes : [];
    // 好位置＝自己的珠常撞、對手的珠少撞：對手撞到你的零件也吃得到零件效果，撞滿 3 次還會被奪走
    const opp = cfg.opp || 0.8;
    const heatOf = p => { const h = bot.heat[p.id] || [0, 0]; return h[o] - opp * h[1 - o]; };
    const maxHeat = Math.max(1, ...cands.map(p => Math.abs(heatOf(p))));
    let best = null;
    let bestS = -Infinity;
    cands.forEach(p => {
      let sc = bot.rng();
      if (smart) {
        const heat = heatOf(p) / maxHeat;
        // 還沒看過彈珠時：自己發射道那半邊比較常被自己的珠撞到
        const lean = (o === 1 ? p.x - VS_MIRROR / 2 : VS_MIRROR / 2 - p.x) / 250;
        sc = heat * (cfg.heatW || 6) + lean * 2 + (holes.includes(p.id) ? VS_BOT_AIM_W : 0) + (isModPeg(p) ? cfg.upgrade * (0.5 + Math.max(0, heat)) : 0) + sc * 0.6;
      }
      if (sc > bestS) { bestS = sc; best = p; }
    });
    return { pegId: best.id, part };
  }
  // 每個固定步呼叫一次（在模擬之前），所以師傅的操作時間點和結果都可重現
  function vsBotThink(bot) {
    const vs = run.vs;
    const o = bot.side;
    const cfg = VS_BOT_LEVELS[bot.level];
    if (vs.phase === 'play') vsBotWatch(bot);
    if (bot.phase !== vs.phase) { bot.phase = vs.phase; bot.wait = vsBotRange(bot, cfg.think); }
    const c = vs.charge[o];
    if (vs.phase === 'play' && c.on) {
      // 力道到了（或已經過頭開始回落）就放開
      if (c.pull >= bot.aim || c.dir < 0) { vsAction(o, 'chargeEnd', {}); bot.wait = vsBotRange(bot, cfg.gap); }
      return;
    }
    if (bot.wait > 0) { bot.wait -= 1; return; }
    const think = () => { bot.wait = vsBotRange(bot, cfg.think); };
    if (vs.phase === 'marble') {
      if (vs.marLock[o] || (o === 1 && !vs.marLock[0])) return; // 同機規則：紅方先選
      vsAction(o, 'marble', { id: vsBotMarble(bot) });
      think();
    } else if (vs.phase === 'draft') {
      const d = vs.draft;
      if (!d || d.order[d.idx] !== o) return;
      vsAction(o, 'pick', { idx: vsBotPick(bot, cfg, d) });
      think();
    } else if (vs.phase === 'place') {
      if (vs.placer !== o) return;
      // 見習師傅常常零件還沒放完就喊好了（skip）：這就是難度差在哪
      const mv = bot.rng() < cfg.skip ? null : vsBotPlace(bot, cfg);
      if (!mv || !vsAction(o, 'place', mv)) vsAction(o, 'ready', {});
      think();
    } else if (vs.phase === 'play' && vs.drops[o] > 0) {
      // 瞄自己最好的零件；差一下就能奪台時，會挑對手的零件打。手抖程度看難度
      const need = vsEv('steal', VS_STEAL_HITS);
      const raid = bot.rng() < cfg.smart ? vsAim(o).zones.find(z => z.owner !== o && (run.pegs.find(p => p.id === z.id).siege || 0) >= need - 1) : null;
      const own = vsZones(o);
      const at = raid ? raid.c
        : own.length ? own.reduce((a, z) => (z.level + z.half > a.level + a.half ? z : a)).c
          : 0.3 + bot.rng() * 0.6;
      bot.aim = Math.max(0.23, Math.min(0.99, at + (bot.rng() * 2 - 1) * cfg.aimErr));
      vsAction(o, 'chargeStart', {});
    }
  }

  function vsInput(o, type, data = {}) {
    if (!run || !run.vs) return false;
    if (run.vs.bot && o === run.vs.bot.side) return false; // 師傅那一方不能由玩家代操作
    if (net) {
      if (o !== net.side) return false;
      if (net.role === 'host' && net.peer && type === 'chargeEnd') {
        // 延遲補償：加入者的按鍵要晚半個來回才到，房主自己的發射也延後同樣時間
        const delay = Math.min(250, Math.max(0, (net.rtt || 0) / 2));
        const c = run.vs.charge[o];
        if (delay > 8 && c.on) return vsAction(o, 'chargeHold', { steps: Math.round(delay / (1000 * VS_FIXED_DT)) });
      }
      if (net.role === 'guest') {
        if (type === 'chargeStart') run.vs.charge[o] = { on: true, pull: 0.22, dir: 1 };
        if (type === 'chargeEnd') { data = { pwr: Math.round(run.vs.charge[o].pull * 1000) / 1000 }; run.vs.charge[o].on = false; }
        if (type === 'marble') {
          if (run.vs.phase !== 'marble' || run.vs.marLock[o]) return false;
          run.vs.marLock[o] = true; run.vs.uiKey = '';
        }
        if (type === 'pick') {
          // 先在本機標記已挑，避免快照到達前連點送出同一格
          const d = run.vs.draft;
          const sl = d && d.order[d.idx] === o ? d.pool[data.idx | 0] : null;
          if (!sl || sl.by >= 0) return false;
          sl.by = o; d.idx += 1; run.vs.uiKey = '';
        }
        // 記下自己送了什麼、當時看到房主第幾步：賽後上傳，伺服器比對房主的紀錄有沒有竄改
        if (net.sent && net.sent.acts.length < 4000) net.sent.acts.push({ s: net.snapStep | 0, type, data: { ...data } });
        netSend({ t: 'act', type, data });
        return true;
      }
    }
    return vsAction(o, type, data);
  }
  function vsMySide(fallback) { return net ? net.side : (run && run.vs && run.vs.bot ? 1 - run.vs.bot.side : fallback); }

  // 對戰模擬一律用固定步長推進：畫面更新再快再慢，同一份操作紀錄都跑出同一個結果
  const VS_FIXED_DT = 1 / 120;
  // 對戰模擬版本：只要改到會影響對戰結果的程式（物理、規則、亂數用法），就要加 1。
  // 賽後驗證伺服器只裁定同版本的對局，版本不同時退回「雙方回報一致才計分」。
  const VS_SIM_VER = 9; // 9：魂在對戰生效；8：六葉風車順風加值；7：金色區改由零件位置決定、珠子二倍速；6：回合事件、每顆珠限時 5 秒、蓄力不再被特效停格打斷；5：過路費調高並從對手本回合營收扣； 2：第七關（海上大鳥居）盤面重排；3：第 3、5、10、11、14、17、18、20、21、23、28、29、30 關的死孔與被擋住的機關換位置；4：球進盤面超過 25 秒會逐漸加重重力（久不落袋的保險）
  let vsAcc = 0;
  // 限時：時間到就用當下的力道射出（還沒拉桿就是最小力道，吃不到金色區）
  function vsStepClock() {
    const vs = run.vs;
    if (vs.phase !== 'play') return;
    [0, 1].forEach(o => {
      if (vs.drops[o] <= 0) return;
      vs.clock[o] -= 1;
      if (vs.clock[o] > 0) return;
      const c = vs.charge[o];
      const pwr = Math.max(0.22, c.on ? c.pull : 0);
      c.on = false;
      c.pull = 0;
      vs.clock[o] = VS_SHOT_STEPS;
      vs.autos[o] += 1;
      addPopup(o === 0 ? VS_MIRROR - 490 : 490, 190, L('時間到！', '時間切れ！', "TIME'S UP!"), VS_SIDES[o].col);
      launchFromPlunger(pwr, o, vsShotMult(o, pwr));
    });
  }
  // 二倍速＝同樣大小的步子一次走兩步，珠子的路徑跟一倍速完全相同
  function vsStepBalls(dt) {
    const vs = run.vs;
    for (let k = 0; k < BALL_SPEED && run && run.vs === vs && !run.gameOver; k++) stepPhysics(dt);
  }
  function vsSimStep() {
    const vs = run.vs;
    if (vs.bot && !run.gameOver) vsBotThink(vs.bot);
    if (vs.pending.length) {
      const due = vs.pending.filter(p => p.at <= vs.step);
      if (due.length) {
        vs.pending = vs.pending.filter(p => p.at > vs.step);
        due.forEach(p => launchFromPlunger(p.pwr, p.o, p.mult || 1));
      }
    }
    // 蓄力和倒數不吃特效停格、慢動作：珠子一撞零件就停一下的話，力道條會一頓一頓
    stepVersusCharge(VS_FIXED_DT);
    vsStepClock();
    if ((run.hitStop || 0) > 0) {
      run.hitStop = Math.max(0, run.hitStop - VS_FIXED_DT);
    } else if ((run.slowMoTimer || 0) > 0) {
      run.slowMoTimer = Math.max(0, run.slowMoTimer - VS_FIXED_DT);
      vsStepBalls(VS_FIXED_DT * (run.slowMoScale || 0.35));
    } else {
      vsStepBalls(VS_FIXED_DT);
    }
    if (run && run.vs === vs) vs.step += 1;
  }
  // 錢從哪來：money[回合][o] = { pocket 落袋, tollIn 收到的過路費, tollOut 付出的過路費 }
  function vsReviewMoney(o, key, amt) {
    const rv = run.vsReview;
    if (!rv || !run.vs || !(amt > 0)) return;
    const m = rv.money[run.vs.round] || (rv.money[run.vs.round] = [0, 1].map(() => ({ pocket: 0, tollIn: 0, tollOut: 0 })));
    m[o][key] += amt;
  }
  // 撞釘紀錄：heat[回合][釘孔] = [紅撞幾次, 藍撞幾次]；steal[回合][o] = o 的珠撞到對手零件幾次
  function vsReviewHit(b, p) {
    const rv = run.vsReview;
    if (!rv || !run.vs) return;
    const r = run.vs.round;
    const o = b.owner || 0;
    const hr = rv.heat[r] || (rv.heat[r] = {});
    (hr[p.id] || (hr[p.id] = [0, 0]))[o] += 1;
    if (isModPeg(p) && p.owner != null && p.owner !== o) {
      const st = rv.steal[r] || (rv.steal[r] = [0, 0]);
      st[o] += 1;
    }
  }
  function vsAdvance(frameDt) {
    vsAcc = Math.min(vsAcc + frameDt, 0.25);
    while (vsAcc >= VS_FIXED_DT && run && run.vs && !run.gameOver) {
      vsAcc -= VS_FIXED_DT;
      vsSimStep();
    }
    if (run) stepVisuals(frameDt);
  }

  function stepVersusCharge(dt) {
    run.vs.charge.forEach(c => {
      if (!c.on) return;
      c.pull += dt * 0.38 * c.dir;
      if (c.pull >= 1) { c.pull = 1; c.dir = -1; }
      else if (c.pull <= 0.22) { c.pull = 0.22; c.dir = 1; }
    });
  }

  function versusToll(b, p) {
    const o = b.owner || 0;
    if (p.owner == null || !isModPeg(p)) return;
    const firstTouch = ((b.pegHits && b.pegHits[p.id]) || 0) === 1; // 每顆珠子只算第一次撞到
    if (p.owner === o) {
      if (firstTouch && p.siege > 0) {
        p.siege = 0;
        addPopup(p.x, p.y - 20, L('守住！', '死守！', 'Defended!'), VS_SIDES[o].col);
      }
      return;
    }
    const toll = Math.round(VS_TOLL_PER_STAR * vsEv('toll', 1) * (p.level || 1) * (vsCharmVal(p.owner, 'toll') || 1) * (vsCharmVal(o, 'free') || 1));
    const prev = run.vs.ctx;
    run.vs.ctx = p.owner;
    const had = run.vs.roundCash[p.owner];
    addRunCash(toll);
    run.vs.ctx = prev;
    vsReviewMoney(p.owner, 'tollIn', run.vs.roundCash[p.owner] - had);
    // 撞到的人付錢：從本回合營收扣，扣到 0 為止（零件主人照收全額，開局第一撞才不會白撞）
    const paid = Math.min(toll, run.vs.roundCash[o]);
    if (paid > 0) {
      run.vs.roundCash[o] -= paid;
      run.vs.cash[o] -= paid;
      run.cash -= paid;
      vsReviewMoney(o, 'tollOut', paid);
    }
    // 只飄一個數字：誰的顏色就是誰收；付錢的那邊計分布會抖，被攻幾次看零件底下的三顆點
    addPopup(p.x, p.y - 20, `+$${toll}`, VS_SIDES[p.owner].col);
    if (!firstTouch) return;
    p.siege = (p.siege || 0) + 1;
    if (p.siege >= vsEv('steal', VS_STEAL_HITS)) {
      p.owner = o;
      p.siege = 0;
      p.level = Math.max(1, (p.level || 1) - 1);
      p.spinVel = 18;
      run.vs.steals[o] += 1;
      run.rings.push({ x: p.x, y: p.y, r: p.r, maxR: p.r + 46, color: VS_SIDES[o].col, life: 1 });
      run.shake = Math.max(run.shake || 0, 4);
      addPopup(p.x, p.y - 38, L('奪台！', '奪取！', 'STOLEN!'), VS_SIDES[o].col);
      sfxChinJara();
    }
  }

  // 紅方左側發射道：x=22 隔板、單向擋片、彈簧與待發珠（與右側以 x=279 鏡像）
  function drawVersusLeftLane(c, m) {
    const lx = VS_MIRROR - CHUTE_X; // 22
    const mx = VS_MIRROR - 557;     // 1
    c.strokeStyle = INK;
    c.lineWidth = 8;
    c.beginPath(); c.moveTo(lx, 145); c.lineTo(lx, H - 22); c.stroke();
    c.strokeStyle = '#c9973b';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(lx, 145); c.lineTo(lx, H - 22); c.stroke();
    c.strokeStyle = '#a82b24';
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(lx, 145); c.lineTo(lx + 10, 72); c.stroke();

    const knobY = 675 + run.vs.charge[0].pull * 54;
    c.strokeStyle = '#d4a23c';
    c.lineWidth = 3;
    c.beginPath();
    for (let k = 0; k <= 7; k++) {
      const sy = knobY + (k / 7) * (H - 28 - knobY);
      const sx = mx + (k % 2 === 0 ? -9 : 9);
      if (k === 0) c.moveTo(mx, sy); else c.lineTo(sx, sy);
    }
    c.stroke();
    c.fillStyle = '#a82b24';
    c.strokeStyle = INK;
    c.lineWidth = 2.5;
    c.fillRect(mx - 15, knobY - 12, 30, 14);
    c.strokeRect(mx - 15, knobY - 12, 30, 14);
    if (run.vs.drops[0] > 0) { const m0 = vsMarble(0); drawMarbleShowa(c, m0, mx, knobY - 14 - m0.r, m0.r); drawVsOwnerRing(c, 0, mx, knobY - 14 - m0.r, m0.r); drawVsCrest(c, vsCos(0).crest, mx, knobY - 14 - m0.r, m0.r); vsSoulOrbit(c, 0, mx, knobY - 14 - m0.r, m0.r); }
  }

  // 這一方是不是由這台裝置的玩家操作（師傅、線上對手不畫瞄準線）
  function vsLocalSide(o) { return net ? net.side === o : !(run.vs.bot && run.vs.bot.side === o); }
  // 盤面下方的大力道條：佈陣時就看得到零件會點亮哪一段，蓄力時用來抓時機
  function drawVsPowerBars(c) {
    const vs = run.vs;
    if (vs.phase !== 'play' && vs.phase !== 'place') return;
    vs.charge.forEach((ch, o) => {
      if (vs.phase === 'play' ? !ch.on : !(vs.placer === o && vsLocalSide(o))) return;
      if ((net || vs.bot) && !vsLocalSide(o)) return; // 對手的力道看旁邊的拉桿鈕就好，盤面留給自己
      drawVsGauge(c, o, ch, vsAim(o).zones.filter(z => z.owner !== o), vsZones(o));
    });
  }
  function vsPill(c, x, y, w, h) {
    const r = h / 2;
    c.beginPath();
    c.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
    c.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    c.closePath();
  }
  // 蓄力條：黃銅框的玻璃管，管裡是被拉開的彈簧，游標是拉桿頭；金片＝自己的零件，對手色片＝對手的零件
  function drawVsGauge(c, o, ch, rivals, mine) {
    const solo = !!(net || run.vs.bot);
    const bw = solo ? 372 : 206, bh = 28;
    const x0 = solo ? VS_MIRROR / 2 - bw / 2 : o === 0 ? 48 : 510 - bw;
    const y0 = 604;
    const cy = y0 + bh / 2;
    const lane = y0 + bh - 6; // 彈簧走管子下緣，不蓋住金片
    const col = VS_SIDES[o].col;
    const sx = v => x0 + (Math.max(0, Math.min(0.78, v - 0.22)) / 0.78) * bw; // 力道範圍 0.22～1
    const inZone = z => ch.on && Math.abs(ch.pull - z.c) <= z.half;
    const live = mine.find(inZone) || rivals.find(inZone);
    c.save();
    // 外框：黃銅，進到區內時發光
    c.save();
    if (live) { c.shadowColor = live.owner === o ? '#ffd766' : VS_SIDES[live.owner].col; c.shadowBlur = 16; }
    const brass = c.createLinearGradient(0, y0 - 7, 0, y0 + bh + 7);
    brass.addColorStop(0, '#f7e3a1'); brass.addColorStop(0.28, '#c9973b'); brass.addColorStop(0.7, '#8a5f1f'); brass.addColorStop(1, '#d9b35c');
    c.fillStyle = brass;
    vsPill(c, x0 - 19, y0 - 7, bw + 38, bh + 14);
    c.fill();
    c.restore();
    c.lineWidth = 2; c.strokeStyle = '#2b1910'; c.stroke();
    // 兩端鉚釘
    [x0 - 11, x0 + bw + 11].forEach(x => {
      c.beginPath(); c.arc(x, cy, 3.2, 0, Math.PI * 2); c.fillStyle = '#5c3d14'; c.fill();
      c.beginPath(); c.arc(x - 0.8, cy - 0.8, 1.3, 0, Math.PI * 2); c.fillStyle = '#fff0bd'; c.fill();
    });
    // 管內
    c.save();
    vsPill(c, x0 - 5, y0, bw + 10, bh);
    c.clip();
    const well = c.createLinearGradient(0, y0, 0, y0 + bh);
    well.addColorStop(0, '#0f0704'); well.addColorStop(1, '#3a2315');
    c.fillStyle = well;
    c.fillRect(x0 - 5, y0, bw + 10, bh);
    rivals.forEach(z => {
      c.globalAlpha = 0.8;
      c.fillStyle = VS_SIDES[z.owner].col;
      c.fillRect(sx(z.c - z.half), y0, sx(z.c + z.half) - sx(z.c - z.half), bh);
    });
    c.globalAlpha = 1;
    mine.forEach(z => {
      const l = sx(z.c - z.half), w = sx(z.c + z.half) - l;
      const g = c.createLinearGradient(l, 0, l + w, 0);
      g.addColorStop(0, '#a8761f'); g.addColorStop(0.5, '#f6cf58'); g.addColorStop(1, '#a8761f');
      c.fillStyle = g;
      c.fillRect(l, y0, w, bh);
      c.fillStyle = '#fffbe0'; // 正中
      c.fillRect(sx(z.c - z.perfect), y0, sx(z.c + z.perfect) - sx(z.c - z.perfect), bh);
    });
    // 刻度
    c.strokeStyle = 'rgba(255, 240, 200, 0.45)';
    c.lineWidth = 1;
    for (let i = 1; i < 10; i++) {
      const x = x0 + (bw * i) / 10;
      c.beginPath(); c.moveTo(x, y0 + bh); c.lineTo(x, y0 + bh - (i === 5 ? 7 : 4)); c.stroke();
    }
    // 彈簧：拉得越開圈距越大
    if (ch.on) {
      const end = sx(ch.pull);
      const turns = solo ? 20 : 11;
      const step = (end - x0 + 5) / turns;
      [['#2b1910', 3.6], ['#e9eef2', 1.6]].forEach(([st, lw]) => {
        c.strokeStyle = st; c.lineWidth = lw; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(x0 - 5, lane);
        for (let i = 0; i < turns; i++) {
          c.lineTo(x0 - 5 + step * (i + 0.25), lane - 3.6);
          c.lineTo(x0 - 5 + step * (i + 0.75), lane + 3.6);
        }
        c.lineTo(end, lane);
        c.stroke();
      });
    }
    // 玻璃反光
    c.fillStyle = 'rgba(255, 255, 255, 0.2)';
    c.fillRect(x0 - 5, y0 + 2, bw + 10, 4);
    c.restore();
    c.lineWidth = 1.5; c.strokeStyle = '#2b1910';
    vsPill(c, x0 - 5, y0, bw + 10, bh); c.stroke();
    // 零件徽章：立在各自那一段上面，拉到時放大
    const pins = rivals.concat(mine).sort((p, q) => p.c - q.c).map(z => ({ z, x: sx(z.c) }));
    for (let k = 0; k < 4; k++) for (let i = 1; i < pins.length; i++) {
      const lack = 27 - (pins[i].x - pins[i - 1].x); // 太近就往兩邊讓開，尖角仍指著原本的位置
      if (lack > 0) { pins[i - 1].x -= lack / 2; pins[i].x += lack / 2; }
    }
    pins.sort((p, q) => (p.z === live) - (q.z === live)).forEach(({ z, x }) => {
      const on = z === live;
      const r = on ? 15 : 10;
      const y = y0 - 21 - (on ? 5 : 0);
      c.fillStyle = '#2b1910';
      c.beginPath(); c.moveTo(x - 5, y + r - 1); c.lineTo(x + 5, y + r - 1); c.lineTo(sx(z.c), y0 - 1); c.closePath(); c.fill();
      c.beginPath(); c.arc(x, y, r + 4, 0, Math.PI * 2); c.fillStyle = z.owner === o ? '#f0c030' : VS_SIDES[z.owner].col; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = '#2b1910'; c.stroke();
      drawShowaPeg(c, z.type, x, y, r, run.theme, 0, 0, false, 1);
    });
    if (ch.on) {
      // 拉桿頭
      const x = sx(ch.pull);
      c.strokeStyle = '#2b1910'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y0 - 2); c.lineTo(x, y0 + bh + 8); c.stroke();
      c.strokeStyle = '#f4f0e4'; c.lineWidth = 2.6; c.stroke();
      const knob = c.createRadialGradient(x - 3, y0 + bh + 9, 1, x, y0 + bh + 12, 9);
      knob.addColorStop(0, '#ffffff'); knob.addColorStop(0.35, col); knob.addColorStop(1, '#2b1910');
      c.beginPath(); c.arc(x, y0 + bh + 12, 8.5, 0, Math.PI * 2); c.fillStyle = knob; c.fill();
      c.lineWidth = 1.8; c.strokeStyle = '#2b1910'; c.stroke();
    } else if (!mine.length) {
      c.fillStyle = '#fff8ea'; c.font = `900 ${solo ? 17 : 13}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(L('零件放虛線圈，這裡會亮金色', '点線の穴に置くと金色に光る', 'Use dashed holes to light this'), x0 + bw / 2, cy + 1);
    }
    c.restore();
  }
  // 佈陣：虛線圈標出拉桿瞄得到的洞；蓄力：瞄準線指出現在放開會先撞到誰
  function drawVsAim(c) {
    const vs = run.vs;
    if (vs.phase === 'place' && vsLocalSide(vs.placer)) {
      const holes = vsAim(vs.placer).holes;
      c.save();
      c.setLineDash([5, 4]);
      run.pegs.forEach(p => {
        if (isModPeg(p) || !holes.includes(p.id)) return;
        c.beginPath(); c.arc(p.x, p.y, p.r + 8, 0, Math.PI * 2);
        c.lineWidth = 4; c.strokeStyle = 'rgba(43, 27, 18, 0.55)'; c.stroke();
        c.lineWidth = 2.4; c.strokeStyle = '#f0c030'; c.stroke();
      });
      c.restore();
    }
    if (vs.phase !== 'play') return;
    vs.charge.forEach((ch, o) => {
      if (!ch.on || !vsLocalSide(o)) return;
      const path = [];
      const hit = vsTrace(o, Math.max(0.22, ch.pull), null, path);
      c.save();
      c.lineWidth = 1.4;
      c.strokeStyle = '#2b1910';
      c.fillStyle = VS_SIDES[o].col;
      path.forEach(([x, y], i) => {
        c.globalAlpha = 0.95 - 0.5 * (i / path.length);
        c.beginPath(); c.arc(x, y, 3.8, 0, Math.PI * 2); c.fill(); c.stroke();
      });
      if (hit) {
        const own = isModPeg(hit) ? hit.owner : -1;
        c.globalAlpha = 1;
        c.beginPath(); c.arc(hit.x, hit.y, hit.r + 9, 0, Math.PI * 2);
        c.lineWidth = own >= 0 ? 7 : 3; c.strokeStyle = '#2b1910'; c.stroke();
        c.lineWidth = own >= 0 ? 4 : 1.5; c.strokeStyle = own === o ? '#f0c030' : own >= 0 ? VS_SIDES[own].col : '#f3e6cb'; c.stroke();
      }
      c.restore();
    });
  }

  // ===== 戰況演出（只讀對戰狀態，不進模擬、不碰對局亂數；線上加入者靠快照也看得到）=====
  const vsTugEl = document.getElementById('vsTug');
  const vsTugNote = document.getElementById('vsTugNote');
  function vsShowState() {
    return run.vsShow || (run.vsShow = { lead: -1, share: 0.5, cash: [0, 0], steals: [0, 0], phase: '', last: false, banner: null, flash: null, hurt: [0, 0] });
  }
  function vsBanner(text, sub, o, pri, dur = 1.1) {
    const sh = vsShowState();
    if (sh.banner && sh.banner.pri > pri) return; // 重要的字還在場上，小事不蓋過去
    sh.banner = { text, sub, o, pri, t: 0, dur };
  }
  // 領先要拉開一點才算數，避免兩邊差幾塊錢時一直喊逆轉
  function vsLeadGap(a, b) { return Math.max(40, Math.round(Math.max(a, b) * 0.04)); }
  function stepVsShow(dt) {
    const vs = run.vs;
    const sh = vsShowState();
    const [a, b] = vs.roundCash;
    if (sh.phase !== vs.phase) {
      if (vs.phase === 'play') {
        sh.lead = -1; sh.last = false; sh.cash = [a, b]; sh.steals = vs.steals.slice();
        const mp = vs.wins[0] > vs.wins[1] ? 0 : 1;
        if (vs.round >= VS_ROUNDS - 1) vsBanner(L('決勝回合！', '最終決戦！', 'FINAL ROUND!'), vsEventText(), -1, 3, 1.8);
        else if (vs.wins[0] !== vs.wins[1]) vsBanner(L(`${vsSideName(mp)}聽牌！`, `${vsSideName(mp)}が王手！`, `${vsSideName(mp)}: MATCH POINT`), vsEventText(), mp, 3, 1.8);
        else vsBanner(L('開打！', '勝負！', 'FIGHT!'), vsEventText(), -1, 3, 1.8);
      }
      sh.phase = vs.phase;
    }
    if (vs.phase === 'play') {
      [0, 1].forEach(o => { if (vs.roundCash[o] < sh.cash[o]) sh.hurt[o] = 0.35; });
      sh.cash = [a, b];
      [0, 1].forEach(o => {
        if (vs.steals[o] > sh.steals[o]) {
          sh.flash = { o, t: 0.45 };
          vsBanner(L('奪台！', '奪取！', 'STOLEN!'), L(`${vsSideName(o)}搶下對手的零件`, `${vsSideName(o)}が台を奪った`, `${vsSideName(o)} takes a rival part`), o, 1);
          triggerHaptic([30, 20, 40]);
        }
      });
      sh.steals = vs.steals.slice();
      const gap = Math.abs(a - b);
      const ahead = gap >= vsLeadGap(a, b) ? (a > b ? 0 : 1) : -1;
      if (ahead >= 0 && ahead !== sh.lead) {
        if (sh.lead >= 0 && !(sh.flipCd > 0)) { // 兩次逆轉至少隔 2 秒，互咬時才不會一直喊
          sh.flipCd = 2;
          vsBanner(L('逆轉！', '逆転！', 'COMEBACK!'), L(`${vsSideName(ahead)}領先 $${gap}`, `${vsSideName(ahead)}が $${gap} リード`, `${vsSideName(ahead)} leads by $${gap}`), ahead, 2);
          sfxChinJara();
        }
        sh.lead = ahead;
      }
      if (!sh.last && vs.drops[0] + vs.drops[1] === 0 && run.balls.length) {
        sh.last = true;
        const behind = a < b ? 0 : 1;
        vsBanner(L('最後一搏！', '最後の勝負！', 'LAST BALLS!'),
          gap ? L(`${vsSideName(behind)}還差 $${gap}`, `${vsSideName(behind)}あと $${gap}`, `${vsSideName(behind)} needs $${gap}`) : L('目前平手', '同点', 'All square'), gap ? behind : -1, 2, 1.3);
      }
    }
    // 拔河條：看兩邊差距占領先者多少
    const top = Math.max(a, b);
    const want = top > 0 ? 0.5 + ((a - b) / Math.max(200, top)) * 0.42 : 0.5;
    sh.flipCd = Math.max(0, (sh.flipCd || 0) - dt);
    sh.share += (want - sh.share) * Math.min(1, dt * 7);
    if (sh.banner) { sh.banner.t += dt; if (sh.banner.t >= sh.banner.dur) sh.banner = null; }
    if (sh.flash) { sh.flash.t -= dt; if (sh.flash.t <= 0) sh.flash = null; }
    if (vsTugEl) {
      const pct = `${(sh.share * 100).toFixed(1)}%`;
      if (sh.pct !== pct) { sh.pct = pct; vsTugEl.style.setProperty('--share', pct); }
      const gap = Math.abs(a - b);
      const note = !top ? '' : !gap ? L('平手', '同点', 'Tied') : `+$${gap}`; // 寫在領先那一側的繩子上
      vsTugEl.dataset.lead = gap ? (a > b ? 0 : 1) : '';
      if (vsTugNote.textContent !== note) vsTugNote.textContent = note;
      vsTugEl.classList.toggle('last', vs.phase === 'play' && sh.last);
    }
    vsPlungerBtns.forEach((btn, o) => {
      if (!btn) return;
      const fill = btn.querySelector('.vs-plunger-fill');
      if (fill) fill.style.transform = `scaleX(${vs.charge[o].on ? vs.charge[o].pull.toFixed(4) : 0})`;
      const sec = btn.querySelector('.vs-plunger-sec');
      const left = vs.phase === 'play' && vs.drops[o] > 0 ? Math.min(5, Math.ceil(vs.clock[o] / 120)) : 0;
      const txt = left ? L(`${left} 秒`, `${left}秒`, `${left}s`) : '';
      if (sec && sec.textContent !== txt) { sec.textContent = txt; sec.classList.toggle('hot', left > 0 && left <= 2); }
    });
    [0, 1].forEach(o => {
      sh.hurt[o] = Math.max(0, sh.hurt[o] - dt);
      const panel = vsBar.querySelector(`[data-side="${o}"]`);
      if (panel) panel.classList.toggle('hurt', sh.hurt[o] > 0);
    });
  }
  // 決勝慢動作：全場只剩最後一顆、快落袋、差距追得上時放慢畫面。
  // 只改「每個畫面推進幾步」，每一步的模擬不變，重跑結果相同；線上對戰不放慢，兩邊才同步。
  function vsPace() {
    if (net || !run.vs || run.vs.phase !== 'play' || run.vs.drops[0] + run.vs.drops[1] > 0 || run.balls.length !== 1) return 1;
    const b = run.balls[0];
    const [x, y] = run.vs.roundCash;
    const close = Math.abs(x - y) <= Math.max(300, Math.max(x, y) * 0.3);
    return close && b.inPlay && b.vy > 0 && b.y > H - 190 ? 0.4 : 1;
  }
  function drawVsShow(c) {
    const sh = run.vsShow;
    if (!sh) return;
    if (sh.flash) {
      c.save();
      c.globalAlpha = 0.28 * Math.min(1, sh.flash.t / 0.45);
      c.fillStyle = VS_SIDES[sh.flash.o].col;
      c.fillRect(-VS_PAD, 0, W + VS_PAD, H);
      c.restore();
    }
    // 發射道上的倒數圈：圈越短時間越少，剩 2 秒變紅
    const vs = run.vs;
    if (vs.phase === 'play') [0, 1].forEach(o => {
      if (vs.drops[o] <= 0) return;
      const k = Math.max(0, Math.min(1, vs.clock[o] / VS_SHOT_STEPS));
      const hot = vs.clock[o] <= 240;
      const x = o === 0 ? VS_MIRROR - 557 : 557;
      c.save();
      c.fillStyle = hot ? '#a82b24' : '#2b1910';
      c.beginPath(); c.arc(x, 606, 15, 0, Math.PI * 2); c.fill();
      c.strokeStyle = hot ? '#ffd766' : '#e3bd62'; c.lineWidth = 3.5;
      c.beginPath(); c.arc(x, 606, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke();
      c.fillStyle = '#fff8ea'; c.font = '900 16px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(Math.max(1, Math.min(5, Math.ceil(vs.clock[o] / 120)))), x, 607);
      c.restore();
    });
    const bn = sh.banner;
    if (!bn) return;
    const inT = Math.min(1, bn.t / 0.14);
    const outT = Math.min(1, (bn.dur - bn.t) / 0.25);
    c.save();
    c.globalAlpha = Math.max(0, Math.min(inT, outT)) * 0.94;
    c.translate(VS_MIRROR / 2, 112); // 放在拱頂：底下就是釘子，壓下去會擋住球路
    c.scale(0.78, 0.78);
    c.fillStyle = bn.o >= 0 ? VS_SIDES[bn.o].col : '#2b1910';
    c.beginPath(); // 斜切的長條告示
    c.moveTo(-222, -36); c.lineTo(234, -36); c.lineTo(222, 36); c.lineTo(-234, 36); c.closePath(); c.fill();
    c.strokeStyle = '#e3bd62'; c.lineWidth = 3; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff8ea';
    const k = 1 + (1 - inT) * 0.6;
    c.save(); c.translate(0, bn.sub ? -10 : 0); c.scale(k, k);
    c.font = '900 34px "Noto Serif TC", serif'; c.fillText(bn.text, 0, 0); c.restore();
    if (bn.sub) { c.font = '900 17px "Noto Serif TC", serif'; c.fillStyle = '#ffe9a8'; c.fillText(bn.sub, 0, 21, 430); }
    c.restore();
  }

  function drawVersusPegOwners(c) {
    run.pegs.forEach(p => {
      if (p.owner == null || !isModPeg(p)) return;
      c.save();
      c.strokeStyle = VS_SIDES[p.owner].col;
      c.lineWidth = 3;
      c.globalAlpha = 0.85;
      c.beginPath();
      c.arc(p.x, p.y, p.r + 5, 0, Math.PI * 2);
      c.stroke();
      if (p.siege > 0) {
        c.globalAlpha = 1;
        c.lineWidth = 1.5;
        c.strokeStyle = INK;
        const need = vsEv('steal', VS_STEAL_HITS);
        for (let k = 0; k < need; k++) {
          const px = p.x + (k - (need - 1) / 2) * 9;
          const py = p.y + p.r + 12;
          c.fillStyle = k < p.siege ? VS_SIDES[1 - p.owner].col : '#f3e6cb';
          c.beginPath(); c.arc(px, py, 3.4, 0, Math.PI * 2); c.fill(); c.stroke();
        }
      }
      c.restore();
    });
  }

  function versusRoundEnd() {
    const vs = run.vs;
    if (vs.phase !== 'play') return;
    vs.phase = 'round';
    vs.charge.forEach(c => { c.on = false; c.pull = 0; });
    const [a, b] = vs.roundCash;
    let roundWinner = -1;
    if (a > b) roundWinner = 0; else if (b > a) roundWinner = 1;
    if (roundWinner >= 0) vs.wins[roundWinner] += 1;
    if (run.vsReview) {
      // 這回合結束時的盤面（零件會被奪走，所以每回合各存一份）
      (run.vsReview.boards || (run.vsReview.boards = []))[vs.round] = {
        pegs: run.pegs.map(p => ({ id: p.id, x: Math.round(p.x), y: Math.round(p.y), r: p.r, type: p.type, owner: p.owner, level: p.level || 1 })),
        cash: [a, b], win: roundWinner
      };
    }
    vs.round += 1;
    const decided = vs.wins[0] >= 2 || vs.wins[1] >= 2 || vs.round >= VS_ROUNDS;
    const rcLine = L(`本回合　紅 $${a}　：　藍 $${b}`, `今回　赤 $${a}　：　青 $${b}`, `This round  Red $${a} : Blue $${b}`);
    const totLine = L(`累計　紅 $${vs.cash[0]}　：　藍 $${vs.cash[1]}`, `累計　赤 $${vs.cash[0]}　：　青 $${vs.cash[1]}`, `Total  Red $${vs.cash[0]} : Blue $${vs.cash[1]}`);
    const winLine = L(`勝場　紅 ${vs.wins[0]}　：　藍 ${vs.wins[1]}`, `勝数　赤 ${vs.wins[0]}　：　青 ${vs.wins[1]}`, `Wins  Red ${vs.wins[0]} : Blue ${vs.wins[1]}`);
    const stealLine = L(`奪台　紅 ${vs.steals[0]}　：　藍 ${vs.steals[1]}`, `奪取　赤 ${vs.steals[0]}　：　青 ${vs.steals[1]}`, `Steals  Red ${vs.steals[0]} : Blue ${vs.steals[1]}`);
    if (decided) {
      vs.phase = 'over';
      const champ = vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : (vs.cash[0] > vs.cash[1] ? 0 : vs.cash[1] > vs.cash[0] ? 1 : -1);
      vs.modal = {
        win: champ,
        sealId: champ >= 0 ? vsCos(champ).seal : '',
        seal: champ >= 0 ? (() => { const it = vsCosItem('seal', vsCos(champ).seal); return L(it.zh, it.ja, it.en); })() : L('和局', '引分', 'DRAW'),
        title: champ >= 0 ? L(`${vsSideName(champ)}獲勝！`, `${vsSideName(champ)}の勝ち！`, `${vsSideName(champ)} wins!`) : L('平分秋色！', '引き分け！', "It's a draw!"),
        lines: [rcLine, winLine, totLine, stealLine],
        btn: L('再戰一局', 'もう一戦', 'Rematch'),
        act: 'rematch'
      };
      if (net && net.role === 'host') { vs.lids = [net.lid || null, net.peerLid || null]; setTimeout(ladderOnOver, 0); }
      if (vs.bot) {
        // 跟師傅對打只記勝場，不算排位、不給金錠
        if (!save.vsBotWins || typeof save.vsBotWins !== 'object') save.vsBotWins = {};
        if (champ === 1 - vs.bot.side) { save.vsBotWins[vs.bot.level] = (save.vsBotWins[vs.bot.level] || 0) + 1; persist(); }
        vsMatchRewards(false, champ === 1 - vs.bot.side); // 通行證點數
      }
    } else {
      const firstNext = roundWinner >= 0 ? 1 - roundWinner : vs.placeOrder[1];
      vs.nextFirst = firstNext;
      vs.modal = {
        win: roundWinner,
        seal: roundWinner >= 0 ? L('取勝', '取得', 'ROUND') : L('平手', '引分', 'TIE'),
        title: roundWinner >= 0
          ? L(`第 ${vs.round} 回合：${vsSideName(roundWinner)}勝`, `第${vs.round}回戦：${vsSideName(roundWinner)}の勝ち`, `Round ${vs.round}: ${vsSideName(roundWinner)}`)
          : L(`第 ${vs.round} 回合：平手`, `第${vs.round}回戦：引き分け`, `Round ${vs.round}: Tie`),
        lines: [rcLine, winLine, stealLine, L(`下回合先選秀，由${vsSideName(firstNext)}先挑、先佈陣。`, `次回はドラフト：${vsSideName(firstNext)}から指名・配置。`, `Next: draft — ${vsSideName(firstNext)} picks and places first.`)],
        btn: L('下一回合', '次の回戦', 'Next Round'),
        act: 'next'
      };
    }
    updatePlayHUD();
    renderVsModal(vs.modal);
    sfxRegionUnlock();
  }

  // 記分板：數字直接讀 run.vs（線上加入者也有同步），不靠房主傳來的文字
  function renderVsScore(md) {
    const vs = run.vs, usd = v => `$${Math.round(v).toLocaleString()}`;
    setWood(vsModal);
    vsModal.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    const long = vs.roundCash.some(v => usd(v).length > 5); // 兩邊同一種字級，贏家才不會反而比較小
    const side = o => `<div class="score-side s${o}${md.win === o ? ' win' : ''}"><b class="score-name">${escHtml(vsSideName(o))}</b>
      <span class="score-wins">${[0, 1].map(i => `<i${i < vs.wins[o] ? ' class="on"' : ''}></i>`).join('')}</span>
      <strong${long ? ' class="long"' : ''}>${usd(vs.roundCash[o])}</strong></div>`;
    const row = (label, f) => `<div class="score-row"><b>${f(0)}</b><span>${label}</span><b>${f(1)}</b></div>`;
    vsScoreEl.innerHTML = `<div class="score-sides">${side(0)}${side(1)}</div>`
      + (vs.round > 1 ? row(L('累計', '累計', 'Total'), o => usd(vs.cash[o])) : '')
      + row(L('奪台', '奪取', 'Steals'), o => vs.steals[o]);
    // 整場打完才蓋贏家的落款，蓋在兩邊中間，不擋數字
    vsBoard.classList.toggle('final', md.act !== 'next');
    const nf = vs.nextFirst;
    vsModalDesc.textContent = md.act === 'next' && nf >= 0 ? L(`下回合${vsSideName(nf)}先挑`, `次は${vsSideName(nf)}から指名`, `${vsSideName(nf)} picks first next`) : '';
  }
  function renderVsModal(md) {
    if (!md) { vsModal.classList.add('hidden'); return; }
    vsModalSeal.textContent = md.seal;
    const fancySeal = md.sealId && md.sealId !== 'win' && VS_COS.seal.some(x => x.id === md.sealId);
    const sealCls = `hanko-seal${md.sealId ? ` vs-seal seal-${fancySeal ? md.sealId : 'win'}` : ''}`;
    if (vsModalSeal.className !== sealCls || vsModalSeal.dataset.txt !== md.seal) {
      vsModalSeal.className = 'hanko-seal'; void vsModalSeal.offsetWidth; // 重新蓋一次章
      vsModalSeal.className = sealCls; vsModalSeal.dataset.txt = md.seal;
    }
    vsModalSeal.style.color = vsModalSeal.style.borderColor = (md.win >= 0 && !fancySeal) ? VS_SIDES[md.win].col : '';
    vsModalTitle.textContent = md.title;
    renderVsScore(md);
    vsModalNextBtn.textContent = md.btn;
    vsModalHomeBtn.textContent = L('離開', '退出', 'Leave');
    vsModalReviewBtn.textContent = L('覆盤', '振返り', 'Review');
    vsModalNextBtn.dataset.act = md.act;
    const canReview = md.act === 'rematch' && vsReviewReady();
    vsModalReviewBtn.classList.toggle('hidden', !canReview);
    vsModal.classList.remove('hidden');
  }

  function versusNextRound(firstPlacer) {
    const vs = run.vs;
    vs.modal = null;
    vsModal.classList.add('hidden');
    vs.roundCash = [0, 0];
    vs.drops = [vsRoundDrops(0, vs.round, vs.charms), vsRoundDrops(1, vs.round, vs.charms)];
    vs.charge.forEach(c => { c.on = false; c.pull = 0; c.dir = 1; });
    run.dropsLeft = vs.drops[0] + vs.drops[1];
    run.wave = vs.round;
    versusStartMarble(firstPlacer);
    assignLuckyPegs();
    updatePlayHUD();
  }

  // 選彈珠視窗
  const vsMarbleEl = document.getElementById('vsMarble');
  const vsMarbleTitle = document.getElementById('vsMarbleTitle');
  const vsMarbleDesc = document.getElementById('vsMarbleDesc');
  const vsMarbleGrid = document.getElementById('vsMarbleGrid');
  const vsMarbleOk = document.getElementById('vsMarbleOk');
  function vsMarbleChooser() {
    const vs = run.vs;
    if (net) return vs.marLock[net.side] ? -1 : net.side;
    if (vs.bot) { const me = 1 - vs.bot.side; return vs.marLock[me] ? -1 : me; }
    return !vs.marLock[0] ? 0 : (!vs.marLock[1] ? 1 : -1);
  }
  // 選珠、選秀時都看得到這回合的事件，才能照著挑
  function renderVsEventNote(el) {
    const note = el.querySelector('.vs-event-note');
    const ev = vsEvent();
    if (!note || !ev) return;
    note.innerHTML = `<small>${L('本回合', '今回', 'Round')}</small><strong>${L(ev.zh, ev.ja, ev.en)}</strong><span>${L(...ev.desc)}</span>`;
  }
  function renderVsMarble() {
    const vs = run.vs;
    if (vs.phase !== 'marble') { vsMarbleEl.classList.add('hidden'); return; }
    vsMarbleEl.classList.remove('hidden');
    const who = vsMarbleChooser();
    renderVsEventNote(vsMarbleEl);
    vsMarbleTitle.textContent = L(`第 ${vs.round + 1} 回合 · 選彈珠`, `第${vs.round + 1}回戦・玉選び`, `Round ${vs.round + 1} · Marble`);
    setWood(vsMarbleEl);
    vsMarbleEl.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    vsMarbleDesc.dataset.side = who;
    const rival = who >= 0 && vs.marLock[1 - who];
    vsMarbleDesc.textContent = who < 0 ? L('等對手選…', '相手を待っています…', 'Waiting for your rival…')
      : net ? L(`你是${vsSideName(who)}${rival ? '・對手選好了' : ''}`, `あなたは${vsSideName(who)}${rival ? '・相手は決定済み' : ''}`, `You are ${vsSideName(who)}${rival ? ' · rival is ready' : ''}`)
        : vs.bot ? L('對手看不到你選哪顆', '相手には見えません', "Your rival can't see this")
          : L(`輪到${vsSideName(who)}，${vsSideName(1 - who)}別偷看`, `${vsSideName(who)}の番。${vsSideName(1 - who)}は見ないで`, `${vsSideName(who)} picks. ${vsSideName(1 - who)}, no peeking!`);
    const pool = vsOwnedMarbles();
    if (who >= 0 && !pool.some(mo => mo.id === vsMarbleSel)) {
      vsMarbleSel = pool.some(mo => mo.id === save.equippedMarble) ? save.equippedMarble : pool[0].id;
    }
    vsMarbleGrid.innerHTML = '';
    pool.forEach(mo => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mbox-cell owned' + (vsMarbleSel === mo.id && who >= 0 ? ' sel' : '');
      btn.disabled = who < 0;
      btn.innerHTML = `<span class="mbox-well"><canvas width="174" height="174"></canvas><em>×${vsMarbleVal(mo.id).toFixed(2)}</em></span><b>${escHtml(T(mo, 'name'))}</b>`;
      btn.title = T(mo, 'hook');
      { const c = btn.querySelector('canvas').getContext('2d'); c.scale(174 / 102, 174 / 102); const so = who >= 0 && vs.souls[who][mo.id]; drawMarbleShowa(c, mo, 51, so ? 34 : 51, so ? 29 : 36); if (so) so.forEach((id, i) => { const x = 51 + (i - (so.length - 1) / 2) * 25; drawSoulRing(c, x, 86, 11); drawSoul(c, id, x, 85, 8, i); }); }
      btn.addEventListener('click', () => { vsMarbleSel = mo.id; run.vs.uiKey = ''; });
      vsMarbleGrid.appendChild(btn);
    });
    const sel = marbleById(vsMarbleSel);
    vsMarbleOk.classList.toggle('hidden', who < 0);
    vsMarbleOk.textContent = L('就用這顆', 'これで決定', 'Lock in');
    vsMarbleOk.style.background = who >= 0 ? VS_SIDES[who].col : '';
    vsMarbleOk.dataset.side = who;
    const info = vsMarbleEl.querySelector('.vs-marble-stat');
    info.classList.toggle('hidden', !sel || who < 0);
    if (sel && who >= 0) info.innerHTML = `<small>${escHtml(T(sel, 'name'))}</small>${marbleHook(sel)}`;
  }
  vsMarbleOk.addEventListener('click', () => {
    if (!run || !run.vs) return;
    const who = Number(vsMarbleOk.dataset.side);
    if (who < 0 || !vsMarbleSel) return;
    const id = vsMarbleSel;
    vsMarbleSel = null;
    vsInput(who, 'marble', { id });
    run.vs.uiKey = '';
  });

  // 選秀視窗
  const vsDraftEl = document.getElementById('vsDraft');
  const vsDraftTitle = document.getElementById('vsDraftTitle');
  const vsDraftDesc = document.getElementById('vsDraftDesc');
  const vsDraftPool = document.getElementById('vsDraftPool');
  // 選秀紙牌上的效果短語（比 PART_SHORT 更短，塞得進五欄）；沒列的是純數字，各語言通用
  const PART_TAG = {
    split: ['1→2玉', '1→2 balls'], magnet: ['引寄せ+$8', 'Pull +$8'], recycle: ['再発射', 'Reshoot'], gong: ['全体+15', 'All +15'],
    abacus: ['連鎖で増', 'Combo pay'], fan: ['吹き上げ', 'Updraft'], plank: ['流れ変え', 'Redirect'], torii: ['通過x1.45', 'Pass x1.45'],
    omikuji: ['くじ', 'Draw luck'], saisen: ['貯めて開箱', 'Save up'], dohyo: ['中央+5', 'Center +5'], lantern: ['灯して増', 'Heats up']
  };
  const partTag = pt => { const s = PART_TAG[pt.id]; return s ? L(pt.short, s[0], s[1]) : pt.short; };
  function renderVsDraft() {
    const vs = run.vs;
    const d = vs.draft;
    if (vs.phase !== 'draft' || !d) { vsDraftEl.classList.add('hidden'); return; }
    if (vsDraftEl.classList.contains('hidden')) applyDraftPeek();
    vsDraftEl.classList.remove('hidden');
    const picker = d.order[d.idx];
    renderVsEventNote(vsDraftEl);
    const canPick = net ? net.side === picker : !(vs.bot && vs.bot.side === picker);
    const solo = net || vs.bot;
    let run1 = 0;
    for (let i = d.idx; i < d.order.length && d.order[i] === picker; i++) run1 += 1;
    vsDraftTitle.textContent = L(`第 ${vs.round + 1} 回合選秀`, `第${vs.round + 1}回戦ドラフト`, `Round ${vs.round + 1} Draft`);
    setWood(vsDraftEl);
    vsDraftEl.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    vsDraftDesc.dataset.side = picker;
    vsDraftDesc.textContent = canPick
      ? L(`${solo ? '輪到你' : `輪到${vsSideName(picker)}`}・再挑 ${run1} 個`, `${solo ? 'あなた' : vsSideName(picker)}の番・あと${run1}個`, `${solo ? 'Your pick' : vsSideName(picker)} · ${run1} more`)
      : L(`等${vsSideName(picker)}挑…`, `${vsSideName(picker)}を待っています…`, `Waiting for ${vsSideName(picker)}…`);
    vsDraftPool.innerHTML = '';
    d.pool.forEach((slot, i) => {
      const pt = PARTS[slot.k];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vs-draft-item' + (slot.by >= 0 ? ` taken taken-${slot.by}` : '');
      btn.disabled = slot.by >= 0 || !canPick;
      btn.innerHTML = `<canvas width="192" height="192"></canvas><strong>${escHtml(T(pt, 'name'))}</strong><small>${escHtml(partTag(pt))}</small>${slot.by >= 0 ? `<em>${slot.by ? L('藍', '青', 'Blue') : L('紅', '赤', 'Red')}</em>` : ''}`;
      btn.title = T(pt, 'desc');
      { const c = btn.querySelector('canvas').getContext('2d'); c.scale(192 / 44, 192 / 44); drawShowaPeg(c, slot.k, 22, 22, 16, run.theme, 2, 0.3, false, 1); }
      btn.addEventListener('click', () => vsInput(picker, 'pick', { idx: i }));
      vsDraftPool.appendChild(btn);
    });
  }


  function updateVersusUI(force) {
    if (!run || !run.vs) return;
    const vs = run.vs;
    const key = [vs.phase, vs.placer, vs.marLock.join(), vsMarbleSel, vs.draft ? vs.draft.idx + ':' + vs.draft.pool.map(x => x.k + x.by).join() : '', vs.cash.join(), vs.roundCash.join(), vs.wins.join(), vs.drops.join(), vs.round, vs.event,
      vs.phase === 'play' ? run.pegs.map(p => p.type + p.owner).join() : ''].join('|');
    if (!force && key === vs.uiKey) return;
    vs.uiKey = key;
    [0, 1].forEach(o => {
      const panel = vsBar.querySelector(`[data-side="${o}"]`);
      if (!panel) return;
      const nameEl = panel.querySelector('.vs-side-top strong');
      if (nameEl) {
        nameEl.textContent = vsSideName(o);
        const th = vsTitleHtml(o);
        if (th) nameEl.insertAdjacentHTML('beforeend', th);
      }
      // 雙方帶的御守與等級，對手也看得到
      const slot = panel.querySelector('.vs-charm-slot');
      const chs = vsCharmList(vs.charms, o);
      const ck = chs.map(c => c.id).join(',');
      if (slot && slot.dataset.k !== ck) {
        slot.dataset.k = ck;
        slot.innerHTML = '';
        chs.forEach(c => slot.appendChild(charmBadgeEl(c.id, 22)));
      }
      panel.querySelector('.vs-cash').textContent = `$${vs.roundCash[o]}`;
      panel.querySelector('.vs-total').textContent = L(`累計 $${vs.cash[o]}`, `累計 $${vs.cash[o]}`, `Total $${vs.cash[o]}`);
      panel.querySelector('.vs-wins').textContent = '●'.repeat(vs.wins[o]) + '○'.repeat(Math.max(0, 2 - vs.wins[o]));
      { const bl = panel.querySelector('.vs-balls'); bl.innerHTML = '<i></i>'.repeat(Math.max(0, vs.drops[o])); bl.setAttribute('aria-label', L(`剩 ${vs.drops[o]} 顆`, `残り${vs.drops[o]}玉`, `${vs.drops[o]} balls left`)); }
      panel.classList.toggle('placing', vs.phase === 'place' && vs.placer === o);
      const btn = vsPlungerBtns[o];
      if (btn) {
        btn.classList.toggle('rival', !!((net && net.side !== o) || (vs.bot && vs.bot.side === o)));
        btn.querySelector('.vs-knob i').textContent = o ? L('藍', '青', 'B') : L('紅', '赤', 'R');
        btn.disabled = vs.phase !== 'play' || vs.drops[o] <= 0 || (net && net.side !== o) || (vs.bot && vs.bot.side === o);
        const sw = btn.querySelector('.vs-plunger-sweet');
        if (sw) {
          sw.classList.toggle('hidden', vs.phase !== 'play');
          if (vs.phase === 'play') {
            const pc = v => `${(Math.max(0, Math.min(1, v)) * 100).toFixed(1)}%`;
            const bands = vsAim(o).zones.filter(z => z.owner !== o).map(z => [z, VS_SIDES[1 - o].col]).concat(vsZones(o).map(z => [z, '#f0c030']));
            sw.style.background = bands.map(([z, col]) => `linear-gradient(90deg, transparent ${pc(z.c - z.half)}, ${col} ${pc(z.c - z.half)}, ${col} ${pc(z.c + z.half)}, transparent ${pc(z.c + z.half)})`).reverse().join(',') || 'none';
          }
        }
      }
    });
    stageShortTitle.textContent = stageTitle(run.stage).split(' · ').pop().replace(/^[IVXL]+\. /, '');
    gameView.dataset.vsPhase = vs.phase;
    waveVal.textContent = `${Math.min(vs.round + 1, VS_ROUNDS)}/${VS_ROUNDS}`;
    renderVsDraft();
    renderVsMarble();
    if (vs.phase === 'marble') {
      vsPhaseText.textContent = L('選彈珠', '玉選び', 'Pick marbles');
      vsReadyBtn.classList.add('hidden');
    } else if (vs.phase === 'draft') {
      vsPhaseText.textContent = L('挑零件', '部品選び', 'Draft');
      vsReadyBtn.classList.add('hidden');
    } else if (vs.phase === 'place' && (net ? vs.placer !== net.side : (vs.bot && vs.placer === vs.bot.side))) {
      vsPhaseText.textContent = L(`等${vsSideName(vs.placer)}擺…`, `${vsSideName(vs.placer)}の番…`, `${vsSideName(vs.placer)}…`);
      vsReadyBtn.classList.add('hidden');
    } else if (vs.phase === 'place') {
      vsPhaseText.textContent = L('擺進虛線圈', '点線の穴へ', 'Use dashed holes');
      vsReadyBtn.classList.remove('hidden');
      vsReadyBtn.textContent = L('擺好了', '配置完了', 'Ready');
      vsReadyBtn.style.background = VS_SIDES[vs.placer].col;
    } else {
      vsPhaseText.textContent = vs.phase === 'play' ? L('金色區放開', '金色で放す', 'Release in gold') + (!net && !vs.bot && matchMedia('(hover: hover)').matches ? L(' 紅F 藍J', ' 赤F 青J', ' F / J') : '') : L('結算中', '精算中', 'Scoring');
      vsReadyBtn.classList.add('hidden');
    }
  }

  vsReadyBtn.addEventListener('click', () => { if (run && run.vs) vsInput(run.vs.placer, 'ready'); });
  vsModalNextBtn.addEventListener('click', () => {
    if (!run || !run.vs) return;
    vsInput(vsMySide(run.vs.placer), vsModalNextBtn.dataset.act || 'next');
  });
  vsPlungerBtns.forEach((btn, o) => {
    if (!btn) return;
    btn.addEventListener('pointerdown', e => { e.preventDefault(); vsInput(o, 'chargeStart'); });
    const end = () => { if (run && run.vs && run.vs.charge[o].on) vsInput(o, 'chargeEnd'); };
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('pointercancel', end);
  });
  vsModalHomeBtn.addEventListener('click', () => {
    vsModal.classList.add('hidden');
    vsReviewEl && vsReviewEl.classList.add('hidden');
    backToHubBtn.click();
  });
  vsModalReviewBtn.addEventListener('click', () => openVsReview());

  // ---- 覆盤：整場的路徑、撞釘熱點、每一拉的評價與教練提示 ----
  // 付費後可改成會員功能：把這裡改成看擁有權
  function vsPerkUnlocked(id) { return id === 'review'; }
  function vsReviewReady() {
    const rv = run && run.vsReview;
    return !!(vsPerkUnlocked('review') && rv && rv.shots.length && rv.boards && rv.boards.length);
  }
  let vsReviewEl = null;
  function vsReviewStats(rv, o) {
    const sh = rv.shots.filter(x => x.o === o);
    const miss = sh.filter(x => x.grade === 'miss');
    return { total: sh.length, per: sh.filter(x => x.grade === 'perfect').length, miss: miss.length, early: miss.filter(x => x.sweet != null && x.pwr < x.sweet).length, blind: miss.filter(x => x.sweet == null).length };
  }
  // 先挑拉桿瞄得到的洞，再看自己的珠常撞、對手少撞（跟強的師傅挑位置用同一條規則）
  function vsReviewSpots(rv, me) {
    const board = rv.boards[rv.boards.length - 1];
    const sum = {};
    rv.heat.forEach(hr => { for (const id in hr || {}) sum[id] = (sum[id] || 0) + hr[id][me] - 0.8 * hr[id][1 - me]; });
    const holes = vsAim(me).holes;
    const top = Math.max(1, ...Object.values(sum));
    const score = p => (sum[p.id] || 0) / top * 6 + (holes.includes(p.id) ? VS_BOT_AIM_W : 0);
    return board.pegs.filter(p => p.type !== 'pin' && score(p) > 0).sort((x, y) => score(y) - score(x)).slice(0, 3);
  }
  // 勝負解析：輸了看輸掉的回合、贏了看贏的回合，把錢拆成三項，差最多的那項就是關鍵
  function vsReviewAnalyze(rv, me, champ) {
    const op = 1 - me;
    const want = champ < 0 ? null : champ;
    let rounds = rv.boards.map((_, i) => i).filter(i => want == null || rv.boards[i].win === want);
    if (!rounds.length) rounds = rv.boards.map((_, i) => i);
    const part = o => {
      const t = { pocket: 0, toll: 0, hits: 0, total: 0 };
      rounds.forEach(i => {
        const m = (rv.money[i] || [])[o] || { pocket: 0, tollIn: 0, tollOut: 0 };
        const cash = rv.boards[i].cash[o];
        t.pocket += m.pocket;
        t.toll += m.tollIn - m.tollOut;
        t.hits += cash - m.pocket - m.tollIn + m.tollOut;
        t.total += cash;
      });
      return t;
    };
    const a = part(me), b = part(op);
    const diffs = ['pocket', 'hits', 'toll'].map(k => ({ k, d: a[k] - b[k] }));
    diffs.sort((x, y) => (champ === me ? y.d - x.d : x.d - y.d));
    return { rounds, a, b, key: diffs[0], spots: vsReviewSpots(rv, me), mine: vsReviewStats(rv, me), theirs: vsReviewStats(rv, op) };
  }
  // 覆盤用的對戰機台外框：不看全域 cabL（覆盤開著時機台可能已切回單人版面），直接用對戰的尺寸
  function traceVsReviewArch(c) {
    const l = VS_MIRROR - (W - 21), dl = VS_MIRROR - (W - 155);
    c.beginPath();
    c.moveTo(l, H - 21);
    c.lineTo(l, 155);
    c.arc(dl, 155, 134, Math.PI, Math.PI * 1.5);
    c.lineTo(W - 155, 21);
    c.arc(W - 155, 155, 134, -Math.PI * 0.5, 0);
    c.lineTo(W - 21, H - 21);
    c.closePath();
  }
  // 盤面骨架：兩側發射道隔板、三角橡膠、這張台的導軌、底下五個袋子
  function drawVsReviewFrame(c) {
    const lx = VS_MIRROR - CHUTE_X; // 紅方發射道隔板 x=22
    c.lineCap = 'round';
    [[lx, lx + 10], [CHUTE_X, CHUTE_X - 10]].forEach(([x, fx]) => {
      c.strokeStyle = '#2b1b12'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(x, 145); c.lineTo(x, H - 22); c.stroke();
      c.strokeStyle = '#c9973b'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x, 145); c.lineTo(x, H - 22); c.stroke();
      c.strokeStyle = '#a82b24'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(x, 145); c.lineTo(fx, 72); c.stroke();
    });
    c.fillStyle = '#d9c39a';
    c.strokeStyle = '#2b1b12';
    c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(22, 340); c.lineTo(50, 405); c.lineTo(22, 470); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(CHUTE_X, 340); c.lineTo(CHUTE_X - 28, 405); c.lineTo(CHUTE_X, 470); c.closePath(); c.fill(); c.stroke();
    const st = run && run.stage;
    if (st && st.walls) {
      st.walls.forEach(([x1, y1, x2, y2]) => {
        c.strokeStyle = '#2b1b12'; c.lineWidth = 10;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        c.strokeStyle = '#d9c39a'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      });
    }
    const slotW = (CHUTE_X - 22) / 5;
    const slots = st && st.slots ? st.slots : [2, 3, 13, 3, 2];
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    slots.forEach((mult, idx) => {
      const px = 22 + idx * slotW + 12, py = H - 62, pw = slotW - 24, ph = 36;
      c.fillStyle = idx === 2 ? '#a82b24' : '#2b1b12';
      c.fillRect(px, py, pw, ph);
      c.fillStyle = '#fff8ea';
      c.font = '900 17px "Noto Serif TC", serif';
      c.fillText(idx === 2 ? `${L('大當', '大当', 'JP')} x${mult}` : `x${mult}`, px + pw / 2, py + ph / 2 + 1);
      if (idx > 0) {
        const dx = 22 + idx * slotW;
        c.fillStyle = '#d9c39a';
        c.strokeStyle = '#2b1b12';
        c.lineWidth = 2;
        c.fillRect(dx - 4, H - 92, 8, 70);
        c.strokeRect(dx - 4, H - 92, 8, 70);
      }
    });
    c.lineCap = 'butt';
  }
  // 建議洞位的記號：覆盤小圖和下一場佈陣時的盤面共用
  function drawVsSpot(c, x, y, n, r) {
    c.save();
    c.lineWidth = 7; c.strokeStyle = '#2b1b12';
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 4; c.strokeStyle = '#f0c030'; c.stroke();
    c.fillStyle = '#a82b24'; c.beginPath(); c.arc(x + r * 0.8, y - r * 0.8, Math.max(12, r * 0.6), 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff8ea'; c.font = `900 ${Math.round(Math.max(17, r * 0.85))}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(n), x + r * 0.8, y - r * 0.8 + 1);
    c.restore();
  }
  function drawVsReview(cv, rv, spots) {
    const c = cv.getContext('2d');
    // 對戰機台往左加寬 VS_PAD（紅方發射道在 x<22）
    const VW = W + VS_PAD;
    const sc = cv.width / VW;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(sc, 0, 0, sc, VS_PAD * sc, 0);
    c.save();
    traceVsReviewArch(c);
    c.clip();
    c.fillStyle = '#f3e6cb';
    c.fillRect(-VS_PAD, 0, VW, H);
    drawVsReviewFrame(c);
    rv.boards[rv.boards.length - 1].pegs.forEach(p => {
      c.beginPath(); c.arc(p.x, p.y, p.type === 'pin' ? 4 : 7, 0, Math.PI * 2);
      c.fillStyle = p.type === 'pin' ? '#8a6a46' : '#cdb07a';
      c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#2b1b12'; c.stroke();
    });
    spots.forEach((p, i) => drawVsSpot(c, p.x, p.y, i + 1, 40)); // 小圖上也要看得到號碼
    c.restore();
    c.strokeStyle = '#c9973b';
    c.lineWidth = 5;
    traceVsReviewArch(c);
    c.stroke();
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  // 佈陣時把上一場覆盤的建議洞位標在盤面上
  function drawVsHint(c) {
    const h = run.vsHint;
    if (!h || run.vs.phase !== 'place' || run.vs.placer !== h.side) return;
    h.ids.forEach((id, i) => {
      const p = run.pegs.find(q => q.id === id);
      if (p && !isModPeg(p)) drawVsSpot(c, p.x, p.y, i + 1, 20 + Math.sin(performance.now() / 220) * 2);
    });
  }
  function renderVsReview() {
    const rv = run && run.vsReview;
    if (!vsReviewEl || !rv || !rv.boards) return;
    const me = vsMySide(0);
    const op = 1 - me;
    const champ = run.vs.modal ? run.vs.modal.win : -1;
    const z = vsReviewAnalyze(rv, me, champ);
    const solo = !!(net || run.vs.bot);
    const meName = solo ? L('你', 'あなた', 'You') : vsSideName(me);
    const opName = vsSideName(op);
    const NAMES = { pocket: L('彈珠落袋', '入賞', 'Pockets'), hits: L('撞釘與零件', '釘と部品', 'Pegs & parts'), toll: L('過路費', '通行料', 'Tolls') };
    const money = v => `${v < 0 ? '-' : ''}$${Math.abs(Math.round(v)).toLocaleString()}`;
    const gap = Math.abs(Math.round(z.key.d));
    const won = champ === me;
    const head = champ < 0 ? L(`平手，差最多的是：${NAMES[z.key.k]}`, `引き分け。最大の差：${NAMES[z.key.k]}`, `Draw. Biggest gap: ${NAMES[z.key.k]}`)
      : won ? L(`${meName}贏在：${NAMES[z.key.k]}`, `${meName}の勝因：${NAMES[z.key.k]}`, `${meName} won on: ${NAMES[z.key.k]}`)
        : L(`${meName}輸在：${NAMES[z.key.k]}`, `${meName}の敗因：${NAMES[z.key.k]}`, `${meName} lost on: ${NAMES[z.key.k]}`);
    const list = z.rounds.map(i => i + 1).join(L('、', '・', ', '));
    const sub = L(`第 ${list} 回合・${z.key.d >= 0 ? '多賺' : '少賺'} $${gap}`, `第${list}回戦・$${gap} ${z.key.d >= 0 ? '多い' : '少ない'}`, `Round ${list} · $${gap} ${z.key.d >= 0 ? 'ahead' : 'behind'}`);
    // 拔河條：中間是項目，左邊自己、右邊對手，紅藍照各自的顏色
    const row = (label, a, b, f, cls) => {
      const lo = Math.min(a, b, 0), sum = a + b - 2 * lo, pa = sum > 0 ? (a - lo) / sum * 100 : 50;
      return `<div class="rv-row ${cls || ''}"><div><b style="color:${VS_SIDES[me].col}">${f(a)}</b><span>${label}</span><b style="color:${VS_SIDES[op].col}">${f(b)}</b></div><i style="background:linear-gradient(90deg, ${VS_SIDES[me].col} ${pa}%, ${VS_SIDES[op].col} ${pa}%)"></i></div>`;
    };
    // 建議只給一條，挑跟關鍵有關、而且下一場做得到的
    const pct = x => Math.round((x.per / Math.max(1, x.total)) * 100);
    const aim = z.mine.early * 2 >= z.mine.miss - z.mine.blind ? L('多半放太早，再多拉一點', '早く放しがち。もう少し引く', 'you mostly release too early') : L('多半放太晚，早一點放', '遅く放しがち。早めに放す', 'you mostly release too late');
    const wild = z.mine.miss - z.mine.blind;
    const blind = z.mine.blind * 3 >= z.mine.total && z.spots.length;
    const lever = !blind && wild * 3 >= z.mine.total && (z.key.k === 'pocket' || !z.spots.length);
    const tip = blind
      ? L(`${z.mine.blind} 發沒東西可瞄。零件先放這 ${z.spots.length} 個洞。`, `${z.mine.blind}発は狙う部品がなかった。次はこの${z.spots.length}つの穴に置くとゾーンが出ます。`, `${z.mine.blind} shots had no part to aim at. Use these ${z.spots.length} holes to get gold zones.`)
      : lever
      ? L(`${wild} 次沒拉進金色區，${aim}。`, `${wild}回ゾーンを外した。${aim}。`, `${wild} pulls missed the gold zone: ${aim}.`)
      : z.spots.length ? L(`零件先放這 ${z.spots.length} 個洞，你常撞到，對手少碰到。`, `部品はこの${z.spots.length}つの穴へ。あなたの玉がよく通る場所です。`, `Place parts in these ${z.spots.length} holes: your balls pass here most, your rival's less.`)
        : L('這場主要是落袋運氣。', '今回は入賞の運の差です。', 'This one mostly came down to pocket luck.');
    vsReviewEl.querySelector('.vs-rv-body').innerHTML = `
      <p class="rv-head${won ? ' won' : ''}">${escHtml(head)}</p><p class="rv-sub">${sub}</p>
      <div class="rv-names"><b style="background:${VS_SIDES[me].col}">${escHtml(meName)}</b><b style="background:${VS_SIDES[op].col}">${escHtml(opName)}</b></div>
      ${['pocket', 'hits', 'toll'].map(k => row(NAMES[k], z.a[k], z.b[k], money, k === z.key.k ? 'key' : '')).join('')}
      ${row(L('拉桿正中', 'ど真ん中', 'Perfect pulls'), pct(z.mine), pct(z.theirs), v => `${v}%`)}
      <div class="rv-tip${z.spots.length ? '' : ' solo'}">${z.spots.length ? `<canvas width="${W + VS_PAD}" height="${H}"></canvas>` : ''}<div><b>${L('下一場', '次の一戦', 'Next match')}</b><p>${tip}</p></div></div>`;
    const cv = vsReviewEl.querySelector('canvas');
    if (cv && z.spots.length) drawVsReview(cv, rv, z.spots);
    vsReviewEl.hint = z.spots.length ? { stage: run.stage.id, side: me, ids: z.spots.map(p => p.id) } : null;
  }
  function openVsReview() {
    if (!vsReviewReady()) return;
    if (!vsReviewEl) {
      vsReviewEl = document.createElement('div');
      vsReviewEl.className = 'modal show-modal vs-review-modal';
      vsReviewEl.innerHTML = '<div class="show-tray fit"><h2 class="draft-sign"></h2><div class="show-paper vs-rv-body"></div><div class="show-actions"><button class="show-btn ghost vs-rv-back" type="button" data-esc></button><button class="show-btn vs-rv-again" type="button"></button></div></div>';
      setWood(vsReviewEl);
      vsModal.parentNode.appendChild(vsReviewEl);
      const closeReview = () => { vsReviewEl.classList.add('hidden'); vsModal.classList.remove('hidden'); };
      vsReviewEl.querySelector('.vs-rv-back').addEventListener('click', closeReview);
      vsReviewEl.querySelector('.vs-rv-again').addEventListener('click', () => {
        if (!run || !run.vs) return;
        vsHintNext = vsReviewEl.hint;
        vsReviewEl.classList.add('hidden');
        vsInput(vsMySide(run.vs.placer), 'rematch');
      });
    }
    vsReviewEl.querySelector('h2').textContent = L('勝負關鍵', '勝負の分かれ目', 'What Decided It');
    vsReviewEl.querySelector('.vs-rv-again').textContent = L('照這樣再戰', 'これで再戦', 'Rematch');
    vsReviewEl.querySelector('.vs-rv-back').textContent = L('返回', '戻る', 'Back');
    renderVsReview();
    vsModal.classList.add('hidden');
    vsReviewEl.classList.remove('hidden');
  }
  // ---- 對戰外觀鋪 ----
  // 2026-12-13 使用者指示：從彈窗改成商店底下的一頁，跟齒輪改造、彈珠收藏、兌換所並列
  let vsShopEl = null;
  function vsShopOpen() { return !!vsShopEl && vsShopEl.isConnected && !hubView.classList.contains('hidden'); }
  function openVsShop() { activeTab = 'shop'; shopView = 'cosmetics'; renderHub(); }
  // ===== 對戰外觀（2026-12-15 重做）：暖簾選種類、舞台試演、下面一盤貨挑款式 =====
  let lookCat = 'crest';
  const lookSel = {}; // 各種類目前點著看的那一款；沒點過就看身上裝的
  function mountVsShop() {
    vsCosEnsure();
    if (!vsShopEl) {
      vsShopEl = document.createElement('section');
      vsShopEl.className = 'look full-span-card';
      vsShopEl.innerHTML = '<div class="look-noren"></div><div class="look-stage"></div><div class="look-bar"></div><div class="look-tray"></div>';
    }
    hubContent.appendChild(vsShopEl);
    renderVsShop();
  }
  let vsShopPrevs = [];
  let vsShopRaf = 0;
  // 珠紋與拖尾的動態預覽：w、h 是設計座標，畫布大小決定放大倍率
  function vsShopTick() {
    vsShopRaf = 0;
    if (!vsShopOpen()) return;
    const t = performance.now() / 1000;
    vsShopPrevs.forEach(({ cv, cat, id, w, h }) => {
      const pc = cv.getContext('2d'), k = cv.width / w;
      pc.setTransform(k, 0, 0, k, 0, 0);
      pc.clearRect(0, 0, w, h);
      if (cat === 'crest') {
        drawMarbleShowa(pc, MARBLES[0], w / 2, h / 2, 13);
        drawVsOwnerRing(pc, 0, w / 2, h / 2, 13);
        drawVsCrest(pc, id, w / 2, h / 2, 13);
      } else {
        const pos = tt => ({ x: w / 2 + (w / 2 - 12) * Math.cos(tt * 2.1), y: h / 2 + (h / 2 - 10) * Math.sin(tt * 4.2) });
        const fake = { owner: 0, r: 6, trail: Array.from({ length: 10 }, (_, i) => pos(t - (9 - i) * 0.05)) };
        drawVsTrail(pc, fake, id);
        const p = pos(t);
        drawMarbleShowa(pc, MARBLES[0], p.x, p.y, 6);
      }
    });
    vsShopRaf = requestAnimationFrame(vsShopTick);
  }
  function lookCanvas(cat, id, w, h, k) {
    const cv = document.createElement('canvas');
    cv.width = w * k; cv.height = h * k;
    vsShopPrevs.push({ cv, cat, id, w, h });
    return cv;
  }
  // 買不到的款式：怎麼拿到
  function lookHow(it) {
    if (it.region != null) return L(`制霸「${regionShort(it.region)}」3 關送`, `「${regionShort(it.region)}」3台制覇で進呈`, `Clear all 3 in ${regionShort(it.region)}`);
    if (it.starter) return L('新手包送', '初心者パックで進呈', 'In the Starter Pack');
    if (it.week) return it.week === 1 ? L('本週名台第 1 名送', '今週の名台 1位で進呈', 'Finish #1 on the Weekly Table') : L(`本週名台前 ${it.week} 名送`, `今週の名台 ${it.week}位以内で進呈`, `Finish top ${it.week} on the Weekly Table`);
    if (it.pass) return L('本月付費線滿階送', '今月のパス有料ライン最終段', 'Paid pass, final tier');
    if (it.ach) return `${vsAchText(it.ach)}（${Math.min(vsAchProgress(it.ach.k), it.ach.n)}/${it.ach.n}）`;
    if (it.rank != null) { const rt = LADDER_TIERS[it.rank]; return L(`升上「${rt.zh}」送`, `「${rt.ja}」昇格で進呈`, `Reach ${rt.en}`); }
    return '';
  }
  function renderVsShop() {
    const el = vsShopEl, $ = s => el.querySelector(s);
    walletRefresh(() => { if (vsShopOpen()) renderVsShop(); });
    updateHubKoban();
    vsShopPrevs = [];
    el.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    const cat = lookCat, base = VS_COS[cat][0].id, eq = save.vsCos.equip;
    const sel = vsCosItem(cat, lookSel[cat] || eq[0][cat]), owned = vsCosOwned(cat, sel.id);
    const coin = `<i class="pu ${walletOn() ? 'koban' : 'ingot'}"></i>`;

    const names = { crest: L('珠紋', '玉紋', 'Crest'), trail: L('拖尾', '軌跡', 'Trail'), seal: L('落款', '落款', 'Seal'), title: L('頭銜', '称号', 'Title') };
    const noren = $('.look-noren');
    noren.innerHTML = '';
    VS_COS_CATS.forEach(k => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = names[k]; b.className = k === cat ? 'on' : '';
      b.setAttribute('aria-pressed', String(k === cat));
      b.addEventListener('click', () => { lookCat = k; sfxWoodThud(); renderVsShop(); });
      noren.appendChild(b);
    });

    // 舞台：珠紋放大轉光環、拖尾滿場飛、落款蓋在紙上、頭銜掛上名牌
    const stage = $('.look-stage');
    stage.innerHTML = ''; stage.className = `look-stage at-${cat}`;
    const sealHtml = it => `<span class="hanko-seal vs-seal seal-${it.id}">${escHtml(L(it.zh, it.ja, it.en))}</span>`;
    if (cat === 'crest' || cat === 'trail') stage.appendChild(lookCanvas(cat, sel.id, 120, 50, 8));
    else if (cat === 'seal') {
      stage.innerHTML = `<button type="button" class="look-paper" aria-label="${L('再蓋一次', 'もう一度押す', 'Stamp again')}">${sealHtml(sel)}</button>`;
      stage.firstChild.addEventListener('click', () => { stage.firstChild.innerHTML = sealHtml(sel); sfxWoodThud(); });
    } else stage.innerHTML = `<span class="look-plate">${vsTitleHtmlOf(sel)}<b>${escHtml(ladderName())}</b></span>`;

    // 名字＋一顆主按鈕
    const bar = $('.look-bar');
    const pitch = { crest: L('印在你的珠子上', '玉に入る紋', 'Shown on your marble'), trail: L('珠子飛過的軌跡', '玉が残す軌跡', 'Follows your marble'), seal: L('贏了蓋在結算上', '勝つと結果に押される', 'Stamped when you win'), title: L('掛在名字前面', '名前の前に付く', 'Shown before your name') };
    const buyable = !owned && sel.price != null;
    bar.innerHTML = `<div class="look-name"><strong>${escHtml(L(sel.zh, sel.ja, sel.en))}</strong><span>${escHtml(owned || buyable ? pitch[cat] : lookHow(sel))}</span></div>`;
    const btn = (html, cls, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `show-btn ${cls}`; b.innerHTML = html;
      if (fn) b.addEventListener('click', fn); else b.disabled = true;
      bar.appendChild(b);
      return b;
    };
    if (buyable) {
      const lack = sel.price - walletGold();
      if (lack > 0) btn(`${L('還差', 'あと', 'Need')}<span class="cost">${coin}${lack.toLocaleString()}</span>`, 'ghost', () => { shopView = 'store'; renderHub(); hubContent.scrollTop = 0; });
      else {
        const b = btn(`${L('買下', '購入', 'Buy')}<span class="cost">${coin}${sel.price.toLocaleString()}</span>`, '', () => {
          if (walletOn()) {
            b.disabled = true;
            walletDo('sp_buy', { p_item: `${cat}:${sel.id}` }, () => { save.vsCos.equip[0][cat] = sel.id; persist(); sfxChinJara(); }).then(() => renderVsShop());
            return;
          }
          if (save.gems < sel.price || vsCosOwned(cat, sel.id)) return;
          save.gems -= sel.price;
          save.vsCos.owned.push(`${cat}:${sel.id}`);
          save.vsCos.equip[0][cat] = sel.id;
          persist(); sfxChinJara(); renderHub();
        });
      }
    } else if (owned) {
      // 再按一次就拿下（換回預設款）；「2P」是同一台手機雙人對戰時藍方用的
      [1, 0].forEach(i => {
        const on = eq[i][cat] === sel.id, isBase = sel.id === base;
        if (i && isBase && on) return; // 藍方本來就是預設款，不必給按鈕
        const txt = i ? '2P' : on ? (isBase ? L('使用中', '使用中', 'In use') : L('拿下', '外す', 'Remove')) : L('換上', '使う', 'Use');
        const b = btn(txt, `${i ? 'two' : ''} ${on ? (i ? 'lit' : 'worn') : i ? 'ghost' : ''}`, on && isBase ? null : () => {
          eq[i][cat] = on ? base : sel.id;
          persist(); sfxWoodThud();
          if (i) { const now = vsCosItem(cat, eq[1][cat]); walletToast(L(`同機雙人時，藍方用「${now.zh}」`, `一台で二人対戦：青側は「${now.ja}」`, `Same-device match: Blue uses ${now.en}`)); }
          renderVsShop();
        });
        if (i) b.setAttribute('aria-label', L('同機雙人時給藍方用', '二人対戦の青側で使う', 'Use for Blue in same-device matches'));
        b.setAttribute('aria-pressed', String(on));
      });
    } else bar.insertAdjacentHTML('beforeend', `<span class="look-lock">${uiIcon('lock')}</span>`);

    // 貨盤
    const tray = $('.look-tray');
    tray.className = `look-tray of-${cat}`; tray.innerHTML = '';
    VS_COS[cat].forEach(it => {
      const own = vsCosOwned(cat, it.id), on = eq[0][cat] === it.id;
      if (it.pass && !own && it.pass !== passSeason().m) return; // 通行證頭銜：沒拿到的只列當月那一款
      if (it.region != null && !own && it.region !== nextRegionTarget()) return; // 制霸頭銜：沒拿到的只列下一個要打的地區
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `look-cell${it.id === sel.id ? ' sel' : ''}${on ? ' on' : ''}${own ? ' own' : ''}`;
      b.setAttribute('aria-label', L(it.zh, it.ja, it.en));
      const pic = document.createElement('span');
      pic.className = 'look-pic';
      if (cat === 'crest') pic.appendChild(lookCanvas(cat, it.id, 46, 46, 4));
      else if (cat === 'trail') pic.appendChild(lookCanvas(cat, it.id, 52, 38, 5));
      else if (cat === 'seal') pic.innerHTML = sealHtml(it);
      else pic.innerHTML = vsTitleHtmlOf(it) || `<em class="look-none">${escHtml(L(it.zh, it.ja, it.en))}</em>`;
      b.appendChild(pic);
      b.insertAdjacentHTML('beforeend', `<u>${on ? L('使用中', '使用中', 'In use') : own ? L('已有', '所持', 'Owned') : it.price != null ? `${coin}${it.price.toLocaleString()}` : uiIcon('lock')}</u>`);
      b.addEventListener('click', () => { lookSel[cat] = it.id; renderVsShop(); });
      tray.appendChild(b);
    });
    if (walletOn() && walletTest()) {
      const tg = document.createElement('button');
      tg.type = 'button'; tg.className = 'show-btn ghost look-test';
      tg.textContent = L('試玩期間：領 1,000 御用金', '試遊期間：御用金 1,000 を受け取る', 'Test period: get 1,000 Koban');
      tg.addEventListener('click', () => walletDo('sp_test_gold', null, () => { sfxChinJara(); renderVsShop(); }));
      tray.appendChild(tg);
    }
    if (!vsShopRaf) vsShopRaf = requestAnimationFrame(vsShopTick);
  }
  // ===================== 對戰區塊結束 =====================

  // ===================== 線上即時對戰（NET） =====================
  // 架構：開房者＝房主＝紅方，負責跑物理與規則；加入者＝藍方，只把 vsInput 動作送給房主。
  // 房主每秒約 15 次廣播盤面快照，加入者用速度外插補順畫面。
  // 連線：Supabase Realtime 廣播頻道（直接走 WebSocket，不載入套件）；
  // 開發測試可在網址加 ?netdev=1，改用同一瀏覽器的分頁互連（BroadcastChannel）。
  const NET_CFG = window.SHOWA_NET || {};
  const NET_SNAP_MS = 66;
  const NET_TIMEOUT_MS = 10000;
  const netDev = /[?&]netdev=1/.test(location.search);
  let net = null;
  let netNid = 0;
  const netModal = document.getElementById('netModal');
  const netTitle = document.getElementById('netTitle');
  const netDesc = document.getElementById('netDesc');
  const netJoinRow = document.getElementById('netJoinRow');
  const netCodeInput = document.getElementById('netCodeInput');
  const netDoor = document.getElementById('netDoor');
  const netDoorCap = document.getElementById('netDoorCap');
  const netJoinBtn = document.getElementById('netJoinBtn');
  const netHostBtn = document.getElementById('netHostBtn');
  const netCloseBtn = document.getElementById('netCloseBtn');

  function netHasServer() { return !!(NET_CFG.supabaseUrl && NET_CFG.anonKey); }
  function netAvailable() { return netHasServer() || netDev; }

  function makeTransport(code, onMsg, onStatus) {
    if (!netHasServer()) {
      const bc = new BroadcastChannel(`showa-vs-${code}`);
      const id = Math.random().toString(36).slice(2);
      bc.onmessage = e => { if (e.data && e.data.from !== id) onMsg(e.data.m); };
      setTimeout(() => onStatus('open'), 0);
      return { send: m => bc.postMessage({ from: id, m }), close: () => bc.close(), up: () => true };
    }
    // Supabase Realtime（Phoenix v1 JSON 協定）
    const wsUrl = `${NET_CFG.supabaseUrl.replace(/^http/, 'ws').replace(/\/$/, '')}/realtime/v1/websocket?apikey=${encodeURIComponent(NET_CFG.anonKey)}&vsn=1.0.0`;
    const topic = `realtime:showa-vs-${code}`;
    let ref = 1;
    let joined = false;
    let closed = false;
    let hb = null;
    const queue = [];
    const ws = new WebSocket(wsUrl);
    const raw = (t, event, payload) => {
      if (ws.readyState !== 1) return;
      const msg = { topic: t, event, payload, ref: String(++ref) };
      if (t === topic) msg.join_ref = '1';
      ws.send(JSON.stringify(msg));
    };
    const send = m => {
      if (!joined) { if (queue.length < 20) queue.push(m); return; }
      raw(topic, 'broadcast', { type: 'broadcast', event: 'm', payload: m });
    };
    ws.onopen = () => {
      ws.send(JSON.stringify({
        topic, event: 'phx_join', ref: '1', join_ref: '1',
        payload: Object.assign({ config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }, /^eyJ/.test(NET_CFG.anonKey) ? { access_token: NET_CFG.anonKey } : {})
      }));
      hb = setInterval(() => raw('phoenix', 'heartbeat', {}), 25000);
    };
    ws.onmessage = e => {
      let msg;
      try { msg = JSON.parse(e.data); } catch (_) { return; }
      if (!msg || msg.topic !== topic) return;
      if (msg.event === 'phx_reply' && msg.ref === '1') {
        if (msg.payload && msg.payload.status === 'ok') {
          joined = true;
          onStatus('open');
          queue.splice(0).forEach(send);
        } else onStatus('error');
      } else if (msg.event === 'broadcast' && msg.payload) {
        onMsg(msg.payload.payload);
      } else if (msg.event === 'phx_error' || msg.event === 'phx_close') {
        onStatus('error');
      }
    };
    ws.onerror = () => onStatus('error');
    ws.onclose = () => { clearInterval(hb); if (!closed) onStatus('closed'); };
    return { send, close: () => { closed = true; clearInterval(hb); try { ws.close(); } catch (_) {} }, up: () => joined && !closed && ws.readyState === 1 };
  }

  function netSend(m) { if (net && net.tr) net.tr.send(m); }
  function netMyCos() { vsCosEnsure(); return save.vsCos.equip[0]; }

  // 門牌上的四格數字；真正的輸入框透明疊在上面
  function paintNetDigits() {
    const v = String(netCodeInput.value || '').replace(/\D/g, '').slice(0, 4);
    if (netCodeInput.value !== v) netCodeInput.value = v;
    netDoor.querySelectorAll('.door-digits i').forEach((el, i) => {
      el.textContent = v[i] || '';
      el.classList.toggle('next', i === v.length);
    });
    netJoinBtn.disabled = v.length < 4;
  }
  function netShow(state, extra = {}) {
    netModal.classList.remove('hidden');
    setWood(netModal);
    netModal.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    const menu = state === 'menu';
    netDoor.classList.toggle('hidden', state === 'msg');
    netDoor.classList.toggle('ask', menu);
    netJoinRow.classList.toggle('hidden', !menu);
    netHostBtn.classList.toggle('hidden', !menu);
    netCodeInput.disabled = !menu;
    if (menu) netCodeInput.value = ''; else if (extra.code) netCodeInput.value = extra.code;
    paintNetDigits();
    netDoorCap.textContent = menu ? L('朋友的房號', '友達の部屋番号', "Friend's room") : L('房號', '部屋番号', 'Room');
    netJoinBtn.textContent = L('加入', '参加', 'Join');
    netHostBtn.textContent = L('自己開房', '部屋を作る', 'Host a room');
    netCloseBtn.textContent = menu ? L('返回', '戻る', 'Back') : state === 'msg' ? L('知道了', '了解', 'OK') : L('取消', 'キャンセル', 'Cancel');
    if (menu) {
      netTitle.textContent = L('線上對戰', 'オンライン対戦', 'Online Versus');
      netDesc.textContent = netHasServer() ? '' : L('（開發測試：同一個瀏覽器開兩個分頁互連）', '（開発テスト：同じブラウザの2タブで接続）', '(Dev mode: connects two tabs in this browser)');
    } else if (state === 'waiting') {
      netTitle.textContent = L('等朋友進來', '友達を待っています', 'Waiting…');
      netDesc.textContent = L('把房號告訴朋友，先別離開', '部屋番号を伝えて、このまま待ってね', 'Share the number and stay here');
    } else if (state === 'joining') {
      netTitle.textContent = L('敲門中…', '入室中…', 'Knocking…');
      netDesc.textContent = '';
    } else if (state === 'msg') {
      netTitle.textContent = extra.title;
      netDesc.textContent = extra.desc;
    }
  }

  function netLeave(notify = true) {
    if (!net) return;
    if (net.role === 'host' && !net.peer) friendRoomSet(null);
    if (notify) netSend({ t: 'bye' });
    clearInterval(net.pinger);
    try { net.tr.close(); } catch (_) {}
    net = null;
    gameView.classList.remove('net-mode');
  }

  function netStatus(st) {
    if (!net) return;
    if (st === 'error' || st === 'closed') {
      const inGame = run && run.vs;
      netLeave(false);
      if (inGame) backToHubBtn.click();
      netShow('msg', { title: L('連線失敗', '接続失敗', 'Connection failed'), desc: L('無法連上對戰伺服器，請確認網路後再試一次。', 'サーバーに接続できません。', 'Could not reach the server. Check your connection.') });
    }
  }

  function netStartCommon(role, code) {
    netLeave(false);
    net = { role, side: role === 'host' ? 0 : 1, code, id: Math.random().toString(36).slice(2), peer: null, lastRx: performance.now(), snapAt: 0, seq: 0, lastSeq: -1 };
    net.tr = makeTransport(code, netOnMessage, netStatus);
    ladderEnsure().then(l => { if (net) net.lid = l.id; }).catch(() => {});
    net.pinger = setInterval(() => {
      if (!net) return;
      if (net.role === 'guest' && !net.peer) netSend({ t: 'hello', id: net.id, cos: netMyCos(), charms: vsMyLoadout(), souls: vsMySouls(), lid: net.lid || null });
      else if (net.role === 'host') netSend({ t: 'ping', id: net.id, ts: performance.now() });
      else netSend({ t: 'ping', id: net.id, lid: net.lid || null });
      if (net.peer && performance.now() - net.lastRx > NET_TIMEOUT_MS) { netPeerLost(); return; }
      ladderStartCheck();
    }, 1000);
  }

  function netHost() {
    const code = String(1000 + Math.floor(Math.random() * 9000));
    netStartCommon('host', code);
    netShow('waiting', { code });
    friendRoomSet(code); // 好友名冊上會出現「加入」
  }

  function netJoin(code) {
    if (!/^\d{4}$/.test(code)) {
      netCodeInput.focus();
      return;
    }
    netStartCommon('guest', code);
    netShow('joining', { code });
    netSend({ t: 'hello', id: net.id, cos: netMyCos(), charms: vsMyLoadout(), souls: vsMySouls() });
  }

  function netPeerLost() {
    const wasGame = run && run.vs;
    const claim = ladderForfeitInfo();
    const selfUp = !!(net && net.tr && net.tr.up && net.tr.up()) && navigator.onLine !== false;
    netLeave(false);
    if (wasGame) backToHubBtn.click();
    let desc = L('連線中斷，對戰結束。', '接続が切れました。', 'The connection was lost.');
    if (claim && selfUp) {
      const base = desc;
      ladderReportRetry(claim.matchId, claim.me, claim.opp, claim.me, 3).then(r => {
        if (!r || r.status !== 'done' || netModal.classList.contains('hidden') || !netDesc.textContent.startsWith(base)) return;
        const d = r.delta >= 0 ? `+${r.delta}` : `${r.delta}`;
        netDesc.textContent = base + ' ' + L(`排位：不戰勝，積分 ${r.before} → ${r.rating}（${d}）・${ladderTierName(r.rating)}`, `ランク：不戦勝 ${r.before} → ${r.rating}（${d}）`, `Ranked: win by forfeit, ${r.before} → ${r.rating} (${d})`);
      });
      desc += ' ' + L('排位：若對方 3 分鐘內沒有回報，本場以你不戰勝計分。', 'ランク戦：相手が3分以内に報告しなければ不戦勝として記録されます。', 'Ranked: if they don\'t report within 3 minutes, this counts as your win.');
    } else if (claim) {
      desc = L('你的網路中斷，對戰結束。排位賽中途斷線會以落敗計算。', 'あなたの接続が切れました。ランク戦の途中切断は敗北扱いです。', 'Your connection dropped. Leaving a ranked match counts as a loss.');
    }
    netShow('msg', { title: selfUp || !claim ? L('對手已離線', '相手が切断しました', 'Opponent left') : L('連線中斷', '接続切れ', 'Disconnected'), desc });
  }

  function netSendWelcome() {
    if (!net || net.role !== 'host' || !net.peer || !run) return;
    netSend({ t: 'welcome', to: net.peer, stageId: run.stage.id });
  }

  function netOnMessage(m) {
    if (!net || !m || typeof m !== 'object') return;
    if (net.role === 'host') {
      if (m.t === 'hello') {
        if (net.peer && net.peer !== m.id) { netSend({ t: 'full', to: m.id }); return; }
        net.lastRx = performance.now();
        if (!net.peer) {
          net.peer = m.id;
          friendRoomSet(null); // 有人進來了，房號從好友名冊收起來
          net.peerCos = vsCosSanitize(m.cos);
          net.peerCharms = Array.isArray(m.charms) ? m.charms : [];
          net.peerLid = ladderValidId(m.lid);
          netModal.classList.add('hidden');
          // 線上：房主紅方、加入者藍方，各帶自己的御守（伺服器擁有權接上前先信任雙方回報）
          startVersus(null, null, null, [vsMyLoadout(), net.peerCharms], [vsMySouls(), m.souls]);
          gameView.classList.add('net-mode');
        }
        netSendWelcome();
        return;
      }
      if (m.id && net.peer && m.id !== net.peer) return;
      net.lastRx = performance.now();
      if (m.lid) net.peerLid = ladderValidId(m.lid) || net.peerLid;
      if (m.t === 'pong' && typeof m.ts === 'number') {
        const rtt = performance.now() - m.ts;
        if (rtt >= 0 && rtt < 3000) net.rtt = net.rtt == null ? rtt : net.rtt * 0.7 + rtt * 0.3;
      } else if (m.t === 'act' && run && run.vs) {
        const allowed = ['chargeStart', 'chargeEnd', 'place', 'ready', 'next', 'rematch', 'pick', 'marble'];
        if (allowed.includes(m.type)) vsAction(1, m.type, m.data || {});
      } else if (m.t === 'bye') {
        netPeerLost();
      }
      return;
    }
    // 加入者
    if (m.to && m.to !== net.id) return;
    if (m.t === 'full') {
      netLeave(false);
      netShow('msg', { title: L('房間已滿', '満室です', 'Room is full'), desc: L('這個房號已經有兩個人在對戰了。', 'この部屋は対戦中です。', 'Two players are already in this room.') });
      return;
    }
    net.lastRx = performance.now();
    if (m.t === 'ping' && typeof m.ts === 'number') { netSend({ t: 'pong', id: net.id, ts: m.ts }); return; }
    if (m.t === 'welcome') {
      net.peer = 'host';
      netModal.classList.add('hidden');
      startStage(m.stageId, 'versus');
      gameView.classList.add('net-mode');
      net.lastSeq = -1;
      net.sent = { mid: null, acts: [] };
      net.snapStep = 0;
      run.inventory = Object.fromEntries(Object.keys(PARTS).map(k => [k, 0]));
      renderPartDrawer();
    } else if (m.t === 'snap' && run && run.vs && net.peer) {
      if (m.seq <= net.lastSeq) return;
      net.lastSeq = m.seq;
      netApplySnap(m);
    } else if (m.t === 'bye') {
      netPeerLost();
    }
  }

  // ---- 房主：打包快照 ----
  function netTick() {
    if (!net || net.role !== 'host' || !net.peer || !run || !run.vs) return;
    const now = performance.now();
    if (now - net.snapAt < NET_SNAP_MS) return;
    net.snapAt = now;
    const vs = run.vs;
    run.balls.forEach(b => { if (!b.nid) b.nid = ++netNid; });
    const pops = [];
    run.popups.forEach(pp => { if (!pp.sent) { pp.sent = true; pops.push([Math.round(pp.x), Math.round(pp.y + 24), pp.text, pp.color]); } });
    netSend({
      t: 'snap',
      seq: ++net.seq,
      st: run.stage.id,
      vs: {
        phase: vs.phase, round: vs.round, placer: vs.placer, placeOrder: vs.placeOrder, inv: vs.inv,
        draft: vs.draft, steals: vs.steals, cos: vs.cos, marLock: vs.marLock, syn: vs.syn,
        mid: vs.matchId || null, lids: [net.lid || null, net.peerLid || null],
        mar: vs.marLock[0] && vs.marLock[1] ? vs.mar : [vs.phase === 'marble' ? null : vs.mar[0], vs.mar[1]], // 盲選：雙方決定前不送出房主的選擇
        drops: vs.drops, cash: vs.cash, roundCash: vs.roundCash, wins: vs.wins, nextFirst: vs.nextFirst,
        charge: vs.charge.map(c => [c.on ? 1 : 0, Math.round(c.pull * 100)]),
        ev: vs.event,
        clk: vs.clock,
        au: vs.autos,
        charms: vs.charms,
        sou: vs.phase === 'marble' ? null : [0, 1].map(o => vs.souls[o][vs.mar[o]] || []), // 只送上場那顆珠的魂；盲選時不送
        modal: vs.modal || null,
        s: vs.step
      },
      b: run.balls.map(b => [b.nid, Math.round(b.x), Math.round(b.y), Math.round(b.vx), Math.round(b.vy), b.r, b.owner || 0, b.hasRecycle ? 1 : 0, b.combos || 0, b.inPlay ? 1 : 0]),
      p: run.pegs.map(p => [p.type, p.level || 1, p.owner == null ? -1 : p.owner, p.charge || 0, p.hits || 0, p.lucky ? 1 : 0, p.siege || 0]),
      mv: run.movers.map(mv => Math.round(mv.x)),
      tu: run.tulipOpen,
      pop: pops
    });
  }

  // ---- 加入者：套用快照 ----
  function netApplySnap(m) {
    const vs = run.vs;
    if (m.st !== run.stage.id) return;
    const prevPhase = vs.phase;
    const prevPlacer = vs.placer;
    const invKey = JSON.stringify(m.vs.inv[1]);
    Object.assign(vs, {
      phase: m.vs.phase, round: m.vs.round, placer: m.vs.placer, placeOrder: m.vs.placeOrder,
      drops: m.vs.drops, cash: m.vs.cash, roundCash: m.vs.roundCash, wins: m.vs.wins, nextFirst: m.vs.nextFirst,
      modal: m.vs.modal
    });
    vs.inv = m.vs.inv;
    vs.draft = m.vs.draft || null;
    if (Array.isArray(m.vs.mar)) vs.mar = m.vs.mar.map(x => (marbleById(x) ? x : 'brass'));
    if (Array.isArray(m.vs.marLock)) {
      // 自己剛鎖定、房主還沒收到時，先維持本機狀態
      const mine = net.side;
      const keepMine = vs.phase === 'marble' && m.vs.phase === 'marble' && vs.marLock[mine] && !m.vs.marLock[mine];
      vs.marLock = m.vs.marLock.slice();
      if (keepMine) vs.marLock[mine] = true;
    }
    if (Array.isArray(m.vs.syn)) vs.syn = m.vs.syn;
    if (m.vs.mid) {
      const mid = String(m.vs.mid).slice(0, 64);
      // 換了一場（再戰）就重新記錄自己送出的操作
      if (!net.sent) net.sent = { mid, acts: [] };
      else if (!net.sent.mid) net.sent.mid = mid;
      else if (net.sent.mid !== mid) net.sent = { mid, acts: [] };
      vs.matchId = mid;
    }
    if (Number.isFinite(m.vs.s)) net.snapStep = m.vs.s;
    if (Array.isArray(m.vs.lids)) vs.lids = m.vs.lids.map(ladderValidId);
    if (m.vs.steals) vs.steals = m.vs.steals;
    if (Array.isArray(m.vs.charms)) vs.charms = vsCharmSanitize(m.vs.charms);
    if (Array.isArray(m.vs.sou)) vs.souls = [0, 1].map(o => ({ ...vs.souls[o], ...vsSoulSanitize([{ [vs.mar[o]]: m.vs.sou[o] }])[0] }));
    if (Array.isArray(m.vs.cos)) vs.cos = m.vs.cos.map(vsCosSanitize);
    if (VS_EVENTS.some(e => e.id === m.vs.ev)) vs.event = m.vs.ev;
    if (Array.isArray(m.vs.clk)) vs.clock = [0, 1].map(o => Math.max(0, Math.min(VS_SHOT_STEPS + 120, Number(m.vs.clk[o]) || 0)));
    if (Array.isArray(m.vs.au)) {
      // 房主那邊判定超時、已經替我射出：收掉本機還在拉的桿
      if ((Number(m.vs.au[net.side]) || 0) > vs.autos[net.side]) vs.charge[net.side] = { on: false, pull: 0, dir: 1 };
      vs.autos = [0, 1].map(o => Number(m.vs.au[o]) || 0);
    }
    m.vs.charge.forEach((c, o) => {
      if (o === net.side && vs.charge[o].on) return; // 自己正在蓄力：以本機手感為準
      vs.charge[o] = { on: !!c[0], pull: c[1] / 100, dir: 1 };
    });
    run.dropsLeft = vs.drops[0] + vs.drops[1];
    run.cash = vs.cash[0] + vs.cash[1];
    run.wave = Math.min(vs.round, VS_ROUNDS - 1);
    run.tulipOpen = m.tu;
    m.mv.forEach((x, i) => { if (run.movers[i]) run.movers[i].x = x; });
    m.p.forEach((pp, i) => {
      const p = run.pegs[i];
      if (!p) return;
      if (p.type !== pp[0] || (p.level || 1) !== pp[1]) p.spinVel = 12;
      p.type = pp[0]; p.level = pp[1]; p.owner = pp[2] < 0 ? undefined : pp[2];
      if (pp[4] > (p.hits || 0)) p.flash = 10;
      p.charge = pp[3]; p.hits = pp[4]; p.lucky = !!pp[5]; p.siege = pp[6] || 0;
    });
    const old = new Map(run.balls.map(b => [b.nid, b]));
    run.balls = m.b.map(a => {
      const prev = old.get(a[0]);
      return {
        nid: a[0], x: a[1], y: a[2], vx: a[3], vy: a[4], r: a[5], owner: a[6], hasRecycle: !!a[7], combos: a[8], inPlay: !!a[9],
        trail: prev ? prev.trail : []
      };
    });
    m.pop.forEach(pp => addPopup(pp[0], pp[1], pp[2], pp[3]));
    const myTurnToPlace = vs.phase === 'place' && vs.placer === net.side;
    if (myTurnToPlace && (prevPlacer !== vs.placer || prevPhase !== vs.phase || net.invKey !== invKey)) {
      run.inventory = vs.inv[net.side];
      if (!(run.inventory[run.selectedPeg] > 0)) {
        const k = Object.keys(run.inventory).find(x => run.inventory[x] > 0);
        if (k) run.selectedPeg = k;
      }
      renderPartDrawer();
    } else if (!myTurnToPlace && (prevPlacer !== vs.placer || prevPhase !== vs.phase)) {
      run.inventory = Object.fromEntries(Object.keys(PARTS).map(k => [k, 0]));
      renderPartDrawer();
    }
    net.invKey = invKey;
    if (prevPhase !== vs.phase) {
      if (vs.phase === 'play') sfxShowaJackpot(1);
      if (vs.phase === 'over') ladderOnOver();
      updatePlayHUD();
    }
    if (vs.modal) {
      if (vsModal.classList.contains('hidden') || vsModalTitle.textContent !== vs.modal.title) renderVsModal(vs.modal);
    } else if (!vsModal.classList.contains('hidden')) {
      vsModal.classList.add('hidden');
    }
  }

  // ---- 加入者：兩次快照之間自行外插 ----
  function netGuestStep(dt) {
    run.bulbTimer += dt * (run.tulipOpen > 0 ? 10 : 3);
    if (run.gimmick) run.gimmick.t += dt * 3;
    stepVersusCharge(dt);
    if (run.vs.phase === 'play') run.vs.clock = run.vs.clock.map(x => Math.max(0, x - dt / VS_FIXED_DT));
    run.balls.forEach(b => {
      if (b.inPlay) { const bd = dt * BALL_SPEED; b.vy += 680 * bd; b.x += b.vx * bd; b.y += b.vy * bd; }
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 8) b.trail.shift();
    });
    run.pegs.forEach(p => {
      if (p.flash > 0) p.flash -= 1;
      if (p.spinVel > 0) { p.spin += p.spinVel * dt; p.spinVel = Math.max(0, p.spinVel - 7 * dt); }
    });
    run.rings = run.rings.filter(rg => { rg.r += (rg.maxR - rg.r) * 0.25; rg.life -= 0.09; return rg.life > 0; });
    run.particles = run.particles.filter(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; return pt.life > 0; });
    run.coins = run.coins.filter(cn => { cn.vy += 760 * dt; cn.x += cn.vx * dt; cn.y += cn.vy * dt; cn.rot += cn.rotV * dt; cn.life -= dt; return cn.life > 0; });
    run.pillars = run.pillars.filter(pl => { pl.life -= dt * 1.9; return pl.life > 0; });
    run.popups = run.popups.filter(pp => { pp.x += pp.vx * dt; pp.y -= 1.05; pp.life -= 1; return pp.life > 0; });
    stepLandings(dt);
  }

  netHostBtn.addEventListener('click', () => netHost());
  netJoinBtn.addEventListener('click', () => netJoin(String(netCodeInput.value || '').trim()));
  netCodeInput.addEventListener('input', paintNetDigits);
  netCodeInput.addEventListener('keydown', e => { if (e.key === 'Enter') netJoin(String(netCodeInput.value || '').trim()); });
  netCloseBtn.addEventListener('click', () => {
    netModal.classList.add('hidden');
    if (net && !net.peer) netLeave(false);
  });
  window.addEventListener('pagehide', () => netLeave(true));
  // ===================== 帳號：匿名登入＋綁定 Google =====================
  // 不載入 supabase-js，直接呼叫 Supabase Auth 的 REST（專案維持零依賴）。
  // session 另存一個 key、不放進遊戲存檔：重置存檔不會弄丟帳號，日後的購買也跟著帳號走。
  const AUTH_KEY = 'showa_auth_v1';
  let authSession = null; // { access_token, refresh_token, expires_at(秒), user: { id, is_anonymous, providers, email } }
  let authPending = null;
  let authNotice = '';    // 綁定結果、錯誤訊息，顯示在帳號面板
  function authBase() { return String(NET_CFG.supabaseUrl || '').replace(/\/$/, ''); }
  function authUserOf(u, prev) {
    if (!u || !u.id) return prev || { id: '', is_anonymous: true, providers: [], email: '' };
    const providers = (u.identities || []).map(i => i.provider).concat((u.app_metadata && u.app_metadata.providers) || []);
    return { id: u.id, is_anonymous: !!u.is_anonymous, providers: [...new Set(providers)], email: String(u.email || '') };
  }
  function authStore(r) {
    const nowS = Math.floor(Date.now() / 1000);
    authSession = {
      access_token: r.access_token,
      refresh_token: r.refresh_token,
      expires_at: Number(r.expires_at) || nowS + (Number(r.expires_in) || 3600),
      user: authUserOf(r.user, authSession && authSession.user)
    };
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(authSession)); } catch (_) {}
    return authSession;
  }
  function authLoad() {
    if (authSession) return authSession;
    try {
      const s = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
      if (s && s.access_token && s.refresh_token && s.user) authSession = s;
    } catch (_) {}
    return authSession;
  }
  async function authFetch(path, opts = {}, token) {
    const h = { 'Content-Type': 'application/json', apikey: NET_CFG.anonKey };
    if (token) h.Authorization = `Bearer ${token}`;
    const res = await fetch(authBase() + path, { method: opts.method || 'GET', headers: h, body: opts.body });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const e = new Error(body.msg || body.error_description || body.message || `auth ${res.status}`);
      e.status = res.status;
      e.code = body.error_code || body.code || '';
      throw e;
    }
    return body;
  }
  // 取得可用的 session：沒有就匿名註冊一個，快過期就換新的
  function authEnsure() {
    if (!netHasServer()) return Promise.resolve(null);
    if (authPending) return authPending;
    authPending = (async () => {
      authLoad();
      const nowS = Date.now() / 1000;
      if (authSession && authSession.expires_at - nowS > 60) return authSession;
      if (authSession) {
        try {
          return authStore(await authFetch('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: authSession.refresh_token }) }));
        } catch (e) {
          if (!(e.status >= 400 && e.status < 500)) throw e; // 斷網之類：保留舊 session，下次再試
          // 換新權杖被拒（帳號被刪或權杖失效）：已綁 Google 的人可以用 Google 登入找回，這裡先開一個新的訪客帳號
          authNotice = authLinked()
            ? L('登入資料失效了，可以用「Google 登入找回」拿回原本的帳號。', 'ログイン情報が失効しました。Google ログインで復元できます。', 'Session expired. Use "Sign in with Google" to recover your account.')
            : '';
          authSession = null;
        }
      }
      return authStore(await authFetch('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ data: {}, gotrue_meta_security: {} }) }));
    })().finally(() => { authPending = null; });
    return authPending;
  }
  function authLinked() {
    const u = authSession && authSession.user;
    return !!(u && u.id && (u.providers.includes('google') || !u.is_anonymous));
  }
  async function authRefreshUser() {
    if (!authSession) return null;
    const u = await authFetch('/auth/v1/user', {}, authSession.access_token);
    authSession.user = authUserOf(u, authSession.user);
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(authSession)); } catch (_) {}
    return authSession.user;
  }
  function authRedirectTo() { return location.origin + location.pathname + location.search; }
  // 把目前的訪客帳號綁上 Google：同一個帳號，資料不變
  async function authLinkGoogle() {
    const s = await authEnsure();
    if (!s) throw new Error('no server');
    const r = await authFetch(`/auth/v1/user/identities/authorize?provider=google&redirect_to=${encodeURIComponent(authRedirectTo())}&skip_http_redirect=true`, {}, s.access_token);
    if (!r || !r.url) throw new Error('no url');
    try { sessionStorage.setItem('showa_auth_flow', 'link'); } catch (_) {}
    location.href = r.url;
  }
  // 換手機或重灌：直接用已綁的 Google 帳號登入，取代這支手機目前的訪客帳號
  function authSignInGoogle() {
    try { sessionStorage.setItem('showa_auth_flow', 'signin'); } catch (_) {}
    location.href = `${authBase()}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(authRedirectTo())}`;
  }
  // Google 頁面導回來時，權杖放在網址的 # 後面
  async function authHandleCallback() {
    const raw = String(location.hash || '').replace(/^#/, '');
    if (!/(^|&)(access_token|error)=/.test(raw)) return false;
    const p = new URLSearchParams(raw);
    let flow = '';
    try { flow = sessionStorage.getItem('showa_auth_flow') || ''; sessionStorage.removeItem('showa_auth_flow'); } catch (_) {}
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
    if (p.get('error')) {
      const code = p.get('error_code') || '';
      authNotice = /identity_already_exists|already/.test(code + (p.get('error_description') || ''))
        ? L('這個 Google 帳號已經綁在另一個遊戲帳號上。要換成那個帳號，請按「Google 登入找回」。', 'この Google アカウントは別のデータに紐付いています。「Google でログイン」で切替できます。', 'That Google account is linked to another game account. Use "Sign in with Google" to switch.')
        : L('綁定沒有完成，請再試一次。', '連携できませんでした。もう一度お試しください。', 'Linking did not finish. Please try again.');
      return true;
    }
    authStore({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_at: p.get('expires_at'), expires_in: p.get('expires_in') });
    try { await authRefreshUser(); } catch (_) {}
    if (flow === 'signin' && save.ladder && save.ladder.auth && save.ladder.uid !== authSession.user.id) save.ladder = null; // 換了帳號：排位資料重新跟伺服器要
    authNotice = authLinked()
      ? L('綁定成功！', '連携しました！', 'Linked!')
      : '';
    return true;
  }
  // 刪除帳號（Google Play 規定遊戲內要有）：伺服器刪掉這個帳號的所有資料，手機也清掉跟帳號有關的東西。
  // 單機進度與金錠留著；之後再用線上功能會自動開一個全新的訪客帳號。
  async function authDeleteAccount() {
    await ladderRpc('sp_delete_account');
    authSession = null;
    try { localStorage.removeItem(AUTH_KEY); } catch (_) {}
    save.ladder = null;
    save.walletGemIn = 0;      // 換金錠的累計是跟著帳號記的
    save.walletImported = true; // 手機裡殘留的外觀不要搬到新帳號
    const w = walletState();
    delete w.code;
    walletApply({ gold: 0, piggy: 0, spend: 0, owned: [], pass_claims: [], season: '', test: w.test });
    friendsData = null; friendsAt = 0;
    persist();
  }
  function openDeleteAccountSheet() {
    openModeSheet({
      icon: 'account',
      title: L('刪除帳號', 'アカウント削除', 'Delete Account'),
      sheet: () => ({
        info: [
          L('<b>刪除後無法復原。</b>', '<b>削除すると元に戻せません。</b>', '<b>This cannot be undone.</b>'),
          tipsHtml(L('會刪除：排位名札與戰績\n御用金、御守、通行證紀錄\n對戰外觀與頭銜\n好友名單與好友碼\n無盡千本紀錄\n綁定的 Google 資料',
            '削除：番付の名札と戦績\n御用金・お守り・シーズンパスの記録\n対戦の外観と称号\n友達名簿とコード\n無尽千本の記録\n連携した Google の情報',
            'Deleted: ranked name and record\nKoban, charms, Season Pass records\nVersus cosmetics and titles\nFriend list and code\nEndless record\nLinked Google data')),
          L('手機裡的單機進度和金錠會保留。之後用線上功能會是全新的訪客帳號',
            '端末内の一人用の進行状況と金塊は残ります。次にオンライン機能を使うと、新しいゲストアカウントが作られます。',
            'Single-player progress and ingots on this device are kept. Using online features again creates a brand-new guest account.')
        ],
        noBack: true,
        buttons: [
          { label: L('取消', 'やめる', 'Cancel'), onClick: () => openAccountSheet() },
          { label: L('確定刪除帳號', '削除する', 'Delete My Account'), cls: 'secondary', onClick: () => {
            sfxWoodThud();
            authDeleteAccount().then(() => {
              authNotice = L('帳號已刪除。', 'アカウントを削除しました。', 'Account deleted.');
              renderHub();
              openAccountSheet();
            }).catch(e => {
              sfxLockClink();
              authNotice = /404|not found|does not exist/i.test(String(e && e.message || ''))
                ? L('伺服器還沒開放刪除帳號，請稍後再試。', 'サーバーがまだ削除に対応していません。', 'The server does not support deletion yet.')
                : L('現在連不上伺服器，帳號還沒刪除，請稍後再試。', 'サーバーに接続できず、削除されていません。', 'Server unreachable. Your account was not deleted.');
              openAccountSheet();
            });
          } }
        ]
      })
    });
  }
  // 帳號面板（設定、商店都會開這個）
  function openAccountSheet() {
    const linked = authLinked();
    const u = authSession && authSession.user;
    openModeSheet({
      icon: 'account',
      title: L('遊戲帳號', 'アカウント', 'Account'),
      badge: linked ? L('已綁定', '連携済', 'Linked') : L('訪客', 'ゲスト', 'Guest'), jade: linked,
      sheet: () => ({
        info: [
          authNotice ? `<b>${escHtml(authNotice)}</b>` : '',
          linked
            ? L(`已綁定 Google${u && u.email ? `（${escHtml(u.email)}）` : ''}。換手機時用同一個帳號登入就能找回。`, `Google 連携済み${u && u.email ? `（${escHtml(u.email)}）` : ''}。機種変更時も同じアカウントで復元できます。`, `Linked to Google${u && u.email ? ` (${escHtml(u.email)})` : ''}. Sign in with it on a new device to recover everything.`)
            : L('你是<b>訪客帳號</b>，資料只在這支手機。解除安裝或換手機就找不回來', '現在は<b>ゲスト</b>です。アンインストールや機種変更でデータが失われます。', 'You are a <b>guest</b>: everything is tied to this device and is lost if you uninstall or switch phones.'),
          linked ? '' : L('綁定 Google 後帳號不變，換手機也能找回', '連携してもデータはそのまま、復元手段が増えるだけです。', 'Linking keeps the same account; it just adds a way to recover it.')
        ].filter(Boolean),
        buttons: linked
          ? [{ label: L('刪除帳號', 'アカウント削除', 'Delete Account'), cls: 'secondary', onClick: () => openDeleteAccountSheet() }]
          : [
              { label: L('綁定 Google 帳號', 'Google と連携', 'Link Google Account'), onClick: () => { authLinkGoogle().catch(e => {
                authNotice = /provider/i.test((e && e.message) || '')
                  ? L('Google 綁定還沒開放，請稍後再試。', 'Google 連携はまだ利用できません。', 'Google linking is not available yet.')
                  : /manual linking/i.test((e && e.message) || '')
                    ? L('伺服器還沒允許綁定帳號，請稍後再試。', 'サーバーが連携を許可していません。', 'The server does not allow linking yet.')
                    : e && e.status
                      ? L('綁定沒有開始，請稍後再試。', '連携を開始できませんでした。', 'Could not start linking. Try again later.')
                      : L('現在連不上伺服器，請稍後再試。', 'サーバーに接続できません。', 'Server unreachable. Try again later.');
                openAccountSheet();
              }); } },
              { label: L('已經綁過？用 Google 登入找回', '連携済みなら Google でログイン', 'Already linked? Sign in with Google'), sub: L('會換掉這支手機目前的訪客帳號', '現在のゲストデータと入れ替わります', 'Replaces the guest account on this device'), cls: 'secondary', onClick: authSignInGoogle },
              { label: L('刪除帳號', 'アカウント削除', 'Delete Account'), cls: 'secondary', onClick: () => openDeleteAccountSheet() }
            ]
      })
    });
    authNotice = '';
  }

  // ===================== 線上排位（ELO） =====================
  // 伺服器端見 supabase/ladder.sql：雙方各自回報結果、一致才計分。
  const LADDER_TIERS = [
    { min: 0, zh: '見習', ja: '見習い', en: 'Novice', col: '#7d6a55' },
    { min: 900, zh: '三等', ja: '三等', en: '3rd Class', col: '#8a5a2b' },
    { min: 1050, zh: '二等', ja: '二等', en: '2nd Class', col: '#2f6f5a' },
    { min: 1200, zh: '一等', ja: '一等', en: '1st Class', col: '#24508f' },
    { min: 1350, zh: '名人', ja: '名人', en: 'Master', col: '#6b3a8f' },
    { min: 1500, zh: '達人', ja: '達人', en: 'Grandmaster', col: '#b8322a' },
    { min: 1700, zh: '番長', ja: '番長', en: 'Boss', col: '#c9973b' }
  ];
  function ladderTier(r) { let t = LADDER_TIERS[0]; LADDER_TIERS.forEach(x => { if (r >= x.min) t = x; }); return t; }
  function ladderTierName(r) { const t = ladderTier(r); return L(t.zh, t.ja, t.en); }
  // 排位入場費（金錠）：依自己目前的位階收，開打時扣、扣了就銷毀，不進對手口袋，贏了也不退（規格第 10.3 節）
  // 2026-12-15 使用者要求調高：金錠獎勵改跟關卡進度走之後，原本 15～120 等於不用錢。改這裡要同步 supabase/wallet.sql 的 v_fees
  const LADDER_FEES = [0, 0, 40, 100, 200, 300, 500];
  function ladderFee(r) { return LADDER_FEES[LADDER_TIERS.indexOf(ladderTier(r))] || 0; }
  function ladderMyFee() { return save.ladder && save.ladder.id ? ladderFee(save.ladder.rating || 1000) : 0; }
  // 某位階的獎勵（帶 rank 的對戰外觀）
  function ladderTierGifts(ti) {
    const out = [];
    VS_COS_CATS.forEach(cat => VS_COS[cat].forEach(it => { if (it.rank === ti) out.push({ cat, it }); }));
    return out;
  }
  // 位階獎勵：曾經升到的最高位階以下的都送，掉下來不收回。回傳這次新拿到的
  function ladderGrantRewards() {
    if (!save.ladder || !(save.ladder.games > 0)) return [];
    vsCosEnsure();
    if (walletOn()) {
      const got = VS_COS.title.filter(it => it.ach && it.ach.k === 'streak' && vsAchProgress('streak') >= it.ach.n && !save.vsCos.owned.includes(`title:${it.id}`));
      got.forEach(it => save.vsCos.owned.push(`title:${it.id}`));
      if (got.length) persist();
      return got;
    }
    const peak = Math.max(save.ladder.peak || 0, save.ladder.rating || 0);
    save.ladder.peak = peak;
    const top = LADDER_TIERS.indexOf(ladderTier(peak));
    const got = [];
    VS_COS.title.forEach(it => {
      if (it.ach && vsAchProgress(it.ach.k) >= it.ach.n && !save.vsCos.owned.includes(`title:${it.id}`)) { save.vsCos.owned.push(`title:${it.id}`); got.push(it); }
    });
    for (let ti = 0; ti <= top; ti++) ladderTierGifts(ti).forEach(g => {
      const key = `${g.cat}:${g.it.id}`;
      if (!save.vsCos.owned.includes(key)) { save.vsCos.owned.push(key); got.push(g.it); }
    });
    if (got.length) persist();
    return got;
  }
  function ladderValidId(x) { return typeof x === 'string' && /^[0-9a-f-]{36}$/i.test(x) ? x : null; }
  function ladderName() { return String(save.playerName || '').trim().slice(0, 12) || L('無名氏', '名無し', 'Anonymous'); }

  async function ladderRpc(fn, body) {
    if (!netHasServer()) throw new Error('no server');
    const h = { 'Content-Type': 'application/json', apikey: NET_CFG.anonKey };
    let tok = null;
    try { const s = await authEnsure(); tok = s && s.access_token; } catch (_) {} // 登入失敗時退回舊的「ID＋密鑰」驗證
    if (tok) h.Authorization = `Bearer ${tok}`;
    else if (/^eyJ/.test(NET_CFG.anonKey)) h.Authorization = `Bearer ${NET_CFG.anonKey}`;
    const res = await fetch(`${NET_CFG.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, { method: 'POST', headers: h, body: JSON.stringify(body || {}) });
    if (!res.ok) {
      // 把伺服器的錯誤訊息（例如 friend self、not enough）帶出來，畫面才能顯示對的提示
      let msg = '';
      try { const j = await res.json(); msg = (j && (j.message || j.hint || j.details)) || ''; } catch (_) {}
      throw new Error(`${fn} ${res.status}${msg ? ' ' + msg : ''}`);
    }
    return res.json();
  }

  // 雙方排位 ID：房主自己知道兩邊，加入者從快照取得
  function ladderLids() {
    if (!net || !run || !run.vs) return null;
    const vs = run.vs;
    const lids = net.role === 'host' ? [net.lid || null, net.peerLid || null] : (vs.lids || []);
    return ladderValidId(lids[0]) && ladderValidId(lids[1]) && lids[0] !== lids[1] ? lids : null;
  }
  // 開打（第一回合進入發射階段）後向伺服器登記；之後斷線才會被判負
  // 有排位資料、而且有辦法證明是本人（舊的密鑰，或已綁到登入帳號）
  function ladderReady() { return !!(save.ladder && ladderValidId(save.ladder.id) && (save.ladder.secret || save.ladder.auth)); }
  function ladderStartCheck() {
    if (!net || !run || !run.vs || !ladderReady()) return;
    const vs = run.vs;
    if (!vs.matchId || vs.ladderStarted === vs.matchId || vs.phase === 'over') return;
    if (!(vs.phase === 'play' || vs.round > 0)) return;
    const lids = ladderLids();
    if (!lids || lids[net.side] !== save.ladder.id) return;
    vs.ladderStarted = vs.matchId;
    // 入場費：進線上對戰前已擋過付不起；選了御用金而且夠就由伺服器扣（同一場只扣一次），伺服器沒收到就改扣金錠
    const feeAll = ladderFee(save.ladder.rating || 1000);
    const payGems = () => {
      const fee = Math.min(save.gems, feeAll);
      vs.ladderFeePaid = fee; vs.ladderFeeKoban = false;
      if (fee > 0) { save.gems -= fee; persist(); hubGemsEl.textContent = save.gems; }
    };
    if (ladderFeeByKoban(feeAll)) {
      vs.ladderFeePaid = feeInKoban(feeAll); vs.ladderFeeKoban = true;
      walletRpc('sp_pay_fee', { p_match: vs.matchId }).catch(payGems);
    } else payGems();
    const body = { p_match: vs.matchId, p_id: save.ladder.id, p_secret: save.ladder.secret || '', p_opp: lids[1 - net.side] };
    (async () => {
      for (let i = 0; i < 3; i++) {
        try { await ladderRpc('vs_start', body); return; } catch (_) { await new Promise(r => setTimeout(r, 1500)); }
      }
    })();
  }
  // 已登記開打、還沒結束的排位賽 → 回傳回報需要的資料
  function ladderForfeitInfo() {
    if (!net || !run || !run.vs || !ladderReady()) return null;
    const vs = run.vs;
    if (!vs.matchId || vs.ladderStarted !== vs.matchId || vs.phase === 'over' || vs.ladderDone === vs.matchId) return null;
    const lids = ladderLids();
    if (!lids || lids[net.side] !== save.ladder.id) return null;
    return { matchId: vs.matchId, me: lids[net.side], opp: lids[1 - net.side] };
  }
  function ladderReportRetry(matchId, me, opp, winner, tries) {
    const lad = save.ladder;
    return (async () => {
      for (let i = 0; i < tries; i++) {
        try {
          const r = await ladderRpc('vs_report', { p_match: matchId, p_id: me, p_secret: lad.secret || '', p_opp: opp, p_winner: winner });
          if (r && r.status === 'done') { lad.rating = r.rating; lad.games = r.games; lad.wins = r.wins; persist(); }
          return r;
        } catch (_) { await new Promise(r => setTimeout(r, 1500)); }
      }
      return null;
    })();
  }

  let ladderPending = null;
  // 排位資料：有登入帳號時綁在帳號上（舊玩家的 ID＋密鑰搬家一次）；登不進去才退回舊的 ID＋密鑰
  function ladderEnsure() {
    if (ladderPending) return ladderPending;
    ladderPending = (async () => {
      let sess = null;
      try { sess = await authEnsure(); } catch (_) {}
      const uid = sess && sess.user && sess.user.id;
      const lad = save.ladder && ladderValidId(save.ladder.id) ? save.ladder : null;
      const nm = ladderName();
      const adopt = (r, secret) => {
        save.ladder = { id: r.id, secret: secret || '', auth: !!uid, uid: uid || '', name: r.name || nm, rating: r.rating || 1000, games: r.games || 0, wins: r.wins || 0 };
        persist();
        return save.ladder;
      };
      if (uid && lad && lad.auth && lad.uid === uid) {
        // 已綁好
      } else if (uid && lad && lad.secret && !lad.auth) {
        try {
          adopt(await ladderRpc('vs_claim', { p_id: lad.id, p_secret: lad.secret }), lad.secret);
        } catch (_) {
          return lad; // 搬家失敗（伺服器還沒更新之類）：照舊用密鑰
        }
      } else if (uid && await ladderRpc('vs_register_auth', { p_name: nm }).then(r => adopt(r, ''), () => null)) {
        // 用登入帳號建好了
      } else if (lad && lad.secret) {
        // 登不進去：照舊用密鑰
      } else {
        // 沒有登入帳號，或伺服器還沒跑 account.sql：用舊的 ID＋密鑰
        const r = await ladderRpc('vs_register', { p_name: nm });
        save.ladder = { id: r.id, secret: r.secret, auth: false, uid: '', name: nm, rating: r.rating || 1000, games: 0, wins: 0 };
        persist();
      }
      if (save.ladder.name !== nm) {
        ladderRpc('vs_rename', { p_id: save.ladder.id, p_secret: save.ladder.secret || '', p_name: nm })
          .then(() => { save.ladder.name = nm; persist(); }).catch(() => {});
      }
      return save.ladder;
    })().finally(() => { ladderPending = null; });
    return ladderPending;
  }

  const vsLadderLine = document.createElement('p');
  vsLadderLine.className = 'vs-ladder-line';
  vsModalDesc.insertAdjacentElement('afterend', vsLadderLine);

  // 賽後上傳操作紀錄給驗證伺服器：房主交整份紀錄（種子、盤面、御守、每個操作），加入者交自己送出的操作。
  // 伺服器還沒裝 verify.sql 時呼叫會失敗，照舊走雙方回報
  async function ladderUploadLog(vs, lad) {
    const host = net.role === 'host';
    const payload = host
      ? { v: VS_SIM_VER, seed: String(run.vsSeed || ''), stage: run.stage.id, charms: vs.charms, souls: vs.souls, log: vs.log, end: vs.step, claim: vs.modal ? vs.modal.win : null }
      : { v: VS_SIM_VER, acts: net.sent && net.sent.mid === vs.matchId ? net.sent.acts : [], charms: vsMyLoadout(), souls: vsMySouls() };
    for (let i = 0; i < 3; i++) {
      try {
        await ladderRpc('vs_upload_log', { p_match: vs.matchId, p_id: lad.id, p_secret: lad.secret || '', p_role: host ? 'host' : 'guest', p_payload: payload });
        return true;
      } catch (e) {
        if (/function|does not exist|PGRST202/i.test(String(e && e.message))) return false;
        await new Promise(r => setTimeout(r, 1500));
      }
    }
    return false;
  }

  async function ladderOnOver() {
    if (!net || !run || !run.vs) return;
    const vs = run.vs;
    if (!vs.matchId || vs.ladderDone === vs.matchId) return;
    vs.ladderDone = vs.matchId;
    const me = net.side;
    const md = vs.modal || {};
    const feeTxt = vs.ladderFeePaid && vs.ladderFeeKoban ? L(`　入場費 ${vs.ladderFeePaid} 御用金`, `　入場料 御用金 ${vs.ladderFeePaid}`, `  Entry fee ${vs.ladderFeePaid} Koban`)
      : vs.ladderFeePaid ? L(`　入場費 ${vs.ladderFeePaid} 錠`, `　入場料 ${vs.ladderFeePaid}`, `  Entry fee ${vs.ladderFeePaid}`) : '';
    const say = t => { if (run && run.vs === vs) vsLadderLine.textContent = t + feeTxt; };
    let lad;
    try { lad = await ladderEnsure(); } catch (_) { say(L('排位伺服器連線失敗，本場不計分。', 'ランク戦サーバーに接続できず、今回は記録されません。', 'Ranked server unreachable; not recorded.')); return; }
    const opp = vs.lids && vs.lids[1 - me];
    if (!opp || !vs.lids[me] || vs.lids[me] !== lad.id) { say(L('對手未加入排位，本場不計分。', '相手がランク戦未登録のため記録されません。', 'Opponent not ranked; not recorded.')); return; }
    const winner = md.win === 0 || md.win === 1 ? vs.lids[md.win] : null;
    say(L('排位結算中…', 'ランク集計中…', 'Updating rank…'));
    await ladderUploadLog(vs, lad);
    let verifying = false;
    for (let i = 0; i < 30; i++) {
      let r = null;
      try { r = await ladderRpc('vs_report', { p_match: vs.matchId, p_id: lad.id, p_secret: lad.secret || '', p_opp: opp, p_winner: winner }); } catch (_) { r = null; }
      if (r && r.status === 'done') {
        save.ladder.rating = r.rating; save.ladder.games = r.games; save.ladder.wins = r.wins;
        persist();
        let seasonTxt = '';
        if (!r.capped) {
          // 勝負以伺服器結算為準（賽後驗證可能推翻這支手機看到的結果）
          const won = r.winner !== undefined ? r.winner === lad.id : winner === lad.id;
          seasonTxt = vsMatchRewards(true, won); // 通行證點數
          // 連勝紀錄（成就頭銜用）：贏了 +1，輸或和局歸零
          if (!save.vsAch || typeof save.vsAch !== 'object') save.vsAch = { streak: 0, best: 0 };
          save.vsAch.streak = won ? (save.vsAch.streak || 0) + 1 : 0;
          save.vsAch.best = Math.max(save.vsAch.best || 0, save.vsAch.streak);
          persist();
        }
        const gifts = ladderGrantRewards();
        if (walletOn()) {
          try {
            const st = await walletSync();
            const g = st && st.gained;
            if (g && g.gold > 0) seasonTxt = [seasonTxt, L(`御用金 +${g.gold}`, `御用金 +${g.gold}`, `Koban +${g.gold}`)].filter(Boolean).join('　');
            if (g && Array.isArray(g.items)) g.items.forEach(k => { const [c, id] = k.split(':'); if (WALLET_CATS.includes(c)) gifts.push(vsCosItem(c, id)); });
          } catch (_) { /* 下次同步再領 */ }
        }
        const giftTxt = gifts.length ? L(`　新拿到：${gifts.map(g => g.zh).join('、')}`, `　獲得：${gifts.map(g => g.ja).join('・')}`, `  Unlocked: ${gifts.map(g => g.en).join(', ')}`) : '';
        const d = r.delta >= 0 ? `+${r.delta}` : `${r.delta}`;
        const tierUp = ladderTier(r.rating) !== ladderTier(r.before);
        say(r.capped
          ? L(`同一對手 24 小時內已達計分上限，本場不加減分（${r.rating}・${ladderTierName(r.rating)}）`, `同じ相手との24時間上限に達したため変動なし（${r.rating}）`, `Daily cap vs this opponent reached; no change (${r.rating})`)
          : L(`排位積分 ${r.before} → ${r.rating}（${d}）・${ladderTierName(r.rating)}${tierUp ? '　階級變動！' : ''}`,
              `ランク ${r.before} → ${r.rating}（${d}）・${ladderTierName(r.rating)}${tierUp ? '　昇降格！' : ''}`,
              `Rating ${r.before} → ${r.rating} (${d}) · ${ladderTierName(r.rating)}${tierUp ? '  New tier!' : ''}`) + giftTxt + (seasonTxt ? `　${seasonTxt}` : ''));
        return;
      }
      if (r && r.status === 'disputed') { say(L('雙方回報結果不一致，本場不計分。', '双方の結果が一致せず、記録されません。', 'Results disagree; not recorded.')); return; }
      if (r && r.status === 'void') { say(L('伺服器重跑對局時發現紀錄有問題，本場不計分。', 'サーバー検証で記録に問題が見つかり、今回は記録されません。', 'Server replay found a problem with the record; not recorded.')); return; }
      if (r && r.status === 'verifying') {
        verifying = true;
        say(L('伺服器重跑驗證中…', 'サーバーで検証中…', 'Server is verifying the match…'));
      } else if (i >= 9 && !verifying) break;
      await new Promise(res => setTimeout(res, 2500));
    }
    say(verifying
      ? L('伺服器還在驗證，結果稍後會計入排位。', 'サーバー検証中です。結果は後ほどランクに反映されます。', 'Still verifying; your rating will update later.')
      : L('對手未回報結果，本場暫不計分。', '相手の報告がなく、今回は記録されません。', 'Opponent did not report; not recorded.'));
  }

  // ===================== 線上對戰區塊結束 =====================


  function checkWaveAdvance() {
    if (!run || run.gameOver || run.dropsLeft > 0 || run.balls.length > 0) return;
    if (run.vs) { versusRoundEnd(); return; }
    const waveBill = currentWaveBill();
    if (run.cash < waveBill && !run.week) { // 本週名台不會破產，五波打完比總營收
      finishRun(false);
      return;
    }

    // Overkill bonus carryover for clearing well above the bill
    const surplus = run.cash - waveBill;
    if (surplus > 0 && !run.week && run.wave + 1 < (run.mode === 'endless' ? 9999 : (run.mode === 'daily' ? 4 : run.stage.bills.length))) {
      const overkillBonus = Math.min(Math.round(waveBill * 0.35), Math.round(surplus * 0.15));
      if (overkillBonus >= 10) {
        addRunCash(overkillBonus);
        addPopup(CHUTE_X / 2, 132, `${L('超額紅利','超過ボーナス','OVERKILL')} +$${overkillBonus}`, '#d48d1d');
      }
    }

    // End-of-wave interest & golden ticket bonus
    const kobanLv = relicLv('koban_pouch');
    const rate = kobanLv === 3 ? 0.30 : kobanLv === 2 ? 0.20 : kobanLv === 1 ? 0.12 : 0;
    const cap = kobanLv === 3 ? 3000 : kobanLv === 2 ? 1600 : 800;
    if (rate > 0) {
      const interest = Math.min(cap, Math.round(run.cash * rate));
      if (interest > 0) {
        addRunCash(interest);
        addPopup(CHUTE_X / 2, 160, `${L('生息','利息','INT')} +$${interest}`, '#1c5e48');
      }
    }
    const gtLv = relicLv('golden_ticket');
    if (gtLv >= 2) {
      const gtCash = gtLv >= 3 ? 250 : 120;
      addRunCash(gtCash);
      addPopup(CHUTE_X / 2, 188, `${L('特等券','特等券','VIP')} +$${gtCash}`, '#a82b24');
    }

    save.dailyStats.wavesCleared = (save.dailyStats.wavesCleared || 0) + 1;
    save.stats.waves = (save.stats.waves || 0) + 1;
    run.wave += 1;

    const maxWaves = run.week ? WEEK_WAVES : run.mode === 'endless' ? 9999 : (run.mode === 'daily' ? 4 : run.stage.bills.length);
    if (run.wave >= maxWaves) {
      finishRun(true);
      return;
    }

    // Endless board shift every 3 waves
    if (run.mode === 'endless' && run.wave % 3 === 0) {
      const nextSt = STAGES[(run.wave / 3) % STAGES.length];
      run.stage = nextSt;
      run.pegs = markGoldSocket(nextSt.buildPegs(), nextSt, run.mode).map((p, idx) => ({ ...p, id: idx, hole: p.type === 'empty', level: 1, charge: 0, hits: 0, flash: 0, spin: 0, spinVel: 0 }));
      run.movers = nextSt.movers.map(mv => ({ ...mv }));
    }

    run.eventBillMult = 1;
    run.eventSlotBonus = 0;
    run.eventEdgeZero = false;
    run.dropsLeft = 5 + (upNow().extraDrops || 0) + ((run.week && run.week.rule.drops) || 0) + relicLv('tanuki_drum') + (mainCharmVal('pouch') || 0);
    run.ballsThisWave = 0;
    run.hammerUsed = 0;
    run.bannerUsed = false;
    run.bulwarkUsed = 0;
    const craftSetBonus = hasArtifactSet('craft') ? 1 : 0;
    const mutPullBonus = (run.mutator && run.mutator.id === 'craftsman_day') ? 1 : 0;
    const mutTulipBonus = (run.mutator && run.mutator.id === 'tulip_bloom') ? 2 : (run.mutator && run.mutator.id === 'lucky_wind') ? 1 : 0;
    run.pinPulls = pinPullMax();
    run.wrenchLeft = 1 + (run.week ? upNow().wrenchUses || 0 : 0) + (run.marble.id === 'brass' ? 1 : 0) + craftSetBonus + mutPullBonus + relicLv('kugi_nuki');
    run.pegs.forEach(p => { if (p.pulled) p.pulled = false; }); // 拔掉的細釘下一波復原
    run.saisenPot = run.pegs.some(q => q.type === 'saisen' && brB(q)) ? Math.floor((run.saisenPot || 0) / 2) : 0;
    run.boardEv = null;
    run.kobanBuff = 0;
    run.nudgesLeft = !playOn('nudge') ? 0 : 2 + (upNow().nudgeCap || 0) + relicLv('oni_gawara') + ((run.week && run.week.rule.nudges) || 0);
    if (run.week && run.week.rule.waveParts) weekGiveParts(run.inventory, run.week.rule.waveParts);
    run.edgeSpringsLeft = [upNow().edgeSpring || 0, upNow().edgeSpring || 0];
    const tsLv = relicLv('tulip_spring');
    const tulipInit = Math.max(tsLv > 0 ? 1 + tsLv : 0, (upNow().tulipOpening || 0) + craftSetBonus + mutTulipBonus);
    if (tulipInit > 0) run.tulipOpen = Math.max(run.tulipOpen, tulipInit);
    assignLuckyPegs();
    persist();
    updatePlayHUD();
    if (eventModal && !run.week && run.wave >= 1 && featureOn('twists') && !(run.stage.id === 0 && (save.clearedStages || []).length === 0) && (run.eventsSeen || 0) < 2 && Math.random() < 0.50) {
      openParlorEvent(() => openWaveDraft());
    } else {
      openWaveDraft();
    }
  }

  // 字條上只寫「拿到什麼、付出什麼」，扣營收的直接算成金額
  function openParlorEvent(onDone) {
    const cut = rate => `−$${Math.round(run.cash * rate).toLocaleString()}`;
    const evs = [
      {
        id: 'patron_bet',
        title: L('常客下戰帖', '常連の挑戦状', 'Patron Wager'),
        get: [L('隨機御守', 'お守り', 'Random charm'), L('+1', '+1', '+1')],
        cost: [L('下波帳單', '次波の請求', 'Next bill'), L('+20%', '+20%', '+20%')],
        accept: L('接戰', '受ける', 'Take it'),
        can: () => RELICS.some(r => relicLv(r.id) < 3 && relicUnlocked(r)),
        apply: () => {
          run.eventBillMult = 1.20;
          const pool = RELICS.filter(r => relicLv(r.id) < 3 && relicUnlocked(r));
          if (pool.length) {
            const pick = pool[Math.floor(Math.random() * pool.length)];
            grantRelic(pick.id);
            addPopup(CHUTE_X / 2, 165, `${T(pick, 'name')} Lv.${relicLv(pick.id)}!`, '#a82b24');
          }
        }
      },
      {
        id: 'black_market',
        title: L('黑市零件商', '闇パーツ職人', 'Back-Alley Tinkerer'),
        get: [L('盤面 1 個零件', '盤面の部品1個', '1 part on board'), L('★+1', '★+1', '★+1')],
        cost: [L('營收', '売上', 'Cash'), cut(0.18)],
        accept: L('改裝', '頼む', 'Do it'),
        can: () => run.pegs.some(p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin' && p.type !== 'plank' && (p.level || 1) < 3),
        apply: () => {
          const cost = Math.round(run.cash * 0.18);
          run.cash = Math.max(0, run.cash - cost);
          const targets = run.pegs.filter(p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin' && p.type !== 'plank' && (p.level || 1) < 3);
          if (targets.length) {
            const p = targets[Math.floor(Math.random() * targets.length)];
            p.level = (p.level || 1) + 1;
            p.spinVel = 16;
            addPopup(p.x, p.y, `${L('黑市升 ★','闇市 ★','MOD ★')}${p.level}!`, '#a82b24');
          }
        }
      },
      {
        id: 'fever_night',
        title: L('店長招待', '店長サービス', 'On the House'),
        get: [L('下波全部袋子', '次波の全ポケット', 'All pockets next wave'), L('+1 倍', '+1倍', '+x1')],
        cost: [L('拍台次數', '台揺らし', 'Nudges'), L('減半', '半減', 'Half')],
        accept: L('好啊', 'いいね', 'Sure'),
        can: () => true,
        apply: () => {
          run.eventSlotBonus = 1;
          run.nudgesLeft = Math.max(1, Math.floor((run.nudgesLeft || 2) / 2));
        }
      },
      {
        id: 'mystery_box',
        title: L('神祕零件箱', '謎のパーツ箱', 'Mystery Crate'),
        get: [L('高階零件', '高級部品', 'High-tier parts'), L('+2', '+2', '+2')],
        cost: [L('下波彈珠', '次波の玉', 'Balls next wave'), L('−1', '−1', '−1')],
        accept: L('開箱', '開ける', 'Open it'),
        can: () => (run.dropsLeft || 0) > 2,
        apply: () => {
          run.dropsLeft = Math.max(1, run.dropsLeft - 1);
          const hi = ['split', 'mult', 'abacus'];
          for (let k = 0; k < 2; k++) {
            const pk = hi[Math.floor(Math.random() * hi.length)];
            run.inventory[pk] = (run.inventory[pk] || 0) + 1;
          }
        }
      },
      {
        id: 'master_tune',
        title: L('老匠人磨珠', '老職人の玉磨き', 'Ball Polisher'),
        get: [L('整局彈珠初值', '今局の玉の初期値', 'Ball value, all run'), L('+4', '+4', '+4')],
        cost: [L('營收', '売上', 'Cash'), cut(0.12)],
        accept: L('磨珠', '磨く', 'Polish'),
        can: () => run.cash >= 100,
        apply: () => {
          run.cash = Math.max(0, run.cash - Math.round(run.cash * 0.12));
          run.eventBaseValBonus = (run.eventBaseValBonus || 0) + 4;
        }
      },
      {
        id: 'tulip_festival',
        title: L('花瓣祭前夜', '花弁まつり前夜', 'Tulip Eve'),
        get: [L('下波花瓣', '次波の花弁', 'Tulip next wave'), L('+2 層', '+2層', '+2')],
        cost: [L('拔釘', '釘抜き', 'Peg pulls'), L('−1', '−1', '−1')],
        accept: L('賞花', '咲かせる', 'Bloom'),
        can: () => (run.wrenchLeft || 0) >= 1,
        apply: () => {
          run.tulipOpen = (run.tulipOpen || 0) + 2;
          run.wrenchLeft = Math.max(0, (run.wrenchLeft || 1) - 1);
        }
      },
      {
        id: 'dice_gamble',
        title: L('丁半賭局', '丁半勝負', 'Cho-Han Dice'),
        get: [L('55% 贏・再送零件', '55%で勝ち・部品付き', '55% win, plus a part'), `+$${Math.round(Math.round(run.cash * 0.30) * 1.5).toLocaleString()}`],
        cost: [L('輸了・送拔釘 1 次', '負け・釘抜き+1', 'Lose, get 1 peg pull'), cut(0.30)],
        accept: L('下注', '賭ける', 'Bet'),
        can: () => run.cash >= 120,
        apply: () => {
          const bet = Math.round(run.cash * 0.30);
          if (Math.random() < 0.55) {
            addRunCash(Math.round(bet * 1.5));
            const hi = ['split', 'mult', 'abacus', 'gold'];
            const pk = hi[Math.floor(Math.random() * hi.length)];
            run.inventory[pk] = (run.inventory[pk] || 0) + 1;
            addPopup(CHUTE_X / 2, 170, L('丁半大勝!', '丁半大勝!', 'DICE WIN!'), '#a82b24');
          } else {
            run.cash = Math.max(0, run.cash - bet);
            run.wrenchLeft = (run.wrenchLeft || 0) + 1;
            addPopup(CHUTE_X / 2, 170, L('惜敗 · 贈拔釘+1', '惜敗・釘抜き+1', 'LOST · +1 PULL'), '#1c5e48');
          }
        }
      },
      {
        id: 'mystery_marble',
        title: L('店主秘藏珠', '店主の秘蔵玉', 'Secret Marble'),
        get: [L('高階彈珠', '上級玉', 'High-tier marble'), L('借整局', '今局ずっと', 'All run')],
        cost: [L('下波帳單', '次波の請求', 'Next bill'), L('+10%', '+10%', '+10%')],
        accept: L('換上', '借りる', 'Borrow'),
        can: () => ['sakura', 'lucky7', 'shogun', 'taichi'].some(id => id !== run.marble.id),
        apply: () => {
          const pool = ['sakura', 'lucky7', 'shogun', 'taichi'].filter(id => id !== run.marble.id);
          const pickId = pool[Math.floor(Math.random() * pool.length)];
          const mObj = MARBLES.find(x => x.id === pickId);
          if (mObj) {
            run.marble = souledMarble(run.mode === 'campaign' ? tunedMarble(mObj) : mObj);
            run.eventBillMult = 1.10;
            addPopup(CHUTE_X / 2, 170, `${L('秘藏急援：','秘蔵貸与：','SECRET: ')}${T(mObj, 'name')}!`, '#a82b24');
          }
        }
      },
      {
        id: 'nail_master',
        title: L('釘師傅調釘', '釘師の調整', 'Nail Master'),
        get: [L('場上一種 ★1 零件', '★1部品1種類', 'One ★1 part type'), L('全升 ★2', '全部★2', 'All ★2')],
        cost: [L('營收', '売上', 'Cash'), cut(0.22)],
        accept: L('調釘', '頼む', 'Tune it'),
        can: () => run.cash >= 100 && run.pegs.some(p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin' && p.type !== 'plank' && (p.level || 1) === 1),
        apply: () => {
          run.cash = Math.max(0, run.cash - Math.round(run.cash * 0.22));
          const lv1Pegs = run.pegs.filter(p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin' && p.type !== 'plank' && (p.level || 1) === 1);
          const types = [...new Set(lv1Pegs.map(p => p.type))];
          if (types.length) {
            const pickType = types[Math.floor(Math.random() * types.length)];
            let cnt = 0;
            lv1Pegs.forEach(p => {
              if (p.type === pickType) { p.level = 2; p.spinVel = 16; cnt++; }
            });
            addPopup(CHUTE_X / 2, 170, L(`調釘整批升 ★2 (x${cnt})!`, `一括 ★2 強化 (x${cnt})!`, `BATCH ★2 (x${cnt})!`), '#a82b24');
          }
        }
      },
      {
        id: 'kids_cheer',
        title: L('小學生圍觀', '子供たちの声援', 'Kids Cheer'),
        get: [L('下波彈珠、拍台', '次波の玉と台揺らし', 'Balls & nudges'), L('各 +2', '各+2', '+2 each')],
        cost: [L('最外側兩袋', '両端ポケット', 'Outer pockets'), L('0 倍', '0倍', 'x0')],
        accept: L('回應', '応える', 'Wave back'),
        can: () => true,
        apply: () => {
          run.dropsLeft += 2;
          run.nudgesLeft = (run.nudgesLeft || 0) + 2;
          run.eventEdgeZero = true;
          addPopup(CHUTE_X / 2, 170, L('小學生喝采 +2珠 +2拍台!', '声援 +2玉 +2台揺らし!', '+2 BALLS +2 NUDGE!'), '#1c5e48');
        }
      },
      {
        id: 'blackout_neon',
        title: L('昭和停電', '昭和停電', 'Blackout'),
        get: [L('空釘孔裝上零件', '空き釘に部品', 'Parts in empty slots'), L('+2', '+2', '+2')],
        cost: [L('下波彈珠', '次波の玉', 'Balls next wave'), L('−1', '−1', '−1')],
        accept: L('搶裝', '装着', 'Install'),
        can: () => (run.dropsLeft || 0) > 2 && run.pegs.filter(p => p.type === 'empty').length >= 2,
        apply: () => {
          run.dropsLeft = Math.max(1, run.dropsLeft - 1);
          const empties = run.pegs.filter(p => p.type === 'empty');
          const pool = ['gold', 'split', 'mult', 'magnet', 'abacus'];
          for (let k = 0; k < 2 && empties.length > 0; k++) {
            const idx = Math.floor(Math.random() * empties.length);
            const p = empties.splice(idx, 1)[0];
            p.type = pool[Math.floor(Math.random() * pool.length)];
            p.level = 1; p.hits = 0; p.charge = 0; p.spin = 0; p.spinVel = 14;
          }
          addPopup(CHUTE_X / 2, 170, L('霓虹搶裝 2 零件!', 'ネオン装着 2部品!', 'NEON +2 PARTS!'), '#c9973b');
        }
      },
      {
        id: 'pawn_relic',
        title: L('黑市當鋪', '闇質屋', 'Pawnshop'),
        get: [L('1 個零件升 ★3，還有', '部品1個★3と現金', '1 part to ★3, plus'), `+$${Math.round(currentWaveBill() * 0.45).toLocaleString()}`],
        cost: [L('隨機御守', 'お守り', 'Random charm'), L('降 1 級', '−1級', '−1 Lv')],
        accept: L('典當', '質入れ', 'Pawn'),
        can: () => Object.values(run.relicLevels || {}).some(v => v > 0) && run.pegs.some(p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin' && p.type !== 'plank' && (p.level || 1) < 3),
        apply: () => {
          const ownedIds = Object.keys(run.relicLevels || {}).filter(id => (run.relicLevels[id] || 0) > 0);
          if (ownedIds.length) {
            const rid = ownedIds[Math.floor(Math.random() * ownedIds.length)];
            run.relicLevels[rid] -= 1;
            if (run.relicLevels[rid] <= 0) {
              delete run.relicLevels[rid];
              run.relics = (run.relics || []).filter(x => x !== rid);
            }
          }
          addRunCash(Math.round(currentWaveBill() * 0.45));
          const targets = run.pegs.filter(p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin' && p.type !== 'plank' && (p.level || 1) < 3);
          if (targets.length) {
            const p = targets[Math.floor(Math.random() * targets.length)];
            p.level = 3; p.spinVel = 18;
            addPopup(p.x, p.y, L('典當換 ★3 極三星!', '質入れ ★3 極み!', 'PAWN ★3 MAX!'), '#a82b24');
          }
        }
      }
    ];
    const valid = evs.filter(ev => ev.can());
    if (!valid.length) { onDone(); return; }
    const ev = valid[Math.floor(Math.random() * valid.length)];
    run.eventsSeen = (run.eventsSeen || 0) + 1;

    cgGameplayStop();
    eventTitle.textContent = ev.title;
    [['get', L('拿到', 'もらう', 'You get')], ['cost', L('付出', '代わりに', 'You pay')]].forEach(([k, head]) => {
      const el = k === 'get' ? eventGet : eventCost;
      el.innerHTML = `<em>${escHtml(head)}</em><span>${escHtml(ev[k][0])}</span><b${/\$/.test(ev[k][1]) && ev[k][1].length > 6 ? ' class="long"' : ''}>${escHtml(ev[k][1])}</b>`;
    });
    if (eventFace && window.drawStoryPortrait) window.drawStoryPortrait(eventFace, `sp${Math.min(9, run.stage.ch || 0)}`);
    setWood(eventModal);
    eventModal.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    eventAcceptBtn.textContent = ev.accept;
    eventDeclineBtn.textContent = L('不用了', 'やめておく', 'No thanks');
    eventAcceptBtn.onclick = () => {
      eventModal.classList.add('hidden');
      ev.apply();
      sfxChinJara();
      renderPartDrawer();
      updatePlayHUD();
      onDone();
    };
    eventDeclineBtn.onclick = () => {
      eventModal.classList.add('hidden');
      sfxWoodThud();
      onDone();
    };
    sfxParlorEvent();
    eventModal.classList.remove('hidden');
  }

  function resolveSegmentCollision(b, x1, y1, x2, y2, bounce, sound = 'wood', isRamp = false) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 0.001) return;
    const t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / lenSq));
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    const distX = b.x - cx;
    const distY = b.y - cy;
    const dist = Math.hypot(distX, distY);
    const minD = b.r + 5;
    if (dist < minD && dist > 0.001) {
      const nx = distX / dist;
      const ny = distY / dist;
      b.x = cx + nx * minD;
      b.y = cy + ny * minD;
      const dot = b.vx * nx + b.vy * ny;
      if (dot < 0) {
        b.vx = (b.vx - 2 * dot * nx) * bounce;
        b.vy = (b.vy - 2 * dot * ny) * bounce;
        if (ny < -0.94 && Math.abs(nx) < 0.12) {
          b.vx += (simRand() < 0.5 ? -1 : 1) * 32;
        }
        if (sound === 'wood') sfxWoodThud();
      }
      if (isRamp && ny < -0.15) {
        const len = Math.sqrt(lenSq);
        let tx = dx / len;
        let ty = dy / len;
        if (ty < 0) { tx = -tx; ty = -ty; }
        if (ty > 0.05) {
          const tanSpeed = b.vx * tx + b.vy * ty;
          if (tanSpeed < 110) {
            const boost = 110 - tanSpeed;
            b.vx += tx * boost;
            b.vy += ty * boost;
          }
        }
      }
    }
  }

  // 珠子撞釘：從 stepPhysics 拆出來。stepPhysics 有八百多行，JavaScript 引擎一直最佳化失敗、反覆重編，
  // 這段最熱的迴圈獨立成小函式才跑得快（伺服器重跑對戰要在時間上限內）。內容與原本逐字相同。
  // 導板：斜 30 度的木板，當作會讓珠子順著滑的斜坡；不算撞擊、不加錢
  function collidePlank(b, p) {
    const hl = PLANK_HL[Math.min(3, p.level || 1) - 1];
    const ex = hl * 0.866, ey = hl * 0.5 * (p.dir || 1);
    if (Math.abs(b.x - p.x) > ex + b.r + 6 || Math.abs(b.y - p.y) > hl * 0.5 + b.r + 6) return;
    resolveSegmentCollision(b, p.x - ex, p.y - ey, p.x + ex, p.y + ey, 0.55, 'wood', true);
  }

  function collidePegs(b, m, subDt, comboExtra) {
    for (const p of run.pegs) {
      if (p.type === 'empty' || p.pulled) continue;
      if (p.type === 'plank') { collidePlank(b, p); continue; }

      if (p.type === 'magnet' && (b.pegHits[p.id] || 0) === 0) {
        const mdx = p.x - b.x;
        const mdy = p.y - b.y;
        const md = Math.hypot(mdx, mdy);
        // 單機固定用舊齒輪「磁場增幅」1 級的強度；對戰與名台維持原值（有排名，伺服器也要重跑得出來）
        const soloMag = soloExtras();
        const magReach = (soloMag ? 118 : 92) * (brB(p) ? 1.5 : 1);
        const magPull = soloMag ? 490 : 400;
        if (md < magReach && md > b.r + p.r + 4) {
          const upScale = mdy < 0 ? 0.35 : 1;
          b.vx += (mdx / md) * magPull * subDt;
          b.vy += (mdy / md) * magPull * upScale * subDt;
        }
      }

      const dx = b.x - p.x;
      const dy = b.y - p.y;
      const minD = b.r + p.r;
      // 橫向或縱向距離已經超過半徑和就一定碰不到（hypot 不會小於 |dx|、|dy|），
      // 直接跳過省掉 Math.hypot；結果和原本逐一計算完全相同，伺服器重跑才跑得進時間上限
      if (dx >= minD || dx <= -minD || dy >= minD || dy <= -minD) continue;
      const dist = Math.hypot(dx, dy);
      if (p.type === 'torii') { // 朱鳥居：不碰撞，第一次穿過才算（★3 乙「千本鳥居」可算 2 次）
        const inside = dist < minD;
        const wasIn = b.toriiIn && b.toriiIn[p.id];
        (b.toriiIn || (b.toriiIn = {}))[p.id] = inside;
        if (inside && !wasIn && (b.pegHits[p.id] || 0) < (brB(p) ? 2 : 1)) {
          b.pegHits[p.id] = (b.pegHits[p.id] || 0) + 1;
          b.combos += 1;
          p.flash = 10;
          const tm = goldMul(p, p.level === 3 ? (brA(p) ? 2.35 : 2.0) : p.level === 2 ? 1.7 : 1.45);
          b.val = Math.min(9999, Math.round(b.val * tm));
          addPopup(p.x, p.y, `${L('鳥居', '鳥居', 'TORII')} x${tm}`, '#a82b24');
          sfxBrassPin(b.combos + 4);
          partLink(b, p);
          updatePlayHUD();
        }
        continue;
      }
      if (dist < minD && dist > 0.01) {
        const nx = dx / dist;
        const ny = dy / dist;
        b.x = p.x + nx * minD;
        b.y = p.y + ny * minD;

        const dot = b.vx * nx + b.vy * ny;
        const bounce = p.type === 'mult' || p.type === 'raiko' ? (brB(p) ? 1.45 : 1.16) : m.bounce;
        b.vx = (b.vx - 2 * dot * nx) * bounce + (simRand() - 0.5) * 16;
        b.vy = (b.vy - 2 * dot * ny) * bounce;
        if (ny < -0.94 && Math.abs(nx) < 0.12) {
          b.vx += (simRand() < 0.5 ? -1 : 1) * 32;
        }

        const maxHits = p.type === 'mult' || p.type === 'raiko' ? 3 : p.type === 'fan' ? 2 : 4;
        const hitCount = b.pegHits[p.id] || 0;
        if (hitCount >= maxHits) b.vy = Math.max(b.vy, 90);

        if ((b.pegCd[p.id] || 0) <= 0 && hitCount < maxHits) {
          b.pegCd[p.id] = 0.18;
          b.pegHits[p.id] = hitCount + 1;
          if (run.vsReview) vsReviewHit(b, p);

          p.flash = 10;
          if (p.type === 'split') p.spinVel = 15;
          b.combos += 1;
          if (b.combos === 10 || b.combos === 15 || b.combos === 20) {
            run.slowMoTimer = Math.max(run.slowMoTimer || 0, 0.24);
            run.slowMoScale = 0.38;
            run.feverFlash = 0.9;
            run.shake = Math.max(run.shake || 0, 5);
            run.rings.push({ x: b.x, y: b.y, r: b.r + 4, maxR: 88, color: '#fde047', life: 1 });
            spawnSpark(b.x, b.y, '#fde047', 12);
            addPopup(b.x, b.y - 18, `${b.combos}${L('連擊!!','連鎖!!',' COMBO!!')}`, '#fde047');
            sfxShowaJackpot(1);
          }

          // 奪印鎚（主線御守）：每波前幾次撞到的零件當場升星，這一下就照新星數算
          if (run.hammerUsed < (mainCharmVal('hammer') || 0) && isModPeg(p) && (p.level || 1) < 3) {
            run.hammerUsed += 1;
            p.level = (p.level || 1) + 1;
            p.spinVel = 18;
            if (p.level === 3 && !p.branch) p.branch = 'a';
            addPopup(p.x, p.y - 30, `${L('奪印','奪印','SEAL')} ★${p.level}`, '#a82b24');
          }

          const starMul = (p.level === 3 ? 2.6 : p.level === 2 ? 1.75 : 1) * (p.gold && p.type !== 'basic' ? GOLD_MUL : 1) * partShare(b) * (brA(p) && BRANCH_ADD_A.has(p.type) ? 1.35 : 1);

          if (p.type !== 'pin') {
            if (run.vs) versusToll(b, p);
            run.rings.push({ x: p.x, y: p.y, r: p.r, maxR: p.r + 22, color: run.theme.rail, life: 1 });
            spawnSpark(p.x + nx * p.r, p.y + ny * p.r, m.baseCol, 4);
            if (!b.anvilUsed && hasRelic('heavy_anvil')) {
              b.anvilUsed = true;
              const anvilMul = relicLv('heavy_anvil') === 3 ? 3.0 : relicLv('heavy_anvil') === 2 ? 2.3 : 1.8;
              b.val = Math.min(9999, Math.round(b.val * anvilMul));
              addPopup(p.x, p.y - 16, `${L('鐵砧x', '金床x', 'ANVIL x')}${anvilMul}`, '#a82b24');
            }
          }

          // Relic & Marble hit triggers
          if (hasRelic('maneki') && b.combos % 5 === 0) {
            const mkLv = relicLv('maneki');
            const mkCash = mkLv === 3 ? 85 : mkLv === 2 ? 50 : 25;
            addRunCash(mkCash);
            addPopup(b.x, b.y, `${L('貓鈴+$', '猫鈴+$', 'CAT+$')}${mkCash}`, '#1c5e48');
          }
          // 極印鎚：升星零件撞一次就生一次錢，獎勵把零件疊成 ★2／★3
          if (hasRelic('kiwami_seal') && p.type !== 'pin' && p.type !== 'basic' && (p.level || 1) >= 2) {
            const ksLv = relicLv('kiwami_seal');
            const ksTable = [[12, 26], [22, 46], [36, 75]][ksLv - 1];
            const ksCash = p.level >= 3 ? ksTable[1] : ksTable[0];
            addRunCash(ksCash);
            addPopup(p.x, p.y - 14, `${L('極印+$', '極印+$', 'HALLMARK+$')}${ksCash}`, '#c9973b');
          }
          // 鯉幟吹流：連擊養到門檻，這顆珠的幣值直接翻上去（一顆只吃一次）
          if (hasRelic('koi_nobori') && !b.koiUsed) {
            const knLv = relicLv('koi_nobori');
            const knReq = knLv === 3 ? 8 : knLv === 2 ? 10 : 12;
            if (b.combos >= knReq) {
              const knMul = knLv === 3 ? 1.55 : knLv === 2 ? 1.40 : 1.30;
              b.koiUsed = true;
              b.val = Math.min(9999, Math.round(b.val * knMul));
              addPopup(b.x, b.y - 20, `${L('鯉幟 x', '鯉幟 x', 'KOI x')}${knMul}`, '#24508f');
            }
          }
          if (m.id === 'glass' && b.combos % 4 === 0 && (b.glassLifts || 0) < 3) {
            b.glassLifts = (b.glassLifts || 0) + 1;
            b.vy = Math.min(b.vy, -290);
            b.val = Math.min(9999, Math.round(b.val * 1.10));
            addPopup(b.x, b.y - 10, L('彈躍 x1.10', '弾躍 x1.10', 'LIFT x1.10'), '#a82b24');
          }
          if (m.id === 'koban' && p.type !== 'pin' && p.type !== 'basic') {
            const kbCash = 30 * (p.level || 1);
            addRunCash(kbCash);
            addPopup(b.x, b.y - 10, `+$${kbCash}`, '#deb02c');
          }
          if (m.id === 'lucky7' && b.combos % 7 === 0) {
            addRunCash(77);
            b.val = Math.min(9999, Math.round(b.val * 1.35));
            run.hitStop = Math.max(run.hitStop || 0, 0.042);
            triggerHaptic([18, 24, 38]);
            addPopup(b.x, b.y, L('七福+$77', '七福+$77', '7x +$77'), '#a82b24');
          }
          if (m.id === 'iron' && p.type !== 'pin') {
            b.val = Math.min(9999, b.val + 6);
          }
          if (m.souls) { // 裝在珠上的魂
            if (p.type === 'pin') { if (hasSoul(m, 'amber')) b.val = Math.min(9999, b.val + SOULS.amber.val); }
            else if (hasSoul(m, 'iron')) b.val = Math.min(9999, b.val + SOULS.iron.val);
            if (hasSoul(m, 'koban') && p.type !== 'pin' && p.type !== 'basic') {
              const skCash = SOULS.koban.val * (p.level || 1);
              addRunCash(skCash);
              addPopup(b.x, b.y - 22, `+$${skCash}`, SOULS.koban.ink);
            }
            if (hasSoul(m, 'lucky7') && b.combos % 7 === 0) {
              addRunCash(SOULS.lucky7.val);
              addPopup(b.x, b.y - 14, `${L('七福魂', '七福魂', 'SOUL')} +$${SOULS.lucky7.val}`, SOULS.lucky7.ink);
            }
          }

          let hitAdd = m.hitBonus;
          if (b.combos >= 4 && comboExtra > 0) hitAdd += comboExtra;
          if (hitAdd > 0 && p.type !== 'pin') addRunCash(hitAdd);

          // 淺草: 雷門大提燈 (every 6 non-pin peg hits triggers fireworks bonus; 2x faster with synergy)
          if (p.type !== 'pin' && run.gimmick && run.gimmick.ch === 7) {
            run.gimmick.lanternHits += run.synergyActive ? 2 : 1;
            if (run.gimmick.lanternHits >= 6) {
              run.gimmick.lanternHits = 0;
              const fwBonus = 65 * (run.wave + 1);
              const fwGot = addGimmickCash(fwBonus);
              run.shake = 7;
              run.rings.push({ x: 278, y: 134, r: 22, maxR: 130, color: '#fde047', life: 1 });
              spawnSpark(278, 134, '#fde047', 16);
              addPopup(278, 134, `${L('雷門+$', '雷門+$', 'GATE+$')}${fwGot}`, '#d13429');
              sfxChinJara();
            }
          }

          if (p.lucky) {
            p.lucky = false;
            const luckyAmt = ((run.mutator && run.mutator.id === 'golden_fever') ? 50 : (run.week && run.week.rule.luckyPay) || 35) * (run.vs ? (vsCharmVal(run.vs.ctx === 1 ? 1 : 0, 'bell') || 1) : 1);
            addRunCash(luckyAmt);
            spawnSpark(p.x, p.y, '#fde047', 12);
            addPopup(p.x, p.y - 16, `${L('幸運釘+$', '幸運釘+$', 'LUCKY+$')}${luckyAmt}`, '#d48d1d');
            sfxChinJara();
          }

          if (p.type === 'pin') {
            const bpLv = relicLv('brass_polish');
            const bpAdd = bpLv === 3 ? 18 : bpLv === 2 ? 11 : bpLv === 1 ? 5 : 0;
            const mutPinAdd = (run.mutator && run.mutator.id === 'hot_brass') ? 3 : 0;
            let g = 2 + run.basicBonus + bpAdd + mutPinAdd;
            if (m.id === 'amber') {
              b.val = Math.min(9999, b.val + 8);
              if (simRand() < 0.35) g += 20;
            }
            addRunCash(g);
            sfxBrassPin(b.combos);
          } else if (p.type === 'basic') {
            if (run.boardEv && run.boardEv.pegId === p.id) boardEvPrize(b, run.boardEv);
            const baseGain = (m.id === 'iron' ? 18 : 6) + run.basicBonus;
            addRunCash(baseGain);
            addPopup(p.x, p.y, `+${baseGain + hitAdd}`, INK);
            sfxBrassPin(b.combos);
          } else if (p.type === 'senryo') {
            const add = Math.round(45 * starMul);
            b.val = Math.min(9999, b.val + add);
            addPopup(p.x, p.y, `+${add}`, '#a82b24');
            sfxBrassPin(b.combos + 5);
          } else if (p.type === 'raiko') {
            const multVal = goldMul(p, p.level === 3 ? 2.8 : p.level === 2 ? 2.3 : 1.9);
            b.val = Math.min(9999, Math.round(b.val * multVal));
            addPopup(p.x, p.y, `x${multVal}`, '#a82b24');
            sfxWoodThud();
          } else if (p.type === 'gold') {
            const add = Math.round(18 * starMul);
            b.val = Math.min(9999, b.val + add);
            if (brB(p)) addRunCash(Math.round(14 * starMul));
            addPopup(p.x, p.y, `+${add}`, '#a82b24');
            sfxBrassPin(b.combos + 3);
          } else if (p.type === 'mult') {
            const multVal = goldMul(p, p.level === 3 ? (brA(p) ? 2.5 : 2.1) : p.level === 2 ? 1.75 : 1.45);
            // 單機：同一面太鼓對同一顆珠只倍乘一次，之後只彈飛（以前最多連乘 3 次，★3 一面就 x9）；★3 乙「遠鳴」可 2 次
            if (run.vs || hitCount === 0 || (brB(p) && hitCount === 1)) {
              b.val = Math.min(9999, Math.round(b.val * multVal));
              addPopup(p.x, p.y, `x${multVal}`, '#a82b24');
            }
            sfxWoodThud();
          } else if (p.type === 'magnet') {
            const rtLv = relicLv('red_thread');
            if (rtLv > 0) {
              const rtCash = rtLv === 3 ? 90 : rtLv === 2 ? 55 : 28;
              const rtVal = rtLv === 3 ? 40 : rtLv === 2 ? 24 : 12;
              addRunCash(Math.round(rtCash * starMul));
              b.val = Math.min(9999, b.val + Math.round(rtVal * starMul));
              addPopup(p.x, p.y, `${L('紅線+$', '赤糸+$', 'THREAD+$')}${rtCash}`, '#a82b24');
            } else {
              const g = Math.round(8 * starMul);
              addRunCash(g);
              addPopup(p.x, p.y, `+${g}`, '#255c8a');
            }
            sfxBrassPin(b.combos);
          } else if (p.type === 'recycle') {
            const charges = (p.level >= 2 ? 2 : 1) + (brB(p) ? 1 : 0);
            const bonus = Math.round((p.level === 3 ? 45 : p.level === 2 ? 25 : 10) * (p.gold ? GOLD_MUL : 1) * (brA(p) ? 1.5 : 1));
            // 一顆珠整趟最多重射 charges 次：重射後再撞到只會補到上限，已用掉的不再回來（以前每撞一次就補滿，可無限重射）
            b.recycleLeft = Math.max(b.recycleLeft || 0, charges - (b.recycleUsed || 0));
            b.recycleBonus = Math.max(b.recycleBonus || 0, bonus);
            b.hasRecycle = b.recycleLeft > 0;
            addPopup(p.x, p.y, p.level >= 2 ? `${L('返魂×', '返魂×', 'RECYCLE×')}${b.recycleLeft}` : L('返魂', '返魂', 'RECYCLE'), '#1c5e48');
            sfxBrassPin(b.combos + 2);
          } else if (p.type === 'gong') {
            p.hits += 1;
            sfxWoodThud();
            const deLv = relicLv('daruma_eye');
            const req = Math.max(1, (deLv >= 2 ? 2 : deLv === 1 ? 3 : 4) - (brB(p) ? 1 : 0));
            if (p.hits >= req) {
              p.hits = 0;
              const boost = Math.round(15 * starMul / partShare(b) * (deLv >= 3 ? 1.5 : 1));
              run.balls.forEach(ob => { ob.val = Math.min(9999, ob.val + Math.round(boost * partShare(ob))); });
              run.shake = 6;
              addPopup(p.x, p.y, `${L('銅鑼+', '銅鑼+', 'GONG+')}${boost}`, '#a82b24');
              sfxChinJara();
            }
          } else if (p.type === 'piggy') {
            p.hits += 1;
            sfxBrassPin(b.combos);
            const deLv = relicLv('daruma_eye');
            const req = Math.max(1, (deLv >= 2 ? 1 : deLv === 1 ? 2 : 3) - (brB(p) ? 1 : 0));
            if (p.hits >= req) {
              p.hits = 0;
              const g = Math.round(90 * starMul * (deLv >= 3 ? 1.5 : 1));
              addRunCash(g);
              run.tulipOpen = Math.min(3, run.tulipOpen + 1);
              run.shake = 6;
              addPopup(p.x, p.y, `${L('達摩+', '達磨+', 'DARUMA+')}${g}`, '#a82b24');
              sfxChinJara();
            }
          } else if (p.type === 'abacus') {
            const add = Math.round(4 * Math.min(brB(p) ? 20 : 12, b.combos) * starMul);
            b.val = Math.min(9999, b.val + add);
            addPopup(p.x, p.y, `${L('算盤+', '算盤+', 'ABACUS+')}${add}`, '#5c3419');
            sfxBrassPin(b.combos);
          } else if (p.type === 'fan') {
            if ((b.totalFanHits || 0) < (brB(p) ? 5 : 3)) {
              b.totalFanHits = (b.totalFanHits || 0) + 1;
              b.vy = -480;
              b.vx += (simRand() - 0.5) * 110;
            }
            const add = Math.round(20 * starMul);
            b.val = Math.min(9999, b.val + add);
            addPopup(p.x, p.y, `${L('順風+', '順風+', 'WIND+')}${add}`, '#a82b24');
            sfxPinwheel();
          } else if (p.type === 'omikuji') {
            const roll = simRand();
            const great = p.level === 3 ? 0.42 : p.level === 2 ? 0.36 : 0.30;
            if (roll < great) {
              const gm2 = brA(p) ? 1.9 : 1.6;
              b.val = Math.min(9999, Math.round(b.val * gm2));
              addPopup(p.x, p.y, `${L('大吉', '大吉', 'GREAT')} x${gm2}`, '#a82b24');
              sfxChinJara();
            } else if (roll < 0.85 || brB(p)) {
              const add = Math.round(25 * starMul);
              b.val = Math.min(9999, b.val + add);
              addPopup(p.x, p.y, `${L('吉', '吉', 'GOOD')} +${add}`, '#1c5e48');
              sfxBrassPin(b.combos + 2);
            } else {
              b.val = Math.max(1, Math.round(b.val * 0.7));
              addPopup(p.x, p.y, L('凶 x0.7', '凶 x0.7', 'BAD x0.7'), '#5c3419');
              sfxWoodThud();
            }
          } else if (p.type === 'saisen') {
            const dep = Math.round(40 * starMul);
            run.saisenPot = (run.saisenPot || 0) + dep;
            addPopup(p.x, p.y, `${L('存', '貯', 'BANK')} +$${dep}`, '#5c3419');
            sfxBrassPin(b.combos + 1);
          } else if (p.type === 'dohyo') {
            const mid = (22 + CHUTE_X) / 2;
            // 推力跟離中央多遠成正比，才不會推過頭
            const k = p.level === 3 ? 2.2 : p.level === 2 ? 1.9 : 1.6;
            b.vx = (mid - b.x) * k;
            b.dohyoLv = Math.max(b.dohyoLv || 0, p.level || 1);
            if (brA(p)) b.dohyoA = true;
            if (brB(p)) b.val = Math.min(9999, b.val + 30);
            addRunCash(Math.round(5 * starMul));
            addPopup(p.x, p.y, L('押し出し', '押し出し', 'PUSH'), '#5c3419');
            sfxWoodThud();
          } else if (p.type === 'lantern') {
            const gain = Math.round((12 + p.charge) * starMul);
            p.charge = Math.min(brB(p) ? 150 : 90, p.charge + 6);
            addRunCash(gain);
            addPopup(p.x, p.y, `${L('點燈+$', '点灯+$', 'LANTERN+$')}${gain}`, '#c8342b');
            sfxBrassPin(b.combos + 1);
          } else if (p.type === 'split' && !b.splitUsed && run.balls.length < 24) {
            b.splitUsed = true;
            b.thin = true;
            save.dailyStats.mergesOrSplits = (save.dailyStats.mergesOrSplits || 0) + 1;
            const kzLv = relicLv('kazaguruma');
            const kzAdd = kzLv === 3 ? 11 : kzLv === 2 ? 6 : kzLv === 1 ? 3 : 0;
            const baseV = b.val + kzAdd;
            const taichiDilute = m.id === 'taichi' ? 0.78 : 1;
            const motherRate = (p.level >= 3 ? 0.38 : p.level === 2 ? 0.50 : 0.45) * taichiDilute;
            const cloneRate = (p.level >= 3 ? 0.34 : p.level === 2 ? 0.46 : 0.42) * taichiDilute;
            b.val = Math.max(3, Math.round((baseV + (p.level >= 2 ? 2 : 0)) * motherRate));
            const cloneVal = Math.max(3, Math.round(baseV * cloneRate * (brB(p) ? 1.35 : 1)));
            const countNew = (p.level >= 3 ? 2 : 1) + (m.id === 'taichi' ? 1 : 0) + (brA(p) ? 1 : 0);
            for (let cIdx = 0; cIdx < countNew; cIdx++) {
              run.balls.push({
                owner: b.owner || 0,
                x: b.x + (cIdx === 0 ? 6 : -6), y: b.y,
                vx: -b.vx * 0.85 + (cIdx === 0 ? 75 : -75), vy: b.vy,
                r: b.r, val: cloneVal, combos: b.combos, splitUsed: true, thin: true, nudgeN: b.nudgeN || 0, nudgeT: b.nudgeT || 0, hasRecycle: b.hasRecycle, recycleLeft: b.recycleLeft ? 1 : 0, recycleBonus: b.recycleBonus || 0, recycleUsed: b.recycleUsed || 0,
                anvilUsed: b.anvilUsed, taxed: b.taxed, gimmickUsed: b.gimmickUsed, gatePassed: b.gatePassed,
                steamCount: b.steamCount || 0, mintBoost: b.mintBoost || 1, chainN: b.chainN || 0, inPlay: true,
                anchorX: b.x, anchorY: b.y, anchorTime: 0, escapeCount: 0, phaseTimer: 0,
                pegCd: { [p.id]: 0.22 }, pegHits: { [p.id]: 1 }, trail: []
              });
            }
            addPopup(p.x, p.y, p.level >= 3 ? L('三珠分流','三玉分裂','TRIPLE!') : L('分流','分裂','SPLIT!'), '#1f5e63');
            if (p.level >= 3) {
              run.hitStop = Math.max(run.hitStop || 0, 0.038);
              triggerHaptic([15, 20, 28]);
            }
            sfxPinwheel();
          } else if (p.type === 'split' && (b.pegHits[p.id] || 0) === 1) {
            // 順風：已經分裂過的珠子撞到另一個風車，改成加幣值（每個風車每顆珠只算第一次；剛分出來的那個已記過一次，不會重複拿）
            const add = Math.round(PINWHEEL_WIND * starMul);
            b.val = Math.min(9999, b.val + add);
            addPopup(p.x, p.y, `${L('順風+', '追い風+', 'WIND+')}${add}`, '#1f5e63');
            sfxPinwheel();
          }
          partLink(b, p);
          updatePlayHUD();
        }
      }
    }
  }

  // ---- 零件連動（2026-12-15 使用者：玩起來就只有這樣嗎 → 排零件要像拼圖）----
  // 兩個零件距離夠近就用注連繩連起來；同一顆珠子「接連」撞到相連的零件，連動層數 +1，
  // 每層幣值多 4%（最多 5 層）。指定的七組搭配另有效果。只在單機，對戰盤面不變
  // ---- ★3 改裝分支（2026-12-15 使用者選）：升到 ★3 時二選一。甲＝本體更強，乙＝換一種玩法。只在單機 ----
  // 甲乙各是 [名稱, 效果]，三語
  const BRANCHES = {
    gold: { a: [['純金', '純金', 'Pure Gold'], ['+$ 再 ×1.35', '+$ さらに×1.35', '+$ ×1.35 more']],
      b: [['撒金', '金まき', 'Gold Toss'], ['每撞另給現金', '当たるたび現金', 'Cash every hit']] },
    mult: { a: [['大太鼓', '大太鼓', 'Great Taiko'], ['倍率 ×2.1→×2.5', '倍率 ×2.1→×2.5', '×2.1 → ×2.5']],
      b: [['遠鳴', '遠鳴り', 'Far Echo'], ['彈更遠，同珠可乘 2 次', '遠くへ弾き、同じ玉に2回', 'Longer bounce, 2 uses a ball']] },
    split: { a: [['千本風車', '千本風車', 'Thousand Vanes'], ['多分 1 顆', '分裂 +1玉', '1 extra split']],
      b: [['旋風', 'つむじ風', 'Whirlwind'], ['分出的珠幣值 ×1.35', '分裂玉の価値 ×1.35', 'Split balls ×1.35']] },
    piggy: { a: [['大達摩', '大達磨', 'Great Daruma'], ['爆發賞金 ×1.35', '爆発賞金 ×1.35', 'Burst cash ×1.35']],
      b: [['開眼', '開眼', 'Open Eyes'], ['少撞 1 次就爆', '1回少なく爆発', 'Bursts 1 hit sooner']] },
    magnet: { a: [['金磁', '金磁石', 'Gold Magnet'], ['現金 ×1.35', '現金 ×1.35', 'Cash ×1.35']],
      b: [['巨磁', '巨大磁石', 'Giant Magnet'], ['吸力範圍 ×1.5', '吸引範囲 ×1.5', 'Pull range ×1.5']] },
    recycle: { a: [['回春', '若返り', 'Renewal'], ['重射加值 ×1.5', '再発射ボーナス ×1.5', 'Relaunch bonus ×1.5']],
      b: [['輪迴', '輪廻', 'Rebirth'], ['重射次數 +1', '再発射 +1回', '+1 relaunch']] },
    gong: { a: [['大銅鑼', '大銅鑼', 'Great Gong'], ['全場加值 ×1.35', '全玉ボーナス ×1.35', 'All-ball bonus ×1.35']],
      b: [['急鳴', '早鳴り', 'Quick Ring'], ['少撞 1 次就響', '1回少なく鳴る', 'Rings 1 hit sooner']] },
    abacus: { a: [['金算盤', '金そろばん', 'Gold Abacus'], ['加值 ×1.35', '加算 ×1.35', 'Bonus ×1.35']],
      b: [['長算', '長算', 'Long Count'], ['連擊算到 20', '連鎖20まで計算', 'Counts combo to 20']] },
    fan: { a: [['金扇', '金扇', 'Gold Fan'], ['加值 ×1.35', '加算 ×1.35', 'Bonus ×1.35']],
      b: [['大風', '大風', 'Gale'], ['每珠可吹 5 次', '1玉5回まで', '5 blows a ball']] },
    lantern: { a: [['百目燈', '百目灯', 'Hundred Eyes'], ['燈火 ×1.35', '灯火 ×1.35', 'Flame ×1.35']],
      b: [['長明', '常夜灯', 'Everlit'], ['蓄熱上限 90→150', '蓄熱上限 90→150', 'Heat cap 90 → 150']] },
    torii: { a: [['大鳥居', '大鳥居', 'Great Torii'], ['倍率 ×2→×2.35', '倍率 ×2→×2.35', '×2 → ×2.35']],
      b: [['千本鳥居', '千本鳥居', 'Thousand Gates'], ['每珠可穿 2 次', '1玉2回くぐる', '2 passes a ball']] },
    omikuji: { a: [['大大吉', '大大吉', 'Super Luck'], ['大吉 ×1.6→×1.9', '大吉 ×1.6→×1.9', 'Best luck ×1.6 → ×1.9']],
      b: [['御守', 'お守り', 'Warded'], ['不會抽到凶', '凶が出ない', 'No bad luck']] },
    saisen: { a: [['大賽錢', '大賽銭', 'Great Offering'], ['存款 ×1.35', '貯金 ×1.35', 'Savings ×1.35']],
      b: [['積德', '徳積み', 'Good Deeds'], ['過波留一半', '次の波に半分残る', 'Half carries over']] },
    dohyo: { a: [['大關', '大関', 'Ozeki'], ['大當倍率再 +3', '大当り倍率 さらに+3', 'Jackpot +3 more']],
      b: [['押出', '押し出し', 'Push Out'], ['推的時候幣值 +$30', '押すとき +$30', '+$30 on push']] }
  };
  const BRANCH_ADD_A = new Set(['gold', 'piggy', 'gong', 'abacus', 'fan', 'lantern', 'saisen', 'magnet']);
  const brA = p => !!(run && !run.vs && p.level === 3 && p.branch === 'a');
  const brB = p => !!(run && !run.vs && p.level === 3 && p.branch === 'b');
  function openBranchPick(peg) {
    const bd = BRANCHES[peg.type];
    if (!bd || !run || run.vs) return;
    const old = document.getElementById('branchModal');
    if (old) old.remove();
    // 工作檯：升滿的零件夾在檯鉗上，兩個改裝件並排放著，點哪個就裝哪個
    const wrap = document.createElement('div');
    wrap.id = 'branchModal';
    wrap.className = 'modal show-modal branch-modal';
    wrap.innerHTML = `<div class="show-tray"><h2 class="draft-sign">${escHtml(T(PARTS[peg.type], 'name'))} ★3</h2>
      <div class="bench"><div class="bench-vise"><canvas width="252" height="252"></canvas></div><div class="bench-row"></div></div></div>`;
    setWood(wrap);
    wrap.style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    const pc = wrap.querySelector('canvas').getContext('2d');
    pc.setTransform(3, 0, 0, 3, 126, 126);
    drawShowaPeg(pc, peg.type, 0, 0, 24, run.theme, 2, 0.3, false, 3);
    const row = wrap.querySelector('.bench-row');
    ['a', 'b'].forEach(k => {
      const [name, fx] = bd[k].map(x => L(...x));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bench-part bench-${k}`;
      const sil = BRANCH_SIL[`${peg.type}_${k}`];
      btn.innerHTML = `<i class="bench-disc">${sil ? `<img src="${silCanvas(sil, '#fff8ea', 0, `br_${peg.type}_${k}`).toDataURL()}" alt="" />` : ''}</i><span class="bench-tag"><b>${escHtml(name)}</b><small>${escHtml(fx)}</small></span>`;
      btn.addEventListener('click', () => {
        if (wrap.classList.contains('picked')) return;
        wrap.classList.add('picked');
        btn.classList.add('chosen');
        lessonPass('branch');
        peg.branch = k;
        peg.spinVel = 18;
        sfxChinJara();
        setTimeout(() => { wrap.remove(); addPopup(peg.x, peg.y - 26, name, '#a82b24'); }, 380); // 裝上去的動作演完才收
      });
      row.appendChild(btn);
    });
    (eventModal.parentNode || document.body).appendChild(wrap);
  }

  // ---- 盤面事件（2026-12-15 使用者選）：波中隨機出現限時金釘／走來走去的招財貓，撞到有大獎 ----
  // 只在單機戰役、每日、無盡；本週名台與對戰不出，免得名台分數要重新校準
  const BOARD_EV_CHANCE = 0.3;
  function boardEvOn() { return !!(run && !run.vs && !run.week && !run.coachStep && run.mode !== 'versus' && playOn('twists')); }
  function maybeSpawnBoardEv() {
    if (!boardEvOn() || run.boardEv || Math.random() >= BOARD_EV_CHANCE) return;
    if (Math.random() < 0.6) {
      const cands = run.pegs.filter(p => p.type === 'basic' && !p.lucky && p.y > 160 && p.y < H - 150);
      if (!cands.length) return;
      const pg = cands[Math.floor(Math.random() * cands.length)];
      const kind = ['kin', 'koban', 'tsuchi', 'hoshi'][Math.floor(Math.random() * 4)];
      run.boardEv = { kind, pegId: pg.id, x: pg.x, y: pg.y, life: 14, max: 14 };
      addPopup(pg.x, pg.y - 26, `${boardEvName(kind)}！`, EV_COL[kind]);
    } else {
      const y = 300 + Math.random() * 180;
      run.boardEv = { kind: 'neko', x: 60 + Math.random() * 60, y, vx: 70 + Math.random() * 30, r: 17, life: 16, max: 16 };
      addPopup(run.boardEv.x + 30, y - 30, L('招財貓出沒！', '招き猫出現！', 'LUCKY CAT!'), '#a82b24');
    }
    sfxBrassPin(6);
  }
  function boardEvName(kind) {
    return kind === 'kin' ? L('限時金釘', '時限金釘', 'Gold Coin')
      : kind === 'koban' ? L('小判', '小判', 'Koban')
      : kind === 'tsuchi' ? L('打出小鎚', '打ち出の小槌', 'Lucky Mallet')
      : kind === 'hoshi' ? L('金星燈', '金星灯', 'Gold Star')
      : L('招財貓', '招き猫', 'Lucky Cat');
  }
  function boardEvPrize(b, ev) {
    const bill = Math.max(300, currentWaveBill());
    run.boardEv = null;
    run.boardEvHits = (run.boardEvHits || 0) + 1;
    run.rings.push({ x: ev.x, y: ev.y, r: 10, maxR: 110, color: '#fde047', life: 1 });
    spawnSpark(ev.x, ev.y, '#fde047', 22);
    run.shake = Math.max(run.shake || 0, 7);
    run.hitStop = Math.max(run.hitStop || 0, 0.05);
    triggerHaptic([20, 30, 40]);
    sfxShowaJackpot(2);
    if (ev.kind === 'kin') {
      const g = Math.round(bill * 0.10);
      addRunCash(g);
      addPopup(ev.x, ev.y - 20, `${L('金釘', '金釘', 'GOLD')} +$${g}`, '#b8860b');
    } else if (ev.kind === 'koban') {
      // 小判：這波之後每顆發射的珠，幣值都多一筆
      const add = Math.max(10, Math.round(bill * 0.012));
      run.kobanBuff = (run.kobanBuff || 0) + add;
      addPopup(ev.x, ev.y - 20, `${L('小判・每珠 +$', '小判・毎玉 +$', 'KOBAN · +$')}${add}`, '#b8860b');
    } else if (ev.kind === 'tsuchi') {
      // 打出小鎚：多一顆珠，撞到的這顆幣值 x1.5
      run.dropsLeft += 1;
      b.val = Math.min(9999, Math.round(b.val * 1.5));
      addPopup(ev.x, ev.y - 20, L('小鎚・珠 +1', '小槌・玉 +1', 'MALLET · +1 BALL'), '#a82b24');
    } else if (ev.kind === 'hoshi') {
      // 金星燈：中央大當花瓣全開，另給一點現金
      run.tulipOpen = Math.max(run.tulipOpen || 0, 3);
      const g = Math.round(bill * 0.04);
      addRunCash(g);
      addPopup(ev.x, ev.y - 20, `${L('金星燈・花開', '金星灯・開花', 'STAR · TULIP')} +$${g}`, '#b8860b');
    } else {
      const g = Math.round(bill * 0.06);
      addRunCash(g);
      b.val = Math.min(9999, b.val * 2);
      addPopup(ev.x, ev.y - 24, `${L('招財', '招福', 'LUCKY')} x2 +$${g}`, '#a82b24');
    }
  }
  function updateBoardEv(dt) {
    const ev = run && run.boardEv;
    if (!ev) return;
    ev.life -= dt;
    if (ev.kind === 'neko') {
      ev.x += ev.vx * dt;
      if (ev.x < 50) { ev.x = 50; ev.vx = Math.abs(ev.vx); }
      if (ev.x > CHUTE_X - 50) { ev.x = CHUTE_X - 50; ev.vx = -Math.abs(ev.vx); }
    }
    if (ev.life <= 0) run.boardEv = null;
  }
  function collideBoardEv(b) {
    const ev = run.boardEv;
    if (!ev || ev.kind !== 'neko') return;
    const dx = b.x - ev.x, dy = b.y - ev.y, d = Math.hypot(dx, dy), minD = b.r + ev.r;
    if (d >= minD || d < 0.01) return;
    const nx = dx / d, ny = dy / d;
    b.x = ev.x + nx * minD; b.y = ev.y + ny * minD;
    const dot = b.vx * nx + b.vy * ny;
    if (dot < 0) { b.vx -= 1.9 * dot * nx; b.vy -= 1.9 * dot * ny; }
    boardEvPrize(b, ev);
  }
  function drawBoardEv(c) {
    const ev = run && run.boardEv;
    if (!ev) return;
    const t = performance.now() / 1000;
    const left = Math.max(0, ev.life / ev.max);
    c.save();
    c.translate(ev.x, ev.y);
    if (ev.kind !== 'neko') {
      // 限時目標：金色光暈＋剪影＋外圈紅色倒數
      const pulse = 0.5 + 0.5 * Math.sin(t * 8);
      const g = c.createRadialGradient(0, 0, 4, 0, 0, 32);
      g.addColorStop(0, `rgba(253, 224, 71, ${0.5 + pulse * 0.3})`);
      g.addColorStop(1, 'rgba(253, 224, 71, 0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 32, 0, Math.PI * 2); c.fill();
      c.drawImage(silCanvas(EV_SIL[ev.kind], EV_COL[ev.kind], t), -20, -20, 40, 40);
      c.strokeStyle = '#a82b24'; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.arc(0, 0, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); c.stroke();
    } else {
      // 招財貓：朱色正面剪影、會招手，腳下一道影子與剩餘時間
      c.fillStyle = 'rgba(0, 0, 0, 0.22)';
      c.beginPath(); c.ellipse(0, 21, 15, 3.5, 0, 0, Math.PI * 2); c.fill();
      c.drawImage(silCanvas(EV_SIL.neko, EV_COL.neko, Math.sin(t * 9) * 0.3), -22, -22, 44, 44);
      c.fillStyle = 'rgba(36, 25, 18, 0.25)'; c.fillRect(-14, 25, 28, 3);
      c.fillStyle = '#a82b24'; c.fillRect(-14, 25, 28 * left, 3);
    }
    c.restore();
  }

  // ---- 連鎖演出（單機＋非名台）----
  const soloExtras = () => !!(run && !run.vs && !run.week);
  // 連鎖演出：同一顆珠撞過 CHAIN_MIN 個零件以上才演，而且要刷新這一波的最高分，免得每顆都演很拖
  const CHAIN_MIN = 5, CHAIN_SHOW = 1.5;
  function chainHit(b) {
    b.chainN = (b.chainN || 0) + 1;
    if (b.chainN !== CHAIN_MIN || run.chainSlowWave === run.wave) return;
    run.chainSlowWave = run.wave; // 慢動作一波最多一次
    run.slowMoTimer = Math.max(run.slowMoTimer || 0, 0.35);
    run.slowMoScale = 0.35;
  }
  function chainLand(b, val, earned) {
    if (run.vs || (b.chainN || 0) < CHAIN_MIN || earned <= 0) return false;
    if (run.chainBestWave !== run.wave) { run.chainBestWave = run.wave; run.chainBest = 0; }
    if (earned <= run.chainBest) return false;
    run.chainBest = earned;
    run.chainShows = (run.chainShows || 0) + 1;
    run.chainShow = { n: b.chainN, val: Math.round(val), total: earned, t0: performance.now() };
    return true;
  }
  function drawChain(c) {
    if (!run || run.vs) return;
    c.save();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    run.balls.forEach(b => {
      if (!b.inPlay || (b.chainN || 0) < 3) return;
      c.font = `900 ${Math.min(22, 12 + b.chainN)}px "Noto Serif TC", serif`;
      c.lineWidth = 3.5; c.strokeStyle = '#fbf5e6'; c.fillStyle = '#a82b24';
      const tx = `${b.chainN}${L('連鎖', '連鎖', ' chain')}`;
      c.strokeText(tx, b.x, b.y - b.r - 14); c.fillText(tx, b.x, b.y - b.r - 14);
    });
    const sh = run.chainShow;
    if (sh) {
      const t = (performance.now() - sh.t0) / 1000;
      if (t >= CHAIN_SHOW) run.chainShow = null;
      else {
        // 黑底金字橫幅：先報連鎖數與幣值，數字滾到最後的總額再彈一下
        const k = Math.min(1, t / 0.8), roll = 1 - Math.pow(1 - k, 3);
        const pop = t > 0.8 ? 1 + 0.25 * Math.max(0, 1 - (t - 0.8) / 0.2) : 1;
        c.globalAlpha = Math.min(1, t / 0.12, (CHAIN_SHOW - t) / 0.25);
        c.translate(CHUTE_X / 2, 262);
        c.fillStyle = 'rgba(26, 18, 12, 0.88)'; c.fillRect(-150, -42, 300, 84);
        c.strokeStyle = '#c9973b'; c.lineWidth = 2; c.strokeRect(-145, -37, 290, 74);
        c.fillStyle = '#f3e6cb'; c.font = '700 15px "Noto Serif TC", serif';
        c.fillText(`${sh.n}${L('連鎖', '連鎖', ' CHAIN')}・${L('幣值', '玉価値', 'value')} $${sh.val}`, 0, -19);
        c.scale(pop, pop);
        c.fillStyle = '#fde047'; c.font = '900 32px "Noto Serif TC", serif';
        c.fillText(`+$${Math.round(sh.total * roll)}`, 0, 13);
      }
    }
    c.restore();
  }

  // ---- 注連繩球路連動：相鄰兩種不同零件自動牽繩，同一顆珠連撞兩頭觸發後端零件接力 ----
  const LINK_D = 125, LINK_MUL = 1.25;
  const linkBase = t => GIFT_PART_BASE[t] || t;
  const linkable = p => isModPeg(p) && p.type !== 'plank';
  const linkLive = () => soloExtras() && playOn('link');
  // 齒輪「注連繩加長」：每關多這麼多處可以牽。釘位間距每關差很多，照比例拉長有六關一條都不會多，
  // 所以改成由近到遠補滿固定處數，把那個距離當成這關的繩長
  const LINK_REACH = [0, 3, 6];
  // 釘位太疏的台（例如第 11 關，空洞之間原本一條都牽不到）繩子自動放長：
  // 整台能牽的不到 LINK_MIN 處、或空洞之間一處都沒有，就補到夠、而且空洞之間至少 LINK_MIN_HOLE 處，最長 LINK_FAR
  const LINK_MIN = 9, LINK_MIN_HOLE = 3, LINK_FAR = 165;
  function linkDist() {
    const n = LINK_REACH[upg('linkReach')] || 0;
    const c = run.linkDistC;
    if (c && c.pegs === run.pegs && c.n === n) return c.d;
    const ps = run.pegs.filter(p => p.type !== 'pin'), all = [];
    // hole 是開局時的空洞：裝了零件以後繩長不能跟著變
    ps.forEach((p, i) => { for (let j = i + 1; j < ps.length; j++) all.push([Math.hypot(p.x - ps[j].x, p.y - ps[j].y), p.hole && ps[j].hole]); });
    all.sort((a, b) => a[0] - b[0]);
    let d = LINK_D, cnt = all.filter(a => a[0] <= LINK_D).length, holes = all.filter(a => a[0] <= LINK_D && a[1]).length;
    // 名台的達標分數是照原本繩長算的，不放長
    if (soloExtras() && (cnt < LINK_MIN || !holes)) for (const a of all) {
      if (a[0] <= d) continue;
      if (a[0] > LINK_FAR || (cnt >= LINK_MIN && holes >= LINK_MIN_HOLE)) break;
      d = a[0] + 0.01; cnt = all.filter(x => x[0] <= d).length; holes = all.filter(x => x[0] <= d && x[1]).length;
    }
    if (n) { const far = all.filter(a => a[0] > d); if (far.length) d = far[Math.min(n, far.length) - 1][0] + 0.01; }
    run.linkDistC = { pegs: run.pegs, n, d };
    return d;
  }
  const pegNear = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) <= linkDist();
  function pegsLinked(p, q) { return p !== q && linkable(p) && linkable(q) && linkBase(p.type) !== linkBase(q.type) && pegNear(p, q); }
  const linkKey = (p, q) => p.id < q.id ? `${p.id}-${q.id}` : `${q.id}-${p.id}`;
  // 後撞到的零件多給什麼（★1）：效果、零件列、「怎麼玩」都讀這一張，改數字只改這裡
  // val 珠子加值、x 珠子乘倍、all 全場珠加值、cash 現金、bank 賽錢箱存錢、rebirth 返魂時加值；flat＝不隨星數變
  const LINK_ECHO = {
    gold: ['val', 14], senryo: ['val', 24], abacus: ['val', 14], split: ['val', 16], fan: ['val', 18], omikuji: ['val', 25], dohyo: ['val', 15, 'flat'],
    mult: ['x', 1.2], raiko: ['x', 1.2], torii: ['x', 1.2], gong: ['all', 10], recycle: ['rebirth', 15],
    magnet: ['cash', 22], piggy: ['cash', 35], lantern: ['cash', 12], saisen: ['bank', 35]
  };
  const linkEchoN = (k, lv) => { const e = LINK_ECHO[k]; return e[0] === 'x' || e[2] ? e[1] : e[1] * lv; };
  function linkEchoText(k, lv = 1) {
    const e = LINK_ECHO[k];
    if (!e) return '';
    const n = linkEchoN(k, lv);
    return { val: `+$${n}`, x: `x${n}`, all: L(`全部 +$${n}`, `全玉 +$${n}`, `All +$${n}`), cash: L(`現金 +$${n}`, `現金 +$${n}`, `Cash +$${n}`), bank: L(`存 +$${n}`, `貯 +$${n}`, `Bank +$${n}`), rebirth: L(`返魂 +$${n}`, `返魂 +$${n}`, `Retry +$${n}`) }[e[0]];
  }
  // 「怎麼玩」的連動頁：哪個零件後撞到，就多給什麼
  function linkTable() {
    const box = document.createElement('div');
    box.className = 'link-page';
    box.innerHTML = `<p class="demo-say">${L('同一顆珠，撞到繩子兩頭', '同じ玉で、縄の両端に当てる', 'One ball, both ends of a rope')}</p>` +
      `<div class="link-sum"><b>x${LINK_MUL}</b><i>＋</i><span>${L('後撞的零件', '後に当てた部品', 'the part hit last')}</span></div>`;
    [[L('珠子變貴', '玉の価値', 'Ball value'), ['gold', 'abacus', 'split', 'dohyo', 'fan', 'omikuji', 'mult', 'torii', 'gong', 'recycle']], [L('拿現金', '現金', 'Cash'), ['magnet', 'piggy', 'lantern', 'saisen']]].forEach(([title, keys]) => {
      const grid = document.createElement('div');
      grid.className = 'link-grid';
      grid.innerHTML = `<strong>${title}</strong>`;
      keys.forEach(k => {
        const s = document.createElement('span'), cv = document.createElement('canvas'), e = LINK_ECHO[k];
        cv.width = cv.height = 120;
        const c = cv.getContext('2d'); c.scale(3, 3); drawShowaPeg(c, k, 20, 20, 14, THEMES[0], 2, 0.3, false, 1);
        s.title = T(PARTS[k], 'name');
        s.innerHTML = `<b>${e[0] === 'cash' ? `+$${e[1]}${k === 'lantern' ? '↑' : ''}` : linkEchoText(k).replace(' +', '<br>+')}</b>`;
        s.prepend(cv);
        grid.appendChild(s);
      });
      box.appendChild(grid);
    });
    box.insertAdjacentHTML('beforeend', `<p class="link-star">${L('★2 兩倍・★3 三倍（x1.2 與土俵不變）', '★2 は2倍・★3 は3倍（x1.2 と土俵は固定）', '★2 doubles, ★3 triples (not x1.2 or Sumo Ring)')}</p>`);
    return box;
  }
  function triggerLinkEcho(b, p) {
    const k = LINK_ECHO[p.type] ? p.type : linkBase(p.type), e = LINK_ECHO[k];
    if (!e) return '';
    const lv = p.level || 1, n = linkEchoN(k, lv);
    const addVal = (o, v) => { o.val = Math.min(9999, o.val + v); };
    switch (k) {
      case 'mult': case 'raiko': case 'torii': b.val = Math.min(9999, Math.round(b.val * n)); return `x${n}`;
      case 'lantern': { const g = Math.round((e[1] + (p.charge || 0) * 0.5) * lv); addRunCash(g); return `${L('現金+$', '現金+$', '+$')}${g}`; }
      case 'saisen': run.saisenPot = (run.saisenPot || 0) + n; return `${L('存+$', '貯+$', 'BANK+$')}${n}`;
      case 'gong': p.hits = (p.hits || 0) + 1; (run.balls || []).forEach(o => addVal(o, n)); return `${L('銅鑼+', '銅鑼+', 'GONG+')}${n}`;
      case 'piggy': p.hits = (p.hits || 0) + 1; addRunCash(n); return `${L('達摩+$', '達磨+$', 'DARUMA+$')}${n}`;
      case 'magnet': addRunCash(n); return `${L('磁石+$', '磁石+$', 'MAG+$')}${n}`;
      case 'recycle': b.recycleBonus = (b.recycleBonus || 0) + n; return `${L('返魂+', '返魂+', 'REBIRTH+')}${n}`;
      case 'split': addVal(b, n); return `${L('順風+', '追い風+', 'WIND+')}${n}`;
      case 'fan': addVal(b, n); b.vy = Math.min(b.vy || 0, -260); return `${L('上托+', '上昇+', 'LIFT+')}${n}`;
      case 'dohyo': { const mid = (22 + CHUTE_X) / 2; b.vx = (b.vx || 0) + Math.sign(mid - (b.x || mid)) * 65; addVal(b, n); return L(`推中+${n}`, `中央+${n}`, `MID+${n}`); }
      case 'omikuji': addVal(b, n); return `${L('大吉+', '大吉+', 'LUCK+')}${n}`;
      default: addVal(b, n); return `+${n}`;
    }
  }
  function partLink(b, p) {
    if (!run || run.vs || !linkable(p)) return;
    chainHit(b);
    if (!linkLive()) return;
    const hit = b.linkHit || (b.linkHit = {}), done = b.linkDone || (b.linkDone = {});
    hit[p.id] = 1;
    run.pegs.forEach(q => {
      if (!pegsLinked(p, q)) return;
      if (!hit[q.id]) {
        q.flash = Math.max(q.flash || 0, 8);
        return;
      }
      const key = linkKey(p, q);
      if (done[key]) return;
      done[key] = 1;
      b.val = Math.min(9999, Math.round(b.val * LINK_MUL));
      const echoTxt = triggerLinkEcho(b, p);
      (run.linkFlash || (run.linkFlash = {}))[key] = 1;
      run.linksHit = (run.linksHit || 0) + 1;
      save.stats.links = (save.stats.links || 0) + 1;
      const mx = (q.x + p.x) / 2, my = (q.y + p.y) / 2;
      addPopup(mx, my - 14, echoTxt ? `${L('連動!', '連動!', 'RELAY!')} ${echoTxt}` : L('連動!', '連動!', 'RELAY!'), '#a82b24');
      run.rings.push({ x: mx, y: my, r: 8, maxR: 60, color: '#f0d078', life: 1 });
      sfxChinJara();
      lessonPass('link');
    });
  }
  // 紅白繩；ghost＝還沒裝上去的虛影
  function drawRope(c, p, q, hot, ghost) {
    c.lineCap = 'round';
    c.globalAlpha = ghost ? 0.5 : 1;
    c.strokeStyle = hot > 0.05 ? '#fde047' : '#5c3419';
    c.lineWidth = 6 + hot * 4;
    c.setLineDash([]);
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
    c.strokeStyle = ghost ? '#fff8ea' : '#c8342b';
    c.lineWidth = 3.4;
    c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 1;
  }
  function drawPartLinks(c) {
    if (!linkLive()) return;
    const ps = run.pegs.filter(linkable), fl = run.linkFlash || {};
    c.save();
    // 手上選的零件能跟盤面上哪個相連：從異種零件拉虛影到最近的幾個空孔
    const sel = !run.wrenchMode && (run.inventory[run.selectedPeg] || 0) > 0 && run.selectedPeg !== 'plank' ? linkBase(run.selectedPeg) : null;
    if (sel) ps.filter(p => linkBase(p.type) !== sel).forEach(p => {
      const d = q => Math.hypot(q.x - p.x, q.y - p.y);
      run.pegs.filter(q => (q.type === 'empty' || q.type === 'basic') && pegNear(p, q)).sort((a, b) => d(a) - d(b)).slice(0, 4).forEach(q => drawRope(c, p, q, 0, true));
    });
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const p = ps[i], q = ps[j];
      if (!pegsLinked(p, q)) continue;
      const key = linkKey(p, q), f = fl[key] || 0;
      // 撞到一頭、還沒撞到另一頭：繩子閃，提示還差一個
      const half = run.balls.some(b => b.inPlay && b.linkHit && (b.linkHit[p.id] || b.linkHit[q.id]) && !(b.linkDone || {})[key]);
      const hot = Math.max(f, half ? 0.45 + 0.3 * Math.sin(performance.now() * 0.02) : 0);
      drawRope(c, p, q, hot, false);
      const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      c.fillStyle = hot > 0.05 ? '#fde047' : '#fff8ea'; c.strokeStyle = INK; c.lineWidth = 1.5;
      c.beginPath(); c.roundRect(mx - 19, my - 9, 38, 18, 3); c.fill(); c.stroke();
      c.fillStyle = '#a82b24'; c.font = canvasFont(900, 11); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(L('連動', '連動', 'LINK'), mx, my + 1);
      if (f > 0) fl[key] = Math.max(0, f - 0.03);
    }
    c.restore();
  }

  // ---- 新功能的第一局教學：一次一項，做到了就過，不用按下一步 ----
  // 需要零件的會送；跳過或做完都記進 save.lessonDone，不再出現
  const LESSONS = {
    nudge: { start() {}, text: r => r.balls.some(b => b.inPlay) ? L('按圓鈕，把珠子震過去', '丸ボタンで玉を動かす', 'Hit a round button to shove it') : L('先打一顆珠', 'まず玉を打つ', 'Launch a ball'), ok: () => L('拍一下，這顆珠少賺 10%', '1回叩くと、この玉は 10% 減', 'Each nudge costs this ball 10%') },
    link: {
      start(r) {
        r.inventory.gold = Math.max(1, r.inventory.gold || 0); r.inventory.abacus = Math.max(1, r.inventory.abacus || 0); r.selectedPeg = 'gold';
        const free = r.pegs.filter(p => p.type === 'empty' || p.type === 'basic'), mid = p => Math.hypot(p.x - 278, p.y - 340);
        let best = null;
        free.forEach(p => free.forEach(q => { if (p.id < q.id && pegNear(p, q) && (!best || mid(p) + mid(q) < best[2])) best = [p, q, mid(p) + mid(q)]; }));
        if (!best) return false; // 這台沒有夠近的兩個孔：下一台再教
        r.lesson.holes = [best[0].id, best[1].id];
      },
      text: r => r.pegs.some(p => r.pegs.some(q => pegsLinked(p, q))) ? L('一顆珠，撞到兩頭', '1つの玉で両端に当てる', 'One ball, hit both ends') : L('裝進發光的兩個孔', '光る2つの穴に付ける', 'Fill the two glowing holes'),
      ok: () => L('連動接力！任何異種零件相鄰都會牽繩', '連動発動！異なる部品が隣り合うと繋がる', 'Relay! Any two different adjacent parts link')
    },
    branch: { start(r) { r.inventory.gold = Math.max(3, r.inventory.gold || 0); r.selectedPeg = 'gold'; }, text: () => L('小判砧，同一孔疊三個', '小判の金床を同じ穴に3つ', 'Stack 3 Anvils in one hole'), ok: () => L('改裝完成！', '改造完了！', 'Mod installed!') }
  };
  function lessonStart() {
    if (!run || run.mode !== 'campaign' || run.coachStep) return;
    const done = save.lessonDone || [];
    const id = Object.keys(LESSONS).find(k => featureOn(k) && !done.includes(k));
    if (!id) return;
    run.lesson = { id, until: 0 };
    if (LESSONS[id].start(run) === false) { run.lesson = null; return; }
    renderPartDrawer();
    updatePlayHUD();
  }
  function lessonMark(id) {
    if (!Array.isArray(save.lessonDone)) save.lessonDone = [];
    if (!save.lessonDone.includes(id)) { save.lessonDone.push(id); persist(); }
  }
  function lessonPass(id) {
    if (!run || !run.lesson || run.lesson.id !== id || run.lesson.until) return;
    run.lesson.until = performance.now() + 2600;
    lessonMark(id);
  }
  function lessonEnd() {
    run.lesson = null;
    coachBanner.classList.add('hidden');
    nudgeDeckEl.classList.remove('pulse-highlight');
  }
  // 搭配教學：裝好一個，自動換選下一個要裝的
  function lessonNextPart() {
    const le = run.lesson;
    if (!le || le.until || (run.inventory[run.selectedPeg] || 0) > 0) return;
    const list = le.id === 'link' ? ['gold', 'abacus'] : [];
    const k = list.find(x => run.inventory[x] > 0 && !run.pegs.some(p => p.type === x));
    if (k) run.selectedPeg = k;
  }
  function lessonTick() {
    const le = run && run.lesson;
    if (!le || run.coachStep) return;
    const now = performance.now();
    if (le.until && now > le.until) { lessonEnd(); return; }
    const busy = storyOpen || !boardRuleBanner.classList.contains('hidden') || !regionArrivalStamp.classList.contains('hidden');
    const text = busy ? '' : le.until ? (le.hold || LESSONS[le.id].ok()) : LESSONS[le.id].text(run);
    if (le.shown !== text) {
      le.shown = text;
      const f = FEATURES.find(x => x.id === le.id);
      coachBanner.classList.toggle('hidden', !text);
      coachBanner.classList.toggle('done', !!le.until);
      coachStepTag.textContent = L(f.zh[0], f.ja[0], f.en[0]);
      coachTitle.textContent = text;
      coachBody.textContent = '';
      coachSkipBtn.textContent = L('略過', 'スキップ', 'Skip');
    }
    nudgeDeckEl.classList.toggle('pulse-highlight', le.id === 'nudge' && !le.until && run.balls.some(b => b.inPlay));
  }
  function drawLesson(c) {
    const le = run && run.lesson;
    if (!le || le.until || !le.holes) return;
    le.holes.forEach(id => { const p = run.pegs[id]; if (!p || linkable(p)) return;
      const r = p.r + 9 + Math.sin(performance.now() * 0.007) * 3;
      c.save();
      c.fillStyle = 'rgba(253,224,71,0.55)'; c.strokeStyle = '#a82b24'; c.lineWidth = 3.5;
      c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill(); c.stroke();
      c.restore();
    });
  }

  function bounceDome(b) {
    // Top curved arch dome redirection
    if (b.y < 145) {
      if (b.x > W - 155) {
        const cx = W - 155; const cy = 155;
        const rad = 134;
        const dx = b.x - cx; const dy = b.y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rad - b.r && d > 0.01) {
          const nx = dx / d; const ny = dy / d;
          b.x = cx + nx * (rad - b.r);
          b.y = cy + ny * (rad - b.r);
          const dot = b.vx * nx + b.vy * ny;
          if (dot > 0) {
            b.vx = (b.vx - 2 * dot * nx) * 0.92;
            b.vy = (b.vy - 2 * dot * ny) * 0.92;
          }
        }
      } else if (b.x < domeL) {
        const cx = domeL; const cy = 155;
        const rad = 134;
        const dx = b.x - cx; const dy = b.y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rad - b.r && d > 0.01) {
          const nx = dx / d; const ny = dy / d;
          b.x = cx + nx * (rad - b.r);
          b.y = cy + ny * (rad - b.r);
          const dot = b.vx * nx + b.vy * ny;
          if (dot > 0) {
            b.vx = (b.vx - 2 * dot * nx) * 0.9;
            b.vy = (b.vy - 2 * dot * ny) * 0.9;
          }
        }
      }
    }

    if (b.y < b.r + 22) { b.y = b.r + 22; b.vy = Math.abs(b.vy) * 0.85; }
    if (b.x < b.r + 22) { b.x = b.r + 22; b.vx = Math.abs(b.vx) * 0.82; }
    if (b.x > W - b.r - 22) { b.x = W - b.r - 22; b.vx = -Math.abs(b.vx) * 0.82; }
  }

  function stepPhysics(dt) {
    if (!run || run.gameOver) return;
    if (net && net.role === 'guest' && run.vs) { netGuestStep(dt); return; }

    if (bossIntroOpen || storyOpen) run.charging = false;
    if (run.charging) {
      if (run.plungerPull < 0.22) { run.plungerPull = 0.22; run.plungerDir = 1; }
      run.plungerPull += dt * 0.38 * (run.plungerDir || 1);
      if (run.plungerPull >= 1) { run.plungerPull = 1; run.plungerDir = -1; }
      else if (run.plungerPull <= 0.22) { run.plungerPull = 0.22; run.plungerDir = 1; }
      plungerFill.style.height = `${Math.round(run.plungerPull * 100)}%`;
    } else {
      plungerFill.style.height = '0%';
    }

    const spd = run.vs ? 1 : run.speed;
    const subSteps = 3 * spd; // 倍速靠多走幾步，不是跨大步：珠子的路徑和難度才會跟一倍速一樣
    const subDt = (dt * spd) / subSteps;
    let m = run.marble;
    const comboExtra = 0;
    const slotW = (CHUTE_X - 22) / 5;
    const boss = currentBoss();

    run.bulbTimer += dt * (run.tulipOpen > 0 ? 10 : 3);
    if (run.gimmick) run.gimmick.t += dt * 3;
    updateBoardEv(dt * spd);
    if (run.tulipCd > 0) run.tulipCd = Math.max(0, run.tulipCd - dt);
    if (run.nudgeCd > 0) run.nudgeCd = Math.max(0, run.nudgeCd - dt);
    if (run.nudgeKickX) {
      run.nudgeKickX *= Math.pow(0.001, dt);
      if (Math.abs(run.nudgeKickX) < 0.2) run.nudgeKickX = 0;
    }
    if (run.gimmick) {
      const gm = run.gimmick;
      gm.cd = Math.max(0, gm.cd - dt * spd);
      gm.drumFlash = Math.max(0, gm.drumFlash - dt * 2.5);
      gm.gateFlash = Math.max(0, gm.gateFlash - dt * 2.5);
      gm.vortexFlash = Math.max(0, gm.vortexFlash - dt * 2.5);
      gm.ventFlash[0] = Math.max(0, gm.ventFlash[0] - dt * 2.5);
      gm.ventFlash[1] = Math.max(0, gm.ventFlash[1] - dt * 2.5);
      gm.fanFlash[0] = Math.max(0, gm.fanFlash[0] - dt * 2.5);
      gm.fanFlash[1] = Math.max(0, gm.fanFlash[1] - dt * 2.5);
      gm.prismFlash[0] = Math.max(0, gm.prismFlash[0] - dt * 2.5);
      gm.prismFlash[1] = Math.max(0, gm.prismFlash[1] - dt * 2.5);
      gm.gearFlash[0] = Math.max(0, gm.gearFlash[0] - dt * 2.5);
      gm.gearFlash[1] = Math.max(0, gm.gearFlash[1] - dt * 2.5);
    }

    run.movers.forEach(mv => {
      mv.x += mv.dir * mv.speed * dt * spd;
      if (mv.x > mv.maxX) { mv.x = mv.maxX; mv.dir = -1; }
      if (mv.x < mv.minX) { mv.x = mv.minX; mv.dir = 1; }
    });

    for (let s = 0; s < subSteps; s++) {
      // Ball-to-Ball elastic collisions
      for (let i = 0; i < run.balls.length; i++) {
        for (let j = i + 1; j < run.balls.length; j++) {
          const a = run.balls[i];
          const b = run.balls[j];
          if (!a.inPlay || !b.inPlay) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const minD = a.r + b.r;
          if (d < minD && d > 0.01) {
            const nx = dx / d;
            const ny = dy / d;
            const overlap = (minD - d) * 0.5;
            a.x -= nx * overlap; a.y -= ny * overlap;
            b.x += nx * overlap; b.y += ny * overlap;
            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const imp = dvx * nx + dvy * ny;
            if (imp > 0) {
              a.vx -= imp * nx * 0.9; a.vy -= imp * ny * 0.9;
              b.vx += imp * nx * 0.9; b.vy += imp * ny * 0.9;
              sfxBrassPin(4);
            }
          }
        }
      }

      for (let i = run.balls.length - 1; i >= 0; i--) {
        const b = run.balls[i];
        if (run.vs) {
          run.vs.ctx = b.owner || 0;
          m = vsMarble(run.vs.ctx);
          run.synergyActive = !!run.vs.syn[run.vs.ctx];
        }
        if (!b.inPlay) {
          const pwr = b.launchPower || 0.5;
          const railSpeed = 1150 + pwr * 450;
          b.chuteDist = (b.chuteDist || 0) + railSpeed * subDt;
          const straightLen = 495; // y: 650 -> 155
          const archR = 112;       // cx=445, cy=155, from (557,155) to (465,45)
          const archAngle = 1.39;  // rad (~79.6 deg)
          const archLen = archR * archAngle;
          if (b.chuteDist < straightLen) {
            b.x = 557; b.y = 650 - b.chuteDist; b.vx = 0; b.vy = -railSpeed;
          } else if (b.chuteDist < straightLen + archLen) {
            const ang = -(b.chuteDist - straightLen) / archR;
            b.x = (W - 155) + Math.cos(ang) * archR;
            b.y = 155 + Math.sin(ang) * archR;
            b.vx = Math.sin(ang) * railSpeed;
            b.vy = -Math.cos(ang) * railSpeed;
          } else {
            const ex = getPlungerExit(pwr);
            b.inPlay = true;
            b.x = ex.x;
            b.y = ex.y;
            b.vx = ex.vx + (b.twinSpread || 0);
            b.vy = ex.vy;
          }
          // 對戰紅方：沿左側發射道上升、從左上角射出（以盤面中線 x=279 鏡像）
          if (run.vs && (b.owner || 0) === 0) { b.x = VS_MIRROR - b.x; b.vx = -b.vx; }
          continue;
        }
        const mutGravScale = (run.mutator && run.mutator.id === 'lucky_wind') ? 0.92 : (run.week && run.week.rule.grav) || vsEv('grav', 1);
        // 久不落袋的保險（2026-12-13 模擬抓到一顆玻璃珠 180 秒都沒下來）：
        // 進盤面滿 25 秒後重力慢慢加重、橫向與上衝的速度慢慢收斂，再怎麼彈也會在幾秒內掉進袋子，
        // 不會讓整波卡住。正常一顆珠 3～8 秒就落袋，碰不到這段。
        b.aliveT = (b.aliveT || 0) + subDt;
        const tired = b.inPlay ? Math.max(0, b.aliveT - 25) : 0;
        b.vy += 680 * (m.gravScale || 1) * mutGravScale * (1 + tired * 0.35) * subDt;
        if (tired > 0) {
          const damp = Math.exp(-tired * 0.08 * subDt);
          b.vx *= damp;
          if (b.vy < 0) b.vy *= damp;
        }
        // 對戰不吹風：金色區要瞄得準，珠子就不能被吹偏
        if (!run.vs && b.inPlay && m.id !== 'iron' && (boss === 'wind' || boss === 'tycoon' || boss === 'blizzard')) {
          b.vx += Math.sin(run.bulbTimer * 0.7) * 210 * subDt;
        }
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        bounceDome(b);

        if (!b.inPlay && b.x < CHUTE_X - b.r - 4) b.inPlay = true;

        resolveSegmentCollision(b, CHUTE_X, 145, CHUTE_X, H - 22, 0.78, 'wood');
        if (b.inPlay) resolveSegmentCollision(b, CHUTE_X, 22, CHUTE_X, 145, 0.8, 'wood');

        if (!b.inPlay) continue;

        // Regional Board Mechanics (十國風土機關)
        const rCh = run.gimmick ? run.gimmick.ch : (run.stage.ch || 0);
        if (b.gimmickCd > 0) b.gimmickCd = Math.max(0, b.gimmickCd - subDt);
        if (rCh === 0) {
          // 九州: 櫻島火口泉
          const vents = [[128, 565], [428, 565]];
          vents.forEach(([vx, vy], vIdx) => {
            if ((b.gimmickCd || 0) <= 0 && Math.hypot(b.x - vx, b.y - vy) < 24 + b.r && b.vy > -120) {
              b.gimmickCd = 0.75;
              b.vy = -540;
              b.vx += (vIdx === 0 ? 95 : -95) + (simRand() - 0.5) * 40;
              run.gimmick.ventFlash[vIdx] = 1;
              const ventGot = addGimmickCash(18);
              spawnSpark(vx, vy - 8, '#e86830', 8);
              addPopup(vx, vy - 18, `${L('噴泉+$', '噴泉+$', 'VENT+$')}${ventGot}`, '#c8342b');
              if (run.synergyActive) {
                b.combos += 2;
                const ashGot = addGimmickCash(15);
                run.rings.push({ x: vx, y: vy, r: 12, maxR: 72, color: '#f59e0b', life: 1 });
                addPopup(vx, vy - 36, `${L('餘震+$', '余震+$', 'AFTERSHOCK+$')}${ashGot}`, '#d97706');
              }
              sfxPinwheel();
            }
          });
        } else if (rCh === 1) {
          // 四國: 鳴門大渦潮
          const dx = 278 - b.x, dy = 392 - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 64 && dist > 1) {
            b.vx += (dx / dist) * 240 * subDt;
            b.vy += (dy / dist) * 240 * subDt;
          }
          if ((b.gimmickCd || 0) <= 0 && dist < 34 + b.r) {
            b.gimmickCd = 1.05;
            b.combos += 2;
            b.vx = (b.x < 278 ? 1 : -1) * 230;
            b.vy = -340;
            run.gimmick.vortexFlash = 1;
            const vortexGot = addGimmickCash(24);
            spawnSpark(278, 392, '#2a85a3', 8);
            addPopup(278, 368, `${L('渦潮+$', '渦潮+$', 'VORTEX+$')}${vortexGot}`, '#1f6f8b');
            if (run.synergyActive) {
              run.tulipOpen = Math.min(3 + upg('tulipBoost'), run.tulipOpen + 1);
              b.splitUsed = false;
              addPopup(278, 348, L('共鳴·開瓣重裂', '共鳴·開花再裂', 'RESONANCE!'), '#1c5e48');
            }
            sfxBrassPin(b.combos + 2);
          }
        } else if (rCh === 2) {
          // 瀨戶: 嚴島潮汐門
          const gx = 278 + Math.sin(gimmickClock(run) * 0.45) * 110;
          if (!b.gatePassed && Math.abs(b.x - gx) < 38 && Math.abs(b.y - 302) < 16) {
            b.gatePassed = true;
            const toriiMul = run.synergyActive ? 1.65 : 1.35;
            b.val = Math.min(9999, Math.round(b.val * toriiMul));
            run.gimmick.gateFlash = 1;
            spawnSpark(gx, 302, '#d13429', 7);
            addPopup(gx, 282, L(`鳥居×${toriiMul}`, `鳥居×${toriiMul}`, `TORII×${toriiMul}`), '#c8342b');
            if (run.synergyActive) {
              run.tulipOpen = Math.min(3 + upg('tulipBoost'), run.tulipOpen + 1);
              addPopup(gx, 264, L('共鳴開瓣', '共鳴開花', 'BLOOM!'), '#1c5e48');
            }
            sfxBrassPin(b.combos + 3);
          }
        } else if (rCh === 3) {
          // 京阪: 花街舞扇賞 (cap per-ball triggers to prevent left-right infinite ping-pong)
          const fans = [[126, 305], [430, 305]];
          fans.forEach(([fx, fy], fIdx) => {
            if ((b.gimmickCd || 0) <= 0 && (b.gionFanHits || 0) < 2 && Math.hypot(b.x - fx, b.y - fy) < 24 + b.r) {
              b.gimmickCd = 1.35;
              b.gionFanHits = (b.gionFanHits || 0) + 1;
              b.vy = -430 - simRand() * 50;
              b.vx = (fIdx === 0 ? 95 : -95) + (simRand() - 0.5) * 70;
              run.gimmick.fanFlash[fIdx] = 1;
              const fanGot = addGimmickCash(35);
              run.tulipOpen = Math.min(3, run.tulipOpen + 1);
              spawnSpark(fx, fy, '#d94862', 8);
              addPopup(fx, fy - 16, `${L('舞扇+$', '舞扇+$', 'FAN+$')}${fanGot}`, '#c94c6b');
              if (run.synergyActive) {
                b.combos += 3;
                const modCount = run.pegs.filter(pg => pg.type !== 'empty' && pg.type !== 'basic' && pg.type !== 'pin').length;
                const flakeCash = addGimmickCash(Math.max(8, modCount * 8));
                addPopup(fx, fy - 34, `${L('金箔+$', '金箔+$', 'GOLD+$')}${flakeCash}`, '#d48d1d');
              }
              sfxPinwheel();
            }
          });
        } else if (rCh === 4) {
          // 箱根: 湯本溫泉煙 (capped at 4 ticks per ball so it cannot float indefinitely)
          if ((b.x < 96 || b.x > CHUTE_X - 74) && b.y > 250 && b.y < 560 && (b.steamCount || 0) < 4) {
            b.vy -= (run.synergyActive ? 640 : 520) * subDt;
            if ((b.gimmickCd || 0) <= 0) {
              b.gimmickCd = 0.45;
              b.steamCount = (b.steamCount || 0) + 1;
              const steamGot = addGimmickCash(10);
              if (run.synergyActive) b.val = Math.min(9999, b.val + 8);
              addPopup(b.x, b.y - 14, run.synergyActive ? `${L('湯煙+$', '湯煙+$', 'STEAM+$')}${steamGot} +8` : `${L('湯煙+$', '湯煙+$', 'STEAM+$')}${steamGot}`, '#3f8a78');
              sfxBrassPin(b.combos + 1);
            }
          }
        } else if (rCh === 5) {
          // 蝦夷: 北國冰稜鏡
          const prisms = [[192, 335], [364, 335]];
          prisms.forEach(([px, py], pIdx) => {
            if (run.gimmick.cd <= 0 && !b.gimmickUsed && run.balls.length < 22 && Math.hypot(b.x - px, b.y - py) < 20 + b.r) {
              run.gimmick.cd = 2.6;
              b.gimmickUsed = true;
              run.gimmick.prismFlash[pIdx] = 1;
              const mirrorRate = run.synergyActive ? 0.95 : 0.65;
              run.balls.push({
                owner: b.owner || 0,
                x: px + (pIdx === 0 ? 14 : -14), y: py,
                vx: -b.vx * 0.85 + (pIdx === 0 ? 90 : -90), vy: b.vy,
                r: b.r, val: Math.max(4, Math.round(b.val * mirrorRate)), combos: b.combos,
                splitUsed: b.splitUsed, thin: true, nudgeN: b.nudgeN || 0, nudgeT: b.nudgeT || 0, hasRecycle: run.synergyActive ? true : b.hasRecycle, recycleLeft: run.synergyActive ? Math.max(1, b.recycleLeft || 0) : (b.recycleLeft ? 1 : 0), recycleBonus: b.recycleBonus || 10, recycleUsed: b.recycleUsed || 0, anvilUsed: b.anvilUsed, taxed: b.taxed,
                gimmickUsed: true, gatePassed: b.gatePassed, steamCount: 0, mintBoost: b.mintBoost || 1,
                inPlay: true, anchorX: px, anchorY: py, anchorTime: 0, escapeCount: 0, phaseTimer: 0,
                pegCd: {}, pegHits: {}, trail: []
              });
              spawnSpark(px, py, '#5bc0eb', 8);
              addPopup(px, py - 16, run.synergyActive ? L('共鳴冰鏡 95%', '共鳴氷鏡 95%', '95% MIRROR!') : L('冰鏡分珠', '氷鏡分裂', 'MIRROR SPLIT'), '#2d7fa3');
              sfxPinwheel();
            }
          });
        } else if (rCh === 6) {
          // 下町: 江戶祭太鼓
          const dx = b.x - 278, dy = b.y - 300;
          const dist = Math.hypot(dx, dy);
          if (dist < 21 + b.r && dist > 0.01) {
            const nx = dx / dist, ny = dy / dist;
            b.x = 278 + nx * (21 + b.r);
            b.y = 300 + ny * (21 + b.r);
            const dot = b.vx * nx + b.vy * ny;
            if (dot < 0) {
              b.vx = (b.vx - 2 * dot * nx) * 1.18;
              b.vy = (b.vy - 2 * dot * ny) * 1.18;
            }
            if ((b.gimmickCd || 0) <= 0) {
              b.gimmickCd = 0.4;
              run.gimmick.drumFlash = 1;
              run.shake = 4;
              const drumRadius = run.synergyActive ? 165 : 115;
              let shocked = 0;
              let chargedOne = false;
              run.pegs.forEach(pg => {
                if (pg.type !== 'pin' && pg.type !== 'empty' && shocked < (run.synergyActive ? 6 : 4) && Math.hypot(pg.x - 278, pg.y - 300) < drumRadius) {
                  pg.flash = 12;
                  shocked += 1;
                  if (run.synergyActive && !chargedOne && (pg.type === 'piggy' || pg.type === 'gong')) {
                    pg.charge = (pg.charge || 0) + 1;
                    chargedOne = true;
                  }
                }
              });
              if (run.synergyActive) b.combos += 3;
              const drumCash = Math.max(15, shocked * 10);
              const drumGot = addGimmickCash(drumCash);
              run.rings.push({ x: 278, y: 300, r: 21, maxR: drumRadius, color: '#c8342b', life: 1 });
              addPopup(278, 276, `${L('太鼓+$', '太鼓+$', 'DRUM+$')}${drumGot}${chargedOne ? ' ★' : ''}`, '#b83227');
              sfxWoodThud();
            }
          }
        } else if (rCh === 9) {
          // 帝都: 造幣金齒輪
          const gears = [[198, 345], [358, 345]];
          gears.forEach(([gx, gy], gIdx) => {
            if ((b.gimmickCd || 0) <= 0 && (b.gearHits || 0) < 3 && Math.hypot(b.x - gx, b.y - gy) < 22 + b.r) {
              b.gimmickCd = 0.9;
              b.gearHits = (b.gearHits || 0) + 1;
              run.gimmick.gearFlash[gIdx] = 1;
              const mintGot = addGimmickCash(45);
              const gearMul = run.synergyActive ? 1.45 : 1.25;
              b.mintBoost = Math.min(2.4, (b.mintBoost || 1) * gearMul);
              b.val = Math.min(9999, Math.round(b.val * gearMul));
              if (run.synergyActive) {
                b.combos += 2;
                run.rings.push({ x: gx, y: gy, r: 16, maxR: 78, color: '#f0d078', life: 1 });
              }
              b.vy = -330;
              b.vx = (gIdx === 0 ? 125 : -125) + (simRand() - 0.5) * 60;
              spawnSpark(gx, gy, '#e6b84d', 8);
              addPopup(gx, gy - 18, `${L('造幣+$', '造幣+$', 'MINT+$')}${mintGot}`, '#b8861e');
              sfxBrassPin(b.combos + 4);
            }
          });
        }

        // Boss Tax / Sekisho Line at y = 400
        if ((boss === 'tax' || boss === 'sekisho') && !b.taxed && b.y >= 400) {
          b.taxed = true;
          if (b.combos < 5) {
            const taxRate = boss === 'sekisho' ? 0.10 : 0.12;
            const taxAmt = Math.max(1, Math.round(b.val * taxRate));
            b.val = Math.max(4, b.val - taxAmt);
            addPopup(b.x, b.y, `${boss === 'sekisho' ? L('盤查','検問','CHECK') : L('抽稅','徴税','TAX')} -${taxAmt}`, '#a82b24');
          }
        }

        b.phaseTimer = Math.max(0, b.phaseTimer - subDt);
        for (const pid in b.pegCd) {
          if (b.pegCd[pid] > 0) b.pegCd[pid] = Math.max(0, b.pegCd[pid] - subDt);
        }

        if (b.nudgeT > 0) b.nudgeT -= subDt;

        // Spatial anti-stuck
        if (Math.hypot(b.x - b.anchorX, b.y - b.anchorY) > 36) {
          if (b.y > b.anchorY + 30) b.escapeCount = 0;
          b.anchorX = b.x;
          b.anchorY = b.y;
          b.anchorTime = 0;
        } else {
          b.anchorTime += subDt;
          if (b.anchorTime > 0.6) {
            b.vx = (b.x < CHUTE_X * 0.5 ? 1 : -1) * (150 + simRand() * 80);
            b.vy = b.escapeCount >= 1 ? 220 : -210;
            b.anchorTime = 0;
            b.escapeCount += 1;
            if (b.escapeCount >= 2) b.phaseTimer = 0.24;
          }
        }

        if (b.phaseTimer <= 0) {
          resolveSegmentCollision(b, 22, 340, 50, 405, 1.05, 'wood');
          resolveSegmentCollision(b, 50, 405, 22, 470, 1.05, 'wood');
          resolveSegmentCollision(b, CHUTE_X, 340, CHUTE_X - 28, 405, 1.05, 'wood');
          resolveSegmentCollision(b, CHUTE_X - 28, 405, CHUTE_X, 470, 1.05, 'wood');

          run.stage.walls.forEach(([x1, y1, x2, y2]) => {
            resolveSegmentCollision(b, x1, y1, x2, y2, m.bounce, 'wood', true);
          });
          run.movers.forEach(mv => {
            resolveSegmentCollision(b, mv.x - mv.w / 2, mv.y, mv.x + mv.w / 2, mv.y, 1.1, 'wood');
          });

          for (let k = 1; k <= 4; k++) {
            const dx = 22 + k * slotW;
            resolveSegmentCollision(b, dx, H - 92, dx, H - 22, 0.72, 'wood');
          }

          if (run.tulipOpen > 0) {
            const cx = 22 + 2.5 * slotW;
            const span = 46 + upg('tulipBoost') * 9;
            resolveSegmentCollision(b, cx - span, H - 118, cx - 24, H - 88, 0.78, 'wood');
            resolveSegmentCollision(b, cx + span, H - 118, cx + 24, H - 88, 0.78, 'wood');
          }

          if (run.tulipCd <= 0 && Math.hypot(b.x - 278, b.y - 565) < 22) {
            run.tulipCd = 0.6;
            const maxT = Math.max(3 + upg('tulipBoost'), relicLv('tulip_spring') > 0 ? 1 + relicLv('tulip_spring') : 0);
            const addT = upg('tulipBoost') >= 2 ? 2 : 1;
            run.tulipOpen = Math.min(maxT, run.tulipOpen + addT);
            addPopup(278, 555, L('花瓣開!','開花!','TULIP!'), '#a82b24');
            sfxChinJara();
          }

          collidePegs(b, m, subDt, comboExtra);
          if (run.boardEv) collideBoardEv(b);
        }

        // Subtle golden flash on center jackpot dive without slowing framerate
        if (!b.jpSlowTriggered && b.vy > 40 && b.y > H - 150 && b.y <= H - 52 && b.x >= 22 + slotW * 2 + 6 && b.x <= 22 + slotW * 3 - 6) {
          b.jpSlowTriggered = true;
          run.feverFlash = Math.max(run.feverFlash || 0, 0.35);
        }

        // Bottom Pocket Landing
        if (b.y > H - 48) {
          const slotIdx = Math.min(4, Math.max(0, Math.floor(((b.x - 22) / (CHUTE_X - 22)) * 5)));
          if (slotIdx === 0 || slotIdx === 4) {
            const sIdx = slotIdx === 0 ? 0 : 1;
            if (run.edgeSpringsLeft && run.edgeSpringsLeft[sIdx] > 0) {
              run.edgeSpringsLeft[sIdx] -= 1;
              b.y = H - 56;
              b.vy = -640;
              b.vx = slotIdx === 0 ? 195 : -195;
              spawnSpark(b.x, H - 52, '#fde047', 8);
              addPopup(b.x, H - 74, L('護簧彈回!','ガード!','SAVED!'), '#c9973b');
              sfxPlungerLaunch(0.6);
              updatePlayHUD();
              continue;
            }
          }
          let baseSlot = run.stage.slots[slotIdx];
          const kmLv = relicLv('kitsune_mask');
          if ((slotIdx === 0 || slotIdx === 4) && kmLv > 0) baseSlot = Math.max(kmLv === 3 ? 9 : kmLv === 2 ? 6 : 4, baseSlot);
          else if ((slotIdx === 0 || slotIdx === 4) && (boss === 'edgetrap' || boss === 'sekisho') && run.tulipOpen <= 0) baseSlot = 0;
          if ((slotIdx === 0 || slotIdx === 4) && run.eventEdgeZero) baseSlot = 0;
          if (slotIdx === 2 && (boss === 'curtain' || boss === 'blizzard') && run.tulipOpen <= 0) baseSlot = Math.max(2, Math.floor(baseSlot / 2));

          let mult = baseSlot + (baseSlot > 0 ? m.slotAdd + (run.eventSlotBonus || 0) : 0);
          if (run.mutator && run.mutator.id === 'risk_jackpot') {
            if (slotIdx === 0 || slotIdx === 4) mult = Math.max(1, mult - 1);
            else if (slotIdx === 2) mult += 3;
          }
          if (run.week && run.week.rule.center) {
            if (slotIdx === 0 || slotIdx === 4) mult = Math.min(1, mult);
            else if (slotIdx === 2) mult += run.week.rule.center;
          }
          if (run.vs && slotIdx === 2) mult += vsEv('center', 0);
          if (run.gimmick && run.gimmick.ch === 8) {
            const neonIdx = Math.floor(gimmickClock(run) * 0.55) % 5;
            if (slotIdx === neonIdx) {
              const neonAdd = run.synergyActive ? 5 : 3;
              mult += neonAdd;
              if (run.synergyActive) run.tulipOpen = Math.min(3 + upg('tulipBoost'), run.tulipOpen + 1);
              addPopup(b.x, H - 96, L(`霓虹+x${neonAdd}`, `ネオン+x${neonAdd}`, `NEON+x${neonAdd}`), '#b02d6e');
            }
          }
          if (slotIdx === 2 && run.saisenPot > 0) { // 賽錢箱：中央大當一次領出
            const pot = run.saisenPot;
            run.saisenPot = 0;
            addRunCash(pot);
            addPopup(b.x, H - 132, `${L('賽錢箱 +$', '賽銭箱 +$', 'OFFERING +$')}${pot}`, '#a82b24');
          }
          if (slotIdx === 2) {
            run.jackpotsHit += 1;
            b.jpFull = run.tulipOpen > 0; // 下面會扣掉一層花瓣，先記住給音效用
            if (b.dohyoLv) { // 土俵推過的珠子進中央：倍率再加
              const dAdd = (b.dohyoLv === 3 ? 10 : b.dohyoLv === 2 ? 7 : 5) + (b.dohyoA ? 3 : 0);
              mult += dAdd;
              addPopup(b.x, H - 118, `${L('土俵', '土俵', 'SUMO')} +x${dAdd}`, '#5c3419');
            }
            const njAdd = b.nudgeT > 0 && soloExtras() ? NUDGE_JP[upg('nudgeCap')] || 0 : 0;
            if (njAdd) {
              mult += njAdd;
              addPopup(b.x, H - 146, `${L('拍中大當', '揺らし大当り', 'NUDGE JACKPOT')} +x${njAdd}`, '#a82b24');
            }
            const fmLv = relicLv('fuku_mallet');
            if (fmLv > 0) mult += (fmLv === 3 ? 7 : fmLv === 2 ? 4 : 2);
            if (run.tulipOpen > 0) {
              mult += 2 + upg('tulipBoost');
              if (!(m.id === 'sakura' && simRand() < 0.50)) {
                run.tulipOpen -= 1;
              } else {
                addPopup(b.x, H - 102, L('夜櫻留瓣', '夜桜留弁', 'PETAL KEPT'), '#b84b68');
              }
            }
          } else if (m.id === 'jade' && simRand() < 0.45) {
            run.tulipOpen = Math.min(3 + upg('tulipBoost'), run.tulipOpen + 1);
            addPopup(b.x, H - 84, L('翠玉開花', '翡翠開花', 'BLOOM!'), '#1c5e48');
          }

          const minSlot = Math.min(...run.stage.slots);
          // 看袋子原本的倍數：狐面把兩側墊高、或關卡改了倍數，最低倍袋照樣算（以前用加成後的倍數比，戴狐面時永遠不會觸發）
          const worstSlot = run.stage.slots[slotIdx] <= minSlot || baseSlot === 0;
          // 鐵壁柵（主線御守）：珠子自己沒有返魂印時才用掉一次
          if (worstSlot && !((b.recycleLeft || (b.hasRecycle ? 1 : 0)) > 0) && run.bulwarkUsed < (mainCharmVal('bulwark') || 0)) {
            run.bulwarkUsed += 1;
            b.recycleLeft = 1;
            addPopup(CHUTE_X / 2, H - 120, L('鐵壁柵！', '鉄壁柵！', 'BULWARK!'), '#24508f');
          }
          if ((b.recycleLeft || (b.hasRecycle ? 1 : 0)) > 0 && worstSlot) {
            const popX = b.x;
            const addB = b.recycleBonus || 10;
            b.recycleLeft = Math.max(0, (b.recycleLeft || 1) - 1);
            b.recycleUsed = (b.recycleUsed || 0) + 1;
            b.hasRecycle = b.recycleLeft > 0;
            b.val = Math.min(9999, b.val + addB);
            b.inPlay = false;
            b.chuteDist = 0;
            b.launchPower = 0.45 + simRand() * 0.35;
            b.twinSpread = 0;
            b.x = 557; b.y = 650; b.vx = 0; b.vy = -1250; b.trail = [];
            b.anchorX = 557; b.anchorY = 650; b.anchorTime = 0; b.escapeCount = 0; b.phaseTimer = 0;
            b.splitUsed = false; b.taxed = false; b.gatePassed = false;
            b.steamCount = 0; b.gionFanHits = 0; b.totalFanHits = 0; b.gearHits = 0; b.jpSlowTriggered = false; b.glassLifts = 0;
            b.pegCd = {}; b.pegHits = {}; b.nudgeN = 0; b.nudgeT = 0;
            addPopup(popX, H - 70, `${L('返魂重射','返魂再射','REBIRTH!')} +$${addB}`, '#1c5e48');
            sfxPlungerLaunch(0.7);
            continue;
          }

          let earned = Math.round(b.val * mult);
          if (run.mutator && run.mutator.id === 'heavy_tax') earned = Math.round(earned * 1.30);
          if (run.week && run.week.rule.pay) earned = Math.round(earned * run.week.rule.pay);
          if (m.id === 'sakura' && run.tulipOpen > 0) earned = Math.round(earned * 1.65);
          if (m.id === 'glass' && b.combos >= 12) {
            earned = Math.round(earned * 1.35);
            addPopup(b.x, H - 96, L('連擊 x1.35', '連鎖 x1.35', 'COMBO x1.35'), '#a82b24');
          }
          if (hasSoul(m, 'sakura') && run.tulipOpen > 0) {
            earned = Math.round(earned * SOULS.sakura.val);
            addPopup(b.x, H - 110, `${L('夜櫻魂', '夜桜魂', 'SOUL')} x${SOULS.sakura.val}`, SOULS.sakura.ink);
          }
          if (hasSoul(m, 'glass') && b.combos >= 12) {
            earned = Math.round(earned * SOULS.glass.val);
            addPopup(b.x, H - 110, `${L('紅白魂', '紅白魂', 'SOUL')} x${SOULS.glass.val}`, SOULS.glass.ink);
          }
          const ldLv = relicLv('lucky_dice');
          const ldChance = ldLv === 3 ? 0.60 : ldLv === 2 ? 0.45 : ldLv === 1 ? 0.30 : 0;
          const ldMult = ldLv === 3 ? 2.0 : ldLv === 2 ? 1.7 : 1.5;
          if (ldChance > 0 && simRand() < ldChance) {
            earned = Math.round(earned * ldMult);
            addPopup(b.x, H - 84, `${L('丁半','丁半','DICE ')}x${ldMult}`, '#a82b24');
          }
          if (m.valMult && m.valMult > 1) earned = Math.round(earned * m.valMult); // 研磨等級加成
          const payM = run.mode === 'campaign' && m.mainPay || m.payMult; // mainPay 只在主線生效：名台、每日、無盡有排名，照舊用 payMult
          if (!run.vs && payM) earned = Math.round(earned * payM); // 彈珠落袋倍率（對戰另有 VS_MARBLE_VAL）
          const rakeV = slotIdx === 2 ? mainCharmVal('rake') : null; // 金運熊手（主線御守）
          if (rakeV) {
            earned = Math.round(earned * rakeV.mult) + rakeV.cash;
            addPopup(b.x, H - 108, `${L('熊手','熊手','RAKE')} x${rakeV.mult} +$${rakeV.cash}`, '#a82b24');
          }
          const bannerV = mainCharmVal('banner'); // 開張旗（主線御守）：每波第一顆有進帳的珠
          if (bannerV && !run.bannerUsed && earned > 0) {
            run.bannerUsed = true;
            earned = Math.round(earned * bannerV);
            addPopup(b.x, H - 120, `${L('開張', '開店', 'OPENING')} x${bannerV}`, '#a82b24');
          }
          const chained = chainLand(b, b.val, earned);
          if (run.vs) earned = Math.round(earned * vsMarbleVal(m.id)); // 對戰：彈珠落袋倍率
          const vsHad = run.vs ? run.vs.roundCash[run.vs.ctx] : 0;
          addRunCash(earned);
          if (run.vs) vsReviewMoney(run.vs.ctx, 'pocket', run.vs.roundCash[run.vs.ctx] - vsHad);
          // 惠比壽釣針：補中央大當與兩側邊袋之間那兩個沒人要的袋
          if (hasRelic('ebisu_hook') && (slotIdx === 1 || slotIdx === 3)) {
            const ehLv = relicLv('ebisu_hook');
            const ehCash = ehLv === 3 ? 180 : ehLv === 2 ? 110 : 60;
            addRunCash(ehCash);
            addPopup(b.x, H - 88, `${L('釣果+$', '釣果+$', 'CATCH+$')}${ehCash}`, '#1f5e63');
          }
          if (slotIdx === 2) {
            run.shake = 6;
            run.feverFlash = 0.85;
            run.rings.push({ x: b.x, y: H - 56, r: 16, maxR: 130, color: '#fde047', life: 1 });
            spawnSpark(b.x, H - 48, '#fde047', 16);
            triggerHaptic([24, 30, 56]);
            sfxJackpotBell(b.jpFull);
          } else if (mult >= 5) {
            run.shake = 4.5;
            triggerHaptic([20, 26, 48]);
            sfxChinJara();
          } else {
            sfxBrassPin(6);
          }
          spawnLanding(slotIdx, earned, mult, b.nudged && slotIdx >= 1 && slotIdx <= 3);
          spawnSpark(b.x, H - 48, '#c9973b', 10);
          if (earned > 0) spawnSlotBurst(b.x, mult, slotIdx === 2);
          run.balls.splice(i, 1);
          if (run.coachAwaitLand && run.balls.length === 0) {
            run.coachAwaitLand = false;
            if (run.coachStep === 1) { run.coachStep = 2; updateCoachUI(); }
          }
          updatePlayHUD();
          // 這一波最後一顆：先讓落袋特效演完再跳過波補給（以前同一刻就跳出來，把特效整個蓋掉）
          if (!run.vs && !globalThis.__SHOWA_HEADLESS && run.dropsLeft <= 0 && !run.balls.length) run.waveHold = chained ? CHAIN_SHOW + 0.1 : slotIdx === 2 ? 1.15 : 0.85;
          else checkWaveAdvance();
        }
      }
    }

    if (!run.vsFixed) stepVisuals(dt);
  }

  // 只影響畫面的逐幀更新（拖尾、閃光、粒子、飄字、震動）
  function stepVisuals(dt) {
    if (!run) return;
    run.balls.forEach(b => { b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 8) b.trail.shift(); });
    run.pegs.forEach(p => {
      if (p.flash > 0) p.flash -= 1;
      if (p.spinVel > 0) { p.spin += p.spinVel * dt; p.spinVel = Math.max(0, p.spinVel - 7 * dt); }
    });
    run.rings = run.rings.filter(rg => { rg.r += (rg.maxR - rg.r) * 0.25; rg.life -= 0.09; return rg.life > 0; });
    run.particles = run.particles.filter(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; return pt.life > 0; });
    run.coins = run.coins.filter(cn => { cn.vy += 760 * dt; cn.x += cn.vx * dt; cn.y += cn.vy * dt; cn.rot += cn.rotV * dt; cn.life -= dt; return cn.life > 0; });
    run.pillars = run.pillars.filter(pl => { pl.life -= dt * 1.9; return pl.life > 0; });
    run.popups = run.popups.filter(pp => { pp.x += pp.vx * dt; pp.y -= 1.05; pp.life -= 1; return pp.life > 0; });
    stepLandings(dt);
    if (run.shake > 0) run.shake = Math.max(0, run.shake - 0.5);
  }

  function drawStageAtmosphere(c, stage, th) {
    const ch = stage.ch || 0;
    const t = performance.now() * 0.001;
    c.save();
    if (ch === 9) {
      // Slowly rotating translucent brass clockwork gears in Teito Vault
      const drawGear = (gx, gy, gr, spd) => {
        c.save();
        c.translate(gx, gy);
        c.rotate(t * spd);
        c.strokeStyle = th.darkText ? 'rgba(240, 208, 120, 0.14)' : 'rgba(140, 98, 29, 0.14)';
        c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, gr, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, gr * 0.45, 0, Math.PI * 2); c.stroke();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          c.beginPath();
          c.moveTo(Math.cos(a) * gr * 0.92, Math.sin(a) * gr * 0.92);
          c.lineTo(Math.cos(a) * (gr + 9), Math.sin(a) * (gr + 9));
          c.stroke();
        }
        c.restore();
      };
      drawGear(150, 260, 56, 0.25);
      drawGear(390, 480, 68, -0.2);
    } else if (ch === 5) {
      // Hokkaido falling snow crystals
      c.fillStyle = 'rgba(245, 250, 255, 0.42)';
      for (let i = 0; i < 16; i++) {
        const u = loopAt((i * 113 + t * 28) / 560);
        const px = 50 + ((i * 83) % (CHUTE_X - 90)) + Math.sin(t * 1.1 + i) * 18;
        const py = 70 + u * 560;
        c.globalAlpha = loopFade(u);
        c.beginPath(); c.arc(px, py, 1.8 + (i % 2) * 0.9, 0, Math.PI * 2); c.fill();
      }
    } else if (ch === 3) {
      // Drifting Kansai sakura petals
      c.fillStyle = 'rgba(244, 178, 198, 0.34)';
      for (let i = 0; i < 12; i++) {
        const ux = loopAt((i * 89 + t * 14) / (CHUTE_X - 80)), u = loopAt((i * 123 + t * 18) / 540);
        const px = 45 + ux * (CHUTE_X - 80), py = 80 + u * 540;
        c.save();
        c.globalAlpha = loopFade(u) * loopFade(ux);
        c.translate(px, py);
        c.rotate(t * 1.4 + i);
        c.beginPath(); c.ellipse(0, 0, 3.6, 1.9, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    } else if (ch === 4 || ch === 1) {
      // Rising Hakone / Dogo warm hot-spring steam wisps
      c.fillStyle = 'rgba(255, 248, 234, 0.22)';
      for (let i = 0; i < 10; i++) {
        const u = loopAt((i * 119 - t * 22) / 500);
        const px = 60 + ((i * 93) % (CHUTE_X - 110)) + Math.sin(t + i) * 14;
        const py = 120 + u * 500;
        c.globalAlpha = loopFade(u);
        c.beginPath(); c.arc(px, py, 3.2 + Math.sin(t * 2 + i) * 1.1, 0, Math.PI * 2); c.fill();
      }
    } else {
      // Gentle drifting dusk motes / festival embers / Kyushu sparks / Seto mist
      c.fillStyle = (ch === 0 || ch === 7) ? 'rgba(253, 186, 116, 0.28)' : (ch === 2 || ch === 8) ? 'rgba(240, 208, 120, 0.26)' : 'rgba(201, 151, 59, 0.20)';
      for (let i = 0; i < 10; i++) {
        const ux = loopAt((i * 97 + t * (ch === 2 ? 6 : 12)) / (CHUTE_X - 90)), u = loopAt((i * 131 + t * 10) / 520);
        const px = 50 + ux * (CHUTE_X - 90), py = 90 + u * 520;
        c.globalAlpha = loopFade(u) * loopFade(ux);
        const rad = ch === 2 ? 1.5 + Math.sin(t * 3 + i) * 0.9 : 2.1;
        c.beginPath(); c.arc(px, py, Math.max(0.8, rad), 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }

  // 會動的風土機關（海上鳥居、霓虹袋）用的時鐘：永遠等速。以前跟中央花瓣的閃燈共用，花瓣一開就突然快三倍多。
  // 對戰的落點由伺服器照同一套規則重算，那邊先維持原本的算法（要改得連 VS_SIM_VER 與驗證伺服器一起換）
  const gimmickClock = r => (r.vs ? r.bulbTimer : r.gimmick.t) || 0;
  // 循環飄動的東西在頭尾淡出，才不會在重播的那一刻突然消失又出現；u 是 0～1 的進度
  const loopFade = u => Math.max(0, Math.min(1, u * 7, (1 - u) * 7));
  const loopAt = v => ((v % 1) + 1) % 1;

  function drawRegionalGimmicks(c, r) {
    if (!r || !r.gimmick) return;
    const gm = r.gimmick;
    const ch = gm.ch;
    const t = gm.t || 0; // 每秒 +3
    c.save();
    if (ch === 0) {
      // 九州: 櫻島火口泉
      [[128, 565], [428, 565]].forEach(([vx, vy], idx) => {
        const fl = gm.ventFlash[idx] || 0;
        const rad = 22 + fl * 5;
        c.fillStyle = fl > 0.1 ? 'rgba(232, 104, 48, 0.36)' : 'rgba(217, 91, 43, 0.18)';
        c.strokeStyle = '#c8342b';
        c.lineWidth = 2.5;
        c.beginPath(); c.arc(vx, vy, rad, 0, Math.PI * 2); c.fill(); c.stroke();
        // 小火山：褐色山體、紅色火口、上方兩團煙
        c.fillStyle = '#7a4a22'; c.strokeStyle = INK; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(vx - 17, vy + 12); c.lineTo(vx - 6, vy - 5); c.lineTo(vx + 6, vy - 5); c.lineTo(vx + 17, vy + 12); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = fl > 0.1 ? '#fde047' : '#e86830';
        c.beginPath(); c.ellipse(vx, vy - 5, 6, 2.4, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#e86830';
        c.beginPath(); c.moveTo(vx - 3, vy - 4); c.lineTo(vx - 6, vy + 6); c.lineTo(vx - 1, vy + 2); c.closePath(); c.fill();
        // 三團煙接力往上飄，越高越大越淡
        for (let k = 0; k < 3; k++) {
          const u = loopAt(t * 0.13 + idx * 0.17 + k / 3);
          c.globalAlpha = 0.85 * Math.min(1, u * 6) * (1 - u);
          c.fillStyle = '#fff8ea'; c.strokeStyle = INK; c.lineWidth = 1.2;
          c.beginPath(); c.arc(vx + Math.sin(u * 5 + k * 2) * 3, vy - 9 - u * 24, 2.5 + u * 4 + fl * 2, 0, Math.PI * 2); c.fill(); c.stroke();
        }
        c.globalAlpha = 1;
        // 撞到時噴出五粒火星
        if (fl > 0) {
          const u = 1 - fl;
          c.globalAlpha = Math.min(1, fl * 2.5); c.fillStyle = '#e86830';
          for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(vx + k * 13 * u, vy - 7 - (46 - Math.abs(k) * 6) * u + 34 * u * u, 2.6, 0, Math.PI * 2); c.fill(); }
          c.globalAlpha = 1;
        }
      });
    } else if (ch === 1) {
      // 四國: 鳴門大渦潮
      c.translate(278, 392);
      c.rotate(t * 0.45);
      const fl = gm.vortexFlash || 0;
      for (let ring = 3; ring >= 1; ring--) {
        c.strokeStyle = ring === 1 ? '#fde047' : (fl > 0.1 ? '#5bc0eb' : 'rgba(31, 111, 139, 0.65)');
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(0, 0, ring * 13, 0, Math.PI * 1.45);
        c.stroke();
      }
      // 中心螺旋與兩道白浪花
      c.strokeStyle = '#1f6f8b'; c.lineWidth = 2.2;
      c.beginPath();
      for (let k = 0; k <= 40; k++) { const a = k * 0.3, rr = 1.5 + k * 0.22; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.stroke();
      c.fillStyle = '#fff8ea'; c.strokeStyle = '#1f6f8b'; c.lineWidth = 1.2;
      [0, Math.PI].forEach(a0 => {
        c.beginPath(); c.arc(Math.cos(a0) * 39, Math.sin(a0) * 39, 3.2, 0, Math.PI * 2); c.fill(); c.stroke();
        c.beginPath(); c.arc(Math.cos(a0 + 0.35) * 37, Math.sin(a0 + 0.35) * 37, 2.2, 0, Math.PI * 2); c.fill(); c.stroke();
      });
      c.rotate(-t * 0.45);
    } else if (ch === 2) {
      // 瀨戶: 嚴島潮汐門
      const gx = 278 + Math.sin(gimmickClock(r) * 0.45) * 110;
      c.fillStyle = gm.gateFlash > 0.1 ? '#fde047' : '#c8342b';
      c.strokeStyle = INK;
      c.lineWidth = 2;
      // 笠木（兩端上翹、黑頂）
      c.beginPath(); c.moveTo(gx - 38, 286); c.quadraticCurveTo(gx, 293, gx + 38, 286); c.lineTo(gx + 35, 293); c.quadraticCurveTo(gx, 298, gx - 35, 293); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = INK;
      c.beginPath(); c.moveTo(gx - 38, 286); c.quadraticCurveTo(gx, 293, gx + 38, 286); c.lineTo(gx + 37, 288.5); c.quadraticCurveTo(gx, 295, gx - 37, 288.5); c.closePath(); c.fill();
      c.fillStyle = gm.gateFlash > 0.1 ? '#fde047' : '#c8342b';
      c.fillRect(gx - 29, 301, 58, 4); c.strokeRect(gx - 29, 301, 58, 4); // 貫
      c.fillRect(gx - 3, 295, 6, 6); c.strokeRect(gx - 3, 295, 6, 6);     // 額束
      c.fillRect(gx - 24, 294, 6, 24); c.strokeRect(gx - 24, 294, 6, 24);
      c.fillRect(gx + 18, 294, 6, 24); c.strokeRect(gx + 18, 294, 6, 24);
      c.fillStyle = INK; c.fillRect(gx - 25, 316, 8, 3); c.fillRect(gx + 17, 316, 8, 3); // 柱腳
      c.fillStyle = '#fff8ea';
      c.font = '900 9px "Noto Serif TC", serif';
      c.textAlign = 'center';
      c.fillText('×1.35', gx, 281);
    } else if (ch === 3) {
      // 京阪: 花街舞扇賞
      [[126, 305], [430, 305]].forEach(([fx, fy], idx) => {
        const fl = gm.fanFlash[idx] || 0;
        c.save();
        c.translate(fx, fy);
        c.rotate((idx === 0 ? -0.35 : 0.35) + Math.sin(t * 0.5) * 0.12);
        c.fillStyle = fl > 0.1 ? '#fde047' : '#d94862';
        c.strokeStyle = INK;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, 6);
        c.arc(0, 6, 25, Math.PI * 1.15, Math.PI * 1.85);
        c.closePath();
        c.fill(); c.stroke();
        c.strokeStyle = '#f5dc8c'; c.lineWidth = 1.2;
        for (let k = 0; k <= 6; k++) { const a = Math.PI * (1.15 + 0.7 * k / 6); c.beginPath(); c.moveTo(0, 6); c.lineTo(Math.cos(a) * 24, 6 + Math.sin(a) * 24); c.stroke(); }
        c.strokeStyle = '#d4a23c'; c.lineWidth = 3;
        c.beginPath(); c.arc(0, 6, 22, Math.PI * 1.17, Math.PI * 1.83); c.stroke();
        c.fillStyle = INK; c.beginPath(); c.arc(0, 6, 2.6, 0, Math.PI * 2); c.fill();
        c.restore();
      });
    } else if (ch === 4) {
      // 箱根: 湯本溫泉煙
      [24, CHUTE_X - 72].forEach(zx => {
        c.fillStyle = 'rgba(63, 138, 120, 0.12)';
        c.fillRect(zx, 250, 70, 310);
        c.strokeStyle = 'rgba(63, 138, 120, 0.45)';
        c.setLineDash([5, 5]);
        c.strokeRect(zx, 250, 70, 310);
        c.setLineDash([]);
        // 五縷湯煙往上飄，頭尾淡出
        c.strokeStyle = '#fffaec'; c.lineWidth = 2.6; c.lineCap = 'round';
        for (let k = 0; k < 5; k++) {
          const u = loopAt(t * 0.055 + k / 5), bx = zx + 35 + (k % 2 ? 13 : -13), by = 545 - u * 260;
          c.globalAlpha = 0.6 * loopFade(u);
          c.beginPath();
          for (let q = 0; q <= 10; q++) c.lineTo(bx + Math.sin(q * 0.62 + t * 0.5 + k) * 5, by - q * 3.2);
          c.stroke();
        }
        c.globalAlpha = 1;
      });
    } else if (ch === 5) {
      // 蝦夷: 北國冰稜鏡
      [[192, 335], [364, 335]].forEach(([px, py], idx) => {
        const fl = gm.prismFlash[idx] || 0;
        c.save();
        c.translate(px, py);
        c.rotate(t * 0.25 + idx);
        c.fillStyle = fl > 0.1 ? '#e0f7ff' : 'rgba(91, 192, 235, 0.42)';
        c.strokeStyle = '#2d7fa3';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(0, -20); c.lineTo(16, 0); c.lineTo(0, 20); c.lineTo(-16, 0); c.closePath();
        c.fill(); c.stroke();
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.moveTo(0, -20); c.lineTo(-6, 0); c.lineTo(0, 20); c.moveTo(0, -20); c.lineTo(6, 0); c.lineTo(0, 20); c.stroke();
        c.fillStyle = 'rgba(255, 255, 255, 0.8)';
        c.beginPath(); c.moveTo(-3, -14); c.lineTo(-9, -4); c.lineTo(-6, -4); c.closePath(); c.fill();
        c.restore();
      });
    } else if (ch === 6) {
      // 下町: 江戶祭太鼓
      const fl = gm.drumFlash || 0;
      const rad = 21 + fl * 4;
      c.translate(278, 300);
      // 背後交叉的兩根鼓棒
      c.lineCap = 'round';
      [-1, 1].forEach(sd => {
        c.strokeStyle = INK; c.lineWidth = 5.5;
        c.beginPath(); c.moveTo(sd * 30, -24); c.lineTo(-sd * 8, 10); c.stroke();
        c.strokeStyle = '#e8c88a'; c.lineWidth = 3.2;
        c.beginPath(); c.moveTo(sd * 30, -24); c.lineTo(-sd * 8, 10); c.stroke();
        c.fillStyle = '#e8c88a'; c.strokeStyle = INK; c.lineWidth = 1.4;
        c.beginPath(); c.arc(sd * 31, -25, 3.6, 0, Math.PI * 2); c.fill(); c.stroke();
      });
      // 木胴外框
      c.fillStyle = '#7a4a22'; c.strokeStyle = INK; c.lineWidth = 2.4;
      c.beginPath(); c.arc(0, 0, rad + 4, 0, Math.PI * 2); c.fill(); c.stroke();
      // 鼓皮
      c.fillStyle = fl > 0.1 ? '#fff3b0' : '#f3e6cb';
      c.lineWidth = 1.6;
      c.beginPath(); c.arc(0, 0, rad - 1, 0, Math.PI * 2); c.fill(); c.stroke();
      // 一圈銅鉚釘
      c.fillStyle = '#e8b948';
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * (rad + 1.6), Math.sin(a) * (rad + 1.6), 1.5, 0, Math.PI * 2); c.fill(); }
      // 三巴紋（撞到會轉一下）
      c.rotate((gm.drumSpin || 0) + fl * 0.8);
      const tr = rad * 0.62;
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI * 2 / 3;
        // 每個巴＝頭（圓）＋沿外圈拖出、越來越細的尾巴
        c.fillStyle = '#a82b24';
        const hx = Math.cos(a) * tr * 0.5, hy = Math.sin(a) * tr * 0.5;
        c.beginPath(); c.arc(hx, hy, tr * 0.36, 0, Math.PI * 2); c.fill();
        for (let q = 0; q < 10; q++) {
          const aa = a + 0.25 + q * 0.17, rr = tr * (0.86 - q * 0.012);
          c.beginPath(); c.arc(Math.cos(aa) * rr * 0.98, Math.sin(aa) * rr * 0.98, tr * (0.2 - q * 0.017), 0, Math.PI * 2); c.fill();
        }
      }
      c.restore(); c.save();
    } else if (ch === 7) {
      // 淺草: 雷門大提燈
      const hits = gm.lanternHits || 0;
      c.fillStyle = hits >= 5 ? '#fde047' : '#c8342b';
      c.strokeStyle = INK;
      c.lineWidth = 2.5;
      c.beginPath(); c.ellipse(278, 134, 23, 21, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      // 竹骨橫紋
      c.strokeStyle = 'rgba(36, 25, 18, 0.45)'; c.lineWidth = 1;
      for (let k = -3; k <= 3; k++) { const yy = 134 + k * 5.5, hw = 23 * Math.sqrt(Math.max(0, 1 - (k * 5.5 / 21) ** 2)); c.beginPath(); c.moveTo(278 - hw, yy); c.lineTo(278 + hw, yy); c.stroke(); }
      // 中間一圈點亮的燈心（隨撞擊次數變亮）
      c.fillStyle = `rgba(253, 224, 71, ${0.25 + Math.min(6, hits) * 0.11})`;
      c.beginPath(); c.ellipse(278, 134, 9, 11, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1c140e'; c.strokeStyle = INK; c.lineWidth = 1.5;
      c.beginPath(); c.roundRect(264, 109, 28, 7, 2); c.fill();
      c.beginPath(); c.roundRect(264, 152, 28, 7, 2); c.fill();
      c.strokeStyle = '#d4a23c'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(278, 159); c.lineTo(278, 165); c.stroke();
      // 撞擊次數小牌
      c.fillStyle = '#fff8ea'; c.strokeStyle = INK; c.lineWidth = 1.4;
      c.beginPath(); c.roundRect(266, 165, 24, 13, 3); c.fill(); c.stroke();
      c.fillStyle = '#a82b24';
      c.font = '900 10px "Noto Serif TC", serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(`${hits}/6`, 278, 172);
    } else if (ch === 9) {
      // 帝都: 造幣金齒輪
      [[198, 345], [358, 345]].forEach(([gx, gy], idx) => {
        const fl = gm.gearFlash[idx] || 0;
        c.save();
        c.translate(gx, gy);
        c.rotate((idx === 0 ? 1 : -1) * t * 0.45);
        c.fillStyle = fl > 0.1 ? '#fde047' : '#c9973b';
        c.strokeStyle = INK;
        c.lineWidth = 2;
        for (let k = 0; k < 8; k++) {
          c.rotate(Math.PI / 4);
          c.fillRect(-4, -24, 8, 8);
          c.strokeRect(-4, -24, 8, 8);
        }
        c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.fill(); c.stroke();
        // 四根輪輻＋鏤空，中間方孔像錢幣
        c.fillStyle = '#7a5418';
        for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.arc(0, -10, 4.2, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#f0d078'; c.lineWidth = 1.5;
        c.beginPath(); c.arc(0, 0, 5.5, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#2b1910'; c.fillRect(-2.2, -2.2, 4.4, 4.4);
        c.restore();
      });
    }
    c.restore();
  }

  function renderPlay() {
    if (!run) return;
    const th = run.theme;
    const m = run.marble;
    const boss = currentBoss();

    ctx.clearRect(0, 0, canvas.width, H);
    ctx.save();
    ctx.translate(canvas.width - W, 0);
    if (run.shake > 0 && save.settings.shake !== false) ctx.translate((Math.random() - 0.5) * run.shake, (Math.random() - 0.5) * run.shake);
    if (run.nudgeKickX) ctx.translate(run.nudgeKickX, 0);

    ctx.drawImage(getStageBackboardCanvas(run.stage, th), W - canvas.width, 0);
    ctx.save();
    tracePlayfieldArch(ctx);
    ctx.clip();
    drawStageAtmosphere(ctx, run.stage, th);
    drawRegionalGimmicks(ctx, run);

    // Boss tax / sekisho line visual indicator
    if (boss === 'tax' || boss === 'sekisho') {
      ctx.save();
      ctx.strokeStyle = 'rgba(168, 43, 36, 0.45)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(24, 400); ctx.lineTo(CHUTE_X - 4, 400); ctx.stroke();
      ctx.restore();
    }

    // 14 Incandescent Rim Bulbs
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const bx = (cabL + 77) + t * (W - 98 - (cabL + 77));
      const by = 46 - Math.sin(t * Math.PI) * 12;
      const lit = Math.floor(run.bulbTimer) % 4 === i % 4 || run.tulipOpen > 0;
      ctx.fillStyle = lit ? '#fde047' : '#5c4328';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Shooter Lane Inner Divider + One-Way Flapper Gate
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(CHUTE_X, 145); ctx.lineTo(CHUTE_X, H - 22); ctx.stroke();
    ctx.strokeStyle = '#c9973b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(CHUTE_X, 145); ctx.lineTo(CHUTE_X, H - 22); ctx.stroke();

    ctx.strokeStyle = '#a82b24';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(CHUTE_X, 145); ctx.lineTo(CHUTE_X - 10, 72); ctx.stroke();

    // Right-Side Coiled Spring Plunger
    const pullPx = (run.vs ? run.vs.charge[1].pull : run.plungerPull) * 54;
    const knobY = 675 + pullPx;
    ctx.strokeStyle = '#d4a23c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let s = 0; s <= 7; s++) {
      const sy = knobY + (s / 7) * (H - 28 - knobY);
      const sx = 557 + (s % 2 === 0 ? -9 : 9);
      if (s === 0) ctx.moveTo(557, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.fillStyle = '#a82b24';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.fillRect(542, knobY - 12, 30, 14);
    ctx.strokeRect(542, knobY - 12, 30, 14);
    if (run.vs) { if (run.vs.drops[1] > 0) { const m1 = vsMarble(1); drawMarbleShowa(ctx, m1, 557, knobY - 14 - m1.r, m1.r); drawVsOwnerRing(ctx, 1, 557, knobY - 14 - m1.r, m1.r); drawVsCrest(ctx, vsCos(1).crest, 557, knobY - 14 - m1.r, m1.r); vsSoulOrbit(ctx, 1, 557, knobY - 14 - m1.r, m1.r); } }
    else if (run.dropsLeft > 0) { drawMarbleShowa(ctx, m, 557, knobY - 14 - m.r, m.r); if (m.souls) soulOrbit(ctx, m.souls, 557, knobY - 14 - m.r, m.r + 6, 5, performance.now() / 1000, true); }
    if (run.vs) drawVersusLeftLane(ctx, m);

    // Side triangular rubber bumpers
    ctx.fillStyle = th.rail;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(22, 340); ctx.lineTo(50, 405); ctx.lineTo(22, 470); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(CHUTE_X, 340); ctx.lineTo(CHUTE_X - 28, 405); ctx.lineTo(CHUTE_X, 470); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Pass-Through Tulip Trigger Ring ("開")
    ctx.strokeStyle = run.tulipOpen > 0 ? '#fde047' : '#a82b24';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(278, 565, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.drawImage(uiIconCanvas('tulip', '#a82b24'), 278 - 12, 565 - 12, 24, 24);

    // Deflector rails
    run.stage.walls.forEach(([x1, y1, x2, y2]) => {
      ctx.strokeStyle = 'rgba(22, 14, 10, 0.32)';
      ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1 + 2, y1 + 4); ctx.lineTo(x2 + 2, y2 + 4); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = th.rail; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });

    // Moving bumpers
    run.movers.forEach(mv => {
      ctx.strokeStyle = 'rgba(28, 21, 16, 0.32)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(mv.minX - 35, mv.y); ctx.lineTo(mv.maxX + 35, mv.y); ctx.stroke();
      ctx.fillStyle = '#c9973b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(mv.x - mv.w / 2, mv.y - mv.h / 2, mv.w, mv.h, 7); ctx.fill(); ctx.stroke();
    });

    // 落袋光柱（畫在釘子與彈珠之後面，像是從袋口往上透出來的光）
    run.pillars.forEach(pl => {
      const a = Math.max(0, pl.life / pl.maxLife);
      const top = H - 40 - pl.h * (1 - a * 0.25);
      const gr = ctx.createLinearGradient(0, H - 36, 0, top);
      gr.addColorStop(0, `rgba(247, 215, 116, ${0.52 * a})`);
      gr.addColorStop(0.45, `rgba(253, 224, 71, ${0.26 * a})`);
      gr.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(pl.x - pl.w / 2, H - 36);
      ctx.lineTo(pl.x + pl.w / 2, H - 36);
      ctx.lineTo(pl.x + pl.w * 0.9, top);
      ctx.lineTo(pl.x - pl.w * 0.9, top);
      ctx.closePath();
      ctx.fill();
    });

    drawPartLinks(ctx);
    drawBoardEv(ctx);

    // Shockwave rings
    run.rings.forEach(rg => {
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = rg.life * 0.55;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    });

    // Pegs & Dense Nail Forest
    const hasStock = (run.inventory[run.selectedPeg] || 0) > 0;
    run.pegs.forEach(p => {
      if (p.pulled) {
        ctx.fillStyle = 'rgba(36, 25, 18, 0.45)';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill();
        return;
      }
      const rad = p.type === 'plank' ? p.r : p.flash > 0 ? p.r + 2.5 : p.r;
      if (p.gold) {
        // 金孔：底下一圈金色台座＋「金×1.5」小字
        ctx.save();
        ctx.fillStyle = 'rgba(222, 176, 44, 0.55)';
        ctx.strokeStyle = '#8a5a12';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '900 12px "Noto Serif TC", serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255, 248, 234, 0.9)';
        ctx.strokeText(L('金×1.5', '金×1.5', 'Gold×1.5'), p.x, p.y + p.r + 7);
        ctx.fillStyle = '#7a4a0c';
        ctx.fillText(L('金×1.5', '金×1.5', 'Gold×1.5'), p.x, p.y + p.r + 7);
        ctx.restore();
      }
      drawShowaPeg(ctx, p.type, p.x, p.y, rad, th, p.hits, p.spin, hasStock, p.level || 1, p.dir || 1);
      if (p.level === 3 && p.branch && !run.vs) {
        // ★3 改裝分支小牌：甲朱紅、乙深綠
        ctx.save();
        ctx.fillStyle = p.branch === 'a' ? '#a82b24' : '#1c5e48';
        ctx.strokeStyle = '#fff8ea'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(p.x + p.r - 2, p.y - p.r - 6, 15, 13, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff8ea'; ctx.font = '900 10px "Noto Serif TC", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(p.branch === 'a' ? L('甲', '甲', 'A') : L('乙', '乙', 'B'), p.x + p.r + 5.5, p.y - p.r + 1);
        ctx.restore();
      }
      if (p.type === 'saisen' && run.saisenPot > 0) {
        ctx.save();
        ctx.font = '900 12px "Noto Serif TC", serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255, 248, 234, 0.95)';
        ctx.strokeText(`$${run.saisenPot}`, p.x, p.y + p.r + 6);
        ctx.fillStyle = '#a82b24';
        ctx.fillText(`$${run.saisenPot}`, p.x, p.y + p.r + 6);
        ctx.restore();
      }
      if (p.lucky) {
        const lPulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 4 + lPulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 248, 234, 0.78)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 7.5 + lPulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', p.x, p.y - p.r - 8);
        ctx.restore();
      }
      if (!run.wrenchMode && hasStock && run.selectedPeg && p.type === run.selectedPeg && (p.level || 1) < 3) {
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.009);
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 6 + pulse * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#a82b24';
        ctx.strokeStyle = '#f5dc8c';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(p.x - 14, p.y - p.r - 20, 28, 14, 3);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff8ea';
        ctx.font = '900 9px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`↑★${(p.level || 1) + 1}`, p.x, p.y - p.r - 12.5);
        ctx.restore();
      }
    });

    // Bottom Enamel Sign Pockets + Physical Dividers + Center Tulip Petals
    const slotW = (CHUTE_X - 22) / 5;
    const rcMin = Math.min(...run.stage.slots);
    const rcOn = run.balls.some(b => b.hasRecycle && (b.recycleLeft || 0) > 0);
    run.stage.slots.forEach((mult, idx) => {
      const isCenter = idx === 2;
      let baseSlot = mult;
      const kmLv = relicLv('kitsune_mask');
      if ((idx === 0 || idx === 4) && kmLv > 0) baseSlot = Math.max(kmLv === 3 ? 9 : kmLv === 2 ? 6 : 4, baseSlot);
      else if ((idx === 0 || idx === 4) && (boss === 'edgetrap' || boss === 'sekisho') && run.tulipOpen <= 0) baseSlot = 0;
      if ((idx === 0 || idx === 4) && run.eventEdgeZero) baseSlot = 0;
      if (idx === 2 && (boss === 'curtain' || boss === 'blizzard') && run.tulipOpen <= 0) baseSlot = Math.max(2, Math.floor(baseSlot / 2));

      let totalM = baseSlot + (baseSlot > 0 ? m.slotAdd + (run.eventSlotBonus || 0) : 0);
      const isNeonSpot = run.gimmick && run.gimmick.ch === 8 && idx === (Math.floor(gimmickClock(run) * 0.55) % 5);
      if (isNeonSpot) totalM += 3;
      if (isCenter) {
        const fmLv = relicLv('fuku_mallet');
        if (fmLv > 0) totalM += (fmLv === 3 ? 7 : fmLv === 2 ? 4 : 2);
        if (run.tulipOpen > 0) totalM += 2 + (upNow().tulipBoost || 0);
        totalM += vsEv('center', 0);
      }
      const isJackpot = mult >= 5;
      const px = 22 + idx * slotW + 12;
      const py = H - 62;
      const pw = slotW - 24;
      const ph = 36;

      if (isCenter) {
        const openAngle = run.tulipOpen > 0 ? (0.55 + (upNow().tulipBoost || 0) * 0.08) : 0.12;
        [-1, 1].forEach(dir => {
          ctx.save();
          ctx.translate(22 + 2.5 * slotW + dir * 24, H - 86);
          ctx.rotate(dir * openAngle);
          ctx.fillStyle = run.tulipOpen > 0 ? '#fde047' : '#a82b24';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(dir * 12, -32); ctx.lineTo(0, -24); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        });
      }

      if ((idx === 0 || idx === 4) && run.edgeSpringsLeft && run.edgeSpringsLeft[idx === 0 ? 0 : 1] > 0) {
        const cnt = run.edgeSpringsLeft[idx === 0 ? 0 : 1];
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let k = 0; k <= 6; k++) {
          const sx = px + 4 + (k / 6) * (pw - 8);
          const sy = py - 8 + (k % 2 === 0 ? -4 : 4);
          if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = '900 12px "Noto Serif TC", serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${L('簧x', 'バネx', 'SPRx')}${cnt}`, px + pw / 2, py - 18);
        ctx.restore();
      }

      ctx.fillStyle = baseSlot === 0 ? '#160e0a' : (isNeonSpot ? '#8c1d56' : (isJackpot ? '#a82b24' : '#26140b'));
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = isNeonSpot ? '#ff8ec7' : INK;
      ctx.lineWidth = isNeonSpot ? 3 : 2.5;
      ctx.strokeRect(px, py, pw, ph);
      ctx.strokeStyle = isJackpot ? '#f0d078' : 'rgba(243, 230, 203, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(px + 3, py + 3, pw - 6, ph - 6);
      // 場上有帶返魂印的珠：會觸發重射的袋子亮綠框，看得出掉哪裡會重射
      if (rcOn && (mult <= rcMin || baseSlot === 0)) {
        const pulse = 0.55 + 0.45 * Math.sin(performance.now() / 160);
        ctx.save();
        ctx.strokeStyle = `rgba(120, 230, 170, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(px - 2, py - 2, pw + 4, ph + 4);
        ctx.fillStyle = '#1c5e48'; ctx.strokeStyle = '#f5dc8c'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(px + pw - 2, py + 2, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff8ea'; ctx.font = '900 9px "Noto Serif TC", serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(L('返', '返', 'R'), px + pw - 2, py + 2.5);
        ctx.restore();
      }

      ctx.fillStyle = baseSlot === 0 ? '#8c765c' : (isJackpot ? '#f5dc8c' : '#f3e6cb');
      ctx.font = '900 15px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isJackpot ? `${L('大當','大当','JP')} x${totalM}` : `x${totalM}`, 22 + (idx + 0.5) * slotW, py + ph / 2 + 1);

      if (idx > 0) {
        const dx = 22 + idx * slotW;
        ctx.fillStyle = th.woodHi;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.fillRect(dx - 4, H - 92, 8, 70);
        ctx.strokeRect(dx - 4, H - 92, 8, 70);
        ctx.fillStyle = '#c9973b';
        ctx.beginPath(); ctx.arc(dx, H - 92, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    });

    // Plunger Aiming Arc Preview (closed-form parabola from exact chute exit + interpolated beads)
    if (run.charging && run.dropsLeft > 0) {
      const pwr = Math.max(0.22, run.plungerPull);
      const exState = getPlungerExit(pwr);
      const mutGravScale = (run.mutator && run.mutator.id === 'lucky_wind') ? 0.92 : (run.week && run.week.rule.grav) || vsEv('grav', 1);
      const grav = 680 * (m.gravScale || 1) * mutGravScale;
      const br = m.r;
      let tEnd = 0.90;
      let hitPeg = null;
      for (let t = 0.002; t <= 0.90; t += 0.002) {
        const px = exState.x + exState.vx * t;
        const py = exState.y + exState.vy * t + 0.5 * grav * t * t;
        if (px < br + 24 || py > 380) {
          tEnd = t;
          break;
        }
        const hit = run.pegs.find(p => p.type !== 'empty' && Math.hypot(px - p.x, py - p.y) <= br + p.r);
        if (hit) {
          hitPeg = hit;
          tEnd = t;
          break;
        }
      }

      const beads = [[exState.x, exState.y]];
      let accDist = 0, prevX = exState.x, prevY = exState.y;
      const stepT = 0.002;
      for (let t = stepT; t <= tEnd + 1e-6; t += stepT) {
        const ct = Math.min(t, tEnd);
        const px = exState.x + exState.vx * ct;
        const py = exState.y + exState.vy * ct + 0.5 * grav * ct * ct;
        const seg = Math.hypot(px - prevX, py - prevY);
        if (accDist + seg >= 20 && beads.length < 16) {
          const frac = (20 - accDist) / Math.max(1e-6, seg);
          const bx = prevX + (px - prevX) * frac;
          const by = prevY + (py - prevY) * frac;
          beads.push([bx, by]);
          accDist = seg - (20 - accDist);
          while (accDist >= 20 && beads.length < 16) {
            const f2 = (accDist - 20) / Math.max(1e-6, seg);
            beads.push([px - (px - prevX) * f2, py - (py - prevY) * f2]);
            accDist -= 20;
          }
        } else {
          accDist += seg;
        }
        prevX = px; prevY = py;
      }
      const endX = exState.x + exState.vx * tEnd;
      const endY = exState.y + exState.vy * tEnd + 0.5 * grav * tEnd * tEnd;
      if (Math.hypot(endX - beads[beads.length - 1][0], endY - beads[beads.length - 1][1]) > 8) {
        beads.push([endX, endY]);
      }

      if (beads.length > 1) {
        const aimCol = th.darkText ? '#f5dc8c' : '#b82d24';
        ctx.save();
        ctx.strokeStyle = aimCol;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(W - 155, 155, 112, -0.72, -1.39, true);
        ctx.stroke();
        ctx.setLineDash([]);

        for (let i = 0; i < beads.length - 1; i++) {
          const [bx, by] = beads[i];
          const t = i / Math.max(1, beads.length - 1);
          const rDot = 4.0 - t * 1.4;
          ctx.globalAlpha = 0.92 - t * 0.48;
          ctx.fillStyle = aimCol;
          ctx.strokeStyle = 'rgba(22, 11, 7, 0.88)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(bx, by, rDot, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        const [ex, ey] = beads[beads.length - 1];
        const rr = 9;
        ctx.strokeStyle = 'rgba(22, 11, 7, 0.9)';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(ex, ey, rr, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = aimCol;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(ex, ey, rr, 0, Math.PI * 2); ctx.stroke();
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          ctx.strokeStyle = 'rgba(22, 11, 7, 0.85)';
          ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(ex + dx * (rr + 2), ey + dy * (rr + 2)); ctx.lineTo(ex + dx * (rr + 6), ey + dy * (rr + 6)); ctx.stroke();
          ctx.strokeStyle = aimCol;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(ex + dx * (rr + 2), ey + dy * (rr + 2)); ctx.lineTo(ex + dx * (rr + 6), ey + dy * (rr + 6)); ctx.stroke();
        });
        ctx.fillStyle = aimCol;
        ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI * 2); ctx.fill();

        if (hitPeg) {
          ctx.strokeStyle = aimCol;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(hitPeg.x, hitPeg.y, hitPeg.r + 5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    if (run.vs) { drawVersusPegOwners(ctx); drawVsAim(ctx); drawVsHint(ctx); }

    // Trails & Marbles
    run.balls.forEach(b => {
      if (b.trail.length > 1 && run.vs) {
        drawVsTrail(ctx, b);
      } else if (b.trail.length > 1) {
        ctx.strokeStyle = th.trail;
        ctx.lineWidth = b.r * 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        b.trail.forEach((pt, idx) => { if (idx === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
        ctx.stroke();
      }
      drawMarbleShowa(ctx, run.vs ? versusMarbleSkin(m, b.owner || 0) : m, b.x, b.y, b.r, b.hasRecycle);
      if (!run.vs && m.souls) soulOrbit(ctx, m.souls, b.x, b.y, b.r + 6, 5, performance.now() / 1000, true);
      if (run.vs) { drawVsOwnerRing(ctx, b.owner || 0, b.x, b.y, b.r); drawVsCrest(ctx, vsCos(b.owner || 0).crest, b.x, b.y, b.r); vsSoulOrbit(ctx, b.owner || 0, b.x, b.y, b.r); }
    });
    if (run.vs) drawVsPowerBars(ctx);

    // Sparks & Outlined Popups
    run.particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = pt.life / pt.maxLife;
      ctx.fillRect(pt.x - 2.5, pt.y - 2.5, 5, 5);
      ctx.globalAlpha = 1;
    });

    drawLandingFlash(ctx);
    // 落袋噴出的小判（橢圓金幣，隨翻轉改變寬度）
    run.coins.forEach(cn => {
      const a = Math.min(1, cn.life / 0.42);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cn.x, cn.y);
      const squash = Math.abs(Math.cos(cn.rot));
      ctx.scale(0.35 + squash * 0.65, 1);
      ctx.rotate(Math.sin(cn.rot) * 0.35);
      ctx.fillStyle = '#f2c34a';
      ctx.strokeStyle = '#9a6b1c';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 249, 214, 0.75)';
      ctx.beginPath();
      ctx.ellipse(-2.4, -1.8, 3.2, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    });

    run.popups.forEach(pp => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pp.life / 18);
      ctx.font = '900 15px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#fbf5e6';
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    });

    drawSlams(ctx);
    drawLandingText(ctx);
    drawChain(ctx);
    if (run.vs) drawVsShow(ctx);

    // Live On-Board Combo Stamp
    const maxCombo = run.balls.reduce((mx, b) => Math.max(mx, b.combos || 0), 0);
    if (maxCombo >= 3) {
      const near7 = m.id === 'lucky7' && maxCombo % 7 === 6;
      const hot = maxCombo >= 7 || near7;
      ctx.save();
      ctx.fillStyle = hot ? 'rgba(168, 43, 36, 0.92)' : 'rgba(34, 18, 10, 0.88)';
      ctx.strokeStyle = maxCombo >= 12 ? '#fde047' : '#f0d078';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(CHUTE_X / 2 - 43, 46, 108, 28, 6); // 放在拱頂正中：左上角會被拱形邊框切掉
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = maxCombo >= 12 ? '#fde047' : '#fff8ea';
      ctx.font = '900 13px "Noto Serif TC", serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(near7 ? `${L('連擊','連鎖','COMBO')} x${maxCombo}!` : `${L('連擊','連鎖','COMBO')} x${maxCombo}`, CHUTE_X / 2 + 11, 60);
      ctx.restore();
    }

    // Diagonal Cabinet Glass Reflection Sheen
    ctx.save();
    ctx.fillStyle = 'rgba(255, 250, 235, 0.055)';
    ctx.beginPath();
    ctx.moveTo(60, 22); ctx.lineTo(190, 22); ctx.lineTo(22, 260); ctx.lineTo(22, 130);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(230, 22); ctx.lineTo(270, 22); ctx.lineTo(22, 370); ctx.lineTo(22, 320);
    ctx.closePath(); ctx.fill();
    if ((run.feverFlash || 0) > 0.01) {
      ctx.strokeStyle = `rgba(253, 224, 71, ${(run.feverFlash * 0.42).toFixed(3)})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(25, 25, W - 50, H - 50);
    }
    ctx.restore();

    ctx.restore(); // End tracePlayfieldArch clip

    // Re-stroke crisp arch rim on top of clipped interior (+ Tulip Fever Gold Aura)
    if (run.tulipOpen > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.01);
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.45 + pulse * 0.45).toFixed(2)})`;
      ctx.lineWidth = 8;
      tracePlayfieldArch(ctx);
      ctx.stroke();
      ctx.fillStyle = 'rgba(168, 43, 36, 0.92)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(CHUTE_X / 2 - 58, 30, 116, 20, 5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.font = '900 10.5px "Noto Serif TC", serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`FEVER · ${L('花瓣全開','花弁開放','TULIP')} x${run.tulipOpen}`, CHUTE_X / 2, 40.5);
      ctx.restore();
    }
    ctx.strokeStyle = '#160d08';
    ctx.lineWidth = 7;
    tracePlayfieldArch(ctx);
    ctx.stroke();
    ctx.strokeStyle = run.tulipOpen > 0 ? '#fde047' : '#c9973b';
    ctx.lineWidth = 3.5;
    tracePlayfieldArch(ctx);
    ctx.stroke();

    drawCoachOverlay(ctx);

    ctx.restore();
  }

  function drawCoachCallout(c, x, y, r, label, above = true) {
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);
    c.save();
    c.strokeStyle = '#fde047';
    c.lineWidth = 3;
    c.setLineDash([6, 4]);
    c.beginPath();
    c.arc(x, y, r + 6 + pulse * 5, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    if (!label) { c.restore(); return; }
    const ly = above ? y - r - 28 : y + r + 28;
    const lx = Math.max(95, Math.min(CHUTE_X - 95, x));
    c.font = '900 13px "Noto Sans TC", sans-serif';
    const tw = c.measureText(label).width + 16;
    c.fillStyle = 'rgba(34, 18, 10, 0.92)';
    c.strokeStyle = '#f0d078';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(lx - tw / 2, ly - 13, tw, 26, 4);
    c.fill(); c.stroke();
    c.fillStyle = '#fde047';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, lx, ly + 1);
    c.restore();
  }

  function drawCoachOverlay(c) {
    lessonTick();
    drawLesson(c);
    if (!run || !run.coachStep) return;
    if (run.coachStep === 1) {
      if (run.coachAwaitLand) return;
      drawCoachCallout(c, 557, 635, 20, L('拉桿蓄力發射!', '長押しで発射!', 'Hold & Launch!'), true);
    } else if (run.coachStep === 2) {
      const target = run.pegs.find(p => p.type === 'empty') || run.pegs.find(p => p.type === 'basic');
      if (target && (run.inventory[run.selectedPeg] || 0) > 0) drawCoachCallout(c, target.x, target.y, target.r, L('點這裡裝上!', 'ここに設置!', 'Tap Here!'), false);
    } else if (run.coachStep === 3) {
      const target = coachStarPeg();
      if (target) drawCoachCallout(c, target.x, target.y, target.r, L('再點一次升星!', 'もう一度押して★上げ!', 'Tap Again!'), false);
    }
  }

  let last = performance.now();
  function nudgeCabinet(dir) {
    if (!run || run.gameOver || !draftModal.classList.contains('hidden')) return;
    const activeBalls = run.balls.filter(b => b.inPlay);
    if (!playOn('nudge')) return;
    if (!activeBalls.length) {
      addPopup(CHUTE_X / 2, 340, L('出珠後可拍台微調', '射出後に台揺らし可', 'Launch ball to nudge!'), '#c9973b');
      sfxLockClink();
      return;
    }
    if ((run.nudgesLeft || 0) <= 0 || (run.nudgeCd || 0) > 0) {
      sfxLockClink();
      return;
    }
    lessonPass('nudge');
    run.nudgesLeft -= 1;
    run.nudgeCd = Math.max(0.35, 0.65 - (upNow().nudgeCap || 0) * 0.08);
    run.nudgeKickX = dir * 9;
    run.slams = [{ dir, life: 1 }];
    if (save.settings.shake !== false) {
      run.hitStop = Math.max(run.hitStop || 0, 0.05); // 拍下去那一瞬間停一拍，手感才重
      gameView.classList.remove('slam-l', 'slam-r');
      void gameView.offsetWidth;
      gameView.classList.add(dir < 0 ? 'slam-l' : 'slam-r');
    }
    const padBtn = dir < 0 ? nudgeLeftBtn : nudgeRightBtn;
    if (padBtn) { padBtn.classList.add('hit'); setTimeout(() => padBtn.classList.remove('hit'), 130); }
    // 天狗羽扇：拍台本身也能賺錢，而且托得更高
    const tuLv = relicLv('tengu_uchiwa');
    const tuLift = tuLv > 0 ? (tuLv === 3 ? 118 : tuLv === 2 ? 92 : 64) : 0;
    let tilt = false;
    activeBalls.forEach(b => {
      b.vx += dir * 195;
      b.vy -= 68 + tuLift;
      b.nudged = true;
      b.nudgeT = NUDGE_JP_T;
      const cost = NUDGE_COST[b.nudgeN || 0];
      b.nudgeN = (b.nudgeN || 0) + 1;
      if (cost === undefined) tilt = true;
      b.val = Math.max(1, Math.round(b.val * (cost === undefined ? TILT_KEEP : 1 - cost)));
      spawnSpark(b.x, b.y, '#fde047', 9);
      if (cost !== undefined) addPopup(b.x, b.y - 18, `-${Math.round(cost * 100)}%`, '#a82b24');
    });
    if (tilt) {
      run.nudgesLeft = 0;
      run.shake = Math.max(run.shake || 0, 9);
      addPopup(CHUTE_X / 2, 290, L('機台故障！', '台が故障！', 'TILT!'), '#a82b24');
      sfxLockClink();
    }
    if (tuLv > 0) {
      const tuCash = tuLv === 3 ? 55 : tuLv === 2 ? 30 : 15;
      addRunCash(tuCash);
      addPopup(CHUTE_X / 2, 352, `${L('羽扇+$', '羽団扇+$', 'FAN+$')}${tuCash}`, '#1c5e48');
    }
    if (run.week && run.week.rule.nudgePay) addRunCash(run.week.rule.nudgePay);
    addPopup(CHUTE_X / 2 + dir * 70, 320, dir < 0 ? L('‹ 左拍!', '‹ 左揺れ!', '‹ Nudge!') : L('右拍! ›', '右揺れ! ›', 'Nudge! ›'), '#fde047');
    triggerHaptic(34);
    sfxCabinetNudge();
    updatePlayHUD();
  }

  function triggerHaptic(pattern) {
    if (save && save.settings && save.settings.shake === false) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  // 手指一碰到就拍（不等放開），反應才跟得上珠子
  [[nudgeLeftBtn, -1], [nudgeRightBtn, 1]].forEach(([btn, dir]) => {
    if (!btn) return;
    btn.addEventListener('pointerdown', e => { e.preventDefault(); if (e.button > 0) return; nudgeCabinet(dir); });
    btn.addEventListener('click', e => { if (e.detail === 0) nudgeCabinet(dir); }); // 鍵盤／輔助工具觸發的點擊
  });
  // 中間的「拍台 ?」：點一下看這是什麼
  if (nudgeCountVal) nudgeCountVal.addEventListener('click', () => { if (run && !run.vs) { sfxWoodThud(); openFeatureCard(FEATURES.find(f => f.id === 'nudge'), true); } });
  // 拍板提示：有珠在場轉紅，中間那格顯示「現在拍下去要付的代價」。
  // 「往中央拍」的發亮提示只留在第一區當輔助，而且只在真的划算時才亮（以前偏邊就亮，照著拍反而虧）
  function updateNudgeHint() {
    if (!nudgeLeftBtn || run.vs) return;
    let live = false, aim = 0, low = 0, nMax = 0;
    if ((run.nudgesLeft || 0) > 0 && !run.gameOver) {
      const mid = (22 + CHUTE_X) / 2;
      run.balls.forEach(b => {
        if (!b.inPlay) return;
        live = true;
        nMax = Math.max(nMax, b.nudgeN || 0);
        const off = mid - (b.x + b.vx * 0.25);
        if (run.stage.ch === 0 && !b.nudgeN && b.vy > 40 && b.y > 500 && b.y < H - 80 && b.y > low && Math.abs(off) > 55 && Math.abs(off) < 150) { low = b.y; aim = Math.sign(off); }
      });
      if ((run.nudgeCd || 0) > 0) aim = 0;
    }
    const cost = !live ? '' : nMax < NUDGE_COST.length ? `-${Math.round(NUDGE_COST[nMax] * 100)}%` : L('故障', '故障', 'TILT');
    const key = `${live}|${aim}|${cost}`;
    if (run.nudgeHintKey === key) return;
    run.nudgeHintKey = key;
    if (nudgeCountVal) {
      nudgeCountVal.dataset.cost = cost;
      nudgeCountVal.classList.toggle('risk', live);
      nudgeCountVal.classList.toggle('tilt', live && nMax >= NUDGE_COST.length);
    }
    [[nudgeLeftBtn, -1], [nudgeRightBtn, 1]].forEach(([btn, dir]) => {
      btn.classList.toggle('live', live);
      btn.classList.toggle('aim', aim === dir);
    });
  }
  window.addEventListener('keydown', e => {
    if (!run || gameView.classList.contains('hidden')) return;
    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); nudgeCabinet(-1); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); nudgeCabinet(1); }
  });

  function loop(now) {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    if (run && !gameView.classList.contains('hidden')) {
      run.feverFlash = Math.max(0, (run.feverFlash || 0) - dt * 2.2);
      if (run.vsFixed && run.vs && !(net && net.role === 'guest')) {
        vsAdvance(dt * vsPace());
      } else if ((run.hitStop || 0) > 0) {
        run.hitStop = Math.max(0, run.hitStop - dt);
      } else if ((run.slowMoTimer || 0) > 0) {
        run.slowMoTimer = Math.max(0, run.slowMoTimer - dt);
        stepPhysics(dt * (run.slowMoScale || 0.35));
      } else {
        stepPhysics(dt);
      }
      if (run && run.waveHold > 0) {
        run.waveHold -= dt;
        if (run.waveHold <= 0) { run.waveHold = 0; checkWaveAdvance(); }
      }
      if (run && run.vs) stepVsShow(dt);
      if (run) { updateNudgeHint(); renderPlay(); }
      if (run && run.vs) { updateVersusUI(false); if (net) netTick(); }
    }
    requestAnimationFrame(loop);
  }

  function toPos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width - (canvas.width - W),
      y: ((e.clientY - r.top) / r.height) * H
    };
  }

  // Clicking board installs, merges (★1->★2->★3), or uproots parts via Wrench
  canvas.addEventListener('pointerdown', e => {
    if (!run || run.gameOver || !draftModal.classList.contains('hidden')) return;
    const pos = toPos(e);
    if (run.vs) {
      const vp = run.pegs.find(p => p.type !== 'pin' && Math.hypot(pos.x - p.x, pos.y - p.y) <= p.r + 12);
      if (vp && run.vs.phase === 'place' && vp.owner === run.vs.placer && pegTapSelectsPart(vp)) return;
      if (vp) vsInput(run.vs.placer, 'place', { pegId: vp.id, part: run.selectedPeg });
      return;
    }

    if (pos.x >= CHUTE_X) {
      run.charging = true;
      return;
    }

    const peg = run.pegs.find(p => p.type !== 'pin' && Math.hypot(pos.x - p.x, pos.y - p.y) <= p.r + 12);
    // 拔釘模式下點細銅釘：先用「拔釘巧手」的額度，沒了才用名匠釘拔（耗 2 次）。下一波復原
    if (!peg && run.wrenchMode && (run.pinPulls > 0 || hasRelic('kugi_nuki'))) {
      const pin = run.pegs.find(p => p.type === 'pin' && !p.pulled && Math.hypot(pos.x - p.x, pos.y - p.y) <= p.r + 10);
      if (pin) {
        if (canPullPin()) {
          pin.pulled = true;
          if (run.pinPulls > 0) run.pinPulls -= 1; else run.wrenchLeft -= 2;
          run.wrenchMode = false;
          addPopup(pin.x, pin.y, L('拔細釘', '小釘抜き', 'PIN OUT'), '#1c5e48');
          sfxWoodThud();
          renderPartDrawer();
          updatePlayHUD();
        } else {
          addPopup(pin.x, pin.y, L('細釘要 2 次拔釘', '小釘は釘抜き2回', 'Needs 2 pulls'), '#a82b24');
        }
        return;
      }
    }
    if (!peg) {
      // Mobile one-hand tap-to-nudge when tapping open playfield while balls are falling
      if (!run.wrenchMode && run.balls.some(b => b.inPlay)) {
        nudgeCabinet(pos.x < CHUTE_X / 2 ? -1 : 1);
      }
      return;
    }

    if (run.wrenchMode) {
      if (run.wrenchLeft > 0 && peg.type !== 'empty' && peg.type !== 'basic') {
        const refund = peg.level || 1;
        run.inventory[peg.type] = (run.inventory[peg.type] || 0) + refund;
        peg.type = 'empty';
        peg.level = 1;
        peg.branch = null;
        peg.grow = 0;
        peg.hits = 0;
        peg.charge = 0;
        run.wrenchLeft -= 1;
        run.wrenchMode = false;
        if (run.coachStep === 3 && peg.id === run.coachTargetId) coachGo(4);
        addPopup(peg.x, peg.y, `${L('拆回','回収','PULL')}×${refund}`, '#1c5e48');
        sfxWoodThud();
        renderPartDrawer();
        updatePlayHUD();
      }
      return;
    }

    if (pegTapSelectsPart(peg)) return;
    if (peg.type === 'plank' && run.selectedPeg === 'plank') {
      peg.dir = -(peg.dir || 1);
      addPopup(peg.x, peg.y - 16, L('翻轉', '反転', 'FLIP'), '#2b1910');
      sfxWoodThud();
      return;
    }
    const stock = run.inventory[run.selectedPeg] || 0;
    if (stock <= 0) {
      if (Object.values(run.inventory).some(n => n > 0)) addPopup(peg.x, peg.y, L('先選零件', '先に部品を選ぶ', 'Pick a part first'), '#2b1910');
      return;
    }

    if (peg.type === run.selectedPeg) {
      if (soloStarUp(peg, run.selectedPeg)) {
        renderPartDrawer();
        updatePlayHUD();
      }
      return;
    }

    // Refund previous custom part if replacing
    if (peg.type !== 'empty' && peg.type !== 'basic') {
      run.inventory[peg.type] = (run.inventory[peg.type] || 0) + (peg.level || 1);
    }
    peg.type = run.selectedPeg;
    if (peg.type === 'plank') peg.dir = peg.x < 278 ? 1 : -1;
    peg.level = 1;
    peg.branch = null;
    peg.grow = 0;
    peg.hits = 0;
    peg.charge = 0;
    peg.spin = 0;
    peg.spinVel = 12;
    run.inventory[run.selectedPeg] -= 1;
    coachPlaced(peg);
    lessonNextPart();
    sfxWoodThud();
    renderPartDrawer();
    updatePlayHUD();
  });

  window.addEventListener('pointerup', () => {
    if (run && run.charging) {
      run.charging = false;
      const pwr = Math.max(0.22, run.plungerPull);
      run.plungerPull = 0;
      run.plungerDir = 1;
      launchFromPlunger(pwr);
    }
  });

  plungerBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (storyOpen) return;
    if (bossIntroOpen) { closeBossIntro(); return; }
    if (run && !run.gameOver && run.dropsLeft > 0) run.charging = true;
  });

  wrenchBtn.addEventListener('click', () => {
    if (!run || (run.wrenchLeft <= 0 && !canPullPin())) return;
    run.wrenchMode = !run.wrenchMode;
    renderPartDrawer();
    updatePlayHUD();
  });

  window.addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (storyOpen) {
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) storyAdvance(); }
      return;
    }
    if (!nameModal.classList.contains('hidden')) return;
    if (run && run.vs && !gameView.classList.contains('hidden')) {
      let o = VS_KEYS.indexOf(e.code);
      if ((net || run.vs.bot) && (o >= 0 || e.code === 'Space')) o = vsMySide(o);
      if (o >= 0) { e.preventDefault(); if (!e.repeat) vsInput(o, 'chargeStart'); }
      if (e.code === 'Space') e.preventDefault();
      return;
    }
    if (e.code === 'Space' && run && !gameView.classList.contains('hidden') && draftModal.classList.contains('hidden')) {
      e.preventDefault();
      if (bossIntroOpen) { if (!e.repeat) closeBossIntro(); return; }
      if (!run.charging && run.dropsLeft > 0) run.charging = true;
    }
  });
  window.addEventListener('keyup', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (run && run.vs) {
      let o = VS_KEYS.indexOf(e.code);
      if ((net || run.vs.bot) && (o >= 0 || e.code === 'Space')) o = vsMySide(o);
      if (o >= 0 && run.vs.charge[o].on) { e.preventDefault(); vsInput(o, 'chargeEnd'); }
      return;
    }
    if (e.code === 'Space' && run && run.charging) {
      e.preventDefault();
      run.charging = false;
      const pwr = Math.max(0.22, run.plungerPull);
      run.plungerPull = 0;
      run.plungerDir = 1;
      launchFromPlunger(pwr);
    }
  });

  if (hubKeepsakeBtn) {
    hubKeepsakeBtn.addEventListener('click', () => {
      activeTab = 'codex';
      codexView = 'keepsake';
      sfxWoodThud();
      renderHub();
    });
  }


  gameHelpBtn.addEventListener('click', () => {
    if (!run) return;
    hideBoardRuleBanner();
    openSpotlightTour();
  });

  if (gimmickTag) {
    gimmickTag.addEventListener('click', () => {
      if (!run || !boardRuleBanner) return;
      if (boardRuleBanner.classList.contains('hidden')) showBoardRuleBanner(0);
      else hideBoardRuleBanner();
    });
  }
  if (bossTag) {
    bossTag.addEventListener('click', () => {
      if (!run || !boardRuleBanner) return;
      if (boardRuleBanner.classList.contains('hidden')) showBoardRuleBanner(0);
      else hideBoardRuleBanner();
    });
  }
  if (mutatorTag) {
    mutatorTag.addEventListener('click', () => {
      if (vsEvent()) { const ev = vsEvent(); vsBanner(L(ev.zh, ev.ja, ev.en), L(...ev.desc), -1, 2, 2); return; }
      if (!run || !boardRuleBanner) return;
      if (boardRuleBanner.classList.contains('hidden')) showBoardRuleBanner(0);
      else hideBoardRuleBanner();
    });
  }
  if (synergyTag) {
    synergyTag.addEventListener('click', () => {
      if (!run || !boardRuleBanner) return;
      if (boardRuleBanner.classList.contains('hidden')) showBoardRuleBanner(0);
      else hideBoardRuleBanner();
    });
  }
  if (boardRuleCloseBtn) {
    boardRuleCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); hideBoardRuleBanner(); });
  }
  if (boardRuleBanner) {
    boardRuleBanner.addEventListener('click', hideBoardRuleBanner);
  }

  coachSkipBtn.addEventListener('click', () => {
    if (!run) return;
    if (run.lesson && !run.coachStep) { lessonMark(run.lesson.id); lessonEnd(); return; }
    run.coachStep = 0;
    save.tutorialDone = true;
    persist();
    updateCoachUI();
  });

  // ---------- Name Modal, Guide Modal & Google Flow Music Modal ----------
  const SHOWA_NICKNAMES = ['淺草銀玉王', '銀座小判師', '下町番長', '帝都千兩客', '神田風車匠', '京都招福客'];
  const SHOWA_NICKNAMES_EN = ['Ginza Ace', 'Showa Baron', 'Asakusa King', 'Koban Master', 'Teito Roller', 'Kyoto Spark'];
  const nicknamePool = () => (save.settings && save.settings.lang === 'en' ? SHOWA_NICKNAMES_EN : SHOWA_NICKNAMES);

  function openNameModal() {
    playerNameInput.value = save.playerName || '';
    setWood(nameModal);
    renderNameTitlePick();
    nameModal.classList.remove('hidden');
    renderNamePlate(); // 字級照木牌實際寬度算，要先顯示
  }

  // 木名札：名字直接寫在牌上，字數多就縮小；左邊的圓印蓋第一個字
  function renderNamePlate() {
    const chars = Array.from(playerNameInput.value);
    const wide = chars.reduce((n, ch) => n + (ch.charCodeAt(0) < 256 ? 0.6 : 1), 0);
    playerNameInput.style.fontSize = `${Math.max(12, Math.min(34, Math.floor(((playerNameInput.clientWidth || 196) - 10) / Math.max(1, wide))))}px`;
    document.getElementById('nameSeal').textContent = chars.find(ch => ch.trim()) || '客';
  }

  // 頭銜是一排掛著的布牌，點一下就換到木牌上；還沒拿到任何頭銜就不顯示這一排
  function renderNameTitlePick() {
    vsCosEnsure();
    const cur = save.vsCos.equip[0].title;
    const owned = VS_COS.title.filter(it => it.id === 'none' || vsCosOwned('title', it.id));
    document.getElementById('namePlateTitle').innerHTML = vsTitleHtml();
    const box = document.getElementById('nameTitlePick');
    box.innerHTML = '';
    box.classList.toggle('hidden', owned.length <= 1);
    owned.forEach(it => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'name-cloth' + (it.id === cur ? ' on' : '');
      b.setAttribute('aria-pressed', it.id === cur);
      b.innerHTML = it.id === 'none' ? `<span class="name-cloth-none">${L('不掛', 'なし', 'None')}</span>` : vsTitleHtmlOf(it);
      b.addEventListener('click', () => {
        if (save.vsCos.equip[0].title === it.id) return;
        save.vsCos.equip[0].title = it.id;
        persist(); sfxWoodThud(); renderHub(); renderNameTitlePick();
      });
      box.appendChild(b);
    });
  }

  function submitPlayerName() {
    const clean = (playerNameInput.value || '').trim().slice(0, 12) || L('昭和打珠師', '昭和打ち師', 'Player');
    save.playerName = clean;
    persist();
    nameModal.classList.add('hidden');
    sfxChinJara();
    renderHub();
  }

  editNameBtn.addEventListener('click', openNameModal);
  saveNameBtn.addEventListener('click', submitPlayerName);
  closeNameBtn.addEventListener('click', () => { if (save.playerName) nameModal.classList.add('hidden'); else submitPlayerName(); }); // 還沒有名字時用預設名
  playerNameInput.addEventListener('input', renderNamePlate);
  playerNameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') submitPlayerName();
  });
  randomNameBtn.addEventListener('click', () => {
    const cur = playerNameInput.value.trim();
    const pool = nicknamePool().filter(n => n !== cur);
    playerNameInput.value = pool[Math.floor(Math.random() * pool.length)];
    renderNamePlate();
    sfxWoodThud();
  });

  // 怎麼玩：「玩法」一張一張翻（基本＋已開放的功能），「零件」點圖看效果
  let guideTab = 'play', guideIdx = 0, guidePart = 'gold';
  function guidePages() {
    return BASIC_PAGES.map(p => ({ id: p[0], say: L(p[1], p[2], p[3]), demo: BASIC_DEMO[p[0]] }))
      .concat(FEATURES.filter(f => featureOn(f.id)).map(f => ({ id: f.id, name: L(f.zh[0], f.ja[0], f.en[0]), say: L(f.zh[1], f.ja[1], f.en[1]), demo: FEAT_DEMO[f.id] })));
  }
  function guideTurn(d) {
    const n = guidePages().length;
    guideIdx = (guideIdx + d + n) % n;
    sfxWoodThud();
    renderGuideCards();
  }
  function renderGuideCards() {
    setWood(guideModal);
    const tabs = document.getElementById('guideTabs');
    tabs.innerHTML = '';
    const hasLink = featureOn('link');
    if (guideTab === 'link' && !hasLink) guideTab = 'play';
    startPracticeBtn.classList.toggle('hidden', !!run); // 打到一半開的說明，不放「去練習」免得這局不見
    [['play', L('玩法', '遊び方', 'Basics')], ['parts', L('零件', '部品', 'Parts')], ...(hasLink ? [['link', L('連動', '連動', 'Relay')]] : [])].forEach(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.className = id === guideTab ? 'on' : '';
      b.addEventListener('click', () => { guideTab = id; sfxWoodThud(); renderGuideCards(); });
      tabs.appendChild(b);
    });
    guideCards.innerHTML = '';
    const paper = document.createElement('div');
    guideCards.appendChild(paper);
    if (guideTab === 'play') {
      const pages = guidePages(), p = pages[Math.min(guideIdx, pages.length - 1)];
      paper.className = 'show-paper demo-paper';
      paper.innerHTML = `${p.name ? `<em class="draft-tag">${escHtml(p.name)}</em>` : ''}<canvas class="demo-cv" width="600" height="340"></canvas><p class="demo-say">${escHtml(p.say)}</p>${p.id === 'nudge' ? nudgeCostHtml() : ''}`;
      let sx = null;
      paper.addEventListener('pointerdown', e => { sx = e.clientX; });
      paper.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 36) guideTurn(e.clientX < sx ? 1 : -1); sx = null; });
      const nav = document.createElement('div');
      nav.className = 'guide-nav';
      const arrow = (d, t, label) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', label); b.addEventListener('click', () => guideTurn(d)); nav.appendChild(b); };
      arrow(-1, '‹', L('上一張', '前へ', 'Previous'));
      const cnt = document.createElement('span'); cnt.textContent = `${guideIdx + 1} / ${pages.length}`; nav.appendChild(cnt);
      arrow(1, '›', L('下一張', '次へ', 'Next'));
      guideCards.appendChild(nav);
      playDemo(paper.querySelector('canvas'), p.demo);
      return;
    }
    if (guideTab === 'link') {
      paper.className = 'show-paper demo-paper';
      paper.appendChild(linkTable()); // 會動的示範在「玩法」那一頁
      return;
    }
    const th = THEMES.find(t => t.id === save.equippedTheme) || THEMES[0];
    const pic = (k, px) => { const cv = document.createElement('canvas'); cv.width = cv.height = px * 3; const c = cv.getContext('2d'); c.scale(3, 3); drawShowaPeg(c, k, px / 2, px / 2, px * 0.34, th, 2, 0.3, false, 1); return cv; };
    paper.className = 'show-paper part-paper';
    const top = document.createElement('div'); top.className = 'part-top';
    top.appendChild(pic(guidePart, 84));
    const txt = document.createElement('div');
    txt.innerHTML = `<strong>${escHtml(T(PARTS[guidePart], 'name'))}</strong><b>${escHtml(L(...DRAFT_FACE[guidePart][0]))}</b><span>${escHtml(T(PARTS[guidePart], 'desc'))}</span>${hasLink && LINK_ECHO[guidePart] ? `<em>${uiIcon('rope')}${linkEchoText(guidePart)}</em>` : ''}`;
    top.appendChild(txt);
    paper.appendChild(top);
    const grid = document.createElement('div'); grid.className = 'part-grid';
    Object.keys(PARTS).forEach(k => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = k === guidePart ? 'on' : ''; b.setAttribute('aria-label', T(PARTS[k], 'name'));
      b.appendChild(pic(k, 44));
      b.addEventListener('click', () => { guidePart = k; renderGuideCards(); });
      grid.appendChild(b);
    });
    paper.appendChild(grid);
  }

  openGuideBtn.addEventListener('click', () => {
    guideTab = 'play'; guideIdx = 0;
    guideModal.classList.remove('hidden');
    renderGuideCards();
  });
  closeGuideBtn.addEventListener('click', () => guideModal.classList.add('hidden'));
  // 打到一半點零件列那行的繩結 → 直接翻到連動頁
  drawerHint.addEventListener('click', () => {
    if (!run || !linkLive() || !drawerHint.querySelector('em')) return;
    sfxWoodThud();
    guideTab = 'link';
    guideModal.classList.remove('hidden');
    renderGuideCards();
  });
  startPracticeBtn.addEventListener('click', () => {
    guideModal.classList.add('hidden');
    startStage(0, 'campaign', true);
  });

  // ===== 黑膠點唱機：上面一台唱盤、下面一架唱片；點封套就放上去聽 =====
  // 封套上的地名（兩個字）與三樣樂器，取代原本的長說明
  const SLEEVE = {
    parlour_funk: [['銀座', '銀座', 'GINZA'], ['小號・鐵琴・三味線', 'トランペット・鉄琴・三味線', 'Trumpet, vibes, shamisen']],
    asakusa_swing: [['淺草', '浅草', 'ASAKUSA'], ['銅管・貝斯・電風琴', 'ブラス・ベース・オルガン', 'Brass, bass, organ']],
    neon_citypop: [['新宿', '新宿', 'SHINJUKU'], ['弱音小號・電鋼琴・吉他', 'トランペット・エレピ・ギター', 'Trumpet, Rhodes, guitar']],
    ginza_bossa: [['琥珀', '琥珀', 'KOHAKU'], ['手風琴・吉他・小號', 'アコーディオン・ギター', 'Accordion, guitar, trumpet']],
    kyoto_matsuri: [['祇園', '祇園', 'GION'], ['三味線・篠笛・太鼓', '三味線・篠笛・太鼓', 'Shamisen, flute, taiko']],
    teito_boss: [['帝都', '帝都', 'TEITO'], ['薩克斯風・銅管・貝斯', 'サックス・ブラス・ベース', 'Sax, brass, bass']],
    shonan_aor: [['湘南', '湘南', 'SHONAN'], ['吉他・薩克斯風・合成器', 'ギター・サックス・シンセ', 'Guitar, sax, synth']],
    kamogawa_rain: [['鴨川', '鴨川', 'KAMO'], ['長笛・小提琴・古箏', 'フルート・バイオリン・箏', 'Flute, violin, koto']],
    shibuya_soul: [['澀谷', '渋谷', 'SHIBUYA'], ['鋼琴・鐵琴・長笛', 'ピアノ・鉄琴・フルート', 'Piano, vibes, flute']],
    hakone_lounge: [['箱根', '箱根', 'HAKONE'], ['尺八・鐵琴・電鋼琴', '尺八・鉄琴・エレピ', 'Shakuhachi, vibes, Rhodes']],
  };
  // 封套圖：100x100 的平塗剪影，左邊 24 留給地名書腰
  function drawSleeveArt(c, id) {
    const K = '#1d1410';
    const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const O = (col, x, y, r, a = 0, b = Math.PI * 2) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, a, b); c.fill(); };
    const P = (col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
    const S = (col, w, d) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
    const F = (col, d) => { c.fillStyle = col; c.fill(new Path2D(d)); };
    const rays = (col, x, y, n) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = a + Math.PI / n; P(col, x, y, x + Math.cos(a) * 150, y + Math.sin(a) * 150, x + Math.cos(b) * 150, y + Math.sin(b) * 150); } };
    c.save(); c.beginPath(); c.rect(0, 0, 100, 100); c.clip();
    if (id === 'parlour_funk') { // 鐘樓與放射光
      R('#a82b24', 0, 0, 100, 100); rays('#c8463a', 62, 44, 12);
      R(K, 34, 66, 66, 34); R(K, 46, 40, 32, 30); R(K, 52, 22, 20, 20); P(K, 49, 23, 62, 8, 75, 23);
      O('#f0d078', 62, 49, 11); O('#fff6dd', 62, 49, 8); S(K, 2.2, 'M62 43V49L67 52');
      for (let i = 0; i < 5; i++) R('#f0d078', 40 + i * 11, 76, 6, 13);
    } else if (id === 'asakusa_swing') { // 大燈籠
      R('#1c5e48', 0, 0, 100, 100); R('#f5dc8c', 24, 12, 76, 5); R(K, 24, 4, 76, 8);
      F('#d8452f', 'M42 32C30 44 30 70 42 82H82C94 70 94 44 82 32Z');
      S('#8e2418', 2, 'M35 45H89M33 57H91M35 69H89');
      R(K, 44, 25, 36, 8); R(K, 44, 81, 36, 8); R('#f5dc8c', 60, 89, 4, 11); R(K, 53, 41, 18, 32); R('#f5dc8c', 56, 45, 12, 3); R('#f5dc8c', 56, 53, 12, 3); R('#f5dc8c', 60.5, 45, 3, 24);
    } else if (id === 'neon_citypop') { // 霓虹夜街
      R('#16243f', 0, 0, 100, 100); O('#f4c9d6', 72, 26, 13); O('#16243f', 66, 22, 11);
      R('#0b1222', 24, 50, 18, 50); R('#0b1222', 46, 36, 18, 64); R('#0b1222', 70, 46, 28, 54);
      [[28, 56], [34, 56], [28, 66], [51, 60], [57, 68], [51, 76], [76, 70], [88, 78], [82, 62]].forEach(([x, y]) => R('#f5dc8c', x, y, 4, 5));
      S('#ff6a9b', 3, 'M50 42H60V54H50Z'); S('#5fe0d0', 3, 'M75 52H93'); S('#5fe0d0', 3, 'M33 72V90'); S('#ff6a9b', 3, 'M77 90H93');
    } else if (id === 'ginza_bossa') { // 咖啡杯
      R('#d8a24a', 0, 0, 100, 100); O('#eec77c', 62, 48, 34);
      S('#fff3d6', 4, 'M52 38C46 30 58 26 52 16M66 38C60 30 72 26 66 16');
      F('#5b2d14', 'M38 46H80C80 66 74 76 59 76S38 66 38 46Z'); S('#5b2d14', 5, 'M79 51C92 50 90 66 75 66');
      F('#2b140a', 'M30 80H88C82 88 36 88 30 80Z'); R('#f0d078', 43, 53, 32, 3);
    } else if (id === 'kyoto_matsuri') { // 花火與團扇
      R('#4b1f3d', 0, 0, 100, 100);
      const burst = (x, y, r, col) => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; S(col, 2, `M${x + Math.cos(a) * r * 0.35} ${y + Math.sin(a) * r * 0.35}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`); } };
      burst(46, 24, 16, '#f7c948'); burst(83, 20, 11, '#8fe0d4');
      R('#e9c48a', 59, 80, 6, 20); O('#fff3e4', 62, 62, 25); O('#e0506f', 62, 62, 14); S('#c99a5c', 2, 'M62 87V76');
    } else if (id === 'teito_boss') { // 怪盜與月
      R('#23282e', 0, 0, 100, 100); O('#f0d078', 62, 46, 32);
      R(K, 48, 14, 28, 22); R('#a82b24', 48, 29, 28, 5); R(K, 38, 35, 48, 6);
      F('#f1dcc0', 'M49 41H75V50C75 60 69 66 62 66S49 60 49 50Z'); F(K, 'M47 44H77V49C77 55 66 55 62 50C58 55 47 55 47 49Z'); O('#fff', 55, 48, 2.4); O('#fff', 69, 48, 2.4);
      F(K, 'M24 100C28 76 42 68 52 64L62 74L72 64C82 68 96 76 100 100Z'); P('#a82b24', 62, 74, 53, 69, 53, 80); P('#a82b24', 62, 74, 71, 69, 71, 80);
    } else if (id === 'shonan_aor') { // 夕陽海面與椰子樹
      R('#f58a4b', 0, 0, 100, 100); R('#f9b95c', 0, 0, 100, 26); O('#fff0a3', 64, 56, 24); R('#0e7490', 0, 60, 100, 40);
      [[50, 66, 30], [56, 74, 24], [46, 82, 34]].forEach(([x, y, w]) => R('#fde9a0', x, y, w, 3));
      S(K, 4, 'M36 100C38 74 40 56 46 34'); [['M46 34C36 24 30 30 28 38'], ['M46 34C40 20 32 18 26 22'], ['M46 34C50 20 60 18 66 24'], ['M46 34C58 28 64 34 66 42']].forEach(([d]) => S(K, 5, d));
    } else if (id === 'kamogawa_rain') { // 雨中紙傘
      R('#1f5d5a', 0, 0, 100, 100); [[30, 8], [44, 2], [60, 8], [76, 2], [92, 10], [34, 66], [92, 64], [84, 82], [40, 86]].forEach(([x, y]) => S('#9fd0c6', 1.8, `M${x} ${y}L${x - 4} ${y + 13}`));
      F('#c8463a', 'M28 56C32 32 48 22 62 22S92 32 96 56Z'); S('#8e2418', 2, 'M62 22L44 56M62 22V56M62 22L80 56'); S('#f3e6cb', 3, 'M34 45C48 37 76 37 90 45');
      S(K, 4, 'M62 16V90'); R('#17403f', 24, 90, 76, 10);
    } else if (id === 'shibuya_soul') { // 黃昏與鋼琴鍵
      R('#e8793a', 0, 0, 100, 100); R('#c9502b', 0, 44, 100, 56); O('#ffe08a', 62, 44, 20, Math.PI, 0);
      R('#5a1f14', 24, 34, 12, 30); R('#5a1f14', 84, 26, 16, 38); R('#5a1f14', 38, 46, 10, 18); R('#5a1f14', 74, 44, 10, 20);
      R(K, 24, 62, 76, 38); for (let i = 0; i < 6; i++) R('#fff3dc', 26 + i * 12.4, 66, 11, 34); [0, 1, 3, 4].forEach(i => R(K, 34.5 + i * 12.4, 66, 7, 19));
    } else { // 箱根：山與湯煙
      R('#2c5347', 0, 0, 100, 100); O('#f3e6cb', 80, 20, 8); P('#16302a', 22, 62, 62, 18, 102, 62); P('#f3e6cb', 50, 31, 62, 18, 74, 31, 67, 36, 62, 31, 56, 37);
      S('#d8f3e6', 4.5, 'M46 64C38 54 52 50 46 40M62 64C54 54 68 50 62 42M78 64C70 54 84 50 78 40');
      F('#b98a4e', 'M30 66H94L88 94H36Z'); S('#5b3a1c', 2.5, 'M32 74H92M34 84H90M48 67L50 93M62 67V93M76 67L74 93');
    }
    c.restore();
  }

  let jukeBuilt = '';
  const jukeName = rec => {
    const s = L(rec.name, rec.ja, rec.en), m = /^(.+?)\s*[·・]\s*(.+)$/.exec(s);
    return m ? [m[1], m[2]] : ['', s];
  };
  function buildJukeShelf() {
    jukeBuilt = save.settings.lang;
    jukeboxList.innerHTML = '';
    RECORDS.forEach(rec => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sleeve'; b.dataset.rec = rec.id;
      b.style.setProperty('--lab', rec.labelCol); b.style.setProperty('--ring', rec.ringCol);
      b.innerHTML = `<i class="sleeve-disc"></i><span class="sleeve-face"><canvas width="216" height="216"></canvas><em>${escHtml(L(...SLEEVE[rec.id][0]))}</em></span><u></u>`;
      const c = b.querySelector('canvas').getContext('2d');
      c.scale(2.16, 2.16);
      drawSleeveArt(c, rec.id);
      b.addEventListener('click', () => pickRecord(rec));
      jukeboxList.appendChild(b);
    });
  }
  // 已有的唱片：點了直接換上；沒買的：點了試聽，再點一次停
  function pickRecord(rec) {
    const cur = activeRecord();
    if (!(save.unlockedRecords || ['parlour_funk']).includes(rec.id)) toggleRecordPreview(rec.id);
    else if (cur.id === rec.id && save.settings.bgm) return;
    else equipRecord(rec);
    renderJukeboxList();
  }
  function equipRecord(rec) {
    previewRecordId = null;
    save.equippedRecord = rec.id;
    save.settings.bgm = true;
    persist();
    updateAudioButtons();
    initBgmSource();
    if (!run) renderHub();
  }
  function buyRecord() {
    const rec = activeRecord(), un = save.unlockedRecords || (save.unlockedRecords = ['parlour_funk']);
    if (un.includes(rec.id) || save.gems < rec.price) return;
    save.gems -= rec.price;
    un.push(rec.id);
    sfxChinJara();
    equipRecord(rec);
    hubGemsEl.textContent = save.gems;
    renderJukeboxList();
  }
  // 唱盤上的播放／停止：停就是整個安靜下來，試聽也一起停
  function toggleJukePower() {
    const on = save.settings.bgm || !!previewRecordId;
    const wasPreview = !!previewRecordId;
    previewRecordId = null;
    save.settings.bgm = !on;
    persist();
    updateAudioButtons();
    if (wasPreview) initBgmSource();
    syncBgmLoop();
    renderJukeboxList();
  }

  function renderJukeboxList() {
    if (!jukeboxList) return;
    if (jukeBuilt !== save.settings.lang || !jukeboxList.firstChild) buildJukeShelf();
    const $ = id => document.getElementById(id);
    const rec = activeRecord(), owned = save.unlockedRecords || ['parlour_funk'], has = owned.includes(rec.id);
    const on = !!(save.settings.bgm || previewRecordId), vol = save.settings.bgmVol ?? 80;
    jukeboxTitle.textContent = L('黑膠點唱機', 'レコード喫茶', 'Jukebox');
    setWood(jukeboxTitle);
    $('jukeDeck').style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    $('jukeShelf').style.setProperty('--wood-back', `url(${woodTexture('back')})`);
    jukeboxGemsVal.textContent = save.gems;
    jukeboxVolRange.value = String(vol);
    jukeboxVolRange.setAttribute('aria-label', L('音量', '音量', 'Volume'));
    jukeboxVolVal.textContent = vol;
    // 並存模式會把唱片靜音，先說一聲，免得玩家以為壞掉
    const mix = $('jukeMix');
    mix.classList.toggle('hidden', !(save.settings.mixAudio && !audioSessionSupported()));
    mix.textContent = L('與手機音樂並存中：唱片只有試聽會響', '他アプリの音楽と共存中：レコードは試聴のみ', 'Phone music mode: records only play as previews');

    // 唱盤：換片才重播落片動畫，其他更新不打斷轉動
    const deck = $('jukeDeck'), plat = $('jukePlatter');
    deck.classList.toggle('on', on);
    if (plat.dataset.rec !== rec.id) {
      plat.dataset.rec = rec.id;
      plat.classList.remove('drop'); void plat.offsetWidth; plat.classList.add('drop');
    }
    plat.style.setProperty('--lab', rec.labelCol); plat.style.setProperty('--ring', rec.ringCol);
    $('jukeLabel').textContent = L(...SLEEVE[rec.id][0]);
    const [place, tune] = jukeName(rec);
    $('jukeInfo').innerHTML = `${place ? `<small>${escHtml(place)}</small>` : ''}<strong>${escHtml(tune)}</strong>${L(...SLEEVE[rec.id][1]).split(/・|, /).map(s => `<span>${escHtml(s)}</span>`).join('')}`;
    const pw = L(on ? '停止' : '播放', on ? '停止' : '再生', on ? 'Stop' : 'Play');
    jukeboxBgmToggle.innerHTML = `<i class="${on ? 'ja-stop' : 'ja-play'}"></i>`;
    jukeboxBgmToggle.setAttribute('aria-label', pw);
    plat.setAttribute('aria-label', pw);

    jukeboxList.querySelectorAll('.sleeve').forEach(b => {
      const r = RECORDS.find(q => q.id === b.dataset.rec), mine = owned.includes(r.id), eq = save.equippedRecord === r.id;
      b.classList.toggle('out', r.id === rec.id);
      b.classList.toggle('own', mine);
      const tag = b.querySelector('u');
      tag.className = mine ? (eq ? 'now' : 'hidden') : '';
      tag.innerHTML = mine ? L('使用中', '使用中', 'In use') : `<i class="jukebox-ingot"></i>${r.price}`;
      b.setAttribute('aria-label', `${L(r.name, r.ja, r.en)}${mine ? '' : ` ${r.price}`}`);
    });

    const buy = $('jukeBuy'), lack = rec.price - save.gems;
    buy.disabled = has || lack > 0;
    buy.classList.toggle('worn', has);
    buy.innerHTML = has ? L('使用中', '使用中', 'In use')
      : `${lack > 0 ? L('還差', 'あと', 'Need') : L('買下', '購入', 'Buy')}<span class="cost"><i class="jukebox-ingot"></i>${lack > 0 ? lack : rec.price}</span>`;
    closeMusicBtn.textContent = L('返回', '戻る', 'Back');
  }

  function openMusicModal() {
    renderJukeboxList();
    musicModal.classList.remove('hidden');
  }

  if (musicMenuBtn) musicMenuBtn.addEventListener('click', openMusicModal);
  if (signVinylBtn) signVinylBtn.addEventListener('click', openMusicModal);
  jukeboxBgmToggle.addEventListener('click', toggleJukePower);
  document.getElementById('jukePlatter').addEventListener('click', toggleJukePower);
  document.getElementById('jukeBuy').addEventListener('click', buyRecord);
  if (jukeboxVolRange) {
    jukeboxVolRange.addEventListener('input', () => {
      save.settings.bgmVol = Number(jukeboxVolRange.value);
      jukeboxVolVal.textContent = save.settings.bgmVol;
      if (bgmVolRange) bgmVolRange.value = String(save.settings.bgmVol);
      if (bgmVolVal) syncKnobs();
      applyBgmDeckVolumes();
      if (bgmMasterNode && audioCtx) bgmMasterNode.gain.setTargetAtTime((save.settings.bgmVol / 100) * 0.9, audioCtx.currentTime, 0.03);
      persist();
    });
  }
  closeMusicBtn.addEventListener('click', () => {
    musicModal.classList.add('hidden');
    if (previewRecordId && !(save.unlockedRecords || ['parlour_funk']).includes(previewRecordId)) {
      stopRecordPreview(false);
    }
  });

  // Settings Modal Handlers
  let resetArmed = false;
  settingsBtn.addEventListener('click', () => {
    resetArmed = false;
    resetSaveBtn.classList.remove('armed');
    resetSaveBtn.textContent = L('清空存檔', 'データ消去', 'Erase save');
    applyLocale();
    renderAccountRow();
    if (!settingsModal.style.getPropertyValue('--cab')) settingsModal.style.setProperty('--cab', `url(${woodTexture('back')})`);
    settingsModal.classList.remove('hidden');
  });
  closeSettingsBtn.addEventListener('click', () => settingsModal.classList.add('hidden'));
  [[settingsModal, closeSettingsBtn], [guideModal, closeGuideBtn]].forEach(([m, btn]) => addModalBack(m, () => btn.click()));
  settingsModal.addEventListener('click', e => { if (e.target === settingsModal) closeSettingsBtn.click(); });
  // 轉鈕：手指繞著圓心轉，或直接點刻度；缺口在正下方，不會從 0 一下跳到 100
  document.querySelectorAll('.knob').forEach(k => {
    const r = document.getElementById(k.dataset.for);
    if (!r) return;
    let held = false;
    const turn = (e, first) => {
      const b = k.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2;
      if (Math.hypot(dx, dy) < 9) return;
      const deg = Math.atan2(dx, -dy) * 180 / Math.PI;
      const v = Math.round(Math.max(0, Math.min(100, (deg + 135) / 2.7)));
      if (v === Number(r.value) || (!first && Math.abs(v - Number(r.value)) > 50)) return;
      r.value = v;
      r.dispatchEvent(new Event('input'));
    };
    k.addEventListener('pointerdown', e => { held = true; try { k.setPointerCapture(e.pointerId); } catch (_) {} turn(e, true); });
    k.addEventListener('pointermove', e => { if (held) turn(e, false); });
    const drop = () => { if (held && k.dataset.for === 'sfxVolRange') sfxBrassPin(2); held = false; };
    k.addEventListener('pointerup', drop);
    k.addEventListener('pointercancel', () => { held = false; });
  });
  function renderAccountRow() {
    const b = document.getElementById('accountBtn');
    b.classList.toggle('hidden', !netHasServer());
    if (!netHasServer()) return;
    authLoad();
    const linked = authLinked();
    b.classList.toggle('linked', linked);
    b.innerHTML = `${uiIcon('lock')}<b>${linked ? L('Google 已綁定', 'Google 連携済', 'Linked') : L('訪客', 'ゲスト', 'Guest')}</b><em>${linked ? L('查看', '確認', 'View') : L('綁定 Google', 'Google 連携', 'Link Google')}</em>`;
  }
  document.getElementById('accountBtn').addEventListener('click', () => { settingsModal.classList.add('hidden'); openAccountSheet(); });
  langPills.forEach(p => {
    p.addEventListener('click', () => {
      save.settings.lang = p.dataset.lang;
      persist();
      applyLocale();
      resetArmed = false; resetSaveBtn.classList.remove('armed');
      resetSaveBtn.textContent = L('清空存檔', 'データ消去', 'Erase save');
      renderAccountRow();
      if (!run) renderHub();
      if (run) { renderPartDrawer(); updatePlayHUD(); updateCoachUI(); }
    });
  });
  bgmVolRange.addEventListener('input', () => {
    save.settings.bgmVol = Number(bgmVolRange.value);
    syncKnobs();
    applyBgmDeckVolumes();
    if (bgmMasterNode && audioCtx) bgmMasterNode.gain.setTargetAtTime((save.settings.bgmVol / 100) * 0.9, audioCtx.currentTime, 0.03);
    persist();
  });
  sfxVolRange.addEventListener('input', () => {
    save.settings.sfxVol = Number(sfxVolRange.value);
    syncKnobs();
    persist();
  });
  shakeToggleBtn.addEventListener('click', () => {
    save.settings.shake = save.settings.shake === false;
    persist();
    applyLocale();
  });
  if (mixAudioToggleBtn) mixAudioToggleBtn.addEventListener('click', () => {
    save.settings.mixAudio = !save.settings.mixAudio;
    persist();
    applyAudioSession();
    initBgmSource();
    applyLocale();
  });
  openNameFromSetBtn.addEventListener('click', () => {
    settingsModal.classList.add('hidden');
    openNameModal();
  });
  resetSaveBtn.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      resetSaveBtn.classList.add('armed');
      resetSaveBtn.textContent = L('全部刪掉？再點一次', '全部消す？もう一度', 'Erase all? Tap again');
      return;
    }
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(OLD_SAVE_KEY);
    save = defaultSave();
    persist();
    // 2026-12-15 使用者：「重製存檔沒有從頭開始」。序章與第一關導覽只在開頁時觸發，
    // 也還有上一局、商店等留在記憶體的狀態 → 直接重新載入，跟第一次打開一樣從序章開始
    location.reload();
  });

  bgmBtn.addEventListener('click', () => {
    save.settings.bgm = !save.settings.bgm;
    persist();
    updateAudioButtons();
    syncBgmLoop();
  });

  sfxBtn.addEventListener('click', () => {
    save.settings.sfx = !save.settings.sfx;
    persist();
    updateAudioButtons();
    if (save.settings.sfx) sfxBrassPin(2);
  });

  // 排位賽進行中按返回：先確認；確定離開就直接回報自己落敗（對方即可馬上結算）
  backToHubBtn.addEventListener('click', e => {
    const claim = ladderForfeitInfo();
    if (!claim) return;
    if (!confirm(L('排位賽進行中，現在離開會判你落敗。確定要離開嗎？', 'ランク戦の途中です。今退出すると敗北になります。退出しますか？', 'A ranked match is in progress. Leaving now counts as a loss. Leave anyway?'))) {
      e.stopImmediatePropagation();
      return;
    }
    run.vs.ladderDone = claim.matchId;
    ladderReportRetry(claim.matchId, claim.me, claim.opp, claim.opp, 3);
  }, true);
  backToHubBtn.addEventListener('click', () => {
    cgGameplayStop();
    hubStageView = (run && run.mode !== 'campaign') ? 'challenge' : 'parlor';
    if (hubStageView === 'parlor') parlorDisplayCh = null;
    closeBossIntro(false);
    run = null;
    gameView.classList.remove('vs-mode');
    setCabinetLayout(false);
    vsBar.classList.add('hidden');
    vsModal.classList.add('hidden');
    vsDraftEl.classList.add('hidden');
    vsMarbleEl.classList.add('hidden');
    if (net) netLeave(true);
    renderHub();
  });
  function runWithMidgameAd(fn) {
    cgRunsSinceMidgame += 1;
    if (cgAdsAvailable && cgRunsSinceMidgame % 2 === 0) {
      cgRequestAd('midgame', null, fn);
    } else {
      fn();
    }
  }
  if (modalReviveAdBtn) {
    modalReviveAdBtn.addEventListener('click', () => {
      if (!run || run.revivedOnce) return;
      modalReviveAdBtn.disabled = true;
      modalReviveAdBtn.textContent = L('廣告載入中...', '広告読込中...', 'Loading Ad...');
      cgRequestAd('rewarded', () => {
        if (!run) return;
        // 失敗時已入帳的退費／安慰金收回，避免復活後通關再領一次
        if (run.lastReward) { save.gems = Math.max(0, save.gems - run.lastReward - (run.doubledReward ? run.adBonus : 0)); run.lastReward = run.adBonus = 0; persist(); }
        run.gameOver = false;
        run.revivedOnce = true;
        run.dropsLeft = 2;
        endModal.classList.add('hidden');
        updatePlayHUD();
        cgGameplayStart();
      }, (err) => {
        if (err && modalReviveAdBtn && run && !run.revivedOnce) {
          modalReviveAdBtn.textContent = L('暫無可用廣告 (請檢查廣告攔截)', '広告取得不可 (AdBlock確認)', 'Ad Unavailable (Check AdBlock)');
          setTimeout(() => {
            if (modalReviveAdBtn && run && !run.revivedOnce) {
              modalReviveAdBtn.disabled = false;
              modalReviveAdBtn.textContent = L('看廣告復活 (+2 彈珠)', '広告で復活 (+2玉)', 'Watch Ad: Revive (+2 Balls)');
            }
          }, 2500);
        } else if (modalReviveAdBtn && run && !run.revivedOnce) {
          modalReviveAdBtn.disabled = false;
          modalReviveAdBtn.textContent = L('看廣告復活 (+2 彈珠)', '広告で復活 (+2玉)', 'Watch Ad: Revive (+2 Balls)');
        }
      });
    });
  }
  if (modalDoubleAdBtn) {
    modalDoubleAdBtn.addEventListener('click', () => {
      if (!run || run.doubledReward || !run.adBonus) return;
      modalDoubleAdBtn.disabled = true;
      modalDoubleAdBtn.textContent = L('廣告載入中...', '広告読込中...', 'Loading Ad...');
      cgRequestAd('rewarded', () => {
        if (!run || run.doubledReward) return;
        run.doubledReward = true;
        save.gems += run.adBonus;
        persist();
        endGemReward.textContent = `+${run.lastReward + run.adBonus}`;
        modalDoubleAdBtn.textContent = run.adFullRefund ? L('已全額退票!', '全額返金済!', 'Fully Refunded!') : L('已領取雙倍!', '2倍受取済!', '2x Claimed!');
        sfxChinJara();
      }, (err) => {
        if (err && modalDoubleAdBtn && run && !run.doubledReward) {
          modalDoubleAdBtn.textContent = L('暫無可用廣告 (請檢查廣告攔截)', '広告取得不可 (AdBlock確認)', 'Ad Unavailable (Check AdBlock)');
          setTimeout(() => {
            if (modalDoubleAdBtn && run && !run.doubledReward) {
              modalDoubleAdBtn.disabled = false;
              modalDoubleAdBtn.textContent = doubleAdText();
            }
          }, 2500);
        } else if (modalDoubleAdBtn && run && !run.doubledReward) {
          modalDoubleAdBtn.disabled = false;
          modalDoubleAdBtn.textContent = doubleAdText();
        }
      });
    });
  }
  modalHubBtn.addEventListener('click', () => {
    queueIngotFly();
    runWithMidgameAd(() => {
      hubStageView = (run && run.mode !== 'campaign') ? 'challenge' : 'parlor';
      if (hubStageView === 'parlor') parlorDisplayCh = null;
      run = null;
      renderHub();
    });
  });
  restartStageBtn.addEventListener('click', () => {
    if (!run) return;
    if (run.mode === 'versus') startVersus(run.stage.id, null, run.vs && run.vs.bot ? run.vs.bot.level : null, run.vs ? run.vs.charms : null, run.vs ? run.vs.souls : null);
    else startStage(run.stage.id, run.mode);
  });
  modalRetryBtn.addEventListener('click', () => {
    if (!run) return;
    runWithMidgameAd(() => {
      if (run) startStage(run.stage.id, run.mode);
    });
  });

  // 主頁的手習、設定改放在招牌上（外框頂列那兩顆在主頁藏起來，進台後照舊）
  const hubGuideBtn = document.getElementById('hubGuideBtn');
  const hubSettingsBtn = document.getElementById('hubSettingsBtn');
  if (hubGuideBtn) hubGuideBtn.addEventListener('click', () => openGuideBtn.click());
  if (hubSettingsBtn) hubSettingsBtn.addEventListener('click', () => settingsBtn.click());

  // 改版前就打完的地區：補記制霸、補發制霸賞（舊成就領過的不重發金錠）
  {
    let backPay = 0;
    for (let c = 0; c < CAMPAIGN_CHAPTERS; c++) { const a = grantRegionConquest(c); if (a > 0) backPay += a; }
    const ksBack = grantMissedArtifacts();
    persist();
    if (ksBack > 0) setTimeout(() => walletToast(L(`補發名物 ${ksBack} 件`, `名物 ${ksBack}点を進呈`, `${ksBack} keepsake(s) added`)), backPay > 0 ? 3800 : 900);
    if (backPay > 0) setTimeout(() => walletToast(L(`補發制霸賞 +${backPay} 錠`, `制覇賞の補填 +${backPay}`, `Conquest bonus +${backPay} ingots`)), 900);
  }

  const stripBack = document.querySelector('.strip-back');
  if (stripBack && !location.pathname.includes('83-pinball-mint')) {
    stripBack.style.visibility = 'hidden';
    stripBack.style.pointerEvents = 'none';
  }

  if (!save.playerName) {
    const pool = nicknamePool();
    save.playerName = pool[Math.floor(Math.random() * pool.length)];
    persist();
  }
  cgInit();
  if (isCapacitorNative && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App && typeof window.Capacitor.Plugins.App.addListener === 'function') {
    window.Capacitor.Plugins.App.addListener('backButton', () => {
      if (!nameModal.classList.contains('hidden')) { closeNameBtn.click(); return; }
      if (guideModal && !guideModal.classList.contains('hidden')) { guideModal.classList.add('hidden'); return; }
      if (settingsModal && !settingsModal.classList.contains('hidden')) { settingsModal.classList.add('hidden'); return; }
      if (musicModal && !musicModal.classList.contains('hidden')) { stopRecordPreview(true); musicModal.classList.add('hidden'); return; }
      if (unlockModal && !unlockModal.classList.contains('hidden')) { closeUnlockModal(); return; }
      if (eventModal && !eventModal.classList.contains('hidden')) { if (eventDeclineBtn) eventDeclineBtn.click(); return; }
      if (tourOverlay && !tourOverlay.classList.contains('hidden')) { closeSpotlightTour(true); return; }
      if (gameView && !gameView.classList.contains('hidden')) {
        if (backToHubBtn) backToHubBtn.click();
        return;
      }
      if (typeof window.Capacitor.Plugins.App.minimizeApp === 'function') {
        window.Capacitor.Plugins.App.minimizeApp();
      }
    });
  }
  drawIngot();
  drawKobanIcon();
  iapInit();
  applyAudioSession();
  // 回到前景、或系統把音訊焦點還回來時再設一次，免得被別的 App 蓋掉
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) applyAudioSession(); });
  }
  initBgmSource();
  renderHub();
  syncBgmLoop();
  if (saveTamperFlag) {
    persist();
    setTimeout(() => alert(L('偵測到本機存檔異常或遭竄改，金錠已自動重設為初始值 60 錠。', 'セーブデータの異常を検出したため、金錠を初期値60にリセットしました。', 'Save data anomaly detected. Ingots have been reset to 60.')), 250);
  }
  // 第一次開遊戲：先把序章播完（交代清楚為什麼要打），玩家點完才進第一關與場上導覽。
  // 以前是先開第一關再疊上序章，導覽和劇情會互相蓋住，開場像是莫名其妙跳出一個人。
  if (!save.tutorialDone) {
    const beginFirstStage = () => startStage(0, 'campaign', true);
    if (!(save.storySeen && save.storySeen.prologue)) {
      playStory({
        bg: 7,
        badge: L('序章', '序章', 'PROLOGUE'),
        title: L('爺爺的店', '祖父の請求書', "Grandpa's Bill"),
        lines: storyLines(STORY_PROLOGUE),
        endHint: L('點一下進第壹關', 'タップで第一台へ', 'Tap to start stage 1')
      }, () => {
        save.storySeen = { ...(save.storySeen || {}), prologue: 1 };
        persist();
        beginFirstStage();
      });
    } else {
      beginFirstStage();
    }
  }
  if (globalThis.__SHOWA_HEADLESS) {
    globalThis.__SHOWA_HEADLESS.api = {
      get run() { return run; },
      startVersus,
      openVsReview,
      renderVsMarble,
      vsAction,
      vsAdvance,
      vsMakeBot,
      vsBotThink,
      VS_BOT_LEVELS,
      VS_CHARMS, MAIN_CHARMS, mainCharmVal, spendLadder, spendRewardInfo,
      // 無畫面時特效沒人看，每步清掉，免得記憶體越堆越多
      vsSimStep() { vsSimStep(); if (run) { run.particles.length = 0; run.popups.length = 0; run.rings.length = 0; run.coins.length = 0; run.pillars.length = 0; } },
      VS_FIXED_DT,
      VS_SIM_VER, VS_TOLL_PER_STAR, VS_EVENTS, VS_SHOT_STEPS, vsTrace, vsAim, vsZones, stepVsShow, vsPace, vsReviewAnalyze,
      GIFT_PART_BASE,
      // 帳號測試用
      authEnsure, authLinked, authHandleCallback, authDeleteAccount, ladderEnsure,
      partQuickUpPeg, soloStarUp, pegTapSelectsPart, openFriends, renderFriends, friendRoomSet, walletErrText, walletSync, walletRpc, walletApply, walletGold, walletDev, ladderCanPayFee, ladderFeeByKoban, xchTile, vsCosOwned, vsCharmState, passState, piggyState,
      get authSession() { return authSession; },
      get save() { return save; },
      // 闖關模擬（逐關平衡檢查用）
      startStage, stepPhysics, launchFromPlunger, STAGES, stageEntryFee, failRefund, stage0FarmReward, ACH_CHAINS, ACH_TOTAL, achState, achClaim, achClaimAll, achReadyN, getDailyQuests, passFree, passTopUp,
      coachPlaced, coachStarPeg, coachGo, COACH_LAST, PARTS, PEG_KINDS, toHans, PINWHEEL_WIND,
      // 緣起物御守測試用
      RELICS, RELIC_UP_DESC, grantRelic, relicLv, relicUnlocked, buildDraftPicks, getDailyConfig, nudgeCabinet, NUDGE_COST, TILT_KEEP, SPLIT_SHARE, LINK_D, LINK_MUL, linkDist, LINK_REACH, UPGRADES, UPG_FX, upgradeCost, openWaveDraft, applyDraftPick, NUDGE_JP, NUDGE_JP_T, FEATURES, featureOn, featureMigrate, LESSONS, ARTIFACT_SETS, hasArtifactHalf, CHAPTER_STORY, CHAPTER_TALK, STORY_PROLOGUE, STORY_EPILOGUE, pegsLinked, partLink, triggerLinkEcho, LINK_ECHO, linkEchoText, chainLand, checkWaveAdvance,
      AD_TV, adTvReward, adTvLeft, adTvGrant, STAGE_ENTRY_FEES,
      getWeekConfig, weekInfo, weekState, WEEK_RULES, WEEK_FIT, WEEK_REWARDS, WEEK_UPS, WEEK_WAVES, WEEK_BILLS, finishRun, checkWaveAdvance, PASS,
      MARBLES, GIFT_MARBLES, MARBLE_LV_MAX, MARBLE_LV_BONUS, marbleLv, marbleUpCost, tunedMarble, SOULS, SOUL_SLOTS, SOUL_USES, marbleUses, soulOwned, soulFit, soulToggle, souledMarble, vsMySouls, vsSoulSanitize, vsMarble
    };
    return;
  }
  if (netHasServer()) {
    // 開遊戲就取得帳號（Google 導回來的先處理），舊排位玩家順便搬家；失敗不影響單機遊玩
    authHandleCallback().catch(() => false).then(back => authEnsure().finally(() => { authBooted = true; }).then(() => {
      if (save.ladder && save.ladder.secret && !save.ladder.auth) ladderEnsure().catch(() => {});
      walletSync().then(() => { if (!run && !hubView.classList.contains('hidden')) renderHub(); }).catch(() => {});
      if (back) openAccountSheet();
      if (save.week) weeklyFetch(); // 打過本週名台的人，開遊戲時順便看上週名次有沒有頭銜可拿
    })).catch(() => {});
  }
  requestAnimationFrame(loop);
})();
