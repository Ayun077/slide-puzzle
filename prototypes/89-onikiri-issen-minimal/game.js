(function () {
  const Data = window.OnikiriData;
  const Audio = window.OnikiriAudio;

  const PHASE = {
    TITLE: 'TITLE',
    PLAYER_TURN: 'PLAYER_TURN',
    PLAYER_ANIM: 'PLAYER_ANIM',
    ENEMY_QUEUE: 'ENEMY_QUEUE',
    ENEMY_TELEGRAPH: 'ENEMY_TELEGRAPH',
    REWARD: 'REWARD',
    VICTORY: 'VICTORY',
    DEFEAT: 'DEFEAT'
  };

  const THEMES = [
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
      flash: 'rgba(255, 255, 255, 0.22)'
    },
    {
      id: 'sketch',
      label: '原畫',
      bg: '#efe6d4',
      ink: '#3b2c22',
      muted: 'rgba(59, 44, 34, 0.24)',
      accent: '#c83728',
      gold: '#b37300',
      azure: '#246894',
      violet: '#72409e',
      flash: 'rgba(59, 44, 34, 0.16)'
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
    btnEndTurn: document.getElementById('btn-end-turn'),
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

  // Object pools for minimalist line-art VFX
  const PARTICLE_POOL = Array.from({ length: 64 }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0.36, size: 2, color: '#d93829'
  }));
  const SLASH_POOL = Array.from({ length: 12 }, () => ({
    active: false, x1: 0, y1: 0, x2: 0, y2: 0, life: 0, maxLife: 0.22, width: 4, color: '#d93829'
  }));
  const FLOAT_POOL = Array.from({ length: 18 }, () => ({
    active: false, x: 0, y: 0, vy: -34, text: '', color: '#1c1a1e', size: 15, life: 0, maxLife: 0.85
  }));
  const WIND_LINES = Array.from({ length: 5 }, (_, i) => ({
    x: i * 90, y: 60 + i * 32, len: 36 + (i % 3) * 18, speed: 24 + i * 6
  }));

  const state = {
    phase: PHASE.TITLE,
    waveIndex: 0,
    hp: 100,
    maxHp: 100,
    ap: 3,
    maxAp: 3,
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
    const groundY = viewH * 0.67;
    state.enemies.forEach((en, i) => {
      if (count === 1) {
        en.x = viewW * 0.76;
        en.y = groundY - (en.isBoss ? 14 : 4);
      } else {
        en.x = viewW * (i === 0 ? 0.67 : 0.85);
        en.y = groundY - (i === 0 ? 2 : 10);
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

  function spawnSlash(x1, y1, x2, y2, color, width = 4, maxLife = 0.22) {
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
    state.waveIndex = 0;
    state.maxHp = 100;
    state.hp = 100;
    state.maxAp = 3;
    state.ap = 3;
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
    loadWave(0);
  }

  function loadWave(idx) {
    state.waveIndex = idx;
    const waveDef = Data.WAVES[idx];
    state.enemies = waveDef.enemies.map((key) => {
      const tpl = Data.ENEMY_TEMPLATES[key];
      return {
        ...tpl,
        hp: tpl.maxHp,
        maxHp: tpl.maxHp,
        cd: tpl.cd,
        maxCd: tpl.cd,
        x: viewW * 0.76,
        y: viewH * 0.65,
        vulnerable: false,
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
        spawnFloat(viewW * 0.48, viewH * 0.46, '連斬！', t.gold, 16);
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
      if (en.vulnerable) {
        dmg = Math.round(dmg * 1.5);
        en.vulnerable = false;
      }

      en.hp = Math.max(0, en.hp - dmg);
      en.hurtTimer = 0.22;

      const delayAdd = skill.delayCd + (ougiTier === 2 && skill.out === 'azure' ? 1 : 0) + (ougiTier >= 4 ? 1 : 0);
      if (delayAdd > 0) {
        en.cd += delayAdd;
        spawnFloat(en.x, en.y - 42, `延遲 +${delayAdd}`, t.azure, 13);
      }

      for (let h = 0; h < Math.max(1, skill.hits); h++) {
        const ox = (Math.random() - 0.5) * 28;
        const oy = (Math.random() - 0.5) * 24;
        spawnSlash(en.x - 46 + ox, en.y + 22 + oy, en.x + 42 + ox, en.y - 34 + oy, connColor, ougiTier >= 3 ? 6 : 3.5, 0.22);
      }
      spawnBurst(en.x, en.y - 12, connColor, ougiTier >= 3 ? 16 : 9, 180);
      spawnFloat(en.x, en.y - 26, `-${dmg}`, ougiTier >= 3 ? t.accent : t.ink, ougiTier >= 3 ? 20 : 16);

      if (en.isBoss && !en.phase2 && en.hp > 0 && en.hp <= en.maxHp * 0.5) {
        en.phase2 = true;
        en.armor = true;
        en.hits = 3;
        en.ringSpeed = 1.22;
        showOugiBanner('鬼王覺醒', '鬼氣護盾・三連亂斬');
      }

      if (en.hp <= 0) {
        en.alive = false;
        spawnBurst(en.x, en.y - 10, t.accent, 20, 220);
      }
    });

    if (ougiTier >= 3 && !skill.aoe) {
      getAliveEnemyIndices().forEach((i) => {
        const other = state.enemies[i];
        if (other !== target) {
          const splash = Math.round(totalBaseDmg * 0.45);
          other.hp = Math.max(0, other.hp - splash);
          other.hurtTimer = 0.2;
          spawnBurst(other.x, other.y - 12, t.gold, 10, 150);
          spawnFloat(other.x, other.y - 22, `-${splash}`, t.accent, 15);
          if (other.hp <= 0) other.alive = false;
        }
      });
    }

    const healAmt = skill.lifesteal + (ougiTier === 2 && skill.out === 'violet' ? 8 : 0);
    if (healAmt > 0) {
      state.hp = Math.min(state.maxHp, state.hp + healAmt);
      spawnFloat(viewW * 0.22, viewH * 0.54, `+${healAmt} 體`, t.azure, 14);
    }

    renderAll();

    setTimeout(() => {
      if (getAliveEnemyIndices().length === 0) {
        onWaveCleared();
        return;
      }
      ensureValidTarget();
      state.phase = PHASE.PLAYER_TURN;
      renderAll();
    }, 240);
  }

  function endPlayerTurn() {
    if (state.phase !== PHASE.PLAYER_TURN) return;
    Audio.unlock();
    Audio.playSheathe();
    state.chain = [];
    state.phase = PHASE.ENEMY_QUEUE;
    state.waveParryTotal = 0;
    state.waveParryPerfect = 0;
    state.waveParryLockout = 0;

    const queue = [];
    state.enemies.forEach((en, idx) => {
      if (!en.alive) return;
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
      setTimeout(() => {
        if (state.phase !== PHASE.ENEMY_QUEUE) return;
        state.ap = state.maxAp;
        state.phase = PHASE.PLAYER_TURN;
        renderAll();
      }, 340);
    } else {
      setTimeout(() => startNextTelegraph(), 300);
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

  function handleParryInput() {
    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !state.currentStrike || state.currentStrike.resolved) return;
    Audio.unlock();
    if (state.waveParryLockout > 0) return;

    const s = state.currentStrike;
    const en = state.enemies[s.enemyIdx];
    const diff = s.totalDur - s.elapsed;

    if (!s.inFeint && diff <= s.perfectWindow && diff >= -0.055) {
      resolveStrike('PERFECT', en);
      return;
    }

    if (!s.inFeint && diff > s.perfectWindow && diff <= 0.34) {
      resolveStrike('NORMAL', en);
      return;
    }

    state.waveParryLockout = 0.24;
    Audio.playParryWhiff();
    spawnFloat(viewW * 0.26, viewH * 0.5, '破綻！', theme().accent, 15);
    els.parryPad.classList.add('locked');
    els.parryHint.textContent = '出刀過早・短暫破綻';
  }

  function resolveStrike(outcome, en) {
    const s = state.currentStrike;
    if (!s || s.resolved) return;
    s.resolved = true;
    en.lunge = 1;
    const t = theme();
    const clashX = viewW * 0.49;
    const clashY = viewH * 0.56;

    if (outcome === 'PERFECT') {
      state.waveParryPerfect++;
      state.stats.perfectParries++;
      Audio.playParryPerfect(state.waveParryPerfect);

      state.hitstop = 0.075;
      state.invertFrames = 2;
      state.trauma = Math.min(1, state.trauma + 0.72);
      state.playerSlashTimer = 0.26;
      state.clashStarTimer = 0.25;

      spawnSlash(viewW * 0.14, viewH * 0.76, viewW * 0.86, viewH * 0.34, t.accent, 6.5, 0.26);
      spawnSlash(viewW * 0.82, viewH * 0.72, viewW * 0.18, viewH * 0.38, t.ink, 3.5, 0.2);
      spawnBurst(clashX, clashY, t.accent, 18, 230);
      spawnFloat(clashX, clashY - 26, '見切！', t.accent, 23);

      state.ap = state.maxAp;
      const heal = 6 + (hasTalisman('blood_moon') && state.hp < state.maxHp * 0.4 ? 8 : 0);
      state.hp = Math.min(state.maxHp, state.hp + heal);
      spawnFloat(viewW * 0.22, viewH * 0.52, `氣滿 +${heal} 體`, t.azure, 13);

      if (en.steal) {
        if (state.stolenSkills.length >= 2) state.stolenSkills.shift();
        state.stolenSkills.push({ ...en.steal });
        Audio.playSteal();
        spawnFloat(en.x, en.y - 46, `奪【${en.steal.name}】`, t.gold, 14);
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
      const dmg = Math.max(1, Math.round(en.atk * 0.5));
      state.hp = Math.max(0, state.hp - dmg);
      state.trauma = Math.min(1, state.trauma + 0.3);
      spawnBurst(clashX, clashY, t.azure, 10, 140);
      spawnFloat(viewW * 0.25, viewH * 0.5, `受流 -${dmg}`, t.azure, 16);
    } else {
      Audio.playHitPlayer();
      const dmg = en.atk;
      state.hp = Math.max(0, state.hp - dmg);
      state.playerHurtTimer = 0.25;
      state.trauma = Math.min(1, state.trauma + 0.65);
      spawnBurst(viewW * 0.22, viewH * 0.62, t.accent, 14, 170);
      spawnFloat(viewW * 0.22, viewH * 0.5, `-${dmg}`, t.accent, 21);
    }

    renderAll();

    setTimeout(() => {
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
        en.cd += 1;
        en.vulnerable = true;
        spawnFloat(en.x, en.y - 52, '破勢暈眩！', t.gold, 15);
      });
    }

    state.currentStrike = null;
    state.ap = state.maxAp;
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
        detail: `${pick.ap} 氣 · ${Data.CONNECTORS[pick.in].symbol}→${Data.CONNECTORS[pick.out].symbol} · ${pick.desc}`,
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
          if (tal.id === 'mushin_saya') state.maxAp = Math.min(4, state.maxAp + 1);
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
      `;
      btn.addEventListener('click', () => {
        Audio.playUiClick();
        c.apply();
        els.overlayReward.hidden = true;
        loadWave(state.waveIndex + 1);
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
      : `止步於第 ${state.waveIndex + 1} 戰（${Data.WAVES[state.waveIndex].actName}）。抓準收縮圈與假動作節奏再戰！`;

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
    return `<span class="conn-dot ${c.id}">${c.symbol}</span>`;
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
    els.phasePill.textContent = isEnemyPhase ? '妖怪襲來・準備見切' : '拔刀回合';
    els.phasePill.classList.toggle('enemy', isEnemyPhase);

    els.playerDock.hidden = isEnemyPhase;
    els.parryPad.hidden = !isEnemyPhase;

    if (isEnemyPhase) {
      const s = state.currentStrike;
      const hot = s && !s.resolved && !s.inFeint && (s.totalDur - s.elapsed <= s.perfectWindow);
      els.parryPad.classList.toggle('window-hot', Boolean(hot));
      els.parryPad.classList.toggle('locked', state.waveParryLockout > 0);
      if (state.waveParryLockout <= 0) {
        els.parryHint.textContent = s && s.hasFeint
          ? '注意紫閃「偽」假動作！等紅閃「！」再點'
          : '抓準光圈重合瞬間點擊';
      }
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

    // Circular minimalist blade skill orbs
    els.skillGrid.innerHTML = '';
    state.baseSkills.forEach((sk) => {
      const ready = state.chain.length > 0 && canChainWith(sk) && state.ap >= sk.ap;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skill-card';
      btn.disabled = state.phase !== PHASE.PLAYER_TURN || state.ap < sk.ap;
      if (ready) btn.dataset.combo = 'ready';
      btn.innerHTML = `
        <div class="skill-top">
          <span class="skill-ap">${sk.ap}氣</span>
          <span class="conn-pair">${renderConnectorDot(sk.in)}›${renderConnectorDot(sk.out)}</span>
        </div>
        <div class="skill-name">${sk.name}</div>
        <div class="skill-meta">${sk.dmg}傷</div>
      `;
      btn.addEventListener('click', () => useSkill(sk, false));
      els.skillGrid.appendChild(btn);
    });

    // Floating stolen skill pills
    els.stolenDock.innerHTML = '';
    for (let i = 0; i < 2; i++) {
      const sk = state.stolenSkills[i];
      if (!sk) {
        const ph = document.createElement('div');
        ph.className = 'stolen-placeholder';
        ph.textContent = '見切奪技槽';
        els.stolenDock.appendChild(ph);
      } else {
        const ready = state.chain.length > 0 && canChainWith(sk);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stolen-btn';
        btn.disabled = state.phase !== PHASE.PLAYER_TURN;
        if (ready) btn.dataset.combo = 'ready';
        btn.innerHTML = `
          <span class="skill-ap free">0氣</span>
          <span>${sk.name}</span>
          <span class="conn-pair">${renderConnectorDot(sk.in)}›${renderConnectorDot(sk.out)}</span>
        `;
        btn.addEventListener('click', () => useSkill(sk, true, i));
        els.stolenDock.appendChild(btn);
      }
    }

    const noApAndNoStolen = state.ap === 0 && state.stolenSkills.length === 0;
    els.btnEndTurn.classList.toggle('suggest', noApAndNoStolen && state.phase === PHASE.PLAYER_TURN);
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

    state.enemies.forEach((en) => {
      en.hurtTimer = Math.max(0, en.hurtTimer - dt);
      en.lunge = Math.max(0, en.lunge - dt * 3.5);
    });

    WIND_LINES.forEach((w) => {
      w.x -= w.speed * dt;
      if (w.x + w.len < 0) {
        w.x = viewW + 20;
      }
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
          resolveStrike('MISS', en);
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

  // Minimalist Line-Art Background
  function drawBackground() {
    const t = theme();
    ctx.fillStyle = t.bg;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Crisp minimalist moon circle
    ctx.strokeStyle = t.muted;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(viewW * 0.52, viewH * 0.25, 42, 0, Math.PI * 2);
    ctx.stroke();

    // Minimalist mountain ridge curves
    const groundY = viewH * 0.72;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(viewW * 0.28, groundY - 68, viewW * 0.62, groundY - 22);
    ctx.quadraticCurveTo(viewW * 0.82, groundY - 52, viewW, groundY - 12);
    ctx.stroke();

    // Subtle drifting wind strokes
    WIND_LINES.forEach((w) => {
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x + w.len, w.y);
      ctx.stroke();
    });

    // Clean ground horizon line
    ctx.strokeStyle = t.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(16, groundY);
    ctx.lineTo(viewW - 16, groundY);
    ctx.stroke();

    ctx.restore();
  }

  // Expressive Side-Profile Line-Art Samurai (Left side facing right)
  function drawSamurai() {
    const t = theme();
    const bob = Math.sin(state.animTime * 2.8) * 2;
    const slashOffset = state.playerSlashTimer > 0 ? 48 * (state.playerSlashTimer / 0.24) : 0;
    const hurtShake = state.playerHurtTimer > 0 ? (Math.random() - 0.5) * 8 : 0;
    const isIai = state.phase === PHASE.ENEMY_QUEUE || state.phase === PHASE.ENEMY_TELEGRAPH;

    const x = viewW * 0.21 + slashOffset + hurtShake;
    const groundY = viewH * 0.72;
    const y = groundY - 28 + bob + (isIai ? 4 : 0);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Afterimage stroke during slash lunge
    if (slashOffset > 6) {
      ctx.strokeStyle = t.muted;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - slashOffset, y - 16);
      ctx.lineTo(x - 10, y - 16);
      ctx.moveTo(x - slashOffset + 8, y + 6);
      ctx.lineTo(x - 6, y + 6);
      ctx.stroke();
    }

    // Shadow line on ground
    ctx.strokeStyle = t.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 18, groundY + 4);
    ctx.lineTo(x + 18, groundY + 4);
    ctx.stroke();

    // Flowing cloak outline
    ctx.fillStyle = t.bg;
    ctx.strokeStyle = state.playerHurtTimer > 0 ? t.accent : t.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - 20, groundY);
    ctx.quadraticCurveTo(x - 14, y - 10, x + 2, y - 14);
    ctx.quadraticCurveTo(x + 16, y - 6, x + 14, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flowing scarf tail
    const scarfWave = Math.sin(state.animTime * 5) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 12);
    ctx.quadraticCurveTo(x - 24, y - 14 + scarfWave, x - 34, y - 6 + scarfWave);
    ctx.stroke();

    // Kasa straw hat (side-profile sweeping arc)
    ctx.fillStyle = t.bg;
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 15);
    ctx.quadraticCurveTo(x, y - 34, x + 26, y - 14);
    ctx.quadraticCurveTo(x, y - 18, x - 24, y - 15);
    ctx.fill();
    ctx.stroke();

    // Glowing eye under hat brim
    ctx.fillStyle = t.accent;
    ctx.beginPath();
    ctx.arc(x + 10, y - 12, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Katana & scabbard (iai crouch vs ready vs slash)
    ctx.strokeStyle = state.playerSlashTimer > 0 ? t.accent : t.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (state.playerSlashTimer > 0) {
      ctx.moveTo(x - 4, y + 2);
      ctx.lineTo(x + 42, y - 12);
    } else if (isIai) {
      ctx.moveTo(x - 24, y + 10);
      ctx.lineTo(x + 18, y + 2);
    } else {
      ctx.moveTo(x - 18, y + 12);
      ctx.lineTo(x + 26, y - 6);
    }
    ctx.stroke();

    ctx.restore();
  }

  // Bespoke Minimalist Line-Art Yokai Silhouettes (Right side facing left)
  function drawYokaiArt(en, x, y, t) {
    const strokeCol = en.hurtTimer > 0 ? t.accent : t.ink;
    ctx.strokeStyle = strokeCol;
    ctx.fillStyle = t.bg;
    ctx.lineWidth = 2.1;

    switch (en.key) {
      case 'lantern': {
        // Floating paper lantern with ribs & single flame
        ctx.beginPath();
        ctx.ellipse(x, y, 20, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Ribs
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - 18, y - 9); ctx.lineTo(x + 18, y - 9);
        ctx.moveTo(x - 18, y + 9); ctx.lineTo(x + 18, y + 9);
        ctx.stroke();
        // Cheeky grin & eye
        ctx.strokeStyle = t.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x - 5, y - 2, 3, 0, Math.PI * 2);
        ctx.moveTo(x - 10, y + 8); ctx.quadraticCurveTo(x - 2, y + 14, x + 6, y + 7);
        ctx.stroke();
        break;
      }
      case 'hone_onna': {
        // Tall slender silhouette with flowing hair strokes & mask
        ctx.beginPath();
        ctx.moveTo(x - 14, y + 30);
        ctx.quadraticCurveTo(x - 8, y - 16, x, y - 28);
        ctx.quadraticCurveTo(x + 12, y - 14, x + 16, y + 30);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - 2, y - 22, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = t.accent;
        ctx.beginPath();
        ctx.moveTo(x - 32, y + 2); ctx.lineTo(x - 10, y - 4);
        ctx.stroke();
        break;
      }
      case 'kasha': {
        // Spinning spoke wheel + fierce cat-demon head + flame arcs
        const spin = state.animTime * 2.2;
        ctx.beginPath();
        ctx.arc(x + 4, y + 4, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = spin + (Math.PI * 2 * i) / 6;
          ctx.beginPath();
          ctx.moveTo(x + 4, y + 4);
          ctx.lineTo(x + 4 + Math.cos(a) * 24, y + 4 + Math.sin(a) * 24);
          ctx.stroke();
        }
        // Flame arcs
        ctx.strokeStyle = t.accent;
        ctx.beginPath();
        ctx.arc(x + 4, y + 4, 30, Math.PI * 0.9, Math.PI * 1.65);
        ctx.stroke();
        // Demon ears & eye
        ctx.strokeStyle = strokeCol;
        ctx.beginPath();
        ctx.moveTo(x - 14, y - 18); ctx.lineTo(x - 22, y - 34); ctx.lineTo(x - 6, y - 24);
        ctx.stroke();
        ctx.fillStyle = t.accent;
        ctx.beginPath();
        ctx.arc(x - 10, y - 12, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'armored_oni': {
        // Horned kabuto helmet + broad shoulder lines + odachi
        ctx.beginPath();
        ctx.moveTo(x - 20, y + 30);
        ctx.lineTo(x - 16, y - 14);
        ctx.lineTo(x + 18, y - 14);
        ctx.lineTo(x + 22, y + 30);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Crescent kabuto crest
        ctx.strokeStyle = t.gold;
        ctx.beginPath();
        ctx.moveTo(x - 16, y - 24);
        ctx.quadraticCurveTo(x, y - 14, x + 16, y - 24);
        ctx.stroke();
        // Vertical odachi
        ctx.strokeStyle = strokeCol;
        ctx.beginPath();
        ctx.moveTo(x - 24, y + 26); ctx.lineTo(x - 24, y - 34);
        ctx.stroke();
        break;
      }
      case 'raiju': {
        // Crouched jagged lightning beast
        ctx.beginPath();
        ctx.moveTo(x - 26, y + 18);
        ctx.lineTo(x - 14, y - 14);
        ctx.lineTo(x - 2, y - 6);
        ctx.lineTo(x + 12, y - 22);
        ctx.lineTo(x + 24, y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = t.azure;
        ctx.beginPath();
        ctx.moveTo(x - 22, y - 20); ctx.lineTo(x - 8, y - 28); ctx.lineTo(x - 14, y - 36);
        ctx.stroke();
        break;
      }
      case 'futakuchi': {
        // Twin-faced mask strokes
        ctx.beginPath();
        ctx.arc(x - 6, y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + 12, y - 10, 14, -Math.PI * 0.6, Math.PI * 0.6);
        ctx.stroke();
        ctx.fillStyle = t.accent;
        ctx.beginPath();
        ctx.arc(x - 12, y - 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'tengu': {
        // Winged silhouette + long tengu nose line
        ctx.beginPath();
        ctx.moveTo(x + 8, y - 12);
        ctx.quadraticCurveTo(x + 38, y - 42, x + 30, y + 8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - 2, y - 8, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Long nose pointing left
        ctx.strokeStyle = t.accent;
        ctx.beginPath();
        ctx.moveTo(x - 16, y - 8); ctx.lineTo(x - 32, y - 5);
        ctx.stroke();
        break;
      }
      case 'shuten':
      default: {
        // Towering Oni Lord with twin horns & geometric aura
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x - 28, y + 36);
        ctx.lineTo(x - 22, y - 24);
        ctx.lineTo(x + 24, y - 24);
        ctx.lineTo(x + 30, y + 36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Twin towering horns
        ctx.strokeStyle = t.accent;
        ctx.beginPath();
        ctx.moveTo(x - 14, y - 24); ctx.lineTo(x - 28, y - 54);
        ctx.moveTo(x + 14, y - 24); ctx.lineTo(x + 28, y - 54);
        ctx.stroke();
        // Glowing eyes
        ctx.fillStyle = t.accent;
        ctx.beginPath();
        ctx.arc(x - 10, y - 10, 3, 0, Math.PI * 2);
        ctx.arc(x + 4, y - 10, 3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
  }

  function drawEnemy(en, idx) {
    if (!en.alive) return;
    const t = theme();
    const isTarget = idx === state.targetIndex;
    const bob = Math.sin(state.animTime * 2.4 + idx * 1.4) * 2.5;
    const shakeX = en.hurtTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
    const lungeX = -en.lunge * 44;
    const x = en.x + shakeX + lungeX;
    const y = en.y + bob;
    const groundY = viewH * 0.72;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Minimalist ground shadow & target indicator
    ctx.strokeStyle = isTarget ? t.accent : t.muted;
    ctx.lineWidth = isTarget ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x - 22, groundY + 4);
    ctx.lineTo(x + 22, groundY + 4);
    ctx.stroke();

    drawYokaiArt(en, x, y, t);

    // Armor hex badge
    if (en.armor) {
      ctx.strokeStyle = t.azure;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, en.isBoss ? 42 : 34, -0.4, Math.PI * 0.9);
      ctx.stroke();
    }

    // Minimalist HP line + Name below ground
    const bw = en.isBoss ? 86 : 58;
    const bx = x - bw / 2;
    const by = groundY + 12;
    ctx.fillStyle = t.muted;
    ctx.fillRect(bx, by, bw, 3);
    ctx.fillStyle = en.vulnerable ? t.gold : t.accent;
    ctx.fillRect(bx, by, bw * (en.hp / en.maxHp), 3);

    ctx.fillStyle = t.ink;
    ctx.font = '700 11px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${en.name} ${en.hp}`, x, by + 15);

    // Cooldown ring badge above enemy
    const cdY = y - (en.isBoss ? 62 : 46);
    ctx.fillStyle = t.bg;
    ctx.strokeStyle = en.cd <= 1 ? t.accent : t.ink;
    ctx.lineWidth = en.cd <= 1 ? 2 : 1.4;
    ctx.beginPath();
    ctx.arc(x, cdY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = en.cd <= 1 ? t.accent : t.ink;
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(en.cd <= 0 ? '!' : String(en.cd), x, cdY + 0.5);
    ctx.textBaseline = 'alphabetic';

    ctx.restore();
  }

  function drawTelegraphRing() {
    const s = state.currentStrike;
    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !s || s.resolved) return;
    const en = state.enemies[s.enemyIdx];
    if (!en) return;

    const t = theme();
    const cx = viewW * 0.49;
    const cy = viewH * 0.56;
    const targetR = 32;
    const startR = 118;
    const progress = Math.min(1.08, s.elapsed / s.totalDur);
    const curR = startR - (startR - targetR) * progress;
    const inPerfect = !s.inFeint && (s.totalDur - s.elapsed <= s.perfectWindow);

    ctx.save();
    ctx.lineCap = 'round';

    // Crisp horizontal tension line connecting enemy and samurai
    ctx.strokeStyle = s.inFeint ? t.violet : t.muted;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(viewW * 0.23, viewH * 0.6);
    ctx.lineTo(en.x - 16, en.y - 6);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target ring
    ctx.strokeStyle = inPerfect ? t.accent : t.muted;
    ctx.lineWidth = inPerfect ? 3.2 : 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, targetR, 0, Math.PI * 2);
    ctx.stroke();

    // Shrinking ring
    const shudder = s.inFeint ? (Math.random() - 0.5) * 6 : 0;
    ctx.strokeStyle = s.inFeint ? t.violet : (inPerfect ? t.accent : t.ink);
    ctx.lineWidth = s.inFeint ? 3.2 : (inPerfect ? 4 : 2.2);
    ctx.beginPath();
    ctx.arc(cx + shudder, cy + shudder, Math.max(10, curR), 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (s.inFeint) {
      ctx.fillStyle = t.violet;
      ctx.font = '700 20px "Noto Serif TC", serif';
      ctx.fillText('偽', cx, cy);
    } else if (inPerfect) {
      ctx.fillStyle = t.accent;
      ctx.font = '700 26px "Noto Serif TC", serif';
      ctx.fillText('！', cx, cy);
    } else if (s.totalHits > 1) {
      ctx.fillStyle = t.ink;
      ctx.font = '700 12px sans-serif';
      ctx.fillText(`${s.hitIdx + 1}/${s.totalHits}`, cx, cy);
    }

    ctx.restore();
  }

  function drawVfx() {
    const t = theme();

    // Parry clash 4-point star
    if (state.clashStarTimer > 0) {
      const k = state.clashStarTimer / 0.25;
      const cx = viewW * 0.49;
      const cy = viewH * 0.56;
      const r = 46 * k;
      ctx.save();
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 2.4 * k;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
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
      ctx.fillStyle = f.color;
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

  // Event bindings
  els.btnStart.addEventListener('click', startNewRun);
  els.btnRestart.addEventListener('click', startNewRun);
  els.btnEndTurn.addEventListener('click', endPlayerTurn);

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
    handleParryInput();
  });

  els.canvas.addEventListener('pointerdown', (e) => {
    if (state.phase === PHASE.ENEMY_TELEGRAPH) {
      e.preventDefault();
      handleParryInput();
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
