(function (root) {
  'use strict';

  // 每日急件與無盡委託：以日期（或挑戰種子＋夜數）為種子，交給 generator.js 生成全新題目。
  // 生成器保證唯一解；同一個種子在任何裝置上都會產生同一題。
  // transformLevel（旋轉／鏡射）保留給驗證腳本與日後使用。

  const Generator = root.KekkaiGenerator || (typeof require !== 'undefined' ? require('./generator.js') : null);

  /** 由字串產生 32 位元種子（FNV-1a） */
  function hashSeed(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  /** 帶種子的亂數產生器（mulberry32） */
  function createRng(seed) {
    let a = seed >>> 0;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * 對頂點座標做變換。k = 0..7：先依 k>=4 決定是否左右鏡射，再順時針旋轉 (k % 4) 次。
   * 頂點網格大小為 (rows+1) × (cols+1)。
   */
  function makeVertexMap(rows, cols, k) {
    const mirror = k >= 4;
    const turns = k % 4;
    return function mapVertex(vr, vc) {
      let r = vr;
      let c = vc;
      let R = rows;
      let C = cols;
      if (mirror) c = C - c;
      for (let i = 0; i < turns; i++) {
        const nr = c;
        const nc = R - r;
        r = nr;
        c = nc;
        const tmp = R;
        R = C;
        C = tmp;
      }
      return [r, c];
    };
  }

  function transformLevel(level, k) {
    const mapV = makeVertexMap(level.rows, level.cols, k);
    const swap = k % 2 === 1;
    const rows = swap ? level.cols : level.rows;
    const cols = swap ? level.rows : level.cols;

    const mapCell = (r, c) => {
      const a = mapV(r, c);
      const b = mapV(r + 1, c + 1);
      return [Math.min(a[0], b[0]), Math.min(a[1], b[1])];
    };

    const mapEdge = (e) => {
      const a = mapV(e.r, e.c);
      const b = e.type === 'h' ? mapV(e.r, e.c + 1) : mapV(e.r + 1, e.c);
      if (a[0] === b[0]) return { type: 'h', r: a[0], c: Math.min(a[1], b[1]) };
      return { type: 'v', r: Math.min(a[0], b[0]), c: a[1] };
    };

    const solution = Array.from({ length: rows }, () => Array(cols).fill(0));
    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const [nr, nc] = mapCell(r, c);
        solution[nr][nc] = level.solution[r][c];
      }
    }

    const mapYokai = (y) => {
      if (!y) return null;
      const { r, c, w, h } = y;
      const a = mapV(r, c);
      const b = mapV(r + h, c + w);
      return {
        id: y.id,
        r: Math.min(a[0], b[0]),
        c: Math.min(a[1], b[1]),
        w: Math.abs(a[1] - b[1]),
        h: Math.abs(a[0] - b[0])
      };
    };
    const yokai = mapYokai(level.yokai);

    return {
      ...level,
      rows,
      cols,
      spirits: (level.spirits || []).map(([r, c]) => mapCell(r, c)),
      cats: (level.cats || []).map(([r, c]) => mapCell(r, c)),
      clues: (level.clues || []).map((cl) => {
        const [r, c] = mapCell(cl.r, cl.c);
        return { ...cl, r, c };
      }),
      fixedEdges: (level.fixedEdges || []).map(mapEdge),
      blockedEdges: (level.blockedEdges || []).map(mapEdge),
      solution,
      yokai,
      ...(level.yokai2 ? { yokai2: mapYokai(level.yokai2) } : {}),
      ...(level.links ? { links: level.links.map((lk) => ({ ...lk, a: mapCell(lk.a[0], lk.a[1]), b: mapCell(lk.b[0], lk.b[1]) })) } : {}),
      ...(level.fogCells ? { fogCells: level.fogCells.map(([r, c]) => mapCell(r, c)) } : {})
    };
  }

  const DAILY_TITLES = [
    '月台盡頭的回聲', '雨傘店的後門', '廢校的音樂教室', '末班車的吊環', '後山的古井',
    '商店街的鐵捲門', '天橋下的紙箱', '頂樓的曬衣場', '舊公寓的電梯', '河堤的路燈',
    '錢湯的煙囪', '空無一人的平交道', '夜市收攤後', '地下道的海報牆'
  ];
  const DAILY_LORES = [
    '委託機在午夜吐出一張潮濕的紙條，上面只寫了地址與一句「快來」。',
    '附近居民說，那裡每到深夜就會傳來不屬於這個時代的腳步聲。',
    '委託人沒有留下名字，只附上一張拍糊了的照片，照片角落有一隻紅色的眼睛。',
    '墨丸說這次的氣味很新，不是《百鬼錄》裡的老面孔偷溜出來，就是有新的怪談正在成形。'
  ];

  function pickYokai(rng, size) {
    const small = ['chochin', 'kasa', 'kappa', 'wanyudo', 'ameonna', 'nureonna', 'kitsunebi', 'kudagitsune', 'nopperabo'];
    const mid = ['yukionna', 'aoandon', 'tengu', 'hannya', 'raiju'];
    const roll = rng();
    if (size >= 7 && roll < 0.15) return 'tamamo';
    if (size >= 6 && roll < 0.6) return mid[Math.floor(rng() * mid.length)];
    return small[Math.floor(rng() * small.length)];
  }

  // 絡新婦從這天起加入每日急件；之前的日期維持原題目
  const JOROGUMO_DAILY_FROM = '2026-12-07';
  // 轆轤首同一天加入
  const ROKUROKUBI_DAILY_FROM = '2026-12-07';
  // 第四章的塗壁、貓又、經凜々從這天起加入（各自另一條亂數，之前的日期不變）
  const CH4_DAILY_FROM = '2026-12-08';

  // 12 月中補的 23 種妖術：這天起加入每日急件（之前的日期維持原題目）
  const NEW23_DAILY_FROM = '2026-12-17';
  const NEW_SMALL = ['gangi', 'tanukibayashi', 'hakuzosu', 'narikama', 'biwabokuboku', 'ungaikyo', 'tenjoname', 'kurabokko', 'yamawaro',
    'shiranui', 'funayurei', 'gaki', 'ubume', 'kyokotsu', 'inugami', 'hakutaku', 'futakuchi'];
  const NEW_MID = ['shin', 'kasha', 'omukade', 'mikoshi', 'yamauba', 'nue'];
  const SMALL_BOARD_DULL = ['tenjoname', 'mikoshi']; // 在 6×6 上妖術常派不上用場
  /** 這個盤面放得下、妖術也有得想的新妖怪 */
  const fitsBoard = (id, size) => {
    const rule = (root.KekkaiSolver || require('./solver.js')).YOKAI_RULES[id];
    return size >= Math.max(rule.minSize || 0, SMALL_BOARD_DULL.includes(id) ? 7 : 0);
  };

  /** 第四章妖怪：單妖時依序擲骰，塗壁、貓又各約 6%，經凜々（2×2）約 5% */
  function pickCh4(key, current, allowBig) {
    const tries = [['nurikabe', 0.06, false], ['nekomata', 0.06, false], ['kyorinrin', 0.05, true]];
    for (const [id, p, big] of tries) {
      if (big && !allowBig) continue;
      const r = createRng(hashSeed(key + ':' + id));
      if (r() < p) return id;
    }
    return current;
  }

  function describeRules(lv) {
    const parts = [];
    if (lv.yokai2) parts.push('雙妖同陣');
    if ((lv.fixedEdges || []).length) parts.push('鳥居必經');
    if ((lv.blockedEdges || []).length) parts.push('水流禁止');
    if ((lv.clues || []).some((c) => c.liar)) parts.push('狐面說謊');
    if ((lv.links || []).length) parts.push('紅繩結緣');
    return parts.length ? `${lv.rows}×${lv.cols}・${parts.join('・')}` : `${lv.rows}×${lv.cols}・只看數字與墨丸`;
  }

  /** 這一天是哪隻（或哪兩隻）妖怪、盤面多大：只抽籤，很快。rng 接著給 buildDailyLevel 排盤面用 */
  function dailyDraw(dateKey) {
    const rng = createRng(hashSeed(`kekkai-daily-v2:${dateKey}`));
    const size = rng() < 0.6 ? 6 : 7;
    let yokaiId = pickYokai(rng, size);
    // 雙妖同陣：約三分之一的日子。用另一條亂數決定，其他日子的題目維持原樣
    const pairRng = createRng(hashSeed(`kekkai-daily-pair:${dateKey}`));
    let yokaiId2 = null;
    if (pairRng() < 0.35) [yokaiId, yokaiId2] = Generator.pickPair(pairRng);
    // 絡新婦：上線日起約一成的單妖日子由她出場（另一條亂數，不影響其他日子）
    if (!yokaiId2 && dateKey >= JOROGUMO_DAILY_FROM) {
      const spiderRng = createRng(hashSeed(`kekkai-daily-jorogumo:${dateKey}`));
      if (spiderRng() < 0.1) yokaiId = 'jorogumo';
    }
    if (!yokaiId2 && yokaiId !== 'jorogumo' && dateKey >= ROKUROKUBI_DAILY_FROM) {
      const neckRng = createRng(hashSeed(`kekkai-daily-rokurokubi:${dateKey}`));
      if (neckRng() < 0.1) yokaiId = 'rokurokubi';
    }
    if (!yokaiId2 && yokaiId !== 'jorogumo' && yokaiId !== 'rokurokubi' && dateKey >= CH4_DAILY_FROM) {
      yokaiId = pickCh4('kekkai-daily-ch4:' + dateKey, yokaiId, true);
    }
    // 新妖術：單妖的日子有一半由牠們出場
    if (!yokaiId2 && dateKey >= NEW23_DAILY_FROM) {
      const newRng = createRng(hashSeed(`kekkai-daily-new23:${dateKey}`));
      if (newRng() < 0.5) {
        const pool = NEW_SMALL.concat(NEW_MID).filter((id) => fitsBoard(id, size));
        yokaiId = pool[Math.floor(newRng() * pool.length)];
      }
    }
    return { rng, size, yokaiId, yokaiId2 };
  }
  /** 主頁的急件卡只要知道是誰，不用等盤面排好 */
  function dailyYokai(dateKey) {
    const { yokaiId, yokaiId2 } = dailyDraw(dateKey);
    return yokaiId2 ? [yokaiId, yokaiId2] : [yokaiId];
  }

  /**
   * 依日期鍵（YYYY-MM-DD）生成每日急件。回傳 { level }，level.id 為 `daily-YYYYMMDD`。
   * 排盤面要好幾秒，主畫面請走 game.js 的 whenDailyReady()。levels 參數保留以相容舊呼叫，已不再使用。
   */
  function buildDailyLevel(levels, dateKey) {
    const { rng, size, yokaiId, yokaiId2 } = dailyDraw(dateKey);
    // 結緣符：約四成的日子有 1～2 組（同樣用另一條亂數）
    const linkRng = createRng(hashSeed(`kekkai-daily-links:${dateKey}`));
    const links = linkRng() < 0.4 ? 1 + Math.floor(linkRng() * 2) : 0;
    const level = Generator.generatePuzzle(rng, {
      rows: size,
      cols: size,
      yokaiId,
      yokaiId2,
      cats: 2 + Math.floor(rng() * 2),
      torii: 1 + Math.floor(rng() * 2),
      water: 1 + Math.floor(rng() * 2),
      liars: Math.floor(rng() * 3),
      links,
      fill: 0.4 + rng() * 0.1,
      keepRatio: 0.2,
      minDeep: 3
    });
    level.id = `daily-${dateKey.replace(/-/g, '')}`;
    level.chapter = 0;
    level.chapterTitle = '每日急件';
    level.title = DAILY_TITLES[Math.floor(rng() * DAILY_TITLES.length)];
    level.subtitle = describeRules(level);
    level.lore = DAILY_LORES[Math.floor(rng() * DAILY_LORES.length)];
    return { level };
  }

  /** 無盡委託第 stage 夜的盤面設定：越後面盤面越大、規則越多、提示越少 */
  function endlessConfig(stage) {
    const s = Math.max(1, stage);
    const size = s <= 2 ? 5 : s <= 5 ? 6 : 7; // 8×8 生成約 1 秒會卡畫面，最大 7×7，之後靠減少提示加難度
    return {
      rows: size,
      cols: size,
      cats: 1 + Math.min(3, Math.floor(s / 3)),
      torii: s >= 3 ? (s >= 7 ? 2 : 1) : 0,
      water: s >= 5 ? (s >= 9 ? 2 : 1) : 0,
      liars: s >= 8 ? (s >= 12 ? 2 : 1) : 0,
      fill: 0.45,
      keepRatio: Math.max(0, 0.3 - 0.03 * s),
      // 難度下限隨夜數提高；前兩夜是暖身不設限
      minDeep: s <= 2 ? 0 : s <= 5 ? 1 : s <= 9 ? 2 : 3
    };
  }

  /** 生成無盡委託的第 stage 夜。runSeed 是這次挑戰開始時決定的整數種子。 */
  function buildEndlessLevel(runSeed, stage) {
    const rng = createRng(hashSeed(`kekkai-endless:${runSeed}:${stage}`));
    const cfg = endlessConfig(stage);
    cfg.yokaiId = pickYokai(rng, cfg.rows);
    // 雙妖同陣：第 6 夜起出現，第 10 夜起更常見（另一條亂數，不影響其他夜的題目）
    const pairRng = createRng(hashSeed(`kekkai-endless-pair:${runSeed}:${stage}`));
    const pairChance = stage >= 10 ? 0.6 : stage >= 6 ? 0.4 : 0;
    if (pairRng() < pairChance) [cfg.yokaiId, cfg.yokaiId2] = Generator.pickPair(pairRng);
    // 絡新婦：第 3 夜起約一成機率出場（單妖時）
    const spiderRng = createRng(hashSeed(`kekkai-endless-jorogumo:${runSeed}:${stage}`));
    if (!cfg.yokaiId2 && stage >= 3 && spiderRng() < 0.1) cfg.yokaiId = 'jorogumo';
    // 轆轤首：第 3 夜起約一成機率出場（單妖時）
    const neckRng = createRng(hashSeed(`kekkai-endless-rokurokubi:${runSeed}:${stage}`));
    if (!cfg.yokaiId2 && cfg.yokaiId !== 'jorogumo' && stage >= 3 && neckRng() < 0.1) cfg.yokaiId = 'rokurokubi';
    // 第四章妖怪：第 4 夜起（經凜々佔 2×2，要 6×6 以上的第 3 夜後才放）
    if (!cfg.yokaiId2 && cfg.yokaiId !== 'jorogumo' && cfg.yokaiId !== 'rokurokubi' && stage >= 4) {
      cfg.yokaiId = pickCh4('kekkai-endless-ch4:' + runSeed + ':' + stage, cfg.yokaiId, cfg.rows >= 6);
    }
    // 結緣符：第 4 夜起一半機率出現 1 組，第 9 夜起 1～2 組
    const linkRng = createRng(hashSeed(`kekkai-endless-links:${runSeed}:${stage}`));
    if (stage >= 4 && linkRng() < 0.5) cfg.links = stage >= 9 ? 1 + Math.floor(linkRng() * 2) : 1;
    const level = Generator.generatePuzzle(rng, cfg);
    level.id = `endless-${runSeed}-${stage}`;
    level.chapter = 0;
    level.chapterTitle = '夜巡';
    level.title = `第 ${stage} 夜・${DAILY_TITLES[Math.floor(rng() * DAILY_TITLES.length)]}`;
    level.subtitle = describeRules(level);
    level.lore = DAILY_LORES[Math.floor(rng() * DAILY_LORES.length)];
    return level;
  }

  // 夜巡會遇到的妖怪：小的隨時、2×2 的要 6×6 以上；第 9 夜固定由大妖守著
  const NIGHT_SMALL = ['chochin', 'kasa', 'kappa', 'wanyudo', 'ameonna', 'nureonna', 'kitsunebi', 'kudagitsune', 'nopperabo', 'jorogumo', 'rokurokubi', 'nurikabe', 'nekomata', 'zashiki', 'kamaitachi'];
  const NIGHT_MID = ['yukionna', 'tengu', 'hannya', 'raiju', 'kyorinrin', 'umibozu'];
  const NIGHT_BOSS = ['tamamo', 'shuten', 'gashadokuro', 'orochi', 'ibaraki', 'otakemaru'];

  /**
   * 夜巡第 stage 夜。opts：tier 幾更、route 'main'／'easy'／'hard'、roll 換過幾次籤、avoid 這一趟剛遇過的妖怪、
   * pool 妖怪名單版本（2＝含 12 月中補的新妖術；出發時記在存檔裡，進行中的舊夜巡不會換題）。
   * 險路三選一：雙妖同陣、盤面大一圈、符紙更少。
   */
  function buildNightLevel(runSeed, stage, opts = {}) {
    const tier = opts.tier || 1;
    const route = opts.route || 'main';
    const avoid = new Set(opts.avoid || []);
    const more = opts.pool >= 2;
    const allSmall = more ? NIGHT_SMALL.concat(NEW_SMALL) : NIGHT_SMALL;
    const allMid = more ? NIGHT_MID.concat(NEW_MID) : NIGHT_MID;
    const fit = (list, size) => list.filter((id) => !(NEW_SMALL.includes(id) || NEW_MID.includes(id)) || fitsBoard(id, size));
    for (let retry = 0; retry < 12; retry++) {
      const key = `kekkai-night-lv:${runSeed}:${stage}:${route}:${opts.roll || 0}:${tier}${retry ? `:r${retry}` : ''}`;
      const rng = createRng(hashSeed(key));
      const cfg = endlessConfig(stage);
      // 岔路兩邊的妖怪分開抽：同一份名單打散後，平路拿單數、險路拿雙數，不會兩邊都是同一隻
      const sideRng = createRng(hashSeed(`kekkai-night-side:${runSeed}:${stage}:${opts.roll || 0}`));
      const side = new Map(allSmall.concat(allMid).map((id) => [id, sideRng()]).sort((x, y) => x[1] - y[1]).map(([id], i) => [id, i % 2]));
      const pickFrom = (list) => {
        const mine = route === 'main' ? list : list.filter((id) => side.get(id) === (route === 'hard' ? 1 : 0));
        const fresh = (mine.length ? mine : list).filter((id) => !avoid.has(id));
        const pool = fresh.length ? fresh : list;
        return pool[Math.floor(rng() * pool.length)];
      };
      const boss = stage % 9 === 0;
      let hardKind = '';
      if (route === 'easy') {
        cfg.liars = 0;
        cfg.keepRatio += 0.08;
        cfg.minDeep = Math.max(0, cfg.minDeep - 1);
      } else if (route === 'hard') {
        const kinds = ['thin'];
        if (cfg.rows < 7) kinds.push('big');
        if (cfg.rows >= 6) kinds.push('pair', 'pair');
        hardKind = kinds[Math.floor(rng() * kinds.length)];
        if (hardKind === 'big') cfg.rows = cfg.cols = cfg.rows + 1;
        if (hardKind === 'thin') { cfg.keepRatio = 0; cfg.minDeep += 2; }
        cfg.links = 1;
        cfg.liars += 1;
      } else if (stage >= 4 && rng() < 0.5) {
        cfg.links = 1;
      }
      if (tier >= 2) {
        cfg.keepRatio = Math.max(0, cfg.keepRatio - 0.15);
        cfg.minDeep += 1;
      }
      const steep = opts.pool >= 3 ? Math.max(0, tier - 2) : 0; // 三更起每一更再多想一格
      if (boss) {
        cfg.yokaiId = pickFrom(NIGHT_BOSS);
        cfg.cats = Math.min(cfg.cats, 2);
        cfg.keepRatio = 0; // 一整趟的壓軸：符紙最少、最要想
        cfg.minDeep = Math.max(cfg.minDeep, 5);
        cfg.liars = Math.max(cfg.liars, 1);
      } else if (hardKind === 'pair' || (route === 'main' && stage >= 6 && rng() < 0.3)) {
        [cfg.yokaiId, cfg.yokaiId2] = Generator.pickPair(rng);
      } else {
        cfg.yokaiId = pickFrom(fit(cfg.rows >= 6 && rng() < 0.4 ? allMid : allSmall, cfg.rows));
      }
      cfg.minDeep += steep;
      const level = Generator.generatePuzzle(rng, cfg);
      if (!level) continue;
      level.id = `night-${runSeed}-${stage}-${route}-${opts.roll || 0}`;
      level.chapter = 0;
      level.chapterTitle = '夜巡';
      level.hardKind = hardKind;
      level.title = DAILY_TITLES[Math.floor(rng() * DAILY_TITLES.length)];
      level.subtitle = describeRules(level);
      level.lore = DAILY_LORES[Math.floor(rng() * DAILY_LORES.length)];
      return level;
    }
    return buildEndlessLevel(runSeed, stage); // 保險：換了十二次都生不出來就用原本的題目
  }

  /** 依妖怪 ID 產生專屬的百鬼圖鑑封印委託（固定種子、唯一解） */
  function buildCatalogLevel(yokaiId, yMeta, volTitle) {
    const rng = createRng(hashSeed(`kekkai-catalog:${yokaiId}`));
    const ySize = Generator.YOKAI_SIZES[yokaiId] || 1;
    const ruleOfY = (root.KekkaiSolver || require('./solver.js')).YOKAI_RULES[yokaiId];
    const size = Math.max(ySize >= 3 ? 7 : ySize === 2 ? 6 : 5, (ruleOfY && ruleOfY.minSize) || 0); // 有些妖術在小盤上沒得想
    const isGreat = yMeta && yMeta.rank === '大妖';
    const level = Generator.generatePuzzle(rng, {
      rows: size,
      cols: size,
      yokaiId,
      cats: ySize >= 2 ? 2 : 1,
      torii: 1,
      water: isGreat ? 2 : 1,
      liars: isGreat ? 1 : 0,
      fill: 0.45,
      keepRatio: isGreat ? 0.16 : 0.24,
      minDeep: isGreat ? 2 : 1
    });
    level.id = `catalog-${yokaiId}`;
    level.chapter = 0;
    level.chapterTitle = volTitle || '百鬼委託';
    level.title = `百鬼委託・${yMeta ? yMeta.name : yokaiId}`;
    level.subtitle = describeRules(level);
    level.lore = (yMeta && yMeta.lore) || DAILY_LORES[0];
    return level;
  }

  /** 傳回 dateKey 的前一天（YYYY-MM-DD），以本地日期計算 */
  function previousDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d - 1);
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${dt.getFullYear()}-${mm}-${dd}`;
  }

  const api = { hashSeed, createRng, transformLevel, dailyYokai, buildDailyLevel, buildEndlessLevel, buildNightLevel, buildCatalogLevel, endlessConfig, previousDateKey };
  root.KekkaiDaily = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
