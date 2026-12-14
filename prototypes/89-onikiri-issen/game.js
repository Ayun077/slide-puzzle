(function () {
  const Data = window.OnikiriData;
  const Audio = window.OnikiriAudio;
  const Meta = window.OnikiriMeta;

  const PHASE = {
    TITLE: 'TITLE',
    PLAYER_TURN: 'PLAYER_TURN',
    PLAYER_ANIM: 'PLAYER_ANIM',
    ENEMY_QUEUE: 'ENEMY_QUEUE',
    ENEMY_TELEGRAPH: 'ENEMY_TELEGRAPH',
    RUN_TRANSITION: 'RUN_TRANSITION',
    REWARD: 'REWARD',
    VICTORY: 'VICTORY',
    DEFEAT: 'DEFEAT'
  };

  const THEMES = [
    {
      id: 'bloodmoon',
      label: '血月',
      bg: '#0b1121',
      ink: '#f3f5f8',
      muted: 'rgba(139, 155, 176, 0.3)',
      accent: '#df3527',
      gold: '#f5a623',
      azure: '#67d5f7',
      violet: '#b66dff',
      ring: '#ffffff',
      flash: 'rgba(255, 255, 255, 0.34)'
    },
    {
      id: 'paper',
      label: '紙墨',
      bg: '#f5f0e6',
      ink: '#1c1a1e',
      muted: 'rgba(28, 26, 30, 0.25)',
      accent: '#d93829',
      gold: '#b87e00',
      azure: '#1f6fa3',
      violet: '#783db8',
      ring: '#1c1a1e',
      flash: 'rgba(28, 26, 30, 0.16)'
    },
    {
      id: 'night',
      label: '幽線',
      bg: '#11131a',
      ink: '#ede7da',
      muted: 'rgba(237, 231, 218, 0.22)',
      accent: '#ff5445',
      gold: '#f0be3d',
      azure: '#5cb4ec',
      violet: '#ba82ff',
      ring: '#ede7da',
      flash: 'rgba(255, 255, 255, 0.22)'
    }
  ];

  const els = {
    app: document.getElementById('app'),
    waveBadge: document.getElementById('wave-badge'),
    talismanStrip: document.getElementById('talisman-strip'),
    hpFill: document.getElementById('hp-fill'),
    hpText: document.getElementById('hp-text'),
    apPips: document.getElementById('ap-pips'),
    canvas: document.getElementById('battle-canvas'),
    phasePill: document.getElementById('phase-pill'),
    ougiBanner: document.getElementById('ougi-banner'),
    ougiSub: document.getElementById('ougi-sub'),
    ougiTitle: document.getElementById('ougi-title'),
    weaponName: document.getElementById('weapon-name'),
    comboPips: document.getElementById('combo-pips'),
    btnBreathe: document.getElementById('btn-breathe'),
    btnStolenOugi: document.getElementById('btn-stolen-ougi'),
    stolenOugiName: document.getElementById('stolen-ougi-name'),
    stolenOugiSub: document.getElementById('stolen-ougi-sub'),
    btnSlash: document.getElementById('btn-slash'),
    slashStepName: document.getElementById('slash-step-name'),
    slashAp: document.getElementById('slash-ap'),
    parryPad: document.getElementById('parry-pad'),
    parryHint: document.getElementById('parry-hint'),
    overlayTitle: document.getElementById('overlay-title'),
    overlayReward: document.getElementById('overlay-reward'),
    rewardDesc: document.getElementById('reward-desc'),
    rewardCards: document.getElementById('reward-cards'),
    overlayGuide: document.getElementById('overlay-guide'),
    overlayResult: document.getElementById('overlay-result'),
    resultSeal: document.getElementById('result-seal'),
    resultTitle: document.getElementById('result-title'),
    resultDesc: document.getElementById('result-desc'),
    resultStats: document.getElementById('result-stats'),
    btnStart: document.getElementById('btn-start'),
    btnTutorial: document.getElementById('btn-tutorial'),
    btnOpenHub: document.getElementById('btn-open-hub'),
    btnResultHub: document.getElementById('btn-result-hub'),
    btnCloseHub: document.getElementById('btn-close-hub'),
    btnExitDojo: document.getElementById('btn-exit-dojo'),
    btnSwapWeapon: document.getElementById('btn-swap-weapon'),
    overlayHub: document.getElementById('overlay-hub'),
    hubCrystals: document.getElementById('hub-crystals'),
    hubTabs: document.getElementById('hub-tabs'),
    hubBody: document.getElementById('hub-body'),
    btnSkipTut: document.getElementById('btn-skip-tut'),
    tutBanner: document.getElementById('tut-banner'),
    tutStep: document.getElementById('tut-step'),
    tutText: document.getElementById('tut-text'),
    overlayStory: document.getElementById('overlay-story'),
    storyAct: document.getElementById('story-act'),
    storySpeaker: document.getElementById('story-speaker'),
    storyLine: document.getElementById('story-line'),
    btnStoryNext: document.getElementById('btn-story-next'),
    btnRestart: document.getElementById('btn-restart'),
    btnTheme: document.getElementById('btn-theme'),
    btnGuide: document.getElementById('btn-guide'),
    btnCloseGuide: document.getElementById('btn-close-guide'),
    btnMute: document.getElementById('btn-mute')
  };

  const ctx = els.canvas.getContext('2d');
  let viewW = 390;
  let viewH = 380;
  let themeIdx = 0;

  const ASSET_PATHS = {
    bg_bloodmoon: './assets/bg_bloodmoon.png',
    samurai_idle: './assets/samurai_idle.png',
    samurai_slash: './assets/samurai_slash.png',
    yokai_lantern: './assets/yokai_lantern.png',
    yokai_hone_onna: './assets/yokai_hone_onna.png',
    yokai_kasha: './assets/yokai_kasha.png',
    yokai_armored_oni: './assets/yokai_armored_oni.png',
    yokai_raiju: './assets/yokai_raiju.png',
    yokai_futakuchi: './assets/yokai_futakuchi.png',
    yokai_tengu: './assets/yokai_tengu.png',
    yokai_shuten: './assets/yokai_shuten.png'
  };
  const SPRITES = {};
  Object.keys(ASSET_PATHS).forEach((k) => {
    const img = new Image();
    img.src = ASSET_PATHS[k];
    SPRITES[k] = img;
  });

  function isSpriteReady(key) {
    const im = SPRITES[key];
    return Boolean(im && im.complete && im.naturalWidth > 0);
  }

  function theme() {
    return THEMES[themeIdx];
  }

  const PARTICLE_POOL = Array.from({ length: 72 }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0.36, size: 2, color: '#ffffff'
  }));
  const SLASH_POOL = Array.from({ length: 14 }, () => ({
    active: false, x1: 0, y1: 0, x2: 0, y2: 0, life: 0, maxLife: 0.24, width: 6, color: '#ffffff'
  }));
  const FLOAT_POOL = Array.from({ length: 18 }, () => ({
    active: false, x: 0, y: 0, vy: -34, text: '', color: '#ffffff', size: 15, life: 0, maxLife: 0.85
  }));
  const EMBER_POOL = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 37) % 430,
    y: (i * 53) % 340,
    vx: -8 - (i % 4) * 4,
    vy: -16 - (i % 5) * 6,
    size: 1.4 + (i % 3) * 0.8,
    alpha: 0.35 + (i % 4) * 0.15
  }));

  const state = {
    phase: PHASE.TITLE,
    waveIndex: 0,
    hp: 100,
    maxHp: 100,
    ap: 6,
    maxAp: 6,
    mainWeapon: null,
    subWeapon: null,
    activeSlot: 'main',
    weapon: null,
    comboStep: 0, // 0, 1, 2
    weaponDmgBonus: 0,
    dojoMode: false,
    dojoStreak: 0,
    hubTab: 'weapons',
    stolenSkill: null,
    talismans: [],
    enemies: [],
    targetIndex: 0,
    attackQueue: [],
    currentStrike: null,
    waveParryTotal: 0,
    waveParryPerfect: 0,
    hitstop: 0,
    invertFrames: 0,
    trauma: 0,
    playerSlashTimer: 0,
    playerHurtTimer: 0,
    ougiTimer: 0,
    clashStarTimer: 0,
    stolenVfx: null, // { type, timer, maxTimer }
    animTime: 0,
    scrollX: 0,
    runTimer: 0,
    isHoldingGuard: false,
    guardDrainAccum: 0,
    tutorialStep: 0, // 0 = off, 1..4 = guided steps
    stats: {
      perfectParries: 0,
      totalAttacksIncoming: 0,
      maxChain: 0,
      stolenUsed: 0
    }
  };

  function hasTalisman(id) {
    return state.talismans.some((t) => t.id === id);
  }

  function resizeCanvas() {
    const rect = els.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = Math.max(280, Math.floor(rect.width));
    viewH = Math.max(210, Math.floor(rect.height));
    els.canvas.width = Math.floor(viewW * dpr);
    els.canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layoutSideDuelPositions();
  }

  function layoutSideDuelPositions() {
    const count = state.enemies.length;
    if (count === 0) return;
    const groundY = viewH * 0.84;
    state.enemies.forEach((en, i) => {
      if (count === 1) {
        en.x = viewW * 0.76;
        en.y = groundY - (en.isBoss ? 22 : 12);
      } else {
        en.x = viewW * (i === 0 ? 0.60 : 0.87);
        en.y = groundY - (i === 0 ? 10 : 18);
      }
    });
  }

  function spawnParticle(x, y, vx, vy, color, size = 2.5, maxLife = 0.36) {
    for (let i = 0; i < PARTICLE_POOL.length; i++) {
      const p = PARTICLE_POOL[i];
      if (!p.active) {
        p.active = true;
        p.x = x; p.y = y; p.vx = vx; p.vy = vy;
        p.color = color; p.size = size;
        p.life = maxLife; p.maxLife = maxLife;
        return;
      }
    }
  }

  function spawnBurst(x, y, color, count = 10, speed = 165) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const sp = speed * (0.45 + Math.random() * 0.7);
      spawnParticle(x, y, Math.cos(a) * sp, Math.sin(a) * sp, color, 2 + Math.random() * 2, 0.26 + Math.random() * 0.2);
    }
  }

  function spawnSlash(x1, y1, x2, y2, color, width = 5, maxLife = 0.24) {
    for (let i = 0; i < SLASH_POOL.length; i++) {
      const s = SLASH_POOL[i];
      if (!s.active) {
        s.active = true;
        s.x1 = x1; s.y1 = y1; s.x2 = x2; s.y2 = y2;
        s.color = color; s.width = width;
        s.life = maxLife; s.maxLife = maxLife;
        return;
      }
    }
  }

  function spawnFloat(x, y, text, color, size = 15) {
    for (let i = 0; i < FLOAT_POOL.length; i++) {
      const f = FLOAT_POOL[i];
      if (!f.active) {
        f.active = true;
        f.x = x + (Math.random() - 0.5) * 16;
        f.y = y;
        f.vy = -34;
        f.text = text;
        f.color = color;
        f.size = size;
        f.life = 0.85;
        f.maxLife = 0.85;
        return;
      }
    }
  }

  function showOugiBanner(sub, title) {
    els.ougiSub.textContent = sub;
    els.ougiTitle.textContent = title;
    els.ougiBanner.classList.add('show');
    state.ougiTimer = 0.95;
  }

  function cloneWeapon(w) {
    return { ...w, steps: w.steps.map((s) => ({ ...s })) };
  }

  function startNewRun() {
    Audio.unlock();
    Audio.playUiClick();
    state.tutorialStep = 0;
    state.dojoMode = false;
    els.tutBanner.hidden = true;
    els.btnExitDojo.hidden = true;
    const bonuses = Meta.getBonuses();
    state.waveIndex = 0;
    state.maxHp = 100 + bonuses.bonusHp;
    state.hp = state.maxHp;
    state.maxAp = Math.min(8, 6 + bonuses.bonusAp);
    state.ap = state.maxAp;
    state.mainWeapon = cloneWeapon(Meta.getEquippedMain());
    state.subWeapon = cloneWeapon(Meta.getEquippedSub());
    state.activeSlot = 'main';
    state.weapon = state.mainWeapon;
    state.comboStep = 0;
    state.weaponDmgBonus = 0;
    state.stolenSkill = bonuses.codexStartSteal
      ? { ...Data.ENEMY_TEMPLATES[Object.keys(Data.ENEMY_TEMPLATES)[Math.floor(Math.random() * 8)]].steal }
      : null;
    state.talismans = bonuses.codexTalisman ? [{ ...Data.TALISMANS[1] }] : [];
    state.stats = {
      perfectParries: 0,
      totalAttacksIncoming: 0,
      maxChain: 0,
      stolenUsed: 0
    };
    els.overlayTitle.hidden = true;
    els.overlayResult.hidden = true;
    els.overlayReward.hidden = true;
    els.overlayStory.hidden = true;
    els.overlayHub.hidden = true;
    loadWave(0);
  }

  function swapWeapon() {
    if (state.phase !== PHASE.PLAYER_TURN || state.dojoMode) return;
    if (!state.mainWeapon || !state.subWeapon) return;
    Audio.unlock();
    Audio.playSheathe();
    state.activeSlot = state.activeSlot === 'main' ? 'sub' : 'main';
    state.weapon = state.activeSlot === 'main' ? state.mainWeapon : state.subWeapon;
    spawnFloat(viewW * 0.22, viewH * 0.56, `切刀【${state.weapon.name}】`, theme().gold, 14);
    renderAll();
  }

  function startDojo(enemyKey) {
    Audio.unlock();
    Audio.playUiClick();
    state.tutorialStep = 0;
    state.dojoMode = true;
    state.dojoStreak = 0;
    state.maxHp = 100;
    state.hp = 100;
    state.maxAp = 6;
    state.ap = 6;
    state.weapon = cloneWeapon(Meta.getEquippedMain());
    state.comboStep = 0;
    state.stolenSkill = null;
    state.talismans = [];
    els.overlayHub.hidden = true;
    els.overlayTitle.hidden = true;
    els.overlayResult.hidden = true;
    els.btnExitDojo.hidden = false;

    const tpl = Data.ENEMY_TEMPLATES[enemyKey] || Data.ENEMY_TEMPLATES.kasha;
    state.enemies = [{
      ...tpl,
      hp: 9999,
      maxHp: 9999,
      cd: 1,
      maxCd: 1,
      stunTurns: 0,
      kbX: 0, kbY: 0, kbVx: 0, kbVy: 0,
      x: viewW * 0.76,
      y: viewH * 0.65,
      hurtTimer: 0, lunge: 0, phase2: false, alive: true
    }];
    layoutSideDuelPositions();
    state.targetIndex = 0;
    state.attackQueue = [{ enemyIdx: 0, hitIdx: 0, totalHits: tpl.hits }];
    startNextTelegraph();
  }

  function exitDojo() {
    Audio.playUiClick();
    state.dojoMode = false;
    state.phase = PHASE.TITLE;
    state.currentStrike = null;
    state.attackQueue = [];
    els.btnExitDojo.hidden = true;
    openHub('dojo');
  }

  function startTutorial() {
    Audio.unlock();
    Audio.playUiClick();
    state.tutorialStep = 1;
    state.waveIndex = 0;
    state.maxHp = 100;
    state.hp = 100;
    state.maxAp = 6;
    state.ap = 6;
    state.weapon = cloneWeapon(Data.WEAPONS[0]);
    state.comboStep = 0;
    state.weaponDmgBonus = 0;
    state.stolenSkill = null;
    state.talismans = [];
    els.overlayTitle.hidden = true;
    els.overlayResult.hidden = true;
    els.overlayReward.hidden = true;
    els.overlayStory.hidden = true;

    const tpl = Data.TUTORIAL_ENEMY;
    state.enemies = [{
      ...tpl,
      hp: tpl.maxHp,
      maxHp: tpl.maxHp,
      cd: tpl.cd,
      maxCd: tpl.cd,
      stunTurns: 0,
      kbX: 0,
      kbY: 0,
      kbVx: 0,
      kbVy: 0,
      x: viewW * 0.76,
      y: viewH * 0.65,
      hurtTimer: 0,
      lunge: 0,
      phase2: false,
      alive: true
    }];
    layoutSideDuelPositions();
    state.targetIndex = 0;
    state.phase = PHASE.PLAYER_TURN;
    renderAll();
  }

  function loadWave(idx) {
    state.waveIndex = idx;
    const waveDef = Data.WAVES[idx];
    state.enemies = waveDef.enemies.map((entry) => {
      const tpl = Data.ENEMY_TEMPLATES[entry.key];
      return {
        ...tpl,
        hp: tpl.maxHp,
        maxHp: tpl.maxHp,
        cd: entry.initCd,
        maxCd: tpl.cd,
        stunTurns: 0,
        kbX: 0,
        kbY: 0,
        kbVx: 0,
        kbVy: 0,
        x: viewW * 0.76,
        y: viewH * 0.65,
        hurtTimer: 0,
        lunge: 0,
        phase2: false,
        alive: true
      };
    });
    layoutSideDuelPositions();
    state.targetIndex = 0;
    state.ap = state.maxAp;
    state.comboStep = 0;
    state.phase = PHASE.PLAYER_TURN;

    const beat = Data.STORY_BEATS && Data.STORY_BEATS[idx];
    if (beat) {
      els.storyAct.textContent = beat.actTitle;
      els.storySpeaker.textContent = beat.speaker;
      els.storyLine.textContent = beat.line;
      els.overlayStory.hidden = false;
    }

    renderAll();
  }

  function getAliveEnemyIndices() {
    const out = [];
    state.enemies.forEach((e, i) => { if (e.alive) out.push(i); });
    return out;
  }

  function ensureValidTarget() {
    if (state.enemies[state.targetIndex] && state.enemies[state.targetIndex].alive) return;
    const alive = getAliveEnemyIndices();
    state.targetIndex = alive.length > 0 ? alive[0] : 0;
  }

  // Left Giant Button: Auto-Combo 1 -> 2 -> 3 (Ougi)
  function performSlash() {
    if (state.phase !== PHASE.PLAYER_TURN) return;
    if (state.tutorialStep !== 0 && state.tutorialStep !== 1 && state.tutorialStep !== 2) return;

    const step = state.weapon.steps[state.comboStep];
    if (state.ap < step.ap) return;

    Audio.unlock();
    ensureValidTarget();
    const target = state.enemies[state.targetIndex];
    if (!target || !target.alive) return;

    state.phase = PHASE.PLAYER_ANIM;
    state.ap -= step.ap;

    const isFinisher = state.comboStep === 2;
    const chainCount = state.comboStep + 1;
    if (chainCount > state.stats.maxChain) state.stats.maxChain = chainCount;
    state.comboStep = (state.comboStep + 1) % 3;

    const slotStats = Meta.getWeaponSlotStats(state.weapon);
    const baseDmg = step.dmg + state.weaponDmgBonus + slotStats.bonusDmg;
    const totalBaseDmg = isFinisher ? Math.round(baseDmg * 1.45) : baseDmg;
    const targets = step.aoe ? getAliveEnemyIndices().map((i) => state.enemies[i]) : [target];
    const t = theme();

    state.playerSlashTimer = 0.25;
    if (isFinisher) {
      Audio.playOugi(3);
      state.hitstop = 0.065;
      state.trauma = Math.min(1, state.trauma + 0.65);
      showOugiBanner('三段奧義', step.name);
      if (slotStats.miracleCount > 0) {
        state.ap = Math.min(state.maxAp, state.ap + slotStats.miracleCount);
        spawnFloat(viewW * 0.23, viewH * 0.46, `奇蹟回氣 +${slotStats.miracleCount}`, t.gold, 14);
      }
      if (hasTalisman('onikiri_core') && !state.stolenSkill) {
        const keys = Object.keys(Data.ENEMY_TEMPLATES);
        state.stolenSkill = { ...Data.ENEMY_TEMPLATES[keys[Math.floor(Math.random() * keys.length)]].steal };
        spawnFloat(viewW * 0.25, viewH * 0.5, '極意奪技！', t.gold, 14);
      }
    } else {
      Audio.playSlash(chainCount === 2 ? 'azure' : 'crimson');
      state.trauma = Math.min(1, state.trauma + 0.22);
    }

    targets.forEach((en) => {
      let dmg = totalBaseDmg;
      if (step.armorBreak && en.armor) {
        en.armor = false;
        spawnFloat(en.x, en.y - 54, '破甲！', t.accent, 14);
      }
      if (en.armor) dmg = Math.max(1, Math.round(dmg * 0.5));
      if (en.stunTurns > 0) dmg = Math.round(dmg * 1.5);

      en.hp = Math.max(0, en.hp - dmg);
      en.hurtTimer = 0.22;
      en.kbVx = isFinisher ? 440 : 185;
      en.kbVy = isFinisher ? -200 : -110;

      if (step.delayCd > 0) {
        en.cd += step.delayCd;
        spawnFloat(en.x, en.y - 42, `延遲 +${step.delayCd}`, t.azure, 13);
      }
      if (isFinisher && en.hp > 0) {
        en.stunTurns = Math.max(en.stunTurns, 2);
        spawnFloat(en.x, en.y - 58, '氣絕！', t.gold, 15);
      }

      for (let h = 0; h < Math.max(1, step.hits); h++) {
        const ox = (Math.random() - 0.5) * 32;
        const oy = (Math.random() - 0.5) * 26;
        spawnSlash(en.x - 68 + ox, en.y + 34 + oy, en.x + 64 + ox, en.y - 48 + oy, isFinisher ? '#ffffff' : t.accent, isFinisher ? 10 : 6, 0.26);
      }
      spawnBurst(en.x, en.y - 10, isFinisher ? t.gold : t.accent, isFinisher ? 16 : 9, 180);
      spawnFloat(en.x, en.y - 28, `-${dmg}`, isFinisher ? t.gold : t.ink, isFinisher ? 20 : 16);

      if (en.isBoss && !en.phase2 && en.hp > 0 && en.hp <= en.maxHp * 0.5) {
        en.phase2 = true;
        en.armor = true;
        en.hits = 3;
        en.ringSpeed = 1.22;
        showOugiBanner('鬼王覺醒', '鬼氣護盾・三連亂斬');
      }
      if (en.hp <= 0) {
        en.alive = false;
        spawnBurst(en.x, en.y - 10, t.accent, 22, 230);
      }
    });

    if (step.lifesteal > 0) {
      state.hp = Math.min(state.maxHp, state.hp + step.lifesteal);
      spawnFloat(viewW * 0.24, viewH * 0.54, `+${step.lifesteal} 體`, t.azure, 14);
    }

    renderAll();

    setTimeout(() => {
      if (state.tutorialStep === 1) state.tutorialStep = 2;
      else if (state.tutorialStep === 2) state.tutorialStep = 3;

      if (getAliveEnemyIndices().length === 0) {
        onWaveCleared();
        return;
      }
      ensureValidTarget();
      advanceEnemyCounters();
    }, 220);
  }

  // Top-Center Glowing Button: Stolen Yokai Ultimate (0 AP, Bespoke VFX!)
  function triggerStolenOugi() {
    if (state.phase !== PHASE.PLAYER_TURN || !state.stolenSkill) return;
    if (state.tutorialStep !== 0 && state.tutorialStep !== 4) return;

    Audio.unlock();
    const sk = state.stolenSkill;
    state.stolenSkill = null;
    state.stats.stolenUsed++;
    state.phase = PHASE.PLAYER_ANIM;

    const t = theme();
    const metaMult = Meta.getBonuses().stolenMult;
    const mult = (hasTalisman('soul_tsuba') ? 1.6 : 1) * metaMult;
    const totalDmg = Math.round(sk.dmg * mult);
    const targets = sk.aoe ? getAliveEnemyIndices().map((i) => state.enemies[i]) : [state.enemies[state.targetIndex]];

    Audio.playOugi(4);
    state.hitstop = 0.085;
    state.trauma = Math.min(1, state.trauma + 0.9);
    state.playerSlashTimer = 0.3;
    state.stolenVfx = { type: sk.vfxType || 'onibi', timer: 0.55, maxTimer: 0.55 };
    showOugiBanner('奪技奧義解放', sk.name);

    targets.forEach((en) => {
      if (!en || !en.alive) return;
      let dmg = totalDmg;
      if (sk.armorBreak && en.armor) {
        en.armor = false;
        spawnFloat(en.x, en.y - 54, '破甲！', t.accent, 14);
      }
      if (en.armor) dmg = Math.max(1, Math.round(dmg * 0.5));
      if (en.stunTurns > 0) dmg = Math.round(dmg * 1.5);

      en.hp = Math.max(0, en.hp - dmg);
      en.hurtTimer = 0.28;
      en.kbVx = 560;
      en.kbVy = -230;
      if (sk.stun > 0 && en.hp > 0) {
        en.stunTurns = Math.max(en.stunTurns, sk.stun);
        spawnFloat(en.x, en.y - 58, '氣絕！', t.gold, 16);
      }
      spawnBurst(en.x, en.y - 10, t.gold, 18, 220);
      spawnFloat(en.x, en.y - 28, `-${dmg}`, '#ffe066', 22);

      if (en.isBoss && !en.phase2 && en.hp > 0 && en.hp <= en.maxHp * 0.5) {
        en.phase2 = true;
        en.armor = true;
        en.hits = 3;
        en.ringSpeed = 1.22;
        showOugiBanner('鬼王覺醒', '鬼氣護盾・三連亂斬');
      }
      if (en.hp <= 0) {
        en.alive = false;
        spawnBurst(en.x, en.y - 10, t.accent, 24, 240);
      }
    });

    if (sk.lifesteal > 0) {
      state.hp = Math.min(state.maxHp, state.hp + sk.lifesteal);
      spawnFloat(viewW * 0.24, viewH * 0.54, `+${sk.lifesteal} 體`, t.azure, 14);
    }

    renderAll();

    setTimeout(() => {
      if (state.tutorialStep === 4) {
        state.tutorialStep = 0;
        els.tutBanner.hidden = true;
        spawnFloat(viewW * 0.5, viewH * 0.42, '教學完成！正式討伐開始', '#ffe07d', 16);
        setTimeout(() => startNewRun(), 750);
        return;
      }
      if (getAliveEnemyIndices().length === 0) {
        onWaveCleared();
        return;
      }
      ensureValidTarget();
      advanceEnemyCounters();
    }, 340);
  }

  function breathe() {
    if (state.phase !== PHASE.PLAYER_TURN || state.tutorialStep > 0) return;
    Audio.unlock();
    Audio.playSheathe();
    const t = theme();
    const gainAp = Math.min(state.maxAp - state.ap, 3);
    state.ap = Math.min(state.maxAp, state.ap + 3);
    state.hp = Math.min(state.maxHp, state.hp + 5);
    spawnFloat(viewW * 0.23, viewH * 0.5, `吐納 +${gainAp}氣 +5體`, t.azure, 14);
    renderAll();
    setTimeout(() => advanceEnemyCounters(), 180);
  }

  function advanceEnemyCounters() {
    state.phase = PHASE.ENEMY_QUEUE;
    state.waveParryTotal = 0;
    state.waveParryPerfect = 0;

    const queue = [];
    state.enemies.forEach((en, idx) => {
      if (!en.alive) return;
      if (en.stunTurns > 0) {
        en.stunTurns -= 1;
        return;
      }
      en.cd -= 1;
      if (en.cd <= 0) {
        en.cd = en.maxCd;
        for (let h = 0; h < en.hits; h++) {
          queue.push({ enemyIdx: idx, hitIdx: h, totalHits: en.hits });
        }
      }
    });

    state.attackQueue = queue;
    renderAll();

    if (queue.length === 0) {
      state.phase = PHASE.PLAYER_TURN;
      renderAll();
    } else {
      setTimeout(() => startNextTelegraph(), 180);
    }
  }

  // True Knight & Dragon Telegraph: Tense Windup -> !! Flash
  function startNextTelegraph() {
    if (state.attackQueue.length === 0) {
      finishEnemyPhase();
      return;
    }

    const next = state.attackQueue.shift();
    const en = state.enemies[next.enemyIdx];
    if (!en || !en.alive) {
      startNextTelegraph();
      return;
    }

    state.phase = PHASE.ENEMY_TELEGRAPH;
    state.stats.totalAttacksIncoming++;
    state.waveParryTotal++;

    const isTut = state.tutorialStep === 3;
    const windupDur = isTut ? 0.58 : (0.42 + Math.random() * 0.5) / (en.ringSpeed || 1);
    const flashDur = (isTut ? 0.30 : 0.21)
      + Meta.getBonuses().bonusFlashSec
      + (hasTalisman('mikiri_eye') ? 0.04 : 0)
      + (hasTalisman('blood_moon') && state.hp < state.maxHp * 0.4 ? 0.045 : 0);

    state.currentStrike = {
      enemyIdx: next.enemyIdx,
      hitIdx: next.hitIdx,
      totalHits: next.totalHits,
      subPhase: 'windup', // 'windup' -> 'feint' -> 'flash'
      elapsed: 0,
      windupDur,
      flashDur,
      hasFeint: Boolean(en.hasFeint) && !isTut,
      feintAt: windupDur * 0.55,
      feintDur: 0.26,
      feintDone: false,
      resolved: false
    };

    Audio.playTelegraph(Boolean(en.hasFeint));
    renderAll();
  }

  function startParryOrGuard() {
    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !state.currentStrike || state.currentStrike.resolved) return;
    Audio.unlock();

    const s = state.currentStrike;
    const en = state.enemies[s.enemyIdx];

    if (s.subPhase === 'flash') {
      state.isHoldingGuard = false;
      resolveStrike('PERFECT', en);
      return;
    }

    // Hold-to-Guard (drains AP while held so players can't cheese forever)
    if (state.ap > 0) {
      state.isHoldingGuard = true;
      els.parryPad.classList.add('holding');
      els.parryHint.textContent = '格擋扣氣中…等「！！」放開＝見切！';
    } else {
      spawnFloat(viewW * 0.24, viewH * 0.5, '氣力耗盡！看準！！點見切', theme().accent, 13);
    }
  }

  function releaseParryOrGuard() {
    if (!state.isHoldingGuard) return;
    state.isHoldingGuard = false;
    els.parryPad.classList.remove('holding');

    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !state.currentStrike || state.currentStrike.resolved) return;
    const s = state.currentStrike;
    const en = state.enemies[s.enemyIdx];
    if (s.subPhase === 'flash') {
      resolveStrike('PERFECT', en);
    }
  }

  function resolveStrike(outcome, en) {
    const s = state.currentStrike;
    if (!s || s.resolved) return;
    s.resolved = true;
    state.isHoldingGuard = false;
    els.parryPad.classList.remove('holding');
    en.lunge = 1;

    const t = theme();
    const clashX = viewW * 0.54;
    const clashY = viewH * 0.58;

    if (outcome === 'PERFECT') {
      state.waveParryPerfect++;
      state.stats.perfectParries++;
      Audio.playParryPerfect(state.waveParryPerfect);

      state.hitstop = 0.08;
      state.invertFrames = 2;
      state.trauma = Math.min(1, state.trauma + 0.75);
      state.playerSlashTimer = 0.28;
      state.clashStarTimer = 0.3;

      spawnSlash(clashX - 150, clashY - 125, clashX + 165, clashY + 125, '#ffffff', 12, 0.3);
      spawnSlash(clashX - 95, clashY + 90, clashX + 105, clashY - 95, t.accent, 5, 0.24);
      en.kbVx = 260;
      en.kbVy = -130;
      spawnBurst(clashX, clashY, '#ffffff', 18, 250);
      spawnFloat(clashX, clashY - 34, '見切！！', '#ffffff', 23);

      // Refill AP to full & heal HP (AP engine!)
      state.ap = state.maxAp;
      const heal = 6 + (hasTalisman('blood_moon') && state.hp < state.maxHp * 0.4 ? 8 : 0);
      state.hp = Math.min(state.maxHp, state.hp + heal);
      spawnFloat(viewW * 0.24, viewH * 0.56, `氣滿 +${heal}血`, t.azure, 13);

      // Steal enemy's signature Ultimate & unlock Codex!
      if (en.steal) {
        state.stolenSkill = { ...en.steal };
        Audio.playSteal();
        spawnFloat(en.x, en.y - 48, `奪【${en.steal.name}】`, t.gold, 15);
        if (Meta.unlockCodex(en.key)) {
          spawnFloat(en.x, en.y - 68, '圖鑑新登錄！', '#8cf2d4', 14);
        }
      }

      if (state.dojoMode) {
        state.dojoStreak++;
        Meta.recordDojoStreak(state.dojoStreak);
        const ms = Math.round(s.elapsed * 1000);
        spawnFloat(clashX, clashY - 58, `+${ms}ms 完美！連 ${state.dojoStreak}`, t.gold, 16);
      }

      if (hasTalisman('crimson_seal') && state.waveParryPerfect === 2) {
        getAliveEnemyIndices().forEach((idx) => {
          const target = state.enemies[idx];
          target.hp = Math.max(0, target.hp - 25);
          target.hurtTimer = 0.22;
          spawnBurst(target.x, target.y - 12, t.accent, 12, 170);
          spawnFloat(target.x, target.y - 26, '-25 朱印', t.accent, 15);
          if (target.hp <= 0) target.alive = false;
        });
      }
    } else if (outcome === 'NORMAL') {
      Audio.playParryNormal();
      if (state.tutorialStep === 3) {
        spawnFloat(clashX, clashY - 26, '等「！！」閃出再點！', t.gold, 15);
      } else {
        const dmg = Math.max(1, Math.round(en.atk * 0.5));
        state.hp = Math.max(0, state.hp - dmg);
        state.trauma = Math.min(1, state.trauma + 0.3);
        spawnBurst(clashX, clashY, t.azure, 10, 140);
        spawnFloat(viewW * 0.25, viewH * 0.5, `受流 -${dmg}`, t.azure, 16);
      }
    } else {
      Audio.playHitPlayer();
      if (state.tutorialStep === 3) {
        spawnFloat(clashX, clashY - 26, '再試一次！看到「！！」就點見切', t.gold, 15);
      } else {
        const dmg = en.atk;
        state.hp = Math.max(0, state.hp - dmg);
        state.comboStep = 0; // Unparried hit breaks weapon combo rhythm
        state.playerHurtTimer = 0.25;
        state.trauma = Math.min(1, state.trauma + 0.65);
        spawnBurst(viewW * 0.24, viewH * 0.62, t.accent, 14, 170);
        spawnFloat(viewW * 0.24, viewH * 0.5, `-${dmg}`, t.accent, 21);
      }
    }

    renderAll();

    setTimeout(() => {
      if (state.dojoMode) {
        if (outcome !== 'PERFECT') state.dojoStreak = 0;
        if (state.attackQueue.length === 0) {
          const en0 = state.enemies[0];
          state.attackQueue = [{ enemyIdx: 0, hitIdx: 0, totalHits: en0.hits }];
        }
        setTimeout(() => { if (state.dojoMode) startNextTelegraph(); }, 450);
        return;
      }
      if (state.tutorialStep === 3) {
        if (outcome === 'PERFECT') {
          state.tutorialStep = 4;
          finishEnemyPhase();
        } else {
          state.attackQueue = [{ enemyIdx: s.enemyIdx, hitIdx: 0, totalHits: 1 }];
          startNextTelegraph();
        }
        return;
      }
      if (state.hp <= 0) {
        triggerResult(false);
        return;
      }
      if (getAliveEnemyIndices().length === 0) {
        onWaveCleared();
        return;
      }
      if (state.attackQueue.length > 0) {
        startNextTelegraph();
      } else {
        finishEnemyPhase();
      }
    }, 260);
  }

  function finishEnemyPhase() {
    if (state.waveParryTotal > 0 && state.waveParryPerfect === state.waveParryTotal) {
      const t = theme();
      getAliveEnemyIndices().forEach((idx) => {
        const en = state.enemies[idx];
        en.stunTurns = Math.max(en.stunTurns, 1);
        spawnFloat(en.x, en.y - 52, '破勢氣絕！', t.gold, 15);
      });
    }

    state.currentStrike = null;
    state.phase = PHASE.PLAYER_TURN;
    ensureValidTarget();
    renderAll();
  }

  function onWaveCleared() {
    state.currentStrike = null;
    state.attackQueue = [];
    if (state.waveIndex >= Data.WAVES.length - 1) {
      triggerResult(true);
      return;
    }

    Audio.playReward();
    state.phase = PHASE.REWARD;
    buildRewardChoices();
    els.overlayReward.hidden = false;
    renderAll();
  }

  function buildRewardChoices() {
    const choices = [];
    const poolWeapons = Data.WEAPONS.filter((w) => w.id !== state.weapon.id);
    if (poolWeapons.length > 0) {
      const pick = poolWeapons[Math.floor(Math.random() * poolWeapons.length)];
      const oldTotal = state.weapon.steps.reduce((a, s) => a + s.dmg, 0);
      const newTotal = pick.steps.reduce((a, s) => a + s.dmg, 0);
      choices.push({
        type: '換新配刀',
        name: `換裝【${pick.name}】`,
        detail: pick.styleDesc,
        diffHtml: `<div class="diff-row"><span class="diff-old">舊 ${state.weapon.name} (${oldTotal}總傷)</span><span class="diff-arrow">→</span><span class="diff-new">新 ${pick.name} (${newTotal}總傷)</span></div>`,
        apply: () => {
          state.weapon = cloneWeapon(pick);
          state.comboStep = 0;
        }
      });
    }

    const poolTal = Data.TALISMANS.filter((t) => !hasTalisman(t.id));
    if (poolTal.length > 0) {
      const tal = poolTal[Math.floor(Math.random() * poolTal.length)];
      choices.push({
        type: '護符刀鐔（被動）',
        name: tal.name,
        detail: tal.desc,
        apply: () => {
          state.talismans.push({ ...tal });
          if (tal.id === 'mushin_saya') state.maxAp = Math.min(8, state.maxAp + 2);
        }
      });
    }

    choices.push({
      type: '磨刀休整',
      name: '回春湯 + 全段鍛刃',
      detail: '回復 34 點體力，且配刀每段傷害永久 +4',
      apply: () => {
        state.hp = Math.min(state.maxHp, state.hp + 34);
        state.weaponDmgBonus += 4;
      }
    });

    els.rewardDesc.textContent = `已通過第 ${state.waveIndex + 1} 戰，下一戰：${Data.WAVES[state.waveIndex + 1].actName}`;
    els.rewardCards.innerHTML = '';
    choices.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'reward-card';
      btn.innerHTML = `
        <div class="reward-head">
          <span class="reward-name">${c.name}</span>
          <span class="reward-type">${c.type}</span>
        </div>
        <div class="reward-detail">${c.detail}</div>
        ${c.diffHtml || ''}
      `;
      btn.addEventListener('click', () => {
        Audio.playUiClick();
        c.apply();
        els.overlayReward.hidden = true;
        state.phase = PHASE.RUN_TRANSITION;
        state.runTimer = 0.62;
        renderAll();
      });
      els.rewardCards.appendChild(btn);
    });
  }

  function triggerResult(victory) {
    state.phase = victory ? PHASE.VICTORY : PHASE.DEFEAT;
    const crystalsEarned = 12 + state.waveIndex * 6 + state.stats.perfectParries * 2 + (victory ? 20 : 0);
    Meta.addCrystals(crystalsEarned);
    const droppedWeapon = Meta.rollChestWeapon(Math.floor(state.waveIndex / 3) + (victory ? 1 : 0));

    els.resultSeal.textContent = victory ? '百鬼夜行・制霸' : '力盡倒地';
    els.resultTitle.textContent = victory ? '鬼王伏誅・一閃封神' : '武士殞落';
    els.resultDesc.textContent = `${victory ? '成功斬滅酒吞童子！' : `止步於第 ${state.waveIndex + 1} 戰。`} 獲得 ${crystalsEarned} 鬼火魂晶 ＋ 寶箱掉落【${droppedWeapon.rarity}・${droppedWeapon.name}】！`;

    const parryRate = state.stats.totalAttacksIncoming > 0
      ? Math.round((state.stats.perfectParries / state.stats.totalAttacksIncoming) * 100)
      : 0;

    els.resultStats.innerHTML = `
      <div class="stat-cell"><div class="stat-label">完美見切</div><div class="stat-val">${state.stats.perfectParries} 次</div></div>
      <div class="stat-cell"><div class="stat-label">見切成功率</div><div class="stat-val">${parryRate}%</div></div>
      <div class="stat-cell"><div class="stat-label">最高連段</div><div class="stat-val">${state.stats.maxChain} 段</div></div>
      <div class="stat-cell"><div class="stat-label">奪技奧義</div><div class="stat-val">${state.stats.stolenUsed} 次</div></div>
    `;
    els.overlayResult.hidden = false;
    renderAll();
  }

  function renderAll() {
    const waveDef = Data.WAVES[state.waveIndex] || Data.WAVES[0];
    els.waveBadge.textContent = state.dojoMode
      ? `見切道場・連 ${state.dojoStreak}`
      : (state.tutorialStep > 0
        ? '實戰教學'
        : `${waveDef.actName} · ${state.waveIndex + 1}/${Data.WAVES.length}`);

    const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
    els.hpFill.style.width = `${hpPct}%`;
    els.hpText.textContent = `${state.hp} / ${state.maxHp}`;

    els.apPips.innerHTML = '';
    for (let i = 0; i < state.maxAp; i++) {
      const pip = document.createElement('span');
      pip.className = 'ap-pip' + (i < state.ap ? ' active' : '');
      els.apPips.appendChild(pip);
    }

    els.talismanStrip.innerHTML = '';
    state.talismans.forEach((t) => {
      const chip = document.createElement('span');
      chip.className = 'talisman-chip';
      chip.textContent = t.short;
      chip.title = `${t.name}：${t.desc}`;
      els.talismanStrip.appendChild(chip);
    });

    // Weapon & 3-step combo pips
    if (state.weapon) {
      const slotLabel = state.activeSlot === 'main' ? '主' : '副';
      els.weaponName.textContent = `${slotLabel}・${state.weapon.name}`;
      els.btnSwapWeapon.disabled = state.phase !== PHASE.PLAYER_TURN || state.dojoMode || state.tutorialStep > 0;
      const slotStats = Meta.getWeaponSlotStats(state.weapon);
      els.comboPips.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const pip = document.createElement('span');
        pip.className = 'combo-pip' + (i < state.comboStep ? ' done' : (i === state.comboStep ? ' next' : ''));
        els.comboPips.appendChild(pip);
      }
      const nextStep = state.weapon.steps[state.comboStep];
      els.slashStepName.textContent = `${state.comboStep + 1}段・${nextStep.name}`;
      els.slashAp.textContent = `消耗 ${nextStep.ap} 氣 · ${nextStep.dmg + state.weaponDmgBonus + slotStats.bonusDmg}傷`;
      const slashAllowed = state.phase === PHASE.PLAYER_TURN
        && !state.dojoMode
        && state.ap >= nextStep.ap
        && (state.tutorialStep === 0 || state.tutorialStep === 1 || state.tutorialStep === 2);
      els.btnSlash.disabled = !slashAllowed;
      els.btnSlash.classList.toggle('ougi-ready', state.comboStep === 2 && slashAllowed);
    }

    // Stolen Ultimate button
    const stolenReady = Boolean(state.stolenSkill)
      && state.phase === PHASE.PLAYER_TURN
      && (state.tutorialStep === 0 || state.tutorialStep === 4);
    els.btnStolenOugi.disabled = !stolenReady;
    els.btnStolenOugi.classList.toggle('ready', stolenReady);
    if (state.stolenSkill) {
      els.stolenOugiName.textContent = `${state.stolenSkill.name}（${state.stolenSkill.desc}）`;
      els.stolenOugiSub.textContent = '0氣・一鍵解放';
    } else {
      els.stolenOugiName.textContent = '見切奪取妖怪絕招';
      els.stolenOugiSub.textContent = '空鞘';
    }

    // Breathe mini button
    const breatheAllowed = state.phase === PHASE.PLAYER_TURN && state.tutorialStep === 0;
    els.btnBreathe.disabled = !breatheAllowed;
    els.btnBreathe.classList.toggle('suggest', breatheAllowed && state.ap === 0 && !state.stolenSkill);

    // Phase Pill & Parry Pad
    const isEnemyPhase = state.phase === PHASE.ENEMY_QUEUE || state.phase === PHASE.ENEMY_TELEGRAPH;
    const isRunning = state.phase === PHASE.RUN_TRANSITION;
    els.phasePill.textContent = isRunning
      ? '疾風奔馳・前往下一戰'
      : (isEnemyPhase ? '妖怪蓄力・盯緊「！！」見切' : '拔刀進攻（每刀倒數-1）');
    els.phasePill.classList.toggle('enemy', isEnemyPhase);

    const s = state.currentStrike;
    const isFlash = isEnemyPhase && s && !s.resolved && s.subPhase === 'flash';
    els.parryPad.classList.toggle('active-threat', isEnemyPhase);
    els.parryPad.classList.toggle('window-hot', Boolean(isFlash));
    els.parryPad.classList.toggle('holding', state.isHoldingGuard);
    if (isFlash) {
      els.parryHint.textContent = '！！立刻點或放開見切！！';
    } else if (state.isHoldingGuard) {
      els.parryHint.textContent = '格擋扣氣中…等「！！」放開！';
    } else if (isEnemyPhase) {
      els.parryHint.textContent = s && s.hasFeint ? '小心紫閃「偽」假動作！等「！！」' : '盯緊怪物舉刀，等「！！」';
    } else {
      els.parryHint.textContent = '等「！！」閃光壓秒點擊';
    }

    // Tutorial highlights
    els.btnSlash.classList.toggle('tut-highlight', state.tutorialStep === 1 || state.tutorialStep === 2);
    els.btnSlash.classList.toggle('tut-dim', state.tutorialStep === 3 || state.tutorialStep === 4);
    els.parryPad.classList.toggle('tut-highlight', state.tutorialStep === 3);
    els.parryPad.classList.toggle('tut-dim', state.tutorialStep === 1 || state.tutorialStep === 2 || state.tutorialStep === 4);
    els.btnStolenOugi.classList.toggle('tut-highlight', state.tutorialStep === 4);
    els.btnBreathe.classList.toggle('tut-dim', state.tutorialStep > 0);

    if (state.tutorialStep > 0) {
      els.tutBanner.hidden = false;
      els.tutStep.textContent = `實戰教學 ${state.tutorialStep}/4`;
      const msgs = {
        1: '點左下大鍵【斬】！眼睛看上方妖怪：你每砍一刀，牠頭上的倒數就會 2 → 1。',
        2: '再點一次【斬】打出 2 段連擊！妖怪倒數歸 0 後會舉刀蓄力準備攻擊！',
        3: '盯緊妖怪！等頭上炸出紅白【！！】閃光瞬間，點右下【見切】回滿 6 氣＋奪招！',
        4: '見切成功！點上方發光的金色【奪技奧義】，轟出專屬大招直接秒殺！'
      };
      els.tutText.textContent = msgs[state.tutorialStep] || '';
    } else {
      els.tutBanner.hidden = true;
    }
  }

  let lastTime = performance.now();

  function update(dt) {
    state.animTime += dt;

    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      return;
    }

    if (state.ougiTimer > 0) {
      state.ougiTimer = Math.max(0, state.ougiTimer - dt);
      if (state.ougiTimer === 0) els.ougiBanner.classList.remove('show');
    }

    if (state.stolenVfx) {
      state.stolenVfx.timer -= dt;
      if (state.stolenVfx.timer <= 0) state.stolenVfx = null;
    }

    state.trauma = Math.max(0, state.trauma - dt * 2.2);
    state.playerSlashTimer = Math.max(0, state.playerSlashTimer - dt);
    state.playerHurtTimer = Math.max(0, state.playerHurtTimer - dt);
    state.clashStarTimer = Math.max(0, state.clashStarTimer - dt);

    if (state.phase === PHASE.RUN_TRANSITION) {
      state.runTimer -= dt;
      state.scrollX += 260 * dt;
      if (state.runTimer <= 0) {
        loadWave(state.waveIndex + 1);
      }
    }

    state.enemies.forEach((en) => {
      en.hurtTimer = Math.max(0, en.hurtTimer - dt);
      en.lunge = Math.max(0, en.lunge - dt * 3.5);
      if (en.kbVx !== 0 || en.kbVy !== 0 || en.kbY < 0 || en.kbX !== 0) {
        en.kbX += en.kbVx * dt;
        en.kbY += en.kbVy * dt;
        if (en.kbY < 0 || en.kbVy < 0) {
          en.kbVy += 720 * dt;
          if (en.kbY >= 0) {
            en.kbY = 0;
            en.kbVy = 0;
            en.kbVx *= 0.65;
          }
        }
        if (en.alive) {
          if (en.x + en.kbX > viewW - 22) {
            en.kbX = viewW - 22 - en.x;
            en.kbVx = -Math.abs(en.kbVx) * 0.35;
          }
          en.kbVx *= Math.pow(0.03, dt);
          if (en.kbY === 0) {
            en.kbX *= Math.pow(0.04, dt);
            if (Math.abs(en.kbX) < 0.5 && Math.abs(en.kbVx) < 4) {
              en.kbX = 0;
              en.kbVx = 0;
            }
          }
        }
      }
    });

    EMBER_POOL.forEach((e) => {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.x < -10) e.x = viewW + 10;
      if (e.y < -10) e.y = viewH * 0.72;
    });

    // Hold-to-Guard AP drain (prevents infinite turtle cheese)
    if (state.isHoldingGuard && state.phase === PHASE.ENEMY_TELEGRAPH) {
      state.guardDrainAccum += 1.2 * dt;
      if (state.guardDrainAccum >= 1) {
        state.guardDrainAccum -= 1;
        state.ap = Math.max(0, state.ap - 1);
        renderAll();
        if (state.ap <= 0) {
          state.isHoldingGuard = false;
          els.parryPad.classList.remove('holding');
          spawnFloat(viewW * 0.24, viewH * 0.5, '氣竭破防！', theme().accent, 14);
        }
      }
    } else {
      state.guardDrainAccum = 0;
    }

    // Windup -> (Feint) -> !! Flash state machine
    if (state.phase === PHASE.ENEMY_TELEGRAPH && state.currentStrike && !state.currentStrike.resolved) {
      const s = state.currentStrike;
      const en = state.enemies[s.enemyIdx];
      s.elapsed += dt;

      if (s.subPhase === 'windup') {
        if (s.hasFeint && !s.feintDone && s.elapsed >= s.feintAt) {
          s.subPhase = 'feint';
          s.elapsed = 0;
          Audio.playTelegraph(true);
          renderAll();
        } else if (s.elapsed >= s.windupDur) {
          s.subPhase = 'flash';
          s.elapsed = 0;
          Audio.playFeintFlash();
          renderAll();
        }
      } else if (s.subPhase === 'feint') {
        if (s.elapsed >= s.feintDur) {
          s.subPhase = 'windup';
          s.feintDone = true;
          s.elapsed = s.feintAt;
          renderAll();
        }
      } else if (s.subPhase === 'flash') {
        if (s.elapsed >= s.flashDur) {
          const outcome = state.isHoldingGuard ? 'NORMAL' : 'MISS';
          resolveStrike(outcome, en);
        }
      }
    }

    for (let i = 0; i < PARTICLE_POOL.length; i++) {
      const p = PARTICLE_POOL[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }
    for (let i = 0; i < SLASH_POOL.length; i++) {
      const s = SLASH_POOL[i];
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) s.active = false;
    }
    for (let i = 0; i < FLOAT_POOL.length; i++) {
      const f = FLOAT_POOL[i];
      if (!f.active) continue;
      f.life -= dt;
      if (f.life <= 0) { f.active = false; continue; }
      f.y += f.vy * dt;
      f.vy *= 0.95;
    }
  }

  function drawBackground() {
    const t = theme();

    if (t.id === 'bloodmoon' && isSpriteReady('bg_bloodmoon')) {
      const bg = SPRITES.bg_bloodmoon;
      const scale = Math.max(viewW / bg.naturalWidth, viewH / bg.naturalHeight) * 1.08;
      const dw = bg.naturalWidth * scale;
      const dh = bg.naturalHeight * scale;
      const maxPan = Math.max(0, dw - viewW);
      const pan = maxPan > 0 ? ((state.scrollX * 0.25) % maxPan) : 0;
      const dx = (viewW - dw) * 0.5 - pan * 0.5;
      const dy = (viewH - dh) * 0.42;
      ctx.drawImage(bg, dx, dy, dw, dh);

      EMBER_POOL.forEach((e) => {
        ctx.fillStyle = `rgba(245, 166, 35, ${e.alpha})`;
        ctx.fillRect(e.x, e.y, e.size, e.size);
      });
      return;
    }

    if (t.id !== 'bloodmoon') {
      ctx.fillStyle = t.bg;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.save();
      ctx.strokeStyle = t.muted;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(viewW * 0.5, viewH * 0.25, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = t.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(16, viewH * 0.72);
      ctx.lineTo(viewW - 16, viewH * 0.72);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    sky.addColorStop(0, '#090e1c');
    sky.addColorStop(0.55, '#17233b');
    sky.addColorStop(1, '#311c2f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    // Grand Crimson Blood Moon + Halos
    const mx = viewW * 0.5;
    const my = viewH * 0.24;
    const mr = Math.min(viewW, viewH) * 0.25;
    ctx.fillStyle = 'rgba(223, 53, 39, 0.14)';
    ctx.beginPath(); ctx.arc(mx, my, mr * 1.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(223, 53, 39, 0.24)';
    ctx.beginPath(); ctx.arc(mx, my, mr * 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#df3527';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();

    // Cloud bands slicing moon
    ctx.fillStyle = '#111a2e';
    ctx.beginPath();
    ctx.ellipse(mx - mr * 0.55, my - mr * 0.15, mr * 0.8, 7, -0.06, 0, Math.PI * 2);
    ctx.ellipse(mx + mr * 0.45, my + mr * 0.35, mr * 0.7, 6, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // 3-Tier Pagoda Silhouette
    ctx.fillStyle = '#111a2d';
    const pgX = viewW * 0.13;
    const pgY = viewH * 0.54;
    for (let tier = 0; tier < 3; tier++) {
      const ty = pgY - tier * 18;
      const w = 36 - tier * 6;
      ctx.fillRect(pgX - w / 2, ty - 14, w, 16);
      ctx.beginPath();
      ctx.moveTo(pgX - w * 0.8, ty - 12);
      ctx.lineTo(pgX, ty - 24);
      ctx.lineTo(pgX + w * 0.8, ty - 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#f5a623';
    ctx.fillRect(pgX - 2, pgY - 22, 4, 4);
    ctx.fillRect(pgX - 2, pgY - 40, 4, 4);

    // Parallax Torii Gate + Stone Lanterns
    const paraX = (state.scrollX * 0.45) % (viewW + 140);
    ctx.fillStyle = '#07090e';
    const tx = ((viewW * 0.34 - paraX + viewW + 140) % (viewW + 140)) - 70;
    const ty = viewH * 0.36;
    ctx.fillRect(tx - 38, ty + 6, 8, viewH * 0.32);
    ctx.fillRect(tx + 30, ty + 6, 8, viewH * 0.32);
    ctx.beginPath();
    ctx.moveTo(tx - 56, ty);
    ctx.quadraticCurveTo(tx, ty + 11, tx + 56, ty);
    ctx.lineTo(tx + 51, ty + 11);
    ctx.lineTo(tx - 51, ty + 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(tx - 44, ty + 20, 88, 6);
    ctx.strokeStyle = '#1d2536';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx - 30, ty + 24);
    ctx.quadraticCurveTo(tx, ty + 33, tx + 30, ty + 24);
    ctx.stroke();
    ctx.fillStyle = '#f3f5f8';
    ctx.fillRect(tx - 14, ty + 28, 3, 7);
    ctx.fillRect(tx + 11, ty + 28, 3, 7);

    [tx - 52, tx + 48].forEach((lx) => {
      const ly = viewH * 0.62;
      ctx.fillStyle = '#07090e';
      ctx.fillRect(lx - 4, ly, 8, 28);
      ctx.fillRect(lx - 8, ly - 10, 16, 12);
      ctx.beginPath();
      ctx.moveTo(lx - 11, ly - 10);
      ctx.lineTo(lx, ly - 18);
      ctx.lineTo(lx + 11, ly - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(lx - 4, ly - 7, 8, 6);
    });

    // Shrine Roof Silhouette (Right)
    ctx.fillStyle = '#07090e';
    ctx.beginPath();
    ctx.moveTo(viewW * 0.64, viewH * 0.42);
    ctx.quadraticCurveTo(viewW * 0.82, viewH * 0.34, viewW, viewH * 0.22);
    ctx.lineTo(viewW, viewH * 0.72);
    ctx.lineTo(viewW * 0.68, viewH * 0.72);
    ctx.closePath();
    ctx.fill();

    // Pine Branch Overhang
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(viewW * 0.38, 0);
    ctx.lineTo(viewW * 0.24, viewH * 0.08);
    ctx.lineTo(viewW * 0.14, viewH * 0.17);
    ctx.lineTo(0, viewH * 0.22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(139, 155, 176, 0.09)';
    ctx.fillRect(0, viewH * 0.62, viewW, viewH * 0.12);

    EMBER_POOL.forEach((e) => {
      ctx.fillStyle = `rgba(245, 166, 35, ${e.alpha})`;
      ctx.fillRect(e.x, e.y, e.size, e.size);
    });

    const groundY = viewH * 0.72;
    ctx.fillStyle = '#050609';
    ctx.beginPath();
    ctx.moveTo(0, groundY + 14);
    ctx.lineTo(viewW * 0.44, groundY - 4);
    ctx.lineTo(viewW, groundY + 4);
    ctx.lineTo(viewW, viewH);
    ctx.lineTo(0, viewH);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(viewW * 0.74, groundY + 4);
    ctx.lineTo(viewW * 0.72, groundY - 12);
    ctx.lineTo(viewW * 0.75, groundY);
    ctx.lineTo(viewW * 0.77, groundY - 16);
    ctx.lineTo(viewW * 0.78, groundY + 4);
    ctx.fill();
  }

  function drawSamurai() {
    const t = theme();
    const isRunning = state.phase === PHASE.RUN_TRANSITION;
    const bob = isRunning ? Math.abs(Math.sin(state.animTime * 14)) * 5 : Math.sin(state.animTime * 2.6) * 1.8;
    const slashOffset = state.playerSlashTimer > 0 ? 52 * (state.playerSlashTimer / 0.24) : 0;
    const hurtShake = state.playerHurtTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
    const isIai = state.phase === PHASE.ENEMY_QUEUE || state.phase === PHASE.ENEMY_TELEGRAPH;

    const x = viewW * 0.21 + slashOffset + hurtShake;
    const groundY = viewH * 0.84;
    const y = groundY - 20 + bob + (isIai ? 3 : 0);

    const samKey = (state.playerSlashTimer > 0 && isSpriteReady('samurai_slash'))
      ? 'samurai_slash'
      : (isSpriteReady('samurai_idle') ? 'samurai_idle' : null);

    if (samKey && t.id === 'bloodmoon') {
      const im = SPRITES[samKey];
      const targetH = viewH * 0.34;
      const aspect = im.naturalWidth / im.naturalHeight;
      const targetW = targetH * aspect;
      const breath = 1 + Math.sin(state.animTime * 2.6) * 0.02;

      ctx.save();
      ctx.translate(x, groundY + 6);
      if (isRunning) ctx.rotate(0.14);
      ctx.scale(1, breath);
      if (state.playerHurtTimer > 0) ctx.globalAlpha = 0.65;
      ctx.drawImage(im, -targetW * 0.5, -targetH, targetW, targetH);

      if (state.isHoldingGuard) {
        ctx.strokeStyle = '#67d5f7';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(24, -targetH * 0.5, 34, -0.9, 0.9);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(x, groundY);
    if (isRunning) ctx.rotate(0.14);
    ctx.scale(0.76, 0.76);
    ctx.translate(-x, -groundY);

    if (state.isHoldingGuard) {
      ctx.strokeStyle = '#67d5f7';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x + 22, y - 10, 28, -0.9, 0.9);
      ctx.stroke();
    }

    if (slashOffset > 8) {
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - slashOffset, y - 14);
      ctx.lineTo(x - 10, y - 14);
      ctx.stroke();
    }

    const bodyFill = t.id === 'bloodmoon' ? '#06070a' : t.ink;
    const facetFill = t.id === 'bloodmoon' ? '#222e42' : t.muted;

    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 2);
    ctx.lineTo(x - 36, groundY + 10);
    ctx.lineTo(x - 16, groundY + 10);
    ctx.lineTo(x + 2, y + 6);
    ctx.lineTo(x + 18, groundY + 12);
    ctx.lineTo(x + 34, groundY + 12);
    ctx.lineTo(x + 16, y - 4);
    ctx.closePath();
    ctx.fill();

    const cloakWave = Math.sin(state.animTime * 5) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 22);
    ctx.lineTo(x - 46, y - 16 + cloakWave);
    ctx.lineTo(x - 32, y - 6 + cloakWave);
    ctx.lineTo(x - 42, y + 2 + cloakWave);
    ctx.lineTo(x - 10, y + 2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x - 12, y - 22);
    ctx.lineTo(x + 16, y - 18);
    ctx.lineTo(x + 14, y + 4);
    ctx.lineTo(x - 12, y + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = facetFill;
    ctx.beginPath();
    ctx.moveTo(x - 2, y - 20);
    ctx.lineTo(x + 13, y - 17);
    ctx.lineTo(x + 6, y - 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#df3527';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 20);
    ctx.lineTo(x - 36, y - 22 + cloakWave * 0.8);
    ctx.lineTo(x - 28, y - 15 + cloakWave * 0.8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 22);
    ctx.lineTo(x + 2, y - 40);
    ctx.lineTo(x + 30, y - 20);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = facetFill;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 40); ctx.lineTo(x - 10, y - 22);
    ctx.moveTo(x + 2, y - 40); ctx.lineTo(x + 14, y - 21);
    ctx.moveTo(x + 4, y - 21); ctx.lineTo(x + 8, y - 14);
    ctx.stroke();

    ctx.strokeStyle = bodyFill;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 32, y + 10);
    ctx.lineTo(x + 14, y - 6);
    ctx.stroke();

    ctx.fillStyle = '#f5a623';
    ctx.fillRect(x + 12, y - 10, 3, 8);

    ctx.strokeStyle = '#d4893b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 6);
    ctx.lineTo(x + 26, y - 11);
    ctx.stroke();

    if (state.playerSlashTimer > 0) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 24, y - 11);
      ctx.lineTo(x + 76, y - 26);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawYokaiArt(en, x, y) {
    const hurt = en.hurtTimer > 0;
    ctx.save();

    switch (en.key) {
      case 'lantern': {
        ctx.fillStyle = hurt ? '#ffffff' : '#8cf2d4';
        ctx.beginPath(); ctx.ellipse(x, y, 20, 26, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#07090e';
        ctx.fillRect(x - 12, y - 29, 24, 5);
        ctx.fillRect(x - 10, y + 24, 20, 5);
        ctx.fillStyle = '#ffe047';
        ctx.beginPath();
        ctx.moveTo(x - 12, y - 5); ctx.lineTo(x - 2, y); ctx.lineTo(x - 10, y + 4);
        ctx.moveTo(x + 12, y - 5); ctx.lineTo(x + 2, y); ctx.lineTo(x + 10, y + 4);
        ctx.fill();
        break;
      }
      case 'kasha': {
        const spin = state.animTime * 2.4;
        ctx.fillStyle = hurt ? '#ffffff' : '#ff3b1f';
        ctx.beginPath(); ctx.arc(x, y + 6, 32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff8c1a';
        ctx.beginPath(); ctx.arc(x, y + 6, 25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0b1121';
        ctx.beginPath(); ctx.arc(x, y + 6, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ff8c1a';
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const a = spin + (Math.PI * 2 * i) / 6;
          ctx.beginPath(); ctx.moveTo(x, y + 6);
          ctx.lineTo(x + Math.cos(a) * 18, y + 6 + Math.sin(a) * 18); ctx.stroke();
        }
        ctx.fillStyle = hurt ? '#ffffff' : '#d93829';
        ctx.beginPath(); ctx.arc(x - 2, y - 22, 14, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 14, y - 28); ctx.lineTo(x - 20, y - 44); ctx.lineTo(x - 5, y - 34);
        ctx.moveTo(x + 10, y - 28); ctx.lineTo(x + 16, y - 44); ctx.lineTo(x + 2, y - 34);
        ctx.fill();
        ctx.fillStyle = '#ffe047';
        ctx.beginPath();
        ctx.arc(x - 8, y - 24, 2.8, 0, Math.PI * 2);
        ctx.arc(x + 2, y - 24, 2.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'hone_onna': {
        ctx.fillStyle = hurt ? '#ffffff' : '#d6d9e8';
        ctx.beginPath();
        ctx.moveTo(x - 14, y + 28); ctx.lineTo(x - 6, y - 22);
        ctx.lineTo(x + 10, y - 22); ctx.lineTo(x + 16, y + 28);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#8b5cf6';
        ctx.beginPath(); ctx.arc(x - 2, y - 24, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe047';
        ctx.fillRect(x - 9, y - 26, 5, 3);
        break;
      }
      case 'armored_oni': {
        ctx.fillStyle = hurt ? '#ffffff' : '#4a627a';
        ctx.beginPath();
        ctx.moveTo(x - 22, y + 30); ctx.lineTo(x - 18, y - 18);
        ctx.lineTo(x + 20, y - 18); ctx.lineTo(x + 24, y + 30);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f5a623';
        ctx.beginPath();
        ctx.moveTo(x - 18, y - 28); ctx.lineTo(x, y - 16);
        ctx.lineTo(x + 18, y - 28); ctx.lineTo(x, y - 22);
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'raiju': {
        ctx.fillStyle = hurt ? '#ffffff' : '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(x - 26, y + 18); ctx.lineTo(x - 12, y - 20);
        ctx.lineTo(x + 4, y - 8); ctx.lineTo(x + 18, y - 26); ctx.lineTo(x + 26, y + 18);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe047';
        ctx.beginPath(); ctx.arc(x - 10, y - 4, 3, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'futakuchi': {
        ctx.fillStyle = hurt ? '#ffffff' : '#a855f7';
        ctx.beginPath(); ctx.arc(x - 4, y, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(x + 12, y - 12, 12, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'tengu': {
        ctx.fillStyle = hurt ? '#ffffff' : '#dc2626';
        ctx.beginPath();
        ctx.moveTo(x + 6, y - 10); ctx.lineTo(x + 40, y - 38); ctx.lineTo(x + 30, y + 14);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(x - 2, y - 8, 17, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x - 32, y - 10, 18, 6);
        break;
      }
      case 'shuten':
      default: {
        ctx.fillStyle = hurt ? '#ffffff' : '#b91c1c';
        ctx.beginPath();
        ctx.moveTo(x - 28, y + 36); ctx.lineTo(x - 22, y - 26);
        ctx.lineTo(x + 24, y - 26); ctx.lineTo(x + 30, y + 36);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f5a623';
        ctx.beginPath();
        ctx.moveTo(x - 14, y - 26); ctx.lineTo(x - 28, y - 56); ctx.lineTo(x - 4, y - 26);
        ctx.moveTo(x + 14, y - 26); ctx.lineTo(x + 28, y - 56); ctx.lineTo(x + 4, y - 26);
        ctx.fill();
        ctx.fillStyle = '#ffe047';
        ctx.beginPath();
        ctx.arc(x - 10, y - 10, 3.5, 0, Math.PI * 2);
        ctx.arc(x + 6, y - 10, 3.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }

    ctx.restore();
  }

  function drawEnemy(en, idx) {
    if (!en.alive && en.kbX > viewW * 0.45) return;
    const t = theme();
    const isTarget = idx === state.targetIndex;
    const bob = Math.sin(state.animTime * 2.4 + idx * 1.4) * 2.5;
    const shakeX = en.hurtTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
    const lungeX = -en.lunge * 44;

    // Windup telegraph animation on attacking enemy!
    let windupX = 0;
    let windupShake = 0;
    const s = state.currentStrike;
    const isAttackingThis = state.phase === PHASE.ENEMY_TELEGRAPH && s && !s.resolved && s.enemyIdx === idx;
    if (isAttackingThis) {
      if (s.subPhase === 'windup') {
        windupX = 14 * Math.min(1, s.elapsed / s.windupDur);
        windupShake = (Math.random() - 0.5) * 3;
      } else if (s.subPhase === 'feint') {
        windupX = 6;
        windupShake = (Math.random() - 0.5) * 7;
      }
    }

    const x = en.x + shakeX + lungeX + en.kbX + windupX + windupShake;
    const y = en.y + bob + en.kbY;
    const groundY = viewH * 0.84;
    const scale = en.isBoss ? 1.05 : 0.78;

    ctx.save();

    if (isTarget && en.alive) {
      ctx.strokeStyle = t.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, groundY + 6, 22, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const sprKey = 'yokai_' + en.key;
    const useSprite = isSpriteReady(sprKey) && t.id === 'bloodmoon';
    const aliveCount = state.enemies.filter((e) => e.alive).length;
    const spriteH = viewH * (en.isBoss ? 0.44 : (aliveCount > 1 ? 0.29 : 0.34));
    if (useSprite) {
      const im = SPRITES[sprKey];
      const targetW = spriteH * (im.naturalWidth / im.naturalHeight);
      ctx.save();
      ctx.translate(x, groundY + 6 + en.kbY);
      if (en.kbX !== 0) ctx.rotate(Math.min(0.45, en.kbX * 0.0035));
      if (en.hurtTimer > 0) ctx.globalAlpha = 0.6;
      ctx.drawImage(im, -targetW * 0.5, -spriteH, targetW, spriteH);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.translate(-x, -y);
      drawYokaiArt(en, x, y);
      ctx.restore();
    }

    if (en.armor) {
      ctx.strokeStyle = t.azure;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, en.isBoss ? 44 : 34, -0.4, Math.PI * 0.9);
      ctx.stroke();
    }

    const bw = en.isBoss ? 86 : 60;
    const bx = x - bw / 2;
    const by = groundY + 14;
    ctx.fillStyle = '#1d2536';
    ctx.fillRect(bx, by, bw, 4);
    ctx.fillStyle = en.stunTurns > 0 ? t.gold : t.accent;
    ctx.fillRect(bx, by, bw * (en.hp / en.maxHp), 4);

    ctx.fillStyle = t.ink;
    ctx.font = '700 11px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${en.name} ${en.hp}`, x, by + 16);

    const cdY = useSprite ? (groundY + 6 + en.kbY - spriteH - 14) : (y - (en.isBoss ? 64 : 46));
    if (en.stunTurns > 0) {
      for (let k = 0; k < 3; k++) {
        const ang = state.animTime * 4.5 + (Math.PI * 2 * k) / 3;
        const sx = x + Math.cos(ang) * 16;
        const sy = cdY - 12 + Math.sin(ang) * 4;
        ctx.fillStyle = t.gold;
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#07090e';
    ctx.strokeStyle = en.stunTurns > 0 ? t.gold : (en.cd <= 1 ? t.accent : t.ink);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, cdY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = en.stunTurns > 0 ? t.gold : (en.cd <= 1 ? t.accent : '#ffffff');
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(en.stunTurns > 0 ? '暈' : (en.cd <= 0 ? '!' : String(en.cd)), x, cdY + 0.5);
    ctx.textBaseline = 'alphabetic';

    ctx.restore();
  }

  // True Knight & Dragon Telegraph Cue directly over monster: Windup -> 偽 -> ！！Flash
  function drawTelegraphCue() {
    const s = state.currentStrike;
    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !s || s.resolved) return;
    const en = state.enemies[s.enemyIdx];
    if (!en) return;

    const cx = en.x;
    const cy = en.y - (en.isBoss ? 92 : 70);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (s.subPhase === 'windup') {
      // Subtle gathering glint dot (not an osu ring!)
      const p = Math.min(1, s.elapsed / s.windupDur);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, 8 + (1 - p) * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f3f5f8';
      ctx.font = '700 13px "Noto Serif TC", serif';
      ctx.fillText('蓄…', cx, cy);
    } else if (s.subPhase === 'feint') {
      ctx.fillStyle = '#b66dff';
      ctx.font = '700 22px "Noto Serif TC", serif';
      ctx.fillText('偽', cx, cy);
    } else if (s.subPhase === 'flash') {
      // Blinding Red & White ！！ Flash + Cross Glint!
      const k = 1 - Math.min(1, s.elapsed / s.flashDur);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - 44, cy); ctx.lineTo(cx + 44, cy);
      ctx.moveTo(cx, cy - 34); ctx.lineTo(cx, cy + 34);
      ctx.stroke();

      ctx.fillStyle = '#df3527';
      ctx.beginPath();
      ctx.arc(cx, cy, 24 + k * 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 32px "Noto Serif TC", serif';
      ctx.fillText('！！', cx, cy);
    }

    ctx.restore();
  }

  // Bespoke Full-Canvas Stolen Ultimate Spectacles
  function drawStolenVfx() {
    if (!state.stolenVfx) return;
    const v = state.stolenVfx;
    const p = 1 - v.timer / v.maxTimer; // 0 -> 1
    const alpha = Math.min(1, (v.timer / v.maxTimer) * 1.6);

    ctx.save();
    ctx.globalAlpha = alpha;

    if (v.type === 'hellwheel') {
      // Giant Blazing Fire Wheel rolling across screen
      const wx = viewW * (0.15 + p * 0.85);
      const wy = viewH * 0.6;
      const r = 64;
      ctx.fillStyle = '#ff3b1f';
      ctx.beginPath(); ctx.arc(wx, wy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9800';
      ctx.beginPath(); ctx.arc(wx, wy, r * 0.75, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111a2d';
      ctx.beginPath(); ctx.arc(wx, wy, r * 0.48, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffe047';
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        const a = p * 10 + (Math.PI * 2 * i) / 8;
        ctx.beginPath(); ctx.moveTo(wx, wy);
        ctx.lineTo(wx + Math.cos(a) * r, wy + Math.sin(a) * r); ctx.stroke();
      }
    } else if (v.type === 'lightning') {
      // 3 Jagged Sky Lightning Bolts
      [0.58, 0.72, 0.85].forEach((rx, idx) => {
        const bx = viewW * rx;
        ctx.strokeStyle = idx === 1 ? '#ffffff' : '#67d5f7';
        ctx.lineWidth = idx === 1 ? 7 : 4.5;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx - 18, viewH * 0.25);
        ctx.lineTo(bx + 16, viewH * 0.45);
        ctx.lineTo(bx - 10, viewH * 0.73);
        ctx.stroke();
      });
    } else if (v.type === 'needles') {
      // 16 Diagonal Bone-Needle Rain
      ctx.strokeStyle = '#f3f5f8';
      ctx.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const nx = viewW * (0.38 + (i % 8) * 0.08);
        const ny = viewH * (0.1 + p * 0.55 + Math.floor(i / 8) * 0.12);
        ctx.beginPath();
        ctx.moveTo(nx - 24, ny - 24);
        ctx.lineTo(nx + 24, ny + 24);
        ctx.stroke();
      }
    } else if (v.type === 'cleaver') {
      // Massive Vertical Ground-Splitting Cleaver Beam
      const bx = viewW * 0.74;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 14 * (1 - p * 0.5), 0, 28 * (1 - p * 0.5), viewH * 0.75);
      ctx.strokeStyle = '#f5a623';
      ctx.lineWidth = 6;
      ctx.strokeRect(bx - 22, viewH * 0.68, 44, 12);
    } else if (v.type === 'twincut') {
      // Giant X Cross Slash
      ctx.strokeStyle = '#b66dff';
      ctx.lineWidth = 14 * (1 - p * 0.4);
      ctx.beginPath();
      ctx.moveTo(viewW * 0.4, viewH * 0.2); ctx.lineTo(viewW * 0.95, viewH * 0.75);
      ctx.moveTo(viewW * 0.95, viewH * 0.2); ctx.lineTo(viewW * 0.4, viewH * 0.75);
      ctx.stroke();
    } else if (v.type === 'storm') {
      // Sweeping Wind Crescents
      ctx.strokeStyle = '#8cf2d4';
      ctx.lineWidth = 8;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(viewW * (0.4 + p * 0.45), viewH * (0.48 + i * 0.08), 54, -0.8, 0.8);
        ctx.stroke();
      }
    } else if (v.type === 'onilord') {
      // Full-Screen Crimson Blood-Moon Eclipse Slash
      ctx.fillStyle = 'rgba(223, 53, 39, 0.35)';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(0, viewH * 0.85);
      ctx.lineTo(viewW, viewH * 0.15);
      ctx.stroke();
    } else {
      // 'onibi': 5 Exploding Spirit Fireballs
      for (let i = 0; i < 5; i++) {
        const fx = viewW * (0.45 + i * 0.11);
        const fy = viewH * (0.55 - Math.sin(p * Math.PI) * 0.15 + (i % 2) * 0.08);
        ctx.fillStyle = '#ff5722';
        ctx.beginPath(); ctx.arc(fx, fy, 22 + p * 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe047';
        ctx.beginPath(); ctx.arc(fx, fy, 11 + p * 6, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawVfx() {
    const t = theme();

    if (state.clashStarTimer > 0) {
      const k = state.clashStarTimer / 0.3;
      const cx = viewW * 0.54;
      const cy = viewH * 0.58;
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * k;
      ctx.beginPath();
      ctx.arc(cx, cy, 44 * (1.2 - k * 0.4), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < SLASH_POOL.length; i++) {
      const s = SLASH_POOL[i];
      if (!s.active) continue;
      const alpha = s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < PARTICLE_POOL.length; i++) {
      const p = PARTICLE_POOL[i];
      if (!p.active) continue;
      ctx.save();
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < FLOAT_POOL.length; i++) {
      const f = FLOAT_POOL[i];
      if (!f.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (f.life / f.maxLife) * 1.4);
      ctx.font = `700 ${f.size}px "Noto Serif TC", serif`;
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#07090e';
      ctx.lineWidth = 3;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color || t.ink;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  function renderCanvas() {
    const t = theme();
    ctx.save();
    if (state.trauma > 0) {
      const shake = state.trauma * state.trauma * 9;
      ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
    }

    drawBackground();
    drawSamurai();
    state.enemies.forEach((en, idx) => drawEnemy(en, idx));
    drawTelegraphCue();
    drawStolenVfx();
    drawVfx();

    if (state.invertFrames > 0) {
      state.invertFrames--;
      ctx.fillStyle = t.flash;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    renderCanvas();
    requestAnimationFrame(loop);
  }

  function openHub(tab = 'weapons') {
    Audio.unlock();
    Audio.playUiClick();
    state.hubTab = tab;
    els.overlayHub.hidden = false;
    renderHub();
  }

  function renderHub() {
    if (els.overlayHub.hidden) return;
    const ms = Meta.getState();
    els.hubCrystals.textContent = `鬼火魂晶：${ms.soulCrystals}`;

    els.hubTabs.querySelectorAll('.hub-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === state.hubTab);
    });

    els.hubBody.innerHTML = '';

    if (state.hubTab === 'weapons') {
      ms.inventory.forEach((w) => {
        const isMain = w.uid === ms.mainWeaponUid;
        const isSub = w.uid === ms.subWeaponUid;
        const st = Meta.getWeaponSlotStats(w);
        const card = document.createElement('div');
        card.className = 'meta-card' + (isMain || isSub ? ' equipped' : '');
        const slotHtml = (w.slots || []).map((s) => {
          if (s === 'success') return '<span class="slot-gem success" title="成功 +2傷">白</span>';
          if (s === 'great') return '<span class="slot-gem great" title="大成功 +5傷">金</span>';
          if (s === 'miracle') return '<span class="slot-gem miracle" title="奇蹟 +9傷">紅</span>';
          return '<span class="slot-gem">空</span>';
        }).join('');
        card.innerHTML = `
          <div class="meta-head">
            <span class="meta-title">${isMain ? '[主] ' : (isSub ? '[副] ' : '')}${w.name}</span>
            <span class="meta-badge">${w.rarity} +${st.bonusDmg}傷</span>
          </div>
          <div class="meta-desc">${w.styleDesc}</div>
          <div class="slot-row">${slotHtml}</div>
          <div class="meta-actions">
            ${!isMain ? '<button type="button" class="mini-btn gold" data-act="main">設為主刀</button>' : ''}
            ${!isSub ? '<button type="button" class="mini-btn" data-act="sub">設為副刀</button>' : ''}
            <button type="button" class="mini-btn gold" data-act="engrave">銘刻 (15晶)</button>
            <button type="button" class="mini-btn" data-act="reforge">洗槽 (25晶)</button>
            ${!isMain && !isSub ? '<button type="button" class="mini-btn crimson" data-act="salvage">分解換晶</button>' : ''}
          </div>
        `;
        card.querySelectorAll('button').forEach((b) => {
          b.addEventListener('click', () => {
            Audio.playUiClick();
            const act = b.dataset.act;
            if (act === 'main' || act === 'sub') Meta.equipWeapon(w.uid, act);
            else if (act === 'engrave') {
              const r = Meta.engraveSlot(w.uid);
              if (!r.ok) alert(r.msg);
              else Audio.playReward();
            } else if (act === 'reforge') {
              const r = Meta.reforgeSlots(w.uid);
              if (!r.ok) alert(r.msg);
            } else if (act === 'salvage') {
              Meta.salvageWeapon(w.uid);
            }
            renderHub();
          });
        });
        els.hubBody.appendChild(card);
      });
    } else if (state.hubTab === 'shigoto') {
      const job = ms.shigoto.activeJob;
      Meta.SHIGOTO_DEFS.forEach((def) => {
        const lv = ms.shigoto.levels[def.id] || 0;
        const isThis = job && job.id === def.id;
        const remSec = isThis ? Math.max(0, Math.ceil((job.endAt - Date.now()) / 1000)) : 0;
        const card = document.createElement('div');
        card.className = 'meta-card';
        let actionHtml = '';
        if (lv >= def.maxLv) {
          actionHtml = '<button type="button" class="mini-btn" disabled>已滿級</button>';
        } else if (isThis && remSec === 0) {
          actionHtml = '<button type="button" class="mini-btn gold" data-act="claim">領取修行成果！</button>';
        } else if (isThis) {
          actionHtml = `<button type="button" class="mini-btn" disabled>修行中…剩 ${remSec} 秒</button>`;
        } else {
          actionHtml = `<button type="button" class="mini-btn gold" data-act="start" ${job ? 'disabled' : ''}>開始修行 (${def.durSec}秒)</button>`;
        }
        card.innerHTML = `
          <div class="meta-head">
            <span class="meta-title">${def.name}</span>
            <span class="meta-badge">Lv.${lv}/${def.maxLv}</span>
          </div>
          <div class="meta-desc">${def.desc}</div>
          <div class="meta-actions">${actionHtml}</div>
        `;
        const btn = card.querySelector('button');
        if (btn && !btn.disabled) {
          btn.addEventListener('click', () => {
            Audio.playUiClick();
            if (btn.dataset.act === 'start') Meta.startJob(def.id);
            else if (btn.dataset.act === 'claim') {
              Meta.claimJob();
              Audio.playReward();
            }
            renderHub();
          });
        }
        els.hubBody.appendChild(card);
      });
    } else if (state.hubTab === 'dojo') {
      const info = document.createElement('div');
      info.className = 'meta-card';
      info.innerHTML = `
        <div class="meta-head">
          <span class="meta-title">實踐稽古・免費木樁道場</span>
          <span class="meta-badge">最高連續見切：${ms.dojoBestStreak || 0} 次</span>
        </div>
        <div class="meta-desc">不消耗體力與魂晶，可指定任何妖怪（含精英假動作與鬼王）反覆練見切！</div>
      `;
      els.hubBody.appendChild(info);

      const grid = document.createElement('div');
      grid.className = 'dojo-grid';
      Object.keys(Data.ENEMY_TEMPLATES).forEach((key) => {
        const tpl = Data.ENEMY_TEMPLATES[key];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mini-btn gold';
        btn.textContent = `${tpl.name}${tpl.hasFeint ? ' (偽)' : ''}`;
        btn.addEventListener('click', () => startDojo(key));
        grid.appendChild(btn);
      });
      els.hubBody.appendChild(grid);
    } else if (state.hubTab === 'codex') {
      const bonuses = Meta.getBonuses();
      const summary = document.createElement('div');
      summary.className = 'meta-card';
      summary.innerHTML = `
        <div class="meta-head">
          <span class="meta-title">百鬼奪技圖鑑</span>
          <span class="meta-badge">${ms.codex.unlocked.length}/8</span>
        </div>
        <div class="meta-desc">4/8 解鎖永久【見切之眼】(${bonuses.codexTalisman ? '已達成' : '未達成'}) · 8/8 解鎖開局自帶隨機奪技(${bonuses.codexStartSteal ? '已達成' : '未達成'})</div>
      `;
      els.hubBody.appendChild(summary);

      Object.keys(Data.ENEMY_TEMPLATES).forEach((key) => {
        const tpl = Data.ENEMY_TEMPLATES[key];
        const unlocked = ms.codex.unlocked.includes(key);
        const claimed = ms.codex.claimed.includes(key);
        const row = document.createElement('div');
        row.className = 'codex-row' + (unlocked ? '' : ' locked');
        row.innerHTML = `
          <div>
            <div class="meta-title">${unlocked ? `${tpl.name}・【${tpl.steal.name}】` : `${tpl.name}（尚未見切奪取）`}</div>
            <div class="meta-desc">${unlocked ? tpl.steal.desc : '在實戰或道場成功見切奪招即可點亮'}</div>
          </div>
          ${unlocked && !claimed ? '<button type="button" class="mini-btn gold">領 30 晶</button>' : `<span class="meta-badge">${claimed ? '已領' : '未解鎖'}</span>`}
        `;
        const b = row.querySelector('button');
        if (b) {
          b.addEventListener('click', () => {
            Audio.playReward();
            Meta.claimCodex(key);
            renderHub();
          });
        }
        els.hubBody.appendChild(row);
      });
    }
  }

  els.btnStart.addEventListener('click', startNewRun);
  els.btnTutorial.addEventListener('click', startTutorial);
  els.btnOpenHub.addEventListener('click', () => openHub('weapons'));
  els.btnResultHub.addEventListener('click', () => {
    els.overlayResult.hidden = true;
    openHub('weapons');
  });
  els.btnCloseHub.addEventListener('click', () => {
    Audio.playUiClick();
    els.overlayHub.hidden = true;
  });
  els.hubTabs.querySelectorAll('.hub-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      Audio.playUiClick();
      state.hubTab = btn.dataset.tab;
      renderHub();
    });
  });
  els.btnExitDojo.addEventListener('click', exitDojo);
  els.btnSwapWeapon.addEventListener('click', swapWeapon);
  setInterval(() => {
    if (!els.overlayHub.hidden && state.hubTab === 'shigoto') {
      renderHub();
    }
  }, 1000);
  els.btnSkipTut.addEventListener('click', startNewRun);
  els.btnStoryNext.addEventListener('click', () => {
    Audio.unlock();
    Audio.playUiClick();
    els.overlayStory.hidden = true;
  });
  els.btnRestart.addEventListener('click', startNewRun);
  els.btnSlash.addEventListener('click', performSlash);
  els.btnStolenOugi.addEventListener('click', triggerStolenOugi);
  els.btnBreathe.addEventListener('click', breathe);

  els.btnTheme.addEventListener('click', () => {
    Audio.unlock();
    Audio.playUiClick();
    themeIdx = (themeIdx + 1) % THEMES.length;
    const t = theme();
    els.app.dataset.theme = t.id;
    els.btnTheme.textContent = t.label;
  });

  els.parryPad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    startParryOrGuard();
  });

  window.addEventListener('pointerup', releaseParryOrGuard);
  window.addEventListener('pointercancel', releaseParryOrGuard);

  els.canvas.addEventListener('pointerdown', (e) => {
    if (state.phase === PHASE.ENEMY_TELEGRAPH) {
      e.preventDefault();
      startParryOrGuard();
      return;
    }
    if (state.phase === PHASE.PLAYER_TURN) {
      const rect = els.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      let bestIdx = -1;
      let bestDist = 64;
      state.enemies.forEach((en, idx) => {
        if (!en.alive) return;
        const d = Math.hypot(px - en.x, py - en.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      if (bestIdx !== -1 && bestIdx !== state.targetIndex) {
        state.targetIndex = bestIdx;
        Audio.playUiClick();
      }
    }
  });

  els.btnGuide.addEventListener('click', () => {
    Audio.unlock();
    Audio.playUiClick();
    els.overlayGuide.hidden = false;
  });
  els.btnCloseGuide.addEventListener('click', () => {
    Audio.playUiClick();
    els.overlayGuide.hidden = true;
  });
  els.btnMute.addEventListener('click', () => {
    Audio.unlock();
    const nextMuted = !Audio.muted;
    Audio.setMuted(nextMuted);
    els.btnMute.setAttribute('aria-pressed', String(nextMuted));
    els.btnMute.textContent = nextMuted ? '靜' : '音';
  });

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  state.weapon = cloneWeapon(Data.WEAPONS[0]);
  renderAll();
  requestAnimationFrame(loop);
})();
