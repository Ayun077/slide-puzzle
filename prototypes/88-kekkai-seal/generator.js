/**
 * 結界題目生成器（瀏覽器與 Node 共用；需先載入 solver.js）
 *
 * 1. 以妖怪的佔地為種子，隨機長出一塊「邊界恰為單一閉合迴路」的圈內區域。
 * 2. 在圈外擺墨丸、在迴路上選鳥居邊、在非迴路邊選水流邊、挑幾格做狐面假數。
 * 3. 先把所有一般格都填上數字提示，再以隨機順序逐一拿掉；拿掉後仍「不用猜就能推出全盤」才保留拿掉
 *    （推得出來必然唯一解；極少數生不出來時才退回只保證唯一解）。
 *    keepRatio 控制最後保留多少「可拿掉的提示」，數值越低越難。
 *
 * 只使用傳入的 rng（帶種子），同一個種子永遠產生同一題。
 */
(function (root) {
  'use strict';

  const Solver = root.KekkaiSolver || (typeof require !== 'undefined' ? require('./solver.js') : null);

  const YOKAI_SIZES = {
    chochin: 1, kasa: 1, kappa: 1, wanyudo: 1,
    ameonna: 1, nureonna: 1,
    kitsunebi: 1, kudagitsune: 1, nopperabo: 1,
    yukionna: 2, aoandon: 2, tengu: 2, hannya: 2, raiju: 2,
    tamamo: 3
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

  /** 從妖怪方塊出發長出圈內區域；每次加一格都要保持單一閉合迴路 */
  function growRegion(rows, cols, yokai, targetSize, rng) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(0));
    let size = 0;
    for (let dr = 0; dr < yokai.h; dr++) {
      for (let dc = 0; dc < yokai.w; dc++) {
        grid[yokai.r + dr][yokai.c + dc] = 1;
        size++;
      }
    }
    // 妖術：先放入規則要求的格子，之後每長一格都要仍然符合妖術
    const shell = { rows, cols, yokai };
    const rule = Solver.getRule(shell);
    if (rule) {
      const seeds = (rule.presetInside ? rule.presetInside(shell) : []).concat(rule.genSeed ? rule.genSeed(shell, rng) : []);
      for (const [r, c] of seeds) {
        if (!grid[r][c]) { grid[r][c] = 1; size++; }
      }
    }
    const getG = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : 0);
    const ruleOk = () => !rule || (rule.growOk ? rule.growOk(shell, getG) : Solver.ruleViolations(shell, grid).length === 0);
    if (rule && (!Solver.isSingleSimpleLoop(grid, rows, cols) || !ruleOk())) return { grid, size: 0 };
    let stuck = 0;
    while (size < targetSize && stuck < 4) {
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

    for (let attempt = 0; attempt < 40; attempt++) {
      const yokai = {
        id: yokaiId,
        r: randInt(rng, 0, rows - ys),
        c: randInt(rng, 0, cols - ys),
        w: ys,
        h: ys
      };
      const rule = Solver.getRule({ yokai });
      const shell = { rows, cols, yokai };
      const target = rule && rule.targetSize
        ? rule.targetSize(shell)
        : Math.max(ys * ys + 3, Math.round(rows * cols * (opts.fill || 0.45)));
      const { grid: sol, size } = growRegion(rows, cols, yokai, target, rng);
      if (size < target * 0.8) continue;
      if (rule && Solver.ruleViolations(shell, sol).length) continue;

      const inYokai = (r, c) => r >= yokai.r && r < yokai.r + ys && c >= yokai.c && c < yokai.c + ys;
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

      // 妖術的事前準備（例如大天狗的霧）
      if (rule && rule.prepare) rule.prepare(shell, rng);

      // 提示：所有一般格先全填（妖術可限制哪些格能有數字）
      const clues = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (inYokai(r, c) || catKey.has(`${r},${c}`)) continue;
          if (rule && rule.clueAllowed && !rule.clueAllowed(shell, r, c, sol)) continue;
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
      const keepN = Math.round(removable.length * (opts.keepRatio || 0));
      if (keepN > 0) {
        const back = removable.slice(0, keepN);
        current = current.concat(back);
      }
      // 提示依位置排序，讓輸出穩定好讀
      current.sort((a, b) => a.r - b.r || a.c - b.c);
      level.clues = current;
      if (!Solver.satisfiesLevel(level, sol)) continue;
      return level;
    }
    return null;
  }

  const api = { generatePuzzle, YOKAI_SIZES };
  root.KekkaiGenerator = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
