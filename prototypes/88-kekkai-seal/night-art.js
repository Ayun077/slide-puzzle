(function (root) {
  'use strict';
  // 夜巡用的手繪粗線小圖（48×48）：夜符、本領、怪事
  const R = '#c83c32', G = '#e0a83a', N = '#39507f', W = '#fffaf0', B = '#8c5f37', S = '#a9c3d8';
  const p = (d, f = 'none') => `<path d="${d}" fill="${f}"/>`;
  const c = (x, y, r, f = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const flame = (x, y, k, f) => p(`M${x} ${y - 12 * k}c${6 * k} ${6 * k} ${8 * k} ${9 * k} ${8 * k} ${14 * k}a${8 * k} ${8 * k} 0 0 1 ${-16 * k} 0c0 ${-4 * k} ${3 * k} ${-6 * k} ${8 * k} ${-14 * k}Z`, f);
  const FU = {
    tento: p('M17 12h14M19 38h10M24 5v7') + p('M14 14h20c4 6 4 16 0 22H14c-4-6-4-16 0-22Z', G) + p('M24 20v10M19 25h10'),
    yoku: p('M17 13c-10 8-13 28-3 30h20c10-2 7-22-3-30Z', G) + p('M15 7l4 6h10l4-6-5 2-4-3-4 3Z', W) + c(24, 29, 6, R),
    tameshi: p('M19 6h10v13l5 7H14l5-7Z', B) + p('M12 26h24v8H12Z', R) + p('M10 42h28'),
    renka: flame(16, 24, 1, R) + flame(32, 28, 1, G) + p('M10 43c9 2 19 2 28 0'),
    mekakushi: p('M5 22c10 12 28 12 38 0M11 29l-4 6M19 32l-2 7M29 32l2 7M37 29l4 6'),
    kiro: p('M9 12h30v5H9Z', R) + p('M14 17v25M34 17v25M14 24h20') + p('M24 43V30M19 35l5-6 5 6'),
    karimei: c(24, 11, 6, W) + p('M8 21h32l-8 8 4 15H12l4-15Z', W) + p('M24 27v8M20 31h8'),
    kewashi: p('M3 41 17 13l8 13 6-8 14 23Z', S) + p('M11 25l6 3 5-5'),
    kaidan: p('M11 36c-9 0-8-14 0-14 0-13 18-15 21-3 12-1 12 17 2 17Z', N) + p('M14 27c5-6 15-6 20 0-5 6-15 6-20 0Z', W) + c(24, 27, 2.4, R),
    futago: p('M5 9h20v14c0 9-20 9-20 0Z', W) + p('M22 18h21v14c0 10-21 10-21 0Z', R) + p('M11 16v2M19 14v1M28 26v2M37 26v2M29 34c2 2 6 2 8 0'),
    zanshoku: p('M17 28h14v12H17Z', W) + p('M9 40h30l-4 4H13Z', B) + p('M24 28v-5') + flame(24, 14, 0.75, R),
    kanpeki: p('M41 4 25 22l-6 3 2-6Z', B) + p('M19 25c-13 2-16 14-7 16 10 2 20-1 26-8') + p('M26 32l5 5 10-12')
  };
  const SKILL = {
    teru: p('M17 10h14v5H17ZM15 15h18c4 6 4 14 0 20H15c-4-6-4-14 0-20Z', G) + p('M17 40h14M4 25h3M41 25h3'),
    kazoe: p('M6 9h36v30H6ZM6 20h36', W) + c(15, 14.5, 3, R) + c(26, 14.5, 3, R) + c(15, 27, 3, G) + c(25, 33, 3, G) + c(35, 27, 3, G),
    arau: p('M24 5c9 12 13 18 13 25a13 13 0 0 1-26 0c0-7 4-13 13-25Z', S) + p('M18 31c0 4 3 7 6 7'),
    tate: p('M24 5l16 6c1 17-5 27-16 32C13 38 7 28 8 11Z', N) + p('M24 12v24M15 21h18'),
    hi: flame(24, 23, 1.45, R) + flame(24, 31, 0.6, G),
    fuku: c(24, 24, 18, G) + p('M18 18h12v12H18Z', W),
    me: p('M4 24C13 10 35 10 44 24 35 38 13 38 4 24Z', W) + c(24, 24, 6.5, R),
    kuji: p('M17 18 13 5M24 18V4M31 18l5-12') + p('M13 18h22l-3 25H16Z', B) + p('M13 18h22v6H13Z', R)
  };
  const ODD = {
    blind: p('M7 17c9-7 25-7 34 0v12c-9 6-25 6-34 0Z', N) + p('M41 21l5-4M41 25l5 5'),
    heavy: p('M4 17h24c8 0 8-11 1-11-4 0-5 4-3 6M4 25h34c8 0 7 12 0 12-4 0-5-4-3-6M4 33h17c6 0 6 10 0 10'),
    incense: p('M24 41V16') + p('M11 41h26l-3 4H14Z', B) + c(24, 14, 2.5, R) + p('M24 9c-6-3 5-4 0-7'),
    dry: p('M7 42l5-13 8 8Z', B) + p('M12 29l8-8 8 8-8 8Z', R) + p('M28 18l9-11 6 6-11 9ZM21 12l2 4M36 30l4 1', B)
  };
  const svg = (body) => `<svg class="nt-ic" viewBox="0 0 48 48" aria-hidden="true"><g stroke="#17100d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  root.KekkaiNightArt = {
    fu: (id) => svg(FU[id] || ''),
    skill: (id) => svg(SKILL[id] || ''),
    odd: (id) => svg(ODD[id] || '')
  };
})(window);
