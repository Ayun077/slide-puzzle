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

  function satisfiesLevel(level, grid) {
    const { rows, cols } = level;
    if (!isSingleSimpleLoop(grid, rows, cols)) return false;
    const { H, V } = extractBoundary(grid, rows, cols);
    if (level.yokai) {
      const { r: yr, c: yc, w, h } = level.yokai;
      for (let dr = 0; dr < h; dr++) {
        for (let dc = 0; dc < w; dc++) if (grid[yr + dr][yc + dc] !== 1) return false;
      }
    }
    for (const [r, c] of level.spirits || []) if (grid[r][c] !== 1) return false;
    for (const [r, c] of level.cats || []) if (grid[r][c] !== 0) return false;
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
    if (level.yokai) {
      const { r: yr, c: yc, w, h } = level.yokai;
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

    // 預設格先做一次完整檢查
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) if (g[idx(r, c)] !== -1 && !localOk(r, c)) return [];
    }
    if (!connectivityOk()) return [];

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
    if (aborted) return null;
    return solutions;
  }

  const api = { extractBoundary, countCellEdges, isSingleSimpleLoop, satisfiesLevel, solveLevel };
  root.KekkaiSolver = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
