'use strict';
/**
 * 主線 100 關的編排與生成：node tools/build-levels.js
 *
 * - 10 章 × 10 關。第 c 章＝《百鬼錄》卷 c 的 9 隻小妖＋章尾一隻大妖；第 10 章是各卷留下的那一隻＋大嶽丸。
 * - 沒有妖術的新小妖排在每章前面，用來教基本規則；有妖術的排在後面。
 * - 盤面 4×4 起，逐章放大，最後一關 10×10。
 * - 可重跑：台詞（title／lore／catLine／catWinLine／aftermath／intro）以 levels.js 裡「同一隻妖怪」的現有關卡為準，
 *   所以劇情改寫後重跑不會被蓋掉；盤面大小沒變、機關也沒超出該位置允許的範圍時，連題目一起保留。
 *   加 --redo=60,70 只重新生成指定的關卡，而且保證拿掉妖術後大妖至少 8 格、小妖至少 5 格推不出來（妖術不是擺設）。
 *   加 --fresh 會強制重新生成所有題目（第 1 關教學除外）。
 * - draft: true 表示這關的台詞是暫代句，等劇情改寫。
 */
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..');
global.window = global;
const { STORY_DATA, YOKAI_VOLUMES, YOKAI_CATALOG, KEKKAI_LEVELS: OLD } = require(path.join(DIR, 'levels.js'));
const Solver = require(path.join(DIR, 'solver.js'));
const Gen = require(path.join(DIR, 'generator.js'));
const Daily = require(path.join(DIR, 'daily.js'));
const NEW_YOKAI = require('./new-yokai.js');
const { STORY_DATA: STORY_100, EPISODE_SCRIPTS } = require('./story-100.js');
const FRESH = process.argv.includes('--fresh');
const REDO = new Set(((process.argv.find((a) => a.startsWith('--redo=')) || '').split('=')[1] || '').split(',').filter(Boolean).map(Number));

// ---------- 圖鑑：補進新小妖（並自動掛上已存在的 assets/<id>.png） ----------
const catalog = YOKAI_CATALOG.slice();
for (const [id, vol, name, size, lore, taunt, sealLine] of NEW_YOKAI) {
  if (catalog.some((y) => y.id === id)) continue;
  catalog.push({ id, vol, name, rank: '妖怪', sizeLabel: `${size}×${size}`, img: '', lore, taunt, sealLine });
}
for (const y of catalog) {
  const rel = `assets/${y.id}.png`;
  if (!y.img && fs.existsSync(path.join(DIR, rel))) y.img = rel;
}
catalog.sort((a, b) => a.vol - b.vol);
const BY_ID = Object.fromEntries(catalog.map((y) => [y.id, y]));
for (const y of catalog) if (!Gen.YOKAI_SIZES[y.id]) throw new Error(`generator.js 的 YOKAI_SIZES 少了 ${y.id}`);

// ---------- 章節表 ----------
const CHAPTERS = [
  { title: '卷一・夜路行燈', boss: 'raiju', sizes: [4, 4, 5, 5, 5, 5, 5, 5, 6, 6],
    order: ['chochin', 'sodehiki', 'ittan', 'katawa', 'oboroguruma', 'wanyudo', 'aoandon', 'nopperabo', 'nurikabe'] },
  { title: '卷二・雨夜水魅', boss: 'tengu', sizes: [5, 5, 5, 5, 6, 6, 6, 6, 6, 6],
    order: ['amefuri', 'azukiarai', 'kawauso', 'gangi', 'kawahime', 'hashihime', 'kappa', 'ameonna', 'nureonna'] },
  { title: '卷三・狐狸嫁娶', boss: 'tamamo', sizes: [5, 6, 6, 6, 6, 6, 6, 7, 7, 7],
    order: ['yako', 'mamedanuki', 'tanukibayashi', 'osaki', 'kiko', 'hakuzosu', 'kuzunoha', 'kitsunebi', 'kudagitsune'] },
  { title: '卷四・古物付喪', boss: 'kyorinrin', sizes: [6, 6, 6, 6, 7, 7, 7, 7, 7, 7],
    order: ['bakezori', 'shirouneri', 'narikama', 'mokugyo', 'abumiguchi', 'biwabokuboku', 'kotofurunushi', 'ungaikyo', 'kasa'] },
  { title: '卷五・屋敷異聞', boss: 'hannya', sizes: [6, 6, 7, 7, 7, 7, 7, 7, 7, 7],
    order: ['akaname', 'makuragaeshi', 'tenjoname', 'yanari', 'keukegen', 'kurabokko', 'mokumokuren', 'zashiki', 'rokurokubi'] },
  { title: '卷六・山野精怪', boss: 'ibaraki', sizes: [6, 7, 7, 7, 7, 7, 7, 8, 8, 8],
    order: ['yamabiko', 'kodama', 'yamawaro', 'yukinko', 'ippondatara', 'satori', 'jorogumo', 'kamaitachi', 'yukionna'] },
  { title: '卷七・海港怪談', boss: 'shuten', sizes: [7, 7, 7, 7, 7, 8, 8, 8, 8, 8],
    order: ['shiranui', 'sazaeoni', 'funayurei', 'isoonna', 'ningyo', 'tomokazuki', 'umizato', 'shin', 'umibozu'] },
  { title: '卷八・怨念惡鬼', boss: 'gashadokuro', sizes: [7, 7, 7, 8, 8, 8, 8, 8, 8, 8],
    order: ['gaki', 'onmoraki', 'itsumade', 'ubume', 'honeonna', 'hinoenma', 'kyokotsu', 'tesso', 'kasha'] },
  { title: '卷九・百獸神異', boss: 'orochi', sizes: [7, 8, 8, 8, 8, 8, 8, 9, 9, 9],
    order: ['okuriinu', 'baku', 'hihi', 'kudan', 'inugami', 'hakutaku', 'nekomata', 'tsuchigumo', 'omukade'] },
  { title: '卷十・百鬼大妖', boss: 'otakemaru', sizes: [8, 8, 8, 9, 9, 9, 9, 9, 9, 10],
    order: ['mikoshi', 'suiko', 'kuko', 'setotaisho', 'futakuchi', 'yamauba', 'ushioni', 'kiyohime', 'nue'] }
];
const used = CHAPTERS.flatMap((c) => c.order.concat(c.boss));
if (used.length !== 100 || new Set(used).size !== 100) throw new Error('章節表不是 100 隻不重複的妖怪');
for (const id of used) if (!BY_ID[id]) throw new Error(`章節表裡的 ${id} 不在圖鑑`);
for (const y of catalog) if (!used.includes(y.id)) throw new Error(`圖鑑的 ${y.id} 沒排進章節表`);

// ---------- 機關與難度時程（g = 第幾關，1～100） ----------
const INTRO = { torii: 5, water: 10, liars: 21, links: 31 };
function schedule(g, size, isBoss, chapter) {
  const pos = (g - 1) % 10;
  return {
    cats: size <= 6 ? 2 : size <= 8 ? 3 : 4,
    torii: g < INTRO.torii ? 0 : g < 40 ? 1 : g < 80 ? 2 : 3,
    water: g < INTRO.water ? 0 : g < 45 ? 1 : g < 85 ? 2 : 3,
    liars: g < INTRO.liars ? 0 : g <= 30 ? 1 + (pos % 3 === 2 ? 1 : 0) : g < 50 ? (g % 2 ? 1 : 0) : g < 80 ? 1 : 2,
    links: g < INTRO.links ? 0 : g === INTRO.links ? 1 : g < 60 ? (g % 3 === 0 ? 1 : 0) : g % 2 === 0 ? 1 : (g % 5 === 0 ? 2 : 0),
    fill: 0.45,
    keepRatio: Math.max(0.05, 0.5 - 0.0046 * (g - 1)),
    minDeep: (g <= 4 ? 0 : [1, 1, 2, 2, 2, 3, 3, 3, 4, 4][chapter - 1]) + (isBoss ? 1 : 0),
    maxNodes: size >= 8 ? 200000 : 60000,
    // 希望落在的「試探次數」：越後面越多，章尾大妖再高一截
    target: g === 100 ? 110 : Math.round((1 + 0.5 * g) * (isBoss ? 1.4 : 1))
  };
}
const featuresOf = (l) => ({
  torii: (l.fixedEdges || []).length, water: (l.blockedEdges || []).length,
  liars: (l.clues || []).filter((c) => c.liar).length, links: (l.links || []).length
});
const probesOf = (l) => {
  const r = Solver.solveLevel(l, 1, { logicOnly: true });
  return r && r.deducible ? r.probes : -1;
};

// ---------- 暫代台詞 ----------
const WIN_LINES = [
  '「收工。這一頁總算安靜了。」', '「紅線收得漂亮。回去記得幫本貓開罐頭。」', '「又一隻回到書裡。主人，手別停。」',
  '「封得不錯嘛……本貓只誇這一次。」', '「聞不到妖氣了。走，下一張委託。」', '「這一頁合上了。爪子有點痠，抱我回去。」',
  '「哼，還算俐落。本貓剛剛可沒有在擔心。」', '「書頁不抖了。今晚的柴魚片加倍，說好了。」'
];
const AFTER_LINES = [
  '委託人回報：「昨晚之後就沒再出事了，謝謝。」', '委託人回報：「家裡的人終於睡了一整夜。」',
  '委託人回報：「那個聲音不見了。報酬放在老地方。」', '委託人回報：「今天早上去看，什麼痕跡都沒留下。」',
  '委託人回報：「鄰居問我請了誰，我說是一位帶著黑貓的先生。」', '委託人回報：「燈又亮了。多謝事務所。」'
];
function rulesText(l) {
  const f = featuresOf(l);
  const parts = [];
  if (f.torii) parts.push('鳥居必經');
  if (f.water) parts.push('水流禁止');
  if (f.liars) parts.push('狐面說謊');
  if (f.links) parts.push('紅繩結緣');
  return parts.length ? `${l.rows}×${l.cols}・${parts.join('・')}` : `${l.rows}×${l.cols}・只看數字與墨丸`;
}
const taught = new Set();
function draftCatLine(l, g, y) {
  const f = featuresOf(l);
  const rule = Solver.getRule(l);
  if (g === 2) return '「看到盤面上的本貓了嗎？有墨丸的格子一定要留在紅線外面，別把我也圈進去。」';
  for (const [key, line] of [
    ['torii', '「這關有鳥居。鳥居立在哪一條邊，紅線就一定要從那條邊經過。」'],
    ['water', '「這關有水流。被水流擋住的那條邊，紅線不能走。」'],
    ['liars', '「小心狐面符紙——它上面的數字在說謊，真正的紅線條數一定『不是』那個數。」'],
    ['links', '「看到紅繩了嗎？綁在一起的兩格要同進同出；繩子斷開的那種，則是一格圈內、一格圈外。」']
  ]) {
    if (f[key] && !taught.has(key)) { taught.add(key); return line; }
  }
  const size = `${l.rows}×${l.cols}`;
  if (rule) return `「${y.name}來了，${size} 的盤。牠的妖術是：${rule.short}。先從牠身邊下手。」`;
  const big = y.sizeLabel !== '1×1' ? `牠一隻就佔 ${y.sizeLabel}，` : '';
  return `「這次是${y.name}，${size} 的盤。${big}牠沒有妖術，照數字老老實實圍起來就行。」`;
}
function markTaught(l) {
  const f = featuresOf(l);
  for (const k of Object.keys(f)) if (f[k]) taught.add(k);
}

// ---------- 生成 ----------
const oldByYokai = {};
for (const l of OLD) if (!l.yokai2) oldByYokai[l.yokai.id] = l;
const TEXT_FIELDS = ['title', 'lore', 'catLine', 'catWinLine', 'aftermath', 'intro'];

function generate(g, yokaiId, size, sc, tries, pickMax, needRule) {
  let best = null;
  let bestScore = Infinity;
  let good = 0;
  for (let k = 0; k < tries; k++) {
    const lv = Gen.generatePuzzle(Daily.createRng(Daily.hashSeed(`main100-${g}-${yokaiId}-${k}`)), {
      rows: size, cols: size, yokaiId, cats: sc.cats, torii: sc.torii, water: sc.water, liars: sc.liars, links: sc.links,
      fill: sc.fill, keepRatio: sc.keepRatio, minDeep: sc.minDeep, maxNodes: sc.maxNodes
    });
    if (!lv) continue;
    const p = probesOf(lv);
    if (p < 0) continue;
    if (needRule && !((Solver.solveLevel({ ...lv, noRule: true }, 1, { logicOnly: true }) || {}).unknown >= needRule)) continue;
    const score = pickMax ? -p : Math.abs(p - sc.target);
    if (score < bestScore) { best = lv; bestScore = score; best._probes = p; }
    if (needRule && ++good >= 6) break; // 合格的有六題可挑就夠了
  }
  if (!best) throw new Error(`第 ${g} 關（${yokaiId}）生不出題目`);
  return best;
}

const out = [];
let maxProbes = 0;
CHAPTERS.forEach((ch, ci) => {
  const chapter = ci + 1;
  ch.order.concat(ch.boss).forEach((yokaiId, pos) => {
    const g = ci * 10 + pos + 1;
    const size = ch.sizes[pos];
    const isBoss = pos === 9;
    const y = BY_ID[yokaiId];
    const sc = schedule(g, size, isBoss, chapter);
    const old = oldByYokai[yokaiId];
    const t = Date.now();

    let puzzle = null;
    let kept = false;
    if (old && old.rows === size && old.cols === size && (g === 1 || !FRESH) && !REDO.has(g)) {
      const f = featuresOf(old);
      const allowed = Object.keys(INTRO).every((k) => !f[k] || g >= INTRO[k]);
      if (allowed) { puzzle = old; kept = true; }
    }
    if (!puzzle) puzzle = generate(g, yokaiId, size, sc, REDO.has(g) ? 40 : g === 100 ? 8 : size >= 9 ? 4 : 6, g === 100 && !REDO.has(g), REDO.has(g) ? (isBoss ? 8 : 5) : 0);
    const probes = kept ? probesOf(puzzle) : puzzle._probes;
    if (g < 100) maxProbes = Math.max(maxProbes, probes);

    const level = {
      id: g,
      chapter,
      chapterTitle: ch.title,
      title: isBoss ? `大妖封印・${y.name}` : `封印・${y.name}`,
      subtitle: '',
      lore: y.lore,
      rows: size,
      cols: size,
      cats: puzzle.cats,
      clues: puzzle.clues,
      fixedEdges: puzzle.fixedEdges || [],
      blockedEdges: puzzle.blockedEdges || [],
      solution: puzzle.solution,
      yokai: puzzle.yokai
    };
    if (puzzle.links && puzzle.links.length) level.links = puzzle.links;
    if (puzzle.fogCells) level.fogCells = puzzle.fogCells;
    if (old && old.noRule) level.noRule = true;

    // 台詞：優先使用 story-100.js 的百話腳本；沒有才沿用舊關卡或暫代句
    const script = EPISODE_SCRIPTS[yokaiId];
    const draftLine = draftCatLine(level, g, y);
    markTaught(level);
    if (script) {
      for (const k of TEXT_FIELDS) if (script[k]) level[k] = script[k];
      level.subtitle = rulesText(level);
    } else if (old) {
      for (const k of TEXT_FIELDS) if (old[k]) level[k] = old[k];
      if (!kept || !old.catLine) level.catLine = draftLine;
      if (old.draft || !kept) level.draft = true;
      level.subtitle = kept && old.subtitle ? old.subtitle : rulesText(level);
    } else {
      level.subtitle = rulesText(level);
      level.catLine = draftLine;
      level.draft = true;
    }
    if (!level.catWinLine) level.catWinLine = WIN_LINES[g % WIN_LINES.length];
    if (!level.aftermath) level.aftermath = AFTER_LINES[g % AFTER_LINES.length];

    out.push(level);
    console.log(`${String(g).padStart(3)} ${ch.title.slice(0, 3)} ${size}×${size} ${y.name.padEnd(6, '　')} ${kept ? '保留' : '生成'} 試探 ${String(probes).padStart(3)}（目標 ${sc.target}）提示 ${level.clues.length} ${Date.now() - t}ms`);
  });
});
const last = out[99];
const lastProbes = probesOf(last);
if (lastProbes <= maxProbes) console.warn(`注意：最終關試探 ${lastProbes} 次，沒有超過其他關的最大值 ${maxProbes}`);

// ---------- 劇情：採用十卷一百話完整劇本 ----------
const story = { ...STORY_100 };

// ---------- 寫回 levels.js ----------
const src = fs.readFileSync(path.join(DIR, 'levels.js'), 'utf8');
const nl = src.includes('\r\n') ? '\r\n' : '\n';
const js = (v) => JSON.stringify(v, null, 2);
const volsText = '[\n' + YOKAI_VOLUMES.map((v) => `    { vol: ${v.vol}, title: '${v.title}', target: ${v.target} }`).join(',\n') + '\n  ]';
const text = `(function (root) {
  'use strict';

  // 主線 100 關與圖鑑由 tools/build-levels.js 產生；台詞可以直接改這個檔，重跑 build 會保留。
  const STORY_DATA = ${js(story)};

  const YOKAI_VOLUMES = ${volsText};

  const YOKAI_CATALOG = ${js(catalog)};

  const KEKKAI_LEVELS = ${js(out)};

  root.STORY_DATA = STORY_DATA;
  root.YOKAI_VOLUMES = YOKAI_VOLUMES;
  root.YOKAI_CATALOG = YOKAI_CATALOG;
  root.KEKKAI_LEVELS = KEKKAI_LEVELS;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { STORY_DATA, YOKAI_VOLUMES, YOKAI_CATALOG, KEKKAI_LEVELS };
  }
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(DIR, 'levels.js'), text.replace(/\n/g, nl));
console.log(`\n寫入 levels.js：${out.length} 關、圖鑑 ${catalog.length} 隻；最終關試探 ${lastProbes} 次（其他關最多 ${maxProbes}）；暫代台詞 ${out.filter((l) => l.draft).length} 關`);
