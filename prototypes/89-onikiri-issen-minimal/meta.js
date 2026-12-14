(function () {
  const STORAGE_KEY = 'onikiri_meta_v1';
  const Data = window.OnikiriData;

  const STEP_POOL_1 = [
    { name: '一文字斬', ap: 1, dmg: 15, hits: 1, aoe: false, armorBreak: false, lifesteal: 0, delayCd: 0 },
    { name: '兜割初式', ap: 1, dmg: 17, hits: 1, aoe: false, armorBreak: true, lifesteal: 0, delayCd: 0 },
    { name: '燕返', ap: 1, dmg: 14, hits: 2, aoe: false, armorBreak: false, lifesteal: 0, delayCd: 0 },
    { name: '櫻吹雪', ap: 1, dmg: 14, hits: 1, aoe: false, armorBreak: false, lifesteal: 3, delayCd: 0 }
  ];

  const STEP_POOL_2 = [
    { name: '疾風牙突', ap: 1, dmg: 19, hits: 2, aoe: false, armorBreak: false, lifesteal: 0, delayCd: 0 },
    { name: '斷鋼橫掃', ap: 2, dmg: 24, hits: 1, aoe: true, armorBreak: false, lifesteal: 0, delayCd: 0 },
    { name: '雙牙亂舞', ap: 1, dmg: 20, hits: 3, aoe: false, armorBreak: false, lifesteal: 0, delayCd: 0 },
    { name: '紫電二連', ap: 1, dmg: 20, hits: 2, aoe: false, armorBreak: false, lifesteal: 0, delayCd: 1 }
  ];

  const STEP_POOL_3 = [
    { name: '奧義・血月一閃', ap: 2, dmg: 34, hits: 1, aoe: true, armorBreak: true, lifesteal: 4, delayCd: 0 },
    { name: '極・碎甲震地', ap: 2, dmg: 40, hits: 1, aoe: true, armorBreak: true, lifesteal: 0, delayCd: 1 },
    { name: '奧義・嵐影千斬', ap: 1, dmg: 29, hits: 4, aoe: true, armorBreak: false, lifesteal: 0, delayCd: 0 },
    { name: '奧義・血櫻散華', ap: 2, dmg: 32, hits: 2, aoe: true, armorBreak: true, lifesteal: 8, delayCd: 0 }
  ];

  const NAME_PREFIX = ['緋月', '蒼雷', '無銘', '鬼哭', '修羅', '銀閃', '夜叉', '斷鋼'];
  const NAME_SUFFIX = ['鬼切', '太刀', '妖刀', '居合刃', '村正', '雷切'];

  const SHIGOTO_DEFS = [
    { id: 'vitality', name: '呼吸吐納', maxLv: 5, durSec: 30, desc: '每級起手體力上限 +15' },
    { id: 'mikiri', name: '見切心眼', maxLv: 5, durSec: 40, desc: '每級「！！」見切寬度 +18ms' },
    { id: 'spirit', name: '無心聚氣', maxLv: 3, durSec: 50, desc: '每級起手氣力上限 +1' },
    { id: 'soul', name: '奪魂秘術', maxLv: 5, durSec: 45, desc: '每級奪技奧義傷害 +15%' }
  ];

  function uid() {
    return 'w_' + Math.random().toString(36).slice(2, 9);
  }

  function makeStarterWeapon(tpl, idOverride, slotCount) {
    return {
      uid: idOverride,
      id: tpl.id,
      name: tpl.name,
      rarity: '業物',
      styleDesc: tpl.styleDesc,
      synergy: false,
      steps: tpl.steps.map((s) => ({ ...s })),
      slots: Array.from({ length: slotCount }, () => null)
    };
  }

  function defaultState() {
    const w1 = makeStarterWeapon(Data.WEAPONS[0], 'starter_main', 3);
    const w2 = makeStarterWeapon(Data.WEAPONS[1], 'starter_sub', 3);
    return {
      soulCrystals: 45,
      inventory: [w1, w2],
      mainWeaponUid: w1.uid,
      subWeaponUid: w2.uid,
      shigoto: {
        levels: { vitality: 0, mikiri: 0, spirit: 0, soul: 0 },
        activeJob: null // { id, endAt }
      },
      codex: {
        unlocked: [],
        claimed: []
      },
      dojoBestStreak: 0
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.inventory) || parsed.inventory.length < 2) {
        return defaultState();
      }
      return parsed;
    } catch {
      return defaultState();
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  function getWeaponByUid(id) {
    return state.inventory.find((w) => w.uid === id) || state.inventory[0];
  }

  function getEquippedMain() {
    return getWeaponByUid(state.mainWeaponUid);
  }

  function getEquippedSub() {
    return getWeaponByUid(state.subWeaponUid);
  }

  function getWeaponSlotStats(w) {
    let bonusDmg = w.synergy ? 4 : 0;
    let miracleCount = 0;
    (w.slots || []).forEach((s) => {
      if (s === 'success') bonusDmg += 2;
      else if (s === 'great') bonusDmg += 5;
      else if (s === 'miracle') {
        bonusDmg += 9;
        miracleCount++;
      }
    });
    return { bonusDmg, miracleCount };
  }

  function getBonuses() {
    const lvs = state.shigoto.levels || {};
    const unlockedCount = (state.codex.unlocked || []).length;
    return {
      bonusHp: (lvs.vitality || 0) * 15,
      bonusFlashSec: (lvs.mikiri || 0) * 0.018,
      bonusAp: lvs.spirit || 0,
      stolenMult: 1 + (lvs.soul || 0) * 0.15,
      codexTalisman: unlockedCount >= 4,
      codexStartSteal: unlockedCount >= 8
    };
  }

  function rollChestWeapon(actCleared = 1) {
    const roll = Math.random();
    let rarity = '良業物';
    let slotCount = 3;
    if (roll > 0.84 || actCleared >= 3) {
      rarity = '最上大業物';
      slotCount = 5;
    } else if (roll > 0.48) {
      rarity = '大業物';
      slotCount = 4;
    }

    const s1 = { ...STEP_POOL_1[Math.floor(Math.random() * STEP_POOL_1.length)] };
    const s2 = { ...STEP_POOL_2[Math.floor(Math.random() * STEP_POOL_2.length)] };
    const s3 = { ...STEP_POOL_3[Math.floor(Math.random() * STEP_POOL_3.length)] };
    const synergy = Math.random() < 0.45;
    if (synergy) {
      s3.dmg += 5;
    }

    const name = `${NAME_PREFIX[Math.floor(Math.random() * NAME_PREFIX.length)]}・${NAME_SUFFIX[Math.floor(Math.random() * NAME_SUFFIX.length)]}`;
    const weapon = {
      uid: uid(),
      id: 'loot_' + Date.now().toString(36),
      name,
      rarity,
      styleDesc: synergy ? '★奧義共鳴（全段 +4 傷・3段強化）' : `${s1.name} › ${s2.name} › ${s3.name}`,
      synergy,
      steps: [s1, s2, s3],
      slots: Array.from({ length: slotCount }, () => null)
    };
    state.inventory.unshift(weapon);
    if (state.inventory.length > 24) {
      // Keep equipped weapons safe; trim oldest unequipped
      const idx = state.inventory.findIndex((w, i) => i > 15 && w.uid !== state.mainWeaponUid && w.uid !== state.subWeaponUid);
      if (idx !== -1) state.inventory.splice(idx, 1);
    }
    save();
    return weapon;
  }

  function engraveSlot(weaponUid) {
    const w = getWeaponByUid(weaponUid);
    if (!w) return { ok: false, msg: '找不到刀劍' };
    const emptyIdx = w.slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return { ok: false, msg: '銘刻槽已滿！可洗槽重鑄' };
    if (state.soulCrystals < 15) return { ok: false, msg: '鬼火魂晶不足（需 15）' };

    state.soulCrystals -= 15;
    const r = Math.random();
    let result = 'success';
    let label = '成功（白・+2傷）';
    if (r >= 0.9) {
      result = 'miracle';
      label = '奇蹟！！（朱紅・+9傷＋奧義回氣）';
    } else if (r >= 0.6) {
      result = 'great';
      label = '大成功！（金・+5傷）';
    }
    w.slots[emptyIdx] = result;
    save();
    return { ok: true, result, label };
  }

  function reforgeSlots(weaponUid) {
    const w = getWeaponByUid(weaponUid);
    if (!w) return { ok: false, msg: '找不到刀劍' };
    if (state.soulCrystals < 25) return { ok: false, msg: '鬼火魂晶不足（需 25）' };
    state.soulCrystals -= 25;
    w.slots = w.slots.map(() => null);
    save();
    return { ok: true, msg: '已洗淨銘刻槽，可重新銘刻！' };
  }

  function salvageWeapon(weaponUid) {
    if (weaponUid === state.mainWeaponUid || weaponUid === state.subWeaponUid) {
      return { ok: false, msg: '裝備中的刀劍無法分解' };
    }
    const idx = state.inventory.findIndex((w) => w.uid === weaponUid);
    if (idx === -1) return { ok: false, msg: '找不到刀劍' };
    const w = state.inventory[idx];
    const gain = w.rarity === '最上大業物' ? 28 : (w.rarity === '大業物' ? 18 : 12);
    state.inventory.splice(idx, 1);
    state.soulCrystals += gain;
    save();
    return { ok: true, gain };
  }

  function equipWeapon(weaponUid, slot) {
    const w = getWeaponByUid(weaponUid);
    if (!w) return;
    if (slot === 'main') {
      if (state.subWeaponUid === w.uid) {
        state.subWeaponUid = state.mainWeaponUid;
      }
      state.mainWeaponUid = w.uid;
    } else {
      if (state.mainWeaponUid === w.uid) {
        state.mainWeaponUid = state.subWeaponUid;
      }
      state.subWeaponUid = w.uid;
    }
    save();
  }

  function startJob(jobId) {
    if (state.shigoto.activeJob) return { ok: false, msg: '已有修行進行中' };
    const def = SHIGOTO_DEFS.find((d) => d.id === jobId);
    if (!def) return { ok: false, msg: '未知項目' };
    const curLv = state.shigoto.levels[jobId] || 0;
    if (curLv >= def.maxLv) return { ok: false, msg: '已修煉至滿級' };
    state.shigoto.activeJob = {
      id: jobId,
      endAt: Date.now() + def.durSec * 1000
    };
    save();
    return { ok: true };
  }

  function claimJob() {
    const job = state.shigoto.activeJob;
    if (!job || Date.now() < job.endAt) return { ok: false };
    state.shigoto.levels[job.id] = (state.shigoto.levels[job.id] || 0) + 1;
    state.shigoto.activeJob = null;
    save();
    return { ok: true, id: job.id, lv: state.shigoto.levels[job.id] };
  }

  function unlockCodex(enemyKey) {
    if (!enemyKey) return false;
    if (state.codex.unlocked.includes(enemyKey)) return false;
    state.codex.unlocked.push(enemyKey);
    save();
    return true;
  }

  function claimCodex(enemyKey) {
    if (!state.codex.unlocked.includes(enemyKey)) return 0;
    if (state.codex.claimed.includes(enemyKey)) return 0;
    state.codex.claimed.push(enemyKey);
    state.soulCrystals += 30;
    save();
    return 30;
  }

  function addCrystals(amount) {
    state.soulCrystals += Math.max(0, amount);
    save();
  }

  function recordDojoStreak(streak) {
    if (streak > (state.dojoBestStreak || 0)) {
      state.dojoBestStreak = streak;
      save();
    }
  }

  window.OnikiriMeta = {
    SHIGOTO_DEFS,
    getState: () => state,
    getBonuses,
    getEquippedMain,
    getEquippedSub,
    getWeaponSlotStats,
    rollChestWeapon,
    engraveSlot,
    reforgeSlots,
    salvageWeapon,
    equipWeapon,
    startJob,
    claimJob,
    unlockCodex,
    claimCodex,
    addCrystals,
    recordDojoStreak
  };
})();
