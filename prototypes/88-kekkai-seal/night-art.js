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
  // 本領：小尺寸（22～34px）也看得出是什麼，用實物＋亮面＋一兩筆細節
  const t = (d, f = 'none', w = 1.6) => `<path d="${d}" fill="${f}" stroke-width="${w}"/>`;
  const hl = (d) => `<path d="${d}" fill="none" stroke="#fffaf0" stroke-width="2.2" opacity=".85"/>`;
  const K = '#3a2a1c';
  const SKILL = {
    // 照路：提燈（上下黑蓋、竹骨、紅紋、透光）
    teru: p('M24 2v5') + p('M17 7h14v4H17Z', K) + p('M14 11h20c5 7 5 19 0 26H14c-5-7-5-19 0-26Z', G)
      + `<ellipse cx="24" cy="24" rx="7" ry="9" fill="#fbe6a6" stroke="none"/>` + t('M12 17.5h24M10.6 24h26.8M12 30.5h24')
      + c(24, 24, 4, R) + p('M17 37h14v4H17Z', K) + t('M4 19l-3-1.5M4 29l-3 1.5M44 19l3-1.5M44 29l3 1.5', 'none', 2.4),
    // 點數：算盤（木框、橫梁、紅金算珠）
    kazoe: p('M4 9h40v30H4Z', B) + t('M8 13h32v22H8Z', '#f3e7c8', 2) + t('M14 13v22M24 13v22M34 13v22', 'none', 1.6)
      + t('M8 20h32', 'none', 2.4) + [14, 24, 34].map((x, i) => `<ellipse cx="${x}" cy="16.5" rx="4.4" ry="2.8" fill="${R}" stroke-width="1.4"/>`
        + `<ellipse cx="${x}" cy="${i === 1 ? 24.5 : 31}" rx="4.4" ry="2.8" fill="${G}" stroke-width="1.4"/>`).join(''),
    // 洗淨：大水滴＋濺起的小水珠＋水紋
    arau: p('M22 4c8 11 12 17 12 24a12 12 0 0 1-24 0c0-7 4-13 12-24Z', S) + hl('M16 27c0 4 2 7 5 8')
      + p('M38 9c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6Z', S) + p('M40 25c1.5 2 2 3 2 4a2 2 0 0 1-4 0c0-1 .5-2 2-4Z', S)
      + t('M4 44c6-3 12-3 18 0s12 3 18 0', 'none', 2.2),
    // 擋刀：盾＋金邊＋紅底白巴紋
    tate: p('M24 3l17 6c1 18-5 28-17 34C12 37 6 27 7 9Z', N) + t('M24 8l12 4c0 13-4 21-12 26-8-5-12-13-12-26Z', 'none', 2)
      + c(24, 22, 7, R) + `<path d="M24 15a7 7 0 0 1 0 14a3.5 3.5 0 0 1 0-7a3.5 3.5 0 0 0 0-7Z" fill="${W}" stroke="none"/>` + c(24, 18.5, 1.2, R),
    // 添火：火盆裡三層火（紅、金、白芯）＋火星
    hi: p('M10 36h28l-4 8H14Z', K) + t('M8 36h32', 'none', 3) + flame(24, 26, 1.5, R) + flame(24, 30, 0.95, G)
      + `<path d="M24 26c2 2 3 4 3 6a3 3 0 0 1-6 0c0-2 1-4 3-6Z" fill="${W}" stroke="none"/>` + c(10, 12, 1.4, G) + c(38, 8, 1.4, G) + c(40, 20, 1, R),
    // 招財：疊在一起的兩枚小判（金、刻紋、紅印）
    fuku: `<ellipse cx="31" cy="27" rx="11" ry="15" fill="#c98a28"/>` + `<ellipse cx="19" cy="22" rx="12" ry="17" fill="${G}"/>`
      + t('M12 14h14M11 20h16M11 26h16M12 32h14', 'none', 1.3) + p('M15 19h8v7h-8Z', R) + hl('M12 11c2-3 5-4 7-4'),
    // 開眼：睜大的妖眼（眼睫、金虹膜、紅瞳光）
    me: p('M3 25C12 11 36 11 45 25 36 39 12 39 3 25Z', W) + c(24, 25, 9, G) + c(24, 25, 4.5, '#17100d')
      + `<circle cx="21.5" cy="22" r="2" fill="${W}" stroke="none"/>` + t('M10 15l-3-4M17 12l-1.5-4.5M24 11V6M31 12l1.5-4.5M38 15l3-4', 'none', 2.2),
    // 換籤：六角籤筒，紅頭籤抽出一半＋繞圈箭頭
    kuji: t('M17 20 14 8M22 20l-1-12', 'none', 2.4) + p('M29 20l4-15', 'none') + `<path d="M31.4 3.2l4 1-1.3 5-4-1Z" fill="${R}" stroke-width="1.6"/>`
      + p('M12 20h24l-2 24H14Z', B) + p('M12 20h24v6H12Z', R) + t('M19 30h10v10H19Z', W, 2) + t('M22 33h4M22 36.5h4', 'none', 1.4)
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
