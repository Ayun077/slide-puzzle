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

  const els = {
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
    btnGuide: document.getElementById('btn-guide'),
    btnCloseGuide: document.getElementById('btn-close-guide'),
    btnMute: document.getElementById('btn-mute')
  };

  const ctx = els.canvas.getContext('2d');
  let viewW = 390;
  let viewH = 380;

  // Object pools for particles and slashes
  const PARTICLE_POOL = Array.from({ length: 72 }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0.4, size: 2, color: '#fff'
  }));
  const SLASH_POOL = Array.from({ length: 12 }, () => ({
    active: false, x1: 0, y1: 0, x2: 0, y2: 0, life: 0, maxLife: 0.22, width: 4, color: '#ff5e5b'
  }));
  const FLOAT_POOL = Array.from({ length: 18 }, () => ({
    active: false, x: 0, y: 0, vy: -36, text: '', color: '#fff', size: 16, life: 0, maxLife: 0.85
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
    chain: [], // { name, out, connector }
    enemies: [],
    targetIndex: 0,
    // Parry / Telegraph
    attackQueue: [], // [{ enemyIdx, hitIdx, totalHits }]
    currentStrike: null,
    waveParryTotal: 0,
    waveParryPerfect: 0,
    waveParryLockout: 0, // seconds remaining in anti-spam lockout
    // VFX
    hitstop: 0,
    invertFrames: 0,
    trauma: 0,
    playerSlashTimer: 0,
    playerHurtTimer: 0,
    ougiTimer: 0,
    // Stats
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
    viewH = Math.max(200, Math.floor(rect.height));
    els.canvas.width = Math.floor(viewW * dpr);
    els.canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnParticle(x, y, vx, vy, color, size = 3, maxLife = 0.38) {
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

  function spawnBurst(x, y, color, count = 12, speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const sp = speed * (0.45 + Math.random() * 0.7);
      spawnParticle(x, y, Math.cos(a) * sp, Math.sin(a) * sp, color, 2 + Math.random() * 2.5, 0.28 + Math.random() * 0.22);
    }
  }

  function spawnSlash(x1, y1, x2, y2, color = '#ff5e5b', width = 5, maxLife = 0.2) {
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

  function spawnFloat(x, y, text, color = '#f2ead9', size = 16) {
    for (let i = 0; i < FLOAT_POOL.length; i++) {
      const f = FLOAT_POOL[i];
      if (!f.active) {
        f.active = true;
        f.x = x + (Math.random() - 0.5) * 20;
        f.y = y;
        f.vy = -38;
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
    const count = waveDef.enemies.length;
    state.enemies = waveDef.enemies.map((key, i) => {
      const tpl = Data.ENEMY_TEMPLATES[key];
      const spacing = viewW / (count + 1);
      return {
        ...tpl,
        hp: tpl.maxHp,
        maxHp: tpl.maxHp,
        cd: tpl.cd,
        maxCd: tpl.cd,
        x: spacing * (i + 1),
        y: viewH * (tpl.isBoss ? 0.34 : 0.36),
        vulnerable: false,
        hurtTimer: 0,
        lunge: 0,
        phase2: false,
        alive: true
      };
    });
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

    // Check combo chain continuity
    const chained = state.chain.length === 0 || canChainWith(skill);
    if (!chained) {
      state.chain = [];
    }
    state.chain.push({ name: skill.name, out: skill.out, connector: skill.out });
    const chainLen = state.chain.length;
    if (chainLen > state.stats.maxChain) state.stats.maxChain = chainLen;

    // Damage multiplier & Ougi tier
    let mult = 1;
    let ougiTier = 0;
    if (chainLen === 2) {
      mult = 1.35;
      ougiTier = 2;
    } else if (chainLen === 3) {
      mult = 1.75;
      ougiTier = 3;
    } else if (chainLen >= 4) {
      mult = 2.25;
      ougiTier = 4;
    }
    if (isStolen && hasTalisman('soul_tsuba')) {
      mult *= 1.6;
    }

    const totalBaseDmg = Math.round(skill.dmg * mult);
    const targets = skill.aoe ? getAliveEnemyIndices().map((i) => state.enemies[i]) : [target];

    // Visual & audio feedback
    state.playerSlashTimer = 0.22;
    const connColor = Data.CONNECTORS[skill.out].color;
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
        spawnFloat(viewW * 0.5, viewH * 0.65, '極意奪技！', '#ffe07d', 15);
      }
    } else {
      Audio.playSlash(skill.out);
      state.trauma = Math.min(1, state.trauma + 0.25);
      if (ougiTier === 2) {
        spawnFloat(viewW * 0.5, viewH * 0.56, '連斬！', '#ffe07d', 16);
      }
    }

    // Apply damage and effects
    targets.forEach((en) => {
      let dmg = totalBaseDmg;
      if (skill.armorBreak || ougiTier >= 3 || (ougiTier === 2 && skill.out === 'crimson')) {
        if (en.armor) {
          en.armor = false;
          spawnFloat(en.x, en.y - 46, '破甲！', '#ff8c80', 15);
        }
      }
      if (en.armor) {
        dmg = Math.max(1, Math.round(dmg * 0.5));
      }
      if (en.vulnerable) {
        dmg = Math.round(dmg * 1.5);
        en.vulnerable = false;
      }

      en.hp = Math.max(0, en.hp - dmg);
      en.hurtTimer = 0.22;

      const delayAdd = skill.delayCd + (ougiTier === 2 && skill.out === 'azure' ? 1 : 0) + (ougiTier >= 4 ? 1 : 0);
      if (delayAdd > 0) {
        en.cd += delayAdd;
        spawnFloat(en.x, en.y - 34, `延遲 +${delayAdd}`, '#82cefa', 13);
      }

      for (let h = 0; h < Math.max(1, skill.hits); h++) {
        const ox = (Math.random() - 0.5) * 34;
        const oy = (Math.random() - 0.5) * 24;
        spawnSlash(en.x - 42 + ox, en.y + 30 + oy, en.x + 42 + ox, en.y - 30 + oy, connColor, ougiTier >= 3 ? 7 : 4.5, 0.22);
      }
      spawnBurst(en.x, en.y, connColor, ougiTier >= 3 ? 18 : 10, 190);
      spawnFloat(en.x, en.y - 18, `-${dmg}`, ougiTier >= 3 ? '#ffe07d' : '#f2ead9', ougiTier >= 3 ? 21 : 17);

      // Boss phase 2 trigger
      if (en.isBoss && !en.phase2 && en.hp > 0 && en.hp <= en.maxHp * 0.5) {
        en.phase2 = true;
        en.armor = true;
        en.hits = 3;
        en.ringSpeed = 1.22;
        showOugiBanner('鬼王覺醒', '鬼氣護盾・三連亂斬');
      }

      if (en.hp <= 0) {
        en.alive = false;
        spawnBurst(en.x, en.y, '#d93829', 22, 230);
      }
    });

    // Ougi Tier 3 AoE shockwave on single-target skills
    if (ougiTier >= 3 && !skill.aoe) {
      getAliveEnemyIndices().forEach((i) => {
        const other = state.enemies[i];
        if (other !== target) {
          const splash = Math.round(totalBaseDmg * 0.45);
          other.hp = Math.max(0, other.hp - splash);
          other.hurtTimer = 0.2;
          spawnBurst(other.x, other.y, '#ffe07d', 10, 150);
          spawnFloat(other.x, other.y - 14, `-${splash}`, '#ffe07d', 15);
          if (other.hp <= 0) other.alive = false;
        }
      });
    }

    // Lifesteal
    const healAmt = skill.lifesteal + (ougiTier === 2 && skill.out === 'violet' ? 8 : 0);
    if (healAmt > 0) {
      state.hp = Math.min(state.maxHp, state.hp + healAmt);
      spawnFloat(viewW * 0.5, viewH * 0.72, `+${healAmt} 體`, '#7ef5a6', 15);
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

    // Tick enemy cooldowns and build attack queue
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
      // No enemy attacking this turn
      setTimeout(() => {
        if (state.phase !== PHASE.ENEMY_QUEUE) return;
        state.ap = state.maxAp;
        state.phase = PHASE.PLAYER_TURN;
        renderAll();
      }, 360);
    } else {
      setTimeout(() => startNextTelegraph(), 320);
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
    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !state.currentStrike || state.currentStrike.resolved) {
      return;
    }
    Audio.unlock();

    if (state.waveParryLockout > 0) {
      return;
    }

    const s = state.currentStrike;
    const en = state.enemies[s.enemyIdx];
    const diff = s.totalDur - s.elapsed; // positive = before impact, 0 = exact impact

    // Perfect window: from perfectWindow before impact to 55ms after impact
    if (!s.inFeint && diff <= s.perfectWindow && diff >= -0.055) {
      resolveStrike('PERFECT', en);
      return;
    }

    // Early guard (within 0.34s before impact, and not during feint hold)
    if (!s.inFeint && diff > s.perfectWindow && diff <= 0.34) {
      resolveStrike('NORMAL', en);
      return;
    }

    // Pressed too early / during feint -> anti-spam lockout!
    state.waveParryLockout = 0.24;
    Audio.playParryWhiff();
    spawnFloat(viewW * 0.5, viewH * 0.72, '破綻！', '#ff8c80', 15);
    els.parryPad.classList.add('locked');
    els.parryHint.textContent = '出刀過早・短暫破綻！';
  }

  function resolveStrike(outcome, en) {
    const s = state.currentStrike;
    if (!s || s.resolved) return;
    s.resolved = true;
    en.lunge = 1;

    if (outcome === 'PERFECT') {
      state.waveParryPerfect++;
      state.stats.perfectParries++;
      Audio.playParryPerfect(state.waveParryPerfect);

      // Hitstop + B&W sumi-e inversion + screen shake
      state.hitstop = 0.075;
      state.invertFrames = 2;
      state.trauma = Math.min(1, state.trauma + 0.72);
      state.playerSlashTimer = 0.25;

      spawnSlash(40, viewH * 0.78, viewW - 40, viewH * 0.22, '#ffe07d', 8, 0.26);
      spawnSlash(viewW - 45, viewH * 0.72, 45, viewH * 0.26, '#d93829', 5, 0.22);
      spawnBurst(viewW * 0.5, viewH * 0.54, '#ffe07d', 20, 240);
      spawnFloat(viewW * 0.5, viewH * 0.52, '見切！', '#ffe07d', 24);

      // Refill AP & heal HP
      state.ap = state.maxAp;
      const heal = 6 + (hasTalisman('blood_moon') && state.hp < state.maxHp * 0.4 ? 8 : 0);
      state.hp = Math.min(state.maxHp, state.hp + heal);
      spawnFloat(viewW * 0.5, viewH * 0.68, `氣力全滿 +${heal} 體`, '#7ef5a6', 13);

      // Steal enemy's skill into scabbard (max 2; replace oldest if full)
      if (en.steal) {
        if (state.stolenSkills.length >= 2) {
          state.stolenSkills.shift();
        }
        state.stolenSkills.push({ ...en.steal });
        Audio.playSteal();
        spawnFloat(en.x, en.y - 28, `奪取【${en.steal.name}】`, '#ffe07d', 14);
      }

      // Crimson Seal talisman: 2+ perfect parries in wave -> 25 AoE slash
      if (hasTalisman('crimson_seal') && state.waveParryPerfect === 2) {
        getAliveEnemyIndices().forEach((idx) => {
          const target = state.enemies[idx];
          target.hp = Math.max(0, target.hp - 25);
          target.hurtTimer = 0.22;
          spawnBurst(target.x, target.y, '#d93829', 14, 180);
          spawnFloat(target.x, target.y - 16, '-25 朱印', '#ff8c80', 16);
          if (target.hp <= 0) target.alive = false;
        });
      }
    } else if (outcome === 'NORMAL') {
      Audio.playParryNormal();
      const dmg = Math.max(1, Math.round(en.atk * 0.5));
      state.hp = Math.max(0, state.hp - dmg);
      state.trauma = Math.min(1, state.trauma + 0.3);
      spawnBurst(viewW * 0.5, viewH * 0.64, '#82cefa', 10, 140);
      spawnFloat(viewW * 0.5, viewH * 0.62, `受流 -${dmg}`, '#82cefa', 17);
    } else {
      Audio.playHitPlayer();
      const dmg = en.atk;
      state.hp = Math.max(0, state.hp - dmg);
      state.playerHurtTimer = 0.25;
      state.trauma = Math.min(1, state.trauma + 0.65);
      spawnBurst(viewW * 0.5, viewH * 0.72, '#d93829', 14, 170);
      spawnFloat(viewW * 0.5, viewH * 0.65, `-${dmg}`, '#ff5e5b', 22);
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
    // Full wave perfect parry -> STUN all alive enemies (+1 CD, +50% dmg taken)
    if (state.waveParryTotal > 0 && state.waveParryPerfect === state.waveParryTotal) {
      getAliveEnemyIndices().forEach((idx) => {
        const en = state.enemies[idx];
        en.cd += 1;
        en.vulnerable = true;
        spawnFloat(en.x, en.y - 38, '破勢暈眩！', '#ffe07d', 15);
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

    // 1. Draft a new blade skill (replace weakest/oldest slot or specific slot)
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
        apply: () => {
          state.baseSkills[replaceIdx] = { ...pick };
        }
      });
    }

    // 2. Equip a Talisman
    const poolTal = Data.TALISMANS.filter((t) => !hasTalisman(t.id));
    if (poolTal.length > 0) {
      const tal = poolTal[Math.floor(Math.random() * poolTal.length)];
      choices.push({
        type: '護符刀鐔（被動）',
        name: tal.name,
        detail: tal.desc,
        apply: () => {
          state.talismans.push({ ...tal });
          if (tal.id === 'mushin_saya') {
            state.maxAp = Math.min(4, state.maxAp + 1);
          }
        }
      });
    }

    // 3. Sharpen & Rest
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

    // HP & AP
    const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
    els.hpFill.style.width = `${hpPct}%`;
    els.hpText.textContent = `${state.hp} / ${state.maxHp}`;

    els.apPips.innerHTML = '';
    for (let i = 0; i < state.maxAp; i++) {
      const pip = document.createElement('span');
      pip.className = 'ap-pip' + (i < state.ap ? ' active' : '');
      els.apPips.appendChild(pip);
    }

    // Talismans
    els.talismanStrip.innerHTML = '';
    state.talismans.forEach((t) => {
      const chip = document.createElement('span');
      chip.className = 'talisman-chip';
      chip.textContent = t.short;
      chip.title = `${t.name}：${t.desc}`;
      els.talismanStrip.appendChild(chip);
    });

    // Phase pill & Dock visibility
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
          ? '注意紫閃假動作！等紅閃「！」再點'
          : '抓準光圈重合瞬間點擊！';
      }
    }

    // Combo trail
    if (state.chain.length === 0) {
      els.chainTrail.innerHTML = '<span class="chain-empty">出招起手 → 接同色刀紋觸發奧義</span>';
    } else {
      els.chainTrail.innerHTML = state.chain.map((node, idx) => {
        const c = Data.CONNECTORS[node.out];
        return `${idx > 0 ? '<span class="chain-arrow">›</span>' : ''}<span class="chain-node">${node.name} ${renderConnectorDot(c.id)}</span>`;
      }).join('');
    }

    // Stolen scabbard tray
    els.stolenCount.textContent = `${state.stolenSkills.length}/2`;
    els.stolenSlots.innerHTML = '';
    for (let i = 0; i < 2; i++) {
      const st = state.stolenSkills[i];
      const div = document.createElement('div');
      div.className = 'stolen-slot' + (st ? ' filled' : '');
      div.textContent = st ? `${st.name} (${Data.CONNECTORS[st.in].symbol}→${Data.CONNECTORS[st.out].symbol})` : '見切奪取';
      els.stolenSlots.appendChild(div);
    }

    // Base skill buttons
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
          <span class="conn-pair">${renderConnectorDot(sk.in)}<span>›</span>${renderConnectorDot(sk.out)}</span>
        </div>
        <div class="skill-name">${sk.name}</div>
        <div class="skill-meta">${sk.desc}</div>
      `;
      btn.addEventListener('click', () => useSkill(sk, false));
      els.skillGrid.appendChild(btn);
    });

    // Stolen skill buttons in thumb dock
    els.stolenDock.innerHTML = '';
    for (let i = 0; i < 2; i++) {
      const sk = state.stolenSkills[i];
      if (!sk) {
        const ph = document.createElement('div');
        ph.className = 'stolen-placeholder';
        ph.textContent = '空鞘';
        els.stolenDock.appendChild(ph);
      } else {
        const ready = state.chain.length > 0 && canChainWith(sk);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stolen-btn';
        btn.disabled = state.phase !== PHASE.PLAYER_TURN;
        if (ready) btn.dataset.combo = 'ready';
        btn.innerHTML = `
          <div class="skill-top">
            <span class="skill-ap free">0氣奪</span>
            <span class="conn-pair">${renderConnectorDot(sk.in)}›${renderConnectorDot(sk.out)}</span>
          </div>
          <div class="skill-name" style="font-size:12px;margin:2px 0 0;">${sk.name}</div>
        `;
        btn.addEventListener('click', () => useSkill(sk, true, i));
        els.stolenDock.appendChild(btn);
      }
    }

    const noApAndNoStolen = state.ap === 0 && state.stolenSkills.length === 0;
    els.btnEndTurn.classList.toggle('suggest', noApAndNoStolen && state.phase === PHASE.PLAYER_TURN);
  }

  // Canvas update & draw
  let lastTime = performance.now();

  function update(dt) {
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

    // Update telegraph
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

    // Update pools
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
    // Night sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, '#120f18');
    grad.addColorStop(0.65, '#19141d');
    grad.addColorStop(1, '#0c0b0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Crimson/pale full moon
    ctx.save();
    ctx.fillStyle = 'rgba(242, 234, 217, 0.14)';
    ctx.beginPath();
    ctx.arc(viewW * 0.76, viewH * 0.22, 46, 0, Math.PI * 2);
    ctx.fill();

    // Torii silhouette
    ctx.fillStyle = 'rgba(10, 8, 12, 0.72)';
    ctx.fillRect(viewW * 0.18, viewH * 0.24, 9, viewH * 0.36);
    ctx.fillRect(viewW * 0.82 - 9, viewH * 0.24, 9, viewH * 0.36);
    ctx.fillRect(viewW * 0.12, viewH * 0.24, viewW * 0.76, 8);
    ctx.fillRect(viewW * 0.15, viewH * 0.30, viewW * 0.70, 5);

    // Horizon ground
    ctx.fillStyle = '#0e0c11';
    ctx.fillRect(0, viewH * 0.56, viewW, viewH * 0.44);
    ctx.strokeStyle = 'rgba(242, 234, 217, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, viewH * 0.56);
    ctx.lineTo(viewW, viewH * 0.56);
    ctx.stroke();
    ctx.restore();
  }

  function drawEnemy(en, idx) {
    if (!en.alive) return;
    const isTarget = idx === state.targetIndex;
    const shakeX = en.hurtTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
    const lungeY = en.lunge * 26;
    const x = en.x + shakeX;
    const y = en.y + lungeY;
    const r = en.isBoss ? 40 : 28;

    ctx.save();

    // Target reticle
    if (isTarget) {
      ctx.strokeStyle = '#e6b422';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, y + r + 8, r * 0.85, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body silhouette (ink yokai)
    ctx.fillStyle = en.hurtTimer > 0 ? '#f2ead9' : '#18141f';
    ctx.strokeStyle = en.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Horns / crown for elites & boss
    if (en.hasFeint || en.isBoss) {
      ctx.fillStyle = en.color;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.6, y - r * 0.55);
      ctx.lineTo(x - r * 0.9, y - r * 1.25);
      ctx.lineTo(x - r * 0.25, y - r * 0.85);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + r * 0.6, y - r * 0.55);
      ctx.lineTo(x + r * 0.9, y - r * 1.25);
      ctx.lineTo(x + r * 0.25, y - r * 0.85);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing yokai eyes
    ctx.fillStyle = en.vulnerable ? '#ffe07d' : en.color;
    ctx.beginPath();
    ctx.arc(x - r * 0.32, y - 3, 3.5, 0, Math.PI * 2);
    ctx.arc(x + r * 0.32, y - 3, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Armor badge
    if (en.armor) {
      ctx.fillStyle = '#7da0b8';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('甲', x + r + 10, y - r + 8);
    }

    // Enemy name + HP bar
    const bw = en.isBoss ? 116 : 74;
    const bx = x - bw / 2;
    const by = y + r + 16;
    ctx.fillStyle = '#1b1721';
    ctx.fillRect(bx, by, bw, 7);
    ctx.fillStyle = en.vulnerable ? '#e6b422' : '#d93829';
    ctx.fillRect(bx, by, bw * (en.hp / en.maxHp), 7);
    ctx.strokeStyle = '#3a3242';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, 7);

    ctx.fillStyle = '#f2ead9';
    ctx.font = '700 11px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${en.name} ${en.hp}`, x, by + 20);

    // Cooldown badge above enemy
    const cdY = y - r - 18;
    ctx.fillStyle = en.cd <= 1 ? 'rgba(217, 56, 41, 0.9)' : 'rgba(28, 24, 34, 0.9)';
    ctx.strokeStyle = en.cd <= 1 ? '#ffe07d' : '#564c61';
    ctx.beginPath();
    ctx.arc(x, cdY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2ead9';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(en.cd <= 0 ? '!' : String(en.cd), x, cdY + 0.5);
    ctx.textBaseline = 'alphabetic';

    ctx.restore();
  }

  function drawSamurai() {
    const x = viewW * 0.5 + (state.playerHurtTimer > 0 ? (Math.random() - 0.5) * 10 : 0);
    const y = viewH * 0.78 - (state.playerSlashTimer > 0 ? 18 : 0);

    ctx.save();
    // Samurai cloak silhouette
    ctx.fillStyle = state.playerHurtTimer > 0 ? '#7a1f1a' : '#121017';
    ctx.strokeStyle = '#f2ead9';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 24, y + 26);
    ctx.lineTo(x - 14, y - 10);
    ctx.lineTo(x + 14, y - 10);
    ctx.lineTo(x + 24, y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Kasa straw hat
    ctx.fillStyle = '#241e29';
    ctx.strokeStyle = '#e6b422';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 32, y - 10);
    ctx.lineTo(x, y - 28);
    ctx.lineTo(x + 32, y - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Katana glint
    ctx.strokeStyle = state.playerSlashTimer > 0 ? '#ffe07d' : '#b8b0a4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 22, y + 10);
    ctx.lineTo(x + 28, y - 4);
    ctx.stroke();
    ctx.restore();
  }

  function drawTelegraphRing() {
    const s = state.currentStrike;
    if (state.phase !== PHASE.ENEMY_TELEGRAPH || !s || s.resolved) return;
    const en = state.enemies[s.enemyIdx];
    if (!en) return;

    const cx = viewW * 0.5;
    const cy = viewH * 0.56;
    const targetR = 36;
    const startR = 132;
    const progress = Math.min(1.08, s.elapsed / s.totalDur);
    const curR = startR - (startR - targetR) * progress;
    const inPerfect = !s.inFeint && (s.totalDur - s.elapsed <= s.perfectWindow);

    ctx.save();

    // Connecting line from attacking enemy
    ctx.strokeStyle = s.inFeint ? 'rgba(155, 81, 224, 0.45)' : 'rgba(217, 56, 41, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(en.x, en.y);
    ctx.lineTo(cx, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target ring
    ctx.strokeStyle = inPerfect ? '#ffe07d' : 'rgba(242, 234, 217, 0.5)';
    ctx.lineWidth = inPerfect ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, targetR, 0, Math.PI * 2);
    ctx.stroke();

    // Shrinking ring
    const shudder = s.inFeint ? (Math.random() - 0.5) * 6 : 0;
    ctx.strokeStyle = s.inFeint ? '#9b51e0' : (inPerfect ? '#ff4b3a' : '#f2ead9');
    ctx.lineWidth = s.inFeint ? 4 : (inPerfect ? 5 : 3);
    ctx.beginPath();
    ctx.arc(cx + shudder, cy + shudder, Math.max(12, curR), 0, Math.PI * 2);
    ctx.stroke();

    // Center cue
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (s.inFeint) {
      ctx.fillStyle = '#c48aff';
      ctx.font = '700 20px "Noto Serif TC", serif';
      ctx.fillText('偽', cx, cy);
    } else if (inPerfect) {
      ctx.fillStyle = '#ffe07d';
      ctx.font = '700 26px "Noto Serif TC", serif';
      ctx.fillText('！', cx, cy);
    } else if (s.totalHits > 1) {
      ctx.fillStyle = '#f2ead9';
      ctx.font = '700 13px sans-serif';
      ctx.fillText(`${s.hitIdx + 1}/${s.totalHits}`, cx, cy);
    }

    ctx.restore();
  }

  function drawVfx() {
    // Slashes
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

    // Particles
    for (let i = 0; i < PARTICLE_POOL.length; i++) {
      const p = PARTICLE_POOL[i];
      if (!p.active) continue;
      ctx.save();
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }

    // Floating numbers/calligraphy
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
    ctx.save();
    if (state.trauma > 0) {
      const shake = state.trauma * state.trauma * 10;
      ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
    }

    drawBackground();
    state.enemies.forEach((en, idx) => drawEnemy(en, idx));
    drawSamurai();
    drawTelegraphRing();
    drawVfx();

    if (state.invertFrames > 0) {
      state.invertFrames--;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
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
