(function () {
  const Data = window.OnikiriData;
  const Audio = window.OnikiriAudio;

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
    chainTrail: document.getElementById('chain-trail'),
    stolenCount: document.getElementById('stolen-count'),
    stolenSlots: document.getElementById('stolen-slots'),
    playerDock: document.getElementById('player-dock'),
    skillGrid: document.getElementById('skill-grid'),
    stolenDock: document.getElementById('stolen-dock'),
    btnBreathe: document.getElementById('btn-breathe'),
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

  function theme() {
    return THEMES[themeIdx];
  }

  const PARTICLE_POOL = Array.from({ length: 64 }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0.36, size: 2, color: '#ffffff'
  }));
  const SLASH_POOL = Array.from({ length: 12 }, () => ({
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
    baseSkills: [],
    stolenSkills: [],
    talismans: [],
    chain: [],
    enemies: [],
    targetIndex: 0,
    attackQueue: [],
    currentStrike: null,
    waveParryTotal: 0,
    waveParryPerfect: 0,
    waveParryLockout: 0,
    hitstop: 0,
    invertFrames: 0,
    trauma: 0,
    playerSlashTimer: 0,
    playerHurtTimer: 0,
    ougiTimer: 0,
    clashStarTimer: 0,
    animTime: 0,
    scrollX: 0,
    runTimer: 0,
    isHoldingGuard: false,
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
    const groundY = viewH * 0.72;
    state.enemies.forEach((en, i) => {
      if (count === 1) {
        en.x = viewW * 0.76;
        en.y = groundY - (en.isBoss ? 22 : 12);
      } else {
        en.x = viewW * (i === 0 ? 0.67 : 0.85);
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

  function startNewRun() {
    Audio.unlock();
    Audio.playUiClick();
    state.tutorialStep = 0;
    els.tutBanner.hidden = true;
    state.waveIndex = 0;
    state.maxHp = 100;
    state.hp = 100;
    state.maxAp = 6;
    state.ap = 6;
    state.baseSkills = Data.STARTER_SKILLS.map((s) => ({ ...s }));
    state.stolenSkills = [];
    state.talismans = [];
    state.chain = [];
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
    loadWave(0);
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
    state.baseSkills = Data.STARTER_SKILLS.map((s) => ({ ...s }));
    state.stolenSkills = [];
    state.talismans = [];
    state.chain = [];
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
    state.waveParryLockout = 0;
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
    state.chain = [];
    state.phase = PHASE.PLAYER_TURN;
    state.waveParryLockout = 0;

    const beat = Data.STORY_BEATS && Data.STORY_BEATS[idx];
    if (beat) {
      els.storyAct.textContent = beat.actTitle;
      els.storySpeaker.textContent = beat.speaker;
      els.storyLine.textContent = beat.line;
      els.overlayStory.hidden = false;
    }

    renderAll();
  }

  function getLastConnector() {
    if (state.chain.length === 0) return null;
    return state.chain[state.chain.length - 1].out;
  }

  function canChainWith(skill) {
    const last = getLastConnector();
    if (!last) return false;
    return last === 'wild' || skill.in === 'wild' || last === skill.in;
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

  function getConnectorThemeColor(connKey) {
    const t = theme();
    if (connKey === 'crimson') return t.accent;
    if (connKey === 'azure') return t.azure;
    if (connKey === 'violet') return t.violet;
    return t.gold;
  }

  function useSkill(skill, isStolen, stolenIdx = -1) {
    if (state.phase !== PHASE.PLAYER_TURN) return;
    if (!isStolen && state.ap < skill.ap) return;

    Audio.unlock();
    ensureValidTarget();
    const target = state.enemies[state.targetIndex];
    if (!target || !target.alive) return;

    state.phase = PHASE.PLAYER_ANIM;
    if (!isStolen) {
      state.ap -= skill.ap;
    } else {
      state.stolenSkills.splice(stolenIdx, 1);
      state.stats.stolenUsed++;
    }

    const chained = state.chain.length === 0 || canChainWith(skill);
    if (!chained) state.chain = [];
    state.chain.push({ name: skill.name, out: skill.out, connector: skill.out });
    const chainLen = state.chain.length;
    if (chainLen > state.stats.maxChain) state.stats.maxChain = chainLen;

    let mult = 1;
    let ougiTier = 0;
    if (chainLen === 2) { mult = 1.35; ougiTier = 2; }
    else if (chainLen === 3) { mult = 1.75; ougiTier = 3; }
    else if (chainLen >= 4) { mult = 2.25; ougiTier = 4; }
    if (isStolen && hasTalisman('soul_tsuba')) mult *= 1.6;

    const totalBaseDmg = Math.round(skill.dmg * mult);
    const targets = skill.aoe ? getAliveEnemyIndices().map((i) => state.enemies[i]) : [target];
    const t = theme();
    const connColor = getConnectorThemeColor(skill.out);

    state.playerSlashTimer = 0.24;
    if (ougiTier >= 3) {
      Audio.playOugi(ougiTier);
      state.hitstop = ougiTier >= 4 ? 0.085 : 0.06;
      state.trauma = Math.min(1, state.trauma + (ougiTier >= 4 ? 0.85 : 0.6));
      showOugiBanner(
        ougiTier >= 4 ? `${chainLen} 連極奧義` : '三連奧義',
        ougiTier >= 4 ? '極・鬼切一閃' : '奧義・一閃'
      );
      if (hasTalisman('onikiri_core') && state.stolenSkills.length < 2) {
        const keys = Object.keys(Data.ENEMY_TEMPLATES);
        const rnd = Data.ENEMY_TEMPLATES[keys[Math.floor(Math.random() * keys.length)]].steal;
        state.stolenSkills.push({ ...rnd });
        spawnFloat(viewW * 0.25, viewH * 0.5, '極意奪技！', t.gold, 14);
      }
    } else {
      Audio.playSlash(skill.out);
      state.trauma = Math.min(1, state.trauma + 0.24);
      if (ougiTier === 2) {
        spawnFloat(viewW * 0.48, viewH * 0.44, '連斬！', t.gold, 16);
      }
    }

    targets.forEach((en) => {
      let dmg = totalBaseDmg;
      if (skill.armorBreak || ougiTier >= 3 || (ougiTier === 2 && skill.out === 'crimson')) {
        if (en.armor) {
          en.armor = false;
          spawnFloat(en.x, en.y - 54, '破甲！', t.accent, 14);
        }
      }
      if (en.armor) dmg = Math.max(1, Math.round(dmg * 0.5));
      if (en.stunTurns > 0) {
        dmg = Math.round(dmg * 1.5);
      }

      en.hp = Math.max(0, en.hp - dmg);
      en.hurtTimer = 0.22;
      // Knockback & blow-away impulse (Brave Caravan feel)
      en.kbVx = ougiTier >= 3 ? 520 : (ougiTier === 2 ? 340 : 185);
      en.kbVy = ougiTier >= 3 ? -220 : (ougiTier === 2 ? -160 : -110);

      const delayAdd = skill.delayCd + (ougiTier === 2 && skill.out === 'azure' ? 1 : 0);
      if (delayAdd > 0) {
        en.cd += delayAdd;
        spawnFloat(en.x, en.y - 42, `延遲 +${delayAdd}`, t.azure, 13);
      }

      if (ougiTier >= 3 && en.hp > 0) {
        en.stunTurns = Math.max(en.stunTurns, 2);
        spawnFloat(en.x, en.y - 58, '氣絕！', t.gold, 15);
      }

      for (let h = 0; h < Math.max(1, skill.hits); h++) {
        const ox = (Math.random() - 0.5) * 32;
        const oy = (Math.random() - 0.5) * 26;
        spawnSlash(en.x - 68 + ox, en.y + 34 + oy, en.x + 64 + ox, en.y - 48 + oy, ougiTier >= 3 ? '#ffffff' : connColor, ougiTier >= 3 ? 11 : 6.5, 0.28);
      }
      spawnBurst(en.x, en.y - 10, connColor, ougiTier >= 3 ? 16 : 9, 180);
      spawnFloat(en.x, en.y - 28, `-${dmg}`, ougiTier >= 3 ? t.gold : t.ink, ougiTier >= 3 ? 20 : 16);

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

    if (ougiTier >= 3 && !skill.aoe) {
      getAliveEnemyIndices().forEach((i) => {
        const other = state.enemies[i];
        if (other !== target) {
          const splash = Math.round(totalBaseDmg * 0.45);
          other.hp = Math.max(0, other.hp - splash);
          other.hurtTimer = 0.2;
          if (ougiTier >= 4 && other.hp > 0) {
            other.stunTurns = Math.max(other.stunTurns, 2);
            spawnFloat(other.x, other.y - 48, '氣絕！', t.gold, 14);
          }
          spawnBurst(other.x, other.y - 12, t.gold, 10, 150);
          spawnFloat(other.x, other.y - 22, `-${splash}`, t.gold, 15);
          if (other.hp <= 0) other.alive = false;
        }
      });
    }

    const healAmt = skill.lifesteal + (ougiTier === 2 && skill.out === 'violet' ? 8 : 0);
    if (healAmt > 0) {
      state.hp = Math.min(state.maxHp, state.hp + healAmt);
      spawnFloat(viewW * 0.24, viewH * 0.54, `+${healAmt} 體`, t.azure, 14);
    }

    renderAll();

    setTimeout(() => {
      if (state.tutorialStep === 1) {
        state.tutorialStep = 2;
      } else if (state.tutorialStep === 2) {
        state.tutorialStep = 3;
      } else if (state.tutorialStep === 4) {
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
    }, 220);
  }

  function breathe() {
    if (state.phase !== PHASE.PLAYER_TURN) return;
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
    state.waveParryLockout = 0;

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

    const totalDur = 1.02 / (en.ringSpeed || 1);
    const perfectWindow = (en.hasFeint ? 0.17 : 0.15)
      + (hasTalisman('mikiri_eye') ? 0.035 : 0)
      + (hasTalisman('blood_moon') && state.hp < state.maxHp * 0.4 ? 0.04 : 0);

    state.currentStrike = {
      enemyIdx: next.enemyIdx,
      hitIdx: next.hitIdx,
      totalHits: next.totalHits,
      elapsed: 0,
      totalDur,
      perfectWindow,
      hasFeint: Boolean(en.hasFeint),
      feintAt: totalDur * 0.52,
      feintHold: en.hasFeint ? (0.28 + Math.random() * 0.24) : 0,
      feintTimer: 0,
      inFeint: false,
      feintDone: false,
      flashed: false,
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
    const diff = s.totalDur - s.elapsed;

    // Instant tap inside Perfect Parry window
    if (!s.inFeint && diff <= s.perfectWindow && diff >= -0.055) {
      state.isHoldingGuard = false;
      resolveStrike('PERFECT', en);
      return;
    }

    // Otherwise enter friendly Hold-to-Guard stance (can still release at exact window!)
    state.isHoldingGuard = true;
    els.parryPad.classList.add('holding');
    els.parryHint.textContent = '格擋中…光圈重合瞬間「放開」＝完美見切！';
  }

  function releaseParryOrGuard() {
    if (!state.isHoldingGuard) return;
    state.isHoldingGuard = false;
    els.parryPad.classList.remove('holding');

    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !state.currentStrike || state.currentStrike.resolved) return;
    const s = state.currentStrike;
    const en = state.enemies[s.enemyIdx];
    const diff = s.totalDur - s.elapsed;

    // Release inside Perfect Parry window!
    if (!s.inFeint && diff <= s.perfectWindow && diff >= -0.055) {
      resolveStrike('PERFECT', en);
    }
  }

  function resolveStrike(outcome, en) {
    const s = state.currentStrike;
    if (!s || s.resolved) return;
    s.resolved = true;
    en.lunge = 1;
    const t = theme();
    const clashX = viewW * 0.54;
    const clashY = viewH * 0.58;

    if (outcome === 'PERFECT') {
      state.waveParryPerfect++;
      state.stats.perfectParries++;
      Audio.playParryPerfect(state.waveParryPerfect);

      state.hitstop = 0.075;
      state.invertFrames = 2;
      state.trauma = Math.min(1, state.trauma + 0.72);
      state.playerSlashTimer = 0.26;
      state.clashStarTimer = 0.28;

      // Blinding oversized pure-white tapered diagonal slash beam across clash point
      spawnSlash(clashX - 150, clashY - 125, clashX + 165, clashY + 125, '#ffffff', 12, 0.3);
      spawnSlash(clashX - 95, clashY + 90, clashX + 105, clashY - 95, t.accent, 5, 0.24);
      en.kbVx = 260;
      en.kbVy = -130;
      spawnBurst(clashX, clashY, '#ffffff', 18, 250);
      spawnFloat(clashX, clashY - 34, '一閃・見切！', '#ffffff', 22);

      state.ap = state.maxAp;
      const heal = 6 + (hasTalisman('blood_moon') && state.hp < state.maxHp * 0.4 ? 8 : 0);
      state.hp = Math.min(state.maxHp, state.hp + heal);
      spawnFloat(viewW * 0.24, viewH * 0.52, `氣滿 +${heal} 體`, t.azure, 13);

      if (en.steal) {
        if (state.stolenSkills.length >= 2) state.stolenSkills.shift();
        state.stolenSkills.push({ ...en.steal });
        Audio.playSteal();
        spawnFloat(en.x, en.y - 48, `奪【${en.steal.name}】`, t.gold, 14);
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
        spawnFloat(clashX, clashY - 26, '再晚一點！等白圈重合', t.gold, 15);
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
        spawnFloat(clashX, clashY - 26, '再試一次！看準白圈重合', t.gold, 15);
      } else {
        const dmg = en.atk;
        state.hp = Math.max(0, state.hp - dmg);
        state.chain = []; // Getting hit breaks combo chain
        state.playerHurtTimer = 0.25;
        state.trauma = Math.min(1, state.trauma + 0.65);
        spawnBurst(viewW * 0.24, viewH * 0.62, t.accent, 14, 170);
        spawnFloat(viewW * 0.24, viewH * 0.5, `-${dmg}`, t.accent, 21);
      }
    }

    renderAll();

    setTimeout(() => {
      if (state.tutorialStep === 3) {
        if (outcome === 'PERFECT') {
          state.tutorialStep = 4;
          finishEnemyPhase();
        } else {
          // Gently re-queue slowed tutorial strike until player lands Perfect Parry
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
    // Note: AP does NOT auto-refill here; Perfect Parry is the AP engine!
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
    const ownedIds = new Set(state.baseSkills.map((s) => s.id));
    const poolSkills = Data.DRAFT_SKILLS.filter((s) => !ownedIds.has(s.id));
    if (poolSkills.length > 0) {
      const pick = poolSkills[Math.floor(Math.random() * poolSkills.length)];
      const replaceIdx = state.waveIndex % 3;
      const replaced = state.baseSkills[replaceIdx];
      choices.push({
        type: '新刀技（替換第 ' + (replaceIdx + 1) + ' 格）',
        name: `${pick.name}（替換 ${replaced.name}）`,
        detail: `${pick.desc}`,
        diffHtml: `<div class="diff-row"><span class="diff-old">舊 ${replaced.ap}氣 ${replaced.dmg}傷 ${Data.CONNECTORS[replaced.in].symbol}›${Data.CONNECTORS[replaced.out].symbol}</span><span class="diff-arrow">→</span><span class="diff-new">新 ${pick.ap}氣 ${pick.dmg}傷 ${Data.CONNECTORS[pick.in].symbol}›${Data.CONNECTORS[pick.out].symbol}</span></div>`,
        apply: () => { state.baseSkills[replaceIdx] = { ...pick }; }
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
      name: '回春湯 + 刃氣鍛造',
      detail: '回復 32 點體力，且所有常駐刀技基礎傷害 +3',
      apply: () => {
        state.hp = Math.min(state.maxHp, state.hp + 32);
        state.baseSkills.forEach((s) => { s.dmg += 3; });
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
        // Run-forward stage scroll transition into next wave
        state.phase = PHASE.RUN_TRANSITION;
        state.runTimer = 0.62;
        renderAll();
      });
      els.rewardCards.appendChild(btn);
    });
  }

  function triggerResult(victory) {
    state.phase = victory ? PHASE.VICTORY : PHASE.DEFEAT;
    els.resultSeal.textContent = victory ? '百鬼夜行・制霸' : '力盡倒地';
    els.resultTitle.textContent = victory ? '鬼王伏誅・一閃封神' : '武士殞落';
    els.resultDesc.textContent = victory
      ? '你以完美見切奪盡百鬼絕招，成功斬滅酒吞童子！'
      : `止步於第 ${state.waveIndex + 1} 戰（${Data.WAVES[state.waveIndex].actName}）。抓準純白光圈與假動作節奏再戰！`;

    const parryRate = state.stats.totalAttacksIncoming > 0
      ? Math.round((state.stats.perfectParries / state.stats.totalAttacksIncoming) * 100)
      : 0;

    els.resultStats.innerHTML = `
      <div class="stat-cell"><div class="stat-label">完美見切</div><div class="stat-val">${state.stats.perfectParries} 次</div></div>
      <div class="stat-cell"><div class="stat-label">見切成功率</div><div class="stat-val">${parryRate}%</div></div>
      <div class="stat-cell"><div class="stat-label">最高連段</div><div class="stat-val">${state.stats.maxChain} 連</div></div>
      <div class="stat-cell"><div class="stat-label">奪技使用</div><div class="stat-val">${state.stats.stolenUsed} 次</div></div>
    `;
    els.overlayResult.hidden = false;
    renderAll();
  }

  function renderConnectorDot(connKey) {
    const c = Data.CONNECTORS[connKey];
    return `<span class="conn-dot ${c.id}"><span>${c.symbol}</span></span>`;
  }

  function skillSvg(connKey) {
    if (connKey === 'crimson') {
      return `<svg class="skill-svg" viewBox="0 0 36 36" fill="none"><path d="M8 28 L28 8" stroke="#df3527" stroke-width="3" stroke-linecap="round"/><path d="M11 25 L26 10" stroke="#f3f5f8" stroke-width="1.5" stroke-linecap="round"/><path d="M6 25 L11 30" stroke="#d4893b" stroke-width="2.5"/></svg>`;
    }
    if (connKey === 'azure') {
      return `<svg class="skill-svg" viewBox="0 0 36 36" fill="none"><path d="M10 10 Q26 16 14 28" stroke="#67d5f7" stroke-width="3" stroke-linecap="round"/><path d="M16 14 L26 24" stroke="#f3f5f8" stroke-width="2" stroke-linecap="round"/></svg>`;
    }
    if (connKey === 'violet') {
      return `<svg class="skill-svg" viewBox="0 0 36 36" fill="none"><path d="M8 10 L28 14 L10 20 L28 24 L12 29" stroke="#b66dff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 12 L25 26" stroke="#f3f5f8" stroke-width="1.4"/></svg>`;
    }
    return `<svg class="skill-svg" viewBox="0 0 36 36" fill="none"><path d="M6 30 L30 6" stroke="#f5a623" stroke-width="3.2" stroke-linecap="round"/><circle cx="18" cy="18" r="7" stroke="#ffffff" stroke-width="1.5"/></svg>`;
  }

  function renderAll() {
    const waveDef = Data.WAVES[state.waveIndex] || Data.WAVES[0];
    els.waveBadge.textContent = `${waveDef.actName} · ${state.waveIndex + 1}/${Data.WAVES.length}`;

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

    const isEnemyPhase = state.phase === PHASE.ENEMY_QUEUE || state.phase === PHASE.ENEMY_TELEGRAPH;
    const isRunning = state.phase === PHASE.RUN_TRANSITION;
    els.phasePill.textContent = isRunning
      ? '疾風奔馳・前往下一戰'
      : (isEnemyPhase ? '妖怪襲來・按住格擋／重合點放見切' : '拔刀進攻（每刀倒數-1）');
    els.phasePill.classList.toggle('enemy', isEnemyPhase);

    els.playerDock.hidden = false;
    els.parryPad.classList.toggle('active-threat', isEnemyPhase);
    els.parryPad.classList.toggle('holding', state.isHoldingGuard);

    if (isEnemyPhase) {
      const s = state.currentStrike;
      const hot = s && !s.resolved && !s.inFeint && (s.totalDur - s.elapsed <= s.perfectWindow);
      els.parryPad.classList.toggle('window-hot', Boolean(hot));
      els.parryPad.classList.toggle('locked', state.waveParryLockout > 0);
      if (state.waveParryLockout <= 0 && !state.isHoldingGuard) {
        els.parryHint.textContent = s && s.hasFeint
          ? '紫閃「偽」別鬆手！紅閃「！」再點或放開'
          : '按住＝格擋；重合瞬間「點或放開」＝見切！';
      }
    } else {
      els.parryPad.classList.remove('window-hot', 'locked');
      els.parryHint.textContent = '敵襲時按住格擋／重合點放＝見切';
    }

    if (state.chain.length === 0) {
      els.chainTrail.innerHTML = '<span class="chain-empty">出招起手 → 接同色刀紋觸發奧義</span>';
    } else {
      els.chainTrail.innerHTML = state.chain.map((node, idx) => {
        const c = Data.CONNECTORS[node.out];
        return `${idx > 0 ? '<span class="chain-arrow">›</span>' : ''}<span class="chain-node">${node.name} ${renderConnectorDot(c.id)}</span>`;
      }).join('');
    }

    els.stolenCount.textContent = `${state.stolenSkills.length}/2`;
    els.stolenSlots.innerHTML = '';
    for (let i = 0; i < 2; i++) {
      const st = state.stolenSkills[i];
      const div = document.createElement('div');
      div.className = 'stolen-slot' + (st ? ' filled' : '');
      div.textContent = st ? st.name : '空';
      els.stolenSlots.appendChild(div);
    }

    // 3 Blade Skill Cards
    els.skillGrid.innerHTML = '';
    state.baseSkills.forEach((sk, idx) => {
      const ready = state.chain.length > 0 && canChainWith(sk) && state.ap >= sk.ap;
      const tutAllowed = state.tutorialStep === 0
        || (state.tutorialStep === 1 && idx === 0)
        || (state.tutorialStep === 2 && idx === 1);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skill-card';
      if (state.tutorialStep > 0) {
        btn.classList.add(tutAllowed ? 'tut-highlight' : 'tut-dim');
      }
      btn.disabled = state.phase !== PHASE.PLAYER_TURN || state.ap < sk.ap || !tutAllowed;
      if (ready && tutAllowed) btn.dataset.combo = 'ready';
      btn.innerHTML = `
        <div class="skill-top">
          <span class="skill-ap">${sk.ap}氣</span>
          <span>${sk.dmg}傷</span>
        </div>
        ${skillSvg(sk.out)}
        <div class="skill-name">${sk.name}</div>
        <div class="gem-row">${renderConnectorDot(sk.in)}<span>›</span>${renderConnectorDot(sk.out)}</div>
      `;
      btn.addEventListener('click', () => useSkill(sk, false));
      els.skillGrid.appendChild(btn);
    });

    // Golden Rotated Diamond Stolen Skill Slot on Right
    els.stolenDock.innerHTML = '';
    if (state.stolenSkills.length === 0) {
      const ph = document.createElement('div');
      ph.className = 'stolen-placeholder';
      ph.innerHTML = '<span>見切<br>奪技</span>';
      els.stolenDock.appendChild(ph);
    } else {
      const sk = state.stolenSkills[0];
      const ready = state.chain.length > 0 && canChainWith(sk);
      const tutAllowed = state.tutorialStep === 0 || state.tutorialStep === 4;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stolen-btn';
      if (state.tutorialStep === 4) btn.classList.add('tut-highlight');
      else if (state.tutorialStep > 0) btn.classList.add('tut-dim');
      btn.disabled = state.phase !== PHASE.PLAYER_TURN || !tutAllowed;
      if (ready && tutAllowed) btn.dataset.combo = 'ready';
      btn.innerHTML = `
        <div class="stolen-inner">
          <span class="stolen-sub">0氣奪技</span>
          <span class="stolen-name">${sk.name}</span>
          <span class="stolen-sub">${Data.CONNECTORS[sk.in].symbol}›${Data.CONNECTORS[sk.out].symbol}</span>
        </div>
      `;
      btn.addEventListener('click', () => useSkill(sk, true, 0));
      els.stolenDock.appendChild(btn);
      if (state.stolenSkills.length > 1) {
        const extra = document.createElement('span');
        extra.className = 'stolen-extra';
        extra.textContent = `+1 (${state.stolenSkills[1].name})`;
        els.stolenDock.appendChild(extra);
      }
    }

    const noApAndNoStolen = state.ap === 0 && state.stolenSkills.length === 0;
    const tutBreatheAllowed = state.tutorialStep === 0;
    els.btnBreathe.disabled = state.phase !== PHASE.PLAYER_TURN || !tutBreatheAllowed;
    els.btnBreathe.classList.toggle('suggest', noApAndNoStolen && state.phase === PHASE.PLAYER_TURN && tutBreatheAllowed);
    els.btnBreathe.classList.toggle('tut-dim', state.tutorialStep > 0);
    els.parryPad.classList.toggle('tut-highlight', state.tutorialStep === 3);

    // Tutorial Spotlight Banner
    if (state.tutorialStep > 0) {
      els.tutBanner.hidden = false;
      els.tutStep.textContent = `實戰教學 ${state.tutorialStep}/4`;
      const msgs = {
        1: '點發光的【一文字斬】！注意你每出一刀，妖怪頭上倒數就會 2 → 1。',
        2: '刀紋接頭發光了！點【疾風牙突】打出連斬，妖怪倒數將歸 0 反擊！',
        3: '白圈縮到與內圈重合時，點右下【見切・一閃】！（回滿 6 氣＋奪走牠的招！）',
        4: '連段還在！點右側發光的【0 氣金色奪技】直接打出三連【奧義一閃】！'
      };
      els.tutText.textContent = msgs[state.tutorialStep] || '';
    } else {
      els.tutBanner.hidden = true;
    }
  }

  // Update loop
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

    state.trauma = Math.max(0, state.trauma - dt * 2.2);
    state.playerSlashTimer = Math.max(0, state.playerSlashTimer - dt);
    state.playerHurtTimer = Math.max(0, state.playerHurtTimer - dt);
    state.clashStarTimer = Math.max(0, state.clashStarTimer - dt);

    if (state.waveParryLockout > 0) {
      state.waveParryLockout = Math.max(0, state.waveParryLockout - dt);
      if (state.waveParryLockout === 0 && state.phase === PHASE.ENEMY_TELEGRAPH) {
        renderAll();
      }
    }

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
      // Knockback physics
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

    if (state.phase === PHASE.ENEMY_TELEGRAPH && state.currentStrike && !state.currentStrike.resolved) {
      const s = state.currentStrike;
      const en = state.enemies[s.enemyIdx];

      if (s.hasFeint && !s.feintDone && !s.inFeint && s.elapsed >= s.feintAt) {
        s.inFeint = true;
        s.feintTimer = s.feintHold;
      }

      if (s.inFeint) {
        s.feintTimer -= dt;
        if (s.feintTimer <= 0) {
          s.inFeint = false;
          s.feintDone = true;
          Audio.playFeintFlash();
        }
      } else {
        s.elapsed += dt;
        const diff = s.totalDur - s.elapsed;
        if (!s.flashed && diff <= s.perfectWindow) {
          s.flashed = true;
          els.parryPad.classList.add('window-hot');
        }
        if (s.elapsed >= s.totalDur + 0.065) {
          const outcome = state.isHoldingGuard ? 'NORMAL' : 'MISS';
          state.isHoldingGuard = false;
          els.parryPad.classList.remove('holding');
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

    if (t.id !== 'bloodmoon') {
      // Minimalist line-art fallback for paper/night
      ctx.fillStyle = t.bg;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.save();
      ctx.strokeStyle = t.muted;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(viewW * 0.5, viewH * 0.25, 42, 0, Math.PI * 2);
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

    // Blood-Moon Graphic Flat Vector Stage (Richer Layered Edition)
    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    sky.addColorStop(0, '#090e1c');
    sky.addColorStop(0.55, '#17233b');
    sky.addColorStop(1, '#311c2f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    // Multi-layered Crimson Blood Moon + Halos (Grand Scale)
    const mx = viewW * 0.5;
    const my = viewH * 0.24;
    const mr = Math.min(viewW, viewH) * 0.25;
    ctx.fillStyle = 'rgba(223, 53, 39, 0.14)';
    ctx.beginPath(); ctx.arc(mx, my, mr * 1.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(223, 53, 39, 0.24)';
    ctx.beginPath(); ctx.arc(mx, my, mr * 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#df3527';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();

    // Silhouetted Cloud Bands Slicing Across Moon
    ctx.fillStyle = '#111a2e';
    ctx.beginPath();
    ctx.ellipse(mx - mr * 0.55, my - mr * 0.15, mr * 0.8, 7, -0.06, 0, Math.PI * 2);
    ctx.ellipse(mx + mr * 0.45, my + mr * 0.35, mr * 0.7, 6, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // 3-Tier Distant Pagoda Silhouette with Warm Window Lights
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

    // Torii Gate with Shimenawa Rope, Paper Shide & Stone Lanterns (Parallax Scroll)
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
    // Shimenawa rope & paper shide
    ctx.strokeStyle = '#1d2536';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx - 30, ty + 24);
    ctx.quadraticCurveTo(tx, ty + 33, tx + 30, ty + 24);
    ctx.stroke();
    ctx.fillStyle = '#f3f5f8';
    ctx.fillRect(tx - 14, ty + 28, 3, 7);
    ctx.fillRect(tx + 11, ty + 28, 3, 7);

    // Glowing Stone Lanterns flanking Torii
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

    // Pine Branch Overhang (Top-left)
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(viewW * 0.38, 0);
    ctx.lineTo(viewW * 0.24, viewH * 0.08);
    ctx.lineTo(viewW * 0.14, viewH * 0.17);
    ctx.lineTo(0, viewH * 0.22);
    ctx.closePath();
    ctx.fill();

    // Low Atmospheric Mist Band
    ctx.fillStyle = 'rgba(139, 155, 176, 0.09)';
    ctx.fillRect(0, viewH * 0.62, viewW, viewH * 0.12);

    // Drifting Fiery Embers
    EMBER_POOL.forEach((e) => {
      ctx.fillStyle = `rgba(245, 166, 35, ${e.alpha})`;
      ctx.fillRect(e.x, e.y, e.size, e.size);
    });

    // Angular Pure-Black Foreground Ground Slope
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

    // Sharp grass tuft
    ctx.beginPath();
    ctx.moveTo(viewW * 0.74, groundY + 4);
    ctx.lineTo(viewW * 0.72, groundY - 12);
    ctx.lineTo(viewW * 0.75, groundY);
    ctx.lineTo(viewW * 0.77, groundY - 16);
    ctx.lineTo(viewW * 0.78, groundY + 4);
    ctx.fill();
  }

  // Dynamic Low-Crouch Graphic Flat-Vector Samurai
  function drawSamurai() {
    const t = theme();
    const isRunning = state.phase === PHASE.RUN_TRANSITION;
    const bob = isRunning ? Math.abs(Math.sin(state.animTime * 14)) * 5 : Math.sin(state.animTime * 2.6) * 1.8;
    const slashOffset = state.playerSlashTimer > 0 ? 52 * (state.playerSlashTimer / 0.24) : 0;
    const hurtShake = state.playerHurtTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
    const isIai = state.phase === PHASE.ENEMY_QUEUE || state.phase === PHASE.ENEMY_TELEGRAPH;

    const x = viewW * 0.21 + slashOffset + hurtShake;
    const groundY = viewH * 0.73;
    const y = groundY - 20 + bob + (isIai ? 3 : 0);

    ctx.save();
    // Small agile character scale (0.76x) anchored at feet
    ctx.translate(x, groundY);
    if (isRunning) ctx.rotate(0.14);
    ctx.scale(0.76, 0.76);
    ctx.translate(-x, -groundY);

    // Defensive Katana Guard Arc while holding guard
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

    // Wide Hakama Legs (Low combat crouch)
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

    // Billowing Tattered Cloak (Left trailing wing)
    const cloakWave = Math.sin(state.animTime * 5) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 22);
    ctx.lineTo(x - 46, y - 16 + cloakWave);
    ctx.lineTo(x - 32, y - 6 + cloakWave);
    ctx.lineTo(x - 42, y + 2 + cloakWave);
    ctx.lineTo(x - 10, y + 2);
    ctx.closePath();
    ctx.fill();

    // Torso & highlight facet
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

    // Red scarf accent trailing in the wind
    ctx.fillStyle = '#df3527';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 20);
    ctx.lineTo(x - 36, y - 22 + cloakWave * 0.8);
    ctx.lineTo(x - 28, y - 15 + cloakWave * 0.8);
    ctx.closePath();
    ctx.fill();

    // Conical Kasa Straw Hat
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 22);
    ctx.lineTo(x + 2, y - 40);
    ctx.lineTo(x + 30, y - 20);
    ctx.closePath();
    ctx.fill();

    // Kasa highlight ribs & chin strap
    ctx.strokeStyle = facetFill;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 40); ctx.lineTo(x - 10, y - 22);
    ctx.moveTo(x + 2, y - 40); ctx.lineTo(x + 14, y - 21);
    ctx.moveTo(x + 4, y - 21); ctx.lineTo(x + 8, y - 14);
    ctx.stroke();

    // Scabbard & Katana (Iai draw pose) + Gold Tsuba Guard
    ctx.strokeStyle = bodyFill;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 32, y + 10);
    ctx.lineTo(x + 14, y - 6);
    ctx.stroke();

    ctx.fillStyle = '#f5a623';
    ctx.fillRect(x + 12, y - 10, 3, 8);

    // Ochre katana hilt
    ctx.strokeStyle = '#d4893b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 6);
    ctx.lineTo(x + 26, y - 11);
    ctx.stroke();

    // Drawn white katana flash when slashing
    if (state.playerSlashTimer > 0) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 24, y - 11);
      ctx.lineTo(x + 68, y - 24);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Vibrant Flat-Shaded Glowing Yokai
  function drawYokaiArt(en, x, y) {
    const hurt = en.hurtTimer > 0;
    ctx.save();

    switch (en.key) {
      case 'lantern': {
        // Glowing mint-cyan lantern spirit
        ctx.fillStyle = hurt ? '#ffffff' : '#8cf2d4';
        ctx.beginPath();
        ctx.ellipse(x, y, 20, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#07090e';
        ctx.fillRect(x - 12, y - 29, 24, 5);
        ctx.fillRect(x - 10, y + 24, 20, 5);
        // Sharp glowing yellow eyes
        ctx.fillStyle = '#ffe047';
        ctx.beginPath();
        ctx.moveTo(x - 12, y - 5); ctx.lineTo(x - 2, y); ctx.lineTo(x - 10, y + 4);
        ctx.moveTo(x + 12, y - 5); ctx.lineTo(x + 2, y); ctx.lineTo(x + 10, y + 4);
        ctx.fill();
        break;
      }
      case 'kasha': {
        // Layered flat-shaded fiery wheel + demon cat
        const spin = state.animTime * 2.4;
        ctx.fillStyle = hurt ? '#ffffff' : '#ff3b1f';
        ctx.beginPath();
        ctx.arc(x, y + 6, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8c1a';
        ctx.beginPath();
        ctx.arc(x, y + 6, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0b1121';
        ctx.beginPath();
        ctx.arc(x, y + 6, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff8c1a';
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const a = spin + (Math.PI * 2 * i) / 6;
          ctx.beginPath();
          ctx.moveTo(x, y + 6);
          ctx.lineTo(x + Math.cos(a) * 18, y + 6 + Math.sin(a) * 18);
          ctx.stroke();
        }
        // Demon cat head perched on top
        ctx.fillStyle = hurt ? '#ffffff' : '#d93829';
        ctx.beginPath();
        ctx.arc(x - 2, y - 22, 14, 0, Math.PI * 2);
        ctx.fill();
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
        ctx.moveTo(x - 14, y + 28);
        ctx.lineTo(x - 6, y - 22);
        ctx.lineTo(x + 10, y - 22);
        ctx.lineTo(x + 16, y + 28);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#8b5cf6';
        ctx.beginPath();
        ctx.arc(x - 2, y - 24, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe047';
        ctx.fillRect(x - 9, y - 26, 5, 3);
        break;
      }
      case 'armored_oni': {
        ctx.fillStyle = hurt ? '#ffffff' : '#4a627a';
        ctx.beginPath();
        ctx.moveTo(x - 22, y + 30);
        ctx.lineTo(x - 18, y - 18);
        ctx.lineTo(x + 20, y - 18);
        ctx.lineTo(x + 24, y + 30);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f5a623';
        ctx.beginPath();
        ctx.moveTo(x - 18, y - 28);
        ctx.lineTo(x, y - 16);
        ctx.lineTo(x + 18, y - 28);
        ctx.lineTo(x, y - 22);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'raiju': {
        ctx.fillStyle = hurt ? '#ffffff' : '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(x - 26, y + 18);
        ctx.lineTo(x - 12, y - 20);
        ctx.lineTo(x + 4, y - 8);
        ctx.lineTo(x + 18, y - 26);
        ctx.lineTo(x + 26, y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffe047';
        ctx.beginPath();
        ctx.arc(x - 10, y - 4, 3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'futakuchi': {
        ctx.fillStyle = hurt ? '#ffffff' : '#a855f7';
        ctx.beginPath();
        ctx.arc(x - 4, y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(x + 12, y - 12, 12, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'tengu': {
        ctx.fillStyle = hurt ? '#ffffff' : '#dc2626';
        ctx.beginPath();
        ctx.moveTo(x + 6, y - 10);
        ctx.lineTo(x + 40, y - 38);
        ctx.lineTo(x + 30, y + 14);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - 2, y - 8, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x - 32, y - 10, 18, 6);
        break;
      }
      case 'shuten':
      default: {
        ctx.fillStyle = hurt ? '#ffffff' : '#b91c1c';
        ctx.beginPath();
        ctx.moveTo(x - 28, y + 36);
        ctx.lineTo(x - 22, y - 26);
        ctx.lineTo(x + 24, y - 26);
        ctx.lineTo(x + 30, y + 36);
        ctx.closePath();
        ctx.fill();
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
    const x = en.x + shakeX + lungeX + en.kbX;
    const y = en.y + bob + en.kbY;
    const groundY = viewH * 0.73;
    const scale = en.isBoss ? 1.05 : 0.78;

    ctx.save();

    if (isTarget && en.alive) {
      ctx.strokeStyle = t.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, groundY + 6, 22, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-x, -y);
    drawYokaiArt(en, x, y);
    ctx.restore();

    if (en.armor) {
      ctx.strokeStyle = t.azure;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, en.isBoss ? 44 : 36, -0.4, Math.PI * 0.9);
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

    const cdY = y - (en.isBoss ? 64 : 48);
    if (en.stunTurns > 0) {
      // Spinning gold stun stars above enemy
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

  function drawTelegraphRing() {
    const s = state.currentStrike;
    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !s || s.resolved) return;
    const en = state.enemies[s.enemyIdx];
    if (!en) return;

    const t = theme();
    const cx = viewW * 0.54;
    const cy = viewH * 0.58;
    const targetR = 30;
    const startR = 114;
    const progress = Math.min(1.08, s.elapsed / s.totalDur);
    const curR = startR - (startR - targetR) * progress;
    const inPerfect = !s.inFeint && (s.totalDur - s.elapsed <= s.perfectWindow);

    ctx.save();
    ctx.lineCap = 'round';

    // Target pure-white concentric ring
    ctx.strokeStyle = inPerfect ? '#ffffff' : 'rgba(255,255,255,0.65)';
    ctx.lineWidth = inPerfect ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, targetR, 0, Math.PI * 2);
    ctx.stroke();

    // Shrinking ring
    const shudder = s.inFeint ? (Math.random() - 0.5) * 6 : 0;
    ctx.strokeStyle = s.inFeint ? t.violet : (inPerfect ? t.accent : t.ring);
    ctx.lineWidth = s.inFeint ? 3.5 : (inPerfect ? 4.5 : 2.5);
    ctx.beginPath();
    ctx.arc(cx + shudder, cy + shudder, Math.max(10, curR), 0, Math.PI * 2);
    ctx.stroke();

    // Radial spark ticks around ring
    if (inPerfect) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (targetR + 6), cy + Math.sin(a) * (targetR + 6));
        ctx.lineTo(cx + Math.cos(a) * (targetR + 14), cy + Math.sin(a) * (targetR + 14));
        ctx.stroke();
      }
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (s.inFeint) {
      ctx.fillStyle = t.violet;
      ctx.font = '700 20px "Noto Serif TC", serif';
      ctx.fillText('偽', cx, cy);
    } else if (inPerfect) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 24px "Noto Serif TC", serif';
      ctx.fillText('！', cx, cy);
    } else if (s.totalHits > 1) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12px sans-serif';
      ctx.fillText(`${s.hitIdx + 1}/${s.totalHits}`, cx, cy);
    }

    ctx.restore();
  }

  function drawVfx() {
    const t = theme();

    if (state.clashStarTimer > 0) {
      const k = state.clashStarTimer / 0.28;
      const cx = viewW * 0.54;
      const cy = viewH * 0.58;
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * k;
      ctx.beginPath();
      ctx.arc(cx, cy, 42 * (1.2 - k * 0.4), 0, Math.PI * 2);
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
      ctx.fillStyle = f.color || t.ink;
      ctx.font = `700 ${f.size}px "Noto Serif TC", serif`;
      ctx.textAlign = 'center';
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
    drawTelegraphRing();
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

  els.btnStart.addEventListener('click', startNewRun);
  els.btnTutorial.addEventListener('click', startTutorial);
  els.btnSkipTut.addEventListener('click', startNewRun);
  els.btnStoryNext.addEventListener('click', () => {
    Audio.unlock();
    Audio.playUiClick();
    els.overlayStory.hidden = true;
  });
  els.btnRestart.addEventListener('click', startNewRun);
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
  renderAll();
  requestAnimationFrame(loop);
})();
