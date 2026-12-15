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
  const SHUTEN_STRIDE = 3; // 酒吞童子：紅線直走的上限
  const OROCHI_HEADS = 8; // 八岐大蛇：本體四周緊鄰格恰好圈進 8 格

  /** 1×1 妖怪的上下左右（含盤外，盤外視為圈外） */
  function crossOf(level) {
    const { r, c } = level.yokai;
    return { up: [r - 1, c], down: [r + 1, c], left: [r, c - 1], right: [r, c + 1] };
  }
  const inBoard = (level, [r, c]) => r >= 0 && r < level.rows && c >= 0 && c < level.cols;

  /** 1×1 妖怪周圍一圈（含斜角）在盤面內的格子 */
  function ringOf(level) {
    const { r, c } = level.yokai;
    return [[r - 1, c], [r - 1, c + 1], [r, c + 1], [r + 1, c + 1], [r + 1, c], [r + 1, c - 1], [r, c - 1], [r - 1, c - 1]]
      .filter((q) => inBoard(level, q));
  }

  /** 同一關的格子清單只算一次（推理時會被呼叫幾十萬次） */
  function once(fn) {
    const memo = new WeakMap();
    return (level) => {
      let v = memo.get(level);
      if (!v) { v = fn(level); memo.set(level, v); }
      return v;
    };
  }

  /** 一串格子的圈內格數範圍：[已確定, 最多可能] */
  function tallyOf(cells, get) {
    let lo = 0;
    let open = 0;
    for (const [r, c] of cells) {
      const v = get(r, c);
      if (v === 1) lo++;
      else if (v === -1) open++;
    }
    return [lo, lo + open];
  }

  /** 1×1 妖怪所在的整條橫排／直列 */
  const rowOf = (level) => Array.from({ length: level.cols }, (_, c) => [level.yokai.r, c]);
  const colOf = (level) => Array.from({ length: level.rows }, (_, r) => [r, level.yokai.c]);

  const YOKAI_RULES = {
    chochin: {
      name: '燈火', diagram: 'adj_min2', short: '上下左右 ≥ 2 格圈內',
      desc: '提燈小僧上下左右 4 格裡，至少要有 2 格圈進紅線。',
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
      name: '單腳跳', diagram: 'below_in', short: '正下方那 1 格必圈內',
      desc: '唐傘小僧正下方的 1 格（有木屐記號）必須圈進紅線。',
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
      name: '河童相撲', diagram: 'exact_2', short: '上下左右恰 2 格圈內',
      desc: '河童本身等於數字「2」：牠上下左右剛好要有 2 格圈進紅線（不能多也不能少）。',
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
      name: '車軸', diagram: 'axis_opp', short: '僅能上＋下，或左＋右圈內',
      desc: '輪入道上下左右只能從「相對兩側」連出去（上＋下都在圈內，或左＋右都在圈內）。',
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
      name: '雪花', diagram: 'diag_in', short: '斜對角 4 格都要圈內',
      desc: '雪女斜對角（左上、右上、左下、右下）的 4 格都必須圈進紅線。',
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
      name: '雨勢擴散', diagram: 'adj_all4', short: '上下左右 4 格都要圈內',
      desc: '雨女上下左右緊鄰的 4 格（有水滴記號）都必須圈進紅線。',
      watch: (level) => yokaiNeighbors(level),
      presetInside: (level) => yokaiNeighbors(level),
      partial: (level, get) => yokaiNeighbors(level).every(([r, c]) => get(r, c) !== 0),
      bad: (level, get) => yokaiNeighbors(level).filter(([r, c]) => get(r, c) !== 1),
      marks: (level) => ({ kind: 'rain', cells: yokaiNeighbors(level) })
    },
    nureonna: {
      name: '蛇尾', diagram: 'adj_exact1', short: '上下左右恰 1 格圈內',
      desc: '濡女上下左右 4 格裡，只能有剛好 1 格圈進紅線（其餘 3 格在線外）。',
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
      name: '十字電光', diagram: 'cross_run', short: '同排、同列圈內不可中斷',
      desc: '雷獸所在的整橫排與整直列裡，圈進紅線的格子都必須連成連續一整段（不可被圈外格拆成兩段）。',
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
      name: '鬼火不近', diagram: 'diag_out', short: '斜對角 4 格都要圈外',
      desc: '狐火斜對角（左上、右上、左下、右下）的 4 格都必須留在紅線外。',
      watch: (level) => yokaiDiagonals(level),
      presetOutside: (level) => yokaiDiagonals(level),
      partial: (level, get) => yokaiDiagonals(level).every(([r, c]) => get(r, c) !== 1),
      bad: (level, get) => yokaiDiagonals(level).filter(([r, c]) => get(r, c) === 1),
      marks: (level) => ({ kind: 'wisp', cells: yokaiDiagonals(level) })
    },
    kudagitsune: {
      name: '竹管', diagram: 'no_2x2', short: '圈內不能有 2×2 正方塊',
      desc: '整個結界內不能出現任何 2×2 四格全圈住的方塊，紅線路線必須保持細長。',
      watch: (level) => allCells(level),
      partial: (level, get) => fatBlocks(level, get).length === 0,
      bad: (level, get) => fatBlocks(level, get),
      marks: () => ({ kind: 'tube', cells: [] })
    },
    jorogumo: {
      // 周圍八格（含斜角）依順時針排成一圈，像蛛網的外框
      name: '蛛網', diagram: 'ring8_4', short: '周圍 8 格恰 4 格圈內',
      desc: '絡新婦周圍一圈 8 格（含斜角）裡，必須剛好有 4 格圈進紅線、4 格留在線外。',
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
      name: '伸頸', diagram: 'neck_3', short: '四方直連圈內格共 3 格',
      desc: '從轆轤首往上下左右直直延伸、連續沒斷掉的圈內格子，四方向加起來必須剛好 3 格。',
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
      name: '隔牆', diagram: 'skip1_out', short: '上下左右隔 1 格都要圈外',
      desc: '從塗壁往上下左右各跳過 1 格的那 4 格（有磚牆記號）都必須留在紅線外。',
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
      name: '雙尾', diagram: 'corner_L2', short: '上下左右恰 2 格且成轉角',
      desc: '貓又上下左右剛好有 2 格圈進紅線，且這 2 格必須相鄰成 L 型直角（如上＋右），不能正對面。',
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
      name: '卷軸', diagram: 'rect_bal', short: '佔住的兩排等量、兩列等量',
      desc: '經凜々佔住的兩橫排各自圈內格數必須相等，她佔住的兩直列各自圈內格數也必須相等。',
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
      name: '無臉', diagram: 'row_col_eq', short: '所在橫排＝所在直列圈內格數',
      desc: '無臉妖所在的整橫排「圈內格數」，必須等於她所在的整直列「圈內格數」。',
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
      name: '神隱', diagram: 'fog_row', short: '迷霧那排不給數字提示',
      desc: '天狗用白霧遮住其中一排的數字提示，只能靠四周其他數字推算該排位置。',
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
      name: '怨念', diagram: 'dead_end', short: '鄰格至少 1 格三面封紅線',
      desc: '般若上下左右相鄰格中，至少要有 1 格在圈內且三面都是紅線（做成凸出的小死巷）。',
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
      name: '九尾', diagram: 'extra_9', short: '除本體外再多圈 9 格＋假符',
      desc: '紅線內除了玉藻前本體佔格，還必須剛好再多圈 9 格；且她身邊有 1 張紫色假數符（≠）。',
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
      // 小房間：包含她的四個 2×2 裡，剛好 1 個四格全圈
      minSize: 6,
      name: '小房間', diagram: 'one_room', short: '含她的 2×2 圈滿 1 個',
      desc: '座敷童子只待一間和室：包含她的 2×2 方塊有四個（左上、右上、左下、右下），剛好只有 1 個能四格全圈。',
      rooms: once((level) => {
        const { r, c } = level.yokai;
        return [[-1, -1], [-1, 1], [1, -1], [1, 1]]
          .map(([dr, dc]) => [[r + dr, c], [r, c + dc], [r + dr, c + dc]])
          .filter((room) => room.every((q) => inBoard(level, q)));
      }),
      full: (level, get) => YOKAI_RULES.zashiki.rooms(level).filter((room) => room.every(([r, c]) => get(r, c) === 1)).length,
      placeOk: (level) => ringOf(level).length === 8,
      watch: (level) => ringOf(level),
      genSeed: (level, rng) => {
        const rooms = YOKAI_RULES.zashiki.rooms(level);
        return rooms.length ? rooms[Math.floor(rng() * rooms.length)] : [];
      },
      growOk: (level, get) => YOKAI_RULES.zashiki.full(level, get) <= 1,
      partial: (level, get) => YOKAI_RULES.zashiki.full(level, get) <= 1
        && YOKAI_RULES.zashiki.rooms(level).some((room) => room.every(([r, c]) => get(r, c) !== 0)),
      bad: (level, get) => (YOKAI_RULES.zashiki.full(level, get) === 1 ? [] : yokaiCells(level)),
      meter: (level, get) => {
        const n = YOKAI_RULES.zashiki.full(level, get);
        return [`房間 ${n}／1`, n === 1 ? 'ok' : n > 1 ? 'over' : ''];
      },
      marks: (level) => ({ kind: 'glow', cells: ringOf(level) })
    },
    umibozu: {
      // 潮水往下灌：腳下各排裡，圈內格的正下方也必須是圈內，一路到盤底
      minSize: 6, oriented: true,
      name: '海潮', diagram: 'flood', short: '腳下圈了就要圈到底',
      desc: '海坊主腳下是滿潮的海水，水會一路灌到底：在他下面的各排，只要圈了一格，那格正下方到盤底也全都要圈。',
      // 他腳下每一條直列，由上到下
      cols: once((level) => {
        const top = level.yokai.r + level.yokai.h;
        return Array.from({ length: level.cols }, (_, c) => Array.from({ length: level.rows - top }, (_x, k) => [top + k, c]));
      }),
      leaks: (level, get) => YOKAI_RULES.umibozu.cols(level).flatMap((col) => {
        let wet = null;
        for (const q of col) {
          const v = get(q[0], q[1]);
          if (v === 1) wet = q;
          else if (v === 0 && wet) return [wet];
        }
        return [];
      }),
      settle: true,
      placeOk: (level) => level.rows - level.yokai.r - level.yokai.h >= (level.rows >= 8 ? 3 : 2) && level.yokai.r > 0,
      watch: (level) => YOKAI_RULES.umibozu.cols(level).flat(),
      growOk: (level, get) => YOKAI_RULES.umibozu.leaks(level, get).length <= 1,
      partial: (level, get) => YOKAI_RULES.umibozu.leaks(level, get).length === 0,
      bad: (level, get) => YOKAI_RULES.umibozu.leaks(level, get),
      meter: (level, get) => {
        const n = YOKAI_RULES.umibozu.leaks(level, get).length;
        return [n ? `還有 ${n} 列沒到底` : '水都到底了', n ? '' : 'ok'];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r + level.yokai.h], colsAt: [] })
    },
    gashadokuro: {
      // 肋骨左右對稱：他佔住的每一橫排，左邊與右邊的圈內格數相同
      name: '肋骨', diagram: 'ribs', short: '每排左右圈一樣多',
      desc: '荒骷髏佔住的 3 橫排，每一排左邊圈了幾格，右邊就要圈幾格，像左右對稱的肋骨。',
      sides: (level) => {
        const { r, c, w, h } = level.yokai;
        return Array.from({ length: h }, (_, k) => [
          Array.from({ length: c }, (_x, i) => [r + k, c - 1 - i]),
          Array.from({ length: level.cols - c - w }, (_x, i) => [r + k, c + w + i])
        ]);
      },
      range: (line, get) => {
        let lo = 0;
        let hi = 0;
        for (const [r, c] of line) {
          const v = get(r, c);
          if (v === 1) { lo++; hi++; } else if (v === -1) hi++;
        }
        return [lo, hi];
      },
      settle: true,
      // 貼著左右盤邊的話一側沒有格子，規則等於送分，出題時避開
      placeOk: (level) => level.yokai.c > 0 && level.yokai.c + level.yokai.w < level.cols,
      watch: (level) => YOKAI_RULES.gashadokuro.sides(level).flat(2),
      genSeed: (level, rng) => {
        // 至少兩排長出肋骨，左右各一格
        const rowsIn = YOKAI_RULES.gashadokuro.sides(level);
        rowsIn.splice(Math.floor(rng() * rowsIn.length), 1);
        return rowsIn.flatMap(([L, R]) => [L[0], R[0]]);
      },
      growOk: (level, get) => YOKAI_RULES.gashadokuro.sides(level).every(([L, R]) => {
        const f = YOKAI_RULES.gashadokuro.range;
        return Math.abs(f(L, get)[0] - f(R, get)[0]) <= 1;
      }),
      partial: (level, get) => YOKAI_RULES.gashadokuro.sides(level).every(([L, R]) => {
        const [a0, a1] = YOKAI_RULES.gashadokuro.range(L, get);
        const [b0, b1] = YOKAI_RULES.gashadokuro.range(R, get);
        return a0 <= b1 && b0 <= a1;
      }),
      bad: (level, get) => {
        const f = YOKAI_RULES.gashadokuro.range;
        const { r, c, w } = level.yokai;
        return YOKAI_RULES.gashadokuro.sides(level).flatMap(([L, R], k) => (f(L, get)[0] === f(R, get)[0]
          ? []
          : Array.from({ length: w }, (_, i) => [r + k, c + i]).concat(L.concat(R).filter(([a, b]) => get(a, b) === 1))));
      },
      marks: (level) => ({ kind: 'rib', rowsAt: Array.from({ length: level.yokai.h }, (_, i) => level.yokai.r + i), colsAt: [] })
    },
    shuten: {
      // 喝醉了走不直：整圈紅線任何一段直線都不能超過 stride 條邊
      name: '醉步', diagram: 'zigzag', short: `紅線直走最多 ${SHUTEN_STRIDE} 格`,
      desc: `酒吞童子喝醉了，紅線也跟著走不直：整圈紅線不管走到哪裡，直直走最多 ${SHUTEN_STRIDE} 格就一定要轉彎。`,
      stride: SHUTEN_STRIDE,
      // 每一段直線：{ len, cells（貼著這段線的圈內格）, seg: [x1, y1, x2, y2]（格線座標） }；未確定的邊視為斷開
      runs: (level, get) => {
        const { rows, cols } = level;
        const out = [];
        const scan = (lines, len, at) => {
          for (let i = 0; i <= lines; i++) {
            let run = null;
            for (let k = 0; k < len; k++) {
              const [a, b] = at(i, k);
              const va = get(a[0], a[1]);
              const vb = get(b[0], b[1]);
              if (va !== -1 && vb !== -1 && va !== vb) {
                if (!run) { run = { i, from: k, len: 0, cells: [] }; out.push(run); }
                run.len++;
                run.cells.push(va === 1 ? a : b);
              } else run = null;
            }
          }
        };
        scan(rows, cols, (i, k) => [[i - 1, k], [i, k]]);
        const hCount = out.length;
        scan(cols, rows, (i, k) => [[k, i - 1], [k, i]]);
        out.forEach((x, n) => { x.seg = n < hCount ? [x.from, x.i, x.from + x.len, x.i] : [x.i, x.from, x.i, x.from + x.len]; });
        return out;
      },
      settle: true,
      watch: (level) => allCells(level),
      growOk: (level, get) => YOKAI_RULES.shuten.runs(level, get).every((x) => x.len <= SHUTEN_STRIDE),
      partial: (level, get) => YOKAI_RULES.shuten.runs(level, get).every((x) => x.len <= SHUTEN_STRIDE),
      bad: (level, get) => YOKAI_RULES.shuten.runs(level, get).filter((x) => x.len > SHUTEN_STRIDE).flatMap((x) => x.cells),
      marks: () => ({ kind: 'drunk', cells: [] })
    },
    kamaitachi: {
      // 旋風順時針轉：上下左右每一格，和它順時針旁邊的斜角格同內同外（盤外視為圈外）
      minSize: 6,
      name: '旋風', diagram: 'pinwheel', short: '周圍 8 格順時針兩兩成對',
      desc: '鐮鼬的旋風順時針轉：上和右上、右和右下、下和左下、左和左上，這四對格子每一對都要一起圈，或一起不圈。',
      pairs: once((level) => {
        const { r, c } = level.yokai;
        return [[[r - 1, c], [r - 1, c + 1]], [[r, c + 1], [r + 1, c + 1]], [[r + 1, c], [r + 1, c - 1]], [[r, c - 1], [r - 1, c - 1]]];
      }),
      split: (level, get) => YOKAI_RULES.kamaitachi.pairs(level).filter(([a, b]) => {
        const va = get(a[0], a[1]);
        const vb = get(b[0], b[1]);
        return va !== -1 && vb !== -1 && va !== vb;
      }),
      settle: true,
      placeOk: (level) => ringOf(level).length === 8,
      watch: (level) => ringOf(level),
      genSeed: (level, rng) => {
        const ps = YOKAI_RULES.kamaitachi.pairs(level).filter((p) => p.every((q) => inBoard(level, q)));
        return ps.length ? ps[Math.floor(rng() * ps.length)] : [];
      },
      growOk: (level, get) => YOKAI_RULES.kamaitachi.split(level, get).length <= 1,
      partial: (level, get) => YOKAI_RULES.kamaitachi.split(level, get).length === 0,
      bad: (level, get) => YOKAI_RULES.kamaitachi.split(level, get).map(([a, b]) => (get(a[0], a[1]) === 1 ? a : b)),
      meter: (level, get) => {
        const n = 4 - YOKAI_RULES.kamaitachi.split(level, get).length;
        return [`成對 ${n}／4`, n === 4 ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'wind', cells: [], pairs: YOKAI_RULES.kamaitachi.pairs(level).filter((p) => p.every((q) => inBoard(level, q))) })
    },
    ibaraki: {
      // 四面各看一整排緊鄰格：剛好一面全在圈外（斷掉的手臂），其餘三面都有圈到。貼著盤邊的那一面視為沒圈
      name: '斷腕', diagram: 'cut_arm', short: '四面剛好 1 面全空',
      desc: '茨木童子的上下左右四面，剛好要有 1 面整面都沒圈（那是他斷掉的手臂），另外 3 面都至少圈 1 格。',
      sides: (level) => {
        const { r, c, w, h } = level.yokai;
        const ws = Array.from({ length: w }, (_, k) => k);
        const hs = Array.from({ length: h }, (_, k) => k);
        return [ws.map((k) => [r - 1, c + k]), ws.map((k) => [r + h, c + k]), hs.map((k) => [r + k, c - 1]), hs.map((k) => [r + k, c + w])]
          .map((side) => side.filter((q) => inBoard(level, q)));
      },
      // 貼著盤邊的話「空的那一面」就是牆，看不懂也沒得想，出題時避開
      placeOk: (level) => YOKAI_RULES.ibaraki.sides(level).every((side) => side.length),
      // [一定有圈到的面數, 一定沒圈的面數]
      tally: (level, get) => {
        let used = 0;
        let cut = 0;
        for (const side of YOKAI_RULES.ibaraki.sides(level)) {
          if (side.some(([r, c]) => get(r, c) === 1)) used++;
          else if (side.every(([r, c]) => get(r, c) === 0)) cut++;
        }
        return [used, cut];
      },
      settle: true,
      watch: (level) => yokaiNeighbors(level),
      genSeed: (level, rng) => {
        const sides = YOKAI_RULES.ibaraki.sides(level);
        const walls = sides.filter((x) => !x.length).length;
        if (walls > 1) return [];
        const cut = walls ? -1 : Math.floor(rng() * 4);
        return sides.filter((x, i) => x.length && i !== cut).map((x) => x[Math.floor(rng() * x.length)]);
      },
      growOk: (level, get) => YOKAI_RULES.ibaraki.tally(level, get)[0] <= 3,
      partial: (level, get) => {
        const [used, cut] = YOKAI_RULES.ibaraki.tally(level, get);
        return used <= 3 && cut <= 1;
      },
      bad: (level, get) => {
        const [used] = YOKAI_RULES.ibaraki.tally(level, get);
        if (used === 3) return [];
        return used > 3 ? yokaiNeighbors(level).filter(([r, c]) => get(r, c) === 1) : yokaiCells(level);
      },
      marks: (level) => ({ kind: 'glow', cells: yokaiNeighbors(level) })
    },
    orochi: {
      name: '八首探出', diagram: 'heads_8', short: '本體四周緊鄰格恰 8 格圈內',
      desc: '八岐大蛇的八顆頭從本體往外探：本體上下左右緊貼的格子裡，剛好 8 格要圈進紅線，其餘都留在圈外。',
      heads: OROCHI_HEADS,
      watch: (level) => yokaiNeighbors(level),
      genSeed: (level, rng) => {
        const nb = yokaiNeighbors(level).slice();
        const out = [];
        while (out.length < OROCHI_HEADS && nb.length) out.push(nb.splice(Math.floor(rng() * nb.length), 1)[0]);
        return out;
      },
      growOk: (level, get) => yokaiNeighbors(level).filter(([r, c]) => get(r, c) === 1).length <= OROCHI_HEADS,
      partial: (level, get) => {
        let ones = 0;
        let open = 0;
        for (const [r, c] of yokaiNeighbors(level)) {
          const v = get(r, c);
          if (v === 1) ones++;
          else if (v === -1) open++;
        }
        return ones <= OROCHI_HEADS && ones + open >= OROCHI_HEADS;
      },
      bad: (level, get) => {
        const ins = yokaiNeighbors(level).filter(([r, c]) => get(r, c) === 1);
        if (ins.length === OROCHI_HEADS) return [];
        return ins.length > OROCHI_HEADS ? ins : yokaiCells(level);
      },
      marks: (level) => ({ kind: 'glow', cells: yokaiNeighbors(level) })
    },
    otakemaru: {
      // 劍尖＝圈內格只有一個圈內鄰居（三面紅線）。整個結界剛好三個
      name: '三明劍', diagram: 'three_tips', short: '整個結界剛好 3 個劍尖',
      desc: '圈進來的格子如果三面都是紅線，就是一個劍尖。整個結界不多不少，剛好要有 3 個劍尖。',
      swords: 3,
      // 回傳 [已確定的劍尖, 還有可能變成劍尖的格數]
      tips: (level, get) => {
        const sure = [];
        let open = 0;
        for (let r = 0; r < level.rows; r++) {
          for (let c = 0; c < level.cols; c++) {
            const v = get(r, c);
            if (v === 0) continue;
            let ones = 0;
            let unknown = 0;
            for (const u of [get(r - 1, c), get(r + 1, c), get(r, c - 1), get(r, c + 1)]) {
              if (u === 1) ones++;
              else if (u === -1) unknown++;
            }
            if (ones > 1 || ones + unknown < 1) continue;
            if (v === 1 && ones === 1 && unknown === 0) sure.push([r, c]);
            else open++;
          }
        }
        return [sure, open];
      },
      settle: true,
      watch: (level) => allCells(level),
      growOk: (level, get) => YOKAI_RULES.otakemaru.tips(level, get)[0].length <= YOKAI_RULES.otakemaru.swords,
      partial: (level, get) => {
        const [sure, open] = YOKAI_RULES.otakemaru.tips(level, get);
        const n = YOKAI_RULES.otakemaru.swords;
        return sure.length <= n && sure.length + open >= n;
      },
      bad: (level, get) => {
        const [sure] = YOKAI_RULES.otakemaru.tips(level, get);
        if (sure.length === YOKAI_RULES.otakemaru.swords) return [];
        return sure.length ? sure : yokaiCells(level);
      },
      marks: () => ({ kind: 'sword', cells: [] })
    },

    // ---------- 卷七～卷十的小妖 ----------
    // meter：盤面上方的即時計數，回傳 [文字, 'ok' | 'over' | '']
    // ---------- 卷二～卷六前半的小妖：規則要一眼看懂 ----------
    gangi: {
      // 咬兩段：牠那橫排的圈內格剛好斷成 2 段
      minSize: 5, oriented: true,
      name: '咬兩段', diagram: 'two_bits', short: '橫排剛好斷成 2 段',
      desc: '岸涯小僧把魚從中間咬斷：牠所在的那一橫排，圈內的格子剛好要分成 2 段，中間被圈外格隔開。',
      line: once((level) => rowOf(level)),
      // 可能的段數（位元集合：第 n 位＝可以是 n 段）
      parts: (level, get) => {
        let out = 1;
        let run = 0;
        for (const [r, c] of YOKAI_RULES.gangi.line(level)) {
          const v = get(r, c);
          const o2 = v === 1 ? 0 : out | run;
          const r2 = v === 0 ? 0 : run | (out << 1);
          out = o2;
          run = r2;
        }
        return out | run;
      },
      count: (level, get) => {
        let n = 0;
        let prev = 0;
        for (const [r, c] of YOKAI_RULES.gangi.line(level)) {
          const v = get(r, c) === 1 ? 1 : 0;
          if (v && !prev) n++;
          prev = v;
        }
        return n;
      },
      settle: true,
      watch: (level) => YOKAI_RULES.gangi.line(level),
      genSeed: (level, rng) => {
        // 從隔壁排繞過去，另一段才會跟牠連成一塊
        const { r, c } = level.yokai;
        const dc = (c >= 2 && (c + 2 >= level.cols || rng() < 0.5)) ? -1 : 1;
        const dr = r > 0 && (r + 1 >= level.rows || rng() < 0.5) ? -1 : 1;
        return [[r + dr, c], [r + dr, c + dc], [r + dr, c + 2 * dc], [r, c + 2 * dc]].filter((q) => inBoard(level, q));
      },
      growOk: (level, get) => YOKAI_RULES.gangi.count(level, get) <= 2,
      partial: (level, get) => (YOKAI_RULES.gangi.parts(level, get) & 4) !== 0,
      bad: (level, get) => (YOKAI_RULES.gangi.count(level, get) === 2 ? [] : yokaiCells(level)),
      meter: (level, get) => {
        const n = YOKAI_RULES.gangi.count(level, get);
        return [`斷成 ${n}／2 段`, n === 2 ? 'ok' : n > 2 ? 'over' : ''];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r], colsAt: [] })
    },
    tanukibayashi: {
      // 鼓點：咚咚、停；橫排與直列都不能連圈 3 格
      minSize: 6,
      name: '鼓點', diagram: 'beat_2', short: '橫排、直列最多連圈 2 格',
      desc: '狸囃子的鼓聲是「咚咚、停」：牠所在的橫排和直列，圈內的格子最多連續 2 格，就要空一格。',
      lines: once((level) => [rowOf(level), colOf(level)]),
      triples: (level, get) => YOKAI_RULES.tanukibayashi.lines(level).flatMap((line) => {
        const hit = [];
        for (let k = 2; k < line.length; k++) {
          if ([line[k - 2], line[k - 1], line[k]].every(([r, c]) => get(r, c) === 1)) hit.push(line[k]);
        }
        return hit;
      }),
      watch: (level) => YOKAI_RULES.tanukibayashi.lines(level).flat(),
      growOk: (level, get) => YOKAI_RULES.tanukibayashi.triples(level, get).length === 0,
      partial: (level, get) => YOKAI_RULES.tanukibayashi.triples(level, get).length === 0,
      bad: (level, get) => YOKAI_RULES.tanukibayashi.triples(level, get),
      meter: (level, get) => {
        let best = 0;
        for (const line of YOKAI_RULES.tanukibayashi.lines(level)) {
          let run = 0;
          for (const [r, c] of line) { run = get(r, c) === 1 ? run + 1 : 0; best = Math.max(best, run); }
        }
        return [`最長連 ${best} 格`, best > 2 ? 'over' : 'ok'];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r], colsAt: [level.yokai.c] })
    },
    hakuzosu: {
      // 反話：隔著牠正對面的兩格（含斜角）一定一內一外
      minSize: 6,
      name: '反話', diagram: 'opposite', short: '正對面兩格，一圈一不圈',
      desc: '白藏主說的話都要反著聽：隔著牠正對面的兩格（上和下、左和右、兩組斜角），一定是一格圈、一格不圈。',
      pairs: once((level) => {
        const { r, c } = level.yokai;
        return [[-1, 0], [0, -1], [-1, -1], [-1, 1]].map(([dr, dc]) => [[r + dr, c + dc], [r - dr, c - dc]]);
      }),
      same: (level, get) => YOKAI_RULES.hakuzosu.pairs(level).filter(([a, b]) => {
        const va = get(a[0], a[1]);
        return va !== -1 && va === get(b[0], b[1]);
      }),
      placeOk: (level) => ringOf(level).length === 8,
      settle: true,
      watch: (level) => ringOf(level),
      genSeed: (level, rng) => YOKAI_RULES.hakuzosu.pairs(level).slice(0, 2).map((p) => p[rng() < 0.5 ? 0 : 1]),
      growOk: (level, get) => YOKAI_RULES.hakuzosu.pairs(level).every((p) => !p.every(([r, c]) => get(r, c) === 1)),
      partial: (level, get) => YOKAI_RULES.hakuzosu.same(level, get).length === 0,
      bad: (level, get) => YOKAI_RULES.hakuzosu.same(level, get).map((p) => p[0]),
      meter: (level, get) => {
        const n = YOKAI_RULES.hakuzosu.pairs(level).filter(([a, b]) => (get(a[0], a[1]) === 1) !== (get(b[0], b[1]) === 1)).length;
        return [`相反 ${n}／4 組`, n === 4 ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'glow', cells: ringOf(level) })
    },
    narikama: {
      // 蒸氣：頭上 3 格圈得比腳下 3 格多
      minSize: 6, oriented: true,
      name: '蒸氣', diagram: 'steam', short: '上面 3 格圈得比下面多',
      desc: '鳴釜的蒸氣往上衝：牠上面那 3 格（左上、上、右上）圈的格數，要比下面那 3 格（左下、下、右下）多。',
      sides: once((level) => {
        const { r, c } = level.yokai;
        return [-1, 1].map((dr) => [-1, 0, 1].map((dc) => [r + dr, c + dc]));
      }),
      placeOk: (level) => ringOf(level).length === 8,
      settle: true,
      watch: (level) => YOKAI_RULES.narikama.sides(level).flat(),
      genSeed: (level, rng) => {
        const up = YOKAI_RULES.narikama.sides(level)[0];
        return [up[1], up[rng() < 0.5 ? 0 : 2]];
      },
      growOk: (level, get) => {
        const [up, down] = YOKAI_RULES.narikama.sides(level).map((s) => tallyOf(s, get)[0]);
        return up > down;
      },
      partial: (level, get) => {
        const [up, down] = YOKAI_RULES.narikama.sides(level).map((s) => tallyOf(s, get));
        return up[1] > down[0];
      },
      bad: (level, get) => {
        const [up, down] = YOKAI_RULES.narikama.sides(level).map((s) => tallyOf(s, get)[0]);
        return up > down ? [] : yokaiCells(level);
      },
      meter: (level, get) => {
        const [up, down] = YOKAI_RULES.narikama.sides(level).map((s) => tallyOf(s, get)[0]);
        return [`上 ${up}・下 ${down}`, up > down ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'glow', cells: YOKAI_RULES.narikama.sides(level).flat() })
    },
    biwabokuboku: {
      // 四弦：橫排、直列各圈 4 格
      minSize: 6,
      name: '四弦', diagram: 'strings_4', short: '橫排、直列各圈 4 格',
      desc: '琵琶有四條弦：琵琶牧牧所在的橫排剛好要圈 4 格，直列也剛好要圈 4 格（都含牠自己）。',
      lines: once((level) => [rowOf(level), colOf(level)]),
      settle: true,
      watch: (level) => YOKAI_RULES.biwabokuboku.lines(level).flat(),
      genSeed: (level, rng) => {
        const { r, c } = level.yokai;
        return [[r, c + (c > 0 && rng() < 0.5 ? -1 : 1)], [r + (r > 0 && rng() < 0.5 ? -1 : 1), c]].filter((q) => inBoard(level, q));
      },
      growOk: (level, get) => YOKAI_RULES.biwabokuboku.lines(level).every((l) => tallyOf(l, get)[0] <= 4),
      partial: (level, get) => YOKAI_RULES.biwabokuboku.lines(level).every((l) => {
        const [lo, hi] = tallyOf(l, get);
        return lo <= 4 && hi >= 4;
      }),
      bad: (level, get) => (YOKAI_RULES.biwabokuboku.lines(level).every((l) => tallyOf(l, get)[0] === 4) ? [] : yokaiCells(level)),
      meter: (level, get) => {
        const [a, b] = YOKAI_RULES.biwabokuboku.lines(level).map((l) => tallyOf(l, get)[0]);
        return [`橫 ${a}・直 ${b}`, a === 4 && b === 4 ? 'ok' : a > 4 || b > 4 ? 'over' : ''];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r], colsAt: [level.yokai.c] })
    },
    ungaikyo: {
      // 照鏡：橫排左右對稱、直列上下對稱（照不到的盤外不算）
      minSize: 6,
      name: '照鏡', diagram: 'looking_glass', short: '左右對稱，上下也對稱',
      desc: '雲外鏡會照出對面：在牠的橫排上，離牠左右一樣遠的兩格要一起圈或一起不圈；直列上下也一樣。對面超出盤面的格子不算。',
      pairs: once((level) => {
        const { r, c } = level.yokai;
        const out = [];
        for (let d = 1; d < level.cols; d++) {
          for (const p of [[[r, c - d], [r, c + d]], [[r - d, c], [r + d, c]]]) if (p.every((q) => inBoard(level, q))) out.push(p);
        }
        return out;
      }),
      split: (level, get) => YOKAI_RULES.ungaikyo.pairs(level).filter(([a, b]) => {
        const va = get(a[0], a[1]);
        const vb = get(b[0], b[1]);
        return va !== -1 && vb !== -1 && va !== vb;
      }),
      placeOk: (level) => YOKAI_RULES.ungaikyo.pairs(level).length >= 4,
      settle: true,
      watch: (level) => YOKAI_RULES.ungaikyo.pairs(level).flat(),
      genSeed: (level, rng) => YOKAI_RULES.ungaikyo.pairs(level)[rng() < 0.5 ? 0 : 1],
      growOk: (level, get) => YOKAI_RULES.ungaikyo.split(level, get).length <= 1,
      partial: (level, get) => YOKAI_RULES.ungaikyo.split(level, get).length === 0,
      bad: (level, get) => YOKAI_RULES.ungaikyo.split(level, get).map(([a, b]) => (get(a[0], a[1]) === 1 ? a : b)),
      meter: (level, get) => {
        const all = YOKAI_RULES.ungaikyo.pairs(level).length;
        const n = all - YOKAI_RULES.ungaikyo.split(level, get).length;
        return [`對稱 ${n}／${all}`, n === all ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'glow', cells: YOKAI_RULES.ungaikyo.pairs(level).flat() })
    },
    tenjoname: {
      // 長舌：從牠頭上一路到盤頂都要圈
      minSize: 6, oriented: true,
      name: '長舌', diagram: 'tongue', short: '正上方一路圈到頂',
      desc: '天井嘗的舌頭要舔到天花板：從牠正上方那格開始，一路到盤頂，整條都必須圈進紅線。',
      tongue: once((level) => Array.from({ length: level.yokai.r }, (_, k) => [k, level.yokai.c])),
      placeOk: (level) => level.yokai.r >= 2 && level.yokai.r < level.rows - 1,
      watch: (level) => YOKAI_RULES.tenjoname.tongue(level),
      genSeed: (level) => YOKAI_RULES.tenjoname.tongue(level).slice().reverse(),
      growOk: () => true,
      partial: (level, get) => YOKAI_RULES.tenjoname.tongue(level).every(([r, c]) => get(r, c) !== 0),
      bad: (level, get) => YOKAI_RULES.tenjoname.tongue(level).filter(([r, c]) => get(r, c) !== 1),
      meter: (level, get) => {
        const t = YOKAI_RULES.tenjoname.tongue(level);
        const n = tallyOf(t, get)[0];
        return [`舌頭 ${n}／${t.length}`, n === t.length ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'glow', cells: YOKAI_RULES.tenjoname.tongue(level) })
    },
    kurabokko: {
      // 點貨：兩個兩個數，橫排、直列都要是雙數
      minSize: 6,
      name: '點貨', diagram: 'even_count', short: '橫排、直列都圈雙數格',
      desc: '倉坊主點貨是兩個兩個數：牠所在的橫排和直列，圈的格數都必須是雙數（2、4、6……，含牠自己）。',
      lines: once((level) => [rowOf(level), colOf(level)]),
      settle: true,
      watch: (level) => YOKAI_RULES.kurabokko.lines(level).flat(),
      growOk: () => true,
      partial: (level, get) => YOKAI_RULES.kurabokko.lines(level).every((l) => {
        const [lo, hi] = tallyOf(l, get);
        return lo !== hi || lo % 2 === 0;
      }),
      bad: (level, get) => (YOKAI_RULES.kurabokko.lines(level).every((l) => tallyOf(l, get)[0] % 2 === 0) ? [] : yokaiCells(level)),
      meter: (level, get) => {
        const [a, b] = YOKAI_RULES.kurabokko.lines(level).map((l) => tallyOf(l, get)[0]);
        return [`橫 ${a}・直 ${b}`, a % 2 === 0 && b % 2 === 0 ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r], colsAt: [level.yokai.c] })
    },
    yamawaro: {
      // 扛木頭：含牠在內，左右連著圈的那一段剛好 4 格長
      minSize: 6, oriented: true,
      name: '扛木頭', diagram: 'log_4', short: '左右連圈剛好 4 格長',
      desc: '山童肩上扛著一根 4 格長的木頭：含牠自己在內，左右連在一起的圈內格剛好要 4 格，不能更長也不能更短。',
      log: (level, get) => {
        const { r, c } = level.yokai;
        let a = c;
        let b = c;
        while (a > 0 && get(r, a - 1) === 1) a--;
        while (b < level.cols - 1 && get(r, b + 1) === 1) b++;
        return b - a + 1;
      },
      settle: true,
      watch: (level) => rowOf(level),
      genSeed: (level, rng) => {
        const { r, c } = level.yokai;
        const lo = Math.max(0, c - 3);
        const a = lo + Math.floor(rng() * (Math.min(c, level.cols - 4) - lo + 1));
        return [a, a + 1, a + 2, a + 3].filter((x) => x !== c).sort((x, y) => Math.abs(x - c) - Math.abs(y - c)).map((x) => [r, x]);
      },
      growOk: (level, get) => YOKAI_RULES.yamawaro.log(level, get) <= 4,
      partial: (level, get) => {
        const { r, c } = level.yokai;
        for (let a = Math.max(0, c - 3); a <= c && a + 4 <= level.cols; a++) {
          if ((a === 0 || get(r, a - 1) !== 1) && (a + 4 === level.cols || get(r, a + 4) !== 1)
            && [a, a + 1, a + 2, a + 3].every((x) => get(r, x) !== 0)) return true;
        }
        return false;
      },
      bad: (level, get) => (YOKAI_RULES.yamawaro.log(level, get) === 4 ? [] : yokaiCells(level)),
      meter: (level, get) => {
        const n = YOKAI_RULES.yamawaro.log(level, get);
        return [`木頭 ${n}／4`, n === 4 ? 'ok' : n > 4 ? 'over' : ''];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r], colsAt: [] })
    },
    shiranui: {
      minSize: 6, oriented: true,
      name: '漁火', diagram: 'fires_3', short: '橫排圈 3 格，互不相連',
      desc: '不知火是海面上一排分開的火光：牠所在的那一橫排，剛好要圈 3 格（含牠自己），而且 3 格彼此不能左右相連。',
      line: once((level) => Array.from({ length: level.cols }, (_, k) => [level.yokai.r, k])),
      // 所有合格的三格組合（含本體、兩兩不相鄰）
      sets: once((level) => {
        const out = [];
        for (let a = 0; a < level.cols; a++) {
          for (let b = a + 2; b < level.cols; b++) {
            for (let c = b + 2; c < level.cols; c++) if ([a, b, c].includes(level.yokai.c)) out.push([a, b, c]);
          }
        }
        return out;
      }),
      settle: true,
      placeOk: (level) => level.yokai.r > 0 && level.yokai.r < level.rows - 1,
      watch: (level) => YOKAI_RULES.shiranui.line(level),
      genSeed: (level, rng) => {
        // 三團火從上面或下面那排繞過去接起來
        const sets = YOKAI_RULES.shiranui.sets(level);
        const [a, b, c] = sets[Math.floor(rng() * sets.length)];
        const { r } = level.yokai;
        const out = [[r, a], [r, b], [r, c]];
        for (const [x, y] of [[a, b], [b, c]]) {
          const rr = rng() < 0.5 ? r - 1 : r + 1;
          for (let k = x; k <= y; k++) out.push([rr, k]);
        }
        return out;
      },
      partial: (level, get) => {
        const { r } = level.yokai;
        return YOKAI_RULES.shiranui.sets(level).some((set) => {
          for (let k = 0; k < level.cols; k++) if (get(r, k) === (set.includes(k) ? 0 : 1)) return false;
          return true;
        });
      },
      bad: (level, get) => {
        const ins = YOKAI_RULES.shiranui.line(level).filter(([r, c]) => get(r, c) === 1);
        const touch = ins.filter(([r, c]) => get(r, c - 1) === 1 || get(r, c + 1) === 1);
        if (touch.length) return touch;
        return ins.length === 3 ? [] : ins.length > 3 ? ins : yokaiCells(level);
      },
      meter: (level, get) => {
        const n = YOKAI_RULES.shiranui.line(level).filter(([r, c]) => get(r, c) === 1).length;
        return [`火光 ${n}／3`, YOKAI_RULES.shiranui.bad(level, get).length ? (n > 3 ? 'over' : '') : 'ok'];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r], colsAt: [] })
    },
    funayurei: {
      minSize: 6, oriented: true,
      name: '無底勺', diagram: 'below_out', short: '正下方整列都要圈外',
      desc: '給船幽靈的勺子不能有底：從牠正下方一路到盤底，整條直列都必須留在紅線外。',
      drop: once((level) => {
        const { r, c } = level.yokai;
        return Array.from({ length: level.rows - r - 1 }, (_, k) => [r + 1 + k, c]);
      }),
      placeOk: (level) => level.yokai.r > 0 && level.rows - 1 - level.yokai.r >= (level.rows >= 7 ? 3 : 2)
        && level.yokai.c > 0 && level.yokai.c < level.cols - 1,
      watch: (level) => YOKAI_RULES.funayurei.drop(level),
      presetOutside: (level) => YOKAI_RULES.funayurei.drop(level),
      partial: (level, get) => YOKAI_RULES.funayurei.drop(level).every(([r, c]) => get(r, c) !== 1),
      bad: (level, get) => YOKAI_RULES.funayurei.drop(level).filter(([r, c]) => get(r, c) === 1),
      marks: (level) => ({ kind: 'leak', cells: YOKAI_RULES.funayurei.drop(level) })
    },
    shin: {
      minSize: 7, oriented: true,
      name: '倒影', diagram: 'reflect', short: '上下緊鄰兩排圈得一樣',
      desc: '海市蜃樓是倒影：緊貼在蜃上面的那一整橫排，和緊貼在牠下面的那一整橫排，圈內圈外要完全相同。',
      pairs: once((level) => {
        const { r, h } = level.yokai;
        return Array.from({ length: level.cols }, (_, k) => [[r - 1, k], [r + h, k]]);
      }),
      diff: (level, get) => YOKAI_RULES.shin.pairs(level).filter(([a, b]) => {
        const va = get(a[0], a[1]);
        const vb = get(b[0], b[1]);
        return va !== -1 && vb !== -1 && va !== vb;
      }),
      settle: true,
      placeOk: (level) => level.yokai.r > 0 && level.yokai.r + level.yokai.h < level.rows,
      watch: (level) => YOKAI_RULES.shin.pairs(level).flat(),
      genSeed: (level, rng) => {
        const { r, c, w, h } = level.yokai;
        const k = c + Math.floor(rng() * w);
        return [[r - 1, k], [r + h, k]];
      },
      growOk: (level, get) => YOKAI_RULES.shin.diff(level, get).length <= 1,
      partial: (level, get) => YOKAI_RULES.shin.diff(level, get).length === 0,
      bad: (level, get) => YOKAI_RULES.shin.diff(level, get).map(([a, b]) => (get(a[0], a[1]) === 1 ? a : b)),
      meter: (level, get) => {
        const n = YOKAI_RULES.shin.diff(level, get).length;
        return [n ? `還有 ${n} 格不同` : '上下相同', n ? '' : 'ok'];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r - 1, level.yokai.r + level.yokai.h], colsAt: [] })
    },
    gaki: {
      minSize: 6,
      name: '吃不飽', diagram: 'ring_max2', short: '周圍 8 格最多圈 2 格',
      desc: '餓鬼喉嚨細得像針，什麼都吞不下：牠周圍一圈 8 格（含斜角）裡，最多只能圈 2 格。',
      placeOk: (level) => ringOf(level).length === 8,
      watch: (level) => ringOf(level),
      partial: (level, get) => ringOf(level).filter(([r, c]) => get(r, c) === 1).length <= 2,
      bad: (level, get) => {
        const ins = ringOf(level).filter(([r, c]) => get(r, c) === 1);
        return ins.length <= 2 ? [] : ins;
      },
      meter: (level, get) => {
        const n = ringOf(level).filter(([r, c]) => get(r, c) === 1).length;
        return [`周圍 ${n}／2`, n > 2 ? 'over' : 'ok'];
      },
      marks: (level) => ({ kind: 'glow', cells: ringOf(level) })
    },
    ubume: {
      minSize: 6, oriented: true,
      name: '越抱越重', diagram: 'heavier', short: '往下每排不能圈更少',
      desc: '產女的孩子越抱越重：從她所在的橫排開始往下，每一排圈的格數都不能比上一排少（可以一樣多）。',
      lines: once((level) => Array.from({ length: level.rows - level.yokai.r }, (_, k) =>
        Array.from({ length: level.cols }, (_x, c) => [level.yokai.r + k, c]))),
      settle: true,
      placeOk: (level) => level.yokai.r > 0 && level.rows - level.yokai.r >= (level.rows >= 7 ? 4 : 3),
      watch: (level) => YOKAI_RULES.ubume.lines(level).flat(),
      genSeed: (level) => {
        const { r, c } = level.yokai;
        return Array.from({ length: level.rows - r - 1 }, (_, k) => [r + 1 + k, c]);
      },
      growOk: (level, get) => {
        const n = YOKAI_RULES.ubume.lines(level).map((line) => tallyOf(line, get)[0]);
        return n.every((v, i) => !i || n[i - 1] - v <= 1);
      },
      partial: (level, get) => {
        let need = 0;
        for (const line of YOKAI_RULES.ubume.lines(level)) {
          const [lo, hi] = tallyOf(line, get);
          need = Math.max(need, lo);
          if (need > hi) return false;
        }
        return true;
      },
      bad: (level, get) => {
        const lines = YOKAI_RULES.ubume.lines(level);
        const n = lines.map((line) => tallyOf(line, get)[0]);
        const out = [];
        for (let i = 1; i < n.length; i++) if (n[i] < n[i - 1]) out.push(...lines[i - 1].filter(([r, c]) => get(r, c) === 1));
        return out;
      },
      meter: (level, get) => {
        const n = YOKAI_RULES.ubume.lines(level).map((line) => tallyOf(line, get)[0]);
        return [`往下 ${n.join('・')}`, n.every((v, i) => !i || v >= n[i - 1]) ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'weight', cells: YOKAI_RULES.ubume.lines(level).map((line) => line[0]) })
    },
    kyokotsu: {
      minSize: 6, oriented: true,
      name: '井繩', diagram: 'rope_5', short: '直列圈 5 格，連成一條',
      desc: '狂骨掛著一條吊桶繩：牠所在的那一直列剛好要圈 5 格（含牠自己），而且上下連成一條，中間不能斷。',
      rope: 5,
      spans: once((level) => {
        const { r } = level.yokai;
        const out = [];
        for (let s = Math.max(0, r - 4); s <= r && s + 5 <= level.rows; s++) out.push(s);
        return out;
      }),
      line: once((level) => Array.from({ length: level.rows }, (_, k) => [k, level.yokai.c])),
      watch: (level) => YOKAI_RULES.kyokotsu.line(level),
      genSeed: (level, rng) => {
        const spans = YOKAI_RULES.kyokotsu.spans(level);
        const s = spans[Math.floor(rng() * spans.length)];
        return Array.from({ length: 5 }, (_, k) => [s + k, level.yokai.c]);
      },
      partial: (level, get) => YOKAI_RULES.kyokotsu.spans(level).some((s) =>
        YOKAI_RULES.kyokotsu.line(level).every(([r, c]) => get(r, c) !== (r >= s && r < s + 5 ? 0 : 1))),
      bad: (level, get) => {
        const line = YOKAI_RULES.kyokotsu.line(level);
        const ins = line.filter(([r, c]) => get(r, c) === 1);
        if (ins.length === 5 && !runBroken(line.map(([r, c]) => get(r, c)))) return [];
        return ins.length > 5 || runBroken(line.map(([r, c]) => get(r, c))) ? ins : yokaiCells(level);
      },
      meter: (level, get) => {
        const n = tallyOf(YOKAI_RULES.kyokotsu.line(level), get)[0];
        return [`井繩 ${n}／5`, n > 5 ? 'over' : YOKAI_RULES.kyokotsu.bad(level, get).length ? '' : 'ok'];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [], colsAt: [level.yokai.c] })
    },
    kasha: {
      minSize: 7,
      name: '鬼車道', diagram: 'track', short: '剛好 1 個方向直通盤邊',
      desc: '火車只有一條路能衝出去：從牠往上下左右看，剛好只有 1 個方向，圈內格能從牠身邊不中斷地直直接到盤邊。',
      // 四個方向，每個方向兩條車道，每條車道是一串格子
      ways: once((level) => {
        const { r, c, w, h } = level.yokai;
        const ws = Array.from({ length: w }, (_, k) => c + k);
        const hs = Array.from({ length: h }, (_, k) => r + k);
        return [
          ws.map((x) => Array.from({ length: r }, (_, k) => [k, x])),
          ws.map((x) => Array.from({ length: level.rows - r - h }, (_, k) => [r + h + k, x])),
          hs.map((y) => Array.from({ length: c }, (_, k) => [y, k])),
          hs.map((y) => Array.from({ length: level.cols - c - w }, (_, k) => [y, c + w + k]))
        ];
      }),
      // [一定通的方向數, 還有可能通的方向數]
      open: (level, get) => {
        let sure = 0;
        let may = 0;
        for (const lanes of YOKAI_RULES.kasha.ways(level)) {
          if (lanes.some((lane) => lane.every(([r, c]) => get(r, c) === 1))) sure++;
          if (lanes.some((lane) => lane.every(([r, c]) => get(r, c) !== 0))) may++;
        }
        return [sure, may];
      },
      settle: true,
      placeOk: (level) => YOKAI_RULES.kasha.ways(level).every((lanes) => lanes[0].length >= (level.rows >= 7 ? 2 : 1)),
      watch: (level) => YOKAI_RULES.kasha.ways(level).flat(2),
      genSeed: (level, rng) => {
        const ways = YOKAI_RULES.kasha.ways(level);
        const lanes = ways[Math.floor(rng() * 4)];
        return lanes[Math.floor(rng() * lanes.length)];
      },
      growOk: (level, get) => YOKAI_RULES.kasha.open(level, get)[0] <= 1,
      partial: (level, get) => {
        const [sure, may] = YOKAI_RULES.kasha.open(level, get);
        return sure <= 1 && may >= 1;
      },
      bad: (level, get) => {
        const [sure] = YOKAI_RULES.kasha.open(level, get);
        if (sure === 1) return [];
        if (!sure) return yokaiCells(level);
        return YOKAI_RULES.kasha.ways(level).flat().filter((lane) => lane.every(([r, c]) => get(r, c) === 1)).flat();
      },
      meter: (level, get) => {
        const [n] = YOKAI_RULES.kasha.open(level, get);
        return [`直通 ${n}／1`, n === 1 ? 'ok' : n ? 'over' : ''];
      },
      marks: (level) => ({ kind: 'glow', cells: YOKAI_RULES.kasha.ways(level).flatMap((lanes, i) => lanes.map((lane) => lane[i % 2 ? lane.length - 1 : 0])) })
    },
    inugami: {
      minSize: 6,
      name: '項圈', diagram: 'collar', short: '周圍 8 格只缺 1 格',
      desc: '犬神的項圈只差一個扣環就解開：牠周圍一圈 8 格（含斜角）裡，剛好圈 7 格，只留 1 格在紅線外。',
      placeOk: (level) => ringOf(level).length === 8,
      watch: (level) => ringOf(level),
      genSeed: (level, rng) => {
        const ring = ringOf(level);
        ring.splice(Math.floor(rng() * ring.length), 1);
        return ring;
      },
      growOk: (level, get) => tallyOf(ringOf(level), get)[0] <= 7,
      partial: (level, get) => {
        const [lo, hi] = tallyOf(ringOf(level), get);
        return lo <= 7 && hi >= 7;
      },
      bad: (level, get) => {
        const ins = ringOf(level).filter(([r, c]) => get(r, c) === 1);
        return ins.length === 7 ? [] : ins.length > 7 ? ins : yokaiCells(level);
      },
      meter: (level, get) => {
        const n = tallyOf(ringOf(level), get)[0];
        return [`項圈 ${n}／7`, n === 7 ? 'ok' : n > 7 ? 'over' : ''];
      },
      marks: (level) => ({ kind: 'glow', cells: ringOf(level) })
    },
    hakutaku: {
      minSize: 7,
      name: '九眼', diagram: 'eyes_9', short: '橫排＋直列共圈 9 格',
      desc: '白澤有九隻眼：把牠所在的整條橫排和整條直列合起來數，剛好要圈 9 格（牠自己算 1 格）。',
      cross: once((level) => {
        const { r, c } = level.yokai;
        return Array.from({ length: level.cols }, (_, k) => [r, k])
          .concat(Array.from({ length: level.rows }, (_, k) => [k, c]).filter(([y]) => y !== r));
      }),
      settle: true,
      watch: (level) => YOKAI_RULES.hakutaku.cross(level),
      growOk: (level, get) => tallyOf(YOKAI_RULES.hakutaku.cross(level), get)[0] <= 9,
      partial: (level, get) => {
        const [lo, hi] = tallyOf(YOKAI_RULES.hakutaku.cross(level), get);
        return lo <= 9 && hi >= 9;
      },
      bad: (level, get) => {
        const ins = YOKAI_RULES.hakutaku.cross(level).filter(([r, c]) => get(r, c) === 1);
        return ins.length === 9 ? [] : ins.length > 9 ? ins : yokaiCells(level);
      },
      meter: (level, get) => {
        const n = tallyOf(YOKAI_RULES.hakutaku.cross(level), get)[0];
        return [`眼睛 ${n}／9`, n === 9 ? 'ok' : n > 9 ? 'over' : ''];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r], colsAt: [level.yokai.c] })
    },
    omukade: {
      minSize: 6, oriented: true,
      name: '節節', diagram: 'segments', short: '上下相鄰兩排格數不同',
      desc: '大蜈蚣的身體一節粗、一節細：任何上下相鄰的兩條橫排，圈的格數都不能一樣（0 格也算）。',
      lines: once((level) => Array.from({ length: level.rows }, (_, r) => Array.from({ length: level.cols }, (_x, c) => [r, c]))),
      same: (level, get) => {
        const n = YOKAI_RULES.omukade.lines(level).map((line) => tallyOf(line, get));
        const out = [];
        for (let i = 1; i < n.length; i++) {
          if (n[i][0] === n[i][1] && n[i - 1][0] === n[i - 1][1] && n[i][0] === n[i - 1][0]) out.push(i);
        }
        return out;
      },
      settle: true,
      watch: (level) => allCells(level),
      growOk: () => true,
      partial: (level, get) => YOKAI_RULES.omukade.same(level, get).length === 0,
      bad: (level, get) => {
        const same = YOKAI_RULES.omukade.same(level, get);
        if (!same.length) return [];
        const lines = YOKAI_RULES.omukade.lines(level);
        return yokaiCells(level).concat(same.flatMap((i) => lines[i].concat(lines[i - 1])).filter(([r, c]) => get(r, c) === 1));
      },
      meter: (level, get) => {
        const n = YOKAI_RULES.omukade.lines(level).map((line) => tallyOf(line, get)[0]);
        return [`各排 ${n.join('・')}`, n.every((v, i) => !i || v !== n[i - 1]) ? 'ok' : ''];
      },
      marks: () => ({ kind: 'none', cells: [] })
    },
    mikoshi: {
      minSize: 6, oriented: true,
      name: '抬頭', diagram: 'tallest', short: '別的直列不能圈得比他多',
      desc: '見越入道最高：他站的那兩條直列，其他直列圈的格數都不能超過它們（一樣多可以）。',
      // [他站的直列, 其他直列]
      cols: once((level) => {
        const { c, w } = level.yokai;
        const all = Array.from({ length: level.cols }, (_, k) => Array.from({ length: level.rows }, (_x, r) => [r, k]));
        return [all.slice(c, c + w), all.filter((_, k) => k < c || k >= c + w)];
      }),
      settle: true,
      placeOk: (level) => level.yokai.r >= 2,
      watch: (level) => allCells(level),
      genSeed: (level, rng) => {
        const { r, c, w } = level.yokai;
        const up = Math.min(r, 2 + Math.floor(rng() * 2));
        const out = [];
        for (let k = 1; k <= up; k++) for (let x = 0; x < w; x++) out.push([r - k, c + x]);
        return out;
      },
      growOk: (level, get) => {
        const [his, rest] = YOKAI_RULES.mikoshi.cols(level).map((ls) => ls.map((l) => tallyOf(l, get)[0]));
        return Math.max(...rest) <= Math.min(...his);
      },
      partial: (level, get) => {
        const [his, rest] = YOKAI_RULES.mikoshi.cols(level).map((ls) => ls.map((l) => tallyOf(l, get)));
        return Math.max(...rest.map((x) => x[0])) <= Math.min(...his.map((x) => x[1]));
      },
      bad: (level, get) => {
        const [his, rest] = YOKAI_RULES.mikoshi.cols(level);
        const top = Math.min(...his.map((l) => tallyOf(l, get)[0]));
        return rest.filter((l) => tallyOf(l, get)[0] > top).flatMap((l) => l.filter(([r, c]) => get(r, c) === 1));
      },
      meter: (level, get) => {
        const [his, rest] = YOKAI_RULES.mikoshi.cols(level).map((ls) => ls.map((l) => tallyOf(l, get)[0]));
        const a = Math.min(...his);
        const b = Math.max(...rest);
        return [`他 ${a}・別列最多 ${b}`, b <= a ? 'ok' : 'over'];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [], colsAt: [level.yokai.c, level.yokai.c + 1] })
    },
    futakuchi: {
      minSize: 6, oriented: true,
      name: '後口多吃', diagram: 'right_more', short: '右邊比左邊多圈 2 格',
      desc: '二口女後面那張嘴吃得比較多：在她所在的橫排上，她右邊圈的格數，剛好要比左邊多 2 格。',
      sides: once((level) => {
        const { r, c } = level.yokai;
        return [Array.from({ length: c }, (_, k) => [r, k]), Array.from({ length: level.cols - c - 1 }, (_, k) => [r, c + 1 + k])];
      }),
      settle: true,
      placeOk: (level) => level.yokai.c >= (level.cols >= 7 ? 2 : 1) && level.cols - 1 - level.yokai.c >= 3,
      watch: (level) => YOKAI_RULES.futakuchi.sides(level).flat(),
      genSeed: (level) => [[level.yokai.r, level.yokai.c + 1], [level.yokai.r, level.yokai.c + 2]],
      growOk: (level, get) => {
        const [a, b] = YOKAI_RULES.futakuchi.sides(level).map((l) => tallyOf(l, get)[0]);
        return Math.abs(b - a - 2) <= 1;
      },
      partial: (level, get) => {
        const [[a0, a1], [b0, b1]] = YOKAI_RULES.futakuchi.sides(level).map((l) => tallyOf(l, get));
        return a0 + 2 <= b1 && b0 <= a1 + 2;
      },
      bad: (level, get) => {
        const [L, R] = YOKAI_RULES.futakuchi.sides(level);
        const d = tallyOf(R, get)[0] - tallyOf(L, get)[0];
        if (d === 2) return [];
        return yokaiCells(level).concat((d > 2 ? R : L).filter(([r, c]) => get(r, c) === 1));
      },
      meter: (level, get) => {
        const [a, b] = YOKAI_RULES.futakuchi.sides(level).map((l) => tallyOf(l, get)[0]);
        return [`左 ${a}・右 ${b}`, b - a === 2 ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r], colsAt: [] })
    },
    yamauba: {
      minSize: 6,
      name: '刀口', diagram: 'blade', short: '剛好 1 段紅線直走滿 5 格',
      desc: '山姥磨的那把刀：整圈紅線裡，剛好要有 1 段一路直直走 5 格以上，其他每一段都不到 5 格。',
      blade: 5,
      long: (level, get) => YOKAI_RULES.shuten.runs(level, get).filter((x) => x.len >= 5),
      // 一次掃完：[已確定的刀口數, 還放不放得下一段]（還沒定的邊都當成可以有線）
      scan: (level, get) => {
        let sure = 0;
        let room = false;
        for (const dir of [0, 1]) {
          const lines = dir ? level.cols : level.rows;
          const len = dir ? level.rows : level.cols;
          for (let i = 0; i <= lines; i++) {
            let n = 0;
            let m = 0;
            for (let k = 0; k < len; k++) {
              const va = dir ? get(k, i - 1) : get(i - 1, k);
              const vb = dir ? get(k, i) : get(i, k);
              const open = va === -1 || vb === -1;
              n = !open && va !== vb ? n + 1 : 0;
              m = open || va !== vb ? m + 1 : 0;
              if (n === 5) sure++;
              if (m === 5) room = true;
            }
          }
        }
        return [sure, room];
      },
      settle: true,
      watch: (level) => allCells(level),
      growOk: (level, get) => YOKAI_RULES.yamauba.scan(level, get)[0] <= 1,
      partial: (level, get) => {
        const [sure, room] = YOKAI_RULES.yamauba.scan(level, get);
        return sure <= 1 && room;
      },
      bad: (level, get) => {
        const long = YOKAI_RULES.yamauba.long(level, get);
        return long.length === 1 ? [] : long.length ? long.flatMap((x) => x.cells) : yokaiCells(level);
      },
      meter: (level, get) => {
        const n = YOKAI_RULES.yamauba.long(level, get).length;
        return [`刀口 ${n}／1`, n === 1 ? 'ok' : n ? 'over' : ''];
      },
      marks: () => ({ kind: 'none', cells: [] })
    },
    nue: {
      minSize: 7,
      name: '四獸', diagram: 'four_diff', short: '上下左右圈的格數都不同',
      desc: '鵺是猿、狸、虎、蛇拼成的：從牠身體直直往上、下、左、右看到盤邊（各兩排寬），四個方向圈的格數都不能一樣，0 格也算一種。',
      ways: once((level) => YOKAI_RULES.kasha.ways(level).map((lanes) => lanes.flat())),
      settle: true,
      placeOk: (level) => YOKAI_RULES.kasha.placeOk(level),
      watch: (level) => YOKAI_RULES.nue.ways(level).flat(),
      growOk: () => true,
      partial: (level, get) => {
        // 四個區間能不能各取一個不同的數：先處理上限最小的，拿最小的可用數
        const used = new Set();
        for (const [lo, hi] of YOKAI_RULES.nue.ways(level).map((l) => tallyOf(l, get)).sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
          let v = lo;
          while (used.has(v)) v++;
          if (v > hi) return false;
          used.add(v);
        }
        return true;
      },
      bad: (level, get) => {
        const ways = YOKAI_RULES.nue.ways(level);
        const n = ways.map((l) => tallyOf(l, get)[0]);
        if (new Set(n).size === 4) return [];
        return yokaiCells(level).concat(ways.filter((_, i) => n.some((v, k) => k !== i && v === n[i])).flat().filter(([r, c]) => get(r, c) === 1));
      },
      meter: (level, get) => {
        const n = YOKAI_RULES.nue.ways(level).map((l) => tallyOf(l, get)[0]);
        return [`上 ${n[0]}・下 ${n[1]}・左 ${n[2]}・右 ${n[3]}`, new Set(n).size === 4 ? 'ok' : ''];
      },
      marks: (level) => ({ kind: 'scroll2', rowsAt: [level.yokai.r, level.yokai.r + 1], colsAt: [level.yokai.c, level.yokai.c + 1] })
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

    // 每格周圍 8 格的編號（從正上方順時針；盤外為 -1），給 connectedAfter 用
    const ring = new Int16Array(n * 8);
    for (let i = 0; i < n; i++) {
      const r = (i / cols) | 0;
      const c = i - r * cols;
      [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]].forEach(([dr, dc], k) => {
        const y = r + dr;
        const x = c + dc;
        ring[i * 8 + k] = y >= 0 && y < rows && x >= 0 && x < cols ? idx(y, x) : -1;
      });
    }
    let sound = true; // 目前的盤面（不含正在試的那格）已通過連通檢查
    /**
     * 第 i 格剛從未知填上值，其餘不變：結果與 connectivityOk() 相同，但多半看周圍一圈就知道。
     * 填 v 會擋住另一邊的路：另一邊在周圍一圈裡還連著，就不會被切開；緊鄰有同邊的格子，自己也就連得上。
     */
    function connectedAfter(i) {
      if (!sound) return connectivityOk();
      const v = g[i];
      const base = i * 8;
      let same = false;
      let arcs = 0;
      for (let k = 0; k < 8; k += 2) {
        const j = ring[base + k];
        const a = j < 0 ? 0 : g[j];
        if (a === v) { same = true; continue; }
        // 上下左右裡走得通的一格：順時針下一個（經過斜角）若也通，就是同一段
        const d = ring[base + k + 1];
        const e = ring[base + ((k + 2) & 7)];
        const dv = d < 0 ? 0 : g[d];
        const ev = e < 0 ? 0 : g[e];
        if (dv === v || ev === v) arcs++;
      }
      return same && arcs <= 1 ? true : connectivityOk();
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
          const ok0 = localOk(r, c) && connectedAfter(i);
          g[i] = 1;
          const ok1 = localOk(r, c) && connectedAfter(i);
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
            const ok = localOk(r, c) && connectedAfter(i) && basic();
            g.set(saved);
            probes++;
            if (!ok) {
              deepSteps++;
              g[i] = 1 - v;
              sound = connectivityOk();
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
        if (localOk(r, c) && connectedAfter(i)) {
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

  const api = { linksOk, extractBoundary, countCellEdges, isSingleSimpleLoop, satisfiesLevel, solveLevel, isDeducible, nextStep, presetGrid, YOKAI_RULES, getRule, getRuleList, yokaiViews, ruleViolations, TAMAMO_TAILS, OROCHI_HEADS };
  root.KekkaiSolver = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
