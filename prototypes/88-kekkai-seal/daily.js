(function (root) {
  'use strict';

  // 每日急件：以日期為種子，從第二、三章題庫挑一關，再做旋轉／鏡射變換。
  // 旋轉與鏡射不改變謎題結構，因此原關卡的唯一解性質會完整保留。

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

    let yokai = null;
    if (level.yokai) {
      const { r, c, w, h } = level.yokai;
      const a = mapV(r, c);
      const b = mapV(r + h, c + w);
      const r0 = Math.min(a[0], b[0]);
      const c0 = Math.min(a[1], b[1]);
      yokai = {
        id: level.yokai.id,
        r: r0,
        c: c0,
        w: Math.abs(a[1] - b[1]),
        h: Math.abs(a[0] - b[0])
      };
    }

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
      yokai
    };
  }

  /** 第二章起的關卡才放進每日題庫（第一章太簡單） */
  const DAILY_MIN_CHAPTER = 2;

  /**
   * 依日期鍵（YYYY-MM-DD）產生每日關卡。
   * 回傳 { level, baseIdx, transform }，level.id 會改成 `daily-YYYYMMDD`。
   */
  function buildDailyLevel(levels, dateKey) {
    const pool = [];
    levels.forEach((l, idx) => {
      if ((l.chapter || 1) >= DAILY_MIN_CHAPTER) pool.push(idx);
    });
    if (pool.length === 0) levels.forEach((_, idx) => pool.push(idx));

    const rng = createRng(hashSeed(`kekkai-daily:${dateKey}`));
    const baseIdx = pool[Math.floor(rng() * pool.length)];
    const transform = 1 + Math.floor(rng() * 7); // 1..7，避免與原關卡完全相同
    const level = transformLevel(levels[baseIdx], transform);
    level.id = `daily-${dateKey.replace(/-/g, '')}`;
    level.baseId = levels[baseIdx].id;
    return { level, baseIdx, transform };
  }

  /** 傳回 dateKey 的前一天（YYYY-MM-DD），以本地日期計算 */
  function previousDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d - 1);
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${dt.getFullYear()}-${mm}-${dd}`;
  }

  const api = { hashSeed, createRng, transformLevel, buildDailyLevel, previousDateKey };
  root.KekkaiDaily = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
