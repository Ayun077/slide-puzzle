'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Extract horizontal and vertical boundary edges from a 0/1 inside-outside grid.
 * Out-of-bounds is treated as 0 (outside).
 * H[r][c] is active (true) if cell (r-1, c) != cell (r, c), for 0 <= r <= rows, 0 <= c < cols.
 * V[r][c] is active (true) if cell (r, c-1) != cell (r, c), for 0 <= r < rows, 0 <= c <= cols.
 */
function extractBoundary(grid, rows, cols) {
  const H = Array.from({ length: rows + 1 }, () => Array(cols).fill(false));
  const V = Array.from({ length: rows }, () => Array(cols + 1).fill(false));

  const get = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : 0);

  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      H[r][c] = get(r - 1, c) !== get(r, c);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= cols; c++) {
      V[r][c] = get(r, c - 1) !== get(r, c);
    }
  }
  return { H, V };
}

/**
 * Count active boundary edges around cell (r, c).
 */
function countCellEdges(H, V, r, c) {
  let cnt = 0;
  if (H[r][c]) cnt++;
  if (H[r + 1][c]) cnt++;
  if (V[r][c]) cnt++;
  if (V[r][c + 1]) cnt++;
  return cnt;
}

/**
 * Verify that the active boundary forms a single simple closed loop:
 * 1. At least one active edge.
 * 2. Every vertex with degree > 0 has degree === 2 (no branching, no diagonal pinch).
 * 3. All active edges belong to 1 connected component.
 */
function isSingleSimpleLoop(grid, rows, cols) {
  const { H, V } = extractBoundary(grid, rows, cols);
  let totalEdges = 0;
  const adj = new Map();

  const key = (vr, vc) => `${vr},${vc}`;
  const addEdge = (r1, c1, r2, c2) => {
    totalEdges++;
    const k1 = key(r1, c1);
    const k2 = key(r2, c2);
    if (!adj.has(k1)) adj.set(k1, []);
    if (!adj.has(k2)) adj.set(k2, []);
    adj.get(k1).push(k2);
    adj.get(k2).push(k1);
  };

  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (H[r][c]) addEdge(r, c, r, c + 1);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= cols; c++) {
      if (V[r][c]) addEdge(r, c, r + 1, c);
    }
  }

  if (totalEdges === 0) return false;

  for (const neighbors of adj.values()) {
    if (neighbors.length !== 2) return false;
  }

  // BFS from first vertex
  const start = adj.keys().next().value;
  const visited = new Set([start]);
  const queue = [start];
  let idx = 0;
  while (idx < queue.length) {
    const cur = queue[idx++];
    for (const nxt of adj.get(cur)) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }

  return visited.size === adj.size;
}

/**
 * Check all level constraints against a complete 0/1 grid.
 */
function satisfiesLevel(level, grid) {
  const { rows, cols } = level;
  if (!isSingleSimpleLoop(grid, rows, cols)) return false;

  const { H, V } = extractBoundary(grid, rows, cols);

  if (level.yokai) {
    const { r: yr, c: yc, w, h } = level.yokai;
    for (let dr = 0; dr < h; dr++) {
      for (let dc = 0; dc < w; dc++) {
        if (grid[yr + dr][yc + dc] !== 1) return false;
      }
    }
  }
  for (const [r, c] of level.spirits || []) {
    if (grid[r][c] !== 1) return false;
  }
  for (const [r, c] of level.cats || []) {
    if (grid[r][c] !== 0) return false;
  }
  for (const clue of level.clues || []) {
    const cnt = countCellEdges(H, V, clue.r, clue.c);
    if (clue.liar) {
      if (cnt === clue.val) return false;
    } else {
      if (cnt !== clue.val) return false;
    }
  }
  for (const e of level.fixedEdges || []) {
    const active = e.type === 'h' ? H[e.r][e.c] : V[e.r][e.c];
    if (!active) return false;
  }
  for (const e of level.blockedEdges || []) {
    const active = e.type === 'h' ? H[e.r][e.c] : V[e.r][e.c];
    if (active) return false;
  }
  return true;
}

/**
 * Exact backtracking solver with partial feasibility pruning.
 * Returns up to `limit` valid solutions (default 2, to check uniqueness).
 */
function solveLevel(level, limit = 2) {
  const { rows, cols } = level;
  // -1 = unassigned, 0 = outside, 1 = inside
  const grid = Array.from({ length: rows }, () => Array(cols).fill(-1));

  // Pre-assign yokai footprint (1), spirits (1), and cats (0)
  if (level.yokai) {
    const { r: yr, c: yc, w, h } = level.yokai;
    for (let dr = 0; dr < h; dr++) {
      for (let dc = 0; dc < w; dc++) {
        grid[yr + dr][yc + dc] = 1;
      }
    }
  }
  for (const [r, c] of level.spirits || []) {
    if (grid[r][c] === 0) return [];
    grid[r][c] = 1;
  }
  for (const [r, c] of level.cats || []) {
    if (grid[r][c] === 1) return [];
    grid[r][c] = 0;
  }

  const clueMap = Array.from({ length: rows }, () => Array(cols).fill(null));
  for (const clue of level.clues || []) {
    clueMap[clue.r][clue.c] = clue;
  }

  const fixedEdges = level.fixedEdges || [];
  const blockedEdges = level.blockedEdges || [];

  const getCell = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : 0);

  function edgeState(type, r, c) {
    const a = type === 'h' ? getCell(r - 1, c) : getCell(r, c - 1);
    const b = getCell(r, c);
    if (a === -1 || b === -1) return -1;
    return a !== b ? 1 : 0;
  }

  function isPartiallyValid() {
    // Check fixed & blocked edges
    for (const e of fixedEdges) {
      const st = edgeState(e.type, e.r, e.c);
      if (st === 0) return false;
    }
    for (const e of blockedEdges) {
      const st = edgeState(e.type, e.r, e.c);
      if (st === 1) return false;
    }

    // Check clues
    for (const clue of level.clues || []) {
      const { r, c, val, liar } = clue;
      const center = grid[r][c];
      if (center === -1) continue;
      const dirs = [
        getCell(r - 1, c),
        getCell(r + 1, c),
        getCell(r, c - 1),
        getCell(r, c + 1)
      ];
      let minEdges = 0;
      let maxEdges = 0;
      for (const n of dirs) {
        if (n === -1) {
          maxEdges++;
        } else if (n !== center) {
          minEdges++;
          maxEdges++;
        }
      }
      if (!liar) {
        if (val < minEdges || val > maxEdges) return false;
      } else {
        if (minEdges === maxEdges && minEdges === val) return false;
      }
    }

    // Check no 2x2 diagonal pinch (1 0 / 0 1 or 0 1 / 1 0) at any interior vertex
    for (let vr = 1; vr < rows; vr++) {
      for (let vc = 1; vc < cols; vc++) {
        const tl = grid[vr - 1][vc - 1];
        const tr = grid[vr - 1][vc];
        const bl = grid[vr][vc - 1];
        const br = grid[vr][vc];
        if (tl !== -1 && tr !== -1 && bl !== -1 && br !== -1) {
          if (tl === br && tr === bl && tl !== tr) return false;
        }
      }
    }

    return true;
  }

  // Build list of unassigned cells, prioritizing cells with clues or neighbors of clues
  const unassigned = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === -1) {
        unassigned.push([r, c]);
      }
    }
  }

  const solutions = [];

  function backtrack(idx) {
    if (solutions.length >= limit) return;
    if (idx === unassigned.length) {
      if (satisfiesLevel(level, grid)) {
        solutions.push(grid.map((row) => row.slice()));
      }
      return;
    }

    const [r, c] = unassigned[idx];
    for (const val of [0, 1]) {
      grid[r][c] = val;
      if (isPartiallyValid()) {
        backtrack(idx + 1);
        if (solutions.length >= limit) break;
      }
    }
    grid[r][c] = -1;
  }

  if (isPartiallyValid()) {
    backtrack(0);
  }
  return solutions;
}

if (require.main === module) {
  const levelsPath = path.join(__dirname, 'levels.js');
  if (!fs.existsSync(levelsPath)) {
    console.error('levels.js not found!');
    process.exit(1);
  }
  const loaded = require(levelsPath);
  const levels = Array.isArray(loaded) ? loaded : loaded.KEKKAI_LEVELS;
  let allPass = true;

  for (const level of levels) {
    const start = Date.now();
    const solValid = satisfiesLevel(level, level.solution);
    const sols = solveLevel(level, 2);
    const ms = Date.now() - start;

    if (!solValid) {
      console.error(`Level ${level.id} (${level.title}): FAIL - provided solution does not satisfy constraints!`);
      allPass = false;
    } else if (sols.length === 0) {
      console.error(`Level ${level.id} (${level.title}): FAIL - solver found 0 solutions!`);
      allPass = false;
    } else if (sols.length > 1) {
      console.error(`Level ${level.id} (${level.title}): FAIL - multiple solutions found (${sols.length}+)! (${ms}ms)`);
      allPass = false;
    } else {
      console.log(`Level ${String(level.id).padStart(2, '0')} [${level.rows}x${level.cols}] ${level.title}: PASS (unique solution, ${ms}ms)`);
    }
  }

  // 每日急件：驗證題庫中每一關的 7 種旋轉／鏡射變換都仍是唯一解，且正解一致
  const Daily = require(path.join(__dirname, 'daily.js'));
  let dailyChecked = 0;
  levels.forEach((level) => {
    if ((level.chapter || 1) < 2) return;
    for (let k = 1; k < 8; k++) {
      const t = Daily.transformLevel(level, k);
      const sols = solveLevel(t, 2);
      const same = sols.length === 1 && JSON.stringify(sols[0]) === JSON.stringify(t.solution);
      if (!satisfiesLevel(t, t.solution) || !same) {
        console.error(`Daily transform k=${k} of level ${level.id}: FAIL (solutions=${sols.length})`);
        allPass = false;
      }
      dailyChecked++;
    }
  });

  // 連續 60 天的每日題都能產生，且日期前一天計算正確
  for (let i = 0; i < 60; i++) {
    const dt = new Date(2026, 11, 1 + i);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const { level } = Daily.buildDailyLevel(levels, key);
    if (!satisfiesLevel(level, level.solution)) {
      console.error(`Daily ${key}: FAIL - generated level invalid`);
      allPass = false;
    }
  }
  if (Daily.previousDateKey('2027-01-01') !== '2026-12-31' || Daily.previousDateKey('2028-03-01') !== '2028-02-29') {
    console.error('previousDateKey: FAIL');
    allPass = false;
  }
  console.log(`Daily transforms checked: ${dailyChecked}`);

  if (!allPass) {
    process.exit(1);
  }
  console.log(`\nAll ${levels.length}/${levels.length} levels verified with unique single-simple-loop solutions.`);
}

module.exports = { extractBoundary, countCellEdges, isSingleSimpleLoop, satisfiesLevel, solveLevel };
