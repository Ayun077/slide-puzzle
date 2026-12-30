(function (root) {
  'use strict';

  // 夜巡的規則（不碰畫面）：一趟夜巡的狀態、靈火、夜符、怪事、搭檔本領、報酬、難度階梯。
  // 每三夜一個節奏：第一夜可能有怪事，第二夜是岔路，第三夜點燈（結算、補靈火、挑夜符）。
  // 所有亂數都由「這一趟的種子＋夜數」推出來，同一趟重開遊戲看到的選項不變。

  const Daily = root.KekkaiDaily || (typeof require !== 'undefined' ? require('./daily.js') : null);

  const DAWN = 9;
  const BASE_SPIRIT = 3;
  /** 每一夜的底薪（勾玉）；第 3、6、9 夜是點燈夜 */
  const NIGHT_PAY = [10, 20, 30, 25, 35, 60, 30, 50, 110];
  /** 同一夜當天領過之後，再巡只付兩成 */
  const REPEAT_RATE = 0.2;
  /** 靈火燒盡時帶得回來的比例 */
  const FAIL_KEEP = 0.5;

  // stat：解鎖條件看哪一項累計；沒有 need 就是一開始就有
  const FU = [
    { id: 'tento', name: '添燈', desc: '靈火上限 +1' },
    { id: 'yoku', name: '貪符', desc: '報酬 +100%，靈火上限 −1' },
    { id: 'tameshi', name: '試印', desc: '每夜第一次失敗不扣靈火，報酬 −30%' },
    { id: 'renka', name: '連火', desc: '連兩夜零失誤，靈火 +1' },
    { id: 'mekakushi', name: '閉眼', desc: '沒用天眼通的夜，報酬 +50%' },
    { id: 'kiro', name: '歸途', desc: '靈火燒盡也能帶走全部勾玉' },
    { id: 'karimei', name: '借命', desc: '靈火燒盡時留住 1 盞，只救一次', stat: 'fail', need: 2, how: '夜巡中斷 2 次' },
    { id: 'kewashi', name: '險路', desc: '走險路的報酬再 +100%', stat: 'hard', need: 5, how: '走險路結案 5 夜' },
    { id: 'kaidan', name: '怪談', desc: '怪事一定來，怪事報酬加倍', stat: 'odd', need: 3, how: '怪事夜結案 3 次' },
    { id: 'futago', name: '雙咒', desc: '封住雙妖，靈火 +1', stat: 'pair', need: 3, how: '封住雙妖 3 次' },
    { id: 'zanshoku', name: '殘燭', desc: '只剩 1 盞靈火時，報酬 +150%', stat: 'last', need: 3, how: '只剩 1 盞靈火結案 3 次' },
    { id: 'kanpeki', name: '一筆', desc: '零失誤的夜，報酬 +80%', stat: 'dawn', need: 1, how: '撐到天亮 1 次' }
  ];
  /** 只跟勾玉有關的夜符：逢魔時不給勾玉，拿了等於白挑，不要發 */
  const PAY_FU = ['yoku', 'mekakushi', 'kiro', 'kewashi', 'kaidan', 'zanshoku', 'kanpeki'];
  const FU_BY_ID = Object.fromEntries(FU.map((f) => [f.id, f]));

  const ODD = [
    { id: 'blind', name: '蒙眼夜', desc: '不能用天眼通', pay: 0.5 },
    { id: 'heavy', name: '逆風夜', desc: '失敗一次扣 2 盞靈火', pay: 1 },
    { id: 'incense', name: '線香夜', desc: '香燒完前結案才加報酬', pay: 1 },
    { id: 'dry', name: '斷筆夜', desc: '不能下記號', pay: 0.5 }
  ];
  const ODD_BY_ID = Object.fromEntries(ODD.map((o) => [o.id, o]));

  // 二更起一層一層疊上去
  const TIERS = [
    { n: 1, name: '一更', desc: '照平常的夜巡', pay: 0, prize: 0 },
    { n: 2, name: '二更', desc: '符紙變少', pay: 0.2, prize: 150 },
    { n: 3, name: '三更', desc: '點燈只補 1 盞靈火', pay: 0.4, prize: 250 },
    { n: 4, name: '四更', desc: '怪事一定來', pay: 0.7, prize: 350 },
    { n: 5, name: '五更', desc: '靈火上限 −1', pay: 1, prize: 500 }
  ];

  // 本領：why 決定能不能用（畫面層依狀態判斷）
  const SKILLS = {
    teru: { name: '照路', desc: '點一格塗過的，照出對錯' },
    kazoe: { name: '點數', desc: '說出塗錯了幾格' },
    arau: { name: '洗淨', desc: '洗掉一格塗錯的' },
    tate: { name: '擋刀', desc: '替你擋下一次失敗' },
    hi: { name: '添火', desc: '靈火 +1' },
    fuku: { name: '招財', desc: '這一夜報酬 +50%' },
    me: { name: '開眼', desc: '多一次免費天眼通' },
    kuji: { name: '換籤', desc: '夜符或岔路重抽一次' }
  };

  // 脾氣看卷別：遇到喜歡的夜，報酬 +30%。卷十大妖沒有脾氣，但本領多一次、抽兩成報酬
  const LIKES = {
    1: { id: 'big', name: '喜歡 7×7 的夜' },
    2: { id: 'water', name: '喜歡有水流的夜' },
    3: { id: 'liar', name: '喜歡有狐面的夜' },
    4: { id: 'torii', name: '喜歡有兩座鳥居的夜' },
    5: { id: 'nohint', name: '喜歡不用天眼通的夜' },
    6: { id: 'easy', name: '喜歡走平路' },
    7: { id: 'hard', name: '喜歡走險路' },
    8: { id: 'last', name: '喜歡只剩 1 盞靈火' },
    9: { id: 'clean', name: '喜歡零失誤' }
  };
  const LIKE_PAY = 0.3;
  const BOSS_CUT = 0.2;
  /** 一起點過幾盞燈算混熟（本領多一次） */
  const FAMILIAR = 5;

  // 一百隻妖怪各自的本領，照牠們的故事配
  const SKILL_OF = {};
  const assign = (skill, ids) => ids.split(' ').forEach((id) => { SKILL_OF[id] = skill; });
  assign('teru', 'chochin mikoshi kitsunebi kuko ungaikyo rokurokubi satori ippondatara tomokazuki kudan hannya otakemaru');
  assign('kazoe', 'azukiarai gangi kotofurunushi yanari mokumokuren yamabiko umizato itsumade kyokotsu nue orochi');
  assign('arau', 'ittan ameonna nureonna amefuri shirouneri akaname tenjoname keukegen kamaitachi yukinko umibozu funayurei baku');
  assign('tate', 'nurikabe kappa hashihime suiko mamedanuki kasa abumiguchi setotaisho yukionna ushioni ubume okuriinu omukade gashadokuro ibaraki');
  assign('hi', 'wanyudo aoandon katawa kuzunoha mokugyo yamawaro kodama yamauba ningyo shiranui honeonna kasha kiyohime raiju');
  assign('fuku', 'kawauso osaki tanukibayashi zashiki kurabokko futakuchi hinoenma gaki tesso inugami tamamo shuten');
  assign('me', 'sodehiki kudagitsune kiko biwabokuboku isoonna onmoraki nekomata hakutaku kyorinrin');
  assign('kuji', 'nopperabo oboroguruma kawahime hakuzosu yako bakezori narikama makuragaeshi jorogumo shin sazaeoni hihi tsuchigumo tengu');

  const skillOf = (yokaiId) => SKILLS[SKILL_OF[yokaiId]] ? SKILL_OF[yokaiId] : 'kazoe';

  const rngFor = (run, tag) => Daily.createRng(Daily.hashSeed(`kekkai-night:${run.seed}:${tag}`));
  const phaseOf = (stage) => (stage - 1) % 3; // 0 怪事夜、1 岔路夜、2 點燈夜

  function newRun(seed, opts = {}) {
    const start = opts.start || 1;
    const run = {
      v: 1,
      pool: 3, // 出題版本（見 daily.js 的 buildNightLevel）：2 加了新妖怪、3 是三更起逐更變難
      seed: seed >>> 0,
      stage: start,
      start,
      tier: opts.tier || 1,
      spirit: 0,
      lit: Math.floor((start - 1) / 3),
      pot: 0,
      banked: 0,
      misses: 0,
      ms: 0,
      reviveUsed: false,
      overtime: false,
      unlocked: 0,
      fu: [],
      fuPicks: 0,
      karimeiUsed: false,
      streak: 0,
      partner: opts.partner ? { id: opts.partner.id, boss: !!opts.partner.boss, vol: opts.partner.vol, max: partnerUses(opts.partner), left: partnerUses(opts.partner) } : null,
      helpers: [],
      seen: [],
      rolls: 0,
      phase: 'fu',
      night: null
    };
    run.night = newNight(run);
    run.spirit = maxSpirit(run);
    return run;
  }

  /** 一盞燈之間本領能用幾次 */
  function partnerUses(p) {
    return 1 + (p.boss ? 1 : 0) + ((p.lamps || 0) >= FAMILIAR ? 1 : 0);
  }

  const has = (run, fu) => run.fu.includes(fu);

  function maxSpirit(run) {
    return Math.max(1, BASE_SPIRIT + (has(run, 'tento') ? 1 : 0) - (has(run, 'yoku') ? 1 : 0) - (run.tier >= 5 ? 1 : 0));
  }

  /** 這一夜的狀態；岔路沒選之前 route 是 null */
  function newNight(run) {
    return {
      route: phaseOf(run.stage) === 1 ? null : 'main',
      odd: oddFor(run),
      miss: 0, hints: 0, freeHint: 0, freeUsed: false, guard: false, boost: 0, ms: 0
    };
  }

  function oddFor(run) {
    if (phaseOf(run.stage) !== 0) return null;
    if (run.stage === 1 && run.tier < 4) return null; // 一更到三更的第一夜先暖身
    const rng = rngFor(run, `odd:${run.stage}`);
    const come = rng() < 0.6;
    // 五更只有 2 盞靈火：第一夜不出逆風夜，免得還沒準備就一次失誤整趟結束
    const pool = run.stage === 1 && maxSpirit(run) <= 2 ? ODD.filter((o) => o.id !== 'heavy') : ODD;
    const id = pool[Math.floor(rng() * pool.length)].id;
    return come || run.tier >= 4 || has(run, 'kaidan') ? id : null;
  }

  function fuUnlocked(fu, stats) {
    return !fu.need || (Number(stats[fu.stat]) || 0) >= fu.need;
  }

  /** 三張夜符（還沒帶在身上、已解鎖的） */
  function fuChoices(run, stats) {
    const pool = FU.filter((f) => fuUnlocked(f, stats) && !has(run, f.id) && !(run.overtime && PAY_FU.includes(f.id)));
    const rng = rngFor(run, `fu:${run.fuPicks}:${run.rolls}`);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3).map((f) => f.id);
  }

  function takeFu(run, id) {
    if (!FU_BY_ID[id] || has(run, id)) return false;
    const before = maxSpirit(run);
    run.fu.push(id);
    run.fuPicks += 1;
    const after = maxSpirit(run);
    // 上限變高就多點一盞；變低就把多出來的熄掉
    run.spirit = Math.max(1, Math.min(after, run.spirit + Math.max(0, after - before)));
    if (id === 'kaidan') run.night.odd = oddFor(run);
    return true;
  }

  function incenseMs(size) {
    return (size <= 5 ? 2 : size === 6 ? 4 : 6) * 60000;
  }

  /** 這一夜的條件（給脾氣與報酬判斷） */
  function factsOf(run, level) {
    const n = run.night;
    return {
      big: level.rows >= 7,
      water: (level.blockedEdges || []).length > 0,
      liar: (level.clues || []).some((c) => c.liar),
      torii: (level.fixedEdges || []).length >= 2,
      nohint: n.hints === 0,
      easy: n.route === 'easy',
      hard: n.route === 'hard',
      last: run.spirit === 1,
      clean: n.miss === 0
    };
  }

  /** 報酬倍率的明細：[名稱, 加成]；最後相加再加 1，最低 0.2 */
  function payBonuses(run, level) {
    const n = run.night;
    const f = factsOf(run, level);
    const out = [];
    if (run.tier > 1) out.push([TIERS[run.tier - 1].name, TIERS[run.tier - 1].pay]);
    if (f.hard) out.push(['走險路', 1 + (has(run, 'kewashi') ? 1 : 0)]);
    if (n.odd && (n.odd !== 'incense' || n.ms <= incenseMs(level.rows))) {
      const o = ODD_BY_ID[n.odd];
      out.push([o.name, o.pay * (has(run, 'kaidan') ? 2 : 1)]);
    }
    if (has(run, 'yoku')) out.push(['貪符', 1]);
    if (has(run, 'tameshi')) out.push(['試印', -0.3]);
    if (has(run, 'mekakushi') && f.nohint) out.push(['閉眼', 0.5]);
    if (has(run, 'kanpeki') && f.clean) out.push(['一筆', 0.8]);
    if (has(run, 'zanshoku') && f.last) out.push(['殘燭', 1.5]);
    if (n.boost) out.push(['招財', n.boost]);
    if (run.partner) {
      const like = LIKES[run.partner.vol];
      if (run.partner.boss) out.push(['大妖抽成', -BOSS_CUT]);
      else if (like && f[like.id]) out.push(['搭檔開心', LIKE_PAY]);
    }
    return out;
  }

  /** 這一夜結案能進袋多少。paidToday：今天這一夜領過沒有 */
  function payFor(run, level, paidToday) {
    if (run.overtime || run.stage > DAWN) return 0;
    const base = NIGHT_PAY[run.stage - 1] * (run.start > 1 ? 0.5 : 1) * (paidToday ? REPEAT_RATE : 1);
    const mult = Math.max(0.2, 1 + payBonuses(run, level).reduce((a, [, v]) => a + v, 0));
    return Math.round(base * mult);
  }

  /** 發動失敗。回傳發生了什麼：guard 擋下／free 試印／lost 扣了幾盞／saved 借命救回／dead */
  function castFail(run) {
    const n = run.night;
    if (n.guard) { n.guard = false; return { kind: 'guard' }; }
    n.miss += 1;
    run.misses += 1;
    if (has(run, 'tameshi') && !n.freeUsed) { n.freeUsed = true; return { kind: 'free' }; }
    const lost = Math.min(run.spirit, n.odd === 'heavy' ? 2 : 1);
    run.spirit -= lost;
    if (run.spirit > 0) return { kind: 'lost', lost };
    if (has(run, 'karimei') && !run.karimeiUsed) {
      run.karimeiUsed = true;
      run.spirit = 1;
      return { kind: 'saved' };
    }
    run.phase = 'dead';
    return { kind: 'dead', lost };
  }

  function revive(run) {
    run.reviveUsed = true;
    run.spirit = maxSpirit(run);
    run.phase = 'play';
  }

  /** 靈火燒盡時帶得回來多少 */
  function keptPot(run) {
    return has(run, 'kiro') ? run.pot : Math.floor(run.pot * FAIL_KEEP);
  }

  const heal = (run, n) => {
    const before = run.spirit;
    run.spirit = Math.min(maxSpirit(run), run.spirit + n);
    return run.spirit - before;
  };

  /**
   * 這一夜結案：報酬進袋、夜符回火、點燈補火、零失誤的妖怪跟上來幫忙。
   * extra：點燈夜「一次封好」之類不吃倍率的加成。回傳給畫面用的摘要，stats 是要累加的解鎖紀錄。
   */
  function clearNight(run, level, paidToday, extra = 0) {
    const n = run.night;
    const pair = !!level.yokai2;
    const clean = n.miss === 0;
    const bonuses = payBonuses(run, level);
    const pay = payFor(run, level, paidToday) + (run.overtime || paidToday ? 0 : extra);
    const stats = { last: run.spirit === 1 ? 1 : 0, hard: n.route === 'hard' ? 1 : 0, odd: n.odd ? 1 : 0, pair: pair ? 1 : 0 };
    run.pot += pay;
    run.ms += n.ms;
    run.streak = clean ? run.streak + 1 : 0;
    const healed = [];
    if (has(run, 'renka') && run.streak >= 2) {
      run.streak = 0;
      if (heal(run, 1)) healed.push('連火');
    }
    if (has(run, 'futago') && pair && heal(run, 1)) healed.push('雙咒');
    if (level.yokai) run.seen.push(level.yokai.id);
    let helper = null;
    if (clean && level.yokai && !(run.partner && run.partner.id === level.yokai.id)) {
      helper = level.yokai.id;
      run.helpers = run.helpers.filter((id) => id !== helper).concat(helper).slice(-2);
    }
    let lamp = -1;
    if (phaseOf(run.stage) === 2) {
      if (!run.overtime && run.stage <= DAWN) {
        lamp = run.stage / 3 - 1;
        run.lit = lamp + 1;
      }
      heal(run, run.tier >= 3 ? 1 : 99);
      if (run.partner) run.partner.left = run.partner.max;
    }
    run.phase = lamp === 2 ? 'dawn' : lamp >= 0 ? 'lamp' : run.overtime && phaseOf(run.stage) === 2 ? 'fu' : 'next';
    // 逢魔時的第三夜：直接挑夜符，挑完走下一夜
    if (run.overtime && phaseOf(run.stage) === 2) run.fuNext = true;
    return { pay, bonuses, healed, helper, lamp, clean, pair, stats };
  }

  /** 走進下一夜 */
  function advance(run) {
    run.stage += 1;
    run.rolls = 0;
    run.fuNext = false;
    run.night = newNight(run);
    run.phase = run.night.route ? 'play' : 'fork';
    return run;
  }

  /** 用掉本領：who 是 'partner' 或幫手的妖怪 id。回傳本領 id，不能用回傳 null */
  function spendSkill(run, who) {
    if (who === 'partner') {
      if (!run.partner || run.partner.left <= 0) return null;
      run.partner.left -= 1;
      return skillOf(run.partner.id);
    }
    const i = run.helpers.indexOf(who);
    if (i < 0) return null;
    run.helpers.splice(i, 1);
    return skillOf(who);
  }

  /** 現在有誰能換籤 */
  function rerollWho(run) {
    if (run.partner && run.partner.left > 0 && skillOf(run.partner.id) === 'kuji') return 'partner';
    return run.helpers.find((id) => skillOf(id) === 'kuji') || null;
  }

  function reroll(run) {
    const who = rerollWho(run);
    if (!who) return false;
    spendSkill(run, who);
    run.rolls += 1;
    return true;
  }

  /** 這一夜的題目；route 可指定岔路的哪一邊（還沒選時預覽用） */
  function levelFor(run, route) {
    return Daily.buildNightLevel(run.seed, run.stage, {
      tier: run.tier,
      pool: run.pool || 1,
      route: route || run.night.route || 'main',
      roll: phaseOf(run.stage) === 1 ? (run.night.roll !== undefined ? run.night.roll : run.rolls) : 0,
      avoid: run.seen.slice(-5)
    });
  }

  /** 認一題用的鑰匙：同一把鑰匙一定是同一題 */
  function levelKey(run, route) {
    const roll = phaseOf(run.stage) === 1 ? (run.night.roll !== undefined ? run.night.roll : run.rolls) : 0;
    return [run.seed, run.stage, run.tier, run.pool || 1, route || run.night.route || 'main', roll].join(':');
  }

  /** 接下來會用到的題目 [{ run, route }]：cleared 是正在解的這題，給了就算解完之後的下一夜 */
  function levelsAhead(run, cleared) {
    const c = JSON.parse(JSON.stringify(run));
    if (cleared) {
      if (cleared.yokai) c.seen.push(cleared.yokai.id);
      advance(c);
    } else if (['next', 'lamp', 'dawn'].includes(c.phase) || c.fuNext) {
      advance(c);
    }
    const routes = c.night.route ? [c.night.route] : ['easy', 'hard'];
    return routes.map((route) => ({ run: c, route }));
  }

  function pickRoute(run, route) {
    run.night.route = route;
    run.night.roll = run.rolls;
    run.phase = 'play';
  }

  const api = {
    DAWN, NIGHT_PAY, FU, FU_BY_ID, ODD, ODD_BY_ID, TIERS, SKILLS, SKILL_OF, LIKES, LIKE_PAY, BOSS_CUT, FAMILIAR, REPEAT_RATE,
    skillOf, phaseOf, newRun, partnerUses, has, maxSpirit, fuUnlocked, fuChoices, takeFu, incenseMs, factsOf, payBonuses, payFor,
    castFail, revive, keptPot, heal, clearNight, advance, spendSkill, rerollWho, reroll, levelFor, levelKey, levelsAhead, pickRoute
  };
  root.KekkaiNight = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
