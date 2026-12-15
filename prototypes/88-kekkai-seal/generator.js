/**
 * 結界題目生成器（瀏覽器與 Node 共用；需先載入 solver.js）
 *
 * 1. 以妖怪的佔地為種子，隨機長出一塊「邊界恰為單一閉合迴路」的圈內區域。
 * 2. 在圈外擺墨丸、在迴路上選鳥居邊、在非迴路邊選水流邊、挑幾格做狐面假數。
 * 3. 先把所有一般格都填上數字提示，再以隨機順序逐一拿掉；拿掉後仍「不用猜就能推出全盤」才保留拿掉
 *    （推得出來必然唯一解；極少數生不出來時才退回只保證唯一解）。
 *    opts.minDeep 設定難度下限：需要「假設一格再推」才能確定的格數至少這麼多。
 *    keepRatio 控制最後保留多少「可拿掉的提示」，數值越低越難。
 *
 * 只使用傳入的 rng（帶種子），同一個種子永遠產生同一題。
 */
(function (root) {
  'use strict';

  const Solver = root.KekkaiSolver || (typeof require !== 'undefined' ? require('./solver.js') : null);

  const YOKAI_SIZES = {
    chochin: 1, kasa: 1, kappa: 1, wanyudo: 1,
    ameonna: 1, nureonna: 1, zashiki: 1,
    kitsunebi: 1, kudagitsune: 1, nopperabo: 1, jorogumo: 1, rokurokubi: 1, nurikabe: 1, nekomata: 1, kamaitachi: 1,
    yukionna: 2, aoandon: 2, tengu: 2, hannya: 2, raiju: 2, kyorinrin: 2, umibozu: 2, ibaraki: 2,
    tamamo: 3, gashadokuro: 3, shuten: 3, orochi: 3, otakemaru: 3,
    // 沒有妖術的小妖（卷一～卷九補滿用，資料在 tools/new-yokai.js）
    katawa: 1, sodehiki: 1, ittan: 1, azukiarai: 1, kawahime: 1, amefuri: 1, hashihime: 1, kawauso: 1,
    gangi: 1, suiko: 1, hakuzosu: 1, kuzunoha: 1, yako: 1, kiko: 1, osaki: 1, tanukibayashi: 1,
    mamedanuki: 1, kuko: 1, biwabokuboku: 1, kotofurunushi: 1, ungaikyo: 1, bakezori: 1, narikama: 1, mokugyo: 1,
    shirouneri: 1, abumiguchi: 1, setotaisho: 1, akaname: 1, tenjoname: 1, makuragaeshi: 1, yanari: 1, kurabokko: 1,
    keukegen: 1, futakuchi: 1, yamawaro: 1, kodama: 1, yamabiko: 1, satori: 1, ippondatara: 1, yukinko: 1,
    funayurei: 1, isoonna: 1, tomokazuki: 1, ningyo: 1, sazaeoni: 1, umizato: 1, shiranui: 1, honeonna: 1,
    hinoenma: 1, ubume: 1, itsumade: 1, gaki: 1, tesso: 1, onmoraki: 1, kyokotsu: 1, kiyohime: 1,
    inugami: 1, hakutaku: 1, kudan: 1, hihi: 1, okuriinu: 1, baku: 1,
    oboroguruma: 2, mikoshi: 2, mokumokuren: 2, yamauba: 2, shin: 2, ushioni: 2, kasha: 2, tsuchigumo: 2,
    omukade: 2, nue: 2
  };

  function shuffle(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function pick(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function randInt(rng, lo, hi) {
    return lo + Math.floor(rng() * (hi - lo + 1));
  }

  /** 用隨機順序的 BFS 找一條從現有圈內區塊連到另一塊的格子路徑，並把路徑圈進來 */
  function bridgeBlobs(grid, rows, cols, rng) {
    const key = (r, c) => r * cols + c;
    let start = null;
    for (let r = 0; r < rows && !start; r++) for (let c = 0; c < cols; c++) if (grid[r][c]) { start = [r, c]; break; }
    if (!start) return 0;
    // 先找出起點所在的那一塊
    const blob = new Set([key(...start)]);
    const stack = [start];
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
        if (a < 0 || a >= rows || b < 0 || b >= cols || !grid[a][b] || blob.has(key(a, b))) continue;
        blob.add(key(a, b));
        stack.push([a, b]);
      }
    }
    // 從這一塊往外走，碰到別塊的圈內格就停
    const prev = new Map();
    const queue = [];
    for (const k of blob) { prev.set(k, -1); queue.push(k); }
    let hit = -1;
    for (let qi = 0; qi < queue.length && hit < 0; qi++) {
      const k = queue[qi];
      const r = Math.floor(k / cols);
      const c = k % cols;
      for (const [a, b] of shuffle([[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]], rng)) {
        if (a < 0 || a >= rows || b < 0 || b >= cols) continue;
        const nk = key(a, b);
        if (prev.has(nk)) continue;
        prev.set(nk, k);
        if (grid[a][b]) { hit = nk; break; }
        queue.push(nk);
      }
    }
    if (hit < 0) return 0;
    let added = 0;
    for (let k = prev.get(hit); k >= 0 && !blob.has(k); k = prev.get(k)) {
      grid[Math.floor(k / cols)][k % cols] = 1;
      added++;
    }
    return added;
  }

  /** 從妖怪方塊出發長出圈內區域；每次加一格都要保持單一閉合迴路 */
  function growRegion(rows, cols, yokai, targetSize, rng, yokai2) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(0));
    let size = 0;
    for (const y of yokai2 ? [yokai, yokai2] : [yokai]) {
      for (let dr = 0; dr < y.h; dr++) {
        for (let dc = 0; dc < y.w; dc++) {
          grid[y.r + dr][y.c + dc] = 1;
          size++;
        }
      }
    }
    // 妖術：先放入規則要求的格子，之後每長一格都要仍然符合妖術
    const shell = { rows, cols, yokai, yokai2: yokai2 || null };
    const ruleList = Solver.getRuleList(shell);
    for (const { rule, view } of ruleList) {
      const seeds = (rule.presetInside ? rule.presetInside(view) : []).concat(rule.genSeed ? rule.genSeed(view, rng) : []);
      for (const [r, c] of seeds) {
        if (!grid[r][c]) { grid[r][c] = 1; size++; }
      }
    }
    // 雙妖同陣：兩隻妖怪要在同一個結界裡，先用一條路把兩塊接起來
    for (let k = 0; yokai2 && k < 4 && !Solver.isSingleSimpleLoop(grid, rows, cols); k++) {
      const add = bridgeBlobs(grid, rows, cols, rng);
      if (!add) break;
      size += add;
    }
    const getG = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : 0);
    const ruleOk = () => ruleList.every(({ rule, view }) => (rule.growOk ? rule.growOk(view, getG) : rule.bad(view, getG).length === 0));
    if ((ruleList.length || yokai2) && (!Solver.isSingleSimpleLoop(grid, rows, cols) || !ruleOk())) return { grid, size: 0 };
    let stuck = 0;
    // settle 的妖術：長到目標大小後若還沒滿足，再多長幾格補齊
    const settling = () => size < targetSize + 8 && ruleList.some(({ rule, view }) => rule.settle && rule.bad(view, getG).length);
    while ((size < targetSize || settling()) && stuck < 4) {
      const cand = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c]) continue;
          let nb = 0;
          if (r > 0 && grid[r - 1][c]) nb++;
          if (r < rows - 1 && grid[r + 1][c]) nb++;
          if (c > 0 && grid[r][c - 1]) nb++;
          if (c < cols - 1 && grid[r][c + 1]) nb++;
          // 偏好只碰到一格的位置，長出細長彎曲的形狀
          if (nb === 1) cand.push([r, c], [r, c], [r, c]);
          else if (nb === 2) cand.push([r, c]);
        }
      }
      shuffle(cand, rng);
      let added = false;
      for (const [r, c] of cand) {
        grid[r][c] = 1;
        if (Solver.isSingleSimpleLoop(grid, rows, cols) && ruleOk()) {
          size++;
          added = true;
          break;
        }
        grid[r][c] = 0;
      }
      stuck = added ? 0 : stuck + 1;
      if (!added) break;
    }
    return { grid, size };
  }

  /**
   * opts:
   *  rows, cols, yokaiId
   *  cats      墨丸數量
   *  torii     鳥居邊數量
   *  water     水流邊數量
   *  liars     狐面假數數量
   *  links     結緣符／斷緣符組數（同一列或同一行、相距 2～4 格的兩格，以紅繩相連）
   *  fill      圈內面積比例（0~1）
   *  keepRatio 保留多少可拿掉的提示（0 = 拿到最少）
   *  maxNodes  單次求解搜尋上限（超過視為太難，不拿掉那個提示）
   */
  function generatePuzzle(rng, opts) {
    // 先要求「不用猜就能推出來」；極少數情況生不出來才退回只保證唯一解
    return generateInner(rng, opts, true) || generateInner(rng, opts, false);
  }

  function generateInner(rng, opts, requireLogic) {
    const rows = opts.rows;
    const cols = opts.cols;
    const yokaiId = opts.yokaiId;
    const ys = YOKAI_SIZES[yokaiId] || 1;
    const maxNodes = opts.maxNodes || 20000;
    // 難度下限：需要「假設一格再推」的步數至少 minDeep。
    // 會直接送格子的妖術（雨女、雪女……）題目偏簡單，達不到就換一題；全都達不到時取最難的一題。
    const minDeep = requireLogic ? (opts.minDeep || 0) : 0;
    let best = null;
    let bestDeep = -1;

    for (let attempt = 0; attempt < 40; attempt++) {
      // 難度下限最多再試 12 次，避免手機上生題卡太久
      if (best && attempt >= 12) break;
      const yokai = {
        id: yokaiId,
        r: randInt(rng, 0, rows - ys),
        c: randInt(rng, 0, cols - ys),
        w: ys,
        h: ys
      };
      // 雙妖同陣：第二隻放在不與第一隻相鄰（含斜角）的位置
      let yokai2 = null;
      if (opts.yokaiId2) {
        const ys2 = YOKAI_SIZES[opts.yokaiId2] || 1;
        const spots = [];
        for (let r = 0; r <= rows - ys2; r++) {
          for (let c = 0; c <= cols - ys2; c++) {
            const apart = r > yokai.r + ys || r + ys2 < yokai.r || c > yokai.c + ys || c + ys2 < yokai.c;
            if (apart) spots.push([r, c]);
          }
        }
        if (!spots.length) continue;
        const [r2, c2] = pick(spots, rng);
        yokai2 = { id: opts.yokaiId2, r: r2, c: c2, w: ys2, h: ys2 };
      }
      const rule = Solver.getRule({ yokai });
      const shell = { rows, cols, yokai, yokai2 };
      if (rule && rule.placeOk && !rule.placeOk(shell)) continue;
      const ys2Area = yokai2 ? yokai2.w * yokai2.h : 0;
      const target = rule && rule.targetSize
        ? rule.targetSize(shell)
        : Math.max(ys * ys + ys2Area + (yokai2 ? 5 : 3), Math.round(rows * cols * (opts.fill || 0.45)));
      const { grid: sol, size } = growRegion(rows, cols, yokai, target, rng, yokai2);
      if (size < target * 0.8) continue;
      if (Solver.ruleViolations(shell, sol).length) continue;

      const inOne = (y, r, c) => r >= y.r && r < y.r + y.h && c >= y.c && c < y.c + y.w;
      const inYokai = (r, c) => inOne(yokai, r, c) || (yokai2 ? inOne(yokai2, r, c) : false);
      const { H, V } = Solver.extractBoundary(sol, rows, cols);

      // 墨丸：放在圈外，優先貼著圈內的位置（才有阻擋意義）
      const outside = [];
      const outsideNear = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (sol[r][c]) continue;
          outside.push([r, c]);
          const near = (r > 0 && sol[r - 1][c]) || (r < rows - 1 && sol[r + 1][c]) ||
            (c > 0 && sol[r][c - 1]) || (c < cols - 1 && sol[r][c + 1]);
          if (near) outsideNear.push([r, c]);
        }
      }
      if (outside.length < (opts.cats || 0) + 2) continue;
      shuffle(outsideNear, rng);
      shuffle(outside, rng);
      const cats = [];
      const catKey = new Set();
      for (const p of outsideNear.concat(outside)) {
        if (cats.length >= (opts.cats || 0)) break;
        const k = p.join(',');
        if (catKey.has(k)) continue;
        catKey.add(k);
        cats.push(p);
      }

      // 鳥居：迴路上的邊；水流：不在迴路上的邊
      const loopEdges = [];
      const offEdges = [];
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c < cols; c++) (H[r][c] ? loopEdges : offEdges).push({ type: 'h', r, c });
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c <= cols; c++) (V[r][c] ? loopEdges : offEdges).push({ type: 'v', r, c });
      }
      // 水流邊只選盤面內部的邊（盤緣的水流沒有意義）
      const innerOff = offEdges.filter((e) => (e.type === 'h' ? e.r > 0 && e.r < rows : e.c > 0 && e.c < cols));
      shuffle(loopEdges, rng);
      shuffle(innerOff, rng);
      const fixedEdges = loopEdges.slice(0, opts.torii || 0);
      const blockedEdges = innerOff.slice(0, opts.water || 0);

      // 結緣符：紅繩兩端同內同外；斷緣符：一內一外。兩端都不放數字符。
      const links = [];
      const linkKey = new Set();
      const pathKey = new Set();
      if (opts.links) {
        const cand = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            for (const [dr, dc] of [[0, 1], [1, 0]]) {
              for (let d = 2; d <= 4; d++) {
                const r2 = r + dr * d;
                const c2 = c + dc * d;
                if (r2 >= rows || c2 >= cols) continue;
                // 整條繩（含中間經過的格）不碰妖怪；兩端不放在墨丸上
                const path = [];
                for (let k = 0; k <= d; k++) path.push([r + dr * k, c + dc * k]);
                if (path.some(([pr, pc]) => inYokai(pr, pc))) continue;
                if (catKey.has(`${r},${c}`) || catKey.has(`${r2},${c2}`)) continue;
                cand.push({ a: [r, c], b: [r2, c2], path });
              }
            }
          }
        }
        shuffle(cand, rng);
        // 一內一外的組合比較少見，斷緣符優先從這裡挑
        const wantCut = Math.round(opts.links * 0.4);
        const sameSide = (lk) => sol[lk.a[0]][lk.a[1]] === sol[lk.b[0]][lk.b[1]];
        const ordered = cand.filter((lk) => !sameSide(lk)).slice(0, wantCut).concat(cand.filter(sameSide));
        for (const lk of ordered) {
          if (links.length >= opts.links) break;
          // 繩子彼此不交叉、不共用格子
          if (lk.path.some((p) => pathKey.has(p.join(',')))) continue;
          lk.path.forEach((p) => pathKey.add(p.join(',')));
          linkKey.add(lk.a.join(','));
          linkKey.add(lk.b.join(','));
          links.push({ a: lk.a, b: lk.b, same: sameSide(lk) });
        }
      }

      // 妖術的事前準備（例如大天狗的霧）
      if (rule && rule.prepare) rule.prepare(shell, rng);

      // 提示：所有一般格先全填（妖術可限制哪些格能有數字）
      const clues = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (inYokai(r, c) || catKey.has(`${r},${c}`) || linkKey.has(`${r},${c}`)) continue;
          if (Solver.getRuleList(shell).some(({ rule: rl, view }) => rl.clueAllowed && !rl.clueAllowed(view, r, c, sol))) continue;
          clues.push({ r, c, val: Solver.countCellEdges(H, V, r, c) });
        }
      }
      // 狐面假數：顯示一個「不是」實際條數的數字
      shuffle(clues, rng);
      let liarCount = opts.liars || 0;
      if (rule && rule.liarNear) {
        // 玉藻前：保證她身邊有一個狐面假數（排到最前面）
        const touch = (cl) => [[cl.r - 1, cl.c], [cl.r + 1, cl.c], [cl.r, cl.c - 1], [cl.r, cl.c + 1]].some(([a, b]) => inYokai(a, b));
        const k = clues.findIndex(touch);
        if (k > 0) clues.unshift(clues.splice(k, 1)[0]);
        liarCount = Math.max(1, liarCount);
      }
      for (let i = 0; i < Math.min(liarCount, clues.length); i++) {
        const real = clues[i].val;
        const choices = [0, 1, 2, 3].filter((v) => v !== real);
        clues[i] = { r: clues[i].r, c: clues[i].c, val: pick(choices, rng), liar: true };
      }

      const level = {
        rows,
        cols,
        spirits: [],
        cats,
        clues: clues.slice(),
        fixedEdges,
        blockedEdges,
        solution: sol,
        yokai
      };
      if (yokai2) level.yokai2 = yokai2;
      if (links.length) level.links = links;
      if (shell.fogCells) level.fogCells = shell.fogCells;

      const first = Solver.solveLevel(level, 2, { maxNodes: maxNodes * 4 });
      if (!first || first.length !== 1) continue;
      if (requireLogic && !Solver.isDeducible(level)) continue;

      // 逐一拿掉一般數字提示（狐面假數保留，否則第三章的特色會消失）
      const removable = [];
      let current = clues.slice();
      const order = shuffle(clues.filter((c) => !c.liar), rng);
      for (const cl of order) {
        const trial = current.filter((x) => x !== cl);
        level.clues = trial;
        let ok;
        if (requireLogic) {
          // 能一步步推出全盤就必然唯一解，不必再跑完整搜尋
          ok = Solver.isDeducible(level);
        } else {
          const sols = Solver.solveLevel(level, 2, { maxNodes });
          ok = !!(sols && sols.length === 1);
        }
        if (ok) {
          current = trial;
          removable.push(cl);
        }
      }
      // 依 keepRatio 加回一部分被拿掉的提示，降低難度
      const minimal = current.slice();
      const keepN = Math.round(removable.length * (opts.keepRatio || 0));
      if (keepN > 0) {
        const back = removable.slice(0, keepN);
        current = current.concat(back);
      }
      // 提示依位置排序，讓輸出穩定好讀
      const byPos = (a, b) => a.r - b.r || a.c - b.c;
      current.sort(byPos);
      level.clues = current;
      if (!Solver.satisfiesLevel(level, sol)) continue;
      if (minDeep > 0) {
        const deepOf = () => {
          const res = Solver.solveLevel(level, 1, { logicOnly: true });
          return res && res.deducible ? res.deepSteps : -1;
        };
        let deep = deepOf();
        if (deep < minDeep && keepN > 0) {
          // 太簡單：先不加回提示，用最少符紙的版本再量一次
          level.clues = minimal.slice().sort(byPos);
          deep = deepOf();
        }
        if (deep < minDeep) {
          if (deep > bestDeep) { best = Object.assign({}, level, { clues: level.clues.slice() }); bestDeep = deep; }
          continue;
        }
      }
      return level;
    }
    return best;
  }

  /** 可以雙妖同陣的妖怪（排除需要事前準備或固定面積的大妖：天狗、玉藻前） */
  const PAIRABLE = ['chochin', 'kasa', 'kappa', 'wanyudo', 'ameonna', 'nureonna', 'kitsunebi', 'kudagitsune', 'nopperabo', 'yukionna', 'raiju', 'hannya', 'kamaitachi'];

  /** 兩條妖術能否共存（管狐不准圈內有 2×2，碰到 2×2 的妖怪本身就違規） */
  function pairOk(a, b) {
    const big = (id) => (YOKAI_SIZES[id] || 1) >= 2;
    if (a === b) return false;
    if ((a === 'kudagitsune' && big(b)) || (b === 'kudagitsune' && big(a))) return false;
    // 鐮鼬要斜角成對、野箆坊要橫直相等，兩條一起常常長不出題目
    if ([a, b].includes('kamaitachi') && [a, b].includes('nopperabo')) return false;
    return PAIRABLE.includes(a) && PAIRABLE.includes(b);
  }

  /** 隨機挑一組可共存的雙妖 */
  function pickPair(rng) {
    for (let k = 0; k < 50; k++) {
      const a = pick(PAIRABLE, rng);
      const b = pick(PAIRABLE, rng);
      if (pairOk(a, b)) return [a, b];
    }
    return ['chochin', 'kasa'];
  }

  const api = { generatePuzzle, YOKAI_SIZES, PAIRABLE, pairOk, pickPair };
  root.KekkaiGenerator = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
