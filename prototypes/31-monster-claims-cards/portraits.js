// 《魔物保險公司》角色頭像：復古報紙版畫／橡皮章手繪風（Ink & Halftone）。
// DESK_PORTRAIT(key, color, style, mood) 回傳 SVG 字串，viewBox 0 0 100 100。
window.DESK_PORTRAIT = (() => {
const INK = '#241c15';
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

function shade(hex, amt) {
  if (!hex || !hex.startsWith('#')) return hex || '#888';
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// 復古印刷色票收斂：把高飽和數位色壓成暖紙套印色（低彩度、偏暖棕底調）
function vintageInk(hex) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return hex;
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  // 降飽和並往暖米色 (228, 212, 180) 靠攏
  r = Math.round(r * 0.68 + lum * 0.16 + 228 * 0.16);
  g = Math.round(g * 0.66 + lum * 0.17 + 212 * 0.17);
  b = Math.round(b * 0.62 + lum * 0.18 + 180 * 0.20);
  const h = v => Math.max(20, Math.min(242, v)).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

// ---------- 五官 ----------
// 五官（眼、淚、鼻、嘴、眼鏡）一律包在 once() 裡：錯位套色時整組只印一次，不然會疊成兩個
const once = svg => `<g class="face">${svg}</g>`;
// 新聞照可以指定表情：暫時蓋掉角色原本的眼睛、嘴巴樣式（骷髏眼、發光眼這種招牌眼睛保留）
const MOODS = {
  happy: { e: 'happy', m: 'grin' }, angry: { e: 'angry', m: 'fang' }, sad: { e: 'teary', m: 'sad' },
  shock: { e: 'wide', m: 'o' }, sleepy: { e: 'sleepy', m: 'wavy' }, nervous: { e: 'dot', m: 'wavy' },
  smug: { e: 'sleepy', m: 'smile' }, stern: { e: 'angry', m: 'flat' }, proud: { e: 'happy', m: 'smile' }
};
let mood = null;
const eyes = (...a) => once(eyesShape(...a));
function eyesShape(y, gap = 13, style = 'round', cx = 50) {
  // 閉眼類表情連骷髏眼、發光眼也換掉；其他表情保留招牌眼睛
  if (mood && (!['hollow', 'glow'].includes(style) || ['happy', 'sleepy'].includes(mood.e))) style = mood.e;
  const xs = [cx - gap, cx + gap];
  return xs.map((x, i) => {
    if (style === 'dot') return `<circle cx="${x}" cy="${y}" r="3.2" fill="${INK}"/>`;
    if (style === 'sleepy') return `<path d="M${x - 5} ${y} q5 4 10 0" fill="none" ${S}/>`;
    if (style === 'happy') return `<path d="M${x - 5} ${y + 2} q5 -6 10 0" fill="none" ${S}/>`;
    if (style === 'angry') {
      const brow = i === 0 ? `M${x - 6} ${y - 8} l10 4` : `M${x + 6} ${y - 8} l-10 4`;
      return `<circle cx="${x}" cy="${y}" r="5" fill="#fff" ${S}/><circle cx="${x}" cy="${y + 1}" r="2.2" fill="${INK}"/><path d="${brow}" ${S}/>`;
    }
    if (style === 'glow') return `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="5.5" fill="#ffe27a" ${S}/>`;
    if (style === 'hollow') return `<ellipse cx="${x}" cy="${y}" rx="6" ry="7" fill="${INK}"/>`;
    if (style === 'wide') return `<circle cx="${x}" cy="${y}" r="6.5" fill="#fff" ${S}/><circle cx="${x}" cy="${y}" r="1.6" fill="${INK}"/>`;
    if (style === 'teary') return `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" ${S}/><circle cx="${x}" cy="${y + 1.5}" r="2.6" fill="${INK}"/><path d="M${x + 3} ${y + 6} q2 5 0 7 q-2 -2 0 -7" fill="#8fd0ff" stroke="${INK}" stroke-width="1.5"/>`;
    return `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" ${S}/><circle cx="${x}" cy="${y}" r="2.6" fill="${INK}"/>`;
  }).join('');
}
// 獨眼：一顆大眼睛，表情跟 eyes() 同一套
const oneEye = (...a) => once(oneEyeShape(...a));
function oneEyeShape(y, style = 'round', cx = 50) {
  if (mood) style = mood.e;
  if (style === 'sleepy') return `<path d="M${cx - 12} ${y} q12 9 24 0" fill="none" ${S}/>`;
  if (style === 'happy') return `<path d="M${cx - 12} ${y + 5} q12 -14 24 0" fill="none" ${S}/>`;
  const r = style === 'wide' ? 3 : style === 'dot' ? 4.5 : 6;
  const tear = style === 'teary' ? `<path d="M${cx + 9} ${y + 11} q4 8 0 11 q-4 -3 0 -11" fill="#8fd0ff" stroke="${INK}" stroke-width="1.5"/>` : '';
  const brow = style === 'angry' ? `<path d="M${cx - 13} ${y - 15} L${cx} ${y - 9} L${cx + 13} ${y - 15}" fill="none" ${S}/>` : '';
  return `<circle cx="${cx}" cy="${y}" r="13" fill="#fff" ${S}/><circle cx="${cx}" cy="${y + 1}" r="${r}" fill="${INK}"/><circle cx="${cx - 2}" cy="${y - 1}" r="1.4" fill="#fff"/>${brow}${tear}`;
}
const glasses = (...a) => once(glassesShape(...a));
function glassesShape(y, gap = 13, cx = 50) {
  return `<circle cx="${cx - gap}" cy="${y}" r="7.5" fill="rgba(255,255,255,.35)" ${S}/><circle cx="${cx + gap}" cy="${y}" r="7.5" fill="rgba(255,255,255,.35)" ${S}/><path d="M${cx - gap + 7.5} ${y} h${2 * gap - 15}" ${S}/>`;
}
const mouth = (...a) => once(mouthShape(...a));
function mouthShape(y, style = 'smile', cx = 50) {
  if (mood) style = mood.m;
  if (style === 'o') return `<ellipse cx="${cx}" cy="${y}" rx="4" ry="5" fill="${INK}"/>`;
  if (style === 'flat') return `<path d="M${cx - 6} ${y} h12" ${S}/>`;
  if (style === 'sad') return `<path d="M${cx - 7} ${y + 3} q7 -7 14 0" fill="none" ${S}/>`;
  if (style === 'fang') return `<path d="M${cx - 9} ${y} q9 7 18 0" fill="none" ${S}/><path d="M${cx - 5} ${y + 2} l2 6 l2 -5 M${cx + 5} ${y + 2} l-2 6 l-2 -5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  if (style === 'grin') return `<path d="M${cx - 10} ${y - 3} h20 q-1 12 -10 12 q-9 0 -10 -12 z" fill="#c8383f" ${S}/>`;
  if (style === 'wavy') return `<path d="M${cx - 8} ${y} q2 -3 4 0 q2 3 4 0 q2 -3 4 0 q2 3 4 0" fill="none" ${S}/>`;
  return `<path d="M${cx - 7} ${y} q7 7 14 0" fill="none" ${S}/>`;
}
const blush = (y, gap = 22, cx = 50) => `<ellipse cx="${cx - gap}" cy="${y}" rx="5" ry="3" fill="#ff8f8f" opacity=".55"/><ellipse cx="${cx + gap}" cy="${y}" rx="5" ry="3" fill="#ff8f8f" opacity=".55"/>`;

// ---------- 身體 ----------
const blob = c => `<path d="M50 14 C66 30 86 46 86 66 C86 84 70 92 50 92 C30 92 14 84 14 66 C14 46 34 30 50 14 Z" fill="${c}" ${S}/><path d="M30 58 q-4 -12 6 -22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
const head = (c, y = 54, r = 28) => `<path d="M22 96 q28 -22 56 0" fill="${shade(c, -40)}" ${S}/><circle cx="50" cy="${y}" r="${r}" fill="${c}" ${S}/>`;
const skin = '#f7d2b0';

function chest(c, open) {
  const lid = open
    ? `<path d="M18 40 L22 16 Q50 6 78 16 L82 40 Z" fill="${shade(c, 15)}" ${S}/>`
    : `<path d="M16 44 Q16 22 50 22 Q84 22 84 44 Z" fill="${shade(c, 15)}" ${S}/>`;
  const body = `<rect x="16" y="44" width="68" height="44" rx="4" fill="${c}" ${S}/><path d="M16 56 h68" ${S}/><rect x="44" y="48" width="12" height="14" rx="2" fill="#f5d35a" ${S}/>`;
  return lid + body;
}

function skull(c) {
  return `<path d="M24 52 Q24 18 50 18 Q76 18 76 52 Q76 64 66 68 L66 82 L34 82 L34 68 Q24 64 24 52 Z" fill="${c}" ${S}/><path d="M42 74 v8 M50 74 v8 M58 74 v8" ${S}/>${once(`<path d="M50 56 l-4 8 h8 z" fill="${INK}"/>`)}`;
}

const horns = (c = '#3a2f4a') => `<path d="M30 36 Q18 22 22 8 Q30 22 40 28 Z" fill="${c}" ${S}/><path d="M70 36 Q82 22 78 8 Q70 22 60 28 Z" fill="${c}" ${S}/>`;
const crown = (y = 24) => `<path d="M34 ${y + 8} L36 ${y - 6} L43 ${y + 2} L50 ${y - 10} L57 ${y + 2} L64 ${y - 6} L66 ${y + 8} Z" fill="#f5d35a" ${S}/>`;
const hair = (c, style) => {
  if (style === 'spiky') return `<path d="M22 50 L24 30 L32 34 L36 20 L44 30 L52 16 L58 30 L66 20 L68 34 L76 30 L78 50 Q76 32 50 30 Q24 32 22 50 Z" fill="${c}" ${S}/>`;
  if (style === 'bun') return `<circle cx="50" cy="20" r="9" fill="${c}" ${S}/><path d="M22 54 Q20 26 50 26 Q80 26 78 54 Q70 36 50 36 Q30 36 22 54 Z" fill="${c}" ${S}/>`;
  if (style === 'long') return `<path d="M20 80 Q14 30 50 24 Q86 30 80 80 L72 80 Q74 44 50 40 Q26 44 28 80 Z" fill="${c}" ${S}/>`;
  if (style === 'slick') return `<path d="M22 50 Q22 24 50 24 Q78 24 78 50 Q66 34 40 38 Q30 40 22 50 Z" fill="${c}" ${S}/>`;
  return `<path d="M22 52 Q22 24 50 24 Q78 24 78 52 Q72 38 50 38 Q28 38 22 52 Z" fill="${c}" ${S}/>`;
};

// ---------- 角色 ----------
const P = {
  slime: c => blob(c) + eyes(62, 12) + mouth(74) + blush(72, 22),
  intern: c => blob(c) + `<path d="M38 82 l12 -8 l12 8 l-12 10 z" fill="#5b8fd6" ${S}/>` + eyes(60, 12, 'happy') + mouth(70, 'o') + `<rect x="58" y="34" width="20" height="14" rx="2" fill="#fff" ${S} transform="rotate(12 68 41)"/>`,
  fireslime: c => `<path d="M30 40 Q34 18 44 24 Q48 6 56 20 Q66 10 70 36" fill="#ffd25a" ${S}/>` + blob(c) + eyes(62, 12, 'angry') + mouth(76, 'grin'),
  mimic: c => chest(c, true) + `<path d="M22 40 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="#fff" ${S}/>` + `<path d="M40 40 q10 18 20 0" fill="#e2556b" ${S}/>` + eyes(30, 14, 'teary'),
  mimicUnion: c => chest(c, false) + eyes(34, 13, 'angry') + `<rect x="58" y="4" width="34" height="18" rx="2" fill="#fff" ${S}/><path d="M75 22 v20" ${S}/><path d="M62 13 h26" stroke="${INK}" stroke-width="2"/>`,
  box: c => chest(c, false) + `<path d="M30 70 h40 M30 78 h40" stroke="${shade(c, -40)}" stroke-width="2"/>` + eyes(34, 13, 'dot'),
  boss: c => skull(c) + `<path d="M22 40 Q22 10 50 10 Q78 10 78 40 L70 34 Q50 24 30 34 Z" fill="#7a5a3a" ${S}/><path d="M50 10 v-6" ${S}/><circle cx="50" cy="4" r="3" fill="#e2556b" ${S}/>` + eyes(48, 12, 'hollow'),
  skeleton: c => skull(c) + eyes(46, 12, 'hollow'),
  accountant: c => skull(c) + eyes(46, 12, 'hollow') + glasses(46, 12) + `<path d="M8 96 l14 -26 h16 l-6 26 z" fill="#fff" ${S}/><path d="M16 80 h12 M14 86 h12" stroke="${INK}" stroke-width="2"/>`,
  dragon: c => `<path d="M24 40 L12 14 L34 30 Z M76 40 L88 14 L66 30 Z" fill="${shade(c, -30)}" ${S}/><path d="M20 56 Q20 26 50 24 Q80 26 80 56 Q80 70 70 74 L70 86 Q50 94 30 86 L30 74 Q20 70 20 56 Z" fill="${c}" ${S}/><ellipse cx="50" cy="74" rx="18" ry="10" fill="${shade(c, 30)}" ${S}/><circle cx="43" cy="72" r="2" fill="${INK}"/><circle cx="57" cy="72" r="2" fill="${INK}"/>` + eyes(48, 14, 'angry') + `<path d="M60 86 q4 6 10 4" fill="none" ${S}/>`,
  tavern: c => head(c, 56, 26) + `<path d="M22 48 L6 36 L24 40 Z M78 48 L94 36 L76 40 Z" fill="${c}" ${S}/><path d="M23 48 Q24 24 50 23 Q76 24 77 48 Q50 36 23 48 Z" fill="#e8112d" ${S}/><path d="M74 40 L95 24 L92 40 L98 52 Z" fill="#e8112d" ${S}/>` + eyes(54, 11) + mouth(76, 'smile') + `<path d="M50 66 Q38 58 24 72 Q36 80 50 71 Q64 80 76 72 Q62 58 50 66 Z" fill="#fff" ${S}/>`,
  goblin: c => head(c, 56, 26) + `<path d="M22 48 L6 36 L24 40 Z M78 48 L94 36 L76 40 Z" fill="${c}" ${S}/>` + eyes(52, 11, 'teary') + mouth(68, 'sad') + `<path d="M64 20 q6 -8 10 0 q0 6 -6 8 v4" fill="none" stroke="#fff" stroke-width="3"/>`,
  trapper: c => head(c, 56, 26) + `<path d="M22 48 L8 38 L24 42 Z M78 48 L92 38 L76 42 Z" fill="${c}" ${S}/><path d="M24 44 h52" stroke="#5a3a2a" stroke-width="6"/>` + glasses(46, 11) + mouth(68, 'flat') + `<path d="M70 70 l18 18 M84 70 l-6 6" stroke="#9aa" stroke-width="5" stroke-linecap="round"/>`,
  vampire: c => `<path d="M10 96 L22 60 L50 74 L78 60 L90 96 Z" fill="#2b1a2a" ${S}/><path d="M22 60 L14 40 L36 62 Z M78 60 L86 40 L64 62 Z" fill="${c}" ${S}/>` + `<circle cx="50" cy="48" r="24" fill="#e8e4f0" ${S}/>` + hair('#2b1a2a', 'slick') + eyes(48, 10, 'angry') + mouth(62, 'fang'),
  treant: c => `<circle cx="30" cy="24" r="16" fill="#5aa04a" ${S}/><circle cx="70" cy="24" r="16" fill="#5aa04a" ${S}/><circle cx="50" cy="16" r="16" fill="#6ab45a" ${S}/><path d="M26 96 L30 34 Q50 26 70 34 L74 96 Z" fill="${c}" ${S}/>` + `<path d="M34 80 l8 -4 M58 84 l8 -6 M36 66 l6 2" stroke="${INK}" stroke-width="2"/><text x="56" y="76" font-size="9" fill="${INK}" font-weight="900">A♥</text>` + eyes(50, 10, 'sleepy') + mouth(62, 'wavy'),
  ghost: c => `<path d="M22 90 L22 46 Q22 16 50 16 Q78 16 78 46 L78 90 L68 82 L59 90 L50 82 L41 90 L32 82 Z" fill="${c}" ${S}/><path d="M30 26 q6 -6 14 -6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M62 14 l10 -8 l4 10 z" fill="#e59ac0" ${S}/>` + eyes(48, 12, 'sleepy') + mouth(62, 'o') + blush(58, 20),
  gargoyle: c => `<path d="M20 62 Q2 40 8 20 Q20 36 30 40 Z M80 62 Q98 40 92 20 Q80 36 70 40 Z" fill="${shade(c, -20)}" ${S}/><path d="M28 30 L26 12 L38 24 Z M72 30 L74 12 L62 24 Z" fill="${c}" ${S}/>` + `<rect x="24" y="24" width="52" height="56" rx="14" fill="${c}" ${S}/><path d="M34 40 l8 6 M60 70 l8 -4 M30 66 l6 4" stroke="${INK}" stroke-width="2"/>` + eyes(48, 12, 'angry') + mouth(66, 'grin') + `<rect x="20" y="80" width="60" height="12" fill="${shade(c, -30)}" ${S}/>`,
  mirror: c => `<ellipse cx="50" cy="52" rx="32" ry="40" fill="#c9a04a" ${S}/><ellipse cx="50" cy="52" rx="24" ry="32" fill="${c}" ${S}/><path d="M36 30 l10 -6 M34 40 l18 -12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M58 40 l8 14 l-10 8 l8 12" fill="none" stroke="${INK}" stroke-width="2"/>` + eyes(52, 10, 'sleepy') + mouth(66, 'sad'),

  // ---------- 人形 ----------
  hero: c => head(skin, 54, 26) + `<path d="M22 96 q28 -22 56 0" fill="#5b8fd6" ${S}/>` + hair(c, 'spiky') + eyes(54, 11) + mouth(68) + blush(64, 18) + `<path d="M88 28 L94 38 L94 74 L82 74 L82 38 Z" fill="#dfe6ee" ${S}/><path d="M88 40 V68" stroke="${INK}" stroke-width="1.5"/><path d="M76 74 H100 V80 H76 Z" fill="#ffc91f" ${S}/><path d="M85 80 H91 V95 H85 Z" fill="#8a5a3a" ${S}/>`,
  isekai: c => `<path d="M22 96 q28 -22 56 0" fill="#3a3a4a" ${S}/><path d="M44 80 l6 16 l6 -16 z" fill="#e2556b" ${S}/>` + `<circle cx="50" cy="54" r="26" fill="${skin}" ${S}/>` + hair(c, 'slick') + glasses(54, 11) + mouth(68) + `<rect x="64" y="70" width="24" height="16" rx="2" fill="#fff" ${S} transform="rotate(-12 76 78)"/>`,
  king: c => `<path d="M14 96 q36 -30 72 0" fill="#3a2f4a" ${S}/>` + horns() + `<circle cx="50" cy="54" r="26" fill="${c}" ${S}/>` + crown(28) + eyes(52, 11, 'angry') + mouth(68, 'fang'),
  imp: c => `<path d="M78 80 q16 -4 12 -20 l6 -4 l-2 8" fill="none" ${S}/>` + horns('#7a2a4a') + head(c, 56, 24) + eyes(54, 10, 'angry') + mouth(68, 'grin') + `<rect x="6" y="64" width="22" height="28" rx="2" fill="#fff" ${S}/><path d="M10 72 h14 M10 78 h14 M10 84 h10" stroke="${INK}" stroke-width="2"/>`,
  mom: c => `<path d="M18 96 q32 -26 64 0" fill="${c}" ${S}/>` + `<path d="M34 34 Q24 22 28 12 Q36 22 42 28 Z M66 34 Q76 22 72 12 Q64 22 58 28 Z" fill="#3a2f4a" ${S}/>` + `<circle cx="50" cy="54" r="26" fill="#c9b2e0" ${S}/>` + hair('#9a8aaa', 'bun') + eyes(54, 11, 'happy') + mouth(68) + blush(64, 18) + `<path d="M36 82 q14 8 28 0" fill="none" stroke="#fff" stroke-width="4"/>`,
  heroMom: c => `<path d="M18 96 q32 -26 64 0" fill="#e0a86a" ${S}/>` + `<circle cx="50" cy="54" r="26" fill="${skin}" ${S}/>` + hair('#a5643a', 'bun') + eyes(54, 11, 'happy') + mouth(68) + blush(64, 18) + `<rect x="66" y="74" width="24" height="16" rx="3" fill="#f0c890" ${S}/><circle cx="72" cy="80" r="2" fill="${INK}"/><circle cx="82" cy="84" r="2" fill="${INK}"/>`,
  guild: c => head(skin, 54, 26) + `<path d="M22 96 q28 -22 56 0" fill="${c}" ${S}/><path d="M22 48 Q22 22 50 22 Q78 22 78 48 Z" fill="#cfd6e0" ${S}/><path d="M50 22 v26" stroke="${INK}" stroke-width="2"/>` + eyes(56, 11, 'angry') + mouth(70, 'flat'),
  union: c => head(skin, 54, 26) + `<path d="M22 96 q28 -22 56 0" fill="${c}" ${S}/>` + hair('#5a3a2a', 'short') + eyes(54, 11, 'angry') + mouth(70, 'o') + `<path d="M84 96 V52" ${S}/><rect x="70" y="30" width="28" height="22" rx="2" fill="#e2556b" ${S}/><text x="74" y="46" font-size="12" font-weight="900" fill="#fff">✕!</text>`,
  mayor: c => head(skin, 56, 26) + `<path d="M22 96 q28 -22 56 0" fill="${c}" ${S}/><path d="M30 70 Q50 100 70 70 Q50 78 30 70 Z" fill="#fff" ${S}/>` + eyes(52, 11, 'happy') + `<path d="M28 34 h44 l-6 -14 h-32 z" fill="#5a3a2a" ${S}/><path d="M20 36 h60" ${S}/>`,
  chef: c => head(skin, 58, 24) + `<path d="M22 96 q28 -22 56 0" fill="#fff" ${S}/><path d="M32 38 Q22 24 34 18 Q40 4 52 12 Q64 4 68 18 Q80 24 68 38 Z" fill="#fff" ${S}/>` + eyes(58, 10, 'sleepy') + mouth(70, 'wavy') + `<path d="M84 96 L84 64" stroke="#8a5a3a" stroke-width="4"/><ellipse cx="84" cy="60" rx="7" ry="5" fill="#cfd6e0" ${S}/>`,
  bard: c => head(skin, 56, 24) + `<path d="M22 96 q28 -22 56 0" fill="${c}" ${S}/><path d="M24 42 Q30 22 54 24 Q72 26 76 42 Z" fill="${c}" ${S}/><path d="M64 28 Q84 6 90 18 Q80 20 70 32" fill="#f5d35a" ${S}/>` + eyes(56, 10, 'teary') + mouth(68, 'o') + `<ellipse cx="18" cy="78" rx="10" ry="13" fill="#c08a52" ${S}/><path d="M18 66 V40" ${S}/>`,
  merchant: c => head(skin, 54, 24) + `<path d="M22 96 q28 -22 56 0" fill="#7a5a3a" ${S}/><path d="M24 44 h52 L64 22 h-28 Z" fill="#6a4a2a" ${S}/>` + eyes(54, 10, 'sleepy') + mouth(66, 'grin') + `<path d="M70 66 q20 -2 22 16 q-2 14 -22 12 q-6 -14 0 -28 z" fill="${c}" ${S}/><path d="M74 72 h14" stroke="${INK}" stroke-width="2"/>`,
  reporter: c => `<path d="M22 96 q28 -22 56 0" fill="${c}" ${S}/><path d="M16 46 Q4 30 10 18 Q20 32 30 36 Z M84 46 Q96 30 90 18 Q80 32 70 36 Z" fill="${c}" ${S}/>` + `<circle cx="50" cy="52" r="24" fill="${shade(c, 20)}" ${S}/>` + eyes(52, 10) + mouth(64, 'fang') + `<rect x="62" y="68" width="24" height="26" rx="2" fill="#fff" ${S}/><path d="M66 76 h16 M66 82 h16 M66 88 h10" stroke="${INK}" stroke-width="2"/><path d="M58 64 l14 -20" stroke="#f5d35a" stroke-width="4" stroke-linecap="round"/>`,
  tour: c => head(skin, 56, 24) + `<path d="M22 96 q28 -22 56 0" fill="${c}" ${S}/><path d="M18 40 h64 M30 40 Q30 22 50 22 Q70 22 70 40" fill="#f5e08a" ${S}/>` + eyes(56, 10, 'happy') + mouth(68) + `<path d="M84 96 V44" ${S}/><path d="M84 44 l-20 6 l20 6 z" fill="#e2556b" ${S}/>`,
  // ---------- 第二批（2026-12-25） ----------
  // 沒有頭，雙手端著一頂空頭盔（開發者定案：頭盔上不畫臉）。表情用脖子上的火演：生氣變大變紅、難過縮小、嚇到炸開
  // 套印的墨線不會被前面的東西蓋住，所以頭盔要整頂放在身體裡面，線才不會打架
  dullahan: c => {
    const e = mood ? mood.e : '', big = 'M36 30 Q20 18 33 7 Q35 13 41 0 Q46 9 51 1 Q56 9 62 0 Q65 12 69 7 Q80 19 64 30 Z', mid = 'M39 30 Q28 21 37 11 Q39 17 46 3 Q51 13 56 8 Q58 13 62 12 Q71 21 61 30 Z';
    const fire = e === 'angry' ? [big, '#e0523f'] : e === 'wide' ? [big, '#8fc7e8'] : ['teary', 'sleepy'].includes(e) ? ['M42 30 Q35 25 42 20 Q45 22 49 14 Q61 22 58 30 Z', '#b9d6e6'] : [mid, '#8fc7e8'];
    return `<path d="${fire[0]}" fill="${fire[1]}" ${S}/><path d="M36 31 H64 L67 40 H33 Z" fill="${shade(c, 45)}" ${S}/><path d="M33 40 H67 Q74 47 75 58 L95 62 L88 98 H12 L5 62 L25 58 Q26 47 33 40 Z" fill="${c}" ${S}/><path d="M33 40 Q12 30 3 48 Q1 56 5 62 L25 58 Q26 47 33 40 Z M67 40 Q88 30 97 48 Q99 56 95 62 L75 58 Q74 47 67 40 Z" fill="${shade(c, 45)}" ${S}/><path d="M29 66 Q30 48 50 45 Q70 48 71 66 L72 88 L50 95 L28 88 Z" fill="#d9b25c" ${S}/><path d="M33 65 L50 69 L67 65 V72 L50 76 L33 72 Z" fill="${INK}" ${S}/><path d="M50 45 V69 M50 76 V95 M39 81 V86 M61 81 V86" fill="none" ${S}/><path d="M13 78 Q21 73 28 77 V88 Q20 93 15 88 Z M87 78 Q79 73 72 77 V88 Q80 93 85 88 Z" fill="${shade(c, 45)}" ${S}/>`;
  },
  // 上班族狼：西裝領帶、旁分的頭髮
  werewolf: c => `<path d="M12 98 Q16 82 50 80 Q84 82 88 98 Z" fill="#4d5a78" ${S}/><path d="M38 80 L50 98 L62 80 Z" fill="#fff" ${S}/><path d="M46 84 h8 l3 14 h-14 Z" fill="#c8383f" ${S}/><path d="M22 40 L18 8 L42 24 Z M78 40 L82 8 L58 24 Z" fill="${c}" ${S}/><path d="M24 32 L23 17 L34 25 Z M76 32 L77 17 L66 25 Z" fill="#e8a79a" ${S}/><path d="M22 44 Q24 20 50 20 Q76 20 78 44 L88 54 L78 57 L84 68 L70 68 Q64 84 50 84 Q36 84 30 68 L16 68 L22 57 L12 54 Z" fill="${c}" ${S}/><path d="M34 62 Q36 53 50 53 Q64 53 66 62 Q66 80 50 80 Q34 80 34 62 Z" fill="#f0e6d2" ${S}/><path d="M26 34 Q34 14 62 20 Q74 24 75 35 Q58 34 46 26 Q40 34 26 34 Z" fill="#3b2c22" ${S}/><path d="M43 55 Q50 50 57 55 Q55 62 50 62 Q45 62 43 55 Z" fill="${INK}"/>` + eyes(44, 14) + mouth(70),
  // 一大團白毛，中間露一張藍臉
  yeti: c => `<path d="M8 98 L4 82 L12 78 L6 62 L15 58 L12 42 L22 38 L22 22 L34 22 L38 8 L49 15 L60 6 L66 19 L79 19 L79 34 L90 39 L86 54 L95 62 L88 74 L96 84 L92 98 Z" fill="${c}" ${S}/><path d="M29 50 Q28 33 50 33 Q72 33 71 50 Q72 73 50 74 Q28 73 29 50 Z" fill="#8fb6d9" ${S}/><path d="M28 40 L36 43 L40 33 L47 41 L53 32 L59 41 L66 34 L72 41 L68 28 H32 Z" fill="${c}" ${S}/><path d="M22 80 l6 8 l5 -8 M66 82 l6 8 l5 -8 M44 86 l6 7 l5 -7" fill="none" ${S}/>` + eyes(52, 10) + mouth(65),
  // 坐在浴缸裡，尾巴從另一頭翹出來
  mermaid: c => `<path d="M70 72 Q86 62 82 44 Q74 36 66 40 Q74 26 86 32 Q92 20 98 30 Q99 42 91 46 Q96 68 80 80 Z" fill="${c}" ${S}/><path d="M16 74 Q8 34 26 18 Q44 4 62 18 Q76 34 68 74 Z" fill="#b0503f" ${S}/><path d="M25 44 Q24 20 43 20 Q62 20 61 44 Q61 66 43 67 Q25 66 25 44 Z" fill="#f3d3b0" ${S}/><path d="M23 42 Q24 16 44 15 Q64 17 63 42 Q56 34 52 25 Q42 36 23 42 Z" fill="#b0503f" ${S}/><path d="M56 20 l4 -8 l4 7 l8 0 l-5 6 l2 8 l-8 -4 l-7 3 l2 -7 Z" fill="#ffd45a" ${S}/><path d="M8 72 H92 Q92 94 78 95 H22 Q8 94 8 72 Z" fill="#fff" ${S}/><path d="M4 68 H96 V76 H4 Z" fill="#dfe6ea" ${S}/><path d="M24 95 l-3 4 M76 95 l3 4" ${S}/><circle cx="20" cy="65" r="5" fill="#fff" ${S}/><circle cx="70" cy="64" r="4" fill="#fff" ${S}/>` + eyes(45, 9, 'round', 43) + mouth(57, 'smile', 43),
  // 頭盔打開，裡面是空的，只有眼睛
  armor: c => `<path d="M8 98 Q12 80 34 78 H66 Q88 80 92 98 Z" fill="${shade(c, -20)}" ${S}/><path d="M50 18 Q42 0 64 3 Q88 6 88 34 Q78 20 56 20 Z" fill="#c8383f" ${S}/><path d="M22 52 Q20 16 50 16 Q80 16 78 52 V66 Q76 84 50 86 Q24 84 22 66 Z" fill="${c}" ${S}/><path d="M28 40 H72 V60 H28 Z" fill="#7f86a0" ${S}/><path d="M22 38 Q24 26 50 25 Q76 26 78 38 L72 42 H28 Z" fill="${shade(c, 30)}" ${S}/><circle cx="25" cy="42" r="3.5" fill="#ffd45a" ${S}/><circle cx="75" cy="42" r="3.5" fill="#ffd45a" ${S}/><path d="M30 80 V84 M70 80 V84" ${S}/>` + eyes(51, 11, 'glow') + mouth(73),
  medusa: c => `<path d="M16 98 Q20 84 50 82 Q80 84 84 98 Z" fill="#7a5a8a" ${S}/>`
    + [['M30 44 Q8 44 10 62 Q12 72 20 68', 20, 68], ['M30 36 Q10 30 8 44', 8, 44], ['M36 30 Q20 20 18 10', 18, 11], ['M46 28 Q38 14 44 6', 44, 7], ['M56 28 Q66 14 60 6', 60, 7], ['M64 30 Q80 20 82 10', 82, 11], ['M70 36 Q90 30 92 44', 92, 44], ['M70 44 Q92 44 90 62 Q88 72 80 68', 80, 68]]
      .map(([d, x, y]) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>` + once(`<circle cx="${x - 1.8}" cy="${y}" r="1.3" fill="${INK}"/><circle cx="${x + 1.8}" cy="${y}" r="1.3" fill="${INK}"/>`)).join('')
    + `<circle cx="50" cy="54" r="25" fill="${shade(c, 55)}" ${S}/>` + once(`<path d="M27 38 h46" ${S}/><ellipse cx="39" cy="39" rx="8.5" ry="5.5" fill="#5b4a7a" ${S}/><ellipse cx="61" cy="39" rx="8.5" ry="5.5" fill="#5b4a7a" ${S}/><path d="M35 38 l4 -2 M57 38 l4 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`) + eyes(58, 11, 'sleepy') + mouth(70) + blush(66, 17),
  cerberus: c => {
    const dog = (tr, e, m) => `<g transform="${tr}"><path d="M26 40 L14 14 L42 26 Z M74 40 L86 14 L58 26 Z" fill="${shade(c, -30)}" ${S}/><path d="M22 48 Q22 22 50 22 Q78 22 78 48 Q78 82 50 84 Q22 82 22 48 Z" fill="${c}" ${S}/><ellipse cx="50" cy="68" rx="17" ry="13" fill="${shade(c, 55)}" ${S}/>` + eyes(47, 13, e) + once(`<ellipse cx="50" cy="60" rx="5" ry="3.6" fill="${INK}"/>`) + mouth(70, m) + '</g>';
    return `<path d="M12 98 Q14 62 50 58 Q86 62 88 98 Z" fill="${shade(c, -20)}" ${S}/>` + dog('translate(0 25) rotate(-8 30 50) scale(.5)', 'angry', 'fang') + dog('translate(50 25) rotate(8 30 50) scale(.5)', 'teary', 'sad') + dog('translate(15 -2) scale(.7)', 'happy', 'grin') + `<path d="M22 72 Q50 84 78 72 L79 80 Q50 92 21 80 Z" fill="#c8383f" ${S}/>`;
  },
  mummy: c => `<path d="M16 98 Q20 84 50 82 Q80 84 84 98 Z" fill="${shade(c, -18)}" ${S}/><path d="M24 50 Q24 18 50 18 Q76 18 76 50 Q76 84 50 84 Q24 84 24 50 Z" fill="${c}" ${S}/><path d="M27 34 Q50 24 73 32 M34 23 Q54 30 70 25 M25 62 Q44 72 74 60 M32 74 Q52 68 70 73" fill="none" stroke="${INK}" stroke-width="2"/><path d="M25 42 Q50 34 75 42 L75 58 Q50 64 25 56 Z" fill="#b98f6a" ${S}/><path d="M74 34 Q92 30 88 48 Q84 60 94 68" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M74 34 Q92 30 88 48 Q84 60 94 68" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>` + eyes(49, 11) + mouth(71, 'wavy'),
  cyclops: c => `<path d="M10 98 Q16 84 50 83 Q84 84 90 98 Z" fill="#8a5a3a" ${S}/><path d="M22 52 Q20 18 50 18 Q80 18 78 52 Q80 84 50 86 Q20 84 22 52 Z" fill="${c}" ${S}/><path d="M50 20 L44 4 L58 18 Z" fill="#f0e2c0" ${S}/><path d="M22 52 q-9 -4 -8 5 q1 8 9 7 M78 52 q9 -4 8 5 q-1 8 -9 7" fill="${c}" ${S}/>` + oneEye(46) + mouth(71) + blush(66, 19),
  reaper: c => `<path d="M86 98 L80 14" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M86 98 L80 14" stroke="#8a5a3a" stroke-width="3.5" stroke-linecap="round"/><path d="M84 14 Q58 -2 34 14 Q60 10 82 26 Z" fill="#cfd6e0" ${S}/><path d="M12 98 Q12 24 48 20 Q82 24 80 98 Z" fill="${c}" ${S}/><path d="M24 58 Q24 32 48 32 Q72 32 72 58 Q72 80 48 84 Q24 80 24 58 Z" fill="#2b2433" ${S}/><path d="M30 56 Q30 38 48 38 Q66 38 66 56 Q66 66 60 69 L59 78 L37 78 L36 69 Q30 66 30 56 Z" fill="#efe9da" ${S}/>` + eyes(55, 8.5, 'hollow', 48) + mouth(71, 'smile', 48),
  rookie: c => `<path d="M84 4 L90 14 L88 76 L76 76 L76 14 Z" fill="#dfe6ee" ${S}/><path d="M68 76 H97 V82 H68 Z" fill="#c9a04a" ${S}/><path d="M78 82 H87 V97 H78 Z" fill="#8a5a3a" ${S}/><path d="M22 60 Q6 62 10 82 Q20 80 28 70 Z" fill="${c}" ${S}/>` + head(skin, 58, 23) + `<path d="M20 96 q28 -22 54 0" fill="#7f9a5a" ${S}/><path d="M27 56 Q30 42 42 46 Q50 38 58 46 Q70 42 73 56 L73 46 H27 Z" fill="${c}" ${S}/><path d="M22 46 Q22 18 50 18 Q78 18 78 46 Q50 36 22 46 Z" fill="#cfd6e0" ${S}/><path d="M50 18 v20" stroke="${INK}" stroke-width="2"/>` + eyes(59, 10) + mouth(71) + blush(68, 16)
};

// ---------- 畫風 ----------
// woodcut：復古報紙版畫／橡皮章手繪風（預設）；stamp_lite：縮圖用輕量版畫風；line／clay／paper／paint 保留相容
const DEFS = {
  woodcut: `<filter id="fx-woodcut" x="-8%" y="-8%" width="116%" height="116%">
    <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="5" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="2.1" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <pattern id="pat-dots" width="6" height="6" patternUnits="userSpaceOnUse">
    <circle cx="3" cy="3" r="1.2" fill="#241c15" opacity=".22"/>
  </pattern>
  <pattern id="pat-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
    <line x1="0" y1="0" x2="0" y2="6" stroke="#241c15" stroke-width="1" opacity=".2"/>
  </pattern>`,
  stamp_lite: `<pattern id="pat-dots" width="6" height="6" patternUnits="userSpaceOnUse">
    <circle cx="3" cy="3" r="1.1" fill="#241c15" opacity=".2"/>
  </pattern>`,
  clay: `<filter id="fx-clay" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="blur"/>
    <feDiffuseLighting in="blur" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="dif"><feDistantLight azimuth="235" elevation="50"/></feDiffuseLighting>
    <feComposite in="SourceGraphic" in2="dif" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="lit"/>
    <feSpecularLighting in="blur" surfaceScale="5" specularConstant=".55" specularExponent="22" lighting-color="#fff" result="spec"><fePointLight x="28" y="8" z="70"/></feSpecularLighting>
    <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>
    <feComposite in="lit" in2="specIn" operator="arithmetic" k2="1" k3="1"/>
  </filter>
  <filter id="fx-drop" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#2b2118" flood-opacity=".35"/></filter>`,
  paper: `<filter id="fx-paper" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0.6" dy="1.6" stdDeviation="0.9" flood-color="#2b2118" flood-opacity=".45"/></filter>
  <filter id="fx-grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .35 0 0 0 0" result="g0"/><feColorMatrix in="g0" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gi"/><feFlood flood-color="#2b2118" flood-opacity=".18"/><feComposite in2="n" operator="in" result="dark"/><feComposite in="dark" in2="SourceAlpha" operator="in" result="darkIn"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="darkIn"/></feMerge></filter>`,
  paint: `<filter id="fx-paint" x="-20%" y="-20%" width="140%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="7" result="w"/>
    <feDisplacementMap in="SourceGraphic" in2="w" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation=".6" result="soft0"/><feComponentTransfer in="soft0" result="soft"><feFuncA type="linear" slope=".92"/></feComponentTransfer>
    <feMorphology in="SourceAlpha" operator="erode" radius="1.4" result="er"/>
    <feComposite in="SourceAlpha" in2="er" operator="out" result="edge"/>
    <feDisplacementMap in="edge" in2="w" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="edgeD"/>
    <feFlood flood-color="#2b2118" flood-opacity=".38"/><feComposite in2="edgeD" operator="in" result="edgeC"/>
    <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="2" result="p"/><feColorMatrix in="p" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.2 .55" result="pw"/>
    <feComposite in="pw" in2="soft" operator="in" result="tex"/>
    <feMerge><feMergeNode in="soft"/><feMergeNode in="tex"/><feMergeNode in="edgeC"/></feMerge>
  </filter>`
};

// 把粗描邊拿掉：有填色的形狀改用該畫風的濾鏡；眼白留細線；線條（嘴巴、眉毛）保留但變細
function restyle(svg, style) {
  return svg.replace(/<(path|circle|ellipse|rect)\b([^>]*?)\/>/g, (m, tag, attrs) => {
    const fill = (attrs.match(/fill="([^"]*)"/) || [])[1];
    const strokeAttr = /stroke="#241c15" stroke-width="3"/;
    if (!fill || fill === 'none') {
      return `<${tag}${attrs.replace(strokeAttr, 'stroke="#241c15" stroke-width="2.4"')}/>`;
    }
    if (fill === '#fff') {
      return `<${tag}${attrs.replace(strokeAttr, 'stroke="rgba(36,28,21,.45)" stroke-width="1.2"')}/>`;
    }
    if (fill === INK) return m;
    const f = style === 'clay' ? 'fx-clay' : style === 'paper' ? 'fx-paper' : null;
    const a = attrs.replace(strokeAttr, '');
    return `<${tag}${a}${f ? ` filter="url(#${f})"` : ''}/>`;
  });
}

// 橡皮章錯位套印：微錯位填色＋上層銳利墨線（移除雜亂虛線圓與粗網點）
function woodcutLayer(svg, useFilter) {
  const faces = [];
  const body = svg.replace(/<g class="face">.*?<\/g>/gs, m => { faces.push(m); return `@m${faces.length - 1}@`; });
  // 位移的那層只留色塊：線條、墨色小圖形、文字都只由上層印一次
  const offsetFill = body
    .replace(/@m\d+@/g, '')
    .replace(/<text\b.*?<\/text>/gs, '')
    .replace(/stroke="[^"]*"/g, 'stroke="none"')
    .replace(/fill="#241c15"/g, 'fill="none"')
    .replace(/fill="#fff"/g, 'fill="#fbf5e8"');
  const inkLines = body.replace(/fill="(?!none)([^"]+)"/g, (m, c) =>
    (c === INK || c === '#fff') ? m : 'fill="none"'
  ).replace(/@m(\d+)@/g, (_, i) => faces[i]);
  const inner = `<g transform="translate(1.8 1.8)">${offsetFill}</g>${inkLines}`;
  return useFilter ? `<g filter="url(#fx-woodcut)">${inner}</g>` : inner;
}

let style = 'woodcut';
function portrait(key, color, st = style, md = null) {
  const draw = P[key];
  if (!draw) return null;
  mood = MOODS[md] || null;
  let body;
  const col = (st === 'woodcut' || st === 'stamp_lite') ? vintageInk(color) : color;
  try { body = draw(col); } finally { mood = null; }
  let wrap = body;
  if (st === 'woodcut' || st === 'stamp_lite') {
    wrap = woodcutLayer(body, st === 'woodcut');
  } else if (st !== 'line') {
    body = restyle(body, st);
    if (st === 'clay') wrap = `<g filter="url(#fx-drop)">${body}</g>`;
    else if (st === 'paper') wrap = `<g filter="url(#fx-grain)">${body}</g>`;
    else wrap = `<g filter="url(#fx-paint)">${body}</g>`;
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${DEFS[st] || ''}</defs>${wrap}</svg>`;
}
portrait.setStyle = st => { style = st; };
portrait.styles = ['woodcut', 'stamp_lite', 'line', 'clay', 'paper', 'paint'];
portrait.moods = Object.keys(MOODS);
return portrait;
})();
