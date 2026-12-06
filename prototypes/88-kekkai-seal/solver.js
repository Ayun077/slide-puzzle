/**
 * 結界求解器（瀏覽器與 Node 共用）
 *
 * 盤面：grid[r][c] = 1（圈內）/ 0（圈外）。盤面外一律視為 0。
 * 一個盤面是合法結界 ⇔ 圈內非空、圈內四連通、圈外（含盤外）四連通、沒有對角相觸（2×2 交叉）。
 * 這與「邊界恰為單一簡單閉合迴路」等價。
 *
 * solveLevel 以回溯搜尋，每放一格只檢查附近的限制，並以連通性剪枝；
 * 用來驗證唯一解，也供 generator.js 在拿掉提示時檢查。
 */
(function (root) {
  'use strict';

  function extractBoundary(grid, rows, cols) {
    const H = Array.from({ length: rows + 1 }, () => Array(cols).fill(false));
    const V = Array.from({ length: rows }, () => Array(cols + 1).fill(false));
    const get = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : 0);
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c < cols; c++) H[r][c] = get(r - 1, c) !== get(r, c);
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c <= cols; c++) V[r][c] = get(r, c - 1) !== get(r, c);
    }
    return { H, V };
  }

  function countCellEdges(H, V, r, c) {
    return (H[r][c] ? 1 : 0) + (H[r + 1][c] ? 1 : 0) + (V[r][c] ? 1 : 0) + (V[r][c + 1] ? 1 : 0);
  }

  /** 邊界是否為單一簡單閉合迴路（每個頂點度數 0 或 2，且只有一個連通塊） */
  function isSingleSimpleLoop(grid, rows, cols) {
    const { H, V } = extractBoundary(grid, rows, cols);
    const adj = new Map();
    let total = 0;
    const add = (a, b) => {
      total++;
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push(b);
      adj.get(b).push(a);
    };
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c < cols; c++) if (H[r][c]) add(`${r},${c}`, `${r},${c + 1}`);
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c <= cols; c++) if (V[r][c]) add(`${r},${c}`, `${r + 1},${c}`);
    }
    if (total === 0) return false;
    for (const n of adj.values()) if (n.length !== 2) return false;
    const start = adj.keys().next().value;
    const seen = new Set([start]);
    const q = [start];
    for (let i = 0; i < q.length; i++) {
      for (const n of adj.get(q[i])) {
        if (!seen.has(n)) { seen.add(n); q.push(n); }
      }
    }
    return seen.size === adj.size;
  }

  // =========================================================
  // 妖術：每隻妖怪自帶的額外規則（盤面以 0/1 表示，-1 為尚未決定）
  // =========================================================
  function yokaiCells(level) {
    const out = [];
    const { r, c, w, h } = level.yokai;
    for (let dr = 0; dr < h; dr++) for (let dc = 0; dc < w; dc++) out.push([r + dr, c + dc]);
    return out;
  }

  /** 妖怪方塊上下左右緊鄰、且在盤面內的格子 */
  function yokaiNeighbors(level) {
    const { rows, cols } = level;
    const { r, c, w, h } = level.yokai;
    const out = [];
    for (let dc = 0; dc < w; dc++) {
      if (r - 1 >= 0) out.push([r - 1, c + dc]);
      if (r + h < rows) out.push([r + h, c + dc]);
    }
    for (let dr = 0; dr < h; dr++) {
      if (c - 1 >= 0) out.push([r + dr, c - 1]);
      if (c + w < cols) out.push([r + dr, c + w]);
    }
    return out;
  }

  /** 一排值（0/1/-1）中，已確定的 1 之間夾著 0 就不可能連成一段 */
  function runBroken(vals) {
    let seenOne = false;
    let gapAfterOne = false;
    for (const v of vals) {
      if (v === 1) {
        if (gapAfterOne) return true;
        seenOne = true;
      } else if (v === 0 && seenOne) {
        gapAfterOne = true;
      }
    }
    return false;
  }

  /** 妖怪方塊斜對角（四個角外側）的格子 */
  function yokaiDiagonals(level) {
    const { rows, cols } = level;
    const { r, c, w, h } = level.yokai;
    return [[r - 1, c - 1], [r - 1, c + w], [r + h, c - 1], [r + h, c + w]]
      .filter(([a, b]) => a >= 0 && a < rows && b >= 0 && b < cols);
  }

  function allCells(level) {
    const out = [];
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) out.push([r, c]);
    return out;
  }

  function isYokaiCell(level, r, c) {
    const y = level.yokai;
    return r >= y.r && r < y.r + y.h && c >= y.c && c < y.c + y.w;
  }

  /** 般若的「死巷」：鄰格在圈內，且除了般若以外的鄰居全在圈外（被紅線圍三邊） */
  function grudgeState(level, get, r, c) {
    const v = get(r, c);
    if (v === 0) return 'no';
    let open = v === -1;
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (isYokaiCell(level, nr, nc)) continue;
      const u = get(nr, nc);
      if (u === 1) return 'no';
      if (u === -1) open = true;
    }
    return open ? 'maybe' : 'yes';
  }

  /** 2×2 全在圈內的方塊（管狐） */
  function fatBlocks(level, get) {
    const out = [];
    for (let r = 0; r + 1 < level.rows; r++) {
      for (let c = 0; c + 1 < level.cols; c++) {
        if (get(r, c) === 1 && get(r + 1, c) === 1 && get(r, c + 1) === 1 && get(r + 1, c + 1) === 1) {
          out.push([r, c], [r + 1, c], [r, c + 1], [r + 1, c + 1]);
        }
      }
    }
    return out;
  }

  const TAMAMO_TAILS = 9;

  /** 1×1 妖怪的上下左右（含盤外，盤外視為圈外） */
  function crossOf(level) {
    const { r, c } = level.yokai;
    return { up: [r - 1, c], down: [r + 1, c], left: [r, c - 1], right: [r, c + 1] };
  }
  const inBoard = (level, [r, c]) => r >= 0 && r < level.rows && c >= 0 && c < level.cols;


  const YOKAI_RULES = {
    chochin: {
      name: '燈火', short: '身邊至少兩格在圈內',
      desc: '提燈小僧的燈要照到人：他上下左右至少兩格在結界內。',
      watch: (level) => yokaiNeighbors(level),
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level).slice();
        const out = [];
        while (out.length < 2 && nb.length) out.push(nb.splice(Math.floor(rng() * nb.length), 1)[0]);
        return out;
      },
      partial: (level, get) => yokaiNeighbors(level).filter(([r, c]) => get(r, c) !== 0).length >= 2,
      bad: (level, get) => (yokaiNeighbors(level).filter(([r, c]) => get(r, c) === 1).length >= 2 ? [] : yokaiCells(level)),
      marks: (level) => ({ kind: 'glow', cells: yokaiNeighbors(level) })
    },
    kasa: {
      name: '單腳跳', short: '正下方那格要在圈內',
      desc: '唐傘小僧只有一隻腳：他正下方的格子必須在結界內。',
      foot: (level) => {
        const { r, c, h } = level.yokai;
        return r + h < level.rows ? [[r + h, c]] : [];
      },
      watch: (level) => YOKAI_RULES.kasa.foot(level),
      presetInside: (level) => YOKAI_RULES.kasa.foot(level),
      partial: (level, get) => YOKAI_RULES.kasa.foot(level).every(([r, c]) => get(r, c) !== 0),
      bad: (level, get) => YOKAI_RULES.kasa.foot(level).filter(([r, c]) => get(r, c) !== 1),
      marks: (level) => ({ kind: 'foot', cells: YOKAI_RULES.kasa.foot(level) })
    },
    kappa: {
      name: '河童相撲', short: '河童本身算「2」',
      desc: '河童的格子本身就是一個「2」：圍住牠的紅線恰好 2 條邊（上下左右恰好兩格在結界內）。',
      watch: (level) => yokaiNeighbors(level),
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level).slice();
        const out = [];
        while (out.length < 2 && nb.length) out.push(nb.splice(Math.floor(rng() * nb.length), 1)[0]);
        return out;
      },
      growOk: (level, get) => yokaiNeighbors(level).filter(([r, c]) => get(r, c) === 1).length <= 2,
      partial: (level, get) => {
        const nb = yokaiNeighbors(level);
        const ones = nb.filter(([r, c]) => get(r, c) === 1).length;
        const maybe = nb.filter(([r, c]) => get(r, c) !== 0).length;
        return ones <= 2 && maybe >= 2;
      },
      bad: (level, get) => {
        const nb = yokaiNeighbors(level);
        const ones = nb.filter(([r, c]) => get(r, c) === 1);
        if (ones.length === 2) return [];
        return ones.length > 2 ? ones : yokaiCells(level);
      },
      marks: () => ({ kind: 'two', cells: [] })
    },
    wanyudo: {
      name: '車軸', short: '只有相對兩格在圈內',
      desc: '紅線像車軸一樣穿過輪入道：他上下左右只有「相對的兩格」在結界內（上＋下，或左＋右）。',
      watch: (level) => yokaiNeighbors(level),
      genSeed: (level, rng) => {
        const x = crossOf(level);
        const pairs = [[x.up, x.down], [x.left, x.right]].filter((p) => p.every((q) => inBoard(level, q)));
        return pairs.length ? pairs[Math.floor(rng() * pairs.length)] : [];
      },
      growOk: (level, get) => {
        const x = crossOf(level);
        const v = (q) => (inBoard(level, q) ? get(q[0], q[1]) : 0);
        return !((v(x.up) || v(x.down)) && (v(x.left) || v(x.right)));
      },
      partial: (level, get) => {
        const x = crossOf(level);
        const v = (q) => (inBoard(level, q) ? get(q[0], q[1]) : 0);
        const can = (a, b, o1, o2) => v(a) !== 0 && v(b) !== 0 && v(o1) !== 1 && v(o2) !== 1;
        return can(x.up, x.down, x.left, x.right) || can(x.left, x.right, x.up, x.down);
      },
      bad: (level, get) => {
        const x = crossOf(level);
        const v = (q) => (inBoard(level, q) ? get(q[0], q[1]) : 0);
        const ok = (a, b, o1, o2) => v(a) === 1 && v(b) === 1 && v(o1) !== 1 && v(o2) !== 1;
        if (ok(x.up, x.down, x.left, x.right) || ok(x.left, x.right, x.up, x.down)) return [];
        return yokaiCells(level).concat(yokaiNeighbors(level).filter(([r, c]) => get(r, c) === 1));
      },
      marks: (level) => ({ kind: 'axle', cells: yokaiNeighbors(level) })
    },
    yukionna: {
      name: '雪花', short: '斜對角四格都要在圈內',
      desc: '雪女的雪花往四個角飄：她斜對角的格子都必須在結界內。',
      watch: (level) => yokaiDiagonals(level),
      presetInside: (level) => yokaiDiagonals(level),
      genSeed: (level, rng) => {
        // 每個斜對角格都要接回雪女：隨機選一個相鄰的格子當橋
        const { r, c, w, h } = level.yokai;
        return yokaiDiagonals(level).map(([dr, dc]) => {
          const opts = [[dr, dc < c ? c : c + w - 1], [dr < r ? r : r + h - 1, dc]];
          return opts[Math.floor(rng() * 2)];
        });
      },
      partial: (level, get) => yokaiDiagonals(level).every(([r, c]) => get(r, c) !== 0),
      bad: (level, get) => yokaiDiagonals(level).filter(([r, c]) => get(r, c) !== 1),
      marks: (level) => ({ kind: 'snow', cells: yokaiDiagonals(level) })
    },
    ameonna: {
      name: '雨勢擴散', short: '身邊四格都要圈進來',
      desc: '雨女上下左右的格子，都必須在結界內。',
      watch: (level) => yokaiNeighbors(level),
      presetInside: (level) => yokaiNeighbors(level),
      partial: (level, get) => yokaiNeighbors(level).every(([r, c]) => get(r, c) !== 0),
      bad: (level, get) => yokaiNeighbors(level).filter(([r, c]) => get(r, c) !== 1),
      marks: (level) => ({ kind: 'rain', cells: yokaiNeighbors(level) })
    },
    nureonna: {
      name: '蛇尾', short: '身邊恰好一格在圈內',
      desc: '濡女上下左右的格子，恰好只有一格在結界內（尾巴只往一個方向伸）。',
      watch: (level) => yokaiNeighbors(level),
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level);
        return nb.length ? [nb[Math.floor(rng() * nb.length)]] : [];
      },
      partial: (level, get) => {
        let ones = 0;
        let open = 0;
        for (const [r, c] of yokaiNeighbors(level)) {
          const v = get(r, c);
          if (v === 1) ones++;
          else if (v === -1) open++;
        }
        return ones <= 1 && ones + open >= 1;
      },
      bad: (level, get) => {
        const nb = yokaiNeighbors(level);
        const ones = nb.filter(([r, c]) => get(r, c) === 1);
        if (ones.length === 1) return [];
        return ones.length === 0 ? nb : ones;
      },
      marks: (level) => ({ kind: 'tail', cells: yokaiNeighbors(level) })
    },
    raiju: {
      name: '十字電光', short: '所在的列與行，圈內要連成一段',
      desc: '雷獸所在的每一橫列與每一直行，圈內格子都必須連成一整段（紅線在那一排只能切過兩次）。',
      lines: (level) => {
        const { rows, cols } = level;
        const { r, c, w, h } = level.yokai;
        const out = [];
        for (let dr = 0; dr < h; dr++) out.push(Array.from({ length: cols }, (_, k) => [r + dr, k]));
        for (let dc = 0; dc < w; dc++) out.push(Array.from({ length: rows }, (_, k) => [k, c + dc]));
        return out;
      },
      watch: (level) => YOKAI_RULES.raiju.lines(level).flat(),
      partial: (level, get) => YOKAI_RULES.raiju.lines(level).every((line) => !runBroken(line.map(([r, c]) => get(r, c)))),
      bad: (level, get) => {
        const out = [];
        for (const line of YOKAI_RULES.raiju.lines(level)) {
          if (runBroken(line.map(([r, c]) => get(r, c)))) out.push(...line.filter(([r, c]) => get(r, c) === 1));
        }
        return out;
      },
      marks: (level) => {
        const { r, c, w, h } = level.yokai;
        return { kind: 'bolt', rowsAt: Array.from({ length: h }, (_, i) => r + i), colsAt: Array.from({ length: w }, (_, i) => c + i) };
      }
    },
    kitsunebi: {
      name: '鬼火不近', short: '斜對角四格要在圈外',
      desc: '狐火斜對角的格子，都必須在結界外。',
      watch: (level) => yokaiDiagonals(level),
      presetOutside: (level) => yokaiDiagonals(level),
      partial: (level, get) => yokaiDiagonals(level).every(([r, c]) => get(r, c) !== 1),
      bad: (level, get) => yokaiDiagonals(level).filter(([r, c]) => get(r, c) === 1),
      marks: (level) => ({ kind: 'wisp', cells: yokaiDiagonals(level) })
    },
    kudagitsune: {
      name: '竹管', short: '圈內不能有 2×2',
      desc: '管狐住在竹管裡：結界內不能有任何 2×2 全被圈住的方塊，整個結界要細細長長。',
      watch: (level) => allCells(level),
      partial: (level, get) => fatBlocks(level, get).length === 0,
      bad: (level, get) => fatBlocks(level, get),
      marks: () => ({ kind: 'tube', cells: [] })
    },
    jorogumo: {
      // 周圍八格（含斜角）依順時針排成一圈，像蛛網的外框
      name: '蛛網', short: '周圍八格恰好四格在圈內',
      desc: '絡新婦把網張在身邊：她周圍八格（含斜角）恰好有四格在結界內，一半是網、一半是空。',
      ring: (level) => {
        const { r, c } = level.yokai;
        return [[r - 1, c], [r - 1, c + 1], [r, c + 1], [r + 1, c + 1], [r + 1, c], [r + 1, c - 1], [r, c - 1], [r - 1, c - 1]]
          .filter((q) => inBoard(level, q));
      },
      watch: (level) => YOKAI_RULES.jorogumo.ring(level),
      genSeed: (level, rng) => {
        // 從一圈裡取連續四格（彼此相連、也碰得到絡新婦），區域才長得出來
        const { r, c } = level.yokai;
        const full = [[r - 1, c], [r - 1, c + 1], [r, c + 1], [r + 1, c + 1], [r + 1, c], [r + 1, c - 1], [r, c - 1], [r - 1, c - 1]];
        const arcs = [];
        for (let s = 0; s < 8; s++) {
          const arc = [0, 1, 2, 3].map((k) => full[(s + k) % 8]);
          if (arc.every((q) => inBoard(level, q))) arcs.push(arc);
        }
        return arcs.length ? arcs[Math.floor(rng() * arcs.length)] : [];
      },
      growOk: (level, get) => YOKAI_RULES.jorogumo.ring(level).filter(([r, c]) => get(r, c) === 1).length <= 4,
      partial: (level, get) => {
        const ring = YOKAI_RULES.jorogumo.ring(level);
        const ones = ring.filter(([r, c]) => get(r, c) === 1).length;
        const maybe = ring.filter(([r, c]) => get(r, c) !== 0).length;
        return ones <= 4 && maybe >= 4;
      },
      bad: (level, get) => {
        const ones = YOKAI_RULES.jorogumo.ring(level).filter(([r, c]) => get(r, c) === 1);
        if (ones.length === 4) return [];
        return ones.length > 4 ? ones : yokaiCells(level);
      },
      marks: (level) => ({ kind: 'web', cells: YOKAI_RULES.jorogumo.ring(level) })
    },
    rokurokubi: {
      // 從她往上下左右直直伸出去、連續在圈內的格子，四個方向合計恰好 NECK 格
      name: '伸頸', short: '往四方直連的圈內格合計 3 格',
      desc: '轆轤首的脖子會伸長：從她往上下左右直直數出去，連續圈在結界內的格子，四個方向加起來恰好 3 格（碰到圈外或盤邊就停）。',
      neck: 3,
      arms: (level) => {
        const { r, c } = level.yokai;
        const out = [];
        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const arm = [];
          for (let k = 1; ; k++) {
            const q = [r + dr * k, c + dc * k];
            if (!inBoard(level, q)) break;
            arm.push(q);
          }
          out.push(arm);
        }
        return out;
      },
      // 每條手臂從本體往外數，test 成立就繼續
      reach: (level, get, test) => {
        let n = 0;
        for (const arm of YOKAI_RULES.rokurokubi.arms(level)) {
          for (const [r, c] of arm) {
            if (!test(get(r, c))) break;
            n++;
          }
        }
        return n;
      },
      watch: (level) => YOKAI_RULES.rokurokubi.arms(level).flat(),
      genSeed: (level, rng) => {
        // 把 3 格隨機分給四個方向（每個方向不超過盤面能伸的長度）
        const arms = YOKAI_RULES.rokurokubi.arms(level);
        for (let t = 0; t < 30; t++) {
          const len = [0, 0, 0, 0];
          for (let k = 0; k < YOKAI_RULES.rokurokubi.neck; k++) len[Math.floor(rng() * 4)]++;
          if (len.every((l, i) => l <= arms[i].length)) return arms.flatMap((arm, i) => arm.slice(0, len[i]));
        }
        return [];
      },
      growOk: (level, get) => YOKAI_RULES.rokurokubi.reach(level, get, (v) => v === 1) <= YOKAI_RULES.rokurokubi.neck,
      partial: (level, get) => {
        const R = YOKAI_RULES.rokurokubi;
        return R.reach(level, get, (v) => v === 1) <= R.neck && R.reach(level, get, (v) => v !== 0) >= R.neck;
      },
      bad: (level, get) => {
        const R = YOKAI_RULES.rokurokubi;
        const n = R.reach(level, get, (v) => v === 1);
        if (n === R.neck) return [];
        if (n < R.neck) return yokaiCells(level);
        const out = [];
        for (const arm of R.arms(level)) {
          for (const [r, c] of arm) {
            if (get(r, c) !== 1) break;
            out.push([r, c]);
          }
        }
        return out;
      },
      marks: (level) => ({ kind: 'neck', rowsAt: [level.yokai.r], colsAt: [level.yokai.c] })
    },
    nurikabe: {
      // 從她直直隔一格的四格（上下左右各跳一格）都必須在圈外
      name: '隔牆', short: '隔一格的四格要在圈外',
      desc: '塗壁是一道看不見的牆：從她往上下左右各隔一格的那四格，都必須在結界外——牆後面過不去。',
      far: (level) => {
        const { r, c } = level.yokai;
        return [[r - 2, c], [r + 2, c], [r, c - 2], [r, c + 2]].filter((q) => inBoard(level, q));
      },
      watch: (level) => YOKAI_RULES.nurikabe.far(level),
      presetOutside: (level) => YOKAI_RULES.nurikabe.far(level),
      partial: (level, get) => YOKAI_RULES.nurikabe.far(level).every(([r, c]) => get(r, c) !== 1),
      bad: (level, get) => YOKAI_RULES.nurikabe.far(level).filter(([r, c]) => get(r, c) === 1),
      marks: (level) => ({ kind: 'wall', cells: YOKAI_RULES.nurikabe.far(level) })
    },
    nekomata: {
      // 上下左右恰好兩格在圈內，而且兩格成直角（不能是對面）
      name: '雙尾', short: '恰好兩格在圈內，且成直角',
      desc: '貓又有兩條尾巴，從身體的同一個角岔出去：她上下左右恰好兩格在結界內，而且這兩格要相鄰成直角（上＋左、上＋右……），不能是正對面。',
      dirs: (level) => {
        const { r, c } = level.yokai;
        return [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]]; // 順時針：上右下左，相鄰索引成直角
      },
      watch: (level) => YOKAI_RULES.nekomata.dirs(level).filter((q) => inBoard(level, q)),
      corners: (level) => [[0, 1], [1, 2], [2, 3], [3, 0]].filter(([a, b]) => {
        const d = YOKAI_RULES.nekomata.dirs(level);
        return inBoard(level, d[a]) && inBoard(level, d[b]);
      }),
      genSeed: (level, rng) => {
        const R = YOKAI_RULES.nekomata;
        const cs = R.corners(level);
        if (!cs.length) return [];
        const [a, b] = cs[Math.floor(rng() * cs.length)];
        const d = R.dirs(level);
        return [d[a], d[b]];
      },
      state: (level, get) => YOKAI_RULES.nekomata.dirs(level).map((q) => (inBoard(level, q) ? get(q[0], q[1]) : 0)),
      growOk: (level, get) => {
        const s = YOKAI_RULES.nekomata.state(level, get);
        const ones = s.map((v, i) => (v === 1 ? i : -1)).filter((i) => i >= 0);
        return ones.length < 2 || (ones.length === 2 && (ones[1] - ones[0]) % 2 === 1);
      },
      partial: (level, get) => {
        const R = YOKAI_RULES.nekomata;
        const s = R.state(level, get);
        // 存在某個直角組合：已確定在圈內的都在組合裡，組合裡兩格都還可能在圈內
        return R.corners(level).some(([a, b]) => s.every((v, i) => v !== 1 || i === a || i === b) && s[a] !== 0 && s[b] !== 0);
      },
      bad: (level, get) => {
        const R = YOKAI_RULES.nekomata;
        const s = R.state(level, get);
        const ones = s.map((v, i) => (v === 1 ? i : -1)).filter((i) => i >= 0);
        if (ones.length === 2 && (ones[1] - ones[0]) % 2 === 1) return [];
        if (ones.length > 2) return ones.map((i) => R.dirs(level)[i]);
        return yokaiCells(level);
      },
      marks: (level) => ({ kind: 'tail', cells: YOKAI_RULES.nekomata.dirs(level).filter((q) => inBoard(level, q)) })
    },
    kyorinrin: {
      // 2×2 大妖：她佔的兩列圈內格數相同、兩行也相同
      name: '卷軸', short: '她佔的兩列等量、兩行也等量',
      desc: '經凜々是攤開的經卷：她佔住的兩橫列，圈在結界內的格數必須一樣多；她佔住的兩直行也一樣。',
      pairs: (level) => {
        const { r, c, w, h } = level.yokai;
        const row = (rr) => Array.from({ length: level.cols }, (_, k) => [rr, k]);
        const col = (cc) => Array.from({ length: level.rows }, (_, k) => [k, cc]);
        const out = [];
        if (h >= 2) out.push([row(r), row(r + 1)]);
        if (w >= 2) out.push([col(c), col(c + 1)]);
        return out;
      },
      watch: (level) => YOKAI_RULES.kyorinrin.pairs(level).flat(2),
      range: (line, get) => {
        let lo = 0;
        let hi = 0;
        for (const [r, c] of line) {
          const v = get(r, c);
          if (v === 1) { lo++; hi++; } else if (v !== 0) hi++;
        }
        return [lo, hi];
      },
      growOk: (level, get) => YOKAI_RULES.kyorinrin.pairs(level).every(([A, B]) => {
        const R = YOKAI_RULES.kyorinrin;
        return Math.abs(R.range(A, get)[0] - R.range(B, get)[0]) <= 1;
      }),
      partial: (level, get) => YOKAI_RULES.kyorinrin.pairs(level).every(([A, B]) => {
        const R = YOKAI_RULES.kyorinrin;
        const [a0, a1] = R.range(A, get);
        const [b0, b1] = R.range(B, get);
        return a0 <= b1 && b0 <= a1;
      }),
      bad: (level, get) => {
        const R = YOKAI_RULES.kyorinrin;
        const ok = R.pairs(level).every(([A, B]) => R.range(A, get)[0] === R.range(B, get)[0]);
        return ok ? [] : yokaiCells(level);
      },
      marks: (level) => {
        const { r, c } = level.yokai;
        return { kind: 'scroll', rowsAt: [r, r + 1], colsAt: [c, c + 1] };
      }
    },
    nopperabo: {
      // 舊版「有數字的格子一定在圈外」等於把每張符紙的位置都送給玩家，改成需要推理的計數規則
      name: '無臉', short: '所在的列與行，圈內格數一樣多',
      desc: '看不出無臉妖面向哪一邊：她所在的那一橫列與那一直行，圈在結界內的格子數必須一樣多。',
      lines: (level) => {
        const { rows, cols } = level;
        const { r, c } = level.yokai;
        return {
          row: Array.from({ length: cols }, (_, k) => [r, k]),
          col: Array.from({ length: rows }, (_, k) => [k, c])
        };
      },
      watch: (level) => {
        const { row, col } = YOKAI_RULES.nopperabo.lines(level);
        return row.concat(col);
      },
      growOk: () => true,
      partial: (level, get) => {
        const { row, col } = YOKAI_RULES.nopperabo.lines(level);
        const tally = (line) => {
          let ones = 0;
          let open = 0;
          for (const [r, c] of line) {
            const v = get(r, c);
            if (v === 1) ones++;
            else if (v === -1) open++;
          }
          return [ones, ones + open];
        };
        const [rLo, rHi] = tally(row);
        const [cLo, cHi] = tally(col);
        return rLo <= cHi && cLo <= rHi;
      },
      bad: (level, get) => {
        const { row, col } = YOKAI_RULES.nopperabo.lines(level);
        const ins = (line) => line.filter(([r, c]) => get(r, c) === 1);
        const a = ins(row);
        const b = ins(col);
        return a.length === b.length ? [] : a.concat(b);
      },
      marks: (level) => ({ kind: 'mirror', rowsAt: [level.yokai.r], colsAt: [level.yokai.c] })
    },
    tengu: {
      name: '神隱', short: '霧中那排沒有數字',
      desc: '天狗的霧遮住了一整排：霧裡看不到任何數字，只能從四周推回來。',
      watch: () => [],
      prepare: (level, rng) => {
        const { rows, cols } = level;
        const { r, c, w, h } = level.yokai;
        const lines = [];
        if (r - 1 >= 0) lines.push(['r', r - 1]);
        if (r + h < rows) lines.push(['r', r + h]);
        if (c - 1 >= 0) lines.push(['c', c - 1]);
        if (c + w < cols) lines.push(['c', c + w]);
        const [axis, i] = lines[Math.floor(rng() * lines.length)];
        level.fogCells = axis === 'r'
          ? Array.from({ length: cols }, (_, k) => [i, k])
          : Array.from({ length: rows }, (_, k) => [k, i]);
      },
      clueAllowed: (level, r, c) => !(level.fogCells || []).some(([a, b]) => a === r && b === c),
      partial: () => true,
      bad: () => [],
      marks: (level) => ({ kind: 'fog', cells: level.fogCells || [] })
    },
    hannya: {
      name: '怨念', short: '身邊至少一格是三面紅線的死巷',
      desc: '般若上下左右的格子裡，至少要有一格是「死巷」：它在結界內、只連著般若，被紅線圍住三邊。',
      watch: (level) => {
        const out = [];
        for (const [r, c] of yokaiNeighbors(level)) {
          out.push([r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }
        return out.filter(([r, c]) => r >= 0 && r < level.rows && c >= 0 && c < level.cols);
      },
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level);
        return nb.length ? [nb[Math.floor(rng() * nb.length)]] : [];
      },
      partial: (level, get) => yokaiNeighbors(level).some(([r, c]) => grudgeState(level, get, r, c) !== 'no'),
      bad: (level, get) => {
        const nb = yokaiNeighbors(level);
        if (nb.some(([r, c]) => grudgeState(level, get, r, c) === 'yes')) return [];
        return yokaiCells(level).concat(nb.filter(([r, c]) => get(r, c) === 1));
      },
      marks: (level) => ({ kind: 'grudge', cells: yokaiNeighbors(level) })
    },
    tamamo: {
      name: '九尾', short: '除本體外恰好再圈 9 格',
      desc: '結界內除了玉藻前本身，恰好還要圈住 9 格——一格一條尾巴。她身邊還藏著一個狐面假數。',
      watch: (level) => allCells(level),
      targetSize: (level) => level.yokai.w * level.yokai.h + TAMAMO_TAILS,
      liarNear: true,
      growOk: (level, get) => allCells(level).filter(([r, c]) => get(r, c) === 1).length <= level.yokai.w * level.yokai.h + TAMAMO_TAILS,
      partial: (level, get) => {
        const want = level.yokai.w * level.yokai.h + TAMAMO_TAILS;
        let ones = 0;
        let open = 0;
        for (const [r, c] of allCells(level)) {
          const v = get(r, c);
          if (v === 1) ones++;
          else if (v === -1) open++;
        }
        return ones <= want && ones + open >= want;
      },
      bad: (level, get) => {
        const want = level.yokai.w * level.yokai.h + TAMAMO_TAILS;
        const ins = allCells(level).filter(([r, c]) => get(r, c) === 1);
        if (ins.length === want) return [];
        return ins.length > want ? ins.filter(([r, c]) => !isYokaiCell(level, r, c)) : yokaiCells(level);
      },
      marks: (level) => ({ kind: 'tails', cells: [] })
    },
    zashiki: {
      ...((typeof Object !== 'undefined') ? {} : {}),
      name: '福童', short: '身邊至少兩格在圈內',
      desc: '座敷童子怕孤單：她上下左右至少兩格要留在結界內陪她拍球。',
      watch: (level) => yokaiNeighbors(level),
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level).slice();
        const out = [];
        while (out.length < 2 && nb.length) out.push(nb.splice(Math.floor(rng() * nb.length), 1)[0]);
        return out;
      },
      partial: (level, get) => yokaiNeighbors(level).filter(([r, c]) => get(r, c) !== 0).length >= 2,
      bad: (level, get) => (yokaiNeighbors(level).filter(([r, c]) => get(r, c) === 1).length >= 2 ? [] : yokaiCells(level)),
      marks: (level) => ({ kind: 'glow', cells: yokaiNeighbors(level) })
    },
    umibozu: {
      name: '海潮', short: '身邊八格都要圈進來',
      desc: '海坊主周身湧起黑潮：他四周緊鄰的格子都必須納入結界內。',
      watch: (level) => yokaiNeighbors(level),
      presetInside: (level) => yokaiNeighbors(level),
      partial: (level, get) => yokaiNeighbors(level).every(([r, c]) => get(r, c) !== 0),
      bad: (level, get) => yokaiNeighbors(level).filter(([r, c]) => get(r, c) !== 1),
      marks: (level) => ({ kind: 'rain', cells: yokaiNeighbors(level) })
    },
    gashadokuro: {
      name: '饑骨', short: '身邊至少一格是三面紅線的死巷',
      desc: '荒骷髏的怨骨會撐破平直的邊界：四周相鄰格裡，至少要有一格被紅線圍住三邊。',
      watch: (level) => {
        const out = [];
        for (const [r, c] of yokaiNeighbors(level)) {
          out.push([r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }
        return out.filter(([r, c]) => r >= 0 && r < level.rows && c >= 0 && c < level.cols);
      },
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level);
        return nb.length ? [nb[Math.floor(rng() * nb.length)]] : [];
      },
      partial: (level, get) => yokaiNeighbors(level).some(([r, c]) => grudgeState(level, get, r, c) !== 'no'),
      bad: (level, get) => {
        const nb = yokaiNeighbors(level);
        if (nb.some(([r, c]) => grudgeState(level, get, r, c) === 'yes')) return [];
        return yokaiCells(level).concat(nb.filter(([r, c]) => get(r, c) === 1));
      },
      marks: (level) => ({ kind: 'grudge', cells: yokaiNeighbors(level) })
    },
    shuten: {
      name: '鬼酒', short: '身邊至少兩格在圈內',
      desc: '酒吞童子嗜酒如命：他上下左右至少兩格要留在結界內陪飲。',
      watch: (level) => yokaiNeighbors(level),
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level).slice();
        const out = [];
        while (out.length < 2 && nb.length) out.push(nb.splice(Math.floor(rng() * nb.length), 1)[0]);
        return out;
      },
      partial: (level, get) => yokaiNeighbors(level).filter(([r, c]) => get(r, c) !== 0).length >= 2,
      bad: (level, get) => (yokaiNeighbors(level).filter(([r, c]) => get(r, c) === 1).length >= 2 ? [] : yokaiCells(level)),
      marks: (level) => ({ kind: 'glow', cells: yokaiNeighbors(level) })
    },
    ibaraki: {
      name: '鬼腕', short: '身邊至少一格是三面紅線的死巷',
      desc: '茨木童子的鬼氣在轉角凝結：四周相鄰格裡，至少要有一格被紅線圍住三邊。',
      watch: (level) => {
        const out = [];
        for (const [r, c] of yokaiNeighbors(level)) {
          out.push([r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }
        return out.filter(([r, c]) => r >= 0 && r < level.rows && c >= 0 && c < level.cols);
      },
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level);
        return nb.length ? [nb[Math.floor(rng() * nb.length)]] : [];
      },
      partial: (level, get) => yokaiNeighbors(level).some(([r, c]) => grudgeState(level, get, r, c) !== 'no'),
      bad: (level, get) => {
        const nb = yokaiNeighbors(level);
        if (nb.some(([r, c]) => grudgeState(level, get, r, c) === 'yes')) return [];
        return yokaiCells(level).concat(nb.filter(([r, c]) => get(r, c) === 1));
      },
      marks: (level) => ({ kind: 'grudge', cells: yokaiNeighbors(level) })
    },
    orochi: {
      name: '八首', short: '除本體外恰好再圈 8 格',
      desc: '結界內除了八岐大蛇本身，恰好還要再圈住 8 格——一格一顆龍首。牠身邊還藏著狐面假數。',
      watch: (level) => allCells(level),
      targetSize: (level) => level.yokai.w * level.yokai.h + 8,
      liarNear: true,
      growOk: (level, get) => allCells(level).filter(([r, c]) => get(r, c) === 1).length <= level.yokai.w * level.yokai.h + 8,
      partial: (level, get) => {
        const want = level.yokai.w * level.yokai.h + 8;
        let ones = 0;
        let open = 0;
        for (const [r, c] of allCells(level)) {
          const v = get(r, c);
          if (v === 1) ones++;
          else if (v === -1) open++;
        }
        return ones <= want && ones + open >= want;
      },
      bad: (level, get) => {
        const want = level.yokai.w * level.yokai.h + 8;
        const ins = allCells(level).filter(([r, c]) => get(r, c) === 1);
        if (ins.length === want) return [];
        return ins.length > want ? ins.filter(([r, c]) => !isYokaiCell(level, r, c)) : yokaiCells(level);
      },
      marks: () => ({ kind: 'tails', cells: [] })
    },
    otakemaru: {
      name: '三明劍', short: '所在的列與行，圈內要連成一段',
      desc: '大嶽丸的三把神通劍震動十字天雷：他所在的每一橫列與每一直行，圈內格子都必須連成一整段。',
      lines: (level) => {
        const { rows, cols } = level;
        const { r, c, w, h } = level.yokai;
        const out = [];
        for (let dr = 0; dr < h; dr++) out.push(Array.from({ length: cols }, (_, k) => [r + dr, k]));
        for (let dc = 0; dc < w; dc++) out.push(Array.from({ length: rows }, (_, k) => [k, c + dc]));
        return out;
      },
      watch: (level) => YOKAI_RULES.otakemaru.lines(level).flat(),
      partial: (level, get) => YOKAI_RULES.otakemaru.lines(level).every((line) => !runBroken(line.map(([r, c]) => get(r, c)))),
      bad: (level, get) => {
        const out = [];
        for (const line of YOKAI_RULES.otakemaru.lines(level)) {
          if (runBroken(line.map(([r, c]) => get(r, c)))) out.push(...line.filter(([r, c]) => get(r, c) === 1));
        }
        return out;
      },
      marks: (level) => {
        const { r, c, w, h } = level.yokai;
        return { kind: 'bolt', rowsAt: Array.from({ length: h }, (_, i) => r + i), colsAt: Array.from({ length: w }, (_, i) => c + i) };
      }
    }
  };

  function getRule(level) {
    if (!level || !level.yokai || level.noRule) return null;
    return YOKAI_RULES[level.yokai.id] || null;
  }

  /**
   * 雙妖同陣：level.yokai2 是同一個結界要一起封住的第二隻妖怪。
   * 每隻妖怪各看一個「視角」：除了 yokai 換成那一隻，其餘欄位與關卡共用，
   * 妖術函式原本只讀 level.yokai，因此不用改寫就能各自套用。
   */
  function yokaiViews(level) {
    if (!level || !level.yokai) return [];
    const views = [level];
    if (level.yokai2) views.push(Object.assign({}, level, { yokai: level.yokai2, yokai2: null }));
    return views;
  }

  /** 這一關所有生效的妖術：[{ rule, view }] */
  function getRuleList(level) {
    if (!level || level.noRule) return [];
    const out = [];
    for (const view of yokaiViews(level)) {
      const rule = YOKAI_RULES[view.yokai.id];
      if (rule) out.push({ rule, view });
    }
    return out;
  }

  /** 完整盤面（0/1）是否滿足妖術；回傳違規的格子（空陣列＝滿足） */
  function ruleViolations(level, grid) {
    const get = (r, c) => (r >= 0 && r < level.rows && c >= 0 && c < level.cols ? grid[r][c] : 0);
    const out = [];
    for (const { rule, view } of getRuleList(level)) out.push(...rule.bad(view, get));
    return out;
  }

  /** 結緣符：紅繩兩端要同在圈內或同在圈外；斷緣符（same:false）兩端要一內一外 */
  function linkOk(link, va, vb) {
    return (va === vb) === (link.same !== false);
  }
  function linksOk(level, grid) {
    for (const lk of level.links || []) {
      if (!linkOk(lk, grid[lk.a[0]][lk.a[1]] === 1 ? 1 : 0, grid[lk.b[0]][lk.b[1]] === 1 ? 1 : 0)) return false;
    }
    return true;
  }

  function satisfiesLevel(level, grid) {
    const { rows, cols } = level;
    if (!isSingleSimpleLoop(grid, rows, cols)) return false;
    const { H, V } = extractBoundary(grid, rows, cols);
    for (const view of yokaiViews(level)) {
      const { r: yr, c: yc, w, h } = view.yokai;
      for (let dr = 0; dr < h; dr++) {
        for (let dc = 0; dc < w; dc++) if (grid[yr + dr][yc + dc] !== 1) return false;
      }
    }
    for (const [r, c] of level.spirits || []) if (grid[r][c] !== 1) return false;
    for (const [r, c] of level.cats || []) if (grid[r][c] !== 0) return false;
    if (!linksOk(level, grid)) return false;
    for (const clue of level.clues || []) {
      const cnt = countCellEdges(H, V, clue.r, clue.c);
      if (clue.liar ? cnt === clue.val : cnt !== clue.val) return false;
    }
    for (const e of level.fixedEdges || []) {
      if (!(e.type === 'h' ? H[e.r][e.c] : V[e.r][e.c])) return false;
    }
    for (const e of level.blockedEdges || []) {
      if (e.type === 'h' ? H[e.r][e.c] : V[e.r][e.c]) return false;
    }
    if (ruleViolations(level, grid).length) return false;
    return true;
  }

  /**
   * 回傳最多 limit 組解。opts.maxNodes 可限制搜尋節點數（超過時回傳 null，代表「太難判斷」）。
   */
  function solveLevel(level, limit = 2, opts = {}) {
    const { rows, cols } = level;
    const n = rows * cols;
    const maxNodes = opts.maxNodes || Infinity;
    const g = new Int8Array(n).fill(-1);
    const idx = (r, c) => r * cols + c;

    const presetFail = () => [];
    for (const view of yokaiViews(level)) {
      const { r: yr, c: yc, w, h } = view.yokai;
      for (let dr = 0; dr < h; dr++) for (let dc = 0; dc < w; dc++) g[idx(yr + dr, yc + dc)] = 1;
    }
    for (const [r, c] of level.spirits || []) {
      if (g[idx(r, c)] === 0) return presetFail();
      g[idx(r, c)] = 1;
    }
    for (const [r, c] of level.cats || []) {
      if (g[idx(r, c)] === 1) return presetFail();
      g[idx(r, c)] = 0;
    }
    const ruleList = getRuleList(level);
    for (const { rule, view } of ruleList) {
      if (rule.presetInside) {
        for (const [r, c] of rule.presetInside(view)) {
          if (g[idx(r, c)] === 0) return presetFail();
          g[idx(r, c)] = 1;
        }
      }
      if (rule.presetOutside) {
        for (const [r, c] of rule.presetOutside(view)) {
          if (g[idx(r, c)] === 1) return presetFail();
          g[idx(r, c)] = 0;
        }
      }
    }
    // 每格記錄受哪幾條妖術影響（位元遮罩）
    const ruleWatch = new Uint8Array(n);
    ruleList.forEach(({ rule, view }, k) => {
      for (const [r, c] of rule.watch(view)) {
        if (r >= 0 && r < rows && c >= 0 && c < cols) ruleWatch[idx(r, c)] |= 1 << k;
      }
    });

    // 每格相關的限制：提示（本格與四鄰的提示）、鳥居／水流邊
    const clueAt = new Array(n).fill(null);
    for (const cl of level.clues || []) clueAt[idx(cl.r, cl.c)] = cl;
    const edgeList = [];
    for (const e of level.fixedEdges || []) edgeList.push({ ...e, want: 1 });
    for (const e of level.blockedEdges || []) edgeList.push({ ...e, want: 0 });
    const edgesOfCell = Array.from({ length: n }, () => []);
    for (const e of edgeList) {
      const a = e.type === 'h' ? [e.r - 1, e.c] : [e.r, e.c - 1];
      const b = [e.r, e.c];
      for (const [r, c] of [a, b]) {
        if (r >= 0 && r < rows && c >= 0 && c < cols) edgesOfCell[idx(r, c)].push(e);
      }
    }

    const linksOfCell = Array.from({ length: n }, () => []);
    for (const lk of level.links || []) {
      linksOfCell[idx(lk.a[0], lk.a[1])].push(lk);
      linksOfCell[idx(lk.b[0], lk.b[1])].push(lk);
    }

    const get = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? g[idx(r, c)] : 0);

    function clueOk(cl) {
      const center = g[idx(cl.r, cl.c)];
      if (center === -1) return true;
      let lo = 0;
      let hi = 0;
      const nb = [get(cl.r - 1, cl.c), get(cl.r + 1, cl.c), get(cl.r, cl.c - 1), get(cl.r, cl.c + 1)];
      for (const v of nb) {
        if (v === -1) hi++;
        else if (v !== center) { lo++; hi++; }
      }
      if (cl.liar) return !(lo === hi && lo === cl.val);
      return cl.val >= lo && cl.val <= hi;
    }

    function edgeOk(e) {
      const a = e.type === 'h' ? get(e.r - 1, e.c) : get(e.r, e.c - 1);
      const b = get(e.r, e.c);
      if (a === -1 || b === -1) return true;
      return (a !== b ? 1 : 0) === e.want;
    }

    function pinchOk(r, c) {
      // 檢查以 (r,c) 為角的四個 2×2
      for (let vr = r; vr <= r + 1; vr++) {
        for (let vc = c; vc <= c + 1; vc++) {
          if (vr < 1 || vr >= rows || vc < 1 || vc >= cols) continue;
          const tl = g[idx(vr - 1, vc - 1)];
          const tr = g[idx(vr - 1, vc)];
          const bl = g[idx(vr, vc - 1)];
          const br = g[idx(vr, vc)];
          if (tl === -1 || tr === -1 || bl === -1 || br === -1) continue;
          if (tl === br && tr === bl && tl !== tr) return false;
        }
      }
      return true;
    }

    function localOk(r, c) {
      const i = idx(r, c);
      if (clueAt[i] && !clueOk(clueAt[i])) return false;
      const nbs = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
      for (const [nr, nc] of nbs) {
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        const cl = clueAt[idx(nr, nc)];
        if (cl && !clueOk(cl)) return false;
      }
      for (const e of edgesOfCell[i]) if (!edgeOk(e)) return false;
      for (const lk of linksOfCell[i]) {
        const va = g[idx(lk.a[0], lk.a[1])];
        const vb = g[idx(lk.b[0], lk.b[1])];
        if (va !== -1 && vb !== -1 && !linkOk(lk, va, vb)) return false;
      }
      if (ruleWatch[i]) {
        for (let k = 0; k < ruleList.length; k++) {
          if ((ruleWatch[i] & (1 << k)) && !ruleList[k].rule.partial(ruleList[k].view, get)) return false;
        }
      }
      return pinchOk(r, c);
    }

    const queue = new Int32Array(n);
    const mark = new Uint8Array(n);
    /** 連通性剪枝：所有 1 須能經由 1/-1 互相連到；所有 0 須能經由 0/-1 連到盤外 */
    function connectivityOk() {
      // 圈外：從盤緣的 0/-1 格出發
      mark.fill(0);
      let qh = 0;
      let qt = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (r !== 0 && c !== 0 && r !== rows - 1 && c !== cols - 1) continue;
          const i = idx(r, c);
          if (g[i] !== 1 && !mark[i]) { mark[i] = 1; queue[qt++] = i; }
        }
      }
      while (qh < qt) {
        const i = queue[qh++];
        const r = (i / cols) | 0;
        const c = i - r * cols;
        if (r > 0) { const j = i - cols; if (!mark[j] && g[j] !== 1) { mark[j] = 1; queue[qt++] = j; } }
        if (r < rows - 1) { const j = i + cols; if (!mark[j] && g[j] !== 1) { mark[j] = 1; queue[qt++] = j; } }
        if (c > 0) { const j = i - 1; if (!mark[j] && g[j] !== 1) { mark[j] = 1; queue[qt++] = j; } }
        if (c < cols - 1) { const j = i + 1; if (!mark[j] && g[j] !== 1) { mark[j] = 1; queue[qt++] = j; } }
      }
      for (let i = 0; i < n; i++) if (g[i] === 0 && !mark[i]) return false;

      // 圈內：從任一個 1 出發
      let first = -1;
      for (let i = 0; i < n; i++) if (g[i] === 1) { first = i; break; }
      if (first === -1) return true;
      mark.fill(0);
      qh = 0;
      qt = 0;
      mark[first] = 1;
      queue[qt++] = first;
      while (qh < qt) {
        const i = queue[qh++];
        const r = (i / cols) | 0;
        const c = i - r * cols;
        if (r > 0) { const j = i - cols; if (!mark[j] && g[j] !== 0) { mark[j] = 1; queue[qt++] = j; } }
        if (r < rows - 1) { const j = i + cols; if (!mark[j] && g[j] !== 0) { mark[j] = 1; queue[qt++] = j; } }
        if (c > 0) { const j = i - 1; if (!mark[j] && g[j] !== 0) { mark[j] = 1; queue[qt++] = j; } }
        if (c < cols - 1) { const j = i + 1; if (!mark[j] && g[j] !== 0) { mark[j] = 1; queue[qt++] = j; } }
      }
      for (let i = 0; i < n; i++) if (g[i] === 1 && !mark[i]) return false;
      return true;
    }

    const toGridNow = () => Array.from({ length: rows }, (_, r) => Array.from(g.slice(r * cols, r * cols + cols)));
    // 開局就確定的格子（妖怪本體、靈、墨丸、妖術指定格）：1 圈內、0 圈外、-1 未知
    if (opts.presetOnly) return toGridNow();

    // 預設格先做一次完整檢查
    const badStart = opts.logicOnly ? { deducible: false, contradiction: true, steps: 0 } : [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) if (g[idx(r, c)] !== -1 && !localOk(r, c)) return badStart;
    }
    if (!connectivityOk()) return badStart;

    // 第一層推理：只看本格附近的規則與連通性，排除其中一個值就填上另一個
    const basic = () => {
      let changed = true;
      while (changed) {
        changed = false;
        for (let i = 0; i < n; i++) {
          if (g[i] !== -1) continue;
          const r = (i / cols) | 0;
          const c = i - r * cols;
          g[i] = 0;
          const ok0 = localOk(r, c) && connectivityOk();
          g[i] = 1;
          const ok1 = localOk(r, c) && connectivityOk();
          g[i] = -1;
          if (!ok0 && !ok1) return false;
          if (ok0 !== ok1) { g[i] = ok1 ? 1 : 0; changed = true; }
        }
      }
      return true;
    };

    /** 這格填了目前的值之後，是哪一條規則先被打破（沒打破回傳 null） */
    function failCause(r, c) {
      const i = idx(r, c);
      const clues = [];
      if (clueAt[i]) clues.push(clueAt[i]);
      for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && clueAt[idx(nr, nc)]) clues.push(clueAt[idx(nr, nc)]);
      }
      for (const cl of clues) {
        if (!clueOk(cl)) return { type: 'clue', r: cl.r, c: cl.c, val: cl.val, liar: !!cl.liar };
      }
      for (const e of edgesOfCell[i]) if (!edgeOk(e)) return { type: e.want ? 'torii' : 'water' };
      for (const lk of linksOfCell[i]) {
        const va = g[idx(lk.a[0], lk.a[1])];
        const vb = g[idx(lk.b[0], lk.b[1])];
        if (va !== -1 && vb !== -1 && !linkOk(lk, va, vb)) return { type: 'link', same: lk.same !== false };
      }
      if (ruleWatch[i]) {
        for (let k = 0; k < ruleList.length; k++) {
          if ((ruleWatch[i] & (1 << k)) && !ruleList[k].rule.partial(ruleList[k].view, get)) {
            return { type: 'rule', yokai: ruleList[k].view.yokai.id, rule: ruleList[k].rule.name || '' };
          }
        }
      }
      if (!pinchOk(r, c)) return { type: 'pinch' };
      if (!connectivityOk()) return { type: 'loop' };
      return null;
    }

    // 天眼通（opts.nextStep）：從玩家目前已確定的格子（opts.given：1 圈內、0 圈外、其餘未知）出發，
    // 找一格「現在就推得出來」的格子，並說明是哪條規則逼出來的。
    if (opts.nextStep) {
      const given = opts.given || [];
      const near = new Uint8Array(n); // 緊鄰玩家已標格子的未知格，優先提示
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v = given[r] ? given[r][c] : -1;
          if (v !== 0 && v !== 1) continue;
          const i = idx(r, c);
          if (g[i] !== -1 && g[i] !== v) return { contradiction: true };
          g[i] = v;
          for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) near[idx(nr, nc)] = 1;
          }
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) if (g[idx(r, c)] !== -1 && !localOk(r, c)) return { contradiction: true };
      }
      if (!connectivityOk()) return { contradiction: true };

      const RANK = { clue: 0, rule: 1, torii: 1, water: 1, link: 1, pinch: 2, loop: 3 };
      let best = null;
      for (let i = 0; i < n; i++) {
        if (g[i] !== -1) continue;
        const r = (i / cols) | 0;
        const c = i - r * cols;
        for (const v of [0, 1]) {
          g[i] = v;
          const cause = failCause(r, c);
          g[i] = -1;
          if (!cause) continue;
          const score = RANK[cause.type] * 10 - near[i];
          if (!best || score < best.score) best = { r, c, value: 1 - v, assumed: v, depth: 1, cause, score };
          break;
        }
      }
      if (best) return best;

      // 第一層找不到：假設一格的值往下推，推出矛盾就確定是另一個值
      for (let i = 0; i < n; i++) {
        if (g[i] !== -1) continue;
        const r = (i / cols) | 0;
        const c = i - r * cols;
        for (const v of [0, 1]) {
          const saved = g.slice();
          g[i] = v;
          const ok = !failCause(r, c) && basic();
          g.set(saved);
          if (!ok) {
            const score = -near[i];
            if (!best || score < best.score) best = { r, c, value: 1 - v, assumed: v, depth: 2, cause: { type: 'chain' }, score };
            break;
          }
        }
      }
      return best || { none: true };
    }

    // 不猜推理（opts.logicOnly）：模擬玩家「如果這格在外面，那張符就不可能滿足」的推理，
    // 不做任意深度的試誤。全盤都能推出來，才算不用猜。
    if (opts.logicOnly) {
      // 第二層：假設某格的值，用第一層推下去；推出矛盾就確定是另一個值
      let probes = 0;
      let deepSteps = 0; // 需要「假設一格再推」才確定的格數，越多越難
      if (!basic()) return { deducible: false, contradiction: true };
      let progress = true;
      while (progress) {
        progress = false;
        for (let i = 0; i < n; i++) {
          if (g[i] !== -1) continue;
          for (const v of [0, 1]) {
            const saved = g.slice();
            g[i] = v;
            const r = (i / cols) | 0;
            const c = i - r * cols;
            const ok = localOk(r, c) && connectivityOk() && basic();
            g.set(saved);
            probes++;
            if (!ok) {
              deepSteps++;
              g[i] = 1 - v;
              if (!basic()) return { deducible: false, contradiction: true };
              progress = true;
              break;
            }
          }
        }
      }
      let unknown = 0;
      for (let i = 0; i < n; i++) if (g[i] === -1) unknown++;
      const deducible = unknown === 0 && satisfiesLevel(level, toGridNow());
      return { deducible, unknown, probes, deepSteps };
    }

    // 搜尋順序：由提示多的地方開始（列優先即可讓區域限制盡早生效）
    const order = [];
    for (let i = 0; i < n; i++) if (g[i] === -1) order.push(i);

    const solutions = [];
    let nodes = 0;
    let aborted = false;
    const toGrid = () => Array.from({ length: rows }, (_, r) => Array.from(g.slice(r * cols, r * cols + cols)));

    function bt(k) {
      if (aborted || solutions.length >= limit) return;
      if (++nodes > maxNodes) { aborted = true; return; }
      if (k === order.length) {
        const grid = toGrid();
        if (satisfiesLevel(level, grid)) solutions.push(grid);
        return;
      }
      const i = order[k];
      const r = (i / cols) | 0;
      const c = i - r * cols;
      for (const v of [0, 1]) {
        g[i] = v;
        if (localOk(r, c) && connectivityOk()) {
          bt(k + 1);
          if (aborted || solutions.length >= limit) break;
        }
      }
      g[i] = -1;
    }
    bt(0);
    if (opts.stats) opts.stats.nodes = nodes;
    if (aborted) return null;
    return solutions;
  }

  /** 不用猜就能一步步推出全盤（推出的結果必然是唯一解） */
  /**
   * 天眼通用：given 是玩家已確定的格子（1 圈內、0 圈外、-1 未知），
   * 回傳 { r, c, value, assumed, depth, cause }；推不出新格子回傳 { none: true }
   */
  function nextStep(level, given) {
    return solveLevel(level, 1, { nextStep: true, given });
  }

  /** 開局就確定的格子（妖怪本體等），天眼通拿來順手補上 */
  function presetGrid(level) {
    return solveLevel(level, 1, { presetOnly: true });
  }

  function isDeducible(level) {
    const res = solveLevel(level, 1, { logicOnly: true });
    return !!(res && res.deducible);
  }

  const api = { linksOk, extractBoundary, countCellEdges, isSingleSimpleLoop, satisfiesLevel, solveLevel, isDeducible, nextStep, presetGrid, YOKAI_RULES, getRule, getRuleList, yokaiViews, ruleViolations, TAMAMO_TAILS };
  root.KekkaiSolver = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
