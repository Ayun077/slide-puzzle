// 《魔物保險公司》角色頭像：全部用程式畫的原創 SVG（粗描邊、扁平色塊、大眼睛）。
// DESK_PORTRAIT(key, color) 回傳 SVG 字串，viewBox 0 0 100 100。
window.DESK_PORTRAIT = (() => {
const INK = '#2b2118';
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ---------- 五官 ----------
// 新聞照可以指定表情：暫時蓋掉角色原本的眼睛、嘴巴樣式（骷髏眼、發光眼這種招牌眼睛保留）
const MOODS = {
  happy: { e: 'happy', m: 'grin' }, angry: { e: 'angry', m: 'fang' }, sad: { e: 'teary', m: 'sad' },
  shock: { e: 'wide', m: 'o' }, sleepy: { e: 'sleepy', m: 'wavy' }, nervous: { e: 'dot', m: 'wavy' },
  smug: { e: 'sleepy', m: 'smile' }, stern: { e: 'angry', m: 'flat' }, proud: { e: 'happy', m: 'smile' }
};
let mood = null;
function eyes(y, gap = 13, style = 'round', cx = 50) {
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
    if (style === 'hollow') return `<ellipse cx="${x}" cy="${y}" rx="6" ry="7" fill="${INK}"/><circle cx="${x + 1}" cy="${y + 1}" r="1.6" fill="#ffe27a"/>`;
    if (style === 'wide') return `<circle cx="${x}" cy="${y}" r="6.5" fill="#fff" ${S}/><circle cx="${x}" cy="${y}" r="1.6" fill="${INK}"/>`;
    if (style === 'teary') return `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" ${S}/><circle cx="${x}" cy="${y + 1.5}" r="2.6" fill="${INK}"/><path d="M${x + 3} ${y + 6} q2 5 0 7 q-2 -2 0 -7" fill="#8fd0ff" stroke="${INK}" stroke-width="1.5"/>`;
    return `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" ${S}/><circle cx="${x + 1}" cy="${y + 1}" r="2.6" fill="${INK}"/>`;
  }).join('');
}
function glasses(y, gap = 13, cx = 50) {
  return `<circle cx="${cx - gap}" cy="${y}" r="7.5" fill="rgba(255,255,255,.35)" ${S}/><circle cx="${cx + gap}" cy="${y}" r="7.5" fill="rgba(255,255,255,.35)" ${S}/><path d="M${cx - gap + 7.5} ${y} h${2 * gap - 15}" ${S}/>`;
}
function mouth(y, style = 'smile', cx = 50) {
  if (mood) style = mood.m;
  if (style === 'o') return `<ellipse cx="${cx}" cy="${y}" rx="4" ry="5" fill="${INK}"/>`;
  if (style === 'flat') return `<path d="M${cx - 6} ${y} h12" ${S}/>`;
  if (style === 'sad') return `<path d="M${cx - 7} ${y + 3} q7 -7 14 0" fill="none" ${S}/>`;
  if (style === 'fang') return `<path d="M${cx - 9} ${y} q9 7 18 0" fill="none" ${S}/><path d="M${cx - 5} ${y + 2} l2 6 l2 -5 M${cx + 5} ${y + 2} l-2 6 l-2 -5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  if (style === 'grin') return `<path d="M${cx - 10} ${y - 2} q10 12 20 0 z" fill="${INK}"/><path d="M${cx - 6} ${y + 1} h12" stroke="#fff" stroke-width="2"/>`;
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
  return `<path d="M24 52 Q24 18 50 18 Q76 18 76 52 Q76 64 66 68 L66 82 L34 82 L34 68 Q24 64 24 52 Z" fill="${c}" ${S}/><path d="M42 74 v8 M50 74 v8 M58 74 v8" ${S}/><path d="M50 56 l-4 8 h8 z" fill="${INK}"/>`;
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
  tavern: c => head(c, 56, 26) + `<path d="M22 48 L6 36 L24 40 Z M78 48 L94 36 L76 40 Z" fill="${c}" ${S}/>` + eyes(52, 11) + mouth(68, 'grin') + `<rect x="64" y="70" width="18" height="22" rx="3" fill="#f5d35a" ${S}/><path d="M64 70 q9 -8 18 0" fill="#fff" ${S}/><path d="M82 76 q8 0 8 6 q0 6 -8 6" fill="none" ${S}/>`,
  goblin: c => head(c, 56, 26) + `<path d="M22 48 L6 36 L24 40 Z M78 48 L94 36 L76 40 Z" fill="${c}" ${S}/>` + eyes(52, 11, 'teary') + mouth(68, 'sad') + `<path d="M64 20 q6 -8 10 0 q0 6 -6 8 v4" fill="none" stroke="#fff" stroke-width="3"/>`,
  trapper: c => head(c, 56, 26) + `<path d="M22 48 L8 38 L24 42 Z M78 48 L92 38 L76 42 Z" fill="${c}" ${S}/><path d="M24 44 h52" stroke="#5a3a2a" stroke-width="6"/>` + glasses(46, 11) + mouth(68, 'flat') + `<path d="M70 70 l18 18 M84 70 l-6 6" stroke="#9aa" stroke-width="5" stroke-linecap="round"/>`,
  vampire: c => `<path d="M10 96 L22 60 L50 74 L78 60 L90 96 Z" fill="#2b1a2a" ${S}/><path d="M22 60 L14 40 L36 62 Z M78 60 L86 40 L64 62 Z" fill="${c}" ${S}/>` + `<circle cx="50" cy="48" r="24" fill="#e8e4f0" ${S}/>` + hair('#2b1a2a', 'slick') + eyes(48, 10, 'angry') + mouth(62, 'fang'),
  treant: c => `<circle cx="30" cy="24" r="16" fill="#5aa04a" ${S}/><circle cx="70" cy="24" r="16" fill="#5aa04a" ${S}/><circle cx="50" cy="16" r="16" fill="#6ab45a" ${S}/><path d="M26 96 L30 34 Q50 26 70 34 L74 96 Z" fill="${c}" ${S}/>` + `<path d="M34 80 l8 -4 M58 84 l8 -6 M36 66 l6 2" stroke="${INK}" stroke-width="2"/><text x="56" y="76" font-size="9" fill="${INK}" font-weight="900">A♥</text>` + eyes(50, 10, 'sleepy') + mouth(62, 'wavy'),
  dummy: c => `<path d="M14 46 h72" stroke="${shade(c, -30)}" stroke-width="10" stroke-linecap="round"/><path d="M14 46 h72" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="0" opacity="0"/><rect x="32" y="20" width="36" height="76" rx="14" fill="${c}" ${S}/><path d="M36 74 l12 -6 M52 84 l12 -8 M40 60 l20 4" stroke="#8a5a3a" stroke-width="3"/>` + eyes(40, 9, 'dot') + mouth(52, 'flat') + `<path d="M58 6 l20 20" stroke="#cfd6e0" stroke-width="5" stroke-linecap="round"/>`,
  ghost: c => `<path d="M22 90 L22 46 Q22 16 50 16 Q78 16 78 46 L78 90 L68 82 L59 90 L50 82 L41 90 L32 82 Z" fill="${c}" ${S}/><path d="M30 26 q6 -6 14 -6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M62 14 l10 -8 l4 10 z" fill="#e59ac0" ${S}/>` + eyes(48, 12, 'sleepy') + mouth(62, 'o') + blush(58, 20),
  wolf: c => `<path d="M24 40 L22 10 L42 28 Z M76 40 L78 10 L58 28 Z" fill="${c}" ${S}/><path d="M18 56 Q18 26 50 26 Q82 26 82 56 Q82 76 50 92 Q18 76 18 56 Z" fill="${c}" ${S}/><path d="M34 70 Q50 92 66 70 Q50 64 34 70 Z" fill="#eee" ${S}/><ellipse cx="50" cy="70" rx="5" ry="3.5" fill="${INK}"/>` + eyes(52, 14, 'sleepy') + `<path d="M40 84 q10 4 20 0" fill="none" ${S}/><rect x="62" y="4" width="26" height="16" rx="2" fill="#fff" ${S}/><text x="66" y="16" font-size="10" font-weight="900" fill="${INK}">37</text>`,
  cat: c => `<path d="M22 44 L20 12 L42 30 Z M78 44 L80 12 L58 30 Z" fill="${c}" ${S}/><ellipse cx="50" cy="58" rx="32" ry="28" fill="${c}" ${S}/>` + eyes(54, 13, 'glow') + `<path d="M46 64 l4 4 l4 -4 z" fill="#e59ac0"/><path d="M50 68 q-4 6 -9 3 M50 68 q4 6 9 3" fill="none" stroke="#ccc" stroke-width="2"/><path d="M18 64 h14 M18 70 h14 M68 64 h14 M68 70 h14" stroke="#999" stroke-width="1.5"/>`,
  crow: c => `<ellipse cx="50" cy="58" rx="30" ry="32" fill="${c}" ${S}/><path d="M50 58 L80 66 L50 74 Z" fill="#f5d35a" ${S}/>` + eyes(46, 12) + `<path d="M28 26 q10 -18 24 -8 q-10 0 -12 8" fill="${c}" ${S}/><path d="M66 18 q14 -6 22 4 q-12 -2 -14 10" fill="#8fd0ff" ${S}/>`,
  minotaur: c => `<path d="M26 34 Q8 30 6 10 Q20 24 34 26 Z M74 34 Q92 30 94 10 Q80 24 66 26 Z" fill="#f3ead6" ${S}/><path d="M20 54 Q20 24 50 24 Q80 24 80 54 Q80 70 72 76 L28 76 Q20 70 20 54 Z" fill="${c}" ${S}/><ellipse cx="50" cy="76" rx="20" ry="14" fill="${shade(c, 35)}" ${S}/><circle cx="43" cy="76" r="2.4" fill="${INK}"/><circle cx="57" cy="76" r="2.4" fill="${INK}"/><circle cx="50" cy="90" r="6" fill="none" stroke="#f5d35a" stroke-width="3"/>` + eyes(48, 14, 'angry'),
  spider: c => `<path d="M30 56 L6 40 M30 62 L4 66 M32 68 L10 88 M70 56 L94 40 M70 62 L96 66 M68 68 L90 88" ${S}/><ellipse cx="50" cy="60" rx="24" ry="22" fill="${c}" ${S}/>` + `<circle cx="40" cy="54" r="5" fill="#fff" ${S}/><circle cx="60" cy="54" r="5" fill="#fff" ${S}/><circle cx="46" cy="46" r="3" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="54" cy="46" r="3" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="40" cy="55" r="2" fill="${INK}"/><circle cx="60" cy="55" r="2" fill="${INK}"/>` + mouth(70, 'sad'),
  worm: c => `<path d="M10 96 Q10 70 30 70 Q44 70 44 50 Q44 20 64 20 Q86 20 86 46 L86 96 Z" fill="${c}" ${S}/><path d="M60 36 q10 -4 20 0 M58 52 q14 -4 28 0 M50 70 q20 -4 36 0" fill="none" stroke="${shade(c, -35)}" stroke-width="2.5"/>` + eyes(34, 8, 'teary', 68) + mouth(48, 'o', 68),
  snail: c => `<path d="M6 88 Q6 70 24 70 L80 70 Q92 70 92 88 Z" fill="#cfe8b0" ${S}/><path d="M18 70 L14 46 M28 70 L30 46" ${S}/><circle cx="14" cy="44" r="4" fill="#cfe8b0" ${S}/><circle cx="30" cy="44" r="4" fill="#cfe8b0" ${S}/><circle cx="62" cy="50" r="28" fill="${c}" ${S}/><path d="M62 50 m-14 0 a14 14 0 1 1 14 14 a8 8 0 1 1 -6 -12" fill="none" ${S}/><path d="M70 24 l6 -10 l6 10 l-6 8 z" fill="#ff7ab0" ${S}/>` + mouth(80, 'sad', 22),
  gargoyle: c => `<path d="M20 62 Q2 40 8 20 Q20 36 30 40 Z M80 62 Q98 40 92 20 Q80 36 70 40 Z" fill="${shade(c, -20)}" ${S}/><path d="M28 30 L26 12 L38 24 Z M72 30 L74 12 L62 24 Z" fill="${c}" ${S}/>` + `<rect x="24" y="24" width="52" height="56" rx="14" fill="${c}" ${S}/><path d="M34 40 l8 6 M60 70 l8 -4 M30 66 l6 4" stroke="${INK}" stroke-width="2"/>` + eyes(48, 12, 'angry') + mouth(66, 'grin') + `<rect x="20" y="80" width="60" height="12" fill="${shade(c, -30)}" ${S}/>`,
  golem: c => `<rect x="18" y="20" width="64" height="72" rx="6" fill="${c}" ${S}/><path d="M18 44 h64 M18 68 h64 M40 20 v24 M60 44 v24 M36 68 v24 M66 68 v24" stroke="${shade(c, -35)}" stroke-width="2.5"/>` + eyes(34, 14, 'glow') + `<path d="M40 56 h20" stroke="#ffe27a" stroke-width="4" stroke-linecap="round"/>`,
  wall: c => `<rect x="10" y="14" width="80" height="78" fill="${c}" ${S}/><path d="M10 34 h80 M10 54 h80 M10 74 h80 M34 14 v20 M66 14 v20 M22 34 v20 M50 34 v20 M78 34 v20 M34 54 v20 M66 54 v20 M50 74 v18" stroke="${shade(c, -35)}" stroke-width="2.5"/><path d="M60 20 l6 14 l-8 10 l6 14" fill="none" ${S}/>` + eyes(46, 14, 'teary') + mouth(66, 'sad'),
  mirror: c => `<ellipse cx="50" cy="52" rx="32" ry="40" fill="#c9a04a" ${S}/><ellipse cx="50" cy="52" rx="24" ry="32" fill="${c}" ${S}/><path d="M36 30 l10 -6 M34 40 l18 -12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M58 40 l8 14 l-10 8 l8 12" fill="none" stroke="${INK}" stroke-width="2"/>` + eyes(52, 10, 'sleepy') + mouth(66, 'sad'),

  // ---------- 人形 ----------
  hero: c => head(skin, 54, 26) + `<path d="M22 96 q28 -22 56 0" fill="#5b8fd6" ${S}/>` + hair(c, 'spiky') + eyes(54, 11) + mouth(68) + blush(64, 18) + `<path d="M80 96 L80 50" stroke="#cfd6e0" stroke-width="6" stroke-linecap="round"/><path d="M72 58 h16" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/>`,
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
  tour: c => head(skin, 56, 24) + `<path d="M22 96 q28 -22 56 0" fill="${c}" ${S}/><path d="M18 40 h64 M30 40 Q30 22 50 22 Q70 22 70 40" fill="#f5e08a" ${S}/>` + eyes(56, 10, 'happy') + mouth(68) + `<path d="M84 96 V44" ${S}/><path d="M84 44 l-20 6 l20 6 z" fill="#e2556b" ${S}/>`
};

// ---------- 畫風 ----------
// line：粗描邊（第一版）；clay：黏土／軟膠立體感；paper：剪紙疊層；paint：水彩手繪
const DEFS = {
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
    const strokeAttr = /stroke="#2b2118" stroke-width="3"/;
    if (!fill || fill === 'none') {
      return `<${tag}${attrs.replace(strokeAttr, 'stroke="#2b2118" stroke-width="2.4"')}/>`;
    }
    if (fill === '#fff') {
      return `<${tag}${attrs.replace(strokeAttr, 'stroke="rgba(43,33,24,.45)" stroke-width="1.2"')}/>`;
    }
    if (fill === INK) return m;
    const f = style === 'clay' ? 'fx-clay' : style === 'paper' ? 'fx-paper' : null;
    const a = attrs.replace(strokeAttr, '');
    return `<${tag}${a}${f ? ` filter="url(#${f})"` : ''}/>`;
  });
}

let style = 'line';
function portrait(key, color, st = style, md = null) {
  const draw = P[key];
  if (!draw) return null;
  mood = MOODS[md] || null;
  let body;
  try { body = draw(color); } finally { mood = null; }
  let wrap = body;
  if (st !== 'line') {
    body = restyle(body, st);
    if (st === 'clay') wrap = `<g filter="url(#fx-drop)">${body}</g>`;
    else if (st === 'paper') wrap = `<g filter="url(#fx-grain)">${body}</g>`;
    else wrap = `<g filter="url(#fx-paint)">${body}</g>`;
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${DEFS[st] || ''}</defs>${wrap}</svg>`;
}
portrait.setStyle = st => { style = st; };
portrait.styles = ['line', 'clay', 'paper', 'paint'];
portrait.moods = Object.keys(MOODS);
return portrait;
})();
