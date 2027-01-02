(function () {
  'use strict';

  const LEVELS = window.KEKKAI_LEVELS || [];
  const YOKAI_VOLUMES = window.YOKAI_VOLUMES || [];
  const YOKAI_CATALOG = window.YOKAI_CATALOG || [];
  const STORY_DATA = window.STORY_DATA || { prologue: [], ch1Epilogue: null };
  const YOKAI_BY_ID = Object.fromEntries(YOKAI_CATALOG.map((y) => [y.id, y]));
  const Audio = window.KekkaiAudio;
  const Daily = window.KekkaiDaily;
  const Night = window.KekkaiNight;
  const Art = window.KekkaiNightArt;
  const Platform = window.KekkaiPlatform;
  const Solver = window.KekkaiSolver;

  // v2：主線改成 100 關後的通關紀錄（關卡編號重排）；v1 是 32 關時期的，開啟時轉一次
  const STORAGE_KEY = 'kekkai_seal_cleared_v2';
  const LEGACY_CLEARED_KEY = 'kekkai_seal_cleared_v1';
  // 32 關時期：關卡編號 → 那一關的妖怪（雙妖關有兩隻）
  const LEGACY_LEVEL_YOKAI = {
    1: ['chochin'], 2: ['kasa'], 3: ['kappa'], 4: ['wanyudo'], 5: ['yukionna'], 6: ['ameonna'], 7: ['nureonna'], 8: ['aoandon'],
    9: ['tengu'], 10: ['raiju'], 11: ['kitsunebi'], 12: ['kudagitsune'], 13: ['nopperabo'], 14: ['hannya'], 15: ['tamamo'],
    16: ['jorogumo'], 17: ['rokurokubi'], 18: ['nurikabe'], 19: ['nekomata'], 20: ['kyorinrin'], 21: ['nurikabe', 'nekomata'],
    22: ['nekomata', 'rokurokubi'], 23: ['zashiki'], 24: ['umibozu'], 25: ['ibaraki'], 26: ['gashadokuro'], 27: ['shuten'],
    28: ['kamaitachi'], 29: ['orochi'], 30: ['otakemaru'], 31: ['tengu', 'kamaitachi'], 32: ['hannya', 'raiju']
  };
  const THEME_KEY = 'kekkai_seal_theme_v1';
  const PROLOGUE_KEY = 'kekkai_seal_prologue_seen_v1';
  const META_KEY = 'kekkai_seal_meta_v1';
  const STORY_SEEN_KEY = 'kekkai_seal_story_seen_v1'; // 已看過的章節序章與關卡開場
  const DRAFT_KEY = 'kekkai_seal_draft_v1'; // 主線與每日急件的盤面暫存

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PAD = 24;
  const CELL = 64;
  const VB_CROP = 3; // 木框外面那圈空白裁掉，盤面才放得最大

  // 古社修繕：只留「獎勵實力」的永久升級，不再賣「讓謎題變簡單」的東西
  const SHRINE_DEFS = [
    { id: 'stele', name: '百鬼奉納碑', desc: '每一話第一次封好（沒有發動失敗、沒用天眼通）的勾玉獎勵 +25 / 級，並提升結界師位階。', costs: [100, 220, 360] },
    { id: 'shoin', name: '社務所書庫', desc: '百鬼圖鑑「外傳」的閱讀費每級 −20 勾玉，滿級後免費看。', costs: [120, 260, 420] },
    { id: 'kura', name: '紅線蔵', desc: '道具的持有上限每級 +1（續命符、身代紙人、照膽鏡、淨鹽都算）。', costs: [140, 300, 480] },
    { id: 'ema', name: '繪馬掛', desc: '每日急件「重蓋朱印」的費用每級 −20 勾玉，滿級後免費重蓋。', costs: [110, 240, 400] }
  ];
  // 舊版升級（免費天眼通、勾玉加成、靈火上限）已移除，讀檔時把花掉的勾玉退還
  const RETIRED_SHRINE = {
    torii: [120, 240, 400],
    bell: [120, 240, 400],
    tree: [150, 300, 480]
  };
  // 可重複購買的道具：field = 能不能在盤面上直接用（續命符是靈火耗盡時才拿得出來）
  const ITEM_DEFS = [
    {
      id: 'revive', name: '續命符', cost: 150, base: 3, field: false,
      desc: '夜巡專用：靈火耗盡時保留陣形、靈火回滿，繼續這一夜。每次挑戰限用一張。'
    },
    {
      id: 'katashiro', name: '身代紙人', cost: 120, base: 3, field: true,
      short: '擋一次失誤',
      desc: '先掛在盤面上。下一次結界發動失敗由紙人替你受：不算失誤——每日保住朱印、夜巡不扣靈火。'
    },
    {
      id: 'kagami', name: '照膽鏡', cost: 70, base: 5, field: true,
      short: '只說錯幾格',
      desc: '照一次目前的盤面，告訴你「已經塗下去的格子裡有幾格是錯的」，但不說是哪幾格。'
    },
    {
      id: 'shio', name: '淨鹽', cost: 240, base: 2, field: true,
      short: '洗掉塗錯的',
      desc: '把塗錯的格子通通洗回空白。錯在哪會自己現形，但不會告訴你正解該塗什麼。'
    }
  ];
  const ITEM_BY_ID = Object.fromEntries(ITEM_DEFS.map((d) => [d.id, d]));
  const REVIVE_COST = ITEM_BY_ID.revive.cost;

  const HINT_COST = 30;
  // 激勵廣告：古社每天可看 3 次、每次 20 勾玉
  // 盤面和紙：只換紙的顏色，格線、符紙、妖怪都不變
  const PAPER_STYLES = [
    { id: 'ai', name: '藍染', desc: '事務所一直在用的靛藍和紙。', cost: 0 },
    { id: 'sumi', name: '墨染', desc: '用剩墨染出來的灰黑紙，紅線最顯眼。', cost: 600 },
    { id: 'matsu', name: '松葉染', desc: '深山松葉煮出來的綠，夜裡看很靜。', cost: 700 },
    { id: 'ebi', name: '葡萄染', desc: '山葡萄染的暗紫，從前只有貴人能用。', cost: 800 }
  ];
  // 符紙：盤面上數字符的紙色與字色（假數符維持紫色，不受影響）
  const FUDA_STYLES = [
    { id: 'fd_shiro', name: '白符', desc: '事務所常備的生紙符。', cost: 0 },
    { id: 'fd_ki', name: '黃符', desc: '黃紙朱帶的老派符紙，夜裡也看得清。', cost: 400 },
    { id: 'fd_kuro', name: '墨符', desc: '黑紙金字，收大妖的夜裡才拿出來。', cost: 600 }
  ];
  // 封印演出：過關蓋印時多一層效果
  const FX_STYLES = [
    { id: 'fx_none', name: '素印', desc: '蓋下去就好，不多做花樣。', cost: 0 },
    { id: 'fx_kinpun', name: '金粉', desc: '落印時揚起一圈金粉。', cost: 400 },
    { id: 'fx_sumi', name: '墨濺', desc: '蓋得太用力，墨點濺了一圈。', cost: 400 },
    { id: 'fx_sakura', name: '櫻吹雪', desc: '結案時飄過一陣花瓣。', cost: 500 },
    { id: 'fx_paw', name: '貓爪拍印', desc: '結案時伸出一隻黑貓爪，「啪」一下把朱印拍下去。', cost: 600 }
  ];
  // 墨丸裝扮、事務所擺設、盤面紙貓分身、零食
  const CAT_ACC_STYLES = [
    { id: 'acc_none', name: '紅繩金鈴', desc: '老宮司親手繫上的封印鈴，扯了會被咬。', cost: 0 },
    { id: 'acc_ribbon', name: '巫女蝴蝶結', desc: '小鈴送的紅白結，走起路來叮噹作響。', cost: 300 },
    { id: 'acc_raincoat', name: '小黃雨衣', desc: '超討厭下雨卻硬被套上的斗篷，耳朵還露在外面。', cost: 400 },
    { id: 'acc_foxmask', name: '祭典狐面', desc: '側戴在耳邊的小狐面，嘴硬說是「辦案偽裝」。', cost: 500 },
    { id: 'acc_glasses', name: '老宮司的舊眼鏡', desc: '鏡框大到一直滑落鼻尖，戴上講話更毒舌。', cost: 500 },
    { id: 'acc_kabuto', name: '紙盔武士兜', desc: '用廢符紙摺成的小頭盔，很有手工感。', cost: 600 },
    { id: 'acc_nekomata', name: '七十年前・妖貓原貌', desc: '雙尾燃起青白幽火的原本姿態，卷四結案後開放。', cost: 1200, requireChapter: 4 }
  ];
  const CAT_FURN_STYLES = [
    { id: 'furn_none', name: '空地', desc: '只有窗台跟櫃子，墨丸愛躺哪就躺哪。', cost: 0 },
    { id: 'furn_mokugyo', name: '木魚貓抓板', desc: '雕成木魚形狀的抓板，抓起來會叩叩叩地響。', cost: 400 },
    { id: 'furn_kappa', name: '百鬼錄涼枕', desc: '攤在河童那一頁的冰涼枕頭，夏天最搶手。', cost: 500 },
    { id: 'furn_teaser', name: '紙垂逗貓棒', desc: '平常擱在窗台上，拿起來晃一晃墨丸就撲上來。', cost: 600 },
    { id: 'furn_kotatsu', name: '事務所暖桌', desc: '冬天必備被爐，墨丸常鑽進去只露兩條尾巴。', cost: 800 }
  ];
  const PAPER_CAT_STYLES = [
    { id: 'pc_classic', name: '素紙貓', desc: '墨丸照規矩剪出來的白紙式神。', cost: 0 },
    { id: 'pc_gold', name: '金箔摺紙貓', desc: '用金箔和紙摺出的高級分身，閃得有點誇張。', cost: 400 },
    { id: 'pc_ink', name: '炭墨塗鴉貓', desc: '蘸濃墨隨手刷出來的黑貓剪影，意外有氣勢。', cost: 400 },
    { id: 'pc_crooked', name: '歪耳失敗作', desc: '耳朵剪歪、尾巴太短，墨丸堅持這是藝術。', cost: 500 }
  ];
  const CAT_SNACKS = [
    { id: 'dango', name: '抹茶糰子', cost: 80, max: 9, bond: 3, buffType: 'magaBonus', buffName: '下關勾玉 +30%', desc: '微苦回甘的茶點。餵食後羈絆 +3、吐露一句秘辛，下一關過關勾玉 +30%。' },
    { id: 'catnip', name: '貓薄荷香包', cost: 100, max: 9, bond: 5, buffType: 'double', buffName: '下關天眼通+1＆勾玉+30%', desc: '讓雙尾貓又理智斷線的禁藥。羈絆 +5，同時獲得免費天眼通與勾玉加成。' }
  ];
  // 羈絆要細水長流：主線每話第一次結案 +3（不限），其他來源每天有上限
  const CAT_BOND_CLEAR = 3;
  const CAT_BOND_DAILY = { pet: 3, feed: 10, play: 6 };
  const CAT_BOND_TIERS = [
    { min: 0, lv: 1, title: '毒舌前輩' },
    { min: 80, lv: 2, title: '嘴硬搭檔' },
    { min: 250, lv: 3, title: '第二把鑰匙' },
    { min: 600, lv: 4, title: '生死之交' }
  ];
  // 首頁佈置：圓窗外的月色、注連繩上的紙垂
  const MOON_STYLES = [
    { id: 'mn_full', name: '滿月', desc: '圓窗外一直掛著的那一輪。', cost: 0 },
    { id: 'mn_ao', name: '蒼月', desc: '雨停之後偏青的月色。', cost: 300 },
    { id: 'mn_aka', name: '赤月', desc: '逢魔時才看得到的紅月。', cost: 400 }
  ];
  const SHIDE_STYLES = [
    { id: 'sd_shiro', name: '白紙垂', desc: '神社分來的白紙。', cost: 0 },
    { id: 'sd_shu', name: '朱紙垂', desc: '開張那年剩下的紅紙。', cost: 200 },
    { id: 'sd_kin', name: '金紙垂', desc: '貼過金箔的紙，風一吹會反光。', cost: 300 }
  ];
  // 留聲機：首頁要放哪一張唱片（用現有的章節配樂）
  const RECORD_STYLES = [
    { id: 'bg_home', track: 'home', name: '事務所的夜', desc: '留聲機裡原本那一張。', cost: 0 },
    { id: 'bg_ch1', track: 'ch1', name: '深夜電鐵', desc: '末班車開走以後的月台。', cost: 200 },
    { id: 'bg_ch2', track: 'ch2', name: '雨夜神社', desc: '下了七天沒停的雨。', cost: 200 },
    { id: 'bg_ch3', track: 'ch3', name: '狐面怪談', desc: '面具後面有人在笑。', cost: 200 },
    { id: 'bg_vol4', track: 'vol4', name: '古物付喪', desc: '午夜古董街裡自己響起的琴弦。', cost: 200 },
    { id: 'bg_vol5', track: 'vol5', name: '屋敷異聞', desc: '木造老宅紙門後的低聲弦音。', cost: 200 },
    { id: 'bg_vol6', track: 'vol6', name: '山野精怪', desc: '穿過雪林與紅繩的清冽竹笛。', cost: 200 },
    { id: 'bg_vol7', track: 'vol7', name: '海港怪談', desc: '霧港潮音莊飄出的鬼酒與鼓聲。', cost: 250 },
    { id: 'bg_vol8', track: 'vol8', name: '怨念惡鬼', desc: '枯井與古寺上空迴盪的遠鐘。', cost: 250 },
    { id: 'bg_vol9', track: 'vol9', name: '百獸神異', desc: '古國溪谷裡響起的雅樂與龍笛。', cost: 250 },
    { id: 'bg_vol10', track: 'vol10', name: '百鬼大妖', desc: '大江山鬼門前直衝黎明的急奏。', cost: 300 },
    { id: 'bg_boss', track: 'boss', name: '大妖現身', desc: '聽了會不自覺坐直的那一張。', cost: 300 }
  ];
  // 朱印重蓋：每日急件沒拿滿三枚時，花勾玉重新挑戰一次
  const REDO_COST = 60;
  // 圖鑑外傳：封印過的妖怪，花勾玉多讀一段牠後來的事
  const GAIDEN_COST = 60;
  const YOKAI_GAIDEN = window.KEKKAI_GAIDEN || {}; // 外傳文案在 gaiden.js
  // 委託人名簿（clients.js）：結案後登記，之後隨主線進度長出回訪
  const CLIENTS = (window.KEKKAI_CLIENTS && window.KEKKAI_CLIENTS.CLIENTS) || [];
  const CLIENT_REWARD = (window.KEKKAI_CLIENTS && window.KEKKAI_CLIENTS.CLIENT_REWARD) || 50;
  const AD_MAGATAMA = 20;
  const AD_DAILY_MAX = 3;
  // 永久執照：一次性買斷，之後所有「看廣告」都直接算看完，並附贈一條線、一顆印
  const SKU_NO_ADS = 'remove_ads';
  const LICENSE_NAME = '永久執照';
  const LICENSE_PRICE_FALLBACK = 'NT$150';
  const LICENSE_LOOKS = ['shiju', 'menkyo'];
  // 直購勾玉（消耗型，可重複買）：一律 NT$1 換 20 勾玉，price 是商店還沒回報當地價格時的預設顯示
  const MAGATAMA_PER_NTD = 5; // 開發者 12-31 由 20 改 5：20 太便宜
  const PAID_TOKENS_MAX = 30;
  const MAGATAMA_PACKS = [30, 90, 150, 300].map((ntd) => ({
    sku: `magatama_${ntd * MAGATAMA_PER_NTD}`,
    amount: ntd * MAGATAMA_PER_NTD,
    price: `NT$${ntd}`
  }));
  const BASE_FREE_HINTS = 1;
  const FLAWLESS_BONUS = 50;
  // 外圍系統：章節全破、御朱印帳一週蓋滿
  const CHAPTER_REWARD = 200;
  const WEEK_REWARD = 300;
  const WEEK_NEED = 5;
  // 紅線事務所的外觀：只換紅線顏色與封印章，不影響謎題
  const THREAD_STYLES = [
    { id: 'shu', name: '朱紅線', desc: '事務所的老規矩，最早的那捲紅繩。', cost: 0 },
    { id: 'kin', name: '金箔線', desc: '捻進金箔的繩，結案時特別亮。', cost: 300 },
    { id: 'shiro', name: '白絹線', desc: '神社借來的白絹繩，乾淨俐落。', cost: 300 },
    { id: 'sakura', name: '夜櫻線', desc: '染過櫻花的淡紅，看久了眼睛不累。', cost: 500 },
    { id: 'kitsune', name: '狐火線', desc: '纏著青白狐火的繩，燒不斷。', cost: 500 },
    { id: 'hotaru', name: '螢火線', desc: '夏夜河邊收來的螢光，整條線一明一滅。', cost: 700 },
    { id: 'kinran', name: '金襴線', desc: '朱線外頭裹一層金暈，老字號才用得起。', cost: 800 },
    { id: 'sumi_paw', name: '墨跡線', desc: '像毛筆沾墨拖過，線尾偶爾冒出小小貓爪印。', cost: 500 },
    { id: 'akebono', name: '曙線', desc: '第一次撐到天亮時拿到的繩，染著黎明的橘紅。', cost: 0, unlock: 'dawn' },
    { id: 'shiju', name: '紫綬線', desc: '掛著永久執照的事務所才領得到的紫繩。', cost: 0, unlock: 'license' }
  ];
  // 夜巡（無盡委託）：第 3、6、9 夜各點亮一盞提燈，撐過第 9 夜就天亮結案
  const NIGHT_LAMPS = [3, 6, 9];
  const LAMP_NAMES = ['壱之燈', '弐之燈', '天明之燈'];
  const LAMP_CHARS = ['壱', '弐', '明'];
  const DAWN_NIGHT = 9;
  const STAMP_STYLES = [
    { id: 'fu', name: '封字方印', char: '封', desc: '事務所的正式印章。', cost: 0 },
    { id: 'chin', name: '鎮字圓印', char: '鎮', desc: '圓印一蓋，妖怪就安靜了。', cost: 300 },
    { id: 'harai', name: '祓字雙框印', char: '祓', desc: '雙層框的除穢印，蓋起來特別有分量。', cost: 400 },
    { id: 'neko', name: '墨丸爪印', char: '喵', desc: '墨丸自己刻的。蓋歪了不准笑。', cost: 600 },
    { id: 'hyaku', name: '百鬼印', char: '百', desc: '雙圈圓印，收滿一卷才敢拿出來蓋。', cost: 700 },
    { id: 'kekkai', name: '結界印', char: '結', desc: '框中有框，蓋下去像又多圍了一圈。', cost: 800 },
    { id: 'menkyo', name: '免許印', char: '許', desc: '跟永久執照一起發下來的印，蓋了就算數。', cost: 0, unlock: 'license' }
  ];
  // 所有可換的外觀種類：商品表與預設值（meta.look[kind] 存目前用的 id）
  const LOOK_KINDS = {
    thread: { defs: THREAD_STYLES, base: 'shu' },
    stamp: { defs: STAMP_STYLES, base: 'fu' },
    paper: { defs: PAPER_STYLES, base: 'ai' },
    fuda: { defs: FUDA_STYLES, base: 'fd_shiro' },
    fx: { defs: FX_STYLES, base: 'fx_none' },
    moon: { defs: MOON_STYLES, base: 'mn_full' },
    shide: { defs: SHIDE_STYLES, base: 'sd_shiro' },
    bgm: { defs: RECORD_STYLES, base: 'bg_home' },
    catAcc: { defs: CAT_ACC_STYLES, base: 'acc_none' },
    catFurn: { defs: CAT_FURN_STYLES, base: 'furn_none' },
    paperCat: { defs: PAPER_CAT_STYLES, base: 'pc_classic' }
  };
  // 事務所各分頁裡有哪幾區
  const SHOP_SECTIONS = {
    look: [['thread', '紅線'], ['stamp', '印章'], ['fx', '演出'], ['paper', '和紙'], ['fuda', '符紙']],
    decor: [['moon', '圓窗的月'], ['shide', '紙垂'], ['bgm', '留聲機']],
    sumimaru: [['catAcc', '裝扮'], ['catFurn', '擺設'], ['paperCat', '紙貓']]
  };

  // DOM refs
  const ambientCanvas = document.getElementById('ambientCanvas');
  const homeScreen = document.getElementById('homeScreen');
  const homeRankTitle = document.getElementById('homeRankTitle');
  const homeMagatama = document.getElementById('homeMagatama');
  const homeSoundBtn = document.getElementById('homeSoundBtn');
  const homeProgressPill = document.getElementById('homeProgressPill');
  const homeStartBtn = document.getElementById('homeStartBtn');
  const homeStartVerb = document.getElementById('homeStartVerb');
  const homeDailyBtn = document.getElementById('homeDailyBtn');
  const homeDailyYokai = document.getElementById('homeDailyYokai');
  const homeEndlessBtn = document.getElementById('homeEndlessBtn');
  const homeEndlessLabel = document.getElementById('homeEndlessLabel');
  const homeDailyStamp = document.getElementById('homeDailyStamp');
  const homeEndlessLamps = document.getElementById('homeEndlessLamps');
  const homeShrineBtn = document.getElementById('homeShrineBtn');
  const homeZukanBtn = document.getElementById('homeZukanBtn');
  const homeStampBtn = document.getElementById('homeStampBtn');
  const homeZukanSeal = document.getElementById('homeZukanSeal');
  const homeStampSeal = document.getElementById('homeStampSeal');
  const stampOverlay = document.getElementById('stampOverlay');
  const stampSummary = document.getElementById('stampSummary');
  const stampWeek = document.getElementById('stampWeek');
  const stampReward = document.getElementById('stampReward');
  const stampGoBtn = document.getElementById('stampGoBtn');
  const homeRulesBtn = document.getElementById('homeRulesBtn');
  const homeCaseNo = document.getElementById('homeCaseNo');
  const homeCaseImg = document.getElementById('homeCaseImg');
  const homeCaseCat = document.getElementById('homeCaseCat');
  const homeCatBubble = document.getElementById('homeCatBubble');
  const homeCatFurniture = document.getElementById('homeCatFurniture');
  const homeCatGift = document.getElementById('homeCatGift');
  const homeCatAway = document.getElementById('homeCatAway');
  const homeCatBellBtn = document.getElementById('homeCatBellBtn');
  const catGiftOverlay = document.getElementById('catGiftOverlay');
  const catGiftPlace = document.getElementById('catGiftPlace');
  const catGiftArt = document.getElementById('catGiftArt');
  const catGiftBody = document.getElementById('catGiftBody');
  const catGiftReward = document.getElementById('catGiftReward');
  const catGiftOkBtn = document.getElementById('catGiftOkBtn');
  const catDiaryOverlay = document.getElementById('catDiaryOverlay');
  const catDiaryCount = document.getElementById('catDiaryCount');
  const catDiaryList = document.getElementById('catDiaryList');
  const catDiaryCloseBtn = document.getElementById('catDiaryCloseBtn');
  const homeTrophies = document.getElementById('homeTrophies');
  const homeOmikujiBtn = document.getElementById('homeOmikujiBtn');
  const omikujiOverlay = document.getElementById('omikujiOverlay');
  const omikujiRank = document.getElementById('omikujiRank');
  const omikujiReward = document.getElementById('omikujiReward');
  const omikujiOkBtn = document.getElementById('omikujiOkBtn');
  const guideBtn = document.getElementById('guideBtn');
  const playerNameInput = document.getElementById('playerNameInput');
  const savePlayerNameBtn = document.getElementById('savePlayerNameBtn');
  const catBuffDot = document.getElementById('catBuffDot');
  const homeCaseTitle = document.getElementById('homeCaseTitle');
  const homeCaseProg = document.getElementById('homeCaseProg');
  const homeNextGoal = document.getElementById('homeNextGoal');
  const homeGearBtn = document.getElementById('homeGearBtn');
  const settingsOverlay = document.getElementById('settingsOverlay');
  const homeModeRow = document.getElementById('homeModeRow');
  const backHomeBtn = document.getElementById('backHomeBtn');

  const brushSwitch = document.getElementById('brushSwitch');
  const tapLegend = document.getElementById('tapLegend');
  const itemBtn = document.getElementById('itemBtn');
  const itemPop = document.getElementById('itemPop');

  const shrineOverlay = document.getElementById('shrineOverlay');
  const closeShrineBtn = document.getElementById('closeShrineBtn');
  const shrineBalance = document.getElementById('shrineBalance');
  const shrineList = document.getElementById('shrineList');
  const shopPreview = document.getElementById('shopPreview');
  const shopPreviewStamp = document.getElementById('shopPreviewStamp');
  const shopPreviewCap = document.getElementById('shopPreviewCap');
  const shopCatPreview = document.getElementById('shopCatPreview');
  const shopCatMeta = document.getElementById('shopCatMeta');
  const shopTabs = document.getElementById('shopTabs');
  const stampWeekRange = document.getElementById('stampWeekRange');
  const stampWeekTitle = document.getElementById('stampWeekTitle');
  const stampPrevBtn = document.getElementById('stampPrevBtn');
  const stampNextBtn = document.getElementById('stampNextBtn');
  const stampMonth = document.getElementById('stampMonth');
  const stampMonthTitle = document.getElementById('stampMonthTitle');
  const stampMonthSub = document.getElementById('stampMonthSub');
  const zukanProgress = document.getElementById('zukanProgress');

  const storyOverlay = document.getElementById('storyOverlay');
  const storySpeaker = document.getElementById('storySpeaker');
  const storyCounter = document.getElementById('storyCounter');
  const storyPortrait = document.getElementById('storyPortrait');
  const storyBg = document.getElementById('storyBg');
  const storyFlash = document.getElementById('storyFlash');
  const storyBox = document.getElementById('storyBox');
  const storyCue = document.getElementById('storyCue');
  const storyText = document.getElementById('storyText');
  const storySkipBtn = document.getElementById('storySkipBtn');
  const storyNextBtn = document.getElementById('storyNextBtn');

  const catDialogueBar = document.getElementById('catDialogueBar');
  const catDialogueText = document.getElementById('catDialogueText');

  const appShell = document.getElementById('appShell');
  const levelIndicator = document.getElementById('levelIndicator');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const openLevelsBtn = document.getElementById('openLevelsBtn');
  const closeLevelsBtn = document.getElementById('closeLevelsBtn');
  const levelsOverlay = document.getElementById('levelsOverlay');
  const levelList = document.getElementById('levelList');
  const zukanHeaderTitle = document.getElementById('zukanHeaderTitle');
  const tabGalleryBtn = document.getElementById('tabGalleryBtn');
  const tabLevelsBtn = document.getElementById('tabLevelsBtn');
  const yokaiGallery = document.getElementById('yokaiGallery');
  const yokaiDetailBox = document.getElementById('yokaiDetailBox');

  const openRulesBtn = document.getElementById('openRulesBtn');
  const closeRulesBtn = document.getElementById('closeRulesBtn');
  const confirmRulesBtn = document.getElementById('confirmRulesBtn');
  const rulesOverlay = document.getElementById('rulesOverlay');


  const stageChapter = document.getElementById('stageChapter');
  const stageTitle = document.getElementById('stageTitle');
  const stageSubtitle = document.getElementById('stageSubtitle');
  const spiritPowerEl = document.getElementById('spiritPower');
  const sealChecklist = document.getElementById('sealChecklist');
  const statusPill = document.getElementById('statusPill');
  const tutorialCoach = document.getElementById('tutorialCoach');
  const tutStepBadge = document.getElementById('tutStepBadge');
  const tutMsg = document.getElementById('tutMsg');
  const tutNextBtn = document.getElementById('tutNextBtn');
  const tutSkipBtn = document.getElementById('tutSkipBtn');
  const replayTutorialBtn = document.getElementById('replayTutorialBtn');
  const homeMagatamaVal = document.getElementById('homeMagatamaVal');
  const homeRankName = document.getElementById('homeRankName');
  const homeRankPopover = document.getElementById('homeRankPopover');
  const tabStoryBtn = document.getElementById('tabStoryBtn');
  const storyArchive = document.getElementById('storyArchive');
  const tabClientsBtn = document.getElementById('tabClientsBtn');
  const clientBook = document.getElementById('clientBook');

  const MAGATAMA_SVG = '<svg class="magatama-icon" viewBox="0 0 28 28" aria-hidden="true"><path d="M14.5 2.6c4.9 0 8.1 3.2 8.1 6.8 0 3.1-2.1 5.4-4.7 6.3-1.9.6-3.1 1.6-3.1 3 0 1.4 1.1 2.2 2.9 2.4 1.3.1 2 .8 1.5 1.8-.8 1.4-2.8 2.4-5.4 2.4-5.3 0-9.1-4.3-9.1-10.3C4.7 8.1 8.8 2.6 14.5 2.6Z" fill="#4cc2a8"/><path d="M4.7 15C4.7 21 8.5 25.3 13.8 25.3c2.6 0 4.6-1 5.4-2.4.5-1-.2-1.7-1.5-1.8C12.5 23 8 20.5 6.2 9.2 5.2 10.9 4.7 12.9 4.7 15Z" fill="#2a8273"/><circle cx="14.4" cy="9.2" r="2.5" fill="#1a3d3e"/></svg>';
  function magatamaHtml(val, extraClass = '') {
    return `<span class="magatama-val${extraClass ? ' ' + extraClass : ''}">${MAGATAMA_SVG}<span>${val}</span></span>`;
  }

  const boardWrap = document.getElementById('boardWrap');
  const yokaiRuleBar = document.getElementById('yokaiRuleBar');
  const yokaiRuleText = document.getElementById('yokaiRuleText');
  const boardSvg = document.getElementById('boardSvg');
  const hintToast = document.getElementById('hintToast');
  const globalToast = document.getElementById('globalToast');

  const playToolbar = document.getElementById('playToolbar');
  const victoryToolbar = document.getElementById('victoryToolbar');
  const victoryBannerText = document.getElementById('victoryBannerText');
  const undoBtn = document.getElementById('undoBtn');
  const hintBtn = document.getElementById('hintBtn');
  const castBtn = document.getElementById('castBtn');

  const victoryReplayBtn = document.getElementById('victoryReplayBtn');
  const shareDailyBtn = document.getElementById('shareDailyBtn');
  const openLoreBtn = document.getElementById('openLoreBtn');
  const nextInlineBtn = document.getElementById('nextInlineBtn');

  const victoryOverlay = document.getElementById('victoryOverlay');
  const victoryTitle = document.getElementById('victoryTitle');
  const victoryAftermathBox = document.getElementById('victoryAftermathBox');
  const victoryAftermath = document.getElementById('victoryAftermath');
  const victoryLore = document.getElementById('victoryLore');
  const closeLoreBtn = document.getElementById('closeLoreBtn');
  const nextLevelBtn = document.getElementById('nextLevelBtn');

  const failOverlay = document.getElementById('failOverlay');
  const retryFailBtn = document.getElementById('retryFailBtn');

  // State
  let currentLevelIdx = 0;
  let isDailyMode = false;
  let isEndlessMode = false;
  // 夜巡本輪：種子、目前夜數、出發夜、續命符是否已用、已點亮幾盞、這輪拿到的勾玉、失誤、開始時間、是否進入逢魔時、這輪解鎖的出發點
  let endlessRun = { night: {}, fu: [], helpers: [], stage: 1, tier: 1 };
  let prevSegKeys = new Set(); // 上一次畫面的紅線段，用來找出「新長出來」的線段做生長動畫
  let activeLevel = null; // 目前遊玩中的關卡資料（每日急件為變換後的關卡）
  let hintsUsed = 0;
  let missCount = 0; // 本關發動失敗（扣靈火）的次數；反噬補滿靈火也不會歸零
  let grid = []; // 0 = unknown, 1 = sealed (inside), 2 = safe (outside)
  // 記號層：0 = 無、1 =「？」待定、2 =「釘」已確定（墨筆塗不到，防手滑）；只給玩家看，不進判定
  let marks = [];
  let doneClues = new Set(); // 玩家自己劃掉的符紙（「這張我數過了」）
  let brushMode = 'ink'; // 'ink' = 塗封印／安全；'memo' = 下記號
  let spiritPower = 3;
  let isWon = false;
  let undoStack = [];
  let strokeBeforeGrid = null;
  let strokeDirty = false;
  let dragStartedOnCat = false;
  let appearCardActive = false;
  let lastProgressAt = Date.now();
  let stuckNudged = false;
  let clearedSet = loadCleared();
  let meta = loadMeta();
  const reunionDays = meta.lastVisitAt ? Math.floor((Date.now() - meta.lastVisitAt) / 86400000) : 0;
  let reunionShown = false;
  let timeGreetingShown = false;
  let stageStartAt = 0;
  let stageUndoCount = 0;
  let stageCircledSumimaru = false;
  let lastStageMemory = null;
  let pendingHomeReact = null; // 剛打完的那關：回主頁時墨丸用動作反應
  let homeCatReactTimer = null;
  let talismanCombo = 0;
  let talismanComboAt = 0;
  let wasSealReady = false;
  let guideClueKey = null;
  let guideClueTimer = null;
  let consecutiveCastFails = 0;
  let pawSaveNoticeLeft = null;
  let homeIdleTimer = null;
  let isCatDozing = false;
  let lastClueTapKey = '';
  let lastClueTapAt = 0;
  meta.lastVisitAt = Date.now();
  saveMeta();
  migrateLegacyProgress();
  // 御朱印帳是後來加的：舊存檔至少補上最後一次蓋印的那天
  if (!meta.daily.history || typeof meta.daily.history !== 'object') meta.daily.history = {};
  if (!Array.isArray(meta.daily.weekClaims)) meta.daily.weekClaims = [];
  if (meta.daily.lastDate && !meta.daily.history[meta.daily.lastDate]) {
    meta.daily.history[meta.daily.lastDate] = meta.daily.seals || 1;
  }
  if (!Array.isArray(meta.look.owned)) meta.look.owned = [];
  Object.values(LOOK_KINDS).forEach((k) => { if (!meta.look.owned.includes(k.base)) meta.look.owned.push(k.base); });
  if (!Array.isArray(meta.gaiden)) meta.gaiden = [];
  if (!Array.isArray(meta.clients)) meta.clients = [];
  // 執照附贈的外觀跟著執照走：有執照就補上，沒有就收回
  LICENSE_LOOKS.forEach((id) => {
    const i = meta.look.owned.indexOf(id);
    if (meta.perks.noAds && i < 0) meta.look.owned.push(id);
    if (!meta.perks.noAds && i >= 0) meta.look.owned.splice(i, 1);
  });
  // 2026-12-10 小魚乾下架（陶碗家具＋零食）：買過的照原價退還勾玉
  {
    let fishRefund = 0;
    const bi = meta.look.owned.indexOf('furn_fishbowl');
    if (bi >= 0) { meta.look.owned.splice(bi, 1); fishRefund += 300; }
    if (meta.look.catFurn === 'furn_fishbowl') meta.look.catFurn = 'furn_none';
    if (meta.look.furnPos) {
      delete meta.look.furnPos.furn_fishbowl;
      delete meta.look.furnPos.furn_teaser; // 逗貓棒改成固定擱在窗台上
    }
    fishRefund += (Number(meta.items.niboshi) || 0) * 50;
    delete meta.items.niboshi;
    if (fishRefund > 0) {
      meta.magatama += fishRefund;
      meta.fishRefund = (Number(meta.fishRefund) || 0) + fishRefund;
      saveMeta();
    }
  }
  if (!meta.look.owned.includes(meta.look.thread)) meta.look.thread = 'shu';
  if (!meta.look.owned.includes(meta.look.stamp)) meta.look.stamp = 'fu';
  Object.entries(LOOK_KINDS).forEach(([kind, k]) => { if (!meta.look.owned.includes(meta.look[kind])) meta.look[kind] = k.base; });
  // 舊存檔剛退還勾玉時立刻寫回，避免舊升級欄位留在存檔裡
  if (meta.refund > 0 && !meta.refundSeen) saveMeta();
  let hintTimer = null;
  let errorFlashCells = new Set();
  const SEAL_SEEN_KEY = 'kekkai_seal_daily_seal_seen_v1';
  const BLIND_SEEN_KEY = 'kekkai_seal_blind_v1'; // 每日與夜巡「發動才揭曉」的說明
  const NIGHT_HOW_SEEN_KEY = 'kekkai_seal_night_how_v1'; // 夜巡玩法卡看過沒有
  const TUTORIAL_SEEN_KEY = 'kekkai_seal_tutorial_v1';
  const COACH2_SEEN_KEY = 'kekkai_seal_coach2_v1'; // 第 2 話的推理帶路
  const HOME_CAT_COACH_KEY = 'kekkai_seal_homecat_v1'; // 主頁墨丸的互動教學
  const TIPS_SEEN_KEY = 'kekkai_seal_tips_v1'; // 已經講解過的機關

  // Drag painting state
  let isDragging = false;
  let memoDrag = false; // 這一筆是在下記號，不是在塗墨
  let dragTargetVal = 0;
  let activePointerId = null;

  function loadCleared() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  }

  /**
   * 32 關 → 100 關：舊存檔封印過的妖怪全部留在圖鑑；單妖關的結案紀錄搬到「同一隻妖怪」的新關卡。
   * 章節獎勵重新計算（每章的內容都不一樣了），關卡開場簡訊的已讀紀錄清掉。只做一次。
   */
  function migrateLegacyProgress() {
    try {
      if (localStorage.getItem(STORAGE_KEY) !== null) return;
      const raw = localStorage.getItem(LEGACY_CLEARED_KEY);
      if (!raw) return;
      const newIdOf = (yid) => {
        const l = LEVELS.find((x) => x.yokai && x.yokai.id === yid && !x.yokai2);
        return l ? l.id : null;
      };
      const sealed = new Set(Array.isArray(meta.sealedYokai) ? meta.sealedYokai : []);
      const moveIds = (ids, onMoved) => {
        (Array.isArray(ids) ? ids : []).forEach((id) => {
          const ys = LEGACY_LEVEL_YOKAI[id];
          if (!ys) return;
          onMoved(ys, ys.length === 1 ? newIdOf(ys[0]) : null);
        });
      };
      moveIds(JSON.parse(raw), (ys, nid) => {
        ys.forEach((y) => sealed.add(y));
        if (nid !== null) clearedSet.add(nid);
      });
      const flawless = [];
      moveIds(meta.flawless, (ys, nid) => { if (nid !== null && !flawless.includes(nid)) flawless.push(nid); });
      meta.flawless = flawless;
      meta.sealedYokai = Array.from(sealed);
      meta.chapterClaims = [];
      const seen = JSON.parse(localStorage.getItem(STORY_SEEN_KEY) || '[]').filter((k) => !/^intro-|^ch[56]/.test(k));
      localStorage.setItem(STORY_SEEN_KEY, JSON.stringify(seen));
      saveCleared();
      saveMeta();
    } catch {}
  }

  function saveCleared() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(clearedSet)));
    } catch {}
  }

  function loadMeta() {
    const def = {
      magatama: 0,
      shrine: { stele: 0, shoin: 0, kura: 0, ema: 0 },
      items: { revive: 0, katashiro: 0, kagami: 0, shio: 0, dango: 0, catnip: 0 },
      cat: { bond: 0, pets: 0, fed: 0, buff: null, giftDate: '', peekDate: '', peekCount: 0 },
      daily: { lastDate: '', streak: 0, seals: 0, sealTotal: 0, perfectDays: 0, tally: null, history: {}, weekClaims: [], pawSavesMonth: '', pawSavesUsed: 0 },
      // lamps：曾點亮到第幾盞（決定可選的出發點）；paid：今天哪幾夜領過；run：走到一半的那一趟（night.js 的狀態）
      // tier：開放到幾更；partnerLamps：跟每隻搭檔點過幾盞燈；fuStat：夜符解鎖進度；fuSeen：帶過哪些夜符
      endless: { best: 0, lamps: 0, dawns: 0, lastStart: 1, paidDate: '', paid: [], run: null, tier: 1, tierDawn: [], lastTier: 1, lastPartner: null, partnerLamps: {}, fuStat: {}, fuSeen: [] },
      refund: 0,
      adDaily: { date: '', n: 0 },
      flawless: [],
      sealedYokai: [],
      flawlessYokai: [],
      chapterClaims: [],
      look: { thread: 'shu', stamp: 'fu', paper: 'ai', fuda: 'fd_shiro', fx: 'fx_none', moon: 'mn_full', shide: 'sd_shiro', bgm: 'bg_home', catAcc: 'acc_none', catFurn: 'furn_none', furnPos: {}, paperCat: 'pc_classic', owned: ['shu', 'fu', 'ai'] },
      gaiden: [],
      clients: [], // 已領過謝禮的委託人
      perks: { noAds: false },
      paidTokens: [], // 已入帳的勾玉交易代碼（最近 30 筆），補發時用來去重
      lastVisitAt: 0,
      omikuji: { date: '', rank: '', buff: '', used: false },
      playerName: ''
    };
    try {
      const raw = localStorage.getItem(META_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const oldShrine = parsed.shrine || {};
      let refund = Number(parsed.refund) || 0;
      for (const [id, costs] of Object.entries(RETIRED_SHRINE)) {
        const lv = Math.min(Number(oldShrine[id]) || 0, costs.length);
        for (let i = 0; i < lv; i++) refund += costs[i];
      }
      const newlyRefunded = refund - (Number(parsed.refund) || 0);
      return {
        magatama: (Number(parsed.magatama) || 0) + newlyRefunded,
        shrine: Object.fromEntries(SHRINE_DEFS.map((d) => [d.id, Number(oldShrine[d.id]) || 0])),
        items: { ...def.items, ...(parsed.items || {}) },
        cat: { ...def.cat, ...(parsed.cat || {}) },
        daily: { ...def.daily, ...(parsed.daily || {}) },
        endless: { ...def.endless, ...(parsed.endless || {}) },
        refund,
        adDaily: { date: '', n: 0, ...(parsed.adDaily || {}) },
        refundSeen: !!parsed.refundSeen && newlyRefunded === 0,
        fishRefund: Number(parsed.fishRefund) || 0,
        flawless: Array.isArray(parsed.flawless) ? parsed.flawless : [],
        sealedYokai: Array.isArray(parsed.sealedYokai) ? parsed.sealedYokai : [],
        flawlessYokai: Array.isArray(parsed.flawlessYokai) ? parsed.flawlessYokai : [],
        chapterClaims: Array.isArray(parsed.chapterClaims) ? parsed.chapterClaims : [],
        look: {
          ...def.look,
          ...(parsed.look || {}),
          furnPos: { ...(parsed.look && parsed.look.furnPos && typeof parsed.look.furnPos === 'object' ? parsed.look.furnPos : {}) }
        },
        gaiden: Array.isArray(parsed.gaiden) ? parsed.gaiden : [],
        clients: Array.isArray(parsed.clients) ? parsed.clients : [],
        perks: { noAds: !!(parsed.perks && parsed.perks.noAds) },
        paidTokens: Array.isArray(parsed.paidTokens) ? parsed.paidTokens.slice(-PAID_TOKENS_MAX) : [],
        lastVisitAt: Number(parsed.lastVisitAt) || 0,
        omikuji: { ...def.omikuji, ...(parsed.omikuji || {}) },
        playerName: String(parsed.playerName || '').trim().slice(0, 6)
      };
    } catch {
      return def;
    }
  }

  function saveMeta() {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(meta));
    } catch {}
  }

  /** 每日急件朱印：首次通關時依失誤＋天眼通次數決定，0 次 3 枚、2 次以內 2 枚、其餘 1 枚 */
  function dailySealsFor(miss, hints) {
    const n = miss + hints;
    if (n === 0) return 3;
    if (n <= 2) return 2;
    return 1;
  }

  function sealMarks(n) {
    return `${n}／3`;
  }

  /** 今天付了勾玉、正在重蓋朱印（退出再進來還是同一次，失誤照樣累計） */
  function redoActive() {
    const r = meta.daily.redo;
    return !!r && r.date === getTodayKey() && meta.daily.lastDate === getTodayKey();
  }

  function recordDailyTally() {
    if (!isDailyMode || isWon) return;
    if (meta.daily.lastDate === getTodayKey()) {
      if (redoActive()) {
        meta.daily.redo.miss = missCount;
        meta.daily.redo.hints = hintsUsed;
        saveMeta();
      }
      return;
    }
    meta.daily.tally = { date: getTodayKey(), miss: missCount, hints: hintsUsed };
    saveMeta();
  }

  function getMaxSpiritPower() {
    return isEndlessMode ? Night.maxSpirit(endlessRun) : 3;
  }

  function getFreeHints() {
    const buff = meta.cat && meta.cat.buff;
    // 前 5 話還在學規則：天眼通不限次數
    if (isStoryMode() && currentLevelIdx < 5) return 99;
    const extra = (buff && buff.left > 0 && (buff.type === 'freeHint' || buff.type === 'double')) ? 1 : 0;
    const omikujiExtra = (meta.omikuji && meta.omikuji.date === getTodayKey() && meta.omikuji.buff === 'extraHint') ? 1 : 0;
    return BASE_FREE_HINTS + extra + omikujiExtra + (isEndlessMode ? endlessRun.night.freeHint || 0 : 0);
  }

  function getCatBondInfo() {
    const bond = (meta.cat && meta.cat.bond) || 0;
    let tier = CAT_BOND_TIERS[0];
    let next = CAT_BOND_TIERS[1] || null;
    for (let i = 0; i < CAT_BOND_TIERS.length; i++) {
      if (bond >= CAT_BOND_TIERS[i].min) {
        tier = CAT_BOND_TIERS[i];
        next = CAT_BOND_TIERS[i + 1] || null;
      }
    }
    const span = next ? (next.min - tier.min) : 1;
    const pct = next ? Math.min(100, Math.round(((bond - tier.min) / span) * 100)) : 100;
    return { bond, lv: tier.lv, title: tier.title, nextMin: next ? next.min : null, pct };
  }

  /** 今天各來源已經加過的羈絆（隔天歸零） */
  function getCatBondToday() {
    const day = meta.cat && meta.cat.bondDay;
    const today = getTodayKey();
    return day && day.date === today ? day : { date: today, pet: 0, feed: 0, play: 0 };
  }

  /** source：pet 撫摸／feed 零食／play 重溫與其他模式，受每日上限；不給 source 就不限 */
  function addCatBond(pts, source) {
    if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null };
    if (source) {
      const day = getCatBondToday();
      pts = Math.max(0, Math.min(pts, CAT_BOND_DAILY[source] - (day[source] || 0)));
      meta.cat.bondDay = { ...day, [source]: (day[source] || 0) + pts };
    }
    const before = getCatBondInfo().lv;
    meta.cat.bond = (meta.cat.bond || 0) + pts;
    const after = getCatBondInfo();
    saveMeta();
    return after.lv > before ? after : null;
  }

  // 結界反噬時保留已佈下的陣（章節與每日都是預設）；
  // 無盡委託靈火耗盡就是本輪結束，從第 1 夜重來
  function keepsBoardOnBacklash() {
    return !isEndlessMode;
  }

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  let dailyCache = { key: '', data: null };
  function getDailyData() {
    const key = getTodayKey();
    if (dailyCache.key !== key) {
      dailyCache = { key, data: Daily.buildDailyLevel(LEVELS, key) };
    }
    return dailyCache.data;
  }
  const dailyReady = () => dailyCache.key === getTodayKey();
  let dailyTimer = 0;
  /** 趁玩家還在主頁，先在背景排好今天的急件。排一題電腦上要 3 秒，在主畫面算的話一開頁就凍住 */
  function prepareDaily() {
    if (dailyTimer || dailyReady()) return;
    dailyTimer = setTimeout(() => { dailyTimer = 0; queueDaily(); }, 1500); // 先讓主頁出來
  }
  function queueDaily(urgent = false) {
    if (dailyReady()) return;
    startNightWorker();
    const daily = getTodayKey();
    const key = `daily-${daily}`;
    if (nightWorkerDead || (nightJob && nightJob.key === key)) return;
    nightJobs = nightJobs.filter((j) => j.key !== key);
    nightJobs[urgent ? 'unshift' : 'push']({ key, daily });
    runNightJob();
  }
  /** 急件排好才進去；還沒好就先蓋上等待畫面 */
  function whenDailyReady(go) {
    const key = getTodayKey(); // 等的時候跨過午夜，就照按下去那天的算好就走
    queueDaily(true);
    waitForLevels(() => dailyCache.key === key, go, '每日急件');
    if (nightWaiter) nightWaiter.daily = true;
  }

  /** 連續天數：昨天有完成才延續，否則視為中斷 */
  function getActiveStreak() {
    const today = getTodayKey();
    const last = meta.daily.lastDate;
    if (last === today || last === Daily.previousDateKey(today)) return meta.daily.streak || 0;
    return 0;
  }

  function checkDailyPawSave() {
    if (!dailyUnlocked() || !(meta.daily.streak > 0)) return;
    const today = getTodayKey();
    const yesterday = Daily.previousDateKey(today);
    const twoDaysAgo = Daily.previousDateKey(yesterday);
    const ym = today.slice(0, 7);
    if (meta.daily.pawSavesMonth !== ym) {
      meta.daily.pawSavesMonth = ym;
      meta.daily.pawSavesUsed = 0;
    }
    if (meta.daily.lastDate === twoDaysAgo && (meta.daily.pawSavesUsed || 0) < 2) {
      meta.daily.pawSavesUsed = (meta.daily.pawSavesUsed || 0) + 1;
      meta.daily.lastDate = yesterday;
      if (!meta.daily.history || typeof meta.daily.history !== 'object') meta.daily.history = {};
      if (!meta.daily.history[yesterday]) meta.daily.history[yesterday] = 1;
      pawSaveNoticeLeft = Math.max(0, 2 - meta.daily.pawSavesUsed);
      saveMeta();
    }
  }

  /** 第 idx 關是否已解鎖：第一關永遠開放，其餘要先通過前一關。
   *  已通過的關卡一律開放（後來插進中間的新關卡，不會把舊存檔已破的關卡鎖回去） */
  function isLevelUnlocked(idx) {
    return idx <= 0 || clearedSet.has(LEVELS[idx].id) || clearedSet.has(LEVELS[idx - 1].id);
  }

  /** 每日急件在第 3 話結案後開放；無盡委託在卷一結案後開放 */
  const DAILY_UNLOCK_IDX = 2;
  const NIGHT_UNLOCK_IDX = 9;
  function dailyUnlocked() {
    return LEVELS[DAILY_UNLOCK_IDX] ? clearedSet.has(LEVELS[DAILY_UNLOCK_IDX].id) : true;
  }
  function nightUnlocked() {
    return LEVELS[NIGHT_UNLOCK_IDX] ? clearedSet.has(LEVELS[NIGHT_UNLOCK_IDX].id) : true;
  }

  const endlessCache = new Map(); // 岔路要先看兩邊的題目，最近幾題留著
  function getEndlessLevel(route) {
    const key = Night.levelKey(endlessRun, route);
    if (!endlessCache.has(key)) keepEndlessLevel(key, Night.levelFor(endlessRun, route));
    return endlessCache.get(key);
  }
  function keepEndlessLevel(key, level) {
    endlessCache.set(key, level);
    if (endlessCache.size > 16) endlessCache.delete(endlessCache.keys().next().value);
  }

  // 背景出題：玩家還在解這一夜，就先把下一夜（岔路兩邊）算好，主畫面不用停下來等。
  // 開不起來的裝置就照舊在主畫面算。
  const NIGHT_WAIT_MS = 45000;
  let nightWorker = null;
  let nightWorkerDead = typeof Worker === 'undefined';
  let nightJob = null; // 正在算的那一題
  let nightJobs = []; // 排隊的
  let nightWaiter = null; // 等著要玩的：{ ready, go }

  function startNightWorker() {
    if (nightWorker || nightWorkerDead) return;
    try {
      const scripts = ['solver', 'generator', 'daily', 'night'].map((n) => document.querySelector(`script[src^="${n}.js"]`).src);
      nightWorker = new Worker('night-worker.js?v=2');
      nightWorker.onmessage = (ev) => {
        nightJob = null;
        if (ev.data.daily) dailyCache = { key: ev.data.daily, data: { level: ev.data.level } };
        else keepEndlessLevel(ev.data.key, ev.data.level);
        runNightJob();
        checkNightWaiter();
      };
      nightWorker.onerror = (ev) => { ev.preventDefault(); dropNightWorker(); };
      nightWorker.postMessage({ scripts });
    } catch { dropNightWorker(); }
  }
  function dropNightWorker() {
    if (nightWorker) nightWorker.terminate();
    nightWorker = null;
    nightWorkerDead = true;
    nightJob = null;
    nightJobs = [];
    checkNightWaiter();
  }
  function runNightJob() {
    if (nightJob || !nightWorker || !nightJobs.length) return;
    nightJob = nightJobs.shift();
    nightWorker.postMessage(nightJob);
  }
  /** list：Night.levelsAhead 的結果；urgent 插到最前面 */
  function queueNightLevels(list, urgent = false) {
    startNightWorker();
    if (nightWorkerDead) return;
    const jobs = list.map(({ run, route }) => ({ key: Night.levelKey(run, route), run, route }))
      .filter((j) => !endlessCache.has(j.key) && !(nightJob && nightJob.key === j.key));
    const keys = new Set(jobs.map((j) => j.key));
    const rest = nightJobs.filter((j) => !keys.has(j.key));
    nightJobs = urgent ? jobs.concat(rest) : rest.concat(jobs);
    runNightJob();
  }
  /** 題目備好才往下走；還沒好就先蓋上「往下一夜」，畫面不會凍住 */
  function whenNightReady(go) {
    const list = Night.levelsAhead(endlessRun);
    const keys = list.map((x) => Night.levelKey(x.run, x.route));
    const ready = () => keys.every((k) => endlessCache.has(k));
    if (!ready()) queueNightLevels(list, true);
    waitForLevels(ready, go, '往下一夜…');
  }
  function waitForLevels(ready, go, text) {
    cancelNightWait();
    if (nightWorkerDead || ready()) { go(); return; }
    nightWaiter = { ready, go, timer: setTimeout(dropNightWorker, NIGHT_WAIT_MS) };
    nid('nightWait').querySelector('span').textContent = text;
    nid('nightWait').classList.remove('hidden');
  }
  function checkNightWaiter() {
    const w = nightWaiter;
    if (!w || !(nightWorkerDead || w.ready())) return;
    cancelNightWait();
    w.go();
  }
  function cancelNightWait() {
    if (nightWaiter) clearTimeout(nightWaiter.timer);
    nightWaiter = null;
    nid('nightWait').classList.add('hidden');
  }

  /** 今天哪幾夜的報酬領過了；跨日就重置 */
  function todayPaid() {
    const e = meta.endless;
    if (e.paidDate !== getTodayKey() || !Array.isArray(e.paid)) {
      e.paidDate = getTodayKey();
      e.paid = [];
    }
    return e.paid;
  }

  /** 可以選的出發夜：點亮過壱之燈開放第 4 夜、弐之燈開放第 7 夜 */
  function nightStartOpen(start) {
    return start === 1 || (meta.endless.lamps || 0) >= (start - 1) / 3;
  }

  let isCatalogMode = false;
  let catalogYokaiId = null;
  let activeZukanVol = 'all';

  function currentMode() {
    if (isEndlessMode) return 'endless';
    if (isCatalogMode) return 'catalog';
    return isDailyMode;
  }

  /** 道具持有上限：基本量＋「紅線蔵」等級 */
  function itemMax(def) {
    const d = typeof def === 'string' ? ITEM_BY_ID[def] : def;
    if (!d) return 0;
    return d.base + (meta.shrine.kura || 0);
  }

  /** 古社修繕的總等級（位階積分用） */
  function shrineTotalLv() {
    return SHRINE_DEFS.reduce((n, d) => n + (meta.shrine[d.id] || 0), 0);
  }

  /** 圖鑑外傳的閱讀費：社務所書庫每級減 20 */
  function gaidenCost() {
    return Math.max(0, GAIDEN_COST - 20 * (meta.shrine.shoin || 0));
  }

  /** 每日急件重蓋朱印的費用：繪馬掛每級減 20 */
  function redoCost() {
    return Math.max(0, REDO_COST - 20 * (meta.shrine.ema || 0));
  }

  function getRankTitle() {
    const sealed = getSealedYokaiIds().size;
    // 位階看實力：封印的妖怪、古社修繕、無盡委託的最高夜數
    const score = sealed * 2 + shrineTotalLv() * 2 + Math.floor((meta.endless.best || 0) / 3);
    if (score >= 150) return '陰陽大結界師';
    if (score >= 90) return '鎮魂結界師';
    if (score >= 40) return '破邪結界師';
    if (score >= 10) return '巡夜結界師';
    return '見習結界師';
  }

  function getThemeVar(name, fallback) {
    const val = getComputedStyle(document.body).getPropertyValue(name).trim();
    return val || fallback;
  }

  // 視覺風格收斂成一套「勝色夜行」；舊存檔裡的其他風格一律改回這套
  function initTheme() {
    document.body.setAttribute('data-theme', 'kachiiro-yakou');
    // 盤面：藍染和紙＋毛筆朱墨（CSS 以這兩個旗標切換樣式）
    document.body.dataset.board = 'ai';
    document.body.dataset.rope = 'fude';
    try {
      localStorage.removeItem(THEME_KEY);
    } catch {}
    populateRuleIcons();
  }

  // =========================================================
  // Ambient Spirit Dust & Victory Particle Canvas
  // =========================================================
  const dustParticles = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vy: -0.0004 - Math.random() * 0.0007,
    vx: (Math.random() - 0.5) * 0.0003,
    r: 1 + Math.random() * 1.8,
    alpha: 0.15 + Math.random() * 0.35
  }));
  const burstParticles = [];

  /** 劇情全螢幕蓋住時，後面看不到的主頁全部暫停，手機才跑得順 */
  const storyCovers = () => storyOverlay.classList.contains('open');

  function initAmbientCanvas() {
    function resize() {
      const rect = ambientCanvas.getBoundingClientRect();
      ambientCanvas.width = rect.width || window.innerWidth;
      ambientCanvas.height = rect.height || window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    let lastT = 0;
    let dustTheme = null;
    let goldCol = '#E9C46A';
    let blank = false; // 畫布已經清空，不用再清
    function loop(now) {
      requestAnimationFrame(loop);
      const dust = !homeScreen.classList.contains('hidden');
      if (storyCovers() || (!dust && !burstParticles.length && blank)) { lastT = 0; return; }
      // 光點飄得慢，一秒畫 30 次就夠；過關的火花照舊每幀畫
      if (!burstParticles.length && lastT && now - lastT < 30) return;
      blank = !dust && !burstParticles.length;
      // 依實際經過時間移動（以 60fps 為 1），切後台回來時最多補 3 幀，粒子不會瞬間飛走；高更新率螢幕也不會變快
      const dt = lastT ? Math.min((now - lastT) / 16.667, 3) : 1;
      lastT = now;
      const w = ambientCanvas.width;
      const h = ambientCanvas.height;
      const ctx = ambientCanvas.getContext('2d');
      ctx.clearRect(0, 0, w, h);

      // 顏色換主題才重讀：每幀讀一次會逼瀏覽器每幀重算整頁樣式，手機會掉幀
      if (dustTheme !== document.body.dataset.theme) {
        dustTheme = document.body.dataset.theme;
        goldCol = getThemeVar('--gold', '#E9C46A');
      }

      // 解題時不飄光點，盤面背後要安靜（過關的火花照舊）
      for (const d of dust ? dustParticles : []) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y < -0.05) { d.y = 1.05; d.x = Math.random(); }
        if (d.x < 0) d.x = 1;
        if (d.x > 1) d.x = 0;
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = goldCol;
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= 0.012 * dt;
        if (p.alpha <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(loop);
  }

  function spawnVictoryParticles() {
    const w = ambientCanvas.width;
    const h = ambientCanvas.height;
    const goldCol = getThemeVar('--gold', '#E9C46A');
    const cyanCol = getThemeVar('--cyan-bright', '#7ec4cf');
    for (let i = 0; i < 48; i++) {
      burstParticles.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h * (0.35 + Math.random() * 0.45),
        vx: (Math.random() - 0.5) * 1.6,
        vy: -1.3 - Math.random() * 2.5,
        r: 1.8 + Math.random() * 3.2,
        alpha: 0.95,
        color: Math.random() > 0.4 ? goldCol : cyanCol
      });
    }
  }

  // =========================================================
  // Core Topology & Level Evaluation
  // =========================================================
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }


  function extractBoundary(g, rows, cols) {
    const H = Array.from({ length: rows + 1 }, () => Array(cols).fill(false));
    const V = Array.from({ length: rows }, () => Array(cols + 1).fill(false));
    const inside = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? g[r][c] === 1 : false);

    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c < cols; c++) {
        H[r][c] = inside(r - 1, c) !== inside(r, c);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c <= cols; c++) {
        V[r][c] = inside(r, c - 1) !== inside(r, c);
      }
    }
    return { H, V };
  }

  function countCellEdges(H, V, r, c) {
    let cnt = 0;
    if (H[r][c]) cnt++;
    if (H[r + 1][c]) cnt++;
    if (V[r][c]) cnt++;
    if (V[r][c + 1]) cnt++;
    return cnt;
  }

  function checkSingleSimpleLoop(H, V, rows, cols) {
    let totalEdges = 0;
    const adj = new Map();
    const key = (r, c) => `${r},${c}`;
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

    if (totalEdges === 0) return { hasEdges: false, singleLoop: false, hasKnot: false, adj };

    for (const neighbors of adj.values()) {
      if (neighbors.length !== 2) return { hasEdges: true, singleLoop: false, hasKnot: true, adj };
    }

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

    return { hasEdges: true, singleLoop: visited.size === adj.size, hasKnot: false, adj };
  }

  /** 每日急件與夜巡：發動前不透露對錯（符紙、妖術、按鈕都不提示），失誤才有份量 */
  function isBlindCast() {
    return (isDailyMode || isEndlessMode) && !isWon;
  }

  function evaluateBoard() {
    const lvl = activeLevel;
    const { rows, cols } = lvl;
    const { H, V } = extractBoundary(grid, rows, cols);
    const { hasEdges, singleLoop, hasKnot, adj } = checkSingleSimpleLoop(H, V, rows, cols);

    // 找出被紅線完全圍在裡面的「未圈格子」（洞）
    const outsideVisited = Array.from({ length: rows }, () => Array(cols).fill(false));
    const outQueue = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r === 0 || r === rows - 1 || c === 0 || c === cols - 1) && grid[r][c] !== 1) {
          outsideVisited[r][c] = true;
          outQueue.push([r, c]);
        }
      }
    }
    for (let qi = 0; qi < outQueue.length; qi++) {
      const [cr, cc] = outQueue[qi];
      for (const [nr, nc] of [[cr - 1, cc], [cr + 1, cc], [cr, cc - 1], [cr, cc + 1]]) {
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !outsideVisited[nr][nc] && grid[nr][nc] !== 1) {
          outsideVisited[nr][nc] = true;
          outQueue.push([nr, nc]);
        }
      }
    }
    const enclosedCells = new Set();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] !== 1 && !outsideVisited[r][c]) enclosedCells.add(`${r},${c}`);
      }
    }
    const hasHole = enclosedCells.size > 0;
    const loopIssue = !hasEdges || singleLoop ? null : (hasKnot ? 'knot' : (hasHole ? 'hole' : 'split'));

    const badCells = new Set();

    const unsealedSpirits = (lvl.spirits || []).filter(([r, c]) => grid[r][c] !== 1);
    unsealedSpirits.forEach(([r, c]) => badCells.add(`${r},${c}`));

    let yokaiUnsealed = false;
    for (const view of Solver.yokaiViews(lvl)) {
      const { r: yr, c: yc, w, h } = view.yokai;
      for (let dr = 0; dr < h; dr++) {
        for (let dc = 0; dc < w; dc++) {
          if (grid[yr + dr][yc + dc] !== 1) {
            yokaiUnsealed = true;
            badCells.add(`${yr + dr},${yc + dc}`);
          }
        }
      }
    }

    // 妖術（雙妖同陣時兩條都要滿足）
    let ruleBroken = false;
    let brokenRule = null;
    const get01 = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols && grid[r][c] === 1 ? 1 : 0);
    for (const { rule: rl, view } of Solver.getRuleList(lvl)) {
      const bad = rl.bad(view, get01);
      if (bad.length) {
        ruleBroken = true;
        if (!brokenRule) brokenRule = rl;
        bad.forEach(([r, c]) => badCells.add(`${r},${c}`));
      }
    }

    const trappedCats = (lvl.cats || []).filter(([r, c]) => grid[r][c] === 1);
    const enclosedCats = (lvl.cats || []).filter(([r, c]) => enclosedCells.has(`${r},${c}`));
    trappedCats.forEach(([r, c]) => badCells.add(`${r},${c}`));
    enclosedCats.forEach(([r, c]) => badCells.add(`${r},${c}`));

    let toriiBroken = false;
    for (const e of lvl.fixedEdges || []) {
      const active = e.type === 'h' ? H[e.r][e.c] : V[e.r][e.c];
      if (!active) { toriiBroken = true; break; }
    }

    let waterCrossed = false;
    for (const e of lvl.blockedEdges || []) {
      const active = e.type === 'h' ? H[e.r][e.c] : V[e.r][e.c];
      if (active) { waterCrossed = true; break; }
    }

    let clueViolated = false;
    let talismanOk = 0;
    let firstBadClue = null; // 失敗時拿來當例子講給玩家聽
    const talismanTotal = (lvl.clues || []).length;
    for (const clue of lvl.clues || []) {
      const cnt = countCellEdges(H, V, clue.r, clue.c);
      if ((!firstBadClue || (!firstBadClue.cnt && cnt)) && (clue.liar ? cnt === clue.val : cnt !== clue.val)) firstBadClue = { val: clue.val, liar: !!clue.liar, cnt };
      if (clue.liar ? cnt !== clue.val : cnt === clue.val) talismanOk++;
      if (clue.liar) {
        if (cnt === clue.val) {
          clueViolated = true;
          badCells.add(`${clue.r},${clue.c}`);
        }
      } else {
        if (cnt !== clue.val) {
          clueViolated = true;
          badCells.add(`${clue.r},${clue.c}`);
        }
      }
    }

    // 結緣符／斷緣符
    let linkBroken = null;
    for (const lk of lvl.links || []) {
      const va = grid[lk.a[0]][lk.a[1]] === 1;
      const vb = grid[lk.b[0]][lk.b[1]] === 1;
      if ((va === vb) !== (lk.same !== false)) {
        if (!linkBroken) linkBroken = lk;
        badCells.add(`${lk.a[0]},${lk.a[1]}`);
        badCells.add(`${lk.b[0]},${lk.b[1]}`);
      }
    }

    const spiritsOk = unsealedSpirits.length === 0 && !yokaiUnsealed;
    const catsOk = trappedCats.length === 0;
    const edgesOk = !toriiBroken && !waterCrossed;
    const cluesOk = !clueViolated;
    const solved = hasEdges && singleLoop && spiritsOk && catsOk && edgesOk && cluesOk && !ruleBroken && !linkBroken;

    // 狀態列只顯示「紅線是否閉合」，不提前透露其他法則是否全部滿足；
    // 是否真的封印成功，要發動結界（賭上靈火）才知道。
    let statusText = '佈陣中';
    let statusClass = '';
    let failReason = '';

    if (isWon) {
      statusText = '結界發動・淨化完成';
      statusClass = 'victory';
    } else if (!hasEdges) {
      statusText = '紅線未拉・妖怪在偷笑';
    } else if (!singleLoop) {
      if (enclosedCats.length > 0) {
        const firstCat = (lvl.cats || [])[0];
        const meEnclosed = firstCat && enclosedCats.some(([r, c]) => r === firstCat[0] && c === firstCat[1]);
        statusText = meEnclosed ? '墨丸被圍住了' : '式神被圍住了';
      } else if (loopIssue === 'knot') {
        statusText = '紅線打結了';
      } else if (loopIssue === 'hole') {
        statusText = '結界中間有洞';
      } else {
        statusText = '還沒連成一塊';
      }
      statusClass = 'warn';
    } else if (!catsOk) {
      const firstCat = (lvl.cats || [])[0];
      const meTrapped = firstCat && trappedCats.some(([r, c]) => r === firstCat[0] && c === firstCat[1]);
      statusText = meTrapped ? '把墨丸圈進去了…' : '把式神圈進去了';
      statusClass = 'warn';
    } else {
      statusText = '已連成一塊';
      statusClass = 'ready';
    }
    // 數字就是「封印符」：每張符都生效，結界才成立。
    // 進度直接顯示出來，讓玩家知道光圈住妖怪還不夠。
    if (!isWon && !isBlindCast() && hasEdges && talismanTotal > 0) {
      const firstCat = (lvl.cats || [])[0];
      const meTrapped = firstCat && trappedCats.some(([r, c]) => r === firstCat[0] && c === firstCat[1]);
      const loopTag = !singleLoop
        ? (enclosedCats.length > 0 ? '貓被圍住了' : (loopIssue === 'knot' ? '紅線打結了' : (loopIssue === 'hole' ? '中間有洞' : '還沒連成一塊')))
        : (!catsOk ? (meTrapped ? '圈到墨丸了' : '圈到式神了') : '已連成一塊');
      statusText = `${loopTag}・符紙 ${talismanOk}／${talismanTotal}`;
    }

    // 發動失敗時才使用的原因說明
    if (!hasEdges) {
      failReason = '線都還沒拉，你要用空氣封印嗎？先點格子圈起來。';
    } else if (!singleLoop) {
      if (enclosedCats.length > 0) {
        const firstCat = (lvl.cats || [])[0];
        const meEnclosed = firstCat && enclosedCats.some(([r, c]) => r === firstCat[0] && c === firstCat[1]);
        failReason = meEnclosed
          ? '墨丸：「……你把我圍在紅線裡面了。快開個口放我出去。」'
          : '我的貓形式神被你圍在洞裡出不來了！紙貓要留在紅線外面。';
      } else if (loopIssue === 'knot') {
        failReason = '紅線在轉角打結了（不能只有角碰到角），把打結處拉順或補滿。';
      } else if (loopIssue === 'hole') {
        failReason = '結界中間挖出洞了，圈起來的格子要包成實心的一整塊。';
      } else {
        failReason = '圈起來的格子分成好幾塊了，要連成一整塊。';
      }
    } else if (!catsOk) {
      const firstCat = (lvl.cats || [])[0];
      const meTrapped = firstCat && trappedCats.some(([r, c]) => r === firstCat[0] && c === firstCat[1]);
      failReason = meTrapped
        ? '……你還真的發動了？我不是妖怪，快把紅線拿開！'
        : '我的貓形式神被你封進去了！紙貓跟我一樣，要留在線外。';
    } else if (!spiritsOk) {
      failReason = lvl.yokai2
        ? '兩隻妖怪都要關進同一個結界，有一隻還露在外面。'
        : '妖怪還有半個身子露在外面，整隻都要包進來。';
    } else if (linkBroken) {
      failReason = linkBroken.same !== false
        ? '紅繩結緣符被你拆散了：繩子兩頭要一起在圈內，或一起在圈外。'
        : '斷緣符的兩頭被你湊在一起了：斷掉的繩子兩頭，一個在圈內、一個在圈外。';
    } else if (ruleBroken) {
      failReason = `妖術「${brokenRule.name}」：${brokenRule.desc}`;
    } else if (toriiBroken) {
      failReason = '有鳥居被你繞過了，金色鳥居的那條邊紅線一定要走。';
    } else if (waterCrossed) {
      failReason = '紅線泡到水了，青色水流（✕）那條邊不能走。';
    } else if (!cluesOk) {
      const left = talismanTotal - talismanOk;
      failReason = firstBadClue.liar
        ? `有符紙條數不對。狐面符在說謊，寫 ${firstBadClue.val} 的那張偏偏就有 ${firstBadClue.cnt} 條紅線，要讓它不是這個數。`
        : `閃紅的 ${left} 張符紙條數不對。像寫 ${firstBadClue.val} 的那張，現在有 ${firstBadClue.cnt} 條紅線。`;
    }

    // 夜巡：失誤提示只講重點，才不會長到蓋住「結界發動」
    if (isEndlessMode && failReason) {
      const meFirst = (list) => {
        const f = (lvl.cats || [])[0];
        return f && list.some(([r, c]) => r === f[0] && c === f[1]);
      };
      if (!hasEdges) failReason = '先點格子圈起來。';
      else if (!singleLoop) {
        if (enclosedCats.length) failReason = meFirst(enclosedCats) ? '快開個口放我出去！' : '紙貓要留在紅線外面。';
        else if (loopIssue === 'knot') failReason = '紅線打結了，不能只有角碰角。';
        else if (loopIssue === 'hole') failReason = '中間破洞了，要圈成實心。';
        else failReason = '圈成好幾塊了，要連成一塊。';
      } else if (!catsOk) failReason = meFirst(trappedCats) ? '我不是妖怪，快把紅線拿開！' : '紙貓要留在紅線外面。';
      else if (!spiritsOk) failReason = lvl.yokai2 ? '兩隻妖怪都要圈進來。' : '妖怪要整隻圈進來。';
      else if (linkBroken) failReason = linkBroken.same !== false ? '紅繩兩頭要同在圈內或圈外。' : '斷緣符兩頭要一內一外。';
      else if (ruleBroken) failReason = `「${brokenRule.name}」${brokenRule.short}。`;
      else if (toriiBroken) failReason = '紅線一定要走金色鳥居那條邊。';
      else if (waterCrossed) failReason = '紅線不能走青色水流（✕）。';
      else if (!cluesOk) failReason = firstBadClue.liar ? `狐面符說謊，寫 ${firstBadClue.val} 就不能是 ${firstBadClue.cnt} 條。` : `閃紅的 ${talismanTotal - talismanOk} 張條數不對。`;
    }

    if (!isWon && !isBlindCast() && solved) {
      statusText = '結界齊備・點擊發動！';
      statusClass = 'ready';
    }
    return {
      H, V, adj, hasEdges, singleLoop, loopIssue, enclosedCells, enclosedCats, trappedCats, solved,
      spiritsOk, catsOk, edgesOk, cluesOk, ruleBroken, linkBroken,
      talismanOk, talismanTotal,
      statusText, statusClass, failReason, badCells
    };
  }

  function updateSpiritPowerUI() {
    spiritPowerEl.classList.toggle('hidden', !isEndlessMode);
    const maxP = getMaxSpiritPower();
    const flames = [];
    for (let i = 0; i < maxP; i++) {
      const spent = i >= spiritPower ? ' spent' : '';
      flames.push(
        `<svg class="spirit-flame-svg${spent}" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.2C12 2.2 18.2 8.6 18.2 14.2A6.2 6.2 0 1 1 5.8 14.2C5.8 8.6 12 2.2 12 2.2Z" fill="var(--text-main)" opacity="0.92"/>
          <path d="M12 7.5C12 7.5 15 11 15 14A3 3 0 1 1 9 14C9 11 12 7.5 12 7.5Z" fill="var(--gold)" opacity="0.55"/>
          <circle cx="12" cy="15.2" r="2.5" fill="var(--bg-shell)" stroke="var(--gold)" stroke-width="1.2"/>
        </svg>`
      );
    }
    spiritPowerEl.innerHTML = flames.join('');
  }

  /** 妖怪圖用到才抓（100 隻全抓要 16MB，手機開場會卡）；這裡先抓下一關的，現身時才不會空白 */
  function preloadYokai(lvl) {
    if (!lvl) return;
    Solver.yokaiViews(lvl).forEach((v) => {
      const y = YOKAI_BY_ID[v.yokai.id];
      if (y && y.img) new Image().src = y.img;
    });
  }

  /** mode：false＝章節關、true＝每日急件、'endless'＝無盡委託 */
  function loadLevel(idx, mode = false) {
    closeAllModals();
    isDailyMode = mode === true;
    isEndlessMode = mode === 'endless';
    isCatalogMode = mode === 'catalog';
    prevSegKeys = new Set();
    hideSealStamp();
    if (isDailyMode) {
      activeLevel = getDailyData().level;
    } else if (isEndlessMode) {
      activeLevel = getEndlessLevel();
      if (endlessRun.phase === 'play') queueNightLevels(Night.levelsAhead(endlessRun, activeLevel));
    } else if (isCatalogMode) {
      catalogYokaiId = idx;
      const ym = YOKAI_BY_ID[idx];
      const volObj = YOKAI_VOLUMES.find((v) => v.vol === (ym && ym.vol));
      activeLevel = Daily.buildCatalogLevel(idx, ym, volObj ? volObj.title : '百鬼委託');
    } else {
      currentLevelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
      activeLevel = LEVELS[currentLevelIdx];
      // 第 1 話之前先做三個小練習（看過教學的人不會再遇到）
      if (currentLevelIdx === 0 && !seenFlag(TUTORIAL_SEEN_KEY) && drillIdx < DRILLS.length) activeLevel = DRILLS[drillIdx];
    }
    const lvl = activeLevel;
    // 開機時會先在背後擺好第 1 話，那次不算
    if (window.GameReport && !appShell.classList.contains('hidden')) {
      if (isDrill()) window.GameReport.start('drill', drillIdx + 1);
      else if (isStoryMode()) window.GameReport.start('story', currentLevelIdx + 1);
      else window.GameReport.start(isDailyMode ? 'daily' : currentMode(), isCatalogMode ? idx : '');
    }
    setupCoach(lvl);
    grid = Array.from({ length: lvl.rows }, () => Array(lvl.cols).fill(0));
    // 妖怪一定在圈內、墨丸預設在圈外（但玩家仍可手動圈到觸發反應）
    for (let r = 0; r < lvl.rows; r++) {
      for (let c = 0; c < lvl.cols; c++) {
        const dv = defaultCellVal(lvl, r, c);
        if (dv) grid[r][c] = dv;
      }
    }
    marks = Array.from({ length: lvl.rows }, () => Array(lvl.cols).fill(0));
    doneClues = new Set();
    katashiroOn = false;
    setBrushMode('ink');
    updateItemBtn();
    closeItemPop();
    hintsUsed = 0;
    missCount = 0;
    if (Platform) Platform.gameplayStart();
    // 每日急件的失誤與天眼通當天累計：退出重進不會洗掉，朱印才算數
    if (isDailyMode && meta.daily.lastDate !== getTodayKey()) {
      const t = meta.daily.tally;
      if (t && t.date === getTodayKey()) {
        missCount = Number(t.miss) || 0;
        hintsUsed = Number(t.hints) || 0;
      }
    }
    if (isDailyMode && redoActive()) {
      missCount = Number(meta.daily.redo.miss) || 0;
      hintsUsed = Number(meta.daily.redo.hints) || 0;
    }
    spiritPower = getMaxSpiritPower();
    if (isEndlessMode) {
      // 靈火跨夜累計；離開前塗到一半的盤面接著塗
      const n = endlessRun.night;
      spiritPower = endlessRun.spirit;
      missCount = n.miss;
      hintsUsed = n.hints;
      const rows = String(n.grid || '').split('/');
      // 改版後題目可能換了：妖怪、墨丸的位置對不上就不還原，從空盤開始
      if (rows.length === lvl.rows && rows.every((x, r) => x.length === lvl.cols && [...x].every((v, c) => {
        const lock = lockedCellVal(lvl, r, c);
        return !lock || lock === Number(v);
      }))) grid = rows.map((x) => [...x].map(Number));
    }
    isWon = false;
    errorFlashCells = new Set();
    undoStack = [];
    strokeBeforeGrid = null;
    strokeDirty = false;
    lastProgressAt = Date.now();
    stuckNudged = false;
    stageStartAt = Date.now();
    pendingHomeReact = null;
    stageUndoCount = 0;
    stageCircledSumimaru = false;
    talismanCombo = 0;
    talismanComboAt = 0;
    wasSealReady = false;
    guideClueKey = null;
    clearTimeout(guideClueTimer);
    consecutiveCastFails = 0;
    if (guideBtn) guideBtn.classList.toggle('hidden', isDrill() || isBlindCast());
    if (hintBtn) hintBtn.classList.remove('stuck-glow');
    if (shareDailyBtn) shareDailyBtn.classList.add('hidden');
    if (!isEndlessMode && !isDrill() && !isCatalogMode) restoreBoardDraft();
    updateUndoBtn();

    document.body.classList.remove('purified-mode');
    appShell.classList.remove('purified', 'loop-resonant', 'seal-ready-board');
    victoryOverlay.classList.remove('open');
    failOverlay.classList.remove('open');
    closeNightResult();
    playToolbar.classList.remove('hidden');
    victoryToolbar.classList.add('hidden');
    hideHintToast();

    const yInfo = lvl.yokai ? YOKAI_BY_ID[lvl.yokai.id] : null;
    if (isDailyMode) levelIndicator.textContent = '每日';
    else if (isEndlessMode) levelIndicator.textContent = `第${endlessRun.stage}夜`;
    else if (isCatalogMode) levelIndicator.textContent = '百鬼委託';
    else if (isDrill()) levelIndicator.textContent = `練習 ${drillIdx + 1}／${DRILLS.length}`;
    else levelIndicator.textContent = `第${currentLevelIdx + 1}話`;
    updateNightStrip();
    stageChapter.textContent = lvl.chapterTitle;
    stageTitle.textContent = lvl.title;
    // 委託簡訊在現身卡與開場劇情已經講過，盤面上方不再常駐；
    // 僅第 1 關（且無妖術）保留操作提示，其餘關卡收合以放大棋盤呼吸感
    stageSubtitle.textContent = '讓每張符紙都蓋上章';
    const showSubtitle = !isDrill() && !isDailyMode && !isEndlessMode && currentLevelIdx === 0 && Solver.getRuleList(lvl).length === 0;
    stageSubtitle.classList.toggle('hidden', !showSubtitle);

    if (lvl.catLine && !isDailyMode && !isEndlessMode) {
      catDialogueText.textContent = catSpeech(lvl.catLine);
      catDialogueBar.classList.remove('hidden');
      catDialogueBar.classList.add('collapsed');
    } else if (isEndlessMode && endlessRun && endlessRun.partner && endlessRun.partner.id === 'nekomata' && !endlessRun.night.odd && !endlessRun.night.grid) {
      const banter = [
        '貓又：「哥哥，今晚的燈給我點。」／墨丸：「走慢點，會滑。……本貓是說燈。」',
        '貓又：「哥哥，左邊巷子有味道。」／墨丸：「本貓早就聞到了。……妳跟緊。」'
      ];
      catDialogueText.textContent = catSpeech(banter[endlessRun.stage % banter.length]);
      catDialogueBar.classList.remove('hidden', 'collapsed');
    } else if (isEndlessMode && endlessRun.night.odd && !endlessRun.night.grid) {
      const odd = Night.ODD_BY_ID[endlessRun.night.odd];
      catDialogueText.textContent = catSpeech(`「${odd.name}：${odd.desc}。」`);
      catDialogueBar.classList.remove('hidden', 'collapsed');
    } else if (isBlindCast() && !seenFlag(BLIND_SEEN_KEY)) {
      setFlag(BLIND_SEEN_KEY);
      catDialogueText.textContent = catSpeech('「這裡沒人先幫你對答案，按下『結界發動』才知道對不對。按之前自己數一遍。」');
      catDialogueBar.classList.remove('hidden', 'collapsed');
    } else if (isDailyMode && meta.daily.lastDate !== getTodayKey() && !localStorage.getItem(SEAL_SEEN_KEY)) {
      // 第一次玩計分版每日急件：說明朱印怎麼算
      localStorage.setItem(SEAL_SEEN_KEY, '1');
      catDialogueText.textContent = catSpeech('「每日急件改成蓋朱印了。發動失敗、用天眼通都算一次失誤：零失誤三枚，兩次以內兩枚，再多就一枚。只算今天第一次封印，退出重來也照樣記帳喔。」');
      catDialogueBar.classList.remove('hidden', 'collapsed');
    } else if (!isDailyMode && !isEndlessMode && !isDrill() && ((lvl.chapter === 4) || (lvl.yokai && ['kasa', 'mokugyo', 'kotofurunushi', 'ungaikyo', 'chochin', 'bakezori', 'kameosa'].includes(lvl.yokai.id)))) {
      const eraLines = [
        '「七十年前連這東西都還算新的，現在怎麼全變成付喪神了……」',
        '「老物件住久了就會長出脾氣，這點倒是七十年都沒變。」'
      ];
      catDialogueText.textContent = catSpeech(eraLines[(lvl.id || 0) % eraLines.length]);
      catDialogueBar.classList.remove('hidden');
      catDialogueBar.classList.add('collapsed');
    } else {
      catDialogueBar.classList.add('hidden');
    }

    const ruleList = Solver.getRuleList(lvl);
    if (ruleList.length) {
      const yRank = yInfo ? yInfo.rank : '';
      ruleBarExpanded = false;
      yokaiRuleBar.classList.remove('expanded');
      setRuleBarText(ruleList.map((x) => x.rule), '');
      yokaiRuleBar.classList.toggle('great', yRank === '大妖' || ruleList.length > 1);
      yokaiRuleBar.classList.remove('hidden');
    } else {
      yokaiRuleBar.classList.remove('expanded');
      yokaiRuleBar.classList.add('hidden');
    }

    updateSpiritPowerUI();
    updateHintButton();
    if (Audio && typeof Audio.setBgmTrack === 'function') {
      Audio.setBgmTrack(pickStageBgm(lvl));
    }

    // 換到新的關卡才播放妖怪現身（重置、重玩不播）；先播現身卡再顯示教學引導
    const willShowAppear = !isDrill() && lvl.id !== lastAppearId && !!(lvl.yokai && YOKAI_BY_ID[lvl.yokai.id]);
    appearCardActive = willShowAppear;
    renderBoard();
    fitToolShelf();
    requestAnimationFrame(fitToolShelf); // 下面的工具列這時才全部顯示出來

    if (willShowAppear) {
      lastAppearId = lvl.id;
      showYokaiAppear(lvl);
    } else {
      hideYokaiAppear();
    }
  }

  let lastAppearId = null;
  let appearTimer = null;

  /** 妖怪現身卡：大圖、名號、一句台詞；點一下或 2.2 秒後消失 */
  function showYokaiAppear(lvl) {
    hideYokaiAppear(true);
    appearCardActive = true;
    const y = lvl.yokai ? YOKAI_BY_ID[lvl.yokai.id] : null;
    if (!y) return;
    const y2 = lvl.yokai2 ? YOKAI_BY_ID[lvl.yokai2.id] : null;
    if (y2) {
      showPairAppear(lvl, y, y2);
      return;
    }
    const appearRule = Solver.getRule(lvl);
    const el = document.createElement('div');
    el.className = 'yokai-appear';
    el.innerHTML = `
      <div class="yokai-appear-card">
        <div class="yokai-appear-art">${y.img ? `<img src="${y.img}" alt="" />` : `<span>${y.name}</span>`}</div>
        <div class="yokai-appear-text">
          <div class="yokai-appear-rank">${y.rank}現身</div>
          <div class="yokai-appear-name">${y.name}</div>
          <div class="yokai-appear-line">${y.taunt || ''}</div>
          ${appearRule ? `<div class="yokai-appear-rule">${renderRuleDiagramSvg(appearRule.diagram)}<div><b>妖術「${appearRule.name}」</b>${appearRule.desc}</div></div>` : ''}
        </div>
      </div>`;
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      hideYokaiAppear();
    });
    boardWrap.appendChild(el);
    // 有妖術的妖怪多停留一會，讓玩家讀完規則
    appearTimer = setTimeout(hideYokaiAppear, appearRule ? 4200 : 2200);
  }

  /** 雙妖同陣的現身卡：兩隻並排，各一句台詞與妖術 */
  function showPairAppear(lvl, y, y2) {
    const rules = Solver.getRuleList(lvl);
    const ruleOf = (id) => (rules.find((x) => x.view.yokai.id === id) || {}).rule;
    const half = (yy) => {
      const rl = ruleOf(yy.id);
      return `
        <div class="pair-half">
          <div class="yokai-appear-art">${yy.img ? `<img src="${yy.img}" alt="" />` : `<span>${yy.name}</span>`}</div>
          <div class="yokai-appear-name">${yy.name}</div>
          <div class="yokai-appear-line">${yy.taunt || ''}</div>
          ${rl ? `<div class="yokai-appear-rule">${renderRuleDiagramSvg(rl.diagram)}<div><b>「${rl.name}」</b>${rl.short || rl.desc}</div></div>` : ''}
        </div>`;
    };
    const el = document.createElement('div');
    el.className = 'yokai-appear';
    el.innerHTML = `
      <div class="yokai-appear-card pair-card">
        <div class="yokai-appear-rank">雙妖同陣・一個結界封兩隻</div>
        <div class="pair-row">${half(y)}${half(y2)}</div>
      </div>`;
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      hideYokaiAppear();
    });
    boardWrap.appendChild(el);
    appearTimer = setTimeout(hideYokaiAppear, 5200);
  }

  function hideYokaiAppear(silent = false) {
    clearTimeout(appearTimer);
    const wasActive = appearCardActive;
    appearCardActive = false;
    boardWrap.querySelectorAll('.yokai-appear').forEach((n) => {
      n.classList.add('leaving');
      setTimeout(() => n.remove(), 260);
    });
    if (!silent && wasActive && activeLevel) renderBoard();
  }

  // =========================================================
  // SVG Altar Board Renderer
  // =========================================================
  // 妖術列：平常只顯示短句，點一下展開完整說明
  let ruleBarExpanded = false;
  let ruleBarExtra = '';
  // rules：這一關所有妖術（雙妖同陣時有兩條，各占一行）
  const DIAGRAM_5 = {
    fires_3: ['.....', '.....', '#xYx#', '.....', '.....'],
    below_out: ['.....', '..Y..', '..x..', '..x..', '..x..'],
    reflect: ['.....', '##x#x', '..Y..', '##x#x', '.....'],
    ring_max2: ['.....', '.#xx.', '.xYx.', '.xx#.', '.....'],
    heavier: ['..Y..', '..#..', '.##..', '.###.', '####.'],
    rope_5: ['..#..', '..#..', '..Y..', '..#..', '..#..'],
    track: ['..x..', '..x..', 'xxY##', '..x..', '..x..'],
    collar: ['.....', '.###.', '.#Y#.', '.##x.', '.....'],
    eyes_9: ['..#..', '..#..', '##Y##', '..#..', '..#..'],
    segments: ['..#..', '.###.', '..Y..', '#####', '.##..'],
    tallest: ['..#..', '..#..', '#.Y..', '#.#.#', '#.#.#'],
    right_more: ['.....', '.....', 'x#Y##', '.....', '.....'],
    blade: ['.....', '.....', '#####', '..Y..', '.....'],
    two_bits: ['.....', '.....', '#Yx##', '.....', '.....'],
    beat_2: ['..#..', '..x..', '##Yx#', '..#..', '..x..'],
    opposite: ['.....', '.##x.', '.xY#.', '.#xx.', '.....'],
    steam: ['.....', '.###.', '..Y..', '.x#x.', '.....'],
    strings_4: ['..#..', '..#..', '##Y#x', '..x..', '..#..'],
    looking_glass: ['..x..', '..#..', '#xYx#', '..#..', '..x..'],
    tongue: ['..#..', '..#..', '..#..', '..Y..', '.....'],
    even_count: ['..x..', '..#..', '##Y#x', '..x..', '..x..'],
    log_4: ['.....', '.....', '#Y##x', '.....', '.....'],
    one_room: ['.....', '..##.', '.xY#.', '..#x.', '.....'],
    flood: ['.....', '.YY..', '.....', '.#..#', '##.##'],
    pinwheel: ['.....', '.x##.', '.xYx.', '.##x.', '.....'],
    four_diff: ['..#..', '..#..', 'xxY#.', '..#..', '..x..']
  };
  function renderRuleDiagramSvg(key) {
    const cells = [];
    const cell = (r, c, fill, stroke = 'rgba(233,196,106,0.28)', mark = '') => {
      const x = 3 + c * 11, y = 3 + r * 11;
      cells.push(`<rect x="${x}" y="${y}" width="10" height="10" rx="1.8" fill="${fill}" stroke="${stroke}" stroke-width="0.8"/>`);
      if (mark === 'yokai') cells.push(`<text x="${x + 5}" y="${y + 7.5}" font-size="6.5" font-weight="800" text-anchor="middle" fill="#ffd875">妖</text>`);
      else if (mark === 'x') cells.push(`<path d="M${x + 2.5},${y + 2.5} L${x + 7.5},${y + 7.5} M${x + 7.5},${y + 2.5} L${x + 2.5},${y + 7.5}" stroke="#7ec4cf" stroke-width="1.3" stroke-linecap="round"/>`);
      else if (mark === 'dot') cells.push(`<circle cx="${x + 5}" cy="${y + 5}" r="2" fill="#f3a1a8"/>`);
      else if (mark === 'fog') cells.push(`<text x="${x + 5}" y="${y + 7.5}" font-size="7" font-weight="800" text-anchor="middle" fill="#cbd5e1">?</text>`);
    };
    const C_BASE = '#1b2338', C_IN = '#b8323e', C_OUT = '#1e3547', C_YOKAI = '#4d2b24';
    if (key === 'adj_min2' || key === 'exact_2') {
      [[0,1,C_IN,'dot'],[1,0,C_IN,'dot'],[1,2,C_BASE,''],[2,1,C_BASE,'']].forEach(([r,c,f,m]) => cell(r,c,f,undefined,m));
      cell(1,1,C_YOKAI,'#e9c46a','yokai');
      [0,2].forEach(r => [0,2].forEach(c => cell(r,c,C_BASE)));
    } else if (key === 'below_in') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (!(r===1&&c===1) && !(r===2&&c===1)) cell(r,c,C_BASE);
      cell(1,1,C_YOKAI,'#e9c46a','yokai'); cell(2,1,C_IN,'#e9c46a','dot');
    } else if (key === 'axis_opp') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (c===1) cell(r,c,C_IN,'#e9c46a','dot'); else if (r===1) cell(r,c,C_OUT,undefined,'x'); else cell(r,c,C_BASE);
    } else if (key === 'diag_in') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r!==1&&c!==1) cell(r,c,C_IN,'#e9c46a','dot'); else cell(r,c,C_BASE);
    } else if (key === 'diag_out') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r!==1&&c!==1) cell(r,c,C_OUT,undefined,'x'); else cell(r,c,C_BASE);
    } else if (key === 'adj_all4') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r===1||c===1) cell(r,c,C_IN,'#e9c46a','dot'); else cell(r,c,C_BASE);
    } else if (key === 'adj_exact1') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r===1&&c===2) cell(r,c,C_IN,'#e9c46a','dot'); else if (r===1||c===1) cell(r,c,C_OUT,undefined,'x'); else cell(r,c,C_BASE);
    } else if (key === 'corner_L2') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if ((r===0&&c===1)||(r===1&&c===2)) cell(r,c,C_IN,'#e9c46a','dot'); else if (r===1||c===1) cell(r,c,C_OUT,undefined,'x'); else cell(r,c,C_BASE);
    } else if (key === 'ring8_4') {
      [[0,0,C_IN,'dot'],[0,1,C_IN,'dot'],[0,2,C_IN,'dot'],[1,2,C_IN,'dot'],[1,0,C_OUT,'x'],[2,0,C_OUT,'x'],[2,1,C_OUT,'x'],[2,2,C_OUT,'x']].forEach(([r,c,f,m])=>cell(r,c,f,undefined,m));
      cell(1,1,C_YOKAI,'#e9c46a','yokai');
    } else if (key === 'no_2x2') {
      for (let r=0;r<2;r++) for (let c=0;c<2;c++) {
        const x = 6 + c * 14, y = 6 + r * 14;
        cells.push(`<rect x="${x}" y="${y}" width="12" height="12" rx="2" fill="${C_IN}" stroke="#ffd875" stroke-width="0.9"/>`);
      }
      cells.push('<path d="M8,8 L32,32 M32,8 L8,32" stroke="#ffd875" stroke-width="2.4" stroke-linecap="round"/>');
    } else if (key === 'skip1_out') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r===1||c===1) cell(r,c,C_OUT,'#7ec4cf','x'); else cell(r,c,C_BASE);
    } else if (key === 'cross_run' || key === 'row_col_eq' || key === 'rect_bal' || key === 'neck_3') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r===1||c===1) cell(r,c,C_IN,undefined,'dot'); else cell(r,c,C_BASE);
    } else if (key === 'fog_row') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r===2) cell(r,c,'#2c384e','#94a3b8','fog'); else cell(r,c,C_BASE);
    } else if (key === 'heads_8') {
      // 八首探出：5×5 示意，本體 3×3 四周 12 格中 8 格圈內（蛇頭）、4 格圈外
      const sm = (r, c, fill, stroke, mark) => {
        const x = 2 + c * 7, y = 2 + r * 7;
        cells.push(`<rect x="${x}" y="${y}" width="6.4" height="6.4" rx="1.2" fill="${fill}" stroke="${stroke || 'rgba(233,196,106,0.28)'}" stroke-width="0.6"/>`);
        if (mark === 'dot') cells.push(`<circle cx="${x + 3.2}" cy="${y + 3.2}" r="1.3" fill="#f3a1a8"/>`);
        else if (mark === 'x') cells.push(`<path d="M${x + 1.6},${y + 1.6} L${x + 4.8},${y + 4.8} M${x + 4.8},${y + 1.6} L${x + 1.6},${y + 4.8}" stroke="#7ec4cf" stroke-width="0.9" stroke-linecap="round"/>`);
      };
      const outs = new Set(['0,2', '2,4', '4,1', '4,3']);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
        const body = r >= 1 && r <= 3 && c >= 1 && c <= 3;
        const corner = (r === 0 || r === 4) && (c === 0 || c === 4);
        if (body) sm(r, c, C_YOKAI, '#e9c46a');
        else if (corner) sm(r, c, C_BASE);
        else if (outs.has(r + ',' + c)) sm(r, c, C_OUT, undefined, 'x');
        else sm(r, c, C_IN, '#e9c46a', 'dot');
      }
      cells.push('<text x="19" y="21.5" font-size="7" font-weight="800" text-anchor="middle" fill="#ffd875">妖</text>');
    } else if (key === 'cut_arm') {
      // 斷腕：三面圈、一面整面空
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r===1&&c===2) cell(r,c,C_OUT,'#7ec4cf','x'); else if (r===1||c===1) cell(r,c,C_IN,'#e9c46a','dot'); else cell(r,c,C_BASE);
    } else if (key === 'zigzag') {
      // 醉步：一路轉彎的紅線
      cells.push(`<rect x="3" y="3" width="32" height="32" rx="2" fill="${C_BASE}"/>`);
      cells.push('<path d="M6,32 V25 H15 V17 H24 V10 H32 V5" fill="none" stroke="#ffd875" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>');
      cells.push('<path d="M6,32 V25 H15 V17 H24 V10 H32 V5" fill="none" stroke="#b8323e" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>');
    } else if (key === 'ribs') {
      // 肋骨：脊椎兩側等長
      [[7, 1], [16, 2], [25, 1]].forEach(([y, n]) => {
        for (const side of [-1, 1]) for (let k = 1; k <= 2; k++) {
          cells.push(`<rect x="${16 + side * k * 7}" y="${y}" width="6" height="6" rx="1" fill="${k <= n ? C_IN : C_BASE}" stroke="${k <= n ? '#e9c46a' : 'rgba(233,196,106,0.28)'}" stroke-width="0.7"/>`);
        }
      });
      cells.push(`<rect x="16" y="6" width="6" height="26" rx="1.5" fill="${C_YOKAI}" stroke="#e9c46a" stroke-width="0.9"/>`);
    } else if (key === 'three_tips') {
      // 三明劍：三個凸出的劍尖
      cells.push(`<path d="M4,34 V14 H11 V25 H15.5 V4 H22.5 V25 H27 V14 H34 V34 Z" fill="${C_IN}" stroke="#ffd875" stroke-width="1.6" stroke-linejoin="round"/>`);
    } else if (DIAGRAM_5[key]) {
      // 5×5 小圖：# 圈內、x 圈外、Y 妖怪、. 不限
      DIAGRAM_5[key].forEach((row, r) => [...row].forEach((ch, c) => {
        const x = 1.8 + c * 7, y = 1.8 + r * 7;
        const fill = ch === '#' ? C_IN : ch === 'x' ? C_OUT : ch === 'Y' ? C_YOKAI : C_BASE;
        cells.push(`<rect x="${x}" y="${y}" width="6.4" height="6.4" rx="1.2" fill="${fill}" stroke="${ch === 'Y' || ch === '#' ? '#e9c46a' : 'rgba(233,196,106,0.28)'}" stroke-width="0.6"/>`);
        if (ch === '#') cells.push(`<circle cx="${x + 3.2}" cy="${y + 3.2}" r="1.3" fill="#f3a1a8"/>`);
        if (ch === 'x') cells.push(`<path d="M${x + 1.8},${y + 1.8} L${x + 4.6},${y + 4.6} M${x + 4.6},${y + 1.8} L${x + 1.8},${y + 4.6}" stroke="#7ec4cf" stroke-width="0.9" stroke-linecap="round"/>`);
        if (ch === 'Y') cells.push(`<circle cx="${x + 3.2}" cy="${y + 3.2}" r="1.9" fill="#ffd875"/>`);
      }));
      if (key === 'blade') cells.push('<path d="M1.8,15.6 H36.6" stroke="#ffd875" stroke-width="2.2" stroke-linecap="round"/>');
    } else if (key === 'dead_end') {
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else if (r===1&&c===2) cell(r,c,C_IN,'#ffd875','dot'); else cell(r,c,C_BASE);
      cells.push('<path d="M25,14 H35 V24 H25" fill="none" stroke="#ffd875" stroke-width="1.6"/>');
    } else {
      // extra_9（玉藻前）
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (r===1&&c===1) cell(r,c,C_YOKAI,'#e9c46a','yokai'); else cell(r,c,C_IN,undefined,'dot');
    }
    return `<svg class="yokai-rule-diagram" viewBox="0 0 38 38" aria-hidden="true">${cells.join('')}</svg>`;
  }

  function setRuleBarText(rules, extra) {
    if (extra !== undefined) ruleBarExtra = isBlindCast() ? '' : extra;
    const list = Array.isArray(rules) ? rules : [rules];
    const ruleViews = activeLevel ? Solver.getRuleList(activeLevel) : [];
    const get01 = activeLevel ? ((r, c) => (r >= 0 && r < activeLevel.rows && c >= 0 && c < activeLevel.cols && grid[r][c] === 1 ? 1 : 0)) : null;
    const lines = list.map((rule, idx) => {
      const body = ruleBarExpanded ? rule.desc : (rule.short || rule.desc);
      const rv = ruleViews[idx];
      const ok = rv && get01 ? rule.bad(rv.view, get01).length === 0 : false;
      const stateBadge = isBlindCast() ? '' : `<span class="yokai-rule-state ${ok ? 'ok' : 'pending'}">${ok ? '✓ 已達標' : '未達標'}</span>`;
      return `<div class="yokai-rule-row">${renderRuleDiagramSvg(rule.diagram)}<div class="yokai-rule-copy"><b>「${rule.name}」</b>${body}${stateBadge}</div></div>`;
    });
    yokaiRuleText.innerHTML = `${lines.join('')}${ruleBarExtra}<span class="rule-more">${ruleBarExpanded ? '收起' : '詳情'}</span>`;
  }
  yokaiRuleBar.addEventListener('click', () => {
    const list = Solver.getRuleList(activeLevel);
    if (!list.length) return;
    ruleBarExpanded = !ruleBarExpanded;
    yokaiRuleBar.classList.toggle('expanded', ruleBarExpanded);
    setRuleBarText(list.map((x) => x.rule));
    if (ruleBarExpanded) {
      const r0 = list[0].rule;
      showHintToast(`妖術提醒：「${r0.name}」— ${r0.short || r0.desc}`);
    }
  });
  catDialogueBar.addEventListener('click', () => catDialogueBar.classList.toggle('collapsed'));

  // 記住上一次畫面已生效的符紙，朱印動畫只在「剛生效」那一下播放
  let fudaStampedPrev = new Set();
  let fudaStampedNow = new Set();

  function renderBoard(pulseCell = null, rippleCell = null, lookCell = null) {
    const lvl = activeLevel;
    fudaStampedNow = new Set();
    const { rows, cols } = lvl;
    const width = cols * CELL + PAD * 2;
    const height = rows * CELL + PAD * 2;
    boardSvg.setAttribute('viewBox', `${VB_CROP} ${VB_CROP} ${width - VB_CROP * 2} ${height - VB_CROP * 2}`);
    boardSvg.innerHTML = '';
    let freshStamps = 0;
    const freshClueCoords = [];

    const evalRes = evaluateBoard();
    const { H, V, adj, hasEdges, singleLoop, loopIssue, enclosedCells, enclosedCats, trappedCats, solved, spiritsOk, catsOk, edgesOk, cluesOk, ruleBroken, linkBroken, talismanOk, talismanTotal, statusText, statusClass } = evalRes;
    statusPill.textContent = statusText;
    statusPill.className = `status-pill ${statusClass}${isBlindCast() ? '' : ' is-dup'}`; // 有下面那排進度時就不重複
    const castOk = !isWon && (!isDrill() || drillGoalMet());
    castBtn.classList.toggle('loop-ready', hasEdges && singleLoop && castOk);
    const blind = isBlindCast();
    const isSealReadyNow = solved && castOk && !blind;
    castBtn.classList.toggle('seal-ready', isSealReadyNow);
    appShell.classList.toggle('loop-resonant', hasEdges && singleLoop);
    appShell.classList.toggle('seal-ready-board', isSealReadyNow);
    if (isSealReadyNow && !wasSealReady && rippleCell) {
      triggerHaptic([12, 24, 14]);
    }
    wasSealReady = isSealReadyNow;
    if (sealChecklist) sealChecklist.classList.toggle('hidden', blind);
    if (sealChecklist && !blind) {
      const loopLbl = !hasEdges || singleLoop
        ? '連成一塊'
        : (loopIssue === 'knot' ? '繩不打結' : (loopIssue === 'hole' ? '中間無洞' : '連成一塊'));
      const pills = [{ lbl: loopLbl, ok: hasEdges && singleLoop }];
      if ((lvl.cats || []).length > 0 && (!catsOk || enclosedCats.length > 0)) {
        const firstCat = (lvl.cats || [])[0];
        const meAnyTrapped = firstCat && (trappedCats.some(([r, c]) => r === firstCat[0] && c === firstCat[1]) || enclosedCats.some(([r, c]) => r === firstCat[0] && c === firstCat[1]));
        pills.push({ lbl: meAnyTrapped ? '別圈墨丸' : '別圈式神', ok: false });
      }
      if (talismanTotal > 0) pills.push({ lbl: `符紙 ${talismanOk}/${talismanTotal}`, ok: cluesOk });
      if (Solver.getRuleList(lvl).length) pills.push({ lbl: '妖術', ok: !ruleBroken });
      if ((lvl.links || []).length) pills.push({ lbl: '紅繩', ok: !linkBroken });
      if ((lvl.fixedEdges || []).length || (lvl.blockedEdges || []).length) pills.push({ lbl: '鳥居水流', ok: edgesOk });
      sealChecklist.innerHTML = pills.map((it) => `<span class="seal-chk${it.ok ? ' ok' : ''}">${it.ok ? '<span>✓ </span>' : ''}<span>${it.lbl}</span></span>`).join('');
    }
    const curRuleList = Solver.getRuleList(lvl);
    if (curRuleList.length) setRuleBarText(curRuleList.map((x) => x.rule));

    const cyanCol = getThemeVar('--cyan-bright', '#7ec4cf');
    const goldCol = getThemeVar('--gold', '#E9C46A');
    const vermCol = getThemeVar('--vermilion', '#E63946');
    const violetCol = getThemeVar('--violet', '#b892ff');
    const dotCol = getThemeVar('--dot-color', 'rgba(237,232,220,0.35)');
    const bgShellCol = getThemeVar('--bg-shell', '#0E131F');

    // <defs>: Stone slate gradients + diagonal hatch patterns
    const defs = createSvgEl('defs');

    const stoneGrad = createSvgEl('linearGradient', { id: 'stoneSlateGrad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    stoneGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': getThemeVar('--cell-0-top', '#1c263b') }));
    stoneGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': getThemeVar('--cell-0', '#161E2E') }));
    defs.appendChild(stoneGrad);

    const safeGrad = createSvgEl('linearGradient', { id: 'safeSlateGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    safeGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': getThemeVar('--cell-2', 'rgba(69,123,157,0.34)') }));
    safeGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': getThemeVar('--cell-0', '#161E2E') }));
    defs.appendChild(safeGrad);

    const pat = createSvgEl('pattern', { id: 'sealHatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    pat.appendChild(createSvgEl('rect', { width: 8, height: 8, fill: getThemeVar('--cell-1', 'rgba(230,57,70,0.16)') }));
    pat.appendChild(createSvgEl('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: vermCol, 'stroke-width': 2.2, opacity: 0.34 }));
    defs.appendChild(pat);

    const patPurified = createSvgEl('pattern', { id: 'sealHatchPurified', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    patPurified.appendChild(createSvgEl('rect', { width: 8, height: 8, fill: getThemeVar('--cell-1-purified', 'rgba(233,196,106,0.18)') }));
    patPurified.appendChild(createSvgEl('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: goldCol, 'stroke-width': 2.2, opacity: 0.4 }));
    defs.appendChild(patPurified);

    const washiFilter = createSvgEl('filter', { id: 'washiRough', x: '-6%', y: '-6%', width: '112%', height: '112%' });
    washiFilter.appendChild(createSvgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.045', numOctaves: '2', result: 'noise' }));
    washiFilter.appendChild(createSvgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'noise', scale: '3.4', xChannelSelector: 'R', yChannelSelector: 'G' }));
    defs.appendChild(washiFilter);

    // 和紙纖維：小張重複貼圖（不用即時濾鏡，手機不卡）
    const fiber = createSvgEl('pattern', { id: 'washiFiber', width: 46, height: 46, patternUnits: 'userSpaceOnUse' });
    [['M3 8 q9 -3 17 1', 0.5], ['M24 30 q7 4 15 -1', 0.45], ['M8 38 q5 -6 12 -4', 0.4], ['M30 6 q4 5 11 4', 0.4], ['M14 20 q6 2 9 -3', 0.35]]
      .forEach(([d, o]) => fiber.appendChild(createSvgEl('path', { d, class: 'washi-fiber-stroke', opacity: o })));
    [[11, 27, 0.9], [36, 17, 0.7], [20, 43, 0.8], [41, 40, 0.6]]
      .forEach(([fx, fy, fr]) => fiber.appendChild(createSvgEl('circle', { cx: fx, cy: fy, r: fr, class: 'washi-fiber-dot' })));
    defs.appendChild(fiber);

    // 毛筆：邊緣粗糙
    const brush = createSvgEl('filter', { id: 'brushRough', x: '-5%', y: '-5%', width: '110%', height: '110%' });
    brush.appendChild(createSvgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.35', numOctaves: '2', seed: '3', result: 'n' }));
    brush.appendChild(createSvgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '2.6', xChannelSelector: 'R', yChannelSelector: 'G' }));
    defs.appendChild(brush);
    // 和紙色調：中央亮、四周暗（夜色、藍染用）
    const tone = createSvgEl('radialGradient', { id: 'washiTone', cx: '50%', cy: '45%', r: '70%' });
    tone.appendChild(createSvgEl('stop', { offset: '0%', class: 'washi-tone-c' }));
    tone.appendChild(createSvgEl('stop', { offset: '100%', class: 'washi-tone-e' }));
    defs.appendChild(tone);

    // 墨染：邊緣暈開
    const inkBleed = createSvgEl('filter', { id: 'inkBleed', x: '-4%', y: '-4%', width: '108%', height: '108%' });
    inkBleed.appendChild(createSvgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.09', numOctaves: '2', seed: '7', result: 'n' }));
    inkBleed.appendChild(createSvgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '3', xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }));
    inkBleed.appendChild(createSvgEl('feGaussianBlur', { in: 'd', stdDeviation: '0.7' }));
    defs.appendChild(inkBleed);

    boardSvg.appendChild(defs);

    // Layer 0: 毛邊和紙底板（整張盤面鋪在和紙上）
    const washiPad = 10;
    // 木框：跟主頁圓窗同一套手繪線稿（墨線＋木頭＋亮邊），邊緣用同一個毛邊濾鏡
    const woodFrame = createSvgEl('g', { filter: 'url(#washiRough)', 'pointer-events': 'none' });
    [['wood-ink', 14.5, 11.5], ['wood-dark', 14.5, 6.8], ['wood-light', 16.4, 1.3]].forEach(([cls, off, sw]) => {
      woodFrame.appendChild(createSvgEl('rect', {
        x: PAD - off, y: PAD - off, width: cols * CELL + off * 2, height: rows * CELL + off * 2,
        fill: 'none', 'stroke-width': sw, class: `board-wood ${cls}`
      }));
    });
    boardSvg.appendChild(woodFrame);
    boardSvg.appendChild(
      createSvgEl('rect', {
        x: PAD - washiPad,
        y: PAD - washiPad,
        width: cols * CELL + washiPad * 2,
        height: rows * CELL + washiPad * 2,
        rx: 4,
        filter: 'url(#washiRough)',
        class: 'board-washi-sheet'
      })
    );
    boardSvg.appendChild(createSvgEl('rect', {
      x: PAD - washiPad, y: PAD - washiPad, width: cols * CELL + washiPad * 2, height: rows * CELL + washiPad * 2,
      rx: 4, fill: 'url(#washiFiber)', class: 'board-washi-fiber', 'pointer-events': 'none'
    }));

    // 墨染層：塗成封印／安全的格子，邊緣微微暈開（整組一次濾鏡）
    const washGroup = createSvgEl('g', { 'pointer-events': 'none', filter: 'url(#inkBleed)', class: 'ink-wash-layer' });
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const st = grid[r][c];
        if (st !== 1 && st !== 2) continue;
        washGroup.appendChild(createSvgEl('rect', {
          x: PAD + c * CELL + 1.5, y: PAD + r * CELL + 1.5, width: CELL - 3, height: CELL - 3, rx: 3,
          class: st === 1 ? 'ink-wash seal' : 'ink-wash safe'
        }));
      }
    }
    boardSvg.appendChild(washGroup);

    // Layer 1: Square stone-slate cells (no per-cell border, grid drawn uniformly)
    const cellGroup = createSvgEl('g');
    const spiritSet = new Set((lvl.spirits || []).map(([r, c]) => `${r},${c}`));
    const catSet = new Set((lvl.cats || []).map(([r, c]) => `${r},${c}`));
    const clueMap = new Map((lvl.clues || []).map((c) => [`${c.r},${c.c}`, c]));

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = PAD + c * CELL;
        const y = PAD + r * CELL;
        const st = grid[r][c];
        const rect = createSvgEl('rect', {
          x,
          y,
          width: CELL,
          height: CELL,
          class: `cell-rect state-${st}`,
          'data-r': r,
          'data-c': c
        });
        if (pulseCell && pulseCell.r === r && pulseCell.c === c) rect.classList.add('cell-hint-pulse');
        if (errorFlashCells.has(`${r},${c}`)) rect.classList.add('cell-error-flash');
        cellGroup.appendChild(rect);

        // Safe zone ward diamond
        if (st === 2 && !spiritSet.has(`${r},${c}`) && !catSet.has(`${r},${c}`) && !clueMap.has(`${r},${c}`)) {
          // 安全格：一筆畫的墨圈（缺一小口，像毛筆收筆）
          cellGroup.appendChild(
            createSvgEl('circle', {
              cx: x + CELL / 2,
              cy: y + CELL / 2,
              r: 8,
              class: 'safe-ensou',
              'stroke-dasharray': '44 7',
              transform: `rotate(${((r * 37 + c * 53) % 360)} ${x + CELL / 2} ${y + CELL / 2})`,
              'pointer-events': 'none'
            })
          );
        }

        // 玩家自己下的記號：？＝還在猜、釘＝已確定（墨筆塗不到）。過關後收起來
        const mk = (marks[r] && marks[r][c]) || 0;
        if (mk && !isWon) {
          if (mk === 1) {
            const q = createSvgEl('text', {
              x: x + CELL / 2,
              y: y + CELL / 2 + 8,
              'font-size': 22,
              class: 'memo-mark memo-q',
              'pointer-events': 'none'
            });
            q.textContent = '？';
            cellGroup.appendChild(q);
          } else {
            const pin = createSvgEl('g', { class: 'memo-mark memo-pin', 'pointer-events': 'none' });
            pin.appendChild(createSvgEl('line', {
              x1: x + CELL - 10.5, y1: y + 10.5, x2: x + CELL - 5, y2: y + 16
            }));
            pin.appendChild(createSvgEl('circle', { cx: x + CELL - 11.5, cy: y + 9.5, r: 4.2 }));
            cellGroup.appendChild(pin);
          }
        }

        // 墨丸只有一隻：第一個「避」是墨丸本人，其餘是牠剪出來的貓形式神
        if (catSet.has(`${r},${c}`)) {
          const first = (lvl.cats || [])[0];
          const isSumimaru = first && first[0] === r && first[1] === c;
          const catTrapped = st === 1 || enclosedCells.has(`${r},${c}`);
          const catPoked = pokedCatKey === `${r},${c}`;
          const catNode = isSumimaru
            ? createCatIcon(x + CELL / 2, y + CELL / 2, catTrapped, vermCol, goldCol, bgShellCol, catPoked)
            : createPaperCatIcon(x + CELL / 2, y + CELL / 2, catTrapped, vermCol, goldCol, bgShellCol, catPoked);
          if (isSumimaru) {
            const sumiEager = !isWon && !blind && talismanTotal > 0 && talismanOk > 0 && (talismanTotal - talismanOk) <= 2 && !catTrapped;
            const sumiInner = catNode.querySelector('.board-sumimaru') || catNode;
            sumiInner.classList.toggle('sumi-eager', sumiEager);
            sumiInner.classList.toggle('sumi-celebrate', isWon);
          }
          cellGroup.appendChild(catNode);
        }

        // Clue numbers & Fox-mask liar
        const clue = clueMap.get(`${r},${c}`);
        if (clue) {
          const edgeCnt = countCellEdges(H, V, r, c);
          let clueCls = 'clue-neutral';
          if (clue.liar) {
            clueCls = edgeCnt === clue.val && hasAnyEdgeAround(grid, r, c, rows, cols) ? 'clue-error' : 'clue-liar';
          } else {
            if (edgeCnt === clue.val) {
              clueCls = 'clue-satisfied';
            } else if (edgeCnt > clue.val) {
              clueCls = 'clue-error';
            }
          }

          // 發動前不透露對錯；發動失敗後，只有閃紅的那幾張會標出來
          if (blind && !(clueCls === 'clue-error' && errorFlashCells.has(`${r},${c}`))) {
            const missed = errorFlashCells.has(`${r},${c}`) && !clue.liar && edgeCnt !== clue.val;
            clueCls = missed ? 'clue-error' : (clue.liar ? 'clue-liar' : 'clue-neutral');
          }

          // 數字寫在符紙上：符紙要吸到剛好這麼多條紅線才會生效（蓋上朱印）
          const fudaKey = `${lvl.id}:${r},${c}`;
          const fresh = clueCls === 'clue-satisfied' && !fudaStampedPrev.has(fudaKey);
          if (fresh && rippleCell) {
            triggerHaptic(10);
            freshStamps++;
            freshClueCoords.push({ x: x + CELL / 2, y: y + CELL / 2 });
          }
          if (clueCls === 'clue-satisfied') fudaStampedNow.add(fudaKey);
          const tiltAngle = (((r * 11 + c * 17 + (Number(lvl.id) || 1) * 5) % 13) - 6) * 0.5; // 每日／夜巡的 id 是字串，當成 1
          const fudaWrap = createSvgEl('g', {
            transform: `rotate(${tiltAngle.toFixed(2)} ${x + CELL / 2} ${y + CELL / 2})`,
            'pointer-events': 'none'
          });
          fudaWrap.appendChild(createFudaPaper(x + CELL / 2, y + CELL / 2, clue.liar, clueCls, fresh));
          if (clue.liar) {
            fudaWrap.appendChild(createFoxBadge(x + CELL - 13, y + 13, violetCol, vermCol));
            const txt = createSvgEl('text', {
              x: x + CELL / 2,
              y: y + CELL / 2 + 2,
              'font-size': 17,
              class: `clue-text on-fuda ${clueCls}`
            });
            txt.textContent = `≠${clue.val}`;
            fudaWrap.appendChild(txt);
          } else {
            const txt = createSvgEl('text', {
              x: x + CELL / 2,
              y: y + CELL / 2 - 1,
              'font-size': 27,
              class: `clue-text on-fuda ${clueCls}`
            });
            txt.textContent = String(clue.val);
            fudaWrap.appendChild(txt);
          }
          if (!blind && !clue.liar && clueCls !== 'clue-satisfied') fudaWrap.appendChild(createFudaPips(x + CELL / 2, y + CELL / 2 + 15.5, clue.val, edgeCnt));
          cellGroup.appendChild(fudaWrap);
          // 玩家把這張符紙劃掉了：「數過了，別再回頭數」。斜線畫在淡掉的符紙外面才看得清楚
          if (doneClues.has(`${r},${c}`) && !isWon) {
            fudaWrap.classList.add('clue-struck');
            cellGroup.appendChild(createSvgEl('line', {
              x1: x + CELL / 2 - 15, y1: y + CELL / 2 + 6, x2: x + CELL / 2 + 15, y2: y + CELL / 2 - 10,
              class: 'clue-strike', 'pointer-events': 'none'
            }));
          }
          if (guideClueKey === `${r},${c}` && !isWon) {
            cellGroup.appendChild(createSvgEl('rect', {
              x: x + 3, y: y + 3, width: CELL - 6, height: CELL - 6, rx: 2,
              class: 'clue-guide-ring', 'pointer-events': 'none'
            }));
          }
        }
      }
    }
    boardSvg.appendChild(cellGroup);

    // 淡淡的墨線網格（方正、清晰不搶戲）
    const inkGridGroup = createSvgEl('g', { 'pointer-events': 'none', class: 'board-ink-grid' });
    for (let r = 0; r <= rows; r++) {
      const gy = PAD + r * CELL;
      inkGridGroup.appendChild(createSvgEl('line', { x1: PAD, y1: gy, x2: PAD + cols * CELL, y2: gy }));
    }
    for (let c = 0; c <= cols; c++) {
      const gx = PAD + c * CELL;
      inkGridGroup.appendChild(createSvgEl('line', { x1: gx, y1: PAD, x2: gx, y2: PAD + rows * CELL }));
    }
    boardSvg.appendChild(inkGridGroup);
    fudaStampedPrev = fudaStampedNow;
    if (freshStamps > 0 && rippleCell && !isWon && !blind) {
      if (Date.now() - talismanComboAt > 2600) talismanCombo = 0;
      talismanComboAt = Date.now();
      spawnTalismanRipple(freshClueCoords, talismanCombo + 1);
      if (talismanCombo >= 2) triggerHaptic([12, 20, 14]);
      talismanCombo = Math.min(6, talismanCombo + 1);
    }

    // 結緣符：紅繩相連的兩格同內同外；斷緣符：繩子中間斷開，兩格一內一外
    if ((lvl.links || []).length) {
      const linkGroup = createSvgEl('g', { 'pointer-events': 'none', class: 'link-layer' });
      for (const lk of lvl.links) {
        const ax = PAD + lk.a[1] * CELL + CELL / 2;
        const ay = PAD + lk.a[0] * CELL + CELL / 2;
        const bx = PAD + lk.b[1] * CELL + CELL / 2;
        const by = PAD + lk.b[0] * CELL + CELL / 2;
        const cut = lk.same === false;
        const bad = errorFlashCells.has(`${lk.a[0]},${lk.a[1]}`);
        const cordCol = cut ? violetCol : vermCol;
        // 虛線繩，和實線的結界紅線區分開
        const cordAttrs = { stroke: cordCol, 'stroke-width': 2.6, 'stroke-dasharray': '6 4', 'stroke-linecap': 'round', opacity: 0.85, class: bad ? 'link-cord link-bad' : 'link-cord' };
        if (cut) {
          // 中間留一段缺口，兩端畫成斷開的繩頭
          const len = Math.hypot(bx - ax, by - ay);
          const ux = (bx - ax) / len;
          const uy = (by - ay) / len;
          // 斷口放在兩格交界（格子中央可能被符紙蓋住）
          const cellsApart = Math.round(len / CELL);
          const t = (cellsApart % 2 === 1 ? cellsApart / 2 : cellsApart / 2 - 0.5) * CELL;
          const mx = ax + ux * t;
          const my = ay + uy * t;
          const gap = 9;
          linkGroup.appendChild(createSvgEl('line', { x1: ax, y1: ay, x2: mx - ux * gap, y2: my - uy * gap, ...cordAttrs }));
          linkGroup.appendChild(createSvgEl('line', { x1: mx + ux * gap, y1: my + uy * gap, x2: bx, y2: by, ...cordAttrs }));
          // 斷口的毛邊
          for (const sgn of [-1, 1]) {
            const ex = mx + sgn * ux * gap;
            const ey = my + sgn * uy * gap;
            linkGroup.appendChild(createSvgEl('line', { x1: ex, y1: ey, x2: ex + sgn * ux * 4 - uy * 4, y2: ey + sgn * uy * 4 + ux * 4, stroke: cordCol, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.8 }));
          }
        } else {
          linkGroup.appendChild(createSvgEl('line', { x1: ax, y1: ay, x2: bx, y2: by, ...cordAttrs }));
        }
        // 兩端各一個繩結
        for (const [x, y] of [[ax, ay], [bx, by]]) linkGroup.appendChild(createLinkKnot(x, y, cordCol, bgShellCol));
      }
      boardSvg.appendChild(linkGroup);
      // 紅繩壓在格子上、但在符紙與墨丸底下，數字才不會被繩子蓋住
      const overlay = createSvgEl('g', { 'pointer-events': 'none' });
      [...cellGroup.children]
        .filter((el) => !el.classList.contains('cell-rect') && el.tagName !== 'polyline')
        .forEach((el) => overlay.appendChild(el));
      boardSvg.appendChild(overlay);
    }

    // Layer 2: Grid vertex cross-stars
    const dotGroup = createSvgEl('g', { 'pointer-events': 'none' });
    for (let vr = 0; vr <= rows; vr++) {
      for (let vc = 0; vc <= cols; vc++) {
        const vx = PAD + vc * CELL;
        const vy = PAD + vr * CELL;
        dotGroup.appendChild(createSvgEl('line', { x1: vx - 2.5, y1: vy, x2: vx + 2.5, y2: vy, stroke: dotCol, 'stroke-width': 1 }));
        dotGroup.appendChild(createSvgEl('line', { x1: vx, y1: vy - 2.5, x2: vx, y2: vy + 2.5, stroke: dotCol, 'stroke-width': 1 }));
      }
    }
    boardSvg.appendChild(dotGroup);

    // Layer 3: Torii edge guide + Water barrier
    const edgeGuideGroup = createSvgEl('g', { 'pointer-events': 'none' });
    for (const e of lvl.fixedEdges || []) {
      const { x1, y1, x2, y2 } = edgeCoords(e);
      edgeGuideGroup.appendChild(createSvgEl('line', { x1, y1, x2, y2, class: 'torii-edge-glow' }));
    }
    for (const e of lvl.blockedEdges || []) {
      const { x1, y1, x2, y2 } = edgeCoords(e);
      edgeGuideGroup.appendChild(createSvgEl('line', { x1, y1, x2, y2, class: 'water-barrier' }));
      edgeGuideGroup.appendChild(createWaterXBadge((x1 + x2) / 2, (y1 + y2) / 2, cyanCol, bgShellCol));
    }
    boardSvg.appendChild(edgeGuideGroup);

    // 妖術標記（雙妖同陣時兩條各畫各的）
    for (const { rule: ruleDef, view: markView } of Solver.getRuleList(lvl)) {
      if (!ruleDef.marks) continue;
      const mk = ruleDef.marks(markView);
      const markGroup = createSvgEl('g', { 'pointer-events': 'none', class: `rule-marks rule-${mk.kind}` });
      if (mk.kind === 'bolt' || mk.kind === 'mirror' || mk.kind === 'neck' || mk.kind === 'scroll' || mk.kind === 'scroll2' || mk.kind === 'rib') {
        // 雷獸：電光帶；無臉：淡色的列與行，提醒這兩排要等量；轆轤首：脖子能伸的十字
        const band = { bolt: 'rule-bolt-band', mirror: 'rule-mirror-band', neck: 'rule-neck-band', scroll: 'rule-scroll-band', scroll2: 'rule-scroll-band', rib: 'rule-scroll-band' }[mk.kind];
        for (const r of mk.rowsAt) {
          markGroup.appendChild(createSvgEl('rect', { x: PAD + 2, y: PAD + r * CELL + CELL / 2 - 3, width: cols * CELL - 4, height: 6, rx: 3, class: band }));
        }
        for (const c of mk.colsAt) {
          markGroup.appendChild(createSvgEl('rect', { x: PAD + c * CELL + CELL / 2 - 3, y: PAD + 2, width: 6, height: rows * CELL - 4, rx: 3, class: band }));
        }
      } else if (mk.kind === 'wind') {
        // 鐮鼬：同一對的兩格用一道風連起來
        const at = ([r, c]) => [PAD + c * CELL + CELL / 2, PAD + r * CELL + CELL / 2];
        const [ox, oy] = at([markView.yokai.r, markView.yokai.c]);
        for (const [a, b] of mk.pairs) {
          const [x1, y1] = at(a);
          const [x2, y2] = at(b);
          const mx = (x1 + x2) / 2 + ((x1 + x2) / 2 - ox) * 0.22;
          const my = (y1 + y2) / 2 + ((y1 + y2) / 2 - oy) * 0.22;
          markGroup.appendChild(createSvgEl('path', { d: `M${x1},${y1} Q${mx},${my} ${x2},${y2}`, class: 'rule-wind-line' }));
          for (const [x, y] of [[x1, y1], [x2, y2]]) markGroup.appendChild(createSvgEl('circle', { cx: x, cy: y, r: 3.5, class: 'rule-wind-dot' }));
        }
      } else if (mk.kind === 'web') {
        // 絡新婦：從她身上拉出放射絲，外圈連成一張網
        const yc = markView.yokai;
        const cx0 = PAD + yc.c * CELL + CELL / 2;
        const cy0 = PAD + yc.r * CELL + CELL / 2;
        const pts = mk.cells.map(([r, c]) => [PAD + c * CELL + CELL / 2, PAD + r * CELL + CELL / 2]);
        for (const [x, y] of pts) markGroup.appendChild(createSvgEl('line', { x1: cx0, y1: cy0, x2: x, y2: y, class: 'rule-web-line' }));
        for (const k of [0.55, 1]) {
          const ring = pts.map(([x, y]) => `${cx0 + (x - cx0) * k},${cy0 + (y - cy0) * k}`).join(' ');
          markGroup.appendChild(createSvgEl(pts.length === 8 ? 'polygon' : 'polyline', { points: ring, class: 'rule-web-line' }));
        }
      } else {
        for (const [r, c] of mk.cells) {
          const x = PAD + c * CELL;
          const y = PAD + r * CELL;
          if (mk.kind === 'rain') {
            // 水滴：右上角
            const cx = x + CELL - 12;
            const cy = y + 13;
            markGroup.appendChild(createSvgEl('path', {
              d: `M${cx},${cy - 7} C${cx + 5},${cy - 1} ${cx + 5},${cy + 4} ${cx},${cy + 4} C${cx - 5},${cy + 4} ${cx - 5},${cy - 1} ${cx},${cy - 7} Z`,
              class: 'rule-rain-drop'
            }));
          } else if (mk.kind === 'wisp') {
            // 鬼火：格子中央一團青白火（提醒這格要留在圈外）
            const cx = x + CELL / 2;
            const cy = y + CELL / 2 + 4;
            markGroup.appendChild(createSvgEl('path', {
              d: `M${cx},${cy - 16} C${cx + 9},${cy - 5} ${cx + 9},${cy + 8} ${cx},${cy + 8} C${cx - 9},${cy + 8} ${cx - 9},${cy - 5} ${cx - 2},${cy - 9} C${cx - 1},${cy - 4} ${cx + 2},${cy - 4} ${cx},${cy - 16} Z`,
              class: 'rule-wisp-mark'
            }));
          } else if (mk.kind === 'leak') {
            // 無底勺：往下漏的水滴（這格要留在圈外）
            const cx = x + CELL / 2;
            const cy = y + CELL / 2 + 2;
            markGroup.appendChild(createSvgEl('path', {
              d: `M${cx},${cy - 11} C${cx + 8},${cy - 1} ${cx + 8},${cy + 8} ${cx},${cy + 8} C${cx - 8},${cy + 8} ${cx - 8},${cy - 1} ${cx},${cy - 11} Z`,
              class: 'rule-wisp-mark'
            }));
          } else if (mk.kind === 'weight') {
            // 越抱越重：盤面左緣的石頭一排比一排大
            markGroup.appendChild(createSvgEl('circle', { cx: PAD - 1, cy: y + CELL / 2, r: 2.5 + (r - markView.yokai.r) * 0.9, class: 'rule-weight-mark' }));
          } else if (mk.kind === 'fog') {
            markGroup.appendChild(createSvgEl('rect', { x: x + 1, y: y + 1, width: CELL - 2, height: CELL - 2, rx: 6, class: 'rule-fog-cell' }));
          } else if (mk.kind === 'grudge') {
            // 怨念：左下角一道淚痕
            markGroup.appendChild(createSvgEl('path', {
              d: `M${x + 11},${y + CELL - 22} q-3,8 0,12 q3,-4 0,-12 Z`,
              class: 'rule-grudge-mark'
            }));
          } else if (mk.kind === 'snow') {
            // 雪花：右上角小六角星
            const cx = x + CELL - 13;
            const cy = y + 13;
            markGroup.appendChild(createSvgEl('path', {
              d: `M${cx},${cy - 7} V${cy + 7} M${cx - 6},${cy - 3.5} L${cx + 6},${cy + 3.5} M${cx - 6},${cy + 3.5} L${cx + 6},${cy - 3.5}`,
              class: 'rule-snow-mark'
            }));
          } else if (mk.kind === 'wall') {
            // 塗壁：格子中央一小段磚牆（提醒這格要留在圈外）
            const bx = x + CELL / 2 - 12;
            const by = y + CELL / 2 - 8;
            markGroup.appendChild(createSvgEl('path', {
              d: `M${bx},${by} h24 v16 h-24 Z M${bx},${by + 8} h24 M${bx + 12},${by} v8 M${bx + 6},${by + 8} v8 M${bx + 18},${by + 8} v8`,
              class: 'rule-wall-mark'
            }));
          } else if (mk.kind === 'foot') {
            // 木屐：格子下緣
            markGroup.appendChild(createSvgEl('rect', { x: x + CELL / 2 - 9, y: y + CELL - 13, width: 18, height: 6, rx: 3, class: 'rule-foot-mark' }));
          } else if (mk.kind === 'axle' || mk.kind === 'glow') {
            markGroup.appendChild(createSvgEl('circle', { cx: x + 12, cy: y + 12, r: 4, class: `rule-${mk.kind}-mark` }));
          } else if (mk.kind === 'tail') {
            // 蛇鱗弧線：左上角
            markGroup.appendChild(createSvgEl('path', {
              d: `M${x + 7},${y + 17} q6,-10 12,0 q6,10 12,0`,
              class: 'rule-tail-mark'
            }));
          }
        }
      }
      boardSvg.appendChild(markGroup);
      // 無臉：即時顯示她所在列與行的圈內格數（雙妖時只在單一妖術的關卡顯示）
      if (mk.kind === 'mirror' && Solver.getRuleList(lvl).length === 1) {
        const rr = markView.yokai.r;
        const cc = markView.yokai.c;
        let inRow = 0;
        let inCol = 0;
        for (let k = 0; k < cols; k++) if (grid[rr][k] === 1) inRow++;
        for (let k = 0; k < rows; k++) if (grid[k][cc] === 1) inCol++;
        setRuleBarText(ruleDef, `<span class="rule-counter${inRow === inCol && inRow > 0 ? ' ok' : ''}">列 ${inRow}・行 ${inCol}</span>`);
      }
      // 絡新婦：即時顯示網上圈了幾格
      if (mk.kind === 'web' && Solver.getRuleList(lvl).length === 1) {
        const n = mk.cells.filter(([r, c]) => grid[r][c] === 1).length;
        setRuleBarText(ruleDef, `<span class="rule-counter${n === 4 ? ' ok' : n > 4 ? ' over' : ''}">蛛網 ${n}／4</span>`);
      }
      // 經凜々：即時顯示兩列、兩行各圈了幾格
      if (mk.kind === 'scroll' && Solver.getRuleList(lvl).length === 1) {
        const cnt = (cells) => cells.filter(([r, c]) => grid[r][c] === 1).length;
        const [rowPair, colPair] = ruleDef.pairs(markView);
        const ra = cnt(rowPair[0]);
        const rb = cnt(rowPair[1]);
        const ca = cnt(colPair[0]);
        const cb = cnt(colPair[1]);
        setRuleBarText(ruleDef, `<span class="rule-counter${ra === rb && ca === cb ? ' ok' : ''}">列 ${ra}／${rb}・行 ${ca}／${cb}</span>`);
      }
      // 轆轤首：即時顯示脖子伸了幾格
      if (mk.kind === 'neck' && Solver.getRuleList(lvl).length === 1) {
        const n = ruleDef.reach(markView, (r, c) => grid[r][c], (v) => v === 1);
        setRuleBarText(ruleDef, `<span class="rule-counter${n === ruleDef.neck ? ' ok' : n > ruleDef.neck ? ' over' : ''}">脖子 ${n}／${ruleDef.neck}</span>`);
      }
      // 八岐大蛇：即時顯示探出了幾顆蛇頭（雙妖時只在單一妖術的關卡顯示）
      if (ruleDef.heads && Solver.getRuleList(lvl).length === 1) {
        const n = mk.cells.filter(([r, c]) => grid[r][c] === 1).length;
        setRuleBarText(ruleDef, `<span class="rule-counter${n === ruleDef.heads ? ' ok' : n > ruleDef.heads ? ' over' : ''}">蛇頭 ${n}／${ruleDef.heads}</span>`);
      }
      // 後半四位大妖：茨木數圈到幾面、酒吞量最長直線、荒骷髏比左右、大嶽丸數劍尖
      const rget = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols && grid[r][c] === 1 ? 1 : 0);
      if (ruleDef.tally) {
        const n = ruleDef.tally(markView, rget)[0];
        setRuleBarText(ruleDef, `<span class="rule-counter${n === 3 ? ' ok' : n > 3 ? ' over' : ''}">圈到 ${n}／3 面</span>`);
      }
      if (ruleDef.stride) {
        const n = Math.max(0, ...ruleDef.runs(markView, rget).map((x) => x.len));
        setRuleBarText(ruleDef, `<span class="rule-counter${n > ruleDef.stride ? ' over' : ' ok'}">最長直線 ${n}／${ruleDef.stride}</span>`);
      }
      if (mk.kind === 'rib') {
        const pairs = ruleDef.sides(markView).map((two) => two.map((line) => ruleDef.range(line, rget)[0]));
        setRuleBarText(ruleDef, `<span class="rule-counter${pairs.every(([a, b]) => a === b) ? ' ok' : ''}">左右 ${pairs.map(([a, b]) => `${a}:${b}`).join('、')}</span>`);
      }
      if (ruleDef.swords) {
        const n = ruleDef.tips(markView, rget)[0].length;
        setRuleBarText(ruleDef, `<span class="rule-counter${n === ruleDef.swords ? ' ok' : n > ruleDef.swords ? ' over' : ''}">劍尖 ${n}／${ruleDef.swords}</span>`);
      }
      if (ruleDef.meter && Solver.getRuleList(lvl).length === 1) {
        const [text, state] = ruleDef.meter(markView, rget);
        setRuleBarText(ruleDef, `<span class="rule-counter${state ? ' ' + state : ''}">${text}</span>`);
      }
      // 玉藻前：即時顯示已圈住幾條尾巴
      if (ruleDef.targetSize) {
        const y0 = lvl.yokai;
        let tails = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const inY = r >= y0.r && r < y0.r + y0.h && c >= y0.c && c < y0.c + y0.w;
            if (grid[r][c] === 1 && !inY) tails++;
          }
        }
        const want = Solver.TAMAMO_TAILS;
        setRuleBarText(ruleDef, `<span class="rule-counter${tails === want ? ' ok' : tails > want ? ' over' : ''}">尾巴 ${tails}／${want}</span>`);
      }
    }

    // Layer 4: 3-Layer Energy Kekkai Boundary + Corner Diamond Nodes
    const lineGroup = createSvgEl('g', { 'pointer-events': 'none' });
    const segments = [];
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (H[r][c]) {
          segments.push({ x1: PAD + c * CELL, y1: PAD + r * CELL, x2: PAD + (c + 1) * CELL, y2: PAD + r * CELL });
        }
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c <= cols; c++) {
        if (V[r][c]) {
          segments.push({ x1: PAD + c * CELL, y1: PAD + r * CELL, x2: PAD + c * CELL, y2: PAD + (r + 1) * CELL });
        }
      }
    }
    // 新長出來的線段（上一次畫面沒有的）加上生長動畫
    const segKey = (s) => `${s.x1},${s.y1},${s.x2},${s.y2}`;
    const curKeys = new Set(segments.map(segKey));
    const isNew = (s) => !prevSegKeys.has(segKey(s));
    // 注連繩：把線段串成連續路徑，轉角才會是圓的、斜紋才不會斷
    const ropeD = ropePathsD(adj);
    if (ropeD) {
      const ropeAttrs = { d: ropeD, fill: 'none' };
      lineGroup.appendChild(createSvgEl('path', { ...ropeAttrs, class: 'kekkai-rope-shadow' }));
      lineGroup.appendChild(createSvgEl('path', { ...ropeAttrs, class: 'kekkai-aura' }));
      // 毛筆朱墨：粗糙邊＋飛白，轉角處停筆積墨
      const brushG = createSvgEl('g', { filter: 'url(#brushRough)' });
      brushG.appendChild(createSvgEl('path', { ...ropeAttrs, class: 'kekkai-line rope-fude' }));
      brushG.appendChild(createSvgEl('path', { ...ropeAttrs, class: 'rope-fude-hihaku' }));
      brushG.appendChild(createSvgEl('path', { ...ropeAttrs, class: 'rope-fude-hihaku b' }));
      for (const [vKey, nb] of adj.entries()) {
        if (nb.length !== 2) continue;
        const [a, b] = nb.map((k) => String(k).split(',').map(Number));
        if (a[0] === b[0] || a[1] === b[1]) continue;
        const [vr, vc] = vKey.split(',').map(Number);
        brushG.appendChild(createSvgEl('circle', { cx: PAD + vc * CELL, cy: PAD + vr * CELL, r: 3.6, class: 'kekkai-line rope-fude-pool' }));
      }
      lineGroup.appendChild(brushG);
    }
    // 新長出來的那一段：一道淡光從一端畫過去
    for (const s of segments) {
      if (isNew(s)) lineGroup.appendChild(createSvgEl('line', { ...s, class: 'kekkai-grow kekkai-grow-flash' }));
    }
    if (meta.look.thread === 'sumi_paw') drawThreadPaws(lineGroup, segments, isNew);
    prevSegKeys = curKeys;
    // Corner nodes on active vertices
    const cornerPts = [];
    for (const [vKey, nbrs] of adj.entries()) {
      const [vr, vc] = vKey.split(',').map(Number);
      const vx = PAD + vc * CELL;
      const vy = PAD + vr * CELL;
      // 鄰點是 "r,c" 字串：兩個鄰點列、行都不同才是轉角
      const [n0, n1] = nbrs.map((k) => String(k).split(',').map(Number));
      if (nbrs.length === 2 && n0[0] !== n1[0] && n0[1] !== n1[1]) {
        cornerPts.push({ x: vx, y: vy });
      }
    }
    // 形成單一閉合結界時，在四個最外側角落掛上紙垂
    if (hasEdges && singleLoop && cornerPts.length >= 4) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of cornerPts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      const targets = [
        { tx: minX, ty: minY },
        { tx: maxX, ty: minY },
        { tx: minX, ty: maxY },
        { tx: maxX, ty: maxY }
      ];
      const chosen = new Set();
      targets.forEach((t, idx) => {
        let best = null;
        let bestD = Infinity;
        for (const p of cornerPts) {
          const key = `${p.x},${p.y}`;
          if (chosen.has(key)) continue;
          const d = (p.x - t.tx) ** 2 + (p.y - t.ty) ** 2;
          if (d < bestD) { bestD = d; best = p; }
        }
        if (best) {
          chosen.add(`${best.x},${best.y}`);
          lineGroup.appendChild(createShideIcon(best.x, best.y, idx % 2 === 1, vermCol));
        }
      });
    }
    boardSvg.appendChild(lineGroup);

    // 酒吞童子走太直的那一段、大嶽丸的劍尖：直接標在紅線上（不提示對錯的模式與過關後不畫）
    if (!isWon && !blind) {
      const g01 = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols && grid[r][c] === 1 ? 1 : 0);
      const hintGroup = createSvgEl('g', { 'pointer-events': 'none' });
      for (const { rule: rl, view } of Solver.getRuleList(lvl)) {
        if (rl.stride) {
          for (const run of rl.runs(view, g01)) {
            if (run.len <= rl.stride) continue;
            const [x1, y1, x2, y2] = run.seg.map((v) => PAD + v * CELL);
            hintGroup.appendChild(createSvgEl('line', { x1, y1, x2, y2, class: 'rule-run-over' }));
          }
        }
        if (rl.blade) {
          for (const run of rl.long(view, g01)) {
            const [x1, y1, x2, y2] = run.seg.map((v) => PAD + v * CELL);
            hintGroup.appendChild(createSvgEl('line', { x1, y1, x2, y2, class: 'rule-run-over' }));
          }
        }
        if (rl.swords) {
          for (const [r, c] of rl.tips(view, g01)[0]) {
            // 劍插在封住的那一端、朝外指（唯一的圈內鄰居在反方向）
            const [dr, dc, deg] = [[-1, 0, 0], [0, 1, 90], [1, 0, 180], [0, -1, 270]].find(([a, b]) => g01(r - a, c - b));
            const x = PAD + (c + 0.5 + dc * 0.5) * CELL;
            const y = PAD + (r + 0.5 + dr * 0.5) * CELL;
            hintGroup.appendChild(createSvgEl('path', { d: 'M0,-17 L4.5,-9 V4 H10 V8 H2.5 V15 H-2.5 V8 H-10 V4 H-4.5 V-9 Z', transform: `translate(${x} ${y}) rotate(${deg})`, class: 'rule-sword-mark' }));
          }
        }
      }
      boardSvg.appendChild(hintGroup);
    }

    // Layer 5: Multi-cell Yokai artwork & Detailed Torii Icons
    const yokaiLayer = createSvgEl('g', { 'pointer-events': 'none' });
    for (const yView of Solver.yokaiViews(lvl)) {
      const yData = YOKAI_BY_ID[yView.yokai.id];
      if (!yData) continue;
      const { r: yr, c: yc, w, h } = yView.yokai;
      const yx = PAD + yc * CELL;
      const yy = PAD + yr * CELL;
      const yw = w * CELL;
      const yh = h * CELL;

      let allSealed = true;
      for (let dr = 0; dr < h && allSealed; dr++) {
        for (let dc = 0; dc < w && allSealed; dc++) {
          if (grid[yr + dr][yc + dc] !== 1) allSealed = false;
        }
      }

      yokaiLayer.appendChild(
        createSvgEl('rect', {
          x: yx + 2,
          y: yy + 2,
          width: yw - 4,
          height: yh - 4,
          rx: 10,
          ry: 10,
          class: allSealed ? 'yokai-frame-sealed' : 'yokai-frame-unsealed'
        })
      );
      // 妖怪本體：平常輕輕浮動、被圈住時掙扎、過關時被吸進印章
      const mood = isWon ? 'captured' : (allSealed ? 'struggling' : 'idle');
      const body = createSvgEl('g', { class: `yokai-body ${mood}` });
      // 每次重畫都會重建元素，用負的 delay 讓動畫接續播放，不會每點一下就從頭跳
      if (mood !== 'captured') body.style.animationDelay = `-${Math.round(performance.now() % 3200)}ms`;
      const imgPad = Math.max(4, Math.min(yw, yh) * 0.06);
      if (yData.img) {
        body.appendChild(
          createSvgEl('image', {
            href: yData.img,
            'xlink:href': yData.img,
            x: yx + imgPad,
            y: yy + imgPad,
            width: yw - imgPad * 2,
            height: yh - imgPad * 2,
            preserveAspectRatio: 'xMidYMid meet',
            class: 'yokai-art'
          })
        );
      } else {
        // 還沒有畫像的妖怪：只顯示名字
        const fs = Math.min(yw, yh) * (yData.name.length > 2 ? 0.26 : 0.32);
        const nameEl = createSvgEl('text', {
          x: yx + yw / 2,
          y: yy + yh / 2 + fs * 0.35,
          'font-size': fs,
          'data-fit': yw - 8, // 翻譯成較長的文字時，i18n 依此縮到格子寬度
          class: 'yokai-name-only'
        });
        nameEl.textContent = yData.name;
        body.appendChild(nameEl);
      }
      yokaiLayer.appendChild(body);
    }
    boardSvg.appendChild(yokaiLayer);

    const toriiGroup = createSvgEl('g', { 'pointer-events': 'none' });
    for (const e of lvl.fixedEdges || []) {
      const { x1, y1, x2, y2 } = edgeCoords(e);
      toriiGroup.appendChild(createToriiIcon((x1 + x2) / 2, (y1 + y2) / 2, vermCol, goldCol, bgShellCol));
    }
    boardSvg.appendChild(toriiGroup);

    // 教學框：observe＝白色觀察框、rings＝黃色可點擊目標框、edges＝邊提示
    const coach = updateCoachUI(evalRes) || (lookCell && { rings: [lookCell] });
    if (coach) {
      for (const [tr, tc] of coach.observe || []) {
        boardSvg.appendChild(createSvgEl('rect', {
          x: PAD + tc * CELL + 3, y: PAD + tr * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 2,
          class: 'tut-observe-ring', 'pointer-events': 'none'
        }));
      }
      for (const [tr, tc] of coach.rings || []) {
        const rx = PAD + tc * CELL + 3;
        const ry = PAD + tr * CELL + 3;
        boardSvg.appendChild(createSvgEl('rect', {
          x: rx, y: ry, width: CELL - 6, height: CELL - 6, rx: 9,
          class: 'tut-cell-ring', 'pointer-events': 'none'
        }));
        const tapG = createSvgEl('g', {
          class: 'tut-tap-badge',
          transform: `translate(${PAD + (tc + 1) * CELL - 12}, ${PAD + (tr + 1) * CELL - 12})`,
          'pointer-events': 'none'
        });
        tapG.appendChild(createSvgEl('circle', { cx: 0, cy: 0, r: 7.5, fill: '#ffd875', stroke: '#17100d', 'stroke-width': 1.6 }));
        tapG.appendChild(createSvgEl('circle', { cx: 0, cy: 0, r: 2.5, fill: '#17100d' }));
        boardSvg.appendChild(tapG);
      }
      for (const e of coach.edges || []) {
        const { x1, y1, x2, y2 } = edgeCoords(e);
        boardSvg.appendChild(createSvgEl('circle', {
          cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, r: CELL * 0.36, class: 'tut-cell-ring', 'pointer-events': 'none'
        }));
      }
    }

    // Ink / Aura ripple on tap
    if (rippleCell) {
      const rx = PAD + rippleCell.c * CELL + CELL / 2;
      const ry = PAD + rippleCell.r * CELL + CELL / 2;
      boardSvg.appendChild(
        createSvgEl('circle', {
          cx: rx,
          cy: ry,
          r: 6,
          class: `ink-ripple${rippleCell.val === 2 ? ' safe' : ''}`
        })
      );
    }
  }

  /** 把紅線的邊串成連續路徑（閉合處加 Z），給注連繩用 */
  function ropePathsD(adj) {
    const used = new Set();
    const ek = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
    const xy = (k) => {
      const [r, c] = k.split(',').map(Number);
      return `${PAD + c * CELL},${PAD + r * CELL}`;
    };
    const nbrKeys = (k) => adj.get(k) || [];
    const parts = [];
    const walk = (start) => {
      let cur = start;
      let d = `M${xy(start)}`;
      for (;;) {
        const nxt = nbrKeys(cur).find((n) => !used.has(ek(cur, n)));
        if (!nxt) break;
        used.add(ek(cur, nxt));
        if (nxt === start) { d += ' Z'; break; }
        d += ` L${xy(nxt)}`;
        cur = nxt;
      }
      if (d.includes('L') || d.endsWith('Z')) parts.push(d);
    };
    // 先從端點、分岔點出發（未完成的線），再處理純環
    for (const k of adj.keys()) if (nbrKeys(k).length !== 2) while (nbrKeys(k).some((n) => !used.has(ek(k, n)))) walk(k);
    for (const k of adj.keys()) while (nbrKeys(k).some((n) => !used.has(ek(k, n)))) walk(k);
    return parts.join(' ');
  }

  /** 結緣符兩端的繩結 */
  function createLinkKnot(x, y, col, bgShellCol) {
    const g = createSvgEl('g');
    g.appendChild(createSvgEl('circle', { cx: x, cy: y, r: 9, fill: bgShellCol, stroke: col, 'stroke-width': 2.4 }));
    g.appendChild(createSvgEl('path', {
      d: `M${x - 5},${y - 3} Q${x},${y + 5} ${x + 5},${y - 3} M${x - 5},${y + 3} Q${x},${y - 5} ${x + 5},${y + 3}`,
      fill: 'none', stroke: col, 'stroke-width': 1.8, 'stroke-linecap': 'round'
    }));
    return g;
  }

  function hasAnyEdgeAround(g, r, c, rows, cols) {
    if (g[r][c] !== 0) return true;
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] !== 0) return true;
    }
    return false;
  }

  function edgeCoords(e) {
    if (e.type === 'h') {
      return { x1: PAD + e.c * CELL + 4, y1: PAD + e.r * CELL, x2: PAD + (e.c + 1) * CELL - 4, y2: PAD + e.r * CELL };
    }
    return { x1: PAD + e.c * CELL, y1: PAD + e.r * CELL + 4, x2: PAD + e.c * CELL, y2: PAD + (e.r + 1) * CELL - 4 };
  }

  // =========================================================
  // High-Detail Japanese Vector Symbols
  // =========================================================
  const SUMI_OUTFITS = new Set(['acc_foxmask', 'acc_glasses', 'acc_kabuto', 'acc_nekomata', 'acc_raincoat', 'acc_ribbon']);
  function getSumimaruBodySrc(accId) {
    const key = SUMI_OUTFITS.has(accId) ? accId : 'acc_none';
    return `assets/sumi_sprites/body_${key}.webp`;
  }

  function getSumimaruTailsSrc(accId) {
    return accId === 'acc_nekomata'
      ? 'assets/sumi_sprites/tails_nekomata.webp'
      : 'assets/sumi_sprites/tails_default.webp';
  }

  function getSumimaruPoseSheetSrc(accId) {
    const key = SUMI_OUTFITS.has(accId) ? accId : 'acc_none';
    return `assets/sumi_sprites/poses_${key}.webp`;
  }

  function syncSumimaruAccessories(overrideAccId) {
    const accId = overrideAccId || (meta && meta.look && meta.look.catAcc) || 'acc_none';
    const bodySrc = getSumimaruBodySrc(accId);
    const tailsSrc = getSumimaruTailsSrc(accId);
    const sheetSrc = getSumimaruPoseSheetSrc(accId);
    document.querySelectorAll('[data-sumimaru-rig]').forEach((rig) => {
      const baseImg = rig.querySelector('.sumimaru-base');
      const tailsImg = rig.querySelector('.sumimaru-tails');
      if (baseImg && baseImg.getAttribute('src') !== bodySrc) baseImg.setAttribute('src', bodySrc);
      if (tailsImg && tailsImg.getAttribute('src') !== tailsSrc) tailsImg.setAttribute('src', tailsSrc);
      rig.style.setProperty('--sumi-pose-sheet', `url("${sheetSrc}")`);
      const layer = rig.querySelector('.sumimaru-acc-layer');
      if (layer && layer.innerHTML) layer.innerHTML = '';
      const tailLayer = rig.querySelector('.sumimaru-tail-acc');
      if (tailLayer && tailLayer.innerHTML) tailLayer.innerHTML = '';
      rig.dataset.acc = accId;
    });
  }

  /** Black Cat (墨丸): twin tails, crimson collar + gold bell, 避 seal */
  let sumimaruBoardSeq = 0;
  let pokedCatKey = null;
  let pokedCatTimer = null;
  function createCatIcon(cx, cy, warned, vermCol, goldCol, bgShellCol, poked = false) {
    const outer = createSvgEl('g', { transform: `translate(${cx}, ${cy - 3})`, 'pointer-events': 'none' });
    const g = createSvgEl('g', { class: `board-sumimaru${warned ? ' is-annoyed' : ''}${poked ? ' cat-poked' : ''}` });
    outer.appendChild(g);
    if (warned) {
      g.appendChild(createSvgEl('rect', { x: -24, y: -23, width: 48, height: 42, rx: 8, ry: 8, fill: 'none', stroke: vermCol, 'stroke-width': 2 }));
    }
    const curAcc = (meta && meta.look && meta.look.catAcc) || 'acc_none';
    g.appendChild(
      createSvgEl('image', {
        href: getSumimaruTailsSrc(curAcc),
        x: -22,
        y: -23,
        width: 44,
        height: 40,
        preserveAspectRatio: 'xMidYMid meet'
      })
    );
    g.appendChild(
      createSvgEl('image', {
        href: getSumimaruBodySrc(curAcc),
        x: -22,
        y: -23,
        width: 44,
        height: 40,
        preserveAspectRatio: 'xMidYMid meet'
      })
    );
    const uid = ++sumimaruBoardSeq;
    const eyeSvg = createSvgEl('svg', {
      x: -22,
      y: -23,
      width: 44,
      height: 40,
      viewBox: '0 0 384 356',
      preserveAspectRatio: 'xMidYMid meet',
      class: `sumimaru-board-eyes${warned ? ' mood-annoyed' : ''}`,
      'data-sumimaru-rig': `board-${uid}`,
      'pointer-events': 'none'
    });
    const defs = createSvgEl('defs');
    const clipL = createSvgEl('clipPath', { id: `sumiEyeL-b${uid}` });
    clipL.appendChild(createSvgEl('path', { d: 'M37 114 Q53 104 69 113 L81 129 Q63 140 48 131 Z' }));
    const clipR = createSvgEl('clipPath', { id: `sumiEyeR-b${uid}` });
    clipR.appendChild(createSvgEl('path', { d: 'M127 122 Q138 102 156 96 L175 97 Q173 112 165 120 Q147 129 132 124 Z' }));
    defs.append(clipL, clipR);
    eyeSvg.appendChild(defs);

    const buildEye = (clipId, px, py, prx, pry) => {
      const wrap = createSvgEl('g', { 'clip-path': `url(#${clipId})` });
      const pupilG = createSvgEl('g', { class: 'sumi-pupil-g' });
      pupilG.appendChild(createSvgEl('ellipse', { cx: px, cy: py, rx: prx, ry: pry, fill: '#241c26' }));
      wrap.appendChild(pupilG);
      return wrap;
    };
    eyeSvg.appendChild(buildEye(`sumiEyeL-b${uid}`, 63, 120, 5.2, 11));
    eyeSvg.appendChild(buildEye(`sumiEyeR-b${uid}`, 153.5, 109, 5.2, 12));
    const blinkG = createSvgEl('g', { class: 'sumi-blink-g' });
    blinkG.appendChild(createSvgEl('ellipse', { cx: 60, cy: 123, rx: 23.5, ry: 15.5, transform: 'rotate(5 60 123)', fill: '#4e4a54' }));
    blinkG.appendChild(createSvgEl('path', { d: 'M40 122 Q59 132 78 124', fill: 'none', stroke: '#241c26', 'stroke-width': 5.6, 'stroke-linecap': 'round' }));
    blinkG.appendChild(createSvgEl('ellipse', { cx: 151.5, cy: 111.5, rx: 26.5, ry: 16.5, transform: 'rotate(-8 151.5 111.5)', fill: '#4e4a54' }));
    blinkG.appendChild(createSvgEl('path', { d: 'M129 113 Q151 122 173 109', fill: 'none', stroke: '#241c26', 'stroke-width': 5.6, 'stroke-linecap': 'round' }));
    eyeSvg.appendChild(blinkG);
    // 無言／微慍半閉眼皮（被圈進結界時）
    const annoyG = createSvgEl('g', { class: 'sumi-annoy-g' });
    annoyG.appendChild(createSvgEl('path', { d: 'M32 102 L88 104 L84 124 L36 120 Z', fill: '#4e4a54' }));
    annoyG.appendChild(createSvgEl('path', { d: 'M38 119 L82 123', fill: 'none', stroke: '#241c26', 'stroke-width': 5.2, 'stroke-linecap': 'round' }));
    annoyG.appendChild(createSvgEl('path', { d: 'M122 91 L180 88 L177 108 L125 112 Z', fill: '#4e4a54' }));
    annoyG.appendChild(createSvgEl('path', { d: 'M127 111 L175 107', fill: 'none', stroke: '#241c26', 'stroke-width': 5.4, 'stroke-linecap': 'round' }));
    eyeSvg.appendChild(annoyG);
    g.appendChild(eyeSvg);
    // 避 badge
    // 「避」：英文版換成 OUT，徽章跟著加寬
    const avoidTxt = trText('避');
    const avoidW = avoidTxt.length > 1 ? 22 : 16;
    g.appendChild(createSvgEl('rect', { x: -avoidW / 2, y: 12, width: avoidW, height: 12, rx: 5, ry: 5, fill: warned ? vermCol : bgShellCol, stroke: goldCol, 'stroke-width': 1 }));
    const lbl = createSvgEl('text', { x: 0, y: 18.5, 'font-size': avoidTxt.length > 1 ? 7 : 9, 'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: warned ? '#ffffff' : goldCol });
    lbl.setAttribute('data-no-i18n', '');
    lbl.textContent = avoidTxt;
    g.appendChild(lbl);
    if (warned) {
      const anger = createSvgEl('g', { class: 'cat-annoy-badge', transform: 'translate(15, -17)' });
      anger.appendChild(createSvgEl('circle', { cx: 0, cy: 0, r: 6.8, fill: '#fff6e6', stroke: vermCol, 'stroke-width': 1.2 }));
      anger.appendChild(createSvgEl('path', {
        d: 'M-4,-1.5 Q-1.5,-1.5 -1.5,-4 M1.5,-4 Q1.5,-1.5 4,-1.5 M-4,1.5 Q-1.5,1.5 -1.5,4 M1.5,4 Q1.5,1.5 4,1.5',
        fill: 'none', stroke: vermCol, 'stroke-width': 1.6, 'stroke-linecap': 'round'
      }));
      g.appendChild(anger);
    }
    return outer;
  }

  /** 紙垂（Shide）：結界四角垂掛的白色鋸齒和紙 */
  function createShideIcon(x, y, flip, vermCol) {
    const g = createSvgEl('g', {
      transform: `translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`,
      class: 'kekkai-shide',
      'pointer-events': 'none'
    });
    g.appendChild(
      createSvgEl('polygon', {
        points: '0,2 -5,7 -1,9 -6,15 -2,17 -6,23 1,25 5,19 1,17 6,11 2,9 5,4',
        fill: '#f5efe0',
        stroke: '#3a2e22',
        'stroke-width': 1,
        'stroke-linejoin': 'round'
      })
    );
    g.appendChild(createSvgEl('circle', { cx: 0, cy: 1.5, r: 2.1, fill: vermCol, stroke: '#4a161b', 'stroke-width': 0.8 }));
    return g;
  }

  /** 符紙：直式長條紙、上緣朱帶，生效時蓋上朱印 */
  function createFudaPaper(cx, cy, liar, clueCls, fresh) {
    // 手繪短冊：粗墨線、上緣色帶、右下紙角微捲。紙色與線色吃 --fuda-* 變數（事務所可換）
    const g = createSvgEl('g', { transform: `translate(${cx}, ${cy})`, 'pointer-events': 'none', class: `fuda ${clueCls}${liar ? ' liar' : ''}` });
    const add = (d, cls) => g.appendChild(createSvgEl('path', { d, class: cls }));
    add('M-13.5,-19.1 L16.5,-20.6 L18,23.4 L11,25.9 L-14.5,24.9 Z', 'fuda-shadow');
    add('M-15.5,-22 L14.8,-23 L16,20 Q12,21 10,24 L-16,22.5 Z', 'fuda-paper');
    add('M16,20 Q11,19 10,24 Z', 'fuda-curl');
    add('M-14.2,-20.8 L13.6,-21.7 L13.8,-16 L-14.4,-15.2 Z', 'fuda-band');
    add('M-15,-15 L14.4,-15.8', 'fuda-rule');
    if (clueCls === 'clue-satisfied') {
      // 生效朱印
      const at = createSvgEl('g', { transform: 'translate(14 19) rotate(-8)' });
      const stamp = createSvgEl('g', { class: fresh ? 'fuda-stamp fresh' : 'fuda-stamp' });
      stamp.appendChild(createSvgEl('rect', { x: -5.2, y: -5.2, width: 10.4, height: 10.4 }));
      stamp.appendChild(createSvgEl('path', { d: 'M-2.6,0.2 L-0.6,2.4 L2.9,-2.4' }));
      at.appendChild(stamp);
      g.appendChild(at);
    }
    return g;
  }

  /** 符紙下緣的小點：實心＝已有的紅線、空心＝還缺、紅色＝多出來的 */
  function createFudaPips(cx, cy, need, have) {
    const g = createSvgEl('g', { 'pointer-events': 'none', class: 'fuda-pips' });
    const n = Math.max(need, have);
    for (let i = 0; i < n; i++) {
      g.appendChild(createSvgEl('circle', {
        cx: cx + (i - (n - 1) / 2) * 7, cy, r: 2.5,
        class: i >= need ? 'pip over' : (i < have ? 'pip on' : 'pip')
      }));
    }
    return g;
  }

  /** 貓形式神：墨丸剪出來的紙貓，規則與墨丸相同（避） */
  function createPaperCatIcon(cx, cy, warned, vermCol, goldCol, bgShellCol, poked = false) {
    const outer = createSvgEl('g', { transform: `translate(${cx}, ${cy - 3})`, 'pointer-events': 'none' });
    const g = createSvgEl('g', { class: `board-paper-cat${warned ? ' is-trapped' : ''}${poked ? ' cat-poked' : ''}` });
    outer.appendChild(g);
    if (warned) {
      g.appendChild(createSvgEl('rect', { x: -24, y: -23, width: 48, height: 42, rx: 8, ry: 8, fill: 'none', stroke: vermCol, 'stroke-width': 2 }));
    }
    const styleId = (meta && meta.look && meta.look.paperCat) || 'pc_classic';
    const isGold = styleId === 'pc_gold';
    const isInk = styleId === 'pc_ink';
    const isCrooked = styleId === 'pc_crooked';
    const paper = isGold ? '#f4d984' : (isInk ? '#2a2625' : '#f3ecdc');
    const ink = isGold ? '#7a5216' : (isInk ? '#121010' : '#3a3128');
    const eyeCol = isInk ? '#f4c85c' : vermCol;
    // 尾巴
    g.appendChild(createSvgEl('path', {
      d: isCrooked
        ? 'M8,9 Q14,8 13,2 L15,1 Q17,10 8.5,12 Z'
        : 'M8,9 Q18,9 16,0 Q15.4,-3.5 18.5,-5.5 L19.8,-3.6 Q17.6,-2 18.6,1 Q20,11.5 8.5,12 Z',
      fill: paper, stroke: ink, 'stroke-width': 1.1, 'stroke-linejoin': 'round'
    }));
    // 坐姿的貓身與兩耳
    g.appendChild(createSvgEl('path', {
      d: isCrooked
        ? 'M-9,-6 L-13,-16 L-4.5,-12 L4.5,-12.5 L8.5,-21 L9,-6 C9.5,-1.5 7.5,1 6,2 L10.5,9 Q11.5,12 8,12 L-8,12 Q-11.5,12 -10.5,9 L-6,2 C-7.5,1 -9.5,-1.5 -9,-6 Z'
        : 'M-9,-6 L-11,-19 L-4.5,-12.5 L4.5,-12.5 L11,-19 L9,-6 C9.5,-1.5 7.5,1 6,2 L10.5,9 Q11.5,12 8,12 L-8,12 Q-11.5,12 -10.5,9 L-6,2 C-7.5,1 -9.5,-1.5 -9,-6 Z',
      fill: paper, stroke: ink, 'stroke-width': 1.2, 'stroke-linejoin': 'round'
    }));
    // 眼睛、項圈與額上咒印
    if (warned) {
      g.appendChild(createSvgEl('circle', { cx: -4.2, cy: -6.5, r: 2.3, fill: '#fff', stroke: eyeCol, 'stroke-width': 1.2 }));
      g.appendChild(createSvgEl('circle', { cx: -4.2, cy: -6.5, r: 0.9, fill: eyeCol }));
      g.appendChild(createSvgEl('circle', { cx: 4.2, cy: -6.5, r: 2.3, fill: '#fff', stroke: eyeCol, 'stroke-width': 1.2 }));
      g.appendChild(createSvgEl('circle', { cx: 4.2, cy: -6.5, r: 0.9, fill: eyeCol }));
      g.appendChild(createSvgEl('path', { d: 'M12,-14 Q15,-10 12,-7 Q9,-10 12,-14 Z', fill: '#7de3f4', stroke: ink, 'stroke-width': 0.8 }));
    } else if (isCrooked) {
      g.appendChild(createSvgEl('circle', { cx: -4, cy: -6.5, r: 1.4, fill: eyeCol }));
      g.appendChild(createSvgEl('path', { d: 'M3,-7.5 L6,-5.5 M6,-7.5 L3,-5.5', stroke: eyeCol, 'stroke-width': 1.2, 'stroke-linecap': 'round' }));
    } else {
      g.appendChild(createSvgEl('path', { d: 'M-5.5,-7 L-2.5,-6 M5.5,-7 L2.5,-6', stroke: eyeCol, 'stroke-width': 1.4, 'stroke-linecap': 'round', fill: 'none' }));
    }
    g.appendChild(createSvgEl('path', { d: 'M-6,2.2 Q0,4.6 6,2.2', stroke: eyeCol, 'stroke-width': 1.4, fill: 'none' }));
    g.appendChild(createSvgEl('path', { d: 'M0,-12 L0,-9 M-1.5,-10.5 L1.5,-10.5', stroke: eyeCol, 'stroke-width': 1, fill: 'none' }));
    // 「避」：英文版換成 OUT，徽章跟著加寬
    const avoidTxt = trText('避');
    const avoidW = avoidTxt.length > 1 ? 22 : 16;
    g.appendChild(createSvgEl('rect', { x: -avoidW / 2, y: 12, width: avoidW, height: 12, rx: 5, ry: 5, fill: warned ? vermCol : bgShellCol, stroke: goldCol, 'stroke-width': 1 }));
    const lbl = createSvgEl('text', { x: 0, y: 18.5, 'font-size': avoidTxt.length > 1 ? 7 : 9, 'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: warned ? '#ffffff' : goldCol });
    lbl.setAttribute('data-no-i18n', '');
    lbl.textContent = avoidTxt;
    g.appendChild(lbl);
    if (warned) {
      const panic = createSvgEl('g', { class: 'cat-panic-badge', transform: 'translate(16, -18)' });
      panic.appendChild(createSvgEl('circle', { cx: 0, cy: 0, r: 6.5, fill: vermCol, stroke: '#fff6e6', 'stroke-width': 1.2 }));
      const pt = createSvgEl('text', { x: 0, y: 0.5, 'font-size': 9.5, 'font-weight': 900, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#fff6e6' });
      pt.setAttribute('data-no-i18n', '');
      pt.textContent = '!';
      panic.appendChild(pt);
      g.appendChild(panic);
    }
    return outer;
  }

  /** Kitsune Mask (狐面假數): angled fox mask + crimson eye streaks */
  function createFoxBadge(cx, cy, violetCol, vermCol) {
    const g = createSvgEl('g', { transform: `translate(${cx}, ${cy})`, 'pointer-events': 'none' });
    g.appendChild(
      createSvgEl('path', {
        d: 'M-7,-7 L-3,-3 L3,-3 L7,-7 L6,3 L0,8 L-6,3 Z',
        fill: '#f4eef8',
        stroke: violetCol,
        'stroke-width': 1.4
      })
    );
    g.appendChild(createSvgEl('line', { x1: -4.5, y1: 0, x2: -1.5, y2: 1.5, stroke: vermCol, 'stroke-width': 1.4 }));
    g.appendChild(createSvgEl('line', { x1: 4.5, y1: 0, x2: 1.5, y2: 1.5, stroke: vermCol, 'stroke-width': 1.4 }));
    return g;
  }

  /** Shimenawa Torii (鳥居必經邊): curved kasagi + twisted rope + white shide */
  function createToriiIcon(mx, my, vermCol, goldCol, bgShellCol) {
    const g = createSvgEl('g', { transform: `translate(${mx}, ${my})`, 'pointer-events': 'none' });
    g.appendChild(createSvgEl('rect', { x: -12, y: -12, width: 24, height: 24, fill: bgShellCol, stroke: goldCol, 'stroke-width': 1.4 }));
    // Curved kasagi top bar
    g.appendChild(createSvgEl('path', { d: 'M-10,-6 Q0,-4 10,-6', fill: 'none', stroke: vermCol, 'stroke-width': 2.6, 'stroke-linecap': 'square' }));
    // Nuki lower bar
    g.appendChild(createSvgEl('line', { x1: -7, y1: -1.5, x2: 7, y2: -1.5, stroke: vermCol, 'stroke-width': 1.6 }));
    // Pillars
    g.appendChild(createSvgEl('line', { x1: -4.5, y1: -5, x2: -4.5, y2: 8, stroke: vermCol, 'stroke-width': 2.2 }));
    g.appendChild(createSvgEl('line', { x1: 4.5, y1: -5, x2: 4.5, y2: 8, stroke: vermCol, 'stroke-width': 2.2 }));
    // Shimenawa rope + shide paper streamers
    g.appendChild(createSvgEl('path', { d: 'M-4.5,-1 Q0,1.5 4.5,-1', fill: 'none', stroke: goldCol, 'stroke-width': 1.6 }));
    g.appendChild(createSvgEl('polyline', { points: '0,0 -1.5,2.5 1,4 -0.5,6.5', fill: 'none', stroke: '#fff', 'stroke-width': 1.2 }));
    return g;
  }

  /** Water Barrier (水流禁區): layered wave ripples + crisp ✕ */
  function createWaterXBadge(mx, my, cyanCol, bgShellCol) {
    const g = createSvgEl('g', { transform: `translate(${mx}, ${my})`, 'pointer-events': 'none' });
    g.appendChild(createSvgEl('rect', { x: -9, y: -9, width: 18, height: 18, fill: bgShellCol, stroke: cyanCol, 'stroke-width': 1.4 }));
    g.appendChild(createSvgEl('path', { d: 'M-6,5 Q-3,3 0,5 T6,5', fill: 'none', stroke: cyanCol, 'stroke-width': 1.1, opacity: 0.7 }));
    g.appendChild(createSvgEl('line', { x1: -4, y1: -5, x2: 4, y2: 3, stroke: cyanCol, 'stroke-width': 2, 'stroke-linecap': 'square' }));
    g.appendChild(createSvgEl('line', { x1: 4, y1: -5, x2: -4, y2: 3, stroke: cyanCol, 'stroke-width': 2, 'stroke-linecap': 'square' }));
    return g;
  }

  function populateRuleIcons() {
    const vermCol = getThemeVar('--vermilion', '#E63946');
    const goldCol = getThemeVar('--gold', '#E9C46A');
    const cyanCol = getThemeVar('--cyan-bright', '#7ec4cf');
    const violetCol = getThemeVar('--violet', '#b892ff');
    const bgShellCol = getThemeVar('--bg-shell', '#0E131F');

    const makeBoxSvg = (node) => {
      const svg = createSvgEl('svg', { viewBox: '-22 -22 44 44', width: 32, height: 32 });
      svg.appendChild(node);
      return svg;
    };

    const yBox = document.getElementById('ruleIconYokai');
    if (yBox) {
      yBox.innerHTML = `<img loading="lazy" src="assets/chochin.png" alt="妖怪" style="width:28px;height:28px;object-fit:contain;" />`;
    }

    const cBox = document.getElementById('ruleIconCat');
    if (cBox) {
      cBox.innerHTML = '<img loading="lazy" src="assets/sumimaru.png" alt="墨丸" style="width:28px;height:28px;object-fit:contain;" />';
    }

    const tBox = document.getElementById('ruleIconTorii');
    tBox.innerHTML = '';
    tBox.appendChild(makeBoxSvg(createToriiIcon(0, 0, vermCol, goldCol, bgShellCol)));

    const wBox = document.getElementById('ruleIconWater');
    wBox.innerHTML = '';
    wBox.appendChild(makeBoxSvg(createWaterXBadge(0, 0, cyanCol, bgShellCol)));

    const fBox = document.getElementById('ruleIconFox');
    fBox.innerHTML = '';
    fBox.appendChild(makeBoxSvg(createFoxBadge(0, 0, violetCol, vermCol)));

    const lBox = document.getElementById('ruleIconLink');
    if (lBox) {
      lBox.innerHTML = '';
      const lg = createSvgEl('g');
      lg.appendChild(createSvgEl('line', { x1: -12, y1: 0, x2: 12, y2: 0, stroke: vermCol, 'stroke-width': 2.6, 'stroke-dasharray': '6 4', 'stroke-linecap': 'round' }));
      lg.appendChild(createLinkKnot(-12, 0, vermCol, bgShellCol));
      lg.appendChild(createLinkKnot(12, 0, vermCol, bgShellCol));
      lBox.appendChild(makeBoxSvg(lg));
    }

    const flBox = document.getElementById('ruleIconFlame');
    if (flBox) {
      flBox.innerHTML = `<svg class="spirit-flame-svg" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.2C12 2.2 18.2 8.6 18.2 14.2A6.2 6.2 0 1 1 5.8 14.2C5.8 8.6 12 2.2 12 2.2Z" fill="var(--text-main)" opacity="0.92"/>
        <circle cx="12" cy="15.2" r="2.5" fill="var(--bg-shell)" stroke="var(--gold)" stroke-width="1.2"/>
      </svg>`;
    }
  }

  // =========================================================
  // Pointer & Drag Painting
  // =========================================================
  /** (r,c) 落在哪一隻妖怪身上（雙妖同陣時有兩隻）；不在任何妖怪上回傳 null */
  function yokaiAt(lvl, r, c) {
    for (const view of Solver.yokaiViews(lvl)) {
      const { r: yr, c: yc, w, h } = view.yokai;
      if (r >= yr && r < yr + h && c >= yc && c < yc + w) return view.yokai;
    }
    return null;
  }

  function isCatCell(lvl, r, c) {
    return !!(lvl && (lvl.cats || []).some(([cr, cc]) => cr === r && cc === c));
  }

  /** 開局就確定、不能改的格子：妖怪本體＝1（封印）；貓格預設安全但可手動塗改 */
  function lockedCellVal(lvl, r, c) {
    if (yokaiAt(lvl, r, c)) return 1;
    return 0;
  }

  function defaultCellVal(lvl, r, c) {
    if (yokaiAt(lvl, r, c)) return 1;
    if (isCatCell(lvl, r, c)) return 2;
    return 0;
  }

  function isInsideYokai(lvl, r, c) {
    return !!yokaiAt(lvl, r, c);
  }

  /** 盤面優先：盤面放到最寬還有剩的高度，工具才擺成層板；不夠就只留文字 */
  function fitToolShelf() {
    const vb = boardSvg.viewBox.baseVal;
    if (appShell.classList.contains('hidden') || !vb || !vb.width) return;
    appShell.classList.add('tool-shelf');
    const need = boardWrap.clientWidth * vb.height / vb.width;
    appShell.classList.toggle('tool-shelf', boardWrap.clientHeight >= need - 1);
  }
  if (window.ResizeObserver) {
    // 同樣的高度算出來一定一樣，所以改了工具列最多再算一次就停
    new ResizeObserver(fitToolShelf).observe(boardWrap);
  }

  function getCellFromPointer(e) {
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (target) {
      const r = target.getAttribute('data-r');
      const c = target.getAttribute('data-c');
      if (r !== null && c !== null) return { r: Number(r), c: Number(c) };
    }
    if (!boardSvg || !activeLevel) return null;
    const rect = boardSvg.getBoundingClientRect();
    const vb = boardSvg.viewBox && boardSvg.viewBox.baseVal;
    if (!rect.width || !rect.height || !vb || !vb.width || !vb.height) return null;
    const sx = vb.x + ((e.clientX - rect.left) / rect.width) * vb.width;
    const sy = vb.y + ((e.clientY - rect.top) / rect.height) * vb.height;
    const c = Math.floor((sx - PAD) / CELL);
    const r = Math.floor((sy - PAD) / CELL);
    if (r < 0 || r >= activeLevel.rows || c < 0 || c >= activeLevel.cols) return null;
    return { r, c };
  }

  function cloneGrid() {
    return grid.map((row) => row.slice());
  }

  function hasPaintedNonDefault() {
    if (!activeLevel || !grid.length) return false;
    const lvl = activeLevel;
    for (let r = 0; r < lvl.rows; r++) {
      for (let c = 0; c < lvl.cols; c++) {
        if (grid[r][c] !== defaultCellVal(lvl, r, c)) return true;
      }
    }
    return false;
  }

  function updateUndoBtn() {
    if (!undoBtn) return;
    const canUndo = undoStack.length > 0;
    const canReset = !isWon && hasPaintedNonDefault();
    undoBtn.disabled = isWon || (!canUndo && !canReset);
    undoBtn.classList.toggle('reset-only', !canUndo && canReset);
  }

  function pushUndo(snap) {
    if (!snap) return;
    undoStack.push(snap);
    if (undoStack.length > 60) undoStack.shift();
    updateUndoBtn();
  }

  function getDraftKey() {
    if (!activeLevel || isDrill() || isEndlessMode || isCatalogMode) return null;
    return isDailyMode ? `daily:${getTodayKey()}` : `story:${activeLevel.id}`;
  }

  function saveBoardDraft() {
    const key = getDraftKey();
    if (!key || isWon) return;
    if (!hasPaintedNonDefault() && (!marks || marks.every((row) => row.every((v) => v === 0))) && !doneClues.size) {
      clearBoardDraft(true);
      return;
    }
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        key,
        rows: activeLevel.rows,
        cols: activeLevel.cols,
        grid,
        marks,
        doneClues: [...doneClues]
      }));
    } catch {}
  }

  function clearBoardDraft(onlyIfMatch = true) {
    try {
      if (onlyIfMatch) {
        const key = getDraftKey();
        const raw = localStorage.getItem(DRAFT_KEY);
        if (!raw || !key) return;
        const parsed = JSON.parse(raw);
        if (parsed.key !== key) return;
      }
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
  }

  function restoreBoardDraft() {
    const key = getDraftKey();
    if (!key || !activeLevel) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (!d || d.key !== key || d.rows !== activeLevel.rows || d.cols !== activeLevel.cols) return;
      if (!Array.isArray(d.grid) || d.grid.length !== activeLevel.rows) return;
      for (let r = 0; r < activeLevel.rows; r++) {
        if (!Array.isArray(d.grid[r]) || d.grid[r].length !== activeLevel.cols) return;
        const lv = lockedCellVal(activeLevel, r, 0);
        for (let c = 0; c < activeLevel.cols; c++) {
          const lock = lockedCellVal(activeLevel, r, c);
          if (lock && d.grid[r][c] !== lock) return;
        }
      }
      grid = d.grid.map((row) => row.map(Number));
      if (Array.isArray(d.marks) && d.marks.length === activeLevel.rows) {
        marks = d.marks.map((row) => row.map(Number));
      }
      if (Array.isArray(d.doneClues)) doneClues = new Set(d.doneClues);
    } catch {}
  }

  function markBoardProgress() {
    lastProgressAt = Date.now();
    if (hintBtn) hintBtn.classList.remove('stuck-glow');
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveBoardDraft();
  });

  function performUndo() {
    if (isWon || !undoStack.length) return;
    grid = undoStack.pop();
    stageUndoCount++;
    errorFlashCells.clear();
    Audio.playClear();
    markBoardProgress();
    saveBoardDraft();
    updateUndoBtn();
    renderBoard();
  }

  function resetBoardCells() {
    if (isWon || !activeLevel) return;
    const lvl = activeLevel;
    let changed = false;
    for (let r = 0; r < lvl.rows; r++) {
      for (let c = 0; c < lvl.cols; c++) {
        if (grid[r][c] !== defaultCellVal(lvl, r, c)) {
          changed = true;
          break;
        }
      }
      if (changed) break;
    }
    if (!changed) {
      showHintToast('盤面已經是空的了。');
      return;
    }
    pushUndo(cloneGrid());
    for (let r = 0; r < lvl.rows; r++) {
      for (let c = 0; c < lvl.cols; c++) {
        grid[r][c] = defaultCellVal(lvl, r, c);
      }
    }
    errorFlashCells.clear();
    Audio.playClear();
    clearBoardDraft(true);
    showHintToast('盤面已重設（點「復原」可還原）');
    renderBoard();
  }

  if (undoBtn) {
    let holdTimer = null;
    let didLongPress = false;
    const clearHold = () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      undoBtn.classList.remove('is-holding');
    };
    undoBtn.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      if (isWon) return;
      Audio.ensureContext();
      didLongPress = false;
      clearHold();
      undoBtn.classList.add('is-holding');
      holdTimer = setTimeout(() => {
        holdTimer = null;
        didLongPress = true;
        undoBtn.classList.remove('is-holding');
        resetBoardCells();
      }, 650);
    });
    undoBtn.addEventListener('pointerup', () => {
      const wasHolding = !!holdTimer;
      clearHold();
      if (!didLongPress && wasHolding) {
        if (undoStack.length > 0) performUndo();
        else if (hasPaintedNonDefault()) showHintToast('沒有上一步可復原；長按可重設盤面。');
      }
      didLongPress = false;
    });
    undoBtn.addEventListener('pointercancel', () => {
      clearHold();
      didLongPress = false;
    });
    undoBtn.addEventListener('pointerleave', () => {
      clearHold();
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
      if (!appShell.classList.contains('hidden') && !isWon) {
        e.preventDefault();
        performUndo();
      }
    }
  });

  function applyCellValue(r, c, newVal) {
    const lvl = activeLevel;
    if (lockedCellVal(lvl, r, c)) return false;
    if (marks[r] && marks[r][c] === 2) return false; // 自己釘住的格子，拖曳不會改到
    const hitYokai = yokaiAt(lvl, r, c);
    if (hitYokai && (hitYokai.w > 1 || hitYokai.h > 1)) {
      const { r: yr, c: yc, w, h } = hitYokai;
      let changed = false;
      for (let dr = 0; dr < h; dr++) {
        for (let dc = 0; dc < w; dc++) {
          if (grid[yr + dr][yc + dc] !== newVal) changed = true;
        }
      }
      if (!changed) return false;
      strokeDirty = true;
      errorFlashCells.clear();
      for (let dr = 0; dr < h; dr++) {
        for (let dc = 0; dc < w; dc++) {
          grid[yr + dr][yc + dc] = newVal;
        }
      }
      if (newVal === 1) Audio.playSeal();
      else if (newVal === 2) Audio.playSafe();
      else Audio.playClear();
      markBoardProgress();
      saveBoardDraft();
      renderBoard(null, { r, c, val: newVal });
      return true;
    }

    if (grid[r][c] === newVal) return false;
    strokeDirty = true;
    errorFlashCells.clear();
    grid[r][c] = newVal;
    markBoardProgress();
    saveBoardDraft();
    const catHit = isCatCell(lvl, r, c);
    if (catHit && newVal === 1) {
      const firstCat = (lvl.cats || [])[0];
      const isSumimaru = firstCat && firstCat[0] === r && firstCat[1] === c;
      if (isSumimaru) stageCircledSumimaru = true;
      pokedCatKey = `${r},${c}`;
      if (pokedCatTimer) clearTimeout(pokedCatTimer);
      pokedCatTimer = setTimeout(() => {
        pokedCatKey = null;
        if (activeLevel) renderBoard();
      }, 520);
      Audio.playSafe();
      renderBoard(null, { r, c, val: newVal });
      showHintToast(isSumimaru
        ? '墨丸：「……你認真的？我身上寫著『避』，快把紅線拿開。」'
        : '紙貓式神慌張地抖了起來：「避」字的式神要留在結界外面！');
      return true;
    }
    if (newVal === 1) Audio.playSeal();
    else if (newVal === 2) Audio.playSafe();
    else Audio.playClear();
    if (isDrill() || coachLv) hideHintToast();
    renderBoard(null, { r, c, val: newVal });
    return true;
  }

  function spawnTalismanRipple(coords, comboNum) {
    if (!boardSvg || !coords || !coords.length) return;
    const fxLayer = createSvgEl('g', { class: 'fuda-combo-fx', 'pointer-events': 'none' });
    coords.forEach(({ x, y }) => {
      fxLayer.appendChild(createSvgEl('circle', { cx: x, cy: y, r: 18, class: 'fuda-combo-ring' }));
      const txt = createSvgEl('text', { x, y: y - 16, class: 'fuda-combo-txt' });
      txt.textContent = comboNum >= 2 ? `印×${comboNum}` : '印';
      fxLayer.appendChild(txt);
    });
    boardSvg.appendChild(fxLayer);
    setTimeout(() => { if (fxLayer.parentNode) fxLayer.remove(); }, 760);
  }

  function tryAutoExpandSatisfiedClue(r, c) {
    if (isWon || !activeLevel || isDrill() || isBlindCast()) return false;
    const lvl = activeLevel;
    const cl = clueAt(r, c);
    if (!cl || cl.liar) return false;
    if (grid[r][c] !== 1 && grid[r][c] !== 2) return false;
    const { H, V } = extractBoundary(grid, lvl.rows, lvl.cols);
    if (countCellEdges(H, V, r, c) !== cl.val) return false;
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const targets = [];
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= lvl.rows || nc < 0 || nc >= lvl.cols) continue;
      if (grid[nr][nc] !== 0) continue;
      if (lockedCellVal(lvl, nr, nc) || isCatCell(lvl, nr, nc)) continue;
      if (marks[nr] && marks[nr][nc] === 2) continue;
      targets.push([nr, nc]);
    }
    if (!targets.length) return false;
    undoStack.push(cloneGrid(grid));
    if (undoStack.length > 60) undoStack.shift();
    targets.forEach(([nr, nc]) => { grid[nr][nc] = 2; });
    if (Audio && Audio.playSafe) Audio.playSafe();
    markBoardProgress();
    saveBoardDraft();
    updateUndoBtn();
    renderBoard(null, { r, c, val: 2 });
    showHintToast(`已自動將符紙周圍 ${targets.length} 格標為「不圈」！`);
    return true;
  }

  boardSvg.addEventListener('contextmenu', (e) => e.preventDefault());

  // 夜巡：墨丸的話蓋著妖術條，開始動手就收起來讓規則露出來
  boardSvg.addEventListener('pointerdown', () => {
    if (isEndlessMode && !yokaiRuleBar.classList.contains('hidden')) catDialogueBar.classList.add('collapsed');
  });
  boardSvg.addEventListener('pointerdown', (e) => {
    if (isWon) return;
    const cell = getCellFromPointer(e);
    if (!cell) return;

    if (isEndlessMode && peekCell(cell)) return;
    Audio.ensureContext();
    if (brushMode === 'memo') {
      handleMemoDown(e, cell);
      return;
    }
    const nowTap = Date.now();
    const tapKey = `${cell.r},${cell.c}`;
    const isDoubleClueTap = (tapKey === lastClueTapKey && nowTap - lastClueTapAt < 360);
    lastClueTapKey = tapKey;
    lastClueTapAt = nowTap;
    if ((brushMode === 'safe' || isDoubleClueTap) && tryAutoExpandSatisfiedClue(cell.r, cell.c)) {
      return;
    }
    // 單點循環：空白 → 封印 → 安全 → 空白；右鍵直接切換安全區。
    // 拖曳時沿用第一格決定的狀態，一筆塗完一整片。
    const locked = lockedCellVal(activeLevel, cell.r, cell.c);
    if (locked === 1) {
      showHintToast('妖怪一定要關在結界裡，這格已經幫你封好了。');
      return;
    }
    if (marks[cell.r][cell.c] === 2) {
      showHintToast('這格被你釘住了。切到「記號」再點一下就能拔釘。');
      return;
    }
    const cur = grid[cell.r][cell.c];
    if (isCatCell(activeLevel, cell.r, cell.c)) {
      dragTargetVal = e.button === 2 ? 2 : (cur === 1 ? 2 : 1);
    } else if (e.button === 2 || brushMode === 'safe') {
      dragTargetVal = cur === 2 ? 0 : 2;
    } else {
      dragTargetVal = (cur + 1) % 3;
    }
    dragStartedOnCat = isCatCell(activeLevel, cell.r, cell.c);
    strokeBeforeGrid = cloneGrid();
    strokeDirty = false;
    isDragging = true;
    activePointerId = e.pointerId;
    try { boardSvg.setPointerCapture(e.pointerId); } catch {}
    applyCellValue(cell.r, cell.c, dragTargetVal);
  });

  boardSvg.addEventListener('pointermove', (e) => {
    if (!isDragging || isWon || e.pointerId !== activePointerId) return;
    const cell = getCellFromPointer(e);
    if (!cell) return;
    if (memoDrag) applyMarkValue(cell.r, cell.c, dragTargetVal);
    else {
      applyCellValue(cell.r, cell.c, dragTargetVal);
    }
  });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    memoDrag = false;
    dragStartedOnCat = false;
    if (strokeDirty && strokeBeforeGrid) {
      pushUndo(strokeBeforeGrid);
    }
    strokeBeforeGrid = null;
    strokeDirty = false;
    if (activePointerId !== null) {
      try { boardSvg.releasePointerCapture(activePointerId); } catch {}
      activePointerId = null;
    }
  }

  boardSvg.addEventListener('pointerup', endDrag);
  boardSvg.addEventListener('pointercancel', endDrag);

  // ---------- 記號（第二支筆）----------
  // 玩家在大盤面上需要「先記下來、等一下再決定」的地方：
  //   ？＝這格還在猜　釘＝已經推出來了，別再被手滑改掉　符紙劃掉＝這張我數過了
  // 記號完全不進判定、不扣勾玉、不算失誤。
  function clueAt(r, c) {
    return (activeLevel.clues || []).find((x) => x.r === r && x.c === c) || null;
  }

  function setBrushMode(mode) {
    brushMode = mode === 'memo' ? 'memo' : (mode === 'safe' ? 'safe' : 'ink');
    if (brushSwitch) {
      brushSwitch.querySelectorAll('.bs-btn').forEach((b) => b.classList.toggle('is-on', b.dataset.brush === brushMode));
    }
    if (tapLegend) {
      // 「圈→不圈→清空」教完前四話就收起來；換成別支筆時才再出現
      tapLegend.classList.toggle('is-learned', brushMode === 'ink' && clearedSet.size >= 4);
      if (brushMode === 'memo') {
        tapLegend.innerHTML = '<span class="tap-step"><span class="brush-mark mark-q">？</span>待定</span>'
          + '<span class="tap-arrow">→</span>'
          + '<span class="tap-step"><span class="brush-mark mark-pin"></span>釘住</span>'
          + '<span class="tap-arrow">→</span><span class="tap-step">清掉</span>';
      } else if (brushMode === 'safe') {
        tapLegend.innerHTML = '<span class="tap-step"><span class="brush-mark mark-safe"></span>點／拖標不圈</span>'
          + '<span class="tap-arrow">→</span><span class="tap-step">再點清空</span>';
      } else {
        tapLegend.innerHTML = '<span class="tap-step"><span class="brush-mark mark-seal"></span>圈</span>'
          + '<span class="tap-arrow">→</span>'
          + '<span class="tap-step"><span class="brush-mark mark-safe"></span>不圈</span>'
          + '<span class="tap-arrow">→</span><span class="tap-step">清空</span>';
      }
    }
    if (boardSvg) boardSvg.classList.toggle('memo-brush', brushMode === 'memo');
    if (playToolbar) playToolbar.classList.toggle('memo-brush', brushMode === 'memo');
  }

  function applyMarkValue(r, c, val) {
    if (lockedCellVal(activeLevel, r, c) || isCatCell(activeLevel, r, c)) return false;
    if (clueAt(r, c)) return false; // 符紙格改用「劃掉」來記
    if (marks[r][c] === val) return false;
    marks[r][c] = val;
    if (val === 0) Audio.playClear();
    else Audio.playSafe();
    saveBoardDraft();
    renderBoard();
    return true;
  }

  function handleMemoDown(e, cell) {
    const { r, c } = cell;
    // 符紙：點一下劃掉（數過了），再點一下恢復
    const memoClue = clueAt(r, c);
    if (memoClue) {
      if (memoClue.liar) showHintToast('狐面假符紙：周圍紅線數「不能」等於數字！');
      const key = `${r},${c}`;
      if (doneClues.has(key)) doneClues.delete(key);
      else doneClues.add(key);
      Audio.playClear();
      saveBoardDraft();
      renderBoard();
      return;
    }
    if (lockedCellVal(activeLevel, r, c) || isCatCell(activeLevel, r, c)) {
      showHintToast('妖怪和「避」字貓的格子不必做記號。');
      return;
    }
    dragTargetVal = (marks[r][c] + 1) % 3;
    isDragging = true;
    memoDrag = true;
    activePointerId = e.pointerId;
    try { boardSvg.setPointerCapture(e.pointerId); } catch {}
    applyMarkValue(r, c, dragTargetVal);
  }

  // ---------- 盤面上的道具袋 ----------
  let katashiroOn = false; // 這一關掛著身代紙人沒有

  /** 目前盤面：已經塗下去的格子裡有幾格跟正解不同、還有幾格沒塗 */
  function countWrongCells() {
    const lvl = activeLevel;
    if (!lvl || !lvl.solution) return null;
    let wrong = 0;
    let blank = 0;
    for (let r = 0; r < lvl.rows; r++) {
      for (let c = 0; c < lvl.cols; c++) {
        if (lockedCellVal(lvl, r, c)) continue;
        const want = lvl.solution[r][c] === 1 ? 1 : 2;
        if (grid[r][c] === 0) blank++;
        else if (grid[r][c] !== want) wrong++;
      }
    }
    return { wrong, blank };
  }

  /** 塗錯的格子 */
  function wrongCells() {
    const lvl = activeLevel;
    const bad = [];
    for (let r = 0; r < lvl.rows; r++) {
      for (let c = 0; c < lvl.cols; c++) {
        if (lockedCellVal(lvl, r, c) || grid[r][c] === 0) continue;
        if (grid[r][c] !== (lvl.solution[r][c] === 1 ? 1 : 2)) bad.push([r, c]);
      }
    }
    return bad;
  }

  function updateItemBtn() {
    if (!itemBtn) return;
    const n = ITEM_DEFS.filter((d) => d.field).reduce((t, d) => t + (meta.items[d.id] || 0), 0);
    itemBtn.textContent = katashiroOn ? '道具・紙人' : (n > 0 ? `道具 ${n}` : '道具');
    itemBtn.classList.toggle('has-item', n > 0 || katashiroOn);
    itemBtn.classList.toggle('is-guarded', katashiroOn);
  }

  function closeItemPop() {
    if (!itemPop) return;
    itemPop.classList.add('hidden');
    if (itemBtn) itemBtn.setAttribute('aria-expanded', 'false');
  }

  function renderItemPop() {
    if (!itemPop) return;
    const rows = ITEM_DEFS.filter((d) => d.field).map((d) => {
      const have = meta.items[d.id] || 0;
      const guarded = d.id === 'katashiro' && katashiroOn;
      const dis = have <= 0 || guarded;
      return `<button type="button" class="ip-row${dis ? ' is-off' : ''}" data-item="${d.id}"${dis ? ' disabled' : ''}>`
        + `<span class="ip-name">${d.name}<small>${d.short || ''}</small></span>`
        + `<span class="ip-n">${guarded ? '已掛上' : `×${have}`}</span></button>`;
    }).join('');
    itemPop.innerHTML = `<div class="ip-head">道具袋</div>${rows}`
      + '<div class="ip-note">道具不算天眼通；回事務所「道具」分頁補貨。</div>';
    itemPop.classList.remove('hidden');
    if (itemBtn) itemBtn.setAttribute('aria-expanded', 'true');
  }

  function useFieldItem(id) {
    if (isWon) return;
    const have = meta.items[id] || 0;
    if (have <= 0) return;
    if (id === 'katashiro') {
      if (katashiroOn) return;
      katashiroOn = true; // 真的擋下失敗才扣庫存；沒用到就重來或離開，紙人還在
      Audio.playHint();
      showHintToast('身代紙人掛上了。下一次結界發動失敗由它替你受，不算你的失誤。');
    } else if (id === 'kagami') {
      const res = countWrongCells();
      if (!res) return;
      meta.items.kagami = have - 1;
      saveMeta();
      Audio.playHint();
      showHintToast(res.wrong === 0
        ? `照膽鏡：目前塗下去的格子沒有一格是錯的${res.blank > 0 ? `，還有 ${res.blank} 格沒塗。` : '。'}`
        : `照膽鏡：塗下去的格子裡有 ${res.wrong} 格是錯的${res.blank > 0 ? `，另外還有 ${res.blank} 格沒塗。` : '。'}`);
    } else if (id === 'shio') {
      const bad = wrongCells();
      if (!bad.length) {
        Audio.playError();
        // 每日與夜巡不先透露對錯：鹽撒下去就算用掉，不然等於免費對答案
        if (isBlindCast()) {
          meta.items.shio = have - 1;
          saveMeta();
          updateItemBtn();
          showHintToast('淨鹽撒下去什麼都沒洗掉：目前沒有塗錯的格子。');
        } else showHintToast('淨鹽：目前沒有塗錯的格子，鹽先收著吧。');
        closeItemPop();
        return;
      }
      meta.items.shio = have - 1;
      bad.forEach(([r, c]) => { grid[r][c] = isCatCell(activeLevel, r, c) ? 2 : 0; });
      errorFlashCells = new Set(bad.map(([r, c]) => `${r},${c}`));
      saveMeta();
      Audio.playClear();
      renderBoard();
      showHintToast(`淨鹽洗掉了 ${bad.length} 格塗錯的地方（正解是什麼，鹽可不會講）。`);
    }
    updateItemBtn();
    closeItemPop();
  }

  if (itemBtn && itemPop) {
    itemBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (itemPop.classList.contains('hidden')) renderItemPop();
      else closeItemPop();
    });
    itemPop.addEventListener('click', (e) => {
      const row = e.target.closest('.ip-row');
      if (!row || row.disabled) return;
      useFieldItem(row.dataset.item);
    });
    document.addEventListener('pointerdown', (e) => {
      if (itemPop.classList.contains('hidden')) return;
      if (itemPop.contains(e.target) || itemBtn.contains(e.target)) return;
      closeItemPop();
    });
  }

  if (brushSwitch) {
    brushSwitch.addEventListener('click', (e) => {
      const b = e.target.closest('.bs-btn');
      if (!b || isWon) return;
      if (b.dataset.brush === 'memo' && isEndlessMode && endlessRun.night.odd === 'dry') {
        showHintToast('斷筆夜：今晚下不了記號。');
        return;
      }
      setBrushMode(b.dataset.brush);
      Audio.ensureContext();
      Audio.playClear();
      if (brushMode === 'memo') showHintToast('記號筆：點空格記「？」，再點變「釘」（墨筆塗不到）；點符紙可以把數過的劃掉。');
    });
  }


  // ---------- 新手教學 ----------
  // 一、第 1 話之前的三個 3×3 小練習：一次只教一件事，做對就按「結界發動」過關，不算失誤。
  // 二、第 1、2 話有墨丸帶著想。
  // 三、之後每種機關第一次出現時講一句，按「知道了」收起。
  const DRILL_YOKAI = { id: 'chochin', w: 1, h: 1 };
  const DRILLS = [
    { id: 'drill-1', title: '拉一圈紅線', rows: 3, cols: 3, clues: [], yokai: { ...DRILL_YOKAI, r: 1, c: 0 }, goal: [1, 1] },
    { id: 'drill-2', title: '數字是什麼', rows: 3, cols: 3, clues: [{ r: 1, c: 1, val: 2 }], yokai: { ...DRILL_YOKAI, r: 1, c: 0 } },
    { id: 'drill-3', title: '圈外也要數', rows: 3, cols: 3, clues: [{ r: 0, c: 1, val: 1 }, { r: 0, c: 2, val: 1 }, { r: 2, c: 0, val: 0 }], yokai: { ...DRILL_YOKAI, r: 1, c: 1 } }
  ].map((d) => ({ ...d, chapter: 1, chapterTitle: '開工前練習', cats: [], fixedEdges: [], blockedEdges: [], noRule: true }));
  let drillIdx = 0;
  let coachLv = 0; // 1、2＝正在帶第幾話
  let coachSub = 0; // 帶路到第幾句
  let tipQueue = []; // 這一關要介紹的新機關

  function seenFlag(key) {
    try { return localStorage.getItem(key) === '1'; } catch { return true; }
  }
  function setFlag(key) {
    try { localStorage.setItem(key, '1'); } catch {}
  }
  function isDrill() {
    return DRILLS.includes(activeLevel);
  }
  function isStoryMode() {
    return !isDailyMode && !isEndlessMode && !isCatalogMode;
  }

  /** 這一關用到哪些機關 */
  function levelFeatures(lvl) {
    const links = lvl.links || [];
    return {
      torii: (lvl.fixedEdges || []).length > 0,
      water: (lvl.blockedEdges || []).length > 0,
      liar: (lvl.clues || []).some((c) => c.liar),
      link: links.some((x) => x.same !== false),
      cut: links.some((x) => x.same === false),
      fog: (lvl.fogCells || []).length > 0,
      rule: Solver.getRuleList(lvl).length > 0
    };
  }

  function loadTips() {
    try { return new Set(JSON.parse(localStorage.getItem(TIPS_SEEN_KEY) || '[]')); } catch { return new Set(); }
  }

  function setupCoach(lvl) {
    coachLv = 0;
    coachSub = 0;
    tipQueue = [];
    const story = isStoryMode();
    appShell.classList.toggle('is-drill', isDrill());
    // 主線失誤不扣靈火、可以一直重試，用不到道具；每日、夜巡、百鬼委託才擺出來
    appShell.classList.toggle('no-items', story);
    // 前幾話先不擺記號筆，畫面上只留學規則要用的東西
    appShell.classList.toggle('is-early', story && clearedSet.size < 4);
    if (isDrill()) return;
    if (story && currentLevelIdx === 0 && !seenFlag(TUTORIAL_SEEN_KEY)) coachLv = 1;
    else if (story && currentLevelIdx === 1 && !seenFlag(COACH2_SEEN_KEY) && !clearedSet.has(lvl.id)) coachLv = 2;
    if (coachLv) return;
    // 已經過過同類關卡的老玩家不再講
    const known = loadTips();
    for (const l of LEVELS) {
      if (!clearedSet.has(l.id)) continue;
      const f = levelFeatures(l);
      for (const k of Object.keys(f)) if (f[k]) known.add(k);
    }
    // 搭檔的本領藏在進度列裡，第一次夜巡先講在哪裡用
    const feat = { team: isEndlessMode && !!endlessRun.partner, ...levelFeatures(lvl) };
    if (story && currentLevelIdx === 2 && !clearedSet.has(lvl.id)) feat.hint = true;
    tipQueue = Object.keys(feat).filter((k) => feat[k] && !known.has(k));
  }

  function tipState(key) {
    const lvl = activeLevel;
    const links = (same) => (lvl.links || []).filter((x) => (x.same !== false) === same).flatMap((x) => [x.a, x.b]);
    switch (key) {
      case 'hint':
        return { msg: '接下來換你自己推。看不出來就按「天眼通」，它會告訴你下一格和原因。前 5 話不限次數。', spot: 'hint' };
      case 'team':
        return { msg: '搭檔跟來了。點上面發光的頭像，就能用牠的本領。', spot: 'team' };
      case 'torii':
        // 分兩步講：先認得鳥居，再講兩側怎麼圈
        return coachSub === 0
          ? { msg: '新東西：鳥居。紅線一定要走這條邊。', edges: lvl.fixedEdges, next: '下一步' }
          : { msg: '鳥居兩側的格子，一個圈、一個不圈。在盤面最外緣的，裡面那格一定要圈。', edges: lvl.fixedEdges };
      case 'water':
        return { msg: '新東西：水流。這條邊不能有紅線，所以兩側的格子要嘛都圈，要嘛都不圈。', edges: lvl.blockedEdges };
      case 'liar':
        return { msg: '新東西：狐面符，它在說謊。紅線條數是幾條都行，就是不能等於它寫的數字。', observe: lvl.clues.filter((c) => c.liar).map((c) => [c.r, c.c]) };
      case 'link':
        return { msg: '新東西：紅繩。綁在一起的兩格，要圈就一起圈，不圈就都不圈。', observe: links(true) };
      case 'cut':
        return { msg: '新東西：斷掉的紅繩。兩頭的格子，一個圈、一個不圈。', observe: links(false) };
      case 'fog':
        return { msg: '新東西：白霧。霧裡不給數字，用旁邊的數字推就好。', observe: lvl.fogCells };
      default:
        return { msg: '有些妖怪會多加一條規矩，叫「妖術」。這一關的寫在盤面上方，點一下看完整說明，做到了會顯示「已達標」。', spot: 'rule' };
    }
  }

  /** 現在該講哪一句、框哪裡；沒有要講的就回傳 null */
  function coachState(res) {
    if (isWon || appearCardActive) return null;
    const on = (r, c) => grid[r] && grid[r][c] === 1;
    const cnt = (r, c) => countCellEdges(res.H, res.V, r, c);
    const castMsg = { spot: 'cast' };
    if (isDrill()) {
      const badge = '練習';
      if (drillIdx === 0) {
        if (on(1, 1) && res.singleLoop) return { badge, msg: '紅線自己圍過去了。你只要選格子，不用畫線。按「結界發動」過關。', ...castMsg };
        if (grid[1][1] === 2) return { badge, msg: '多點了一下，變成「不圈」的記號。再點兩下就圈回來。', rings: [[1, 1]] };
        return { badge, msg: '紅線圍住妖怪，就是結界。點一下發光的格子，把它也圈進來。', rings: [[1, 1]] };
      }
      if (drillIdx === 1) {
        const n = cnt(1, 1);
        if (res.solved) return { badge, msg: '剛好 2 條，符紙蓋章了！每張符紙都蓋到章就過關。按「結界發動」。', ...castMsg };
        if (!on(1, 1)) return { badge, msg: `數字＝這一格的四個邊，要有幾條紅線。這張要 2 條，現在 ${n} 條。先點它，把它圈進來。`, rings: [[1, 1]] };
        if (n > 2) return { badge, msg: `現在 ${n} 條，太多了。把隔壁也圈進來，兩格中間的那條線就會消失。`, rings: [[1, 2]] };
        return { badge, msg: res.singleLoop ? `這張要 2 條，現在 ${n} 條。再調整看看。` : '圈起來的格子要連成一塊，不能分開。' };
      }
      if (res.solved) return { badge, msg: '對了！圈它下面那格，線就剛好貼到它的邊上。按「結界發動」。', ...castMsg };
      if (coachSub === 0) return { badge, msg: '沒圈的格子，數字一樣要算。左下角的 0：四邊都不能有線，所以它旁邊的格子都不圈。', observe: [[2, 0]], next: '下一步' };
      return { badge, msg: '右上角的 1 還缺 1 條線。圈它旁邊的哪一格，線才會貼到它？', observe: [[0, 2]] };
    }
    if (coachLv === 1) {
      const badge = '第 1 話';
      if (res.solved) return { badge, msg: '六張符紙都蓋章了。按「結界發動」，收服提燈小僧！', ...castMsg };
      if (coachSub === 0) return { badge, msg: '正式上工！我跟紙貓身上有「避」字，一定留在紅線外面。', observe: activeLevel.cats, next: '下一步' };
      const n = cnt(2, 2);
      if (!on(2, 2)) return { badge, msg: `這張 2 的四邊要有 2 條線，現在 ${n} 條。先把它圈進來。`, rings: [[2, 2]] };
      const gap = [[1, 2], [2, 1]].filter(([r, c]) => !on(r, c));
      if (!res.singleLoop) return { badge, msg: '紅線變成兩塊了。結界只能有一塊，把中間的格子圈進來連起來。', rings: gap };
      if (gap.length) return { badge, msg: `連成一塊了！這張 2 現在 ${n} 條，還多 1 條。再圈一格，讓它少一條。`, rings: gap };
      return { badge, msg: '還有符紙沒蓋章，多圈的格子點一下就能取消。看符紙下面的小點：空心是還缺線，紅色是太多。' };
    }
    if (coachLv === 2) {
      const badge = '第 2 話';
      if (res.solved) return { badge, msg: '全部蓋章了，你自己推出來的。按「結界發動」！', ...castMsg };
      if (coachSub === 0) return { badge, msg: '先找 0 下手。0 的四邊都不能有線，所以框起來的這一片全都不圈。', observe: [[0, 2], [1, 2], [1, 3], [0, 3], [2, 3], [2, 2]], next: '下一步' };
      if (coachSub === 1) return { badge, msg: '怕忘記的話，在不圈的格子連點兩下，會留一個圓圈記號。不做記號也能過關。', next: '下一步' };
      if (!on(0, 0)) return { badge, msg: '再看左上角的 3。不圈它的話，最多只有 2 條線，湊不滿 3，所以它一定要圈。', rings: [[0, 0]] };
      if (!on(3, 3)) return { badge, msg: '右下角的 3 也在角落，同樣的道理。', rings: [[3, 3]] };
      return { badge, msg: '剩下的看符紙下面的小點：空心是還缺線，紅色是太多。最後把全部連成一塊。' };
    }
    if (tipQueue.length) return { badge: '墨丸', next: '知道了', ...tipState(tipQueue[0]), tip: true };
    return null;
  }

  function updateCoachUI(evalRes) {
    const st = coachState(evalRes);
    const spot = st && st.spot;
    tutorialCoach.classList.toggle('hidden', !st);
    appShell.classList.toggle('has-coach', !!st);
    castBtn.classList.toggle('tut-spotlight', spot === 'cast');
    hintBtn.classList.toggle('tut-spotlight', spot === 'hint');
    yokaiRuleBar.classList.toggle('tut-spotlight', spot === 'rule');
    nightTeam.classList.toggle('tut-spotlight', spot === 'team');
    if (!st) return null;
    tutStepBadge.textContent = st.badge;
    if (tutMsg.dataset.zh !== st.msg) {
      tutMsg.dataset.zh = st.msg;
      tutMsg.textContent = st.msg;
    }
    tutNextBtn.textContent = st.next || '';
    tutNextBtn.classList.toggle('hidden', !st.next);
    tutSkipBtn.classList.toggle('hidden', !!st.tip);
    return st;
  }

  function drillGoalMet() {
    const goal = activeLevel.goal;
    return !goal || grid[goal[0]][goal[1]] === 1;
  }

  /** 練習關按下「結界發動」：做對就換下一題，沒做對只提醒，不算失誤 */
  function castDrill(res) {
    if (!res.solved || !drillGoalMet()) {
      Audio.playError();
      showHintToast(res.solved ? '先把發光的格子圈進來。' : res.failReason);
      return;
    }
    Audio.playSafe();
    window.GameReport?.end(true);
    drillIdx += 1;
    loadLevel(0);
  }

  /** 過關：這一話的帶路與新機關介紹不再出現 */
  function finishCoach() {
    if (coachLv === 1) setFlag(TUTORIAL_SEEN_KEY);
    if (coachLv === 2) setFlag(COACH2_SEEN_KEY);
    coachLv = 0;
    while (tipQueue.length) dismissTip();
  }

  function dismissTip() {
    const known = loadTips();
    known.add(tipQueue.shift());
    coachSub = 0;
    try { localStorage.setItem(TIPS_SEEN_KEY, JSON.stringify([...known])); } catch {}
  }

  tutNextBtn.addEventListener('click', () => {
    const moreTip = tipQueue[0] === 'torii' && coachSub === 0;
    if (!isDrill() && !coachLv && tipQueue.length && !moreTip) dismissTip();
    else coachSub += 1;
    renderBoard();
  });
  tutSkipBtn.addEventListener('click', () => {
    setFlag(TUTORIAL_SEEN_KEY);
    setFlag(COACH2_SEEN_KEY);
    if (isDrill()) {
      loadLevel(0);
      return;
    }
    coachLv = 0;
    renderBoard();
  });
  replayTutorialBtn.addEventListener('click', () => {
    rulesOverlay.classList.remove('open');
    try { localStorage.removeItem(TUTORIAL_SEEN_KEY); } catch {}
    setHomeCoachDue();
    drillIdx = 0;
    showGame(0, 'story');
  });

  // Explicit Cast Button
  castBtn.addEventListener('click', () => {
    if (isWon) return;
    Audio.ensureContext();
    const res = evaluateBoard();
    if (isDrill()) {
      castDrill(res);
      return;
    }
    if (res.solved) {
      consecutiveCastFails = 0;
      finishCoach();
      triggerVictory();
      return;
    }

    consecutiveCastFails++;

    // 紅線還沒閉合時發動不扣分也不扣靈火
    if (!res.hasEdges || !res.singleLoop) {
      Audio.playError();
      triggerHaptic([28, 30, 28]);
      setSumimaruMood('shock', 850, 'board');
      showHintToast(res.failReason, isEndlessMode);
      return;
    }

    Audio.playError();
    triggerHaptic([28, 30, 28]);
    errorFlashCells = res.badCells;
    renderBoard();
    setSumimaruMood('shock', 850, 'board');

    boardWrap.classList.remove('shake');
    void boardWrap.offsetWidth;
    boardWrap.classList.add('shake');

    // 身代紙人替你受這一下：錯的地方照樣閃給你看，但不算失誤、不扣靈火
    if (katashiroOn) {
      katashiroOn = false;
      meta.items.katashiro = Math.max(0, (meta.items.katashiro || 0) - 1);
      saveMeta();
      updateItemBtn();
      if (isEndlessMode) showHintToast(`紙人擋下了：${res.failReason}不算失誤。`, true);
      else showHintToast(`身代紙人碎了，替你擋下這一次：「${res.failReason}」（不算失誤）`);
      return;
    }

    if (!isEndlessMode) missCount++;
    if (!currentMode() && !clearedSet.has(LEVELS[currentLevelIdx].id)) window.KekkaiMoveIn?.miss(LEVELS[currentLevelIdx].id);
    recordDailyTally();

    if (isEndlessMode) {
      const out = Night.castFail(endlessRun);
      missCount = endlessRun.night.miss;
      spiritPower = endlessRun.spirit;
      updateSpiritPowerUI();
      if (out.kind === 'dead') {
        meta.endless.fuStat.fail = (meta.endless.fuStat.fail || 0) + 1;
        hideHintToast(); // 上一次「靈火還剩 1 盞」的泡泡別留在後面
        updateFailOverlayText();
        failOverlay.classList.add('open');
        showFailTails();
      } else if (out.kind === 'guard') showHintToast(`搭檔擋下了：${res.failReason}不算失誤。`, true);
      else if (out.kind === 'free') showHintToast(`試印：${res.failReason}不扣靈火。`, true);
      else if (out.kind === 'saved') showHintToast(`借命：${res.failReason}留住最後 1 盞靈火。`, true);
      else showHintToast(`墨丸：「${res.failReason}剩 ${spiritPower} 盞靈火。」`, true);
      endlessRun.night.grid = grid.map((r) => r.join('')).join('/');
      saveMeta();
    } else {
      showHintToast(`墨丸：「${res.failReason}」`);
    }
    if (consecutiveCastFails >= 2 && !isDrill() && !isBlindCast()) {
      setTimeout(() => {
        if (!isWon && !appShell.classList.contains('hidden')) {
          showHintToast('墨丸：「別急，點一下『指路』讓本貓幫你找突破口！」');
        }
      }, 2400);
    }
    if (missCount >= 2 && !coachLv && catDialogueBar && catDialogueText) {
      const comfort = [
        '「喂……別急著亂畫啦。先找 0，它旁邊的格子都不用圈。」',
        isBlindCast()
          ? '「連錯兩次了吧？數過的符紙用『記號』劃掉，就不會漏。」'
          : '「連錯兩次了吧？看符紙下面的小點：空的是還缺線，紅的是太多。」',
        '「卡住的話就用『天眼通』嘛，本貓才不會笑你。」'
      ];
      catDialogueText.textContent = catSpeech(comfort[(missCount - 2) % comfort.length]);
      catDialogueBar.classList.remove('hidden', 'collapsed');
    }
  });

  retryFailBtn.addEventListener('click', () => {
    if (keepsBoardOnBacklash()) {
      // 保留已佈下的陣，只恢復靈火
      spiritPower = getMaxSpiritPower();
      errorFlashCells.clear();
      failOverlay.classList.remove('open');
      updateSpiritPowerUI();
      renderBoard();
      return;
    }
    if (isEndlessMode) {
      // 夜巡：靈火耗盡即本輪結束，回到出發面板重新選出發點
      failOverlay.classList.remove('open');
      settleNight();
      openNightPanel();
      return;
    }
    loadLevel(currentLevelIdx, currentMode());
  });

  const failDesc = failOverlay.querySelector('.fail-desc');
  const FAIL_DESC_DEFAULT = failDesc ? failDesc.textContent : '';
  const failBadge = failOverlay.querySelector('.fail-badge');
  const FAIL_BADGE_DEFAULT = failBadge ? failBadge.textContent : '';
  const failTitle = failOverlay.querySelector('.fail-title');
  const FAIL_TITLE_DEFAULT = failTitle ? failTitle.textContent : '';
  const failKeep = document.getElementById('failKeep');
  const failUnlock = document.getElementById('failUnlock');
  const reviveBtn = document.getElementById('reviveBtn');
  function canRevive() {
    return isEndlessMode && !endlessRun.reviveUsed && (meta.items.revive || 0) > 0;
  }
  if (reviveBtn) {
    reviveBtn.addEventListener('click', () => {
      if (!canRevive()) return;
      meta.items.revive -= 1;
      Night.revive(endlessRun);
      saveMeta();
      spiritPower = endlessRun.spirit;
      errorFlashCells.clear();
      failOverlay.classList.remove('open');
      updateSpiritPowerUI();
      renderBoard();
      showHintToast('墨丸：「續命符燒掉了。這一趟再輸，就真的要從頭來了。」');
    });
  }
  const adReviveBtn = document.getElementById('adReviveBtn');
  // 沒有續命符時，可以看一段廣告續命（和續命符共用「每次挑戰一次」）
  function canAdRevive() {
    return isEndlessMode && !endlessRun.reviveUsed && !(meta.items.revive > 0);
  }
  if (adReviveBtn) {
    adReviveBtn.addEventListener('click', () => {
      if (!canAdRevive()) return;
      watchAd('revive').then((ok) => {
        if (!ok || !canAdRevive()) return;
        Night.revive(endlessRun);
        saveMeta();
        spiritPower = endlessRun.spirit;
        errorFlashCells.clear();
        failOverlay.classList.remove('open');
        updateSpiritPowerUI();
        renderBoard();
        showHintToast('墨丸：「靈火借到了。這一趟再輸，就真的要從頭來了。」');
      });
    });
  }
  function updateFailOverlayText() {
    if (adReviveBtn) {
      adReviveBtn.classList.toggle('hidden', !canAdRevive());
      adReviveBtn.textContent = hasNoAds() ? '借靈火續命（每次挑戰一次）' : '看廣告續命（每次挑戰一次）';
    }
    if (reviveBtn) {
      reviveBtn.classList.toggle('hidden', !canRevive());
      reviveBtn.textContent = `燒一張續命符（剩 ${meta.items.revive || 0}）`;
    }
    const nightRun = isEndlessMode && !keepsBoardOnBacklash();
    failKeep.classList.toggle('hidden', !nightRun);
    failUnlock.classList.toggle('hidden', !(nightRun && endlessRun.unlocked));
    if (nightRun) {
      const st = endlessRun.stage;
      failBadge.textContent = '靈火燒盡・夜巡中斷';
      failTitle.textContent = `第 ${st} 夜 中斷`;
      if (failDesc) failDesc.textContent = canRevive() || canAdRevive() ? '現在續命，還能接著封這一夜。' : '墨丸把你拖回事務所了。';
      const row = (a, b, gold) => `<div><span>${a}</span>${gold ? `<b>${b}</b>` : `<span>${b}</span>`}</div>`;
      // 是 0 的就不列：第一夜就倒，看到三個 0 只是白難過
      failKeep.innerHTML = [
        ...(endlessRun.pot ? [row('袋裡的勾玉', String(endlessRun.pot)), row('帶得回來', `+${Night.keptPot(endlessRun)}`, true)] : []),
        ...(meta.endless.best ? [row('最高紀錄', `第 ${meta.endless.best} 夜`)] : [])
      ].join('');
      failKeep.classList.toggle('hidden', !failKeep.innerHTML);
      if (endlessRun.unlocked) {
        document.getElementById('failUnlockNo').textContent = `第${endlessRun.unlocked}夜`;
        document.getElementById('failUnlockText').textContent = `下次可以直接從第 ${endlessRun.unlocked} 夜出發。`;
      }
      retryFailBtn.textContent = '回到夜巡選出發點';
      return;
    }
    if (failBadge) failBadge.textContent = FAIL_BADGE_DEFAULT;
    if (failTitle) failTitle.textContent = FAIL_TITLE_DEFAULT;
    if (failDesc) failDesc.textContent = FAIL_DESC_DEFAULT;
    retryFailBtn.textContent = keepsBoardOnBacklash() ? '補滿靈火，繼續佈陣' : '補滿靈火，重新佈陣';
  }

  // 天眼通：每關有限次免費，之後消耗勾玉；使用後失去「無傷封印」獎勵
  function updateHintButton() {
    const freeLeft = Math.max(0, getFreeHints() - hintsUsed);
    if (isEndlessMode && endlessRun.night.odd === 'blind') {
      hintBtn.innerHTML = '天眼通<br /><small>蒙眼夜</small>';
      return;
    }
    hintBtn.innerHTML = freeLeft > 0
      ? (freeLeft > 50 ? '天眼通<br /><small>免費</small>' : `天眼通<br /><small>免費 ${freeLeft}</small>`)
      : (meta.magatama >= HINT_COST ? `天眼通<br /><small>${magatamaHtml(HINT_COST, 'sm')}</small>` : (hasNoAds() ? '天眼通<br /><small>免廣告</small>' : '天眼通<br /><small>看廣告</small>'));
  }

  // 天眼通：先改正標錯的格子；再從玩家目前標對的格子出發，用推理器找「現在推得出來」的那一格，
  // 圈內圈外都可能，並說明是哪條規則逼出來的。推理做完才補妖怪本體這類一看就知道的格子。
  function findHintCandidate(lvl) {
    const given = [];
    for (let r = 0; r < lvl.rows; r++) {
      const row = [];
      for (let c = 0; c < lvl.cols; c++) {
        const want = lvl.solution[r][c] === 1 ? 1 : 2;
        const cur = grid[r][c];
        if (cur !== 0 && cur !== want) {
          return { r, c, want, reason: '天眼通看穿：這格標錯了，已為你改正。' };
        }
        row.push(cur === 1 ? 1 : (cur === 2 ? 0 : -1));
      }
      given.push(row);
    }
    // 妖怪本體這類開局就確定的圈內格：不值得花一次天眼通，每次都順手補上
    const alsoSeal = [];
    let pre = null;
    try {
      pre = Solver.presetGrid(lvl);
    } catch (e) {
      pre = null;
    }
    if (Array.isArray(pre) && pre.length === lvl.rows) {
      for (let r = 0; r < lvl.rows; r++) {
        for (let c = 0; c < lvl.cols; c++) {
          if (pre[r][c] === 1 && grid[r][c] === 0 && lvl.solution[r][c] === 1) alsoSeal.push([r, c]);
        }
      }
    }
    // 過關只需要塗對圈內格：一路往下推，途中推出的圈外格順手標成安全，直到推出一格圈內才算一次天眼通
    const alsoSafe = [];
    let firstOut = null;
    for (let guard = 0; guard < lvl.rows * lvl.cols; guard++) {
      let step = null;
      try {
        step = Solver.nextStep(lvl, given);
      } catch (e) {
        step = null;
      }
      if (!step || step.r === undefined || step.contradiction) break;
      // 推理器理論上不會錯；萬一和正解不同就退回舊方法
      if ((lvl.solution[step.r][step.c] === 1 ? 1 : 0) !== step.value) break;
      if (step.value === 1) {
        return { r: step.r, c: step.c, want: 1, alsoSafe, alsoSeal, reason: hintReason(step), look: hintLook(step) };
      }
      if (!firstOut) firstOut = step;
      alsoSafe.push([step.r, step.c]);
      given[step.r][step.c] = 0;
    }
    // 推理都做完了：剩下的只有開局就確定的格子，一次全部補上
    if (alsoSeal.length) {
      const [r, c] = alsoSeal[0];
      return { r, c, want: 1, alsoSafe, alsoSeal, reason: '天眼通：妖怪本身和妖術指定的格子一定在圈內，已全部幫你圈好。' };
    }
    const fb = findFallbackHint(lvl);
    if (fb) return { ...fb, alsoSafe };
    // 圈內格都塗好了，只剩圈外可推：至少給一格圈外
    if (firstOut) return { r: firstOut.r, c: firstOut.c, want: 2, alsoSafe: [], reason: hintReason(firstOut), look: hintLook(firstOut) };
    return null;
  }

  /** 提示講到的那張符紙（不是被填的那格時才要另外框） */
  function hintLook(step) {
    const cs = step.cause || {};
    return cs.type === 'clue' && (cs.r !== step.r || cs.c !== step.c) ? [cs.r, cs.c] : null;
  }

  /** 把推理器回報的原因寫成一句話 */
  function hintReason(step) {
    const act = step.value === 1 ? '要圈' : '不能圈'; // 這格該怎麼辦
    const other = step.assumed === 1 ? '圈了' : '沒圈'; // 反過來做會怎樣
    const cs = step.cause || {};
    switch (cs.type) {
      case 'clue': {
        const self = cs.r === step.r && cs.c === step.c;
        if (cs.liar) {
          return self
            ? `天眼通：這張狐面符寫 ${cs.val}，代表不能剛好 ${cs.val} 條。它自己這格${other}，就會剛好 ${cs.val} 條，所以${act}。`
            : `天眼通：看框起來的狐面符 ${cs.val}，它不能剛好 ${cs.val} 條。發亮這格${other}，就會剛好 ${cs.val} 條，所以${act}。`;
        }
        return self
          ? `天眼通：這張 ${cs.val} 自己這格${other}的話，紅線不可能剛好 ${cs.val} 條，所以${act}。`
          : `天眼通：看框起來的 ${cs.val}。發亮這格${other}的話，它的紅線不可能剛好 ${cs.val} 條，所以${act}。`;
      }
      case 'rule': {
        const y = YOKAI_BY_ID[cs.yokai];
        const who = y ? y.name : '妖怪';
        return `天眼通：看${who}的妖術「${cs.rule}」。發亮這格${other}就違反了，所以${act}。`;
      }
      case 'torii':
        return `天眼通：鳥居那條邊一定要有紅線，所以發亮這格${act}。`;
      case 'water':
        return `天眼通：水流那條邊不能有紅線，所以發亮這格${act}。`;
      case 'link':
        return cs.same
          ? `天眼通：紅繩綁住的兩格要圈就一起圈，所以發亮這格${act}。`
          : `天眼通：斷掉的紅繩兩頭，一個圈、一個不圈，所以發亮這格${act}。`;
      case 'pinch':
        return `天眼通：圈起來的格子不能只有角碰到角，所以發亮這格${act}。`;
      case 'loop':
        return `天眼通：圈起來的格子要連成一塊、中間不能有洞，所以發亮這格${act}。`;
      case 'chain':
        return `天眼通：先假設發亮這格${other}，往下推幾步就會矛盾，所以${act}。`;
      default:
        return `天眼通：發亮這格${act}。`;
    }
  }

  /** 推理都做完後的補位：玩家還沒標、但推理器早就知道的格子（妖怪本體、墨丸等） */
  function findFallbackHint(lvl) {
    const spiritSet = new Set((lvl.spirits || []).map(([r, c]) => `${r},${c}`));
    const catSet = new Set((lvl.cats || []).map(([r, c]) => `${r},${c}`));
    const clueSet = new Set((lvl.clues || []).map((cl) => `${cl.r},${cl.c}`));
    const nbrs4 = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
      .filter(([nr, nc]) => nr >= 0 && nr < lvl.rows && nc >= 0 && nc < lvl.cols);
    // 緊貼玩家已塗的封印格：提示這種格子，玩家能直接把結界往外接
    const touchesSealed = (r, c) => nbrs4(r, c).filter(([nr, nc]) => grid[nr][nc] === 1).length;
    const nearClue = (r, c) => clueSet.has(`${r},${c}`) || nbrs4(r, c).some(([nr, nc]) => clueSet.has(`${nr},${nc}`));

    let best = null;
    for (let r = 0; r < lvl.rows; r++) {
      for (let c = 0; c < lvl.cols; c++) {
        const want = lvl.solution[r][c] === 1 ? 1 : 2;
        const cur = grid[r][c];
        if (cur === want) continue;
        // 安全區不必標也能過關：沒塗的安全格不浪費天眼通
        if (cur === 0 && want === 2) continue;

        const trivial = spiritSet.has(`${r},${c}`) || isInsideYokai(lvl, r, c) || catSet.has(`${r},${c}`);
        let priority;
        let reason;
        if (cur !== 0) {
          // 已標記卻標錯：最需要修正
          priority = 1;
          reason = '天眼通看穿：這格標錯了，已為你改正。';
        } else if (trivial) {
          // 妖怪／墨丸本身的格子玩家自己就知道，最後才給
          priority = 4;
          const firstCat = (lvl.cats || [])[0];
          const isSumimaru = firstCat && firstCat[0] === r && firstCat[1] === c;
          reason = catSet.has(`${r},${c}`)
            ? (isSumimaru ? '式神墨丸（避）不可被封入結界，這格在圈外。' : '墨丸的貓形式神（避）不可被封入結界，這格在圈外。')
            : '妖怪必須被完整包在紅線內，這格在圈內。';
        } else {
          // 先接著玩家已塗的格子往外延伸，其次靠近數字的格子
          const touch = touchesSealed(r, c);
          priority = touch ? 2 - touch * 0.1 : (nearClue(r, c) ? 3 : 3.5);
          reason = '天眼通看穿：這格在圈內。';
        }
        if (!best || priority < best.priority) {
          best = { r, c, want, priority, reason };
        }
      }
    }
    return best;
  }

  hintBtn.addEventListener('click', () => {
    if (isWon) return;
    markBoardProgress();
    if (isEndlessMode && endlessRun.night.odd === 'blind') {
      showHintToast('蒙眼夜：今晚用不了天眼通。');
      return;
    }
    const lvl = activeLevel;
    const pick = findHintCandidate(lvl);

    if (!pick) {
      showHintToast('天眼通：所有格子皆已正確，請點擊「結界發動」印章完成淨化！');
      return;
    }

    const isFree = hintsUsed < getFreeHints();
    if (!isFree) {
      if (meta.magatama < HINT_COST) {
        // 勾玉不夠：改看一段廣告換這次天眼通
        watchAd('hint').then((ok) => {
          if (!ok || isWon) return;
          const again = findHintCandidate(activeLevel);
          if (again) applyHint(again, hasNoAds() ? `${again.reason}（永久執照：不用看廣告）` : `${again.reason}（看廣告換來的天眼通）`);
        });
        return;
      }
      meta.magatama -= HINT_COST;
      saveMeta();
    }
    applyHint(pick, isFree ? pick.reason : `${pick.reason}（消耗勾玉 ${HINT_COST}，剩 ${meta.magatama}）`);
  });

  setInterval(() => {
    if (document.hidden || appShell.classList.contains('hidden')) return;
    if (isWon || isDrill() || appearCardActive || stuckNudged) return;
    if (document.querySelector('.overlay.open')) return;
    if (Date.now() - lastProgressAt >= 75000) {
      stuckNudged = true;
      if (hintBtn) hintBtn.classList.add('stuck-glow');
      showHintToast('墨丸：「卡住了嗎？試著從角落或 0／3 的符紙看起，或點一下『天眼通』！」');
    }
  }, 15000);

  function applyHint(pick, msg) {
    hintsUsed++;
    if (isEndlessMode) endlessRun.night.hints = hintsUsed;
    recordDailyTally();
    errorFlashCells.clear();
    grid[pick.r][pick.c] = pick.want;
    const extra = (pick.alsoSafe || []).filter(([r, c]) => grid[r][c] === 0);
    extra.forEach(([r, c]) => { grid[r][c] = 2; });
    const seals = (pick.alsoSeal || []).filter(([r, c]) => grid[r][c] === 0);
    seals.forEach(([r, c]) => { grid[r][c] = 1; });
    let full = msg;
    if (seals.length && extra.length) full = `${msg}（妖怪本身等必圈的 ${seals.length} 格、推理途中的 ${extra.length} 格圈外也一起標好了）`;
    else if (seals.length) full = `${msg}（妖怪本身等必圈的 ${seals.length} 格也一起圈好了）`;
    else if (extra.length) full = `${msg}（推理途中的 ${extra.length} 格圈外也一起標好了）`;
    Audio.playHint();
    showHintToast(full);
    updateHintButton();
    renderBoard({ r: pick.r, c: pick.c }, null, pick.look);
    saveNightBoard();
  }

  /** 播激勵廣告；期間暫停背景音樂。回傳 Promise<boolean>（true＝看完） */
  let adPlaying = false;
  function hasNoAds() {
    return !!(meta.perks && meta.perks.noAds);
  }
  function watchAd(reason) {
    if (hasNoAds()) return Promise.resolve(true);
    if (adPlaying || !Platform) return Promise.resolve(false);
    adPlaying = true;
    const wasMuted = Audio.isMuted();
    Audio.setMuted(true);
    return Platform.showRewardedAd(reason)
      .catch(() => false)
      .then((ok) => {
        adPlaying = false;
        Audio.setMuted(wasMuted);
        if (!ok) showHintToast('廣告沒有播完，這次不算。');
        return ok;
      });
  }

  /** clearCast：會碰到「結界發動」（結案後是整條結算紙）就往上移 */
  function showHintToast(msg, clearCast) {
    const finalMsg = personalizeCatText(msg);
    const useGlobal = appShell.classList.contains('hidden') || !!document.querySelector('.overlay.open');
    const target = (useGlobal && globalToast) ? globalToast : hintToast;
    const other = target === globalToast ? hintToast : globalToast;
    if (other) other.classList.remove('visible');
    if (target) {
      // 墨丸的話：泡泡後面探出牠的頭；系統提示維持和紙條
      const byCat = /^墨丸：|^「[^「」]*」$/.test(finalMsg);
      target.classList.toggle('is-cat', byCat);
      // clearCast 等一下要量高度，先翻好再放（平常是放進畫面後才翻）
      target.textContent = byCat ? catSpeech(finalMsg) : (clearCast && window.KekkaiI18n?.tr(finalMsg)) || finalMsg;
      target.classList.add('visible');
      target.style.marginTop = '';
      if (clearCast && target === hintToast) {
        const over = hintToast.parentElement.getBoundingClientRect().top + hintToast.offsetTop + hintToast.offsetHeight + 2 - (isWon ? victoryToolbar : castBtn).getBoundingClientRect().top;
        if (over > 0) hintToast.style.marginTop = `${-Math.ceil(over)}px`;
      }
    }
    if (hintTimer) clearTimeout(hintTimer);
    // 天眼通的說明比較長：字多就留久一點
    hintTimer = setTimeout(() => {
      if (hintToast) hintToast.classList.remove('visible');
      if (globalToast) globalToast.classList.remove('visible');
    }, Math.max(3800, finalMsg.length * 140));
  }

  function hideHintToast() {
    if (hintToast) hintToast.classList.remove('visible');
    if (globalToast) globalToast.classList.remove('visible');
    if (hintTimer) clearTimeout(hintTimer);
  }

  // Non-blocking Victory Sequence + Magatama Rewards
  function triggerVictory() {
    isWon = true;
    window.GameReport?.end(true, hintsUsed ? `提示 ${hintsUsed}` : '');
    if (!currentMode()) preloadYokai(LEVELS[currentLevelIdx + 1]);
    clearBoardDraft(true);
    triggerHaptic([18, 35, 28]);
    if (Platform) {
      Platform.gameplayStop();
      Platform.happytime();
    }
    errorFlashCells.clear();
    const lvl = activeLevel;
    const today = getTodayKey();
    const flawless = missCount === 0 && hintsUsed === 0;
    const flawlessBonus = FLAWLESS_BONUS + 25 * (meta.shrine.stele || 0);

    // 勾玉獎勵：章節關首次通關 100、重玩 10；每日急件當天首次 100＋朱印×50（150～250）、再玩不給。
    // 無傷獎勵只給一次：主線每一話第一次無傷、圖鑑委託那隻妖怪第一次拿到金印。
    let base = 0;
    let firstStoryClear = false; // 主線第一次結案
    let dailyBonus = false;
    let dailySeals = 0;
    let redoResult = null;
    let endlessRecord = false;
    let endlessLamp = null;
    let nightRes = null;
    if (isEndlessMode) {
      // 夜巡：報酬先進袋子，點燈收工或天亮才真的到手（規則在 night.js）
      const e = meta.endless;
      const st = endlessRun.stage;
      if (st > (e.best || 0)) {
        e.best = st;
        endlessRecord = true;
      }
      const paid = todayPaid();
      const fuBefore = Night.FU.filter((f) => Night.fuUnlocked(f, nightStats())).map((f) => f.id);
      nightRes = Night.clearNight(endlessRun, lvl, !!paid[st - 1], Night.phaseOf(st) === 2 && flawless ? flawlessBonus : 0);
      base = nightRes.pay;
      if (!endlessRun.overtime && st <= DAWN_NIGHT) paid[st - 1] = 1;
      for (const [k, v] of Object.entries(nightRes.stats)) e.fuStat[k] = (e.fuStat[k] || 0) + v;
      e.fuSeen = [...new Set([...(e.fuSeen || []), ...endlessRun.fu])];
      const li = nightRes.lamp;
      if (li >= 0) {
        if (endlessRun.partner) e.partnerLamps[endlessRun.partner.id] = (e.partnerLamps[endlessRun.partner.id] || 0) + 1;
        const prevLamps = e.lamps || 0;
        if (li + 1 > prevLamps) {
          e.lamps = li + 1;
          // 新開放的出發點：點亮壱之燈開第 4 夜、弐之燈開第 7 夜
          const opened = Math.min(li + 1, 2);
          if (opened > prevLamps) endlessRun.unlocked = NIGHT_LAMPS[opened - 1] + 1;
        }
        endlessLamp = { idx: li, newThread: false, prize: 0, opened: 0, banked: 0 };
        if (st === DAWN_NIGHT) {
          e.dawns = (e.dawns || 0) + 1;
          const tier = endlessRun.tier;
          // 難度階梯：從第 1 夜一路走到天亮才算
          if (endlessRun.start === 1 && !e.tierDawn.includes(tier)) {
            e.tierDawn.push(tier);
            endlessLamp.prize = Night.TIERS[tier - 1].prize;
            if (tier < 5 && (e.tier || 1) <= tier) {
              e.tier = tier + 1;
              e.lastTier = tier + 1;
              endlessLamp.opened = tier + 1;
            }
          }
          if (!meta.look.owned.includes('akebono')) {
            meta.look.owned.push('akebono');
            endlessLamp.newThread = true;
          }
        }
      }
      nightRes.newFu = Night.FU.filter((f) => Night.fuUnlocked(f, nightStats()) && !fuBefore.includes(f.id));
    } else if (isDailyMode) {
      // 每日題的 id 不寫進 clearedSet，避免汙染章節進度
      if (meta.daily.lastDate !== today) {
        const continued = meta.daily.lastDate === Daily.previousDateKey(today);
        meta.daily.streak = continued ? (meta.daily.streak || 0) + 1 : 1;
        meta.daily.lastDate = today;
        dailySeals = dailySealsFor(missCount, hintsUsed);
        meta.daily.seals = dailySeals;
        meta.daily.sealTotal = (meta.daily.sealTotal || 0) + dailySeals;
        if (dailySeals === 3) meta.daily.perfectDays = (meta.daily.perfectDays || 0) + 1;
        meta.daily.history[today] = dailySeals;
        meta.daily.tally = null;
        base = 100 + 50 * dailySeals;
        dailyBonus = true;
      } else if (redoActive()) {
        // 重蓋：只有比原本好才換掉，不再給勾玉
        const before = meta.daily.seals || 0;
        const after = dailySealsFor(missCount, hintsUsed);
        redoResult = { before, after };
        if (after > before) {
          meta.daily.seals = after;
          meta.daily.sealTotal = (meta.daily.sealTotal || 0) + (after - before);
          if (after === 3) meta.daily.perfectDays = (meta.daily.perfectDays || 0) + 1;
          meta.daily.history[today] = after;
        }
        meta.daily.redo = null;
      }
    } else if (isCatalogMode) {
      const sealedBefore = getSealedYokaiIds();
      const isFirstSeal = catalogYokaiId && !sealedBefore.has(catalogYokaiId);
      base = isFirstSeal ? 80 : 15;
    } else {
      const isFirstClear = !clearedSet.has(lvl.id);
      firstStoryClear = isFirstClear;
      clearedSet.add(lvl.id);
      saveCleared();
      window.KekkaiMoveIn?.sealed(lvl.id);
      base = isFirstClear ? 100 : 10;
    }
    // 每日急件的 3 枚朱印已經代表無傷，不另加無傷獎勵
    const gotFlawless = flawless && !isDailyMode && !isEndlessMode;
    const flawlessPaid = isCatalogMode ? getFlawlessYokaiIds().has(catalogYokaiId) : meta.flawless.includes(lvl.id);
    if (gotFlawless && !flawlessPaid) base += flawlessBonus;
    // 墨丸零食加持：過關勾玉 +30% 並消耗一次加持
    const catBuff = meta.cat && meta.cat.buff;
    let snackBonus = 0;
    if (catBuff && catBuff.left > 0) {
      if ((catBuff.type === 'magaBonus' || catBuff.type === 'double') && base > 0) {
        snackBonus = Math.round(base * 0.3);
        base += snackBonus;
      }
      catBuff.left -= 1;
      if (catBuff.left <= 0) meta.cat.buff = null;
    }
    if (meta.omikuji && meta.omikuji.date === today && meta.omikuji.buff === 'magaBoost' && !meta.omikuji.used && base > 0) {
      base += Math.round(base * 0.25);
      meta.omikuji.used = true;
    }
    const earned = base;
    if (isEndlessMode) {
      endlessRun.pot += earned - nightRes.pay; // 墨丸零食的加成也放進袋子
      if (endlessRun.phase === 'dawn') {
        // 天亮：整袋到手，這一趟結束（要繼續逢魔時再接回來）
        endlessLamp.banked = endlessRun.pot;
        meta.magatama += endlessRun.pot + endlessLamp.prize;
        endlessRun.pot = 0;
        meta.endless.run = null;
      }
    } else meta.magatama += earned;
    if (firstStoryClear) addCatBond(CAT_BOND_CLEAR);
    else addCatBond(1, 'play');
    // 百鬼圖鑑的「已封印」與「無傷」印：任何模式封印都記錄進圖鑑
    if (!Array.isArray(meta.sealedYokai)) meta.sealedYokai = [];
    if (!Array.isArray(meta.flawlessYokai)) meta.flawlessYokai = [];
    const newYokai = Solver.yokaiViews(lvl).some((v) => !meta.sealedYokai.includes(v.yokai.id));
    const struggled = !flawless && (stageUndoCount >= 5 || missCount + hintsUsed >= 3 || Date.now() - stageStartAt > 180000);
    Solver.yokaiViews(lvl).forEach((v) => {
      if (!meta.sealedYokai.includes(v.yokai.id)) meta.sealedYokai.push(v.yokai.id);
      if (flawless && !meta.flawlessYokai.includes(v.yokai.id)) meta.flawlessYokai.push(v.yokai.id);
    });
    if (flawless && !isDailyMode && !isEndlessMode && !isCatalogMode && !meta.flawless.includes(lvl.id)) meta.flawless.push(lvl.id);
    lastStageMemory = {
      circledSumimaru: stageCircledSumimaru,
      flawless,
      fast: (Date.now() - stageStartAt) <= 30000,
      manyUndos: stageUndoCount >= 5,
      struggled,
      newYokai,
      nekomataPartner: !!(isEndlessMode && endlessRun && endlessRun.partner && endlessRun.partner.id === 'nekomata')
    };
    pendingHomeReact = { flawless, struggled, newYokai };
    saveMeta();

    document.body.classList.add('purified-mode');
    appShell.classList.add('purified');
    playToolbar.classList.add('hidden');
    victoryToolbar.classList.remove('hidden');

    const flawlessNote = gotFlawless ? '・一次封好' : '';
    if (isEndlessMode) {
      const st = endlessRun.stage;
      if (endlessRun.overtime) {
        victoryBannerText.textContent = endlessRecord
          ? `逢魔時・第 ${st} 夜結案・新紀錄`
          : `逢魔時・第 ${st} 夜結案（最高 第 ${meta.endless.best} 夜）`;
      } else {
        const top = nightRes.bonuses.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 2);
        victoryBannerText.innerHTML = `<span>袋裡 +${earned}</span>${top.map(([n, v]) => `<small><span>${n}</span> ${pct(v)}</small>`).join('')}`;
      }
      const news = nightRes.newFu.map((f) => `解開新夜符「${f.name}」`)
        .concat(nightRes.healed.map((n) => `${n}：靈火 +1`))
        .concat(nightRes.helper ? [`${yokaiName(nightRes.helper)}跟上來了，能幫一次忙。`] : []);
      if (news.length) setTimeout(() => { if (isWon && isEndlessMode) showHintToast(news[0], true); }, TRACE_MS + 300);
      spiritPower = endlessRun.spirit;
      updateSpiritPowerUI();
      updateNightStrip();
      if (endlessLamp) {
        const lampInfo = endlessLamp;
        clearTimeout(lampTimer);
        lampTimer = setTimeout(() => {
          if (!isEndlessMode || !isWon) return;
          if (lampInfo.idx === 2) showDawn(lampInfo);
          else showLampCard(lampInfo.idx);
        }, TRACE_MS + 900);
      }
    } else if (dailyBonus) {
      victoryBannerText.textContent = `每日急件達成・朱印 ${sealMarks(dailySeals)}・勾玉 +${earned}（連續 ${meta.daily.streak} 日）`;
    } else if (redoResult) {
      victoryBannerText.textContent = redoResult.after > redoResult.before
        ? `朱印重蓋成功・今日朱印 ${sealMarks(redoResult.after)}`
        : `這次沒有比較好・今日朱印維持 ${sealMarks(redoResult.before)}`;
    } else if (isDailyMode) {
      victoryBannerText.textContent = meta.daily.seals
        ? `再次封印・今日朱印 ${sealMarks(meta.daily.seals)}（只算第一次）`
        : '每日急件再次封印（今日獎勵已領取）';
    } else {
      victoryBannerText.textContent = `結界發動・委託結案${flawlessNote}（獲得勾玉 +${earned}）`;
    }
    nextInlineBtn.textContent = getNextLabel();
    victoryReplayBtn.classList.toggle('hidden', isEndlessMode); // 夜巡不重玩已經結案的夜
    if (shareDailyBtn) shareDailyBtn.classList.toggle('hidden', !isDailyMode);

    if (lvl.catWinLine && !isDailyMode && !isEndlessMode) {
      catDialogueText.textContent = catSpeech(lvl.catWinLine);
      catDialogueBar.classList.remove('hidden', 'collapsed');
    }

    hideYokaiAppear();
    renderBoard();
    setSumimaruMood('happy', 2600, 'board');
    Audio.playVictory();
    playVictoryTrace();
    clearTimeout(boardCatSayTimer);
    boardCatSayTimer = setTimeout(() => showBoardCatSay(lvl, flawless), TRACE_MS + 650);
    showSealLine(lvl);
    spawnVictoryParticles();
  }

  /** 依迴路頂點順序排出一條封閉路徑（SVG path d） */
  function loopPathD(adj) {
    const start = adj.keys().next().value;
    if (!start) return '';
    const pts = [start];
    let prev = null;
    let cur = start;
    for (let guard = 0; guard < adj.size + 2; guard++) {
      const nb = adj.get(cur);
      const nxt = nb[0] !== prev ? nb[0] : nb[1];
      if (nxt === start) break;
      pts.push(nxt);
      prev = cur;
      cur = nxt;
    }
    // 只保留轉角，讓路徑精簡
    const xy = pts.map((k) => {
      const [vr, vc] = k.split(',').map(Number);
      return [PAD + vc * CELL, PAD + vr * CELL];
    });
    return `M${xy.map((p) => p.join(',')).join(' L')} Z`;
  }

  const TRACE_MS = 1300;
  let stampTimer = null;
  let boardCatSayTimer = null;

  // 封印成功後，盤面上的墨丸本人冒一句話（跟下方對話列的關卡台詞分開，短短一句）
  const BOARD_CAT_WIN_LINES = {
    flawless: [
      '「一次就封好，乾淨俐落。」',
      '「零失誤？今晚的罐頭你請。」',
      '「漂亮，本貓連毛都沒亂。」',
      '「這手紅線，老宮司看了也會點頭。」'
    ],
    normal: [
      '「封住了。下次手別抖。」',
      '「呼……紅線差點勒到本貓。」',
      '「收工！記得先把本貓放出來。」',
      '「好啦，算你過關。」'
    ],
    shaky: [
      '「繞了好幾圈，總算封上了。」',
      '「本貓的心臟差點停掉……」',
      '「下次先想清楚再拉線啦。」'
    ]
  };

  function showBoardCatSay(lvl, flawless) {
    if (!isWon || activeLevel !== lvl) return;
    boardCatSay(lvl, pickOne(flawless ? BOARD_CAT_WIN_LINES.flawless
      : (missCount + hintsUsed >= 3 ? BOARD_CAT_WIN_LINES.shaky : BOARD_CAT_WIN_LINES.normal)));
  }

  /** 盤面上的墨丸頭上冒一句話 */
  function boardCatSay(lvl, text) {
    const first = (lvl.cats || [])[0];
    if (!first || !boardSvg.getScreenCTM) return;
    const ctm = boardSvg.getScreenCTM();
    if (!ctm) return;
    const pt = boardSvg.createSVGPoint();
    pt.x = PAD + first[1] * CELL + CELL / 2;
    pt.y = PAD + first[0] * CELL + 6;
    const sp = pt.matrixTransform(ctm);
    const wr = boardWrap.getBoundingClientRect();
    boardWrap.querySelectorAll('.board-cat-say').forEach((n) => n.remove());
    const el = document.createElement('div');
    el.className = 'board-cat-say';
    el.textContent = catSpeech(text);
    boardWrap.appendChild(el);
    // 泡泡尖角對準墨丸頭頂；左右夾在盤面內
    const bw = el.offsetWidth;
    const bh = el.offsetHeight;
    const cx = sp.x - wr.left;
    const left = Math.max(4, Math.min(wr.width - bw - 4, cx - bw / 2));
    let top = sp.y - wr.top - bh - 13;
    const below = top < 2;
    if (below) top = sp.y - wr.top + CELL * ctm.a * 0.8;
    el.style.left = `${left.toFixed(1)}px`;
    el.style.top = `${top.toFixed(1)}px`;
    el.style.setProperty('--tail-x', `${Math.max(36, Math.min(bw - 36, cx - left)).toFixed(1)}px`);
    el.classList.toggle('below', below);
    const catG = boardSvg.querySelector('.board-sumimaru');
    if (catG) {
      catG.classList.remove('is-talking');
      void catG.getBBox();
      catG.classList.add('is-talking');
    }
    boardCatSayTimer = setTimeout(() => el.classList.add('is-faded'), 3600);
  }

  /** 過關演出：金光沿紅線走一圈，走完後蓋上「封」印 */
  function playVictoryTrace() {
    const { adj } = evaluateBoard();
    const d = loopPathD(adj);
    if (!d) return;
    const trace = createSvgEl('path', { d, class: 'victory-trace', pathLength: 1 });
    trace.style.animationDuration = `${TRACE_MS}ms`;
    boardSvg.appendChild(trace);
    const spark = createSvgEl('circle', { r: 7, class: 'victory-spark' });
    const motion = createSvgEl('animateMotion', { dur: `${TRACE_MS}ms`, fill: 'freeze', path: d, begin: 'indefinite' });
    spark.appendChild(motion);
    boardSvg.appendChild(spark);
    if (motion.beginElement) motion.beginElement();

    clearTimeout(stampTimer);
    stampTimer = setTimeout(() => {
      spark.remove();
      showSealStamp();
    }, TRACE_MS);
  }

  function showSealStamp() {
    hideSealStamp(true);
    const lvl = activeLevel;
    const names = Solver.yokaiViews(lvl).map((v) => YOKAI_BY_ID[v.yokai.id]).filter(Boolean).map((y) => y.name);
    const st = getStampStyle();
    const el = document.createElement('div');
    el.className = `seal-stamp style-${st.id}`;
    el.innerHTML = `<span class="seal-stamp-main">${st.char}</span><span class="seal-stamp-sub">${names.length ? names.join('・') : '結案'}</span>`;
    boardWrap.appendChild(el);
    playSealFx(boardWrap, meta.look.fx);
    Audio.playStamp();
    boardWrap.classList.remove('stamp-hit');
    void boardWrap.offsetWidth;
    boardWrap.classList.add('stamp-hit');
  }

  /** 封印演出：在 host 裡放一層粒子（位置用固定公式算，不用亂數），播完自己移除 */
  function playSealFx(host, id) {
    host.querySelectorAll('.seal-fx').forEach((n) => n.remove());
    if (!id || id === 'fx_none') return;
    const box = document.createElement('div');
    box.className = `seal-fx ${id}`;
    if (id === 'fx_paw') {
      const paw = document.createElement('div');
      paw.className = 'seal-fx-paw';
      paw.innerHTML = `<svg viewBox="0 0 120 140" aria-hidden="true">
        <path d="M36,140 L34,74 Q32,52 44,44 Q60,34 76,44 Q88,52 86,74 L84,140 Z" fill="#1b1919" stroke="#0d0c0c" stroke-width="2"/>
        <ellipse cx="44" cy="40" rx="9" ry="12" transform="rotate(-14 44 40)" fill="#1b1919"/>
        <ellipse cx="60" cy="34" rx="9.5" ry="13" fill="#1b1919"/>
        <ellipse cx="76" cy="40" rx="9" ry="12" transform="rotate(14 76 40)" fill="#1b1919"/>
        <ellipse cx="31" cy="54" rx="7.5" ry="10.5" transform="rotate(-28 31 54)" fill="#1b1919"/>
        <ellipse cx="60" cy="64" rx="13" ry="10" fill="#d97f85"/>
        <circle cx="44" cy="41" r="4.3" fill="#d97f85"/>
        <circle cx="60" cy="35" r="4.6" fill="#d97f85"/>
        <circle cx="76" cy="41" r="4.3" fill="#d97f85"/>
        <circle cx="31" cy="54" r="3.6" fill="#d97f85"/>
      </svg>`;
      box.appendChild(paw);
    }
    const count = id === 'fx_sakura' ? 20 : (id === 'fx_paw' ? 14 : 18);
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.setProperty('--i', String(i));
      p.style.setProperty('--a', `${(i * 137.5) % 360}deg`);
      p.style.setProperty('--d', String(34 + ((i * 29) % 46)));
      p.style.setProperty('--x', `${(i * 61 + 7) % 100}%`);
      p.style.setProperty('--s', String(0.7 + ((i * 37) % 10) / 14));
      box.appendChild(p);
    }
    host.appendChild(box);
    setTimeout(() => box.remove(), 3200);
  }

  /** 被封印的妖怪說最後一句話 */
  function showSealLine(lvl) {
    const ys = Solver.yokaiViews(lvl).map((v) => YOKAI_BY_ID[v.yokai.id]).filter((y) => y && y.sealLine);
    if (!ys.length) return;
    const el = document.createElement('div');
    el.className = 'yokai-seal-line';
    el.innerHTML = ys.map((y) => `<div><span class="who">${y.name}</span>${y.sealLine}</div>`).join('');
    boardWrap.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  function hideSealStamp(keepCatSay = false) {
    clearTimeout(stampTimer);
    if (!keepCatSay) {
      clearTimeout(boardCatSayTimer);
      boardWrap.querySelectorAll('.board-cat-say').forEach((n) => n.remove());
    }
    boardWrap.querySelectorAll('.seal-stamp, .yokai-seal-line, .seal-fx').forEach((n) => n.remove());
    boardWrap.classList.remove('stamp-hit');
  }

  const LAST_IDX = LEVELS.length - 1;

  function getNextLabel() {
    if (isDailyMode) return '返回主頁';
    if (isCatalogMode) return '返回百鬼圖鑑';
    if (isEndlessMode) return endlessRun.phase === 'fu' ? '挑一張夜符' : endlessRun.phase === 'next' ? `前往第 ${endlessRun.stage + 1} 夜` : '看結算';
    return currentLevelIdx < LAST_IDX ? '下一話' : '終章';
  }

  const asSlides = (x) => (Array.isArray(x) ? x : x ? [x] : []);

  /** 卷末過場：idx 是剛完成的話數 */
  // 依卷別自動判斷：下一話換卷時播 ch{N}Epilogue；每卷第一話前播 ch{N}Prologue（若有）
  const CHAPTER_NEXT_LABEL = {
    2: '前往卷二', 3: '前往卷三', 4: '前往卷四', 5: '前往卷五', 6: '前往卷六',
    7: '前往卷七', 8: '前往卷八', 9: '前往卷九', 10: '前往卷十'
  };
  function chapterInterlude(idx) {
    const cur = LEVELS[idx];
    const nxt = LEVELS[idx + 1];
    if (!cur || !nxt || nxt.chapter === cur.chapter) return null;
    const data = STORY_DATA[`ch${cur.chapter}Epilogue`];
    if (!data) return null;
    return { slides: asSlides(data), next: CHAPTER_NEXT_LABEL[nxt.chapter] || '下一關' };
  }

  function loadStorySeen() {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORY_SEEN_KEY) || '[]'));
    } catch {
      return new Set();
    }
  }

  function markStorySeen(keys) {
    const seen = loadStorySeen();
    keys.forEach((k) => seen.add(k));
    try { localStorage.setItem(STORY_SEEN_KEY, JSON.stringify([...seen])); } catch {}
  }

  /** 章節序章：進入該章第一關前播放；每卷第 6 話前再播一段（ch{N}Mid），不會連玩十關都沒有劇情 */
  const CHAPTER_PROLOGUES = {};
  LEVELS.forEach((l, i) => {
    if (i > 0 && l.chapter !== LEVELS[i - 1].chapter && STORY_DATA[`ch${l.chapter}Prologue`]) CHAPTER_PROLOGUES[i] = `ch${l.chapter}Prologue`;
    if (i % 10 === 5 && STORY_DATA[`ch${l.chapter}Mid`]) CHAPTER_PROLOGUES[i] = `ch${l.chapter}Mid`;
  });

  function closeAllModals() {
    const ids = [
      'victoryOverlay', 'failOverlay', 'rulesOverlay', 'settingsOverlay', 'levelsOverlay',
      'shrineOverlay', 'stampOverlay', 'nightOverlay', 'nightHowOverlay',
      'partnerOverlay', 'fuBookOverlay', 'lampOverlay', 'dawnOverlay',
      'fuOverlay', 'forkOverlay', 'omikujiOverlay', 'catGiftOverlay', 'catDiaryOverlay'
    ];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('open');
    });
    if (typeof closeItemPop === 'function') closeItemPop();
    const audioPop = document.getElementById('stageAudioPop');
    if (audioPop) audioPop.classList.add('hidden');
    if (typeof setActivePopover === 'function') setActivePopover(null);
  }

  /**
   * 進入章節關卡：第一次進來（且還沒結案）會先播章節序章與這關的開場簡訊。
   */
  function enterStoryLevel(idx) {
    closeAllModals();
    const lvl = LEVELS[idx];
    const seen = loadStorySeen();
    const slides = [];
    const keys = [];
    const proKey = CHAPTER_PROLOGUES[idx];
    if (proKey && STORY_DATA[proKey] && !seen.has(proKey)) {
      slides.push(...asSlides(STORY_DATA[proKey]));
      keys.push(proKey);
    }
    const introKey = `intro-${lvl.id}`;
    if (lvl.intro && !clearedSet.has(lvl.id) && !seen.has(introKey)) {
      slides.push(...asSlides(lvl.intro));
      keys.push(introKey);
    }
    const go = () => showGame(idx, false);
    if (slides.length === 0) {
      go();
      return;
    }
    markStorySeen(keys);
    playStorySlides(slides, { chapter: lvl.chapter, skipLabel: '略過', nextLabel: '趕赴現場', onSkip: go, onFinish: go });
  }

  function handleNextLevel() {
    closeAllModals();
    if (isDailyMode) {
      showHome();
      return;
    }
    if (isCatalogMode) {
      showHome();
      renderYokaiGallery();
      renderLevelList();
      switchZukanTab('gallery');
      levelsOverlay.classList.add('open');
      return;
    }
    if (isEndlessMode) {
      if (endlessRun.phase === 'dawn') return; // 天亮卡馬上就到
      nightGo();
      return;
    }
    if (currentLevelIdx === LAST_IDX) {
      playStorySlides(STORY_DATA.finale || [], {
        chapter: LEVELS[currentLevelIdx].chapter,
        skipLabel: '返回主頁',
        nextLabel: '返回主頁',
        onSkip: () => showHome(),
        onFinish: () => showHome()
      });
      return;
    }
    const inter = chapterInterlude(currentLevelIdx);
    if (inter) {
      const nextIdx = currentLevelIdx + 1;
      playStorySlides(inter.slides, {
        chapter: LEVELS[currentLevelIdx].chapter,
        skipLabel: '返回主頁',
        nextLabel: inter.next,
        onSkip: () => showHome(),
        onFinish: () => enterStoryLevel(nextIdx)
      });
      return;
    }
    enterStoryLevel(currentLevelIdx + 1);
  }

  victoryReplayBtn.addEventListener('click', () => loadLevel(isCatalogMode ? catalogYokaiId : currentLevelIdx, currentMode()));
  openLoreBtn.addEventListener('click', () => {
    const lvl = activeLevel;
    victoryTitle.textContent = lvl.title;
    if (lvl.aftermath) {
      victoryAftermath.textContent = lvl.aftermath;
      victoryAftermathBox.classList.remove('hidden');
    } else {
      victoryAftermathBox.classList.add('hidden');
    }
    victoryLore.textContent = lvl.lore;
    nextLevelBtn.textContent = getNextLabel();
    victoryOverlay.classList.add('open');
  });
  closeLoreBtn.addEventListener('click', () => victoryOverlay.classList.remove('open'));
  nextInlineBtn.addEventListener('click', handleNextLevel);
  nextLevelBtn.addEventListener('click', handleNextLevel);

  // Sound & Volume Controls
  const bgmVolSlider = document.getElementById('bgmVolSlider');
  const sfxVolSlider = document.getElementById('sfxVolSlider');
  const bgmVolVal = document.getElementById('bgmVolVal');
  const sfxVolVal = document.getElementById('sfxVolVal');
  const stageAudioPop = document.getElementById('stageAudioPop');
  const stageMuteBtn = document.getElementById('stageMuteBtn');
  const stageBgmSlider = document.getElementById('stageBgmSlider');
  const stageSfxSlider = document.getElementById('stageSfxSlider');
  const stageBgmVal = document.getElementById('stageBgmVal');
  const stageSfxVal = document.getElementById('stageSfxVal');

  function syncAudioUI() {
    const muted = Audio.isMuted();
    syncGramophone();
    const bgmPct = Math.round((Audio.getBgmVolume ? Audio.getBgmVolume() : 0.72) * 100);
    const sfxPct = Math.round((Audio.getSfxVolume ? Audio.getSfxVolume() : 0.85) * 100);
    soundToggleBtn.textContent = muted ? '靜' : '音';
    homeSoundBtn.textContent = muted ? '音・關' : '音・開';
    if (stageMuteBtn) stageMuteBtn.textContent = muted ? '音・關' : '音・開';
    if (bgmVolSlider) bgmVolSlider.value = String(bgmPct);
    if (stageBgmSlider) stageBgmSlider.value = String(bgmPct);
    if (bgmVolVal) bgmVolVal.textContent = `${bgmPct}%`;
    if (stageBgmVal) stageBgmVal.textContent = `${bgmPct}%`;
    if (sfxVolSlider) sfxVolSlider.value = String(sfxPct);
    if (stageSfxSlider) stageSfxSlider.value = String(sfxPct);
    if (sfxVolVal) sfxVolVal.textContent = `${sfxPct}%`;
    if (stageSfxVal) stageSfxVal.textContent = `${sfxPct}%`;
  }

  function toggleSound() {
    const nextMuted = !Audio.isMuted();
    Audio.setMuted(nextMuted);
    syncAudioUI();
    if (nextMuted && homeScreen && !homeScreen.classList.contains('hidden')) {
      setSumimaruMood('shock', 1000, 'home');
      showHomeCatLine('「喂！把聲音關掉我就不能喵了嗎！？……好吧，那本貓就用眼神瞪你。」');
    }
  }

  if (homeSoundBtn) homeSoundBtn.addEventListener('click', toggleSound);
  if (stageMuteBtn) stageMuteBtn.addEventListener('click', toggleSound);
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!stageAudioPop) { toggleSound(); return; }
      const willOpen = stageAudioPop.classList.contains('hidden');
      if (willOpen) syncAudioUI();
      stageAudioPop.classList.toggle('hidden', !willOpen);
    });
  }
  if (stageAudioPop) {
    stageAudioPop.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', (e) => {
      if (!stageAudioPop.classList.contains('hidden') && !stageAudioPop.contains(e.target) && !soundToggleBtn.contains(e.target)) {
        stageAudioPop.classList.add('hidden');
      }
    });
  }
  [bgmVolSlider, stageBgmSlider].forEach((sl) => {
    if (!sl) return;
    sl.addEventListener('input', () => {
      const v = Number(sl.value) / 100;
      if (Audio.setBgmVolume) Audio.setBgmVolume(v);
      syncAudioUI();
    });
  });
  [sfxVolSlider, stageSfxSlider].forEach((sl) => {
    if (!sl) return;
    sl.addEventListener('input', () => {
      const v = Number(sl.value) / 100;
      if (Audio.setSfxVolume) Audio.setSfxVolume(v);
      syncAudioUI();
    });
    sl.addEventListener('change', () => {
      if (!Audio.isMuted()) Audio.playClear();
    });
  });
  syncAudioUI();

  // Rules Modal
  openRulesBtn.addEventListener('click', () => rulesOverlay.classList.add('open'));
  // Esc 關掉可直接關的彈窗（法則、百鬼錄、紅線事務所、御朱印帳、夜巡出發）；劇情、勝負結算等要做選擇的不處理
  const ESC_CLOSE = [['settingsOverlay', 'closeSettingsBtn'], ['rulesOverlay', 'closeRulesBtn'], ['levelsOverlay', 'closeLevelsBtn'], ['shrineOverlay', 'closeShrineBtn'], ['stampOverlay', 'closeStampBtn'], ['partnerOverlay', 'closePartnerBtn'], ['fuBookOverlay', 'closeFuBookBtn'], ['nightHowOverlay', 'closeNightHowBtn'], ['nightOverlay', 'closeNightBtn']];
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (clickOpenClose(ESC_CLOSE)) e.preventDefault();
  });
  function clickOpenClose(list) {
    for (const [oid, bid] of list) {
      const o = document.getElementById(oid);
      const b = o ? (document.getElementById(bid) || o.querySelector(bid)) : null;
      if (b && o.classList.contains('open')) { b.click(); return true; }
    }
    return false;
  }
  // Android 返回鍵：由上往下關一層；都沒開就從關卡回主頁，已經在主頁才退到背景（盤面本來就會存）。
  // 裝了 App 外掛卻沒接監聽的話，按返回會完全沒反應。新增彈窗要補進 BACK_CLOSE
  const BACK_CLOSE = [['storyOverlay', 'storySkipBtn'], ['cloudOverlay', '[data-cloud="close"]'], ...ESC_CLOSE,
    ['catDiaryOverlay', 'catDiaryCloseBtn'], ['catGiftOverlay', 'catGiftOkBtn'], ['omikujiOverlay', 'omikujiOkBtn'], ['victoryOverlay', 'closeLoreBtn'],
    ['fuOverlay', '.nt-leave'], ['forkOverlay', '.nt-leave'], ['dawnOverlay', 'dawnHomeBtn']];
  function handleBack(app) {
    if (window.GameFeedback && window.GameFeedback.close()) return; // 繪馬回饋單蓋在設定上面
    if (nightWaiter && nightWaiter.daily) { cancelNightWait(); return; } // 在主頁等急件排好：不等了
    if (clickOpenClose(BACK_CLOSE)) return;
    if (window.KekkaiMoveIn?.close()) return;
    const pops = [document.getElementById('stageAudioPop'), itemPop, nightPop].filter((p) => p && !p.classList.contains('hidden'));
    if (pops.length) { pops.forEach((p) => p.classList.add('hidden')); closeItemPop(); closeNightPop(); return; }
    // 夜巡靈火燒盡、還能續命：回主頁會直接結算這一夜，所以不替玩家放棄，要他自己選
    if (failOverlay.classList.contains('open') && (canRevive() || canAdRevive())) return;
    // 點燈（收工或繼續）：回主頁，夜巡下次進來會接回同一個選擇；一般關失敗也回主頁
    if (!appShell.classList.contains('hidden')) { showHome(); return; }
    if (app && typeof app.minimizeApp === 'function') app.minimizeApp();
  }
  const appPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (appPlugin && typeof appPlugin.addListener === 'function') appPlugin.addListener('backButton', () => handleBack(appPlugin));
  closeRulesBtn.addEventListener('click', () => rulesOverlay.classList.remove('open'));
  confirmRulesBtn.addEventListener('click', () => rulesOverlay.classList.remove('open'));
  rulesOverlay.addEventListener('click', (e) => {
    if (e.target === rulesOverlay) rulesOverlay.classList.remove('open');
  });

  // =========================================================
  // Shrine Restoration (古社修繕) Meta Modal
  // =========================================================
  // 事務所分成三頁；試穿中的外觀（還沒買也能先看）
  let shopTab = 'look';
  let shopTry = null; // { thread, stamp }

  function updateShopPreview() {
    const lic = null;
    const thread = (lic && lic.thread) || (shopTry && shopTry.thread) || meta.look.thread || 'shu';
    const stamp = STAMP_STYLES.find((d) => d.id === ((lic && lic.stamp) || (shopTry && shopTry.stamp) || meta.look.stamp)) || STAMP_STYLES[0];
    const th = THREAD_STYLES.find((d) => d.id === thread) || THREAD_STYLES[0];
    const paper = PAPER_STYLES.find((d) => d.id === ((!lic && shopTry && shopTry.paper) || meta.look.paper)) || PAPER_STYLES[0];
    shopPreview.dataset.thread = thread;
    shopPreview.dataset.paper = paper.id;
    shopPreviewStamp.className = `stamp-swatch style-${stamp.id} tier-2`;
    shopPreviewStamp.textContent = stamp.char;
    const fuda = FUDA_STYLES.find((d) => d.id === ((!lic && shopTry && shopTry.fuda) || meta.look.fuda)) || FUDA_STYLES[0];
    shopPreview.dataset.fuda = fuda.id;
    shopPreviewCap.textContent = shopTry && (shopTry.paper || shopTry.fuda) && !shopTry.thread && !shopTry.stamp ? `${paper.name}・${fuda.name}` : `${th.name}・${stamp.name}`;

    if (shopCatPreview && shopCatMeta) {
      const accId = (shopTry && shopTry.catAcc) || meta.look.catAcc || 'acc_none';
      const info = getCatBondInfo();
      const buff = meta.cat && meta.cat.buff && meta.cat.buff.left > 0 ? meta.cat.buff : null;
      const shopRig = shopCatPreview.querySelector('[data-sumimaru-rig="shop"]');
      if (shopRig) {
        const baseImg = shopRig.querySelector('.sumimaru-base');
        const tailsImg = shopRig.querySelector('.sumimaru-tails');
        if (baseImg) baseImg.setAttribute('src', getSumimaruBodySrc(accId));
        if (tailsImg) tailsImg.setAttribute('src', getSumimaruTailsSrc(accId));
        shopRig.dataset.acc = accId;
      }
      shopCatMeta.innerHTML = `
        <div class="scm-row"><b>羈絆 Lv.${info.lv}・${info.title}</b><span>${info.nextMin ? `${info.bond}/${info.nextMin}` : 'MAX'}</span></div>
        <div class="scm-bar"><i style="width:${info.pct}%"></i></div>
        ${buff ? `<div class="scm-buff">✦ 加持中：${buff.name}</div>` : ''}`;
      const sel = catShopSelection();
      shopCatMeta.insertAdjacentHTML('beforeend', `<div class="scm-name"><b>${sel.def.name}</b>${sel.kind === 'snack' ? `<span>持有 ${snackCount(sel.def)}/${sel.def.max}</span>` : ''}</div>
        <p class="scm-desc">${sel.kind === 'snack' ? `<span>羈絆 +${sel.def.bond}</span>　<span>${sel.def.buffName}</span>` : sel.def.desc}</p>`);
      const acts = document.createElement('div');
      acts.className = 'scm-acts';
      acts.append(...(sel.kind === 'snack' ? snackBadges(sel.def) : [lookBadge(sel.kind, sel.def)]));
      shopCatMeta.appendChild(acts);
      let prop = shopCatPreview.querySelector('.scm-prop');
      if (!prop) {
        prop = document.createElement('span');
        prop.className = 'scm-prop';
        shopCatPreview.querySelector('.shop-cat-stage').appendChild(prop);
      }
      const bare = sel.kind === 'catAcc' || sel.def.id === 'furn_none';
      prop.innerHTML = bare ? '' : (SUMI_SWATCH_SVGS[sel.def.id] || SUMI_SNACK_SVGS[sel.def.id] || '');
    }
  }

  function shopBadge(text, cls, disabled, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `shop-badge ${cls}`;
    if (typeof text === 'string' && text.includes('<svg')) b.innerHTML = text; else b.textContent = text;
    b.disabled = !!disabled;
    if (onClick) b.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
    return b;
  }

  function afterShopChange() {
    saveMeta();
    Audio.playHint();
    renderShrineModal();
    updateHomeUI();
  }

  function renderShrineModal() {
    shrineBalance.innerHTML = '';
    const rank = document.createElement('span');
    rank.className = 'shop-rank';
    rank.textContent = getRankTitle();
    const mg = document.createElement('span');
    mg.className = 'shop-magatama';
    mg.innerHTML = magatamaHtml(meta.magatama);
    shrineBalance.append(rank, mg);
    if (!shopTabs.querySelector(`.washi-tab[data-tab="${shopTab}"]`)) shopTab = 'look';
    shopTabs.querySelectorAll('.washi-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === shopTab));
    shopPreview.classList.toggle('hidden', shopTab !== 'look');
    if (shopCatPreview) shopCatPreview.classList.toggle('hidden', shopTab !== 'sumimaru');
    updateShopPreview();
    shrineList.innerHTML = '';
    shrineList.classList.remove('is-decor');
    if (shopTab === 'item' || shopTab === 'supply') {
      renderShopItems(shopTab === 'supply');
      // 永久執照：這個平台不賣、也沒買過的話就不顯示
      if (shopTab === 'supply' && (hasNoAds() || !!(Platform && Platform.canPurchase))) renderShopLicense();
      return;
    }
    shrineList.classList.add('is-decor');
    if (shopTab === 'decor') {
      if (recordShop) renderRecordShop();
      else renderDecorShop();
      return;
    }
    if (shopTab === 'sumimaru') {
      renderCatShop();
      return;
    }
    renderLookShop();
  }

  // 佈置分頁：月、紙垂、留聲機三欄並列，一頁看完；唱片另開一頁挑
  let recordShop = false;
  function renderDecorShop() {
    const cols = document.createElement('div');
    cols.className = 'decor-cols';
    SHOP_SECTIONS.decor.forEach(([kind, label]) => {
      const col = document.createElement('div');
      col.className = 'decor-col';
      const h = document.createElement('div');
      h.className = 'decor-h';
      h.textContent = label;
      col.appendChild(h);
      if (kind === 'bgm') {
        const cur = RECORD_STYLES.find((d) => d.id === meta.look.bgm) || RECORD_STYLES[0];
        const g = document.createElement('button');
        g.type = 'button';
        g.className = 'decor-gramo';
        g.append(recordCover(cur));
        g.insertAdjacentHTML('beforeend', `<img src="assets/home/gramophone.webp" alt="" /><b>${cur.name}</b><small>${ownedRecords().length} / ${RECORD_STYLES.length} 張</small><span class="shop-badge use">挑唱片</span>`);
        g.addEventListener('click', () => { recordShop = true; renderShrineModal(); shrineList.scrollTop = 0; });
        col.appendChild(g);
      } else {
        LOOK_KINDS[kind].defs.forEach((def) => {
          const card = lookCard(kind, def);
          card.querySelector('.shop-good-desc').remove();
          col.appendChild(card);
        });
      }
      cols.appendChild(col);
    });
    shrineList.appendChild(cols);
  }

  /** 唱片封套：records.webp 是 4×3 的拼圖，順序同 RECORD_STYLES */
  function recordCover(def) {
    const c = document.createElement('span');
    c.className = 'rec-cover';
    const n = RECORD_STYLES.indexOf(def);
    c.style.backgroundPosition = `${(n % 4) * 100 / 3}% ${Math.floor(n / 4) * 50}%`;
    return c;
  }

  /** 唱片行：上面是正在聽的那張，下面一箱封套，點了就試聽 */
  function renderRecordShop() {
    const sel = RECORD_STYLES.find((d) => d.id === ((shopTry && shopTry.bgm) || meta.look.bgm)) || RECORD_STYLES[0];
    const muted = Audio.isMuted();
    const top = document.createElement('div');
    top.className = 'rec-top';
    top.innerHTML = `<button class="rec-back" type="button"><i>‹</i><span>佈置</span></button><span class="rec-count">${ownedRecords().length} / ${RECORD_STYLES.length} 張</span>`;
    top.querySelector('.rec-back').addEventListener('click', () => {
      recordShop = false;
      if (shopTry) delete shopTry.bgm;
      Audio.setBgmTrack(homeTrack());
      renderShrineModal();
    });
    const deck = document.createElement('div');
    deck.className = `rec-deck${muted ? '' : ' is-playing'}`;
    const art = document.createElement('div');
    art.className = 'rec-art';
    art.innerHTML = `<span class="rec-vinyl${sel.id === 'bg_home' ? ' is-scratched' : ''}"></span>`;
    art.appendChild(recordCover(sel));
    const info = document.createElement('div');
    info.className = 'rec-info';
    info.innerHTML = `<b>${sel.name}</b><p>${muted ? '聲音關著，到「設定」打開才聽得到。' : sel.desc}</p>`;
    info.appendChild(lookBadge('bgm', sel));
    deck.append(art, info);
    const crate = document.createElement('div');
    crate.className = 'rec-crate';
    RECORD_STYLES.forEach((def) => {
      const owned = meta.look.owned.includes(def.id) || def.cost === 0;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `rec-item${def === sel ? ' is-sel' : ''}${owned ? ' is-owned' : ''}`;
      b.setAttribute('aria-label', def.name);
      b.setAttribute('aria-pressed', String(def === sel));
      b.appendChild(recordCover(def));
      if (!owned) b.insertAdjacentHTML('beforeend', `<span class="rec-price">${magatamaHtml(def.cost, 'sm')}</span>`);
      else if (meta.look.bgm === def.id) b.insertAdjacentHTML('beforeend', '<span class="rec-now">♪</span>');
      b.addEventListener('click', () => {
        shopTry = { ...(shopTry || {}), bgm: def.id };
        Audio.setBgmTrack(def.track);
        renderShrineModal();
      });
      crate.appendChild(b);
    });
    shrineList.append(top, deck, crate);
  }

  const sumiIconImg = (id) => `<img src="assets/sumi_icons/${id}.png" alt="" />`;
  // 擺設會放上主頁，用跟留聲機同一套的粗黑線稿（tools/ink-art.py 產生）
  const furnImg = (id) => `<img src="assets/home/${id}.webp" alt="" />`;
  const SUMI_SWATCH_SVGS = {
    acc_none: sumiIconImg('acc_none'),
    acc_ribbon: sumiIconImg('acc_ribbon'),
    acc_raincoat: sumiIconImg('acc_raincoat'),
    acc_foxmask: sumiIconImg('acc_foxmask'),
    acc_glasses: sumiIconImg('acc_glasses'),
    acc_kabuto: sumiIconImg('acc_kabuto'),
    acc_nekomata: sumiIconImg('acc_nekomata_icon'),
    furn_none: sumiIconImg('furn_none'),
    furn_mokugyo: furnImg('furn_mokugyo'),
    furn_kappa: furnImg('furn_kappa'),
    furn_teaser: furnImg('furn_teaser'),
    furn_kotatsu: furnImg('furn_kotatsu'),
    pc_classic: sumiIconImg('pc_classic'),
    pc_gold: sumiIconImg('pc_gold'),
    pc_ink: sumiIconImg('pc_ink'),
    pc_crooked: sumiIconImg('pc_crooked'),
    fx_paw: sumiIconImg('fx_paw')
  };
  const SUMI_SNACK_SVGS = {
    dango: sumiIconImg('dango'),
    catnip: sumiIconImg('catnip')
  };

  // 外觀分頁：五類排成一列，一次攤開一類；點一格，上方小盤面就試穿
  let lookKind = 'thread';
  function renderLookShop() {
    const defs = LOOK_KINDS[lookKind].defs;
    const sel = defs.find((d) => d.id === ((shopTry && shopTry[lookKind]) || meta.look[lookKind])) || defs[0];
    const info = document.createElement('div');
    info.className = 'look-info';
    info.innerHTML = `<div><b>${sel.name}</b><p>${sel.desc}</p></div>`;
    info.appendChild(lookBadge(lookKind, sel));
    const kinds = document.createElement('div');
    kinds.className = 'look-kinds';
    SHOP_SECTIONS.look.forEach(([kind, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `look-kind${kind === lookKind ? ' is-sel' : ''}`;
      b.setAttribute('aria-pressed', String(kind === lookKind));
      const ic = document.createElement('span');
      ic.className = 'look-kind-ic';
      ic.appendChild(lookSwatch(kind, LOOK_KINDS[kind].defs.find((d) => d.id === meta.look[kind]) || LOOK_KINDS[kind].defs[0]));
      const tx = document.createElement('span');
      tx.textContent = label;
      b.append(ic, tx);
      b.addEventListener('click', () => { lookKind = kind; playSealFx(shopPreview, null); renderShrineModal(); });
      kinds.appendChild(b);
    });
    const grid = document.createElement('div');
    grid.className = 'look-grid';
    grid.dataset.kind = lookKind;
    defs.forEach((def) => {
      const owned = meta.look.owned.includes(def.id) || (def.cost === 0 && !def.unlock);
      const on = meta.look[lookKind] === def.id;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `cat-tile${def === sel ? ' is-sel' : ''}${on ? ' is-on' : ''}`;
      b.setAttribute('aria-label', def.name);
      b.setAttribute('aria-pressed', String(def === sel));
      const ic = document.createElement('span');
      ic.className = 'cat-tile-ic';
      ic.appendChild(lookSwatch(lookKind, def));
      const tag = document.createElement('span');
      tag.className = 'cat-tile-tag';
      if (on) tag.textContent = '✓';
      else if (!owned) tag.innerHTML = def.unlock ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="2" y="5.5" width="8" height="5.5" fill="currentColor"/></svg>' : magatamaHtml(def.cost, 'sm');
      b.append(ic, tag);
      b.addEventListener('click', () => {
        shopTry = { ...(shopTry || {}), [lookKind]: def.id };
        renderShrineModal();
        if (lookKind === 'fx') playSealFx(shopPreview, def.id);
      });
      grid.appendChild(b);
    });
    shrineList.append(info, kinds, grid);
  }

  // 墨丸分頁：裝扮、擺設、紙貓三欄並列，零食接在紙貓下面；點一格，上方就試穿並顯示價錢
  let catSel = null; // { kind, id }，沒點過就看目前的裝扮
  const snackCount = (snack) => (meta.items && meta.items[snack.id]) || 0;
  function catShopSelection() {
    const kind = catSel ? catSel.kind : 'catAcc';
    const defs = kind === 'snack' ? CAT_SNACKS : LOOK_KINDS[kind].defs;
    const id = catSel ? catSel.id : meta.look.catAcc;
    return { kind, def: defs.find((d) => d.id === id) || defs[0] };
  }
  function snackBadges(snack) {
    const have = snackCount(snack);
    const out = [have >= snack.max ? shopBadge('已帶滿', 'own', true) : costBadge(snack.cost, () => {
      meta.magatama -= snack.cost;
      if (!meta.items) meta.items = {};
      meta.items[snack.id] = have + 1;
      afterShopChange();
    })];
    if (have > 0) out.push(shopBadge('餵食', 'own', false, () => { if (feedSumimaru(snack.id, true)) renderShrineModal(); }));
    return out;
  }
  function catTile(kind, def) {
    const snack = kind === 'snack';
    const owned = !snack && (meta.look.owned.includes(def.id) || def.cost === 0);
    const sel = catShopSelection();
    const picked = sel.kind === kind && sel.def === def;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `cat-tile${picked ? ' is-sel' : ''}${!snack && meta.look[kind] === def.id ? ' is-on' : ''}`;
    b.setAttribute('aria-label', def.name);
    b.setAttribute('aria-pressed', String(picked));
    const have = snack ? snackCount(def) : 0;
    b.innerHTML = `<span class="cat-tile-ic">${(snack ? SUMI_SNACK_SVGS : SUMI_SWATCH_SVGS)[def.id] || ''}</span>${owned ? `<span class="cat-tile-tag">${meta.look[kind] === def.id ? '✓' : ''}</span>` : `<span class="cat-tile-tag">${magatamaHtml(def.cost, 'sm')}</span>`}${have ? `<i data-no-i18n>${have}</i>` : ''}`;
    b.addEventListener('click', () => {
      catSel = { kind, id: def.id };
      if (!snack) shopTry = { ...(shopTry || {}), [kind]: def.id };
      renderShrineModal();
    });
    return b;
  }
  function renderCatShop() {
    if (meta.fishRefund > 0) {
      const note = document.createElement('div');
      note.className = 'shrine-note';
      note.textContent = `小魚乾陶碗與炙烤小魚乾已下架，買過的 ${meta.fishRefund} 勾玉已全數退還。`;
      shrineList.appendChild(note);
      meta.fishRefund = 0;
      saveMeta();
    }
    const cols = document.createElement('div');
    cols.className = 'decor-cols cat-cols';
    const addGroup = (col, label, kind, defs) => {
      const h = document.createElement('div');
      h.className = 'decor-h';
      h.textContent = label;
      const grid = document.createElement('div');
      grid.className = 'cat-tiles';
      defs.forEach((def) => grid.appendChild(catTile(kind, def)));
      col.append(h, grid);
    };
    let col = null;
    SHOP_SECTIONS.sumimaru.forEach(([kind, label]) => {
      col = document.createElement('div');
      col.className = 'decor-col';
      addGroup(col, label, kind, LOOK_KINDS[kind].defs);
      cols.appendChild(col);
    });
    addGroup(col, '零食', 'snack', CAT_SNACKS);
    shrineList.appendChild(cols);
  }

  shopTabs.addEventListener('click', (e) => {
    const t = e.target.closest('.washi-tab');
    if (!t) return;
    if (recordShop && Audio) Audio.setBgmTrack(homeTrack()); // 離開唱片行就停止試聽
    recordShop = false;
    if (shopTry) delete shopTry.bgm;
    shopTab = t.dataset.tab;
    renderShrineModal();
    shrineList.scrollTop = 0;
  });

  /** 勾玉不夠時的按鈕：顯示原價，點了直接跳到「補給」分頁 */
  function shortBadge(cost) {
    const b = shopBadge(magatamaHtml(cost, 'sm'), 'need', false, () => {
      shopTab = 'supply';
      shopTry = null;
      renderShrineModal();
      shrineList.scrollTop = 0;
    });
    b.title = '勾玉不夠，去補給';
    return b;
  }
  /** 花勾玉的按鈕：買得起就是價錢，買不起就是「還差 N」 */
  function costBadge(cost, onBuy) {
    return meta.magatama >= cost ? shopBadge(magatamaHtml(cost, 'sm'), 'buy', false, onBuy) : shortBadge(cost);
  }

  let itemSel = ''; // 道具分頁正在看哪一件
  /** 道具分頁（隨身道具、古社修繕）與補給分頁（香油錢、勾玉直購） */
  function renderShopItems(supply) {
    if (meta.refund > 0 && !meta.refundSeen) {
      const note = document.createElement('div');
      note.className = 'shrine-note';
      note.textContent = `古社重新整修：朱紅鳥居、神樂鈴殿、御神木已拆除，花掉的 ${meta.refund} 勾玉已全數退還。`;
      shrineList.appendChild(note);
      meta.refundSeen = true;
      saveMeta();
    }
    const pic = (id) => `<img src="assets/sumi_icons/it_${id}.png" alt="" />`;
    /** 上面那塊：大圖、名字、持有數、說明、按鈕（跟外觀、墨丸分頁同一種看法） */
    const showItem = (id, name, sub, desc, badge) => {
      const info = document.createElement('div');
      info.className = 'look-info item-info';
      info.innerHTML = `<span class="item-pic">${pic(id)}</span><div><b>${name}</b><small>${sub}</small><p>${desc}</p></div>`;
      info.appendChild(badge);
      shrineList.appendChild(info);
    };
    const addHead = (text) => {
      const h = document.createElement('div');
      h.className = 'decor-h item-h';
      h.textContent = text;
      shrineList.appendChild(h);
    };

    // 道具：上面看一件，下面點圖。隨身道具可重複購買（持有上限受「紅線蔵」影響），古社修繕是永久升級
    if (!supply) {
      const sel = ITEM_BY_ID[itemSel] || SHRINE_DEFS.find((d) => d.id === itemSel) || ITEM_DEFS[0];
      const stateOf = (def) => {
        if (ITEM_BY_ID[def.id]) {
          const have = meta.items[def.id] || 0;
          const max = itemMax(def);
          return { n: have, full: have >= max, cost: def.cost, sub: `持有 ${have}/${max}`, done: '已帶滿', buy: () => { meta.items[def.id] = have + 1; } };
        }
        const lv = meta.shrine[def.id] || 0;
        const top = def.costs.length;
        return { n: lv, full: lv >= top, cost: def.costs[lv], sub: `Lv.${lv}/${top}`, done: '已圓滿', buy: () => { meta.shrine[def.id] = lv + 1; } };
      };
      const st = stateOf(sel);
      showItem(sel.id, sel.name, st.sub, sel.desc, st.full ? shopBadge(st.done, 'own', true) : costBadge(st.cost, () => {
        meta.magatama -= st.cost;
        st.buy();
        afterShopChange();
      }));
      [['隨身道具', ITEM_DEFS], ['古社修繕', SHRINE_DEFS]].forEach(([label, defs]) => {
        addHead(label);
        const grid = document.createElement('div');
        grid.className = 'look-grid item-grid';
        defs.forEach((def) => {
          const s = stateOf(def);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `cat-tile${def === sel ? ' is-sel' : ''}`;
          b.setAttribute('aria-label', def.name);
          b.setAttribute('aria-pressed', String(def === sel));
          b.innerHTML = `<span class="cat-tile-ic">${pic(def.id)}</span><span class="cat-tile-tag">${s.full ? '✓' : magatamaHtml(s.cost, 'sm')}</span>${s.n ? `<i data-no-i18n>${s.n}</i>` : ''}`;
          b.addEventListener('click', () => { itemSel = def.id; renderShrineModal(); });
          grid.appendChild(b);
        });
        shrineList.appendChild(grid);
      });
      return;
    }

    // 激勵廣告：每天限 AD_DAILY_MAX 次
    const today = getTodayKey();
    const used = meta.adDaily.date === today ? meta.adDaily.n : 0;
    const left = Math.max(0, AD_DAILY_MAX - used);
    showItem('saisen', '香油錢', `今日剩 ${left}/${AD_DAILY_MAX}`,
      hasNoAds()
        ? `有永久執照，不用看廣告：每次 +${AD_MAGATAMA} 勾玉。`
        : `看一段廣告，參拜的人會多投一點：每次 +${AD_MAGATAMA} 勾玉。`,
      shopBadge(left <= 0 ? '明天再來' : (hasNoAds() ? '領取' : '看廣告'), left <= 0 ? 'own' : 'buy', left <= 0, () => {
        watchAd('magatama').then((ok) => {
          if (!ok) return;
          const d = getTodayKey();
          const n = meta.adDaily.date === d ? meta.adDaily.n : 0;
          if (n >= AD_DAILY_MAX) return;
          meta.adDaily = { date: d, n: n + 1 };
          meta.magatama += AD_MAGATAMA;
          afterShopChange();
        });
      }));

    // 直購勾玉：這個平台有賣東西才顯示。2×2 價格磚，說明只寫一次
    if (Platform && Platform.canPurchase) {
      addHead('勾玉直購');
      const grid = document.createElement('div');
      grid.className = 'pack-grid';
      MAGATAMA_PACKS.forEach((pack) => {
        const price = Platform.priceOf(pack.sku) || pack.price;
        const label = `勾玉 ×${pack.amount}`;
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'pack-tile';
        tile.disabled = buying;
        tile.setAttribute('aria-label', `${label} ${price}`);
        tile.innerHTML = `${magatamaHtml(pack.amount, 'pack')}<span class="pack-price" data-no-i18n></span>`;
        tile.querySelector('.pack-price').textContent = price;
        tile.addEventListener('click', () => {
          if (buying) return;
          buying = true;
          renderShrineModal();
          Platform.purchase(pack.sku, label, price)
            .catch(() => false)
            .then((ok) => {
              buying = false;
              // Android 的勾玉由 grantMagatama 入帳（見 Platform.onGrant），這裡不能再加一次
              if (ok && Platform.env !== 'android') grantMagatama(pack.sku, null);
              renderShrineModal();
            });
        });
        grid.appendChild(tile);
      });
      const note = document.createElement('div');
      note.className = 'pack-note';
      note.textContent = '付款完成後立刻入帳，可重複購買。';
      shrineList.append(grid, note);
    }
  }

  /** 給／收回永久執照（連同附贈外觀）。回傳狀態有沒有變 */
  function setNoAds(on) {
    if (hasNoAds() === !!on) return false;
    meta.perks = { ...(meta.perks || {}), noAds: !!on };
    LICENSE_LOOKS.forEach((id) => {
      const i = meta.look.owned.indexOf(id);
      if (on && i < 0) meta.look.owned.push(id);
      if (!on && i >= 0) meta.look.owned.splice(i, 1);
    });
    if (!meta.look.owned.includes(meta.look.thread)) meta.look.thread = 'shu';
    if (!meta.look.owned.includes(meta.look.stamp)) meta.look.stamp = 'fu';
    saveMeta();
    applyLook();
    updateHintButton();
    updateHomeUI();
    return true;
  }

  /**
   * 勾玉入帳。token 是商店的交易代碼：跟餘額存在同一筆存檔裡，同一筆交易只會入帳一次。
   * 存檔沒寫成功就退回並回傳 false，商店那邊不會確認，下次開啟再補發。
   */
  function grantMagatama(sku, token) {
    const pack = MAGATAMA_PACKS.find((p) => p.sku === sku);
    if (!pack) return false;
    if (token && meta.paidTokens.includes(token)) return 'dup';
    const before = meta.paidTokens;
    meta.magatama += pack.amount;
    if (token) meta.paidTokens = [...before, token].slice(-PAID_TOKENS_MAX);
    saveMeta();
    if (token) {
      let saved = false;
      try { saved = JSON.parse(localStorage.getItem(META_KEY)).paidTokens.includes(token); } catch {}
      if (!saved) {
        meta.magatama -= pack.amount;
        meta.paidTokens = before;
        return false;
      }
    }
    Audio.playHint();
    updateHomeUI();
    updateHintButton();
    showHintToast(`勾玉 +${pack.amount}`);
    if (shrineOverlay.classList.contains('open')) renderShrineModal();
    return 'new';
  }
  if (Platform && Platform.onGrant) Platform.onGrant(grantMagatama);

  /** 向商店對帳：買過就補發，退款就收回；查不到（回傳 null）就維持原狀 */
  function syncPurchases() {
    if (!Platform || !Platform.queryOwned) return Promise.resolve(null);
    return Platform.queryOwned().then((owned) => {
      if (owned) setNoAds(owned.includes(SKU_NO_ADS));
      return owned;
    });
  }

  // Android 版每次開啟都對一次帳（重裝後自動找回、退款後收回）
  let buying = false;
  if (Platform && Platform.env === 'android') {
    syncPurchases();
    // 回到遊戲時也對一次：超商付款這類晚點才完成的交易，不用重開遊戲就會入帳
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !buying) syncPurchases(); });
  }

  function renderShopLicense() {
    const owned = hasNoAds();
    const price = (Platform && Platform.priceOf(SKU_NO_ADS)) || LICENSE_PRICE_FALLBACK;
    const card = document.createElement('div');
    card.className = `license-card${owned ? ' is-owned' : ''}`;
    const head = document.createElement('div');
    head.className = 'license-head';
    const nm = document.createElement('div');
    nm.className = 'license-name';
    nm.textContent = LICENSE_NAME;
    const sub = document.createElement('div');
    sub.className = 'license-sub';
    sub.textContent = owned ? '已掛在事務所牆上' : '一次買斷，不是訂閱';
    head.append(nm, sub);
    const list = document.createElement('ul');
    list.className = 'license-perks';
    [
      '天眼通勾玉不夠時，不用看廣告',
      '夜巡沒有續命符時，不用看廣告就能續命',
      `香油錢每天 ${AD_DAILY_MAX} 次，直接領取`,
      '附贈「紫綬線」與「免許印」'
    ].forEach((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      list.appendChild(li);
    });
    const buy = shopBadge(owned ? '已持有' : price, owned ? 'use' : 'buy', owned || buying, () => {
      if (buying || hasNoAds() || !Platform) return;
      buying = true;
      renderShrineModal();
      Platform.purchase(SKU_NO_ADS, LICENSE_NAME, price)
        .catch(() => false)
        .then((ok) => {
          buying = false;
          if (ok) {
            setNoAds(true);
            Audio.playHint();
            showHintToast('墨丸：「執照掛好了。以後沒人來打擾你辦案。」');
          }
          renderShrineModal();
        });
    });
    buy.classList.add('license-buy');
    card.append(head, list, buy);
    shrineList.appendChild(card);

    const note = document.createElement('div');
    note.className = 'license-note';
    note.textContent = '謎題、主線與每日急件不受影響，沒買也能全部玩完。';
    shrineList.appendChild(note);

    // 換手機或重裝後找回執照（只有接了商店的版本才有得查）
    if (!owned && Platform && Platform.env === 'android') {
      const restore = document.createElement('button');
      restore.type = 'button';
      restore.className = 'license-restore';
      restore.textContent = '恢復購買';
      restore.addEventListener('click', () => {
        restore.disabled = true;
        syncPurchases().then((list2) => {
          if (hasNoAds()) showHintToast('執照找回來了。');
          else showHintToast(list2 ? '這個帳號沒有購買紀錄。' : '現在連不上商店，晚點再試。');
          renderShrineModal();
        });
      });
      shrineList.appendChild(restore);
    }
  }

  homeShrineBtn.addEventListener('click', () => {
    shopTry = null;
    catSel = null;
    lookKind = 'thread';
    recordShop = false;
    renderShrineModal();
    shrineOverlay.classList.add('open');
  });
  closeShrineBtn.addEventListener('click', () => {
    shrineOverlay.classList.remove('open');
    // 試聽過別張唱片的話，關掉事務所就換回目前用的那張
    if (Audio && typeof Audio.setBgmTrack === 'function') Audio.setBgmTrack(homeTrack());
  });
  shrineOverlay.addEventListener('click', (e) => {
    if (e.target === shrineOverlay) closeShrineBtn.click();
  });

  // =========================================================
  // Story & Home Navigation
  // =========================================================
  let storyQueue = [];
  let storyIdx = 0;
  let storyOpts = {};
  let storyCatSeen = false;
  let storyActor = false, storyAct = ''; // 劇情裡的墨丸由 story-cat.js 演
  let typeTimer = null;
  let typeFull = '';

  // 各章的背景（檔案不存在時用 CSS 漸層代替）
  const STORY_BGS = {
    train: 'assets/bg/train.jpg?v=2',
    alley: 'assets/bg/alley.jpg',
    overpass: 'assets/bg/overpass.jpg',
    underpass: 'assets/bg/underpass.jpg',
    shrine: 'assets/bg/shrine.jpg',
    inari: 'assets/bg/inari.jpg',
    office: 'assets/bg/office.jpg?v=4',
    mansion: 'assets/bg/mansion.jpg',
    forest: 'assets/bg/forest.jpg',
    harbor: 'assets/bg/harbor.jpg',
    temple: 'assets/bg/temple.jpg',
    valley: 'assets/bg/valley.jpg',
    mountain: 'assets/bg/mountain.jpg'
  };
  const CHAPTER_BG = { 1: 'train', 2: 'shrine', 3: 'inari', 4: 'office', 5: 'mansion', 6: 'forest', 7: 'harbor', 8: 'temple', 9: 'valley', 10: 'mountain' };

  /** 依說話者分類：墨丸、委託簡訊、委託機、旁白 */
  function slideKind(s) {
    const sp = s.speaker || '';
    if (sp.includes('墨丸')) return 'cat';
    if (sp.includes('委託機')) return 'machine';
    if (/委託|簡訊|交通警察/.test(sp)) return 'msg';
    return 'narration';
  }

  /** 這張投影片用哪張背景：講到事務所、神社、霧港、大江山就換場，其他用章節背景 */
  function slideBg(s) {
    if (storyOpts && storyOpts.bg) return storyOpts.bg;
    if (s.bg) return s.bg;
    const sp = s.speaker || '';
    const txt = `${sp} ${s.text || ''}`;
    if (sp.includes('紅線事務所') || sp.includes('委託機')) return 'office';
    if (sp.includes('朧月神社')) return 'shrine';
    if (/暗巷|商店街|鐵捲門/.test(txt)) return 'alley';
    if (/天橋|變電所/.test(txt)) return 'overpass';
    if (/地下通道|地下道|候車室/.test(txt)) return 'underpass';
    if (/老宅|公寓|戲院|錢湯|屋敷/.test(sp)) return 'mansion';
    if (/北山|雪林|結緣社|斷橋/.test(sp)) return 'forest';
    if (/霧港|古宅|碼頭|潮音莊/.test(sp)) return 'harbor';
    if (/古寺|枯井|墓街|藏經閣/.test(sp)) return 'temple';
    if (/古塚|溪谷|古潭|古國/.test(sp)) return 'valley';
    if (/大江山|鬼門|山道|山頂/.test(sp)) return 'mountain';
    return CHAPTER_BG[storyOpts.chapter] || 'office';
  }

  function setStoryBg(key) {
    storyOverlay.dataset.bg = key;
    if (storyBg.dataset.bg === key) return;
    storyBg.dataset.bg = key;
    storyBg.style.backgroundImage = '';
    if (window.KekkaiStoryFx) window.KekkaiStoryFx.stop();
    const src = STORY_BGS[key];
    if (!src) return;
    // 圖片載入成功才換上；檔案還沒放進來就保留 CSS 漸層
    const img = new Image();
    img.onload = () => {
      if (storyBg.dataset.bg !== key) return;
      storyBg.style.backgroundImage = `url("${src}")`;
      if (storyOverlay.classList.contains('open') && window.KekkaiStoryFx) window.KekkaiStoryFx.play(storyBg, key);
    };
    img.src = src;
  }

  const trText = (t) => (window.KekkaiI18n ? window.KekkaiI18n.tr(t) : t);

  function finishTyping() {
    if (typeTimer) clearInterval(typeTimer);
    typeTimer = null;
    storyText.textContent = typeFull;
    storyCue.classList.add('show');
  }

  function typeText(text) {
    if (typeTimer) clearInterval(typeTimer);
    typeFull = trText(text);
    storyCue.classList.remove('show');
    // 逐字打出來；英文字多，一次多打幾個字
    const chars = [...typeFull];
    const step = (window.KekkaiI18n && window.KekkaiI18n.lang === 'en') ? 3 : 1;
    let n = 0;
    storyText.textContent = '';
    typeTimer = setInterval(() => {
      n += step;
      if (n >= chars.length) {
        finishTyping();
        return;
      }
      storyText.textContent = chars.slice(0, n).join('');
    }, 32);
  }

  function playFx(fx) {
    if (!fx) return;
    if (fx === 'flash') {
      storyFlash.classList.remove('go');
      void storyFlash.offsetWidth;
      storyFlash.classList.add('go');
    } else if (fx === 'shake') {
      storyOverlay.classList.remove('vn-shake');
      void storyOverlay.offsetWidth;
      storyOverlay.classList.add('vn-shake');
    }
  }

  function playStorySlides(slides, opts = {}) {
    if (!slides || slides.length === 0) {
      if (opts.onFinish) opts.onFinish();
      return;
    }
    storyQueue = slides;
    storyIdx = 0;
    storyOpts = opts;
    storyCatSeen = false;
    delete storyBg.dataset.bg;
    // 墨丸有台詞的劇情都由 story-cat.js 演
    const acts = slides.map((s) => s.act).filter(Boolean);
    storyActor = acts.length > 0 && !!window.KekkaiStoryCat;
    storyAct = '';
    storyOverlay.classList.toggle('is-prologue', slides === STORY_DATA.prologue);
    if (storyActor) window.KekkaiStoryCat.mount(storyPortrait.parentElement, slides === STORY_DATA.prologue ? null : acts);
    else if (window.KekkaiStoryCat) window.KekkaiStoryCat.unmount();
    storyOverlay.classList.add('open');
    renderStorySlide();
  }

  /** 鏡頭：開場的墨丸由 story-cat.js 演，鏡頭跟著牠；其他頁照 shot 推近。只動 transform，手機才不會每格重畫整張背景 */
  function aimStory() {
    const s = storyQueue[storyIdx];
    if (!s) return;
    const [zoom, zx, zy] = s.shot || [1, 0, 0];
    const cam = storyAct && storyActor
      ? window.KekkaiStoryCat.camera(storyAct, storyBg, storyBg.parentElement.clientWidth, storyBox.offsetTop, slideBg(s))
      : `translate(${((1 - zoom) * zx).toFixed(2)}%, ${((1 - zoom) * zy).toFixed(2)}%) scale(${zoom})`;
    storyBg.style.transform = cam;
    storyPortrait.parentElement.style.transform = cam;
  }
  window.addEventListener('resize', () => { if (storyOverlay.classList.contains('open')) aimStory(); });

  function renderStorySlide() {
    const s = storyQueue[storyIdx];
    const kind = slideKind(s);
    if (kind === 'cat') storyCatSeen = true;
    storyBox.dataset.kind = kind;
    storySpeaker.textContent = kind === 'cat' ? '墨丸' : s.speaker;
    setStoryBg(slideBg(s));
    // 墨丸說話時站在前面；別人說話時若他已登場就退到暗處；旁白不出現
    storyPortrait.classList.toggle('hidden', storyActor || !(kind === 'cat' || (storyCatSeen && kind !== 'narration')));
    storyPortrait.classList.toggle('dim', kind !== 'cat');
    const soon = storyQueue[storyIdx + 1];
    // 下一頁的圖先載好、解碼好，換頁才不會頓一下
    if (soon && storyOpts.chapter) {
      const src = STORY_BGS[slideBg(soon)];
      if (src) { const im = new Image(); im.src = src; im.decode().catch(() => {}); }
    }
    storyCounter.textContent = `${storyIdx + 1} / ${storyQueue.length}`;
    storySkipBtn.textContent = storyOpts.skipLabel || '略過';
    const isLast = storyIdx === storyQueue.length - 1;
    storyNextBtn.textContent = isLast ? (storyOpts.nextLabel || '開始封印') : '繼續';
    storyNextBtn.classList.toggle('show', isLast);
    playFx(s.fx);
    storyText.textContent = trText(s.text); // 先放整句量對話框多高，墨丸才不會被蓋住
    // 別人說話時，墨丸還在同一個地方就留在台上接著演
    const before = storyQueue[storyIdx - 1];
    storyAct = s.act || (storyAct && before && slideBg(before) === slideBg(s) && !storyOverlay.classList.contains('is-prologue') ? storyAct : '');
    aimStory();
    if (storyActor) window.KekkaiStoryCat.play(slideBg(s), storyAct, storyQueue.slice(storyIdx + 1).map((q) => q.act).filter(Boolean).slice(0, 2));
    typeText(s.text);
  }

  function closeStory() {
    if (typeTimer) clearInterval(typeTimer);
    typeTimer = null;
    if (window.KekkaiStoryFx) window.KekkaiStoryFx.stop();
    if (window.KekkaiStoryCat) window.KekkaiStoryCat.unmount();
    storyOverlay.classList.remove('open');
  }

  function advanceStory() {
    if (typeTimer) {
      finishTyping();
      return;
    }
    if (storyIdx < storyQueue.length - 1) {
      storyIdx++;
      renderStorySlide();
    } else {
      closeStory();
      if (storyOpts.onFinish) storyOpts.onFinish();
    }
  }

  storySkipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeStory();
    if (storyOpts.onSkip) storyOpts.onSkip();
    else if (storyOpts.onFinish) storyOpts.onFinish();
  });

  storyNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    advanceStory();
  });
  // 點畫面任何地方：還在打字就整句顯示，打完就下一句
  storyOverlay.addEventListener('click', () => {
    if (storyOverlay.classList.contains('open')) advanceStory();
  });

  function updateHomeUI() {
    if (homeRankName) homeRankName.textContent = getRankTitle();
    if (homeMagatamaVal) homeMagatamaVal.textContent = String(meta.magatama);
    if (playerNameInput && document.activeElement !== playerNameInput) playerNameInput.value = meta.playerName || '';
    updateCatTrayUI();
    updateHomeCoach();
    updateHomeCatGift();
    updateHomeCatAway();
    renderHomeTrophies();
    updateHomeOmikujiBtn();
    renderHomeFurniture();
    syncSumimaruAccessories();
    homeZukanBtn.classList.toggle('has-claim', anyChapterClaimable());
    setTabSeal(homeZukanSeal, '', chapterList().filter(chapterClaimable).length * CHAPTER_REWARD);
    {
      const open = dailyUnlocked();
      const doneToday = !!meta.daily.history[getTodayKey()];
      homeStampBtn.classList.toggle('has-claim', open && (weekClaimable() || !doneToday));
      setTabSeal(homeStampSeal, '', open && weekClaimable() ? WEEK_REWARD : 0); // 今天蓋了沒，急件卡上就看得到
    }

    const nextUnclearedIdx = LEVELS.findIndex((l) => !clearedSet.has(l.id));
    const startVerb = nextUnclearedIdx === -1 ? '重溫' : (nextUnclearedIdx === 0 ? '接取' : '繼續');
    homeStartVerb.textContent = startVerb;
    homeStartBtn.setAttribute('aria-label', `${startVerb}委託`);
    updateHomeCase(nextUnclearedIdx);
    if (homeNextGoal) {
      let goalText = '';
      if (!dailyUnlocked()) {
        const left = Math.max(1, 3 - clearedSet.size);
        goalText = `再 ${left} 話開放「每日急件」`;
      }
      homeNextGoal.textContent = goalText;
      homeNextGoal.classList.toggle('hidden', !goalText);
    }

    const dailyOpen = dailyUnlocked();
    homeModeRow.classList.toggle('hidden', !dailyOpen);
    homeProgressPill.classList.add('hidden'); // 只在點到未開放的東西時冒出來
    renderHomeNightCard();
    if (!dailyOpen) return;

    const dailyDone = meta.daily.lastDate === getTodayKey();
    if (!dailyDone) prepareDaily(); // 蓋過印的要重玩再排，省電
    const dailyYokai = Daily.dailyYokai(getTodayKey()).map((id) => YOKAI_BY_ID[id]).filter(Boolean);
    homeDailyYokai.replaceChildren(...dailyYokai.map((y) => {
      const fig = document.createElement('span');
      fig.className = 'fb-yk';
      if (y.img) {
        const im = document.createElement('img');
        im.src = y.img;
        im.alt = '';
        fig.appendChild(im);
      }
      const nm = document.createElement('span');
      nm.textContent = y.name;
      fig.appendChild(nm);
      return fig;
    }));
    const seals = dailyDone ? (meta.daily.seals || 0) : 0;
    homeDailyStamp.replaceChildren();
    homeDailyStamp.className = 'fb-stamp';
    if (seals) {
      const st = getStampStyle();
      const sw = document.createElement('span');
      sw.className = `stamp-swatch style-${st.id} tier-${seals}`;
      sw.textContent = st.char;
      homeDailyStamp.classList.add('inked');
      homeDailyStamp.appendChild(sw);
    } else {
      homeDailyStamp.textContent = dailyDone ? '結案' : '';
    }
    homeDailyStamp.classList.toggle('hidden', !dailyDone);
    homeDailyBtn.classList.toggle('is-done', dailyDone);
  }

  /** 底部選單的小朱印：有事要提醒時才蓋上 */
  /** 主頁圖示旁的小牌；有獎勵可領時直接寫能領多少勾玉 */
  function setTabSeal(el, text, reward = 0) {
    if (reward) el.innerHTML = magatamaHtml(reward, 'sm');
    else el.textContent = text;
    el.classList.toggle('is-reward', !!reward);
    el.classList.toggle('hidden', !text && !reward);
  }

  /** 主頁夜巡札：走到第幾夜，或今天的三盞燈（卷一未破前顯示還差幾話） */
  function renderHomeNightCard() {
    if (!nightUnlocked()) {
      homeEndlessBtn.classList.add('is-locked');
      homeEndlessLabel.textContent = `再 ${Math.max(1, 10 - clearedSet.size)} 話開放`;
      homeEndlessLamps.replaceChildren();
      return;
    }
    homeEndlessBtn.classList.remove('is-locked');
    // 走到一半寫第幾夜；沒在跑就只擺今天的三盞燈
    const run = meta.endless.run;
    const got = NIGHT_LAMPS.map((n) => !!todayPaid()[n - 1]);
    homeEndlessLabel.textContent = run ? `走到第 ${run.stage} 夜` : '';
    homeEndlessLamps.replaceChildren();
    if (run) return;
    got.forEach((on, i) => {
      const l = document.createElement('span');
      l.className = `yl sm${i === 2 ? ' sun' : ''}${on ? ' lit' : ''}`;
      homeEndlessLamps.appendChild(l);
    });
  }

  // 主頁的「下一件委託」卡：沒封印過的妖怪只給剪影，全部結案就請出玉藻前
  function updateHomeCase(idx) {
    updateCaseTraces(idx);
    const sealed = getSealedYokaiIds();
    const lvl = idx === -1 ? null : LEVELS[idx];
    if (!lvl) {
      const boss = YOKAI_BY_ID.tamamo;
      homeCaseNo.textContent = '結案';
      homeCaseTitle.textContent = boss ? boss.name : '';
      homeCaseImg.src = boss && boss.img ? boss.img : 'assets/tamamo.png';
      homeCaseImg.classList.remove('silhouette', 'hidden');
      homeCaseProg.replaceChildren();
      return;
    }
    homeCaseNo.textContent = `第 ${idx + 1} 話`;
    homeCaseTitle.textContent = lvl.title;
    // 雙妖同陣時挑第一隻有立繪的
    const ys = Solver.yokaiViews(lvl).map((v) => YOKAI_BY_ID[v.yokai.id]).filter(Boolean);
    const y = ys.find((it) => it.img) || null;
    homeCaseImg.classList.toggle('hidden', !y);
    if (y) {
      homeCaseImg.src = y.img;
      homeCaseImg.classList.toggle('silhouette', !sealed.has(y.id));
    }
    // 本章進度：已結案的委託一格一格亮起來
    const inChapter = LEVELS.filter((l) => l.chapter === lvl.chapter);
    const done = inChapter.filter((l) => clearedSet.has(l.id)).length;
    homeCaseProg.replaceChildren(...inChapter.map((_, i) => {
      const d = document.createElement('i');
      if (i < done) d.className = 'on';
      return d;
    }));
    homeCaseProg.setAttribute('aria-label', `${done} / ${inChapter.length}`);
  }

  const HOME_CAT_LINES = {
    1: [
      '「月台那邊又傳訊來了。快點。」',
      '「記住，別手滑把本貓也封進紅線裡。」',
      '「地下月台又在響了……今晚有得忙囉。」'
    ],
    2: [
      '「外面還在下雨，本貓才不想濕著爪子參拜呢。」',
      '「下雨天毛都塌了，快點封完回家。」',
      '「朧月神社的鐘聲不太對勁……小心點。」',
      '「小鈴的簡訊看完了嗎？看完了就出發！」'
    ],
    3: [
      '「稻荷巷的數字別全信，有些狐面會說謊。」',
      '「玉藻前就在前面了，手別抖啊主人。」',
      '「本貓鼻子很靈，假符紙一聞就知道。」'
    ],
    4: [
      '「……書自己翻開了。這次要抓緊本貓喔。」',
      '「那些從書裡逃出來的傢伙，全衝著我來的。」',
      '「紅線拉好了嗎？本貓可不打算回書裡。」'
    ],
    5: [
      '「老宅木板縫裡全是黑霧味，踩起來黏黏的真噁心。」',
      '「那些躲在澡堂跟走廊裡的傢伙，本貓一聞就找得到。」'
    ],
    6: [
      '「北山冷死了！紅繩拿穩一點，本貓尾巴都快結霜了。」',
      '「山野精怪比城裡野蠻得多，別跟牠們客氣。」'
    ],
    7: [
      '「海霧裡滿滿的鬼酒味……霧港古宅肯定藏著大家伙。」',
      '「木屐聲停在門口了。……你去開。」',
      '「浪聲這麼重，紅線可別被海風吹偏了喔。」'
    ],
    8: [
      '「枯井底下的怨氣衝得本貓鼻頭發酸……快點淨化完回去吧。」',
      '「就算以前住同一本書裡，變成惡鬼的傢伙也得乖乖入畫。」'
    ],
    9: [
      '「剛才那個雙尾的影子……沒什麼。走了。」',
      '「溪谷裡的傢伙都醒了。跟緊一點。」'
    ],
    '9b': [
      '「她說先回書裡等。……那就早點收工。」',
      '「八個頭的就在潭底。別往下看。」'
    ],
    10: [
      '「大江山的山風好冷……最後幾把鎖都在前頭了。」',
      '「鳥居後面那團光，不是天亮。」',
      '「天快亮了，主人，一起把卷十最後的妖氣收乾淨吧！」'
    ],
    any: [
      '「街角那個發光的鐵盒子……七十年前哪有自動販賣機這種東西啊。」',
      '「主人一直滑的那塊玻璃板是什麼？比《百鬼錄》還會吸人眼神耶。」',
      '「地鐵閘門嘟一聲就放人過了，以前要進結界還得對暗號呢。」',
      '「桌上那枝筆不是本貓推下去的。它自己滾的。」',
      '「剛才那聲？沒有聲音。你聽錯了。」'
    ],
    cleared: [
      '「一百隻都在書裡了。……半夜好吵。」',
      '「別以為封完就放假。街上還有急件。」',
      '「書不用鑰匙了。本貓留著，是因為你的桌子比較大。」'
    ],
    petHead: [
      '「呼嚕……才、才沒有覺得很舒服！」',
      '「只准摸額頭三下！再多要收十顆勾玉喔！」',
      '「嗯……你的手掌比暖桌還熱一點點啦。」',
      '「毛被你摸平了啦……算了，看在你最近辦案很辛苦。」'
    ],
    petHeadLv3: [
      '「呼嚕呼嚕……這次准你多摸兩下喔，手好暖。」',
      '「嗯……被你摸頭好像比曬太陽還舒服一點點。」'
    ],
    wake: [
      '「……嗯？誰？本貓剛剛才沒有睡著。」',
      '「吵醒式神是要付代價的，懂嗎？」',
      '「呼哇……有委託了嗎？」'
    ],
    petBelly: [
      '「別戳肚皮啦，毛亂掉本貓還要舔半天！」',
      '「幹嘛戳肚子！這可是式神的要害——再戳我要咬人囉！」',
      '「喂！那裡很癢啦，喵！」'
    ],
    petBellyLv3: [
      '「肚皮還是很癢啦……算了，看在我們這麼熟的份上不咬你。」',
      '「只准輕輕揉一下喔！毛亂了你要負責梳好。」'
    ],
    petTail: [
      '「不准扯項圈跟雙尾！這顆金鈴可是……總之不能碰！」',
      '「這兩條尾巴不是給你當毛線球玩的！」',
      '「（鈴鐺輕輕叮了一聲）……剛才那是風吹的，才不是本貓害羞！」'
    ],
    petTailLv5: [
      '「（雙尾輕輕勾住你的手腕）……只有你碰尾巴本貓才不會生氣喔。」',
      '「這顆金鈴跟雙尾，交給你守著的話……本貓很放心。」'
    ],
    bondHigh: [
      '「你剛才在看本貓？……看久一點也行。」',
      '「這間紅線事務所雖然破破舊舊的，但待在你旁邊還算不壞。」',
      '「七十年前我以為人類都只會使喚式神……算了，你勉強算例外。」'
    ],
    furn: {
      furn_kotatsu: ['「暖桌裡面的空間歸本貓，你只准把腳伸進來半隻！」', '「被爐才是最偉大的結界，誰都別想叫我出來。」'],
      furn_mokugyo: ['「叩、叩、叩！抓木魚比念經有效多了，對吧？」', '「新磨好的爪子，等會連大妖的紙邊都能劃破喔。」'],
      furn_kappa: ['「借河童那一頁來涼一下下巴，他才不會介意呢。」', '「冰冰涼涼的剛剛好……別吵，本貓在冥想。」'],
      furn_teaser: ['「我才不會上那種幼稚紙垂的當……（猛撲）……剛才那是測試反應速度！」', '「晃這麼快幹嘛啦！再晃一次本貓就咬斷它喔！」', '「哼，這種紙片本貓閉著眼睛都抓得到……喂，別往右邊晃，那邊是留聲機！」', '「這才不是玩！是在練習抓逃走的妖怪紙垂，懂不懂？」', '「……再一次。就一次。本貓剛剛只是腳滑。」']
    },
    // 短時間連戳太多次：墨丸生氣跳開，一陣子不給摸
    annoyed: [
      '「夠了喔！本貓的毛不是給你戳著玩的！」',
      '「戳戳戳……再戳本貓就搬去窗台上住！」',
      '「哼，本貓要去冷靜一下，別跟過來。」',
      '「你手很閒的話，去圈妖怪啦！」'
    ],
    // 生氣期間還在戳：照樣回嘴，只是口氣很差
    huffing: [
      '「還戳！本貓正在生氣耶，看不出來嗎？」',
      '「哼！（把頭撇開）」',
      '「……再戳也沒用，本貓現在不想被摸。」',
      '「喵嘶——！說了等一下啦！」'
    ],
    poke: [
      '「幹嘛戳本貓？摸一下要收十顆勾玉喔！」',
      '「呼嚕……才、才沒有覺得很舒服！」',
      '「本貓雙尾可是式神的驕傲，不准亂抓！」',
      '「再戳我就把你的紅線全咬斷喔，喵！」',
      '「別戳肚皮啦，毛亂掉本貓還要舔半天！」',
      '「等這單結案，本貓要吃雙倍柴魚片——不許賴帳喔。」',
      '「窗台的風景最好，主人你長太矮看不到吧？」',
      '「伸個懶腰而已，才不是在偷懶……這叫調整靈力！」',
      '「有空戳本貓，不如快點去把那隻妖怪收進書裡！」'
    ]
  };
  // after：過了第幾話才說得出口（先講會破梗）
  const SUMIMARU_SNACK_SECRETS = [
    { after: 2, t: '「盤面上多出來的『避』格紙貓是我剪的啦。有時候不小心剪歪耳朵，你可不准笑出來！」' },
    { after: 0, t: '「其實我超討厭下雨，可是每次你撐傘走夜路的時候，躲在你大衣領子裡還滿暖和的。」' },
    { after: 0, t: '「你別看我平常嘴硬，每次你在盤面上連錯兩次的時候，我比誰都還急著想幫你指路。」' },
    { after: 7, t: '「青行燈講到第九十九個故事時，我差點嘴快接了第一百個……幸好你手快把我的嘴捂住了！」' },
    { after: 10, t: '「脖子這顆金鈴平常不會響喔！只有大妖靠近，或者本貓……不小心講真話害羞時才會叮一聲。」' },
    { after: 17, t: '「每次打開河童那一頁都很涼，夏天我最喜歡把下巴擱在上面睡午覺。河童本人？大概不敢有意見吧。」' },
    { after: 31, t: '「其實『墨丸』這名字，是七十年前我剛被拉出《百鬼錄》、身上沾滿沒乾的墨汁時老宮司隨口取的。超土對吧……」' },
    { after: 48, t: '「上個月座敷童子偷偷跑出來跟我搶暖桌位子，結果兩隻一起睡著，害你找了半天。」' },
    { after: 87, t: '「貓又那一頁，本貓偶爾會翻一下。……怕書頁黏住而已。」' },
    { after: 100, t: '「老宮司當年把第二把鑰匙藏在我身上時說：『小黑貓，等下一個肯替妖怪收尾的人出現再醒來吧。』……應該就是你吧。」' }
  ];
  const passedEp = (n) => n === 0 || (LEVELS[n - 1] && clearedSet.has(LEVELS[n - 1].id));
  let homeCatCursor = 0;

  function pickStageBgm(lvl) {
    if (!lvl) return 'home';
    const hasGreat = Solver.yokaiViews(lvl).some((v) => {
      const y = YOKAI_BY_ID[v.yokai.id];
      return y && y.rank === '大妖';
    });
    if (hasGreat || (isEndlessMode && endlessRun.stage >= 6)) return 'boss';
    const ch = Number(lvl.chapter || 1);
    if (ch <= 1) return 'ch1';
    if (ch === 2) return 'ch2';
    if (ch === 3) return 'ch3';
    if (ch >= 4 && ch <= 10) return `vol${ch}`;
    return 'ch3';
  }

  const RANK_TIERS = [
    { score: 0, title: '見習結界師' },
    { score: 10, title: '巡夜結界師' },
    { score: 40, title: '破邪結界師' },
    { score: 90, title: '鎮魂結界師' },
    { score: 150, title: '陰陽大結界師' }
  ];
  function renderRankPopover() {
    if (!homeRankPopover) return;
    const sealed = getSealedYokaiIds().size;
    const shrineLv = shrineTotalLv();
    const bestNight = meta.endless.best || 0;
    const score = sealed * 2 + shrineLv * 2 + Math.floor(bestNight / 3);
    const cur = getRankTitle();
    const next = RANK_TIERS.find((t) => t.score > score);
    const pct = next ? Math.round((score / next.score) * 100) : 100;
    const info = getCatBondInfo();
    const today = getCatBondToday();
    const buff = meta.cat && meta.cat.buff && meta.cat.buff.left > 0 ? meta.cat.buff : null;
    // 平常只有兩條進度與點心；算分、位階表、今日上限都收進「？」
    homeRankPopover.innerHTML = `
      <div class="rank-prog"><img src="assets/home/ic_stamp.webp" alt="" /><span class="rank-bar"><i style="width:${pct}%"></i></span><b>${next ? `${score}／${next.score}` : score}</b><button class="rank-help" type="button" aria-label="分數怎麼來" aria-expanded="${rankHelpOpen}">？</button></div>
      <div class="rank-more${rankHelpOpen ? '' : ' hidden'}">
        <div class="rank-how"><span>封印一隻妖怪</span><b>+2</b><span>古社修繕一級</span><b>+2</b><span>夜巡最高每 3 夜</span><b>+1</b></div>
        ${RANK_TIERS.map((t) => `<div class="rank-tier${t.title === cur ? ' cur' : ''}"><span>${t.title}</span><span>${t.score}</span></div>`).join('')}
      </div>
      <div class="rank-cat-row">
        <img src="assets/sumi_sprites/head_peek.webp" alt="墨丸" />
        <div class="rank-cat-main">
          <div class="rank-cat-t"><b>${info.title}</b><span>${info.nextMin ? `${info.bond}／${info.nextMin}` : 'MAX'}</span></div>
          <span class="rank-bar"><i style="width:${info.pct}%"></i></span>
        </div>
      </div>
      ${info.nextMin ? `<div class="rank-more rank-how${rankHelpOpen ? '' : ' hidden'}"><span>今天摸墨丸</span><b>${today.pet}／${CAT_BOND_DAILY.pet}</b><span>今天餵點心</span><b>${today.feed}／${CAT_BOND_DAILY.feed}</b><span>今天的委託</span><b>${today.play}／${CAT_BOND_DAILY.play}</b></div>` : ''}
      ${buff ? `<div class="rank-buff"><i>✦</i><span>${buff.name}</span></div>` : ''}
      <div class="rank-snacks${rankHelpOpen ? ' hidden' : ''}">${CAT_SNACKS.map((s) => {
        const n = meta.items[s.id] || 0;
        return `<button type="button" class="rank-snack${n ? ' is-owned' : ''}" data-snack="${s.id}" aria-label="${s.name}">${SUMI_SNACK_SVGS[s.id]}<span>${n ? `<em>餵</em><b>×${n}</b>` : magatamaHtml(s.cost)}</span></button>`;
      }).join('')}</div>
      <button type="button" class="rank-diary-btn${rankHelpOpen ? ' hidden' : ''}" data-open-diary="1"><img src="assets/home/ic_book.webp" alt="" /><span>街角小記</span><b>${(meta.cat && Array.isArray(meta.cat.diary) ? meta.cat.diary.length : 0)}／12</b></button>`;
  }
  let rankHelpOpen = false;
  if (homeRankPopover) {
    homeRankPopover.addEventListener('click', (e) => {
      e.stopPropagation(); // 重畫後按鈕已不在面板裡，別讓外面誤判成點到別處
      if (e.target.closest('.rank-help')) {
        rankHelpOpen = !rankHelpOpen;
        renderRankPopover();
        return;
      }
      if (e.target.closest('[data-open-diary]')) {
        setActivePopover(null);
        openCatDiary();
        return;
      }
      const btn = e.target.closest('[data-snack]');
      if (!btn) return;
      setActivePopover(null); // 收起面板，才看得到墨丸的反應
      if (meta.items[btn.dataset.snack] > 0) { feedSumimaru(btn.dataset.snack); return; }
      // 沒有存貨：帶去商店的墨丸分頁
      shopTab = 'sumimaru';
      shopTry = null;
      renderShrineModal();
      shrineOverlay.classList.add('open');
    });
  }
  // 主頁浮動視窗互斥控制（稱號與墨丸／留聲機）
  let activePopover = null;
  function setActivePopover(id) {
    activePopover = id || null;
    if (homeRankPopover) {
      const open = activePopover === 'rank';
      if (open) { rankHelpOpen = false; renderRankPopover(); }
      homeRankPopover.classList.toggle('hidden', !open);
    }
    const recPop = document.getElementById('homeRecordPop');
    if (recPop) {
      const open = activePopover === 'record';
      if (open) renderRecordPop();
      recPop.classList.toggle('hidden', !open);
      if (open) placeRecordPop();
    }
  }
  document.addEventListener('click', (e) => {
    if (!activePopover) return;
    const recPop = document.getElementById('homeRecordPop');
    const gramBtn = document.getElementById('homeGramophone');
    const inAny = [homeRankPopover, homeRankTitle, recPop, gramBtn]
      .some((el) => el && el.contains(e.target));
    if (!inAny) setActivePopover(null);
  });

  if (homeRankTitle && homeRankPopover) {
    homeRankTitle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (homeCoachActive() && homeCoachStep === 1) endHomeCoach();
      setActivePopover(activePopover === 'rank' ? null : 'rank');
    });
  }

  function getPlayerName() {
    return (meta && meta.playerName) ? meta.playerName : '主人';
  }

  function personalizeCatText(text) {
    if (!text) return '';
    return String(text).replace(/主人/g, getPlayerName());
  }

  function resetHomeIdleTimer() {
    clearTimeout(homeIdleTimer);
    if (!homeScreen || homeScreen.classList.contains('hidden')) return;
    homeIdleTimer = setTimeout(() => {
      if (homeScreen.classList.contains('hidden') || document.querySelector('.overlay.open')) return;
      if (homeCaseCat && homeCaseCat.matches('.coach-call, .is-beckon, .is-rubbing, .is-petted, .is-gazing')) { resetHomeIdleTimer(); return; } // 正在提醒或被摸，不打瞌睡
      isCatDozing = true; // 下一個動作就去躺下睡（pickNextAction），不要坐著閉眼
    }, 90000); // 一分半沒人理才打瞌睡
  }

  function wakeHomeCat(showLine = false) {
    const wasDozing = isCatDozing;
    if (isCatDozing) {
      isCatDozing = false;
      if (showLine) {
        const line = (getCatCircadian() === 'day' && Math.random() < 0.5)
          ? '「……白天太陽刺眼，吵醒本貓幹嘛。」'
          : HOME_CAT_LINES.wake[Math.floor(Math.random() * HOME_CAT_LINES.wake.length)];
        showHomeCatLine(line);
      }
    }
    resetHomeIdleTimer();
    return wasDozing;
  }

  if (homeScreen) {
    homeScreen.addEventListener('pointerdown', () => wakeHomeCat(false), { passive: true });
  }
  if (homeCaseCat) {
    homeCaseCat.addEventListener('pointerenter', () => {
      if (isCatDozing) wakeHomeCat(true);
    });
  }
  if (savePlayerNameBtn && playerNameInput) {
    savePlayerNameBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = String(playerNameInput.value || '').trim().slice(0, 6);
      meta.playerName = val;
      saveMeta();
      setHomeSettings(false);
      setSumimaruMood('happy', 1000, 'home');
      showHomeCatLine(`「${getPlayerName()}……嗯，這樣叫起來還挺順口的嘛！」`);
    });
  }

  let homeCatBubbleTimer = null;
  let homeCatLineAt = 0; // 上一次開口的時間
  /** 墨丸說的話放進泡泡：先翻譯，再拿掉整句外面的引號，標點後可以換行 */
  function catSpeech(line) {
    if (!line) return '';
    let said = window.KekkaiI18n ? window.KekkaiI18n.tr(line) || line : line;
    said = said.replace(/^(墨丸：|Sumimaru: )/, '');
    // 整句包在一對引號裡才拿掉；裡面還有「妖術名」之類的引號就照留
    const raw = line.replace(/^墨丸：/, '');
    let depth = 0;
    const wrapped = raw[0] === '「' && [...raw].findIndex((ch) => (depth += ch === '「' ? 1 : ch === '」' ? -1 : 0) === 0) === [...raw].length - 1;
    if (wrapped && /^[「\x22]/.test(said) && /[」\x22]$/.test(said)) said = said.slice(1, -1);
    return said.replace(/([，。！？、…」])(?=[^，。！？、…」：）])/g, '$1\u200b');
  }

  /** 泡泡一次最多兩行：長台詞照句子拆成幾頁 */
  function catPages(said) {
    const latin = window.KekkaiI18n && window.KekkaiI18n.lang === 'en';
    const parts = said.match(latin ? /.+?[.!?…]+[\x22”]?(?:\s+|$)|.+$/g : /[^。！？]+[。！？\u200b]*(?:……)?\u200b?|[。！？…\u200b]+/g) || [said];
    const pages = [];
    parts.forEach((s) => {
      const last = pages.length - 1;
      if (last >= 0 && (pages[last] + s).replace(/\u200b/g, '').length <= (latin ? 44 : 22)) pages[last] += s;
      else pages.push(s);
    });
    return pages;
  }
  const CAT_PAGE_MS = 2800;
  let homeCatPageTimer = null;

  /** replies：[{ t: 玩家的回話, then: 墨丸接的話或要做的事 }]，最多兩個 */
  function showHomeCatLine(line, replies = null) {
    if (!homeCatBubble || !line || isCatAway) return;
    if (!window.KekkaiI18n && document.readyState === 'loading') { // 翻譯檔排在後面載入，開場第一句要等它
      document.addEventListener('DOMContentLoaded', () => showHomeCatLine(line, replies), { once: true });
      return;
    }
    const said = catSpeech(personalizeCatText(line));
    const pages = replies ? [said] : catPages(said);
    const turnPage = (i) => {
      homeCatBubble.textContent = pages[i];
      if (pages[i + 1]) homeCatPageTimer = setTimeout(() => turnPage(i + 1), CAT_PAGE_MS);
    };
    clearTimeout(homeCatPageTimer);
    turnPage(0);
    homeCatBubble.classList.toggle('has-replies', !!replies);
    if (replies) {
      const row = document.createElement('span');
      row.className = 'cat-replies';
      replies.forEach((rep) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = rep.t;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          if (homeCatBubble.classList.contains('is-faded')) return;
          Audio.ensureContext();
          if (Audio.playSafe) Audio.playSafe();
          homeCatEndHold();
          if (typeof rep.then === 'function') {
            homeCatBubble.classList.add('is-faded');
            rep.then();
          } else {
            setSumimaruMood(rep.mood || 'happy', 1000, 'home');
            showHomeCatLine(rep.then);
          }
        });
        row.appendChild(b);
      });
      homeCatBubble.appendChild(row);
    }
    homeCatLineAt = performance.now();
    homeCatBubble.classList.remove('hidden', 'is-faded');
    homeCatBubble.classList.remove('pop');
    void homeCatBubble.offsetWidth;
    homeCatBubble.classList.add('pop');
    clearTimeout(homeCatBubbleTimer);
    homeCatBubbleTimer = setTimeout(() => {
      homeCatBubble.classList.add('is-faded');
    }, replies ? 14000 : Math.max(8000, pages.length * CAT_PAGE_MS + 2500));
  }

  const CAT_ACC_LINES = {
    acc_ribbon: {
      equip: '「小鈴綁的蝴蝶結……走路叮噹響的，別一直盯著看！」',
      home: ['「小鈴送的紅白結，其實還挺配本貓的黑毛吧？」']
    },
    acc_raincoat: {
      equip: '「唔……穿這件黃雨衣耳朵都悶住了，下完雨立刻脫掉喔！」',
      home: ['「穿著小黃雨衣連水窪都不怕了……才怪，本貓還是討厭淋濕。」']
    },
    acc_foxmask: {
      equip: '「側戴狐面叫作辦案偽裝，才不是在學稻荷巷那些狐狸！」',
      home: ['「戴上這張小狐面，連九尾的眼線都認不出本貓吧。」']
    },
    acc_glasses: {
      equip: '「老宮司的眼鏡一直滑下來啦……咳，不過看起來是不是挺有學問？」',
      home: ['「老宮司以前就是戴這副眼鏡改符紙的。……別動，滑下來本貓自己推。」']
    },
    acc_kabuto: {
      equip: '「廢符紙摺的武士兜，戴起來還蠻威風的嘛！」',
      home: ['「用紙摺頭盔當鎧甲，這就是現代結界師的節約精神吧。」']
    },
    acc_nekomata: {
      equip: '「七十年前的雙尾青火……哼，別被本貓本來的樣子嚇到了。」',
      home: ['「用原本的姿態待在事務所，空氣都涼快起來了呢。」']
    }
  };

  function isFullMoonNow(d = new Date()) {
    const synodic = 29.53058867;
    const ref = Date.UTC(2000, 0, 6, 18, 14, 0);
    const days = (d.getTime() - ref) / 86400000;
    const phase = ((days % synodic) + synodic) % synodic / synodic;
    return phase >= 0.45 && phase <= 0.55;
  }

  const CAT_HOLIDAY_LINES = {
    '01-01': '「新年到了？嗯，本貓的新年願望是罐頭加倍。紅線也別鬆了。」',
    '02-14': '「街上都是巧克力味……本貓不能吃，你少在事務所炫耀。」',
    '02-22': '「今天是什麼日子？不用本貓提醒吧？點心拿來，摸頭免費加三下。」',
    '07-07': '「今晚抬頭看天上的人特別多。……本貓在看有沒有妖怪混在紙籤裡。」',
    '10-31': '「今晚街上一堆人類打扮成妖怪……吵死了，害本貓差點誤封。」',
    '12-21': '「今晚最長，正好適合窩在暖桌裡守夜。……湯圓分本貓聞一下就好。」',
    '12-22': '「今晚最長，正好適合窩在暖桌裡守夜。……湯圓分本貓聞一下就好。」',
    '12-24': '「屋頂上剛才好像有鈴鐺聲飛過去？……算了，只要沒掉進煙囪就不關本貓的事。」',
    '12-25': '「屋頂上剛才好像有鈴鐺聲飛過去？……算了，只要沒掉進煙囪就不關本貓的事。」',
    '12-31': '「今年最後一夜了。多虧你手腳還算俐落，明年也繼續罩著本貓吧。」'
  };
  const CAT_LUNAR_NY = new Set(['2026-02-16', '2026-02-17', '2027-02-05', '2027-02-06', '2028-01-25', '2028-01-26', '2029-02-12', '2029-02-13', '2030-02-02', '2030-02-03']);
  const CAT_MID_AUTUMN = new Set(['2026-09-25', '2027-09-15', '2028-10-03', '2029-09-22', '2030-09-12']);

  function getHolidayGreetingLine(d = new Date()) {
    const q = new URLSearchParams(location.search).get('holiday');
    if (q) {
      if (q === 'lny') return '「外面鞭炮聲吵死貓了……你靠過來點，本貓才不是怕吵。」';
      if (q === 'moon') return '「今晚月亮圓得太犯規了。月餅別掉了，本貓幫你盯著窗外。」';
      if (CAT_HOLIDAY_LINES[q]) return CAT_HOLIDAY_LINES[q];
    }
    const y = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const ymd = `${y}-${mm}-${dd}`;
    if (CAT_LUNAR_NY.has(ymd)) return '「外面鞭炮聲吵死貓了……你靠過來點，本貓才不是怕吵。」';
    if (CAT_MID_AUTUMN.has(ymd)) return '「今晚月亮圓得太犯規了。月餅別掉了，本貓幫你盯著窗外。」';
    return CAT_HOLIDAY_LINES[`${mm}-${dd}`] || '';
  }

  function getTimeGreetingLine(d = new Date()) {
    const h = d.getHours();
    if (h >= 0 && h <= 4) return '「都這個時間了。……坐吧，本貓也還沒睡。」';
    if (h >= 5 && h <= 10) return '「早。紅線幫你理好了。……順手而已。」';
    if (h >= 11 && h <= 16) return '「白天妖怪少。正好把欠的補一補。」';
    if (h >= 17 && h <= 19) return '「天快黑了。紅線跟符紙點一點。」';
    return '「開門了。今晚先接哪一張？」';
  }

  const CAT_EGG_NOW = new Set((new URLSearchParams(location.search).get('egg') || '').split(',').filter(Boolean));
  function getCatCircadian(h = new Date().getHours()) {
    if (h >= 6 && h <= 16) return 'day';
    if (h >= 17 && h <= 19) return 'dusk';
    if (h >= 23 || h <= 4) return 'late';
    return 'evening';
  }
  const CAT_PREF_QUESTIONS = [
    { key: 'taste', q: '「順口問一句，你吃甜的還是鹹的？」', a: [['甜的', 'sweet', '「哦，記下了。下次路過糰子攤本貓會順便看一眼。」'], ['鹹的', 'savory', '「行吧，跟本貓吃柴魚乾差不多。」']] },
    { key: 'rain', q: '「下雨天你喜歡出門還是窩在家？」', a: [['窩在家', 'home', '「算你懂。毛淋濕麻煩死了。」'], ['出門', 'out', '「……人類真是奇怪。記得撐傘啊。」', 'shock']] },
    { key: 'night', q: '「你平常都這麼晚睡嗎？」', a: [['常熬夜', 'owl', '「剛好。本貓半夜精神最好，以後一起守夜。」'], ['偶爾啦', 'early', '「那就快封完這張去睡。別害本貓陪你打哈欠。」']] },
    { key: 'warm', q: '「天冷的時候，你靠暖爐還是裹棉被？」', a: [['靠暖爐', 'heater', '「好，暖桌左邊先幫你留半個位子。」'], ['裹棉被', 'quilt', '「……棉被角歸本貓，這點沒得商量。」']] },
    { key: 'tea', q: '「晚上辦案，你配熱茶還是冰飲？」', a: [['熱茶', 'hot', '「嗯，茶杯別放太靠桌邊，本貓不敢保證不碰倒。」'], ['冰飲', 'cold', '「半夜喝冰的……算了，肚子痛本貓不負責喔。」', 'shock']] },
    { key: 'walk', q: '「要出門透氣的話，你選高處還是小巷？」', a: [['高處', 'high', '「眼光不錯，屋簷吹風最舒服了。」'], ['小巷', 'alley', '「小巷裡藏的有趣東西確實比較多。」']] }
  ];
  const CAT_PREF_RECALLS = {
    taste: {
      sweet: '「剛才路過點心攤，記得你愛吃甜的就多看了一眼。……才不是想吃。」',
      savory: '「記得你愛吃鹹的，今晚要不要順便煮鍋柴魚湯？」'
    },
    rain: {
      home: '「你不是說下雨最愛窩在家嗎？正好，今晚別出門了。」',
      out: '「外面起風了，你那種愛亂跑的個性可別淋著回來。」'
    },
    night: {
      owl: '「就知道你這時間還沒睡。……坐吧，本貓剛好也醒著。」',
      early: '「別拖太晚啊，你之前說不常熬夜的。」'
    },
    warm: {
      heater: '「暖爐旁最舒服的位子本貓先幫你暖好了。……分你一半。」',
      quilt: '「你說過愛裹棉被嘛。等會結案了，被角借本貓踩一下。」'
    },
    tea: {
      hot: '「要泡熱茶的話順便幫本貓倒碗溫水，謝啦。」',
      cold: '「又喝冰的？你這人類腸胃倒挺硬朗的嘛。」'
    },
    walk: {
      high: '「剛才在屋簷吹風，想到你也喜歡高處，視野真的不錯。」',
      alley: '「巷子裡安安靜靜的，難怪你愛往那邊晃。」'
    }
  };
  let catPrefAskedThisVisit = false;
  const CAT_PATROL_LABEL = { eave: '屋簷', fish: '魚街', shrine: '神社' };
  const CAT_PATROL_NOTES = {
    eave: {
      dango: [
        '「雨棚上暖烘烘的，本貓順手巡了一圈。樓下有人掉了半顆糰子，聞起來還行，但本貓很有骨氣沒吃喔！」',
        '「沿著瓦片走了半條街，順手把鬆掉的瓦片踩回去了。對了，屋簷角落撿到這點勾玉。」'
      ],
      catnip: [
        '「剛才在轉角撞見一隻紙傘歪掉的小妖，借牠的頭蹭了兩下。風裡飄著貓草味，順便帶回來給你看看。」',
        '「今晚屋頂的風很舒服，本貓多待了一會兒。別誤會，是在替你盯著巷口！」'
      ]
    },
    fish: {
      dango: [
        '「魚攤剛收攤，老闆娘多塞了一小塊油紙給我。別問本貓怎麼跟她混熟的，這是式神的機密。」',
        '「魚街後面那隻三花今天又想搶本貓的地盤，三兩下就瞪跑了。順便叼回這個。」'
      ],
      catnip: [
        '「巷口多了一個尺寸剛好的紙箱！本貓試躺了十分鐘確定很穩……下次記得買罐頭慰勞巡街。」',
        '「魚街水溝蓋暖暖的，本貓順道幫你聽了半個鐘頭的八卦。勾玉收好，別掉了。」'
      ]
    },
    shrine: {
      dango: [
        '「石階上有月亮照下來，本貓坐在燈籠影子裡看飛蛾撞燈。順手把這東西撥回來了。」',
        '「鳥居底下今天沒下雨，乾乾爽爽的很好睡……咳，我是說很適合守夜。」'
      ],
      catnip: [
        '「鳥居旁長了一叢野草，本貓咬了一口發現不是你那種……總之快點給我真的貓草啦！」',
        '「剛才在神社石階跟一隻紙燈籠打了照面，牠嚇得往回飄。本貓威風吧？」'
      ]
    }
  };
  const CAT_GIFT_LINES = { eave: '「屋簷上撿的。收著。」', fish: '「魚街撿的。收著。」', shrine: '「神社撿的。收著。」' };
  let pendingCatGiftBonus = 0;
  let pendingCatGiftId = '';
  let isCatAway = false;
  let catBackTimer = null;
  const CAT_BACK_MS = 5000; // 出門後多久自己回來
  let catAwayChecked = false;
  let catHuffClassTimer = null;

  let catDiaryPick = '';
  /** 十二格：收到的放插畫，沒收到的放要餵的點心；點一格在下面看內容 */
  function renderCatDiary() {
    if (!catDiaryList || !catDiaryCount) return;
    const tr = (t) => (window.KekkaiI18n ? window.KekkaiI18n.tr(t) || t : t);
    const saved = (meta.cat && Array.isArray(meta.cat.diary)) ? meta.cat.diary : [];
    const owned = CAT_EGG_NOW.has('diary') && !saved.length ? ['eave_catnip_0', 'fish_catnip_0', 'shrine_dango_0'] : saved;
    const pick = catDiaryPick || owned[owned.length - 1] || 'eave_dango_0';
    catDiaryCount.textContent = `${owned.length}／12`;
    const rows = Object.keys(CAT_PATROL_NOTES).map((spot) => {
      const cells = CAT_SNACKS.flatMap((snack) => CAT_PATROL_NOTES[spot][snack.id].map((_, i) => {
        const id = `${spot}_${snack.id}_${i}`;
        const has = owned.includes(id);
        return `<button type="button" class="cat-diary-cell${id === pick ? ' is-on' : ''}" data-note="${id}" aria-label="${tr(CAT_PATROL_LABEL[spot])}">${has
          ? `<img class="is-pic" src="assets/ink/patrol_${spot}.webp?v=2" alt="" />`
          : `<img src="assets/sumi_icons/${snack.id}.png" alt="" />`}</button>`;
      })).join('');
      return `<div class="cat-diary-row"><span>${tr(CAT_PATROL_LABEL[spot])}</span>${cells}</div>`;
    }).join('');
    const [spot, snackId, idx] = pick.split('_');
    const snackName = CAT_SNACKS.find((x) => x.id === snackId).name;
    const note = owned.includes(pick) ? CAT_PATROL_NOTES[spot][snackId][Number(idx)] : `餵${snackName}，等墨丸從${CAT_PATROL_LABEL[spot]}回來。`;
    catDiaryList.innerHTML = `${rows}<p class="cat-diary-txt"></p>`;
    catDiaryList.querySelector('.cat-diary-txt').textContent = tr(note);
  }
  if (catDiaryList) {
    catDiaryList.addEventListener('click', (e) => {
      const cell = e.target.closest('[data-note]');
      if (!cell) return;
      catDiaryPick = cell.dataset.note;
      renderCatDiary();
      if (Audio && Audio.playSafe) Audio.playSafe();
    });
  }

  function openCatDiary() {
    if (!catDiaryOverlay) return;
    catDiaryPick = '';
    renderCatDiary();
    catDiaryOverlay.classList.add('open');
  }
  if (catDiaryCloseBtn) catDiaryCloseBtn.addEventListener('click', () => catDiaryOverlay && catDiaryOverlay.classList.remove('open'));
  if (catDiaryOverlay) catDiaryOverlay.addEventListener('click', (e) => { if (e.target === catDiaryOverlay) catDiaryOverlay.classList.remove('open'); });

  function updateHomeCatGift() {
    if (!homeCatGift) return;
    const show = !isCatAway && !homeCaseCat.querySelector('.cat-carry') && (!meta.cat || meta.cat.giftDate !== getTodayKey() || CAT_EGG_NOW.has('gift'));
    homeCatGift.classList.toggle('hidden', !show);
  }

  function updateHomeCatAway() {
    if (!homeCaseCat || !homeCatAway) return;
    if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null, giftDate: '' };
    if (!catAwayChecked) {
      catAwayChecked = true;
      const last = meta.cat.lastHomeAt || 0;
      const awayLong = last > 0 && Date.now() - last >= 20 * 60 * 1000;
      const awayChance = getCatCircadian() === 'dusk' ? 0.38 : 0.22;
      if (CAT_EGG_NOW.has('away') || (clearedSet.size >= 2 && !homeCoachActive() && awayLong && Math.random() < awayChance)) {
        isCatAway = true;
      }
    }
    meta.cat.lastHomeAt = Date.now();
    homeCaseCat.classList.toggle('is-away', isCatAway);
    homeCatAway.classList.toggle('hidden', !isCatAway);
    if (isCatAway) {
      if (homeCatBubble) homeCatBubble.classList.add('hidden');
      updateHomeCatGift(); // 包袱在牠嘴上，櫃頂先不放
      if (!catBackTimer) catBackTimer = setTimeout(() => catComeBack(false), CAT_BACK_MS);
    }
  }

  /** 墨丸回來：有包袱就叼著，跳上櫃頂才開口。rung＝被搖鈴叫回來 */
  function catComeBack(rung) {
    clearTimeout(catBackTimer);
    catBackTimer = null;
    if (!isCatAway || !homeCaseCat) return;
    isCatAway = false;
    homeCaseCat.classList.remove('is-away', 'hop', 'tilt', 'puff');
    if (homeCatAway) homeCatAway.classList.add('hidden');
    const hasGift = !!homeCatGift && meta.cat.giftDate !== getTodayKey();
    if (hasGift) {
      const carry = document.createElement('span');
      carry.className = 'cat-carry';
      carry.appendChild(homeCatGift.querySelector('svg').cloneNode(true));
      homeCaseCat.appendChild(carry);
      setTimeout(() => { carry.remove(); updateHomeCatGift(); }, 3200);
    }
    if (homeScreen.classList.contains('hidden')) return; // 已經進關卡，安靜回來就好
    if (rung && Audio && Audio.playHint) Audio.playHint();
    if (rung && Audio && Audio.playMew) Audio.playMew('head');
    setSumimaruMood('curious', 1200, 'home');
    const say = () => showHomeCatLine(rung ? '「……叫什麼叫，本貓本來就打算回來了。」' : hasGift ? '「回來了。這個給你。」' : '「回來了。」');
    // 正在跳就等落地；一直等不到就原地說
    const land = (tries) => {
      homeCatEndHold();
      if (homeCatPerform('talk', { ms: 5000, say })) return;
      if (tries > 0) setTimeout(() => land(tries - 1), 300); else say();
    };
    land(8);
  }

  if (homeCatBellBtn) {
    homeCatBellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      catComeBack(true);
    });
  }

  if (homeCatGift) {
    homeCatGift.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null, giftDate: '' };
      if (meta.cat.giftDate === getTodayKey() && !CAT_EGG_NOW.has('gift')) return;
      const snack = meta.cat.favSnack || 'catnip';
      const got = Array.isArray(meta.cat.diary) ? meta.cat.diary : [];
      // 去哪裡由墨丸自己決定：還有沒收過見聞的地方先去
      const spots = Object.keys(CAT_PATROL_NOTES);
      const fresher = spots.filter((k) => (CAT_PATROL_NOTES[k][snack] || []).some((_, i) => !got.includes(`${k}_${snack}_${i}`)));
      const spot = pickOne(fresher.length ? fresher : spots);
      const notes = CAT_PATROL_NOTES[spot][snack] || CAT_PATROL_NOTES[spot].catnip;
      const fresh = notes.map((_, i) => i).filter((i) => !got.includes(`${spot}_${snack}_${i}`));
      const idx = fresh.length ? pickOne(fresh) : Math.floor(Math.random() * notes.length);
      pendingCatGiftId = `${spot}_${snack}_${idx}`;
      pendingCatGiftBonus = 12 + Math.floor(Math.random() * 9);
      if (catGiftOverlay && catGiftBody && catGiftReward) {
        if (catGiftPlace) catGiftPlace.textContent = window.KekkaiI18n ? window.KekkaiI18n.tr(CAT_PATROL_LABEL[spot] || '屋簷') : (CAT_PATROL_LABEL[spot] || '屋簷');
        if (catGiftArt) catGiftArt.src = `assets/ink/patrol_${spot}.webp?v=2`;
        catGiftBody.textContent = window.KekkaiI18n ? window.KekkaiI18n.tr(notes[idx]) : notes[idx];
        catGiftReward.innerHTML = `<span>${MAGATAMA_SVG}<b>+${pendingCatGiftBonus}</b></span><span><img src="assets/sumi_sprites/head_peek.webp" alt="" /><b>+1</b></span>`;
        catGiftOverlay.classList.add('open');
      } else {
        claimCatGift();
      }
    });
  }

  function claimCatGift() {
    if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null, giftDate: '' };
    if (meta.cat.giftDate === getTodayKey() && !CAT_EGG_NOW.has('gift')) {
      if (catGiftOverlay) catGiftOverlay.classList.remove('open');
      return;
    }
    const bonus = pendingCatGiftBonus || (12 + Math.floor(Math.random() * 9));
    pendingCatGiftBonus = 0;
    meta.cat.giftDate = getTodayKey();
    const giftSpot = pendingCatGiftId.split('_')[0];
    if (pendingCatGiftId) {
      if (!Array.isArray(meta.cat.diary)) meta.cat.diary = [];
      if (!meta.cat.diary.includes(pendingCatGiftId)) meta.cat.diary.push(pendingCatGiftId);
      pendingCatGiftId = '';
    }
    meta.magatama += bonus;
    addCatBond(1, 'play');
    saveMeta();
    if (catGiftOverlay) catGiftOverlay.classList.remove('open');
    spawnCatFloatIcon(`${MAGATAMA_SVG}+${bonus}`, homeCatGift, 'is-gain'); // 包袱收起來之前先量位置
    updateHomeUI();
    if (Audio && Audio.playHint) Audio.playHint();
    setSumimaruMood('happy', 1200, 'home');
    showHomeCatLine(CAT_GIFT_LINES[giftSpot] || CAT_GIFT_LINES.eave);
  }

  if (catGiftOkBtn) catGiftOkBtn.addEventListener('click', claimCatGift);
  if (catGiftOverlay) catGiftOverlay.addEventListener('click', (e) => { if (e.target === catGiftOverlay) claimCatGift(); });

  // ---------- 3. 墨丸指路（免費邏輯提示） ----------
  function findGuideClue(lvl) {
    if (!lvl || !lvl.clues) return null;
    const { rows, cols } = lvl;
    const { H, V } = extractBoundary(grid, rows, cols);
    const unsatisfied = [];
    for (const cl of lvl.clues) {
      if (cl.liar) continue;
      const cnt = countCellEdges(H, V, cl.r, cl.c);
      if (cnt !== cl.val) unsatisfied.push(cl);
    }
    const zeroClue = unsatisfied.find((cl) => cl.val === 0);
    if (zeroClue) {
      return { r: zeroClue.r, c: zeroClue.c, msg: '墨丸指路：「先看這張 0 號符紙！它周圍 4 格都不能進紅線，先標成圈外。」' };
    }
    const highClue = unsatisfied.find((cl) => cl.val >= 3);
    if (highClue) {
      return { r: highClue.r, c: highClue.c, msg: '墨丸指路：「看看這張高數字符紙，它周圍幾乎全得貼著紅線喔！」' };
    }
    if (unsatisfied.length) {
      const pick = findHintCandidate(lvl);
      let best = unsatisfied[0];
      if (pick) {
        let bestD = Infinity;
        for (const cl of unsatisfied) {
          const d = Math.abs(cl.r - pick.r) + Math.abs(cl.c - pick.c);
          if (d < bestD) { bestD = d; best = cl; }
        }
      }
      return { r: best.r, c: best.c, msg: '墨丸指路：「從這張還沒蓋章的符紙下手，數數它還差幾條紅線！」' };
    }
    return { r: -1, c: -1, msg: '墨丸指路：「符紙都對上了！檢查一下紅線有沒有連成一整塊，或直接發動結界！」' };
  }

  if (guideBtn) {
    guideBtn.addEventListener('click', () => {
      if (isWon || !activeLevel || isDrill() || isBlindCast()) return;
      const g = findGuideClue(activeLevel);
      if (!g) return;
      guideClueKey = g.r >= 0 ? `${g.r},${g.c}` : null;
      clearTimeout(guideClueTimer);
      if (guideClueKey) {
        guideClueTimer = setTimeout(() => {
          guideClueKey = null;
          if (activeLevel && !isWon) renderBoard();
        }, 4500);
      }
      if (Audio && Audio.playSafe) Audio.playSafe();
      showHintToast(g.msg);
      renderBoard();
    });
  }

  // ---------- 4. 事務所破案紀念（Trophy Room） ----------
  const HOME_TROPHIES = [
    {
      ch: 0, minClears: 1, id: 'firstrope', label: '初案紅繩結',
      line: '「這是我們第一單結案留下的紅繩結，本貓幫你收得好好的喔。」',
      svg: '<svg viewBox="0 0 32 36"><path d="M16 2v6" stroke="#4a3230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M16 10c-6-6-12-2-9 3 2 4 7 2 9-1 2 3 7 5 9 1 3-5-3-9-9-3z" fill="#c0392b"/><circle cx="16" cy="12" r="3.4" fill="#8f2a20"/><path d="M14 15c-2 6-5 10-7 17M18 15c2 6 5 10 7 17" fill="none" stroke="#c0392b" stroke-width="3.4" stroke-linecap="round"/></svg>'
    },
    {
      ch: 1, id: 'ticket', label: '末班車舊車票',
      line: '「末班車的車票。那晚月台冷得要命……別弄丟。」',
      svg: '<svg viewBox="0 0 32 36"><path d="M16 2v5" stroke="#4a3230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M5 8h22v24H5z" fill="#efe3c2" transform="rotate(-4 16 20)"/><g transform="rotate(-4 16 20)"><path d="M5 13h22" stroke="#b3262b" stroke-width="2.4"/><circle cx="16" cy="10.5" r="1.3" fill="#4a3230"/><path d="M9 18h14M9 22h10M9 26h12" stroke="#4a3230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4" fill="none"/><circle cx="22" cy="27" r="2.2" fill="none" stroke="#b3262b" stroke-width="1.4"/></g></svg>'
    },
    {
      ch: 2, id: 'omamori', label: '小鈴的晴天御守',
      line: '「小鈴送的晴天御守！自從掛上這個，事務所屋頂都沒再漏水了。」',
      svg: '<svg viewBox="0 0 32 36"><path d="M16 2c-3 2-3 5 0 6 3-1 3-4 0-6z" fill="#e0b84a"/><path d="M10 8h12l3 5v20H7V13z" fill="#c0392b"/><path d="M10 8h12l-6 5z" fill="#8f2a20"/><path d="M12.5 16h7v12h-7z" fill="#f4ecd6"/><path d="M16 18.5v7M14 21h4" stroke="#4a3230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.3" fill="none"/></svg>'
    },
    {
      ch: 3, id: 'foxmask', label: '稻荷小狐面',
      line: '「稻荷巷帶回來的小狐面。半夜盯著它看久了，總覺得它在偷笑。」',
      svg: '<svg viewBox="0 0 32 36"><path d="M16 1v5" stroke="#4a3230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M5 5l6 6h10l6-6v12c0 8-5 14-11 17C10 31 5 25 5 17z" fill="#f6f0e2"/><path d="M7 8l3 3M25 8l-3 3" stroke="#c0392b" stroke-width="2" stroke-linecap="round"/><path d="M9.5 17c2-2 4-2 5 0M22.5 17c-2-2-4-2-5 0" stroke="#c0392b" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M10 18l3 .5M22 18l-3 .5" stroke="#4a3230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6" fill="none"/><path d="M14.5 27h3l-1.5 2z" fill="#4a3230"/><path d="M16 11v4" stroke="#c0392b" stroke-width="1.6" stroke-linecap="round"/></svg>'
    },
    {
      ch: 4, id: 'bookseal', label: '百鬼錄解封印',
      line: '「《百鬼錄》的古封印解開以後，書頁偶爾還會自己發出微光呢。」',
      svg: '<svg viewBox="0 0 32 36"><path d="M16 1v5" stroke="#4a3230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M6 7h18l2 2v25H8l-2-2z" fill="#2e3f62"/><path d="M9 7v26" stroke="#4a3230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.3" fill="none"/><path d="M13 11h9v18h-9z" fill="#f2e6c4"/><path d="M15 15h5M15 19h5M15 23h3" stroke="#b3262b" stroke-width="1.5" stroke-linecap="round"/><circle cx="20" cy="26" r="1.8" fill="#b3262b"/></svg>'
    }
  ];

  function renderHomeTrophies() {
    if (!homeTrophies) return;
    const unlocked = HOME_TROPHIES.filter((t) => (t.minClears ? clearedSet.size >= t.minClears : chapterDone(t.ch)));
    homeTrophies.classList.toggle('hidden', !unlocked.length);
    homeTrophies.replaceChildren(...unlocked.map((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'home-trophy-btn';
      btn.title = t.label;
      btn.setAttribute('aria-label', t.label);
      btn.innerHTML = t.svg;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (Audio && Audio.playSafe) Audio.playSafe();
        btn.classList.remove('is-swing'); void btn.offsetWidth; btn.classList.add('is-swing');
        showHomeCatLine(t.line);
      });
      return btn;
    }));
  }

  // ---------- 6. 每日百鬼御神籤 ----------
  // 籤上只有大字，獎勵用圖示加數字
  const OMIKUJI_POOL = [
    { rank: '大吉', buff: 'magaBoost', magatama: 15 },
    { rank: '中吉', buff: 'extraHint', magatama: 10 },
    { rank: '吉', buff: 'extraHint', magatama: 8 },
    { rank: '小吉', buff: 'bond', magatama: 8, bond: 2 },
    { rank: '凶', buff: 'shio', magatama: 0, shio: 1 }
  ];
  function omikujiRewardHtml(pick) {
    const out = [];
    if (pick.magatama) out.push(`${MAGATAMA_SVG}<b>+${pick.magatama}</b>`);
    if (pick.buff === 'magaBoost') out.push(`<em>今日首場</em>${MAGATAMA_SVG}<b>+25%</b>`);
    if (pick.buff === 'extraHint') out.push('<em>天眼通</em><b>+1</b>');
    if (pick.bond) out.push(`<img src="assets/sumi_sprites/head_peek.webp" alt="羈絆" /><b>+${pick.bond}</b>`);
    if (pick.shio) out.push(`<em>淨鹽</em><b>+${pick.shio}</b>`);
    return out.map((x) => `<span>${x}</span>`).join('');
  }

  function updateHomeOmikujiBtn() {
    if (!homeOmikujiBtn) return;
    const drawnToday = meta.omikuji && meta.omikuji.date === getTodayKey();
    homeOmikujiBtn.classList.toggle('hidden', drawnToday);
  }

  if (homeOmikujiBtn) {
    homeOmikujiBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const today = getTodayKey();
      if (meta.omikuji && meta.omikuji.date === today) return;
      const pick = OMIKUJI_POOL[Math.floor(Math.random() * OMIKUJI_POOL.length)];
      meta.omikuji = { date: today, rank: pick.rank, buff: pick.buff, used: false };
      if (pick.magatama) meta.magatama += pick.magatama;
      if (pick.bond) addCatBond(pick.bond, 'play');
      if (pick.shio) meta.items.shio = (meta.items.shio || 0) + pick.shio;
      saveMeta();
      const from = homeOmikujiBtn.getBoundingClientRect();
      if (omikujiRank) omikujiRank.textContent = pick.rank;
      if (omikujiReward) omikujiReward.innerHTML = omikujiRewardHtml(pick);
      // 籤筒先搖兩下，籤再飛出來
      homeOmikujiBtn.classList.add('is-shaking');
      if (Audio && Audio.playKnock) Audio.playKnock();
      triggerHaptic([10, 60, 10, 60, 10]);
      setTimeout(() => {
        homeOmikujiBtn.classList.remove('is-shaking');
        updateHomeUI(); // 今天抽過了，籤筒收起來
        drawOmikuji(from);
      }, eggReduced() ? 0 : 480);
    });
  }
  // 抽籤：籤從籤筒飛到眼前（背面朝上）→ 翻過來看到大字 → 才出現獎勵和「收下」
  const omikujiSlip = omikujiOverlay && omikujiOverlay.querySelector('.omikuji-slip');
  let omikujiTimers = [];
  function showOmikuji() { // 翻到正面；等不及的人點一下畫面就直接看
    omikujiTimers.forEach(clearTimeout);
    omikujiTimers = [];
    if (omikujiOverlay.classList.contains('is-shown')) return;
    omikujiOverlay.classList.add('is-shown');
    if (Audio && Audio.playHint) Audio.playHint();
    triggerHaptic(12);
  }
  function drawOmikuji(from) {
    omikujiTimers.forEach(clearTimeout);
    omikujiOverlay.classList.remove('is-shown', 'is-flying');
    omikujiOverlay.classList.add('open');
    if (eggReduced()) { showOmikuji(); return; }
    const w = omikujiSlip.offsetWidth;
    const to = omikujiSlip.getBoundingClientRect();
    omikujiSlip.style.setProperty('--fx', `${(from.left + from.width / 2 - to.left - to.width / 2).toFixed(1)}px`);
    omikujiSlip.style.setProperty('--fy', `${(from.top + from.height / 2 - to.top - to.height / 2).toFixed(1)}px`);
    omikujiSlip.style.setProperty('--fk', (from.width * 0.3 / w).toFixed(3));
    omikujiOverlay.classList.add('is-flying');
    omikujiTimers = [setTimeout(showOmikuji, 1150)];
  }
  function closeOmikuji() {
    if (!omikujiOverlay.classList.contains('is-shown')) { showOmikuji(); return; } // 還在翻：先讓他看到抽到什麼
    omikujiOverlay.classList.remove('open');
  }
  if (omikujiOkBtn) omikujiOkBtn.addEventListener('click', closeOmikuji);
  if (omikujiOverlay) omikujiOverlay.addEventListener('click', (e) => { if (e.target !== omikujiOkBtn && (e.target === omikujiOverlay || !omikujiOverlay.classList.contains('is-shown'))) closeOmikuji(); });

  function updateHomeCatBubble(isPoke = false, zone = '') {
    if (!homeCatBubble) return;
    const nextIdx = LEVELS.findIndex((l) => !clearedSet.has(l.id));
    const chKey = nextIdx === -1 ? 'cleared' : String(LEVELS[nextIdx].chapter || 1);
    const bondLv = getCatBondInfo().lv;
    let pool;
    if (isPoke) {
      if (zone === 'head') {
        if (bondLv >= 3) {
          pool = HOME_CAT_LINES.petHeadLv3;
          triggerHaptic([12, 40, 12, 40, 12]);
        } else {
          pool = HOME_CAT_LINES.petHead;
        }
        setSumimaruMood('happy', 1000, 'home');
      } else if (zone === 'belly') {
        if (bondLv >= 3) {
          pool = HOME_CAT_LINES.petBellyLv3;
          setSumimaruMood('happy', 900, 'home');
        } else {
          pool = HOME_CAT_LINES.petBelly;
          setSumimaruMood('shock', 750, 'home');
        }
      } else if (zone === 'tail') {
        if (bondLv >= 5) {
          pool = HOME_CAT_LINES.petTailLv5;
          setSumimaruMood('happy', 1000, 'home');
        } else {
          pool = HOME_CAT_LINES.petTail;
          setSumimaruMood('shock', 750, 'home');
        }
      } else {
        pool = HOME_CAT_LINES.poke;
      }
    } else {
      if (pawSaveNoticeLeft !== null) {
        const left = pawSaveNoticeLeft;
        pawSaveNoticeLeft = null;
        setSumimaruMood('happy', 1000, 'home');
        showHomeCatLine(`「昨天看你太忙沒蓋印，本貓先用肉球蓋了一張代班印幫你保住連勝喔！（本月還剩 ${left} 次）」`);
        return;
      }
      if (reunionDays >= 3 && !reunionShown) {
        reunionShown = true;
        setSumimaruMood('shock', 900, 'home');
        showHomeCatLine(`「你這傢伙跑去哪了！？整整 ${reunionDays} 天沒回事務所，本貓差點把《百鬼錄》拿來當磨爪板了！」`);
        return;
      }
      if (lastStageMemory) {
        const mem = lastStageMemory;
        lastStageMemory = null;
        if (mem.nekomataPartner) {
          showHomeCatLine('「她剛才接得不錯。……別跟她說是本貓講的。」');
          return;
        }
        if (mem.circledSumimaru) {
          setSumimaruMood('shock', 900, 'home');
          showHomeCatLine('「……剛才在盤面上把本貓圈進紅線裡的事，本貓先記在帳上喔。」');
          return;
        }
        if (mem.flawless && mem.fast) {
          setSumimaruMood('happy', 1000, 'home');
          showHomeCatLine('「剛才那單一筆就封住了？手腳這麼俐落，今晚有資格加罐頭！」');
          return;
        }
        if (mem.manyUndos) {
          showHomeCatLine('「剛才看你塗塗改改了好幾次……別慌，慢慢推比瞎猜強多了。」');
          return;
        }
        if (mem.struggled) {
          showHomeCatLine('「那單磨了好久……辛苦了，借你蹭一下。」');
          return;
        }
        if (mem.newYokai) {
          showHomeCatLine('「封好了。月亮上又冒出下一隻的影子……本貓先盯著。」');
          return;
        }
      }
      if (!timeGreetingShown) {
        timeGreetingShown = true;
        const holiday = getHolidayGreetingLine();
        const hour = new Date().getHours();
        // 「今晚…」的節日台詞只在晚上說
        showHomeCatLine(holiday && (!holiday.includes('今晚') || hour >= 17 || hour <= 4) ? holiday : getTimeGreetingLine());
        return;
      }
      const now = new Date();
      const isFridayNight = now.getDay() === 5 && now.getHours() >= 20;
      if ((isFullMoonNow(now) || isFridayNight) && Math.random() < 0.25) {
        showHomeCatLine(isFullMoonNow(now)
          ? '「今晚是滿月……這種夜晚妖怪特別愛出來晃，紅線可別鬆了。」'
          : '「週五晚上了耶，人類都在放假，我們這些守夜的反而正要忙起來。」');
        return;
      }
      const curAcc = (meta && meta.look && meta.look.catAcc) || 'acc_none';
      if (CAT_ACC_LINES[curAcc] && Math.random() < 0.25) {
        const accPool = CAT_ACC_LINES[curAcc].home;
        showHomeCatLine(accPool[Math.floor(Math.random() * accPool.length)]);
        return;
      }
      const pCat = meta && meta.look && meta.look.paperCat;
      if (pCat && pCat !== 'pc_classic' && Math.random() < 0.28) {
        const line = pCat === 'pc_crooked'
          ? '「那隻剪歪的紙貓不要一直看，當時只是手滑了一下！這叫藝術！」'
          : (pCat === 'pc_gold'
            ? '「用金箔剪的紙貓就是氣派，連妖怪看了都愣一下。」'
            : '「黑紙剪的式神跟我長得最像，出門別認錯本尊了。」');
        showHomeCatLine(line);
        return;
      }
      const savedPrefs = meta.cat && meta.cat.prefs ? Object.entries(meta.cat.prefs).filter(([k, v]) => CAT_PREF_RECALLS[k] && CAT_PREF_RECALLS[k][v]) : [];
      if (savedPrefs.length && Math.random() < 0.22) {
        const [pk, pv] = savedPrefs[Math.floor(Math.random() * savedPrefs.length)];
        showHomeCatLine(CAT_PREF_RECALLS[pk][pv]);
        return;
      }
      if (bondLv >= 3 && passedEp(30) && Math.random() < 0.3) {
        pool = HOME_CAT_LINES.bondHigh;
      } else {
        pool = Math.random() < 0.25 ? HOME_CAT_LINES.any
          : HOME_CAT_LINES[chKey === '9' && passedEp(87) ? '9b' : chKey] || HOME_CAT_LINES.any;
      }
    }
    homeCatCursor = (homeCatCursor + 1) % pool.length;
    showHomeCatLine(pool[homeCatCursor]);
  }

  function spawnCatFloatIcon(html, targetEl, cls = '') {
    const stage = homeCaseCat && homeCaseCat.parentElement;
    if (!stage || !targetEl) return;
    const sr = stage.getBoundingClientRect();
    const tr = targetEl.getBoundingClientRect();
    const el = document.createElement('span');
    el.className = `cat-pet-float ${cls}`;
    el.innerHTML = html;
    el.style.left = `${(tr.left - sr.left + tr.width * 0.5).toFixed(1)}px`;
    el.style.top = `${(tr.top - sr.top + 8).toFixed(1)}px`;
    stage.appendChild(el);
    setTimeout(() => el.remove(), cls ? 1900 : 950);
  }

  function updateCatTrayUI() {
    if (!catBuffDot) return;
    catBuffDot.classList.toggle('hidden', !(meta.cat && meta.cat.buff && meta.cat.buff.left > 0));
  }

  function feedSumimaru(snackId, fromShop = false) {
    const snack = CAT_SNACKS.find((s) => s.id === snackId);
    if (!snack || (meta.items[snackId] || 0) <= 0) return false;
    meta.items[snackId] -= 1;
    if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null };
    meta.cat.fed = (meta.cat.fed || 0) + 1;
    meta.cat.favSnack = snackId;
    meta.cat.buff = { type: snack.buffType, left: 1, name: snack.buffName };
    const lvUp = addCatBond(snack.bond, 'feed');
    Audio.playVictory ? Audio.playHint() : null;
    const secrets = SUMIMARU_SNACK_SECRETS.filter((x) => passedEp(x.after));
    const secret = secrets[Math.floor(Math.random() * secrets.length)].t;
    const msg = lvUp ? `【羈絆升至 Lv.${lvUp.lv} ${lvUp.title}！】${secret}` : secret;
    const done = () => {
      setSumimaruMood('happy', 1400, 'home');
      spawnCatFloatIcon('✦', homeCaseCat);
      if (!fromShop) showHomeCatLine(msg);
    };
    if (fromShop) showHintToast(msg);
    if (!homeCatServe(snackId, done)) done(); // 有動畫就先走過去吃完再講話
    updateCatTrayUI();
    return true;
  }

  // ---------- 主頁墨丸教學：先摸一下，再看羈絆 ----------
  // 存檔值：'1' 看過；'due' 按了重看教學，下次回主頁再講一次
  const homeCoach = document.getElementById('homeCoach');
  const homeCoachMsg = document.getElementById('homeCoachMsg');
  let homeCoachStep = 0; // 0 摸墨丸、1 看羈絆
  let homeCoachTimer = null;

  function homeCoachFlag() {
    try { return localStorage.getItem(HOME_CAT_COACH_KEY); } catch { return '1'; }
  }
  function setHomeCoachDue() {
    homeCoachStep = 0;
    try { localStorage.setItem(HOME_CAT_COACH_KEY, 'due'); } catch {}
  }
  function homeCoachActive() {
    const flag = homeCoachFlag();
    if (flag === '1' || clearedSet.size === 0) return false;
    // 早就自己摸過的老玩家不用再教
    return flag === 'due' || homeCoachStep > 0 || !((meta.cat && meta.cat.pets) > 0);
  }
  function updateHomeCoach() {
    if (!homeCoach) return;
    const on = homeCoachActive();
    homeCoach.classList.toggle('hidden', !on);
    homeScreen.classList.toggle('has-home-coach', on);
    homeCaseCat.classList.toggle('coach-call', on && homeCoachStep === 0);
    homeRankTitle.classList.toggle('coach-glow', on && homeCoachStep === 1);
    if (on) homeCoachMsg.textContent = homeCoachStep === 0
      ? '點我一下看看。摸頭、戳肚子、碰尾巴，反應都不一樣。'
      : '摸我、餵我零食，羈絆就會升級。點左上發亮的名牌看看。';
  }
  function endHomeCoach() {
    homeCoachStep = 0;
    clearTimeout(homeCoachTimer);
    setFlag(HOME_CAT_COACH_KEY);
    updateHomeCoach();
  }
  /** 摸到墨丸了：讓牠先反應完，再講下一句 */
  function homeCoachPetted() {
    homeCoachStep = 1;
    homeCaseCat.classList.remove('coach-call');
    // 教學和墨丸的反應是同一隻貓在說話，一次只出現一個泡泡
    homeCoach.classList.add('hidden');
    homeScreen.classList.remove('has-home-coach');
    clearTimeout(homeCoachTimer);
    homeCoachTimer = setTimeout(updateHomeCoach, 2600);
  }
  if (homeCoach) {
    document.getElementById('homeCoachSkip').addEventListener('click', (e) => {
      e.stopPropagation();
      endHomeCoach();
    });
  }

  const FURN_SVGS = {
    furn_kotatsu: furnImg('furn_kotatsu'),
    furn_mokugyo: furnImg('furn_mokugyo'),
    furn_kappa: furnImg('furn_kappa'),
    furn_teaser: furnImg('furn_teaser')
  };

  const FURN_DEFAULTS = {
    furn_mokugyo:  { xPct: 0.50, surface: 'ground', canPerch: true },
    furn_kappa:    { xPct: 0.50, surface: 'ground', canPerch: true },
    furn_kotatsu:  { xPct: 0.50, surface: 'ground', canPerch: false },
    furn_teaser:   { handheld: true } // 沒在玩時固定擱在窗台左邊（見 getTeaserRest）
  };

  function getFurnPos(furnId) {
    const def = FURN_DEFAULTS[furnId] || { xPct: 0.5, surface: 'ground', canPerch: false };
    const saved = (meta && meta.look && meta.look.furnPos && meta.look.furnPos[furnId]) || null;
    return saved ? { ...def, ...saved } : { ...def };
  }

  function getPerchSurfaces(stage) {
    const sw = stage ? stage.clientWidth : 0;
    const out = {};
    const leftEl = document.getElementById('homePerchLeft');
    const rightEl = document.getElementById('homePerchRight');
    if (leftEl && leftEl.offsetWidth > 0 && leftEl.offsetHeight > 0) {
      out.left_perch = {
        minX: Math.max(0, leftEl.offsetLeft + 10),
        maxX: Math.min(sw, leftEl.offsetLeft + leftEl.offsetWidth - 10),
        bottom: Math.round(leftEl.offsetHeight)
      };
    }
    if (rightEl && rightEl.offsetWidth > 0 && rightEl.offsetHeight > 0) {
      out.right_perch = {
        minX: Math.max(0, rightEl.offsetLeft + 10),
        maxX: Math.min(sw, rightEl.offsetLeft + rightEl.offsetWidth - 10),
        bottom: Math.round(rightEl.offsetHeight)
      };
    }
    return out;
  }

  /** 逗貓棒閒置的位置：流蘇頂著窗台左半邊 */
  function getTeaserRest(stage) {
    const fw = homeCatFurniture.offsetWidth || 62;
    const fh = homeCatFurniture.offsetHeight || 84;
    const shelf = document.getElementById('homePerchLeft');
    const left = shelf ? shelf.offsetLeft : 0;
    const w = (shelf && shelf.offsetWidth) || 120;
    const h = (shelf && shelf.offsetHeight) || 70;
    return {
      x: left + w * 0.1 + fw * 0.5,
      y: stage.clientHeight - h - fh * 0.5 + 11
    };
  }

  const furnDrag = {
    active: false,
    pointerId: null,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    lastClientX: 0,
    lastClientY: 0,
    lastTime: 0,
    grabOffsetX: 0,
    grabOffsetY: 0,
    curX: 0,
    curY: 0,
    curBottom: 2,
    tilt: 0,
    targetTilt: 0,
    rafId: 0,
    suppressClick: false,
    pounced: false // 這次拿起來有沒有撲過
  };

  function applyFurniturePosition(furnId) {
    if (!homeCatFurniture || !furnId || furnId === 'furn_none') return;
    const stage = homeCatFurniture.parentElement;
    const sw = stage ? stage.clientWidth : 0;
    const sh = stage ? stage.clientHeight : 0;
    const pos = getFurnPos(furnId);

    if (furnId === 'furn_teaser') {
      homeCatFurniture.style.bottom = 'auto';
      if (sw > 0 && sh > 0) {
        const rest = getTeaserRest(stage);
        homeCatFurniture.style.left = `${rest.x.toFixed(1)}px`;
        homeCatFurniture.style.top = `${rest.y.toFixed(1)}px`;
      }
      if (!furnDrag.active) homeCatFurniture.style.setProperty('--teaser-tilt', '0deg');
      return;
    }

    homeCatFurniture.style.top = 'auto';
    homeCatFurniture.style.setProperty('--teaser-tilt', '0deg');
    if (sw > 0) {
      const fw = homeCatFurniture.offsetWidth || 72;
      const halfW = fw * 0.5;
      const surfaces = getPerchSurfaces(stage);
      const surf = (pos.canPerch && (pos.surface === 'left_perch' || pos.surface === 'right_perch')) ? surfaces[pos.surface] : null;
      if (surf) {
        const minX = Math.max(halfW + 4, surf.minX);
        const maxX = Math.min(sw - halfW - 4, surf.maxX);
        const cx = Math.max(minX, Math.min(maxX, (pos.xPct ?? 0.5) * sw));
        homeCatFurniture.style.left = `${cx.toFixed(1)}px`;
        homeCatFurniture.style.bottom = `${surf.bottom}px`;
      } else {
        const cx = Math.max(halfW + 4, Math.min(sw - halfW - 4, (pos.xPct ?? 0.5) * sw));
        homeCatFurniture.style.left = `${cx.toFixed(1)}px`;
        homeCatFurniture.style.bottom = '2px';
      }
    } else {
      homeCatFurniture.style.left = `${((pos.xPct ?? 0.5) * 100).toFixed(1)}%`;
      homeCatFurniture.style.bottom = '2px';
    }
  }

  function renderHomeFurniture() {
    if (!homeCatFurniture) return;
    const furnId = (meta && meta.look && meta.look.catFurn) || 'furn_none';
    if (furnId === 'furn_none' || !FURN_SVGS[furnId]) {
      homeCatFurniture.classList.add('hidden');
      homeCatFurniture.innerHTML = '';
      homeCatFurniture.dataset.furn = 'furn_none';
      return;
    }
    homeCatFurniture.classList.remove('hidden');
    if (homeCatFurniture.dataset.furn !== furnId || !homeCatFurniture.firstElementChild) {
      homeCatFurniture.dataset.furn = furnId;
      homeCatFurniture.innerHTML = FURN_SVGS[furnId];
    }
    if (!furnDrag.active) applyFurniturePosition(furnId);
  }

  window.addEventListener('resize', () => {
    const id = meta && meta.look && meta.look.catFurn;
    if (id && id !== 'furn_none' && !furnDrag.active) applyFurniturePosition(id);
  });

  if (homeCatFurniture) {
    function stopTeaserTiltLoop() {
      if (furnDrag.rafId) {
        cancelAnimationFrame(furnDrag.rafId);
        furnDrag.rafId = 0;
      }
    }
    function startTeaserTiltLoop() {
      if (furnDrag.rafId) return;
      const tickTilt = () => {
        if (!furnDrag.active) {
          furnDrag.rafId = 0;
          return;
        }
        furnDrag.tilt += (furnDrag.targetTilt - furnDrag.tilt) * 0.28;
        furnDrag.targetTilt *= 0.86;
        homeCatFurniture.style.setProperty('--teaser-tilt', `${furnDrag.tilt.toFixed(2)}deg`);
        furnDrag.rafId = requestAnimationFrame(tickTilt);
      };
      furnDrag.rafId = requestAnimationFrame(tickTilt);
    }

    homeCatFurniture.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const furnId = (meta && meta.look && meta.look.catFurn) || 'furn_none';
      if (furnId === 'furn_none') return;
      const stage = homeCatFurniture.parentElement;
      if (!stage) return;
      e.stopPropagation();

      const sr = stage.getBoundingClientRect();
      const fr = homeCatFurniture.getBoundingClientRect();
      const curCenterX = fr.left - sr.left + fr.width * 0.5;
      const curCenterY = fr.top - sr.top + fr.height * 0.5;
      const ptrStageX = e.clientX - sr.left;
      const ptrStageY = e.clientY - sr.top;

      furnDrag.active = true;
      furnDrag.pointerId = e.pointerId;
      furnDrag.moved = false;
      furnDrag.startClientX = e.clientX;
      furnDrag.startClientY = e.clientY;
      furnDrag.lastClientX = e.clientX;
      furnDrag.lastClientY = e.clientY;
      furnDrag.lastTime = performance.now();
      furnDrag.grabOffsetX = ptrStageX - curCenterX;
      furnDrag.grabOffsetY = ptrStageY - curCenterY;
      furnDrag.curX = curCenterX;
      furnDrag.curY = curCenterY;
      furnDrag.curBottom = Math.max(2, sr.bottom - fr.bottom);
      furnDrag.tilt = 0;
      furnDrag.targetTilt = 0;

      try { homeCatFurniture.setPointerCapture(e.pointerId); } catch {}
    });

    homeCatFurniture.addEventListener('pointermove', (e) => {
      if (!furnDrag.active || e.pointerId !== furnDrag.pointerId) return;
      const furnId = (meta && meta.look && meta.look.catFurn) || 'furn_none';
      const stage = homeCatFurniture.parentElement;
      if (!stage || furnId === 'furn_none') return;

      if (!furnDrag.moved) {
        if (Math.hypot(e.clientX - furnDrag.startClientX, e.clientY - furnDrag.startClientY) <= 6) return;
        furnDrag.moved = true;
        furnDrag.pounced = false;
        homeCatFurniture.classList.remove('is-active-furn', 'is-settling');
        homeCatFurniture.classList.add('is-dragging');
        if (furnId === 'furn_teaser') startTeaserTiltLoop();
      }

      const sr = stage.getBoundingClientRect();
      const sw = sr.width || stage.clientWidth || 360;
      const sh = sr.height || stage.clientHeight || 210;
      const fw = homeCatFurniture.offsetWidth || (furnId === 'furn_teaser' ? 62 : 72);
      const fh = homeCatFurniture.offsetHeight || (furnId === 'furn_teaser' ? 84 : 58);
      const ptrStageX = e.clientX - sr.left;
      const ptrStageY = e.clientY - sr.top;
      const now = performance.now();
      const dt = Math.max(0.008, (now - furnDrag.lastTime) / 1000);
      const dx = e.clientX - furnDrag.lastClientX;
      const dy = e.clientY - furnDrag.lastClientY;
      furnDrag.lastClientX = e.clientX;
      furnDrag.lastClientY = e.clientY;
      furnDrag.lastTime = now;

      const grip = furnId === 'furn_teaser' ? homeCatGrip() : null;
      if (grip) {
        // 被前掌按住：棒子跟著手抖一點點，用力拉開才會鬆
        if (grip.px === undefined) { grip.px = ptrStageX; grip.py = ptrStageY; }
        const pullX = ptrStageX - grip.px;
        const pullY = ptrStageY - grip.py;
        const pull = Math.hypot(pullX, pullY);
        if (pull < 90 || now - grip.t0 < 350) {
          const k = Math.min(10, pull * 0.12) / Math.max(1, pull);
          homeCatFurniture.style.left = `${(grip.tipX - fw * 0.26 + pullX * k).toFixed(1)}px`;
          homeCatFurniture.style.top = `${(sh - grip.tipBottom - fh * 0.22 + pullY * k).toFixed(1)}px`;
          furnDrag.targetTilt = Math.max(-20, Math.min(20, pullX * 0.2));
          return;
        }
        triggerHaptic(12);
        homeCatEndHold();
      }
      if (furnId === 'furn_teaser') {
        const cx = Math.max(fw * 0.25, Math.min(sw - fw * 0.25, ptrStageX + fw * 0.30));
        const cy = Math.max(fh * 0.25, Math.min(sh + homeCatDepth() - fh * 0.25, ptrStageY - fh * 0.32));
        furnDrag.curX = cx;
        furnDrag.curY = cy;
        homeCatFurniture.style.left = `${cx.toFixed(1)}px`;
        homeCatFurniture.style.top = `${cy.toFixed(1)}px`;
        homeCatFurniture.style.bottom = 'auto';

        const vx = dx / dt;
        const speed = Math.hypot(dx, dy) / dt;
        furnDrag.targetTilt = Math.max(-34, Math.min(34, vx * 0.045));

        const tipX = cx + fw * 0.26;
        const tipBottom = sh - (cy + fh * 0.22);
        const pounced = attractHomeCatToTeaser(tipX, tipBottom, speed);
        if (pounced) {
          if (Audio.playMew) Audio.playMew('head');
          else Audio.playHint();
          homeCatBubble.classList.add('is-faded'); // 玩的時候不講話，放手才講一句
          furnDrag.pounced = true;
        }
      } else {
        const halfW = fw * 0.5;
        const cx = Math.max(halfW + 4, Math.min(sw - halfW - 4, ptrStageX - furnDrag.grabOffsetX));
        const bottomY = Math.max(2, Math.min(sh - fh, sh - (ptrStageY - furnDrag.grabOffsetY) - fh * 0.5));
        furnDrag.curX = cx;
        furnDrag.curBottom = bottomY;
        homeCatFurniture.style.left = `${cx.toFixed(1)}px`;
        homeCatFurniture.style.bottom = `${bottomY.toFixed(1)}px`;
        homeCatFurniture.style.top = 'auto';
      }
    });

    function finishFurnitureDrag(e) {
      if (!furnDrag.active || (e.pointerId !== undefined && e.pointerId !== furnDrag.pointerId)) return;
      const wasMoved = furnDrag.moved;
      const furnId = (meta && meta.look && meta.look.catFurn) || 'furn_none';
      const stage = homeCatFurniture.parentElement;
      furnDrag.active = false;
      furnDrag.pointerId = null;
      furnDrag.moved = false;
      stopTeaserTiltLoop();
      try {
        if (e.pointerId !== undefined && homeCatFurniture.hasPointerCapture(e.pointerId)) {
          homeCatFurniture.releasePointerCapture(e.pointerId);
        }
      } catch {}

      if (!wasMoved) return;
      furnDrag.suppressClick = true;
      setTimeout(() => { furnDrag.suppressClick = false; }, 0);

      homeCatFurniture.classList.remove('is-dragging');
      homeCatFurniture.style.setProperty('--teaser-tilt', '0deg');

      if (!stage || furnId === 'furn_none') return;
      const sw = stage.clientWidth || 360;
      if (!meta.look.furnPos || typeof meta.look.furnPos !== 'object') meta.look.furnPos = {};

      if (furnId === 'furn_teaser') {
        // 放手就飛回窗台上，不留在半空
        if (homeCatGrip()) homeCatEndHold();
        if (furnDrag.pounced) {
          const pool = HOME_CAT_LINES.furn.furn_teaser;
          showHomeCatLine(pool[Math.floor(Math.random() * pool.length)]);
        }
        homeCatFurniture.classList.add('is-returning');
        applyFurniturePosition(furnId);
        setTimeout(() => homeCatFurniture.classList.remove('is-returning'), 420);
      } else {
        const def = FURN_DEFAULTS[furnId] || { canPerch: false };
        const surfaces = getPerchSurfaces(stage);
        let surface = 'ground';
        if (def.canPerch) {
          if (surfaces.left_perch && furnDrag.curX >= surfaces.left_perch.minX - 18 && furnDrag.curX <= surfaces.left_perch.maxX + 18 && furnDrag.curBottom >= surfaces.left_perch.bottom * 0.45) {
            surface = 'left_perch';
          } else if (surfaces.right_perch && furnDrag.curX >= surfaces.right_perch.minX - 18 && furnDrag.curX <= surfaces.right_perch.maxX + 18 && furnDrag.curBottom >= surfaces.right_perch.bottom * 0.45) {
            surface = 'right_perch';
          }
        }
        meta.look.furnPos[furnId] = {
          xPct: Math.max(0.05, Math.min(0.95, furnDrag.curX / sw)),
          surface
        };
        saveMeta();
        homeCatFurniture.classList.add('is-settling');
        applyFurniturePosition(furnId);
        if (Audio.playSafe) Audio.playSafe();
        else Audio.playHint();
        setTimeout(() => {
          homeCatFurniture.classList.remove('is-settling');
        }, 250);
      }
    }

    homeCatFurniture.addEventListener('pointerup', finishFurnitureDrag);
    homeCatFurniture.addEventListener('pointercancel', finishFurnitureDrag);

    homeCatFurniture.addEventListener('click', (e) => {
      e.stopPropagation();
      if (furnDrag.suppressClick) return;
      const furnId = (meta && meta.look && meta.look.catFurn) || 'furn_none';
      if (furnId === 'furn_none') return;
      if (homeCatFurnTap(furnId)) return;
      Audio.playHint();
      homeCatFurniture.classList.remove('is-active-furn');
      void homeCatFurniture.offsetWidth;
      homeCatFurniture.classList.add('is-active-furn');
      if (furnId === 'furn_teaser') triggerHomeCatPokeJump();
      const pool = (HOME_CAT_LINES.furn && HOME_CAT_LINES.furn[furnId]) || HOME_CAT_LINES.poke;
      showHomeCatLine(pool[Math.floor(Math.random() * pool.length)]);
      spawnCatFloatIcon('✦', homeCatFurniture);
    });
  }

  // ---------- 首頁留聲機：換首頁配樂（只列出已經有的唱片；更多唱片在事務所「佈置」分頁） ----------
  function ownedRecords() {
    return RECORD_STYLES.filter((d) => d.cost === 0 || (meta.look.owned || []).includes(d.id));
  }
  function syncGramophone() {
    const g = document.getElementById('homeGramophone');
    if (g) g.classList.toggle('is-playing', !Audio.isMuted());
  }
  function renderRecordPop() {
    const pop = document.getElementById('homeRecordPop');
    if (!pop) return;
    const owned = ownedRecords();
    const cur = meta.look.bgm || 'bg_home';
    pop.innerHTML = `<div class="hrp-head">留聲機<span>${owned.length} / ${RECORD_STYLES.length} 張</span></div>
      <div class="hrp-list">${owned.map((d) => `<button class="hrp-rec${d.id === cur ? ' is-on' : ''}" type="button" data-rec="${d.id}"><i></i><b>${d.name}</b>${d.id === cur ? '<em>播放中</em>' : ''}</button>`).join('')}</div>
      ${Audio.isMuted() ? '<div class="hrp-note">聲音關著，到「設定」打開才聽得到。</div>' : ''}
      ${owned.length < RECORD_STYLES.length ? '<button class="hrp-shop" type="button" data-rec-shop="1">去事務所挑唱片</button>' : ''}`;
  }
  function placeRecordPop() {
    const pop = document.getElementById('homeRecordPop');
    const g = document.getElementById('homeGramophone');
    const stage = pop && pop.parentElement;
    if (!pop || !g || !stage) return;
    const sr = stage.getBoundingClientRect();
    const gr = g.getBoundingClientRect();
    const w = pop.offsetWidth || 214;
    const left = Math.max(6, Math.min(sr.width - w - 6, gr.left + gr.width / 2 - sr.left - w / 2));
    pop.style.left = `${Math.round(left)}px`;
    pop.style.bottom = `${Math.round(sr.bottom - gr.top + 8)}px`;
    pop.style.top = 'auto';
  }
  function setRecordPop(open) {
    setActivePopover(open ? 'record' : null);
  }
  (() => {
    const g = document.getElementById('homeGramophone');
    const pop = document.getElementById('homeRecordPop');
    if (!g || !pop) return;
    g.addEventListener('click', (e) => {
      e.stopPropagation();
      g.classList.remove('is-tapped');
      void g.offsetWidth;
      g.classList.add('is-tapped');
      if (activePopover !== 'record') homeCatTune();
      setActivePopover(activePopover === 'record' ? null : 'record');
    });
    pop.addEventListener('click', (e) => {
      e.stopPropagation();
      const rec = e.target.closest('[data-rec]');
      if (rec) {
        const def = RECORD_STYLES.find((d) => d.id === rec.dataset.rec);
        if (def && meta.look.bgm !== def.id) homeCatTune();
        if (!def || meta.look.bgm === def.id) return;
        meta.look.bgm = def.id;
        saveMeta();
        if (typeof Audio.setBgmTrack === 'function') Audio.setBgmTrack(def.track);
        renderRecordPop();
        return;
      }
      if (e.target.closest('[data-rec-shop]')) {
        setActivePopover(null);
        shopTab = 'decor';
        recordShop = true;
        shopTry = null;
        renderShrineModal();
        shrineOverlay.classList.add('open');
      }
    });
    window.addEventListener('resize', () => { if (activePopover === 'record') placeRecordPop(); });
    syncGramophone();
  })();

  // 戳擊回饋：點下去的位置漾開一圈墨暈＋幾滴墨點
  function spawnCatPokeRipple(clientX, clientY) {
    const stage = homeCaseCat && homeCaseCat.parentElement;
    if (!stage) return;
    const sr = stage.getBoundingClientRect();
    const el = document.createElement('span');
    el.className = 'cat-poke-ripple';
    el.style.left = `${(clientX - sr.left).toFixed(1)}px`;
    el.style.top = `${(clientY - sr.top).toFixed(1)}px`;
    for (let i = 0; i < 5; i++) {
      const d = document.createElement('i');
      d.style.setProperty('--a', `${i * 72 + 18}deg`);
      el.appendChild(d);
    }
    stage.appendChild(el);
    setTimeout(() => el.remove(), 700);
  }

  function triggerHaptic(pattern) {
    try {
      if (navigator.vibrate && !Audio.isMuted()) navigator.vibrate(pattern);
    } catch (err) { /* 不支援就算了 */ }
  }

  function catPokeHaptic(ms) {
    triggerHaptic(ms);
  }

  let lastCatPokeAt = 0;
  // 連戳偵測：4 秒內戳到第 6 下就生氣跳開；8 秒內再戳會回嘴但不加羈絆
  const CAT_POKE_WINDOW = 4000;
  const CAT_POKE_LIMIT = 6;
  const CAT_HUFF_MS = 8000;
  let suppressCatClickUntil = 0;
  let catPokeTimes = [];
  let catHuffUntil = 0;
  if (homeCaseCat) {
    homeCaseCat.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (performance.now() < suppressCatClickUntil) return;
      if (homeCatKotaTap()) return;
      const beckon = homeCatBeckonTarget();
      if (beckon) {
        homeCatEndHold();
        Audio.playMew ? Audio.playMew('head') : Audio.playClear();
        beckon.click();
        return;
      }
      if (homeCoachActive()) homeCoachPetted();
      const rect = homeCaseCat.getBoundingClientRect();
      const rx = rect.width ? (e.clientX - rect.left) / rect.width : 0.5;
      const ry = rect.height ? (e.clientY - rect.top) / rect.height : 0.5;
      const facing = homeCaseCat.dataset.facing || 'left';
      // 依點擊區域判斷摸頭 / 摸尾巴 / 摸肚子
      const onTail = facing === 'left' ? rx > 0.65 : rx < 0.35;
      let zone = 'belly';
      if (onTail) zone = 'tail';
      else if (ry < 0.45) zone = 'head';

      const px = e.clientX || (rect.left + rect.width / 2);
      const py = e.clientY || (rect.top + rect.height / 2);
      const pokeNow = performance.now();
      if (pokeNow < catHuffUntil) {
        // 還在生氣：照樣有反應（縮一下、叫一聲、回嘴），只是不加羈絆
        spawnCatPokeRipple(px, py);
        Audio.playMew ? Audio.playMew('tail') : Audio.playClear();
        catPokeHaptic(16);
        homeCaseCat.classList.remove('tilt', 'puff', 'hop');
        void homeCaseCat.offsetWidth;
        homeCaseCat.classList.add('puff');
        const pool = HOME_CAT_LINES.huffing;
        showHomeCatLine(pool[Math.floor(Math.random() * pool.length)]);
        return;
      }
      catPokeTimes = catPokeTimes.filter((t) => pokeNow - t < CAT_POKE_WINDOW);
      catPokeTimes.push(pokeNow);
      if (catPokeTimes.length >= CAT_POKE_LIMIT) {
        catPokeTimes = [];
        catHuffUntil = pokeNow + CAT_HUFF_MS;
        lastCatPokeAt = pokeNow;
        homeCaseCat.classList.add('is-huffing');
        clearTimeout(catHuffClassTimer);
        catHuffClassTimer = setTimeout(() => {
          if (performance.now() >= catHuffUntil) homeCaseCat.classList.remove('is-huffing');
        }, CAT_HUFF_MS);
        homeCaseCat.classList.remove('tilt', 'puff', 'hop');
        void homeCaseCat.offsetWidth;
        homeCaseCat.classList.add('puff');
        Audio.playMew ? Audio.playMew('tail') : Audio.playClear();
        catPokeHaptic(30);
        triggerHomeCatPokeJump();
        const pool = HOME_CAT_LINES.annoyed;
        showHomeCatLine(pool[Math.floor(Math.random() * pool.length)]);
        return;
      }
      spawnCatPokeRipple(px, py);
      Audio.playMew ? Audio.playMew(zone) : Audio.playClear();
      catPokeHaptic(zone === 'tail' ? 22 : 12);

      if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null };
      meta.cat.pets = (meta.cat.pets || 0) + 1;
      addCatBond(1, 'pet');
      updateCatTrayUI();

      const now = performance.now();
      const tooFast = now - lastCatPokeAt < 260;
      lastCatPokeAt = now;
      const wasAsleep = isHomeCatAsleep();

      homeCaseCat.classList.remove('tilt', 'puff', 'hop');
      void homeCaseCat.offsetWidth;
      if (wasAsleep && !isHomeCatOnBottomOrLower()) {
        // 睡著被戳醒：先縮成一團，再慢慢回到待機
        triggerHomeCatPokePose('crouch', 900);
        homeCaseCat.classList.add('puff');
        showHomeCatLine(HOME_CAT_LINES.wake[Math.floor(Math.random() * HOME_CAT_LINES.wake.length)]);
        return;
      }
      if (zone === 'tail' || isHomeCatOnBottomOrLower()) {
        triggerHomeCatPokeJump();
      } else if (zone === 'head') {
        // 摸頭：低頭縮脖子讓你摸
        if (!tooFast) triggerHomeCatPokePose('crouch', 1100);
        homeCaseCat.classList.add('tilt');
      } else {
        // 戳肚子：嚇得整隻伸長
        if (!tooFast) triggerHomeCatPokePose('stretch', 1000);
        homeCaseCat.classList.add('puff');
      }
      updateHomeCatBubble(true, zone);
    });
  }

  // 滑動撫摸：手指在墨丸身上來回滑 → 瞇眼、呼嚕、輕震；摸久了舒服到縮成一團睡著
  if (homeCaseCat) {
    const PET_START_DIST = 36;
    const PET_SETTLE_MS = 2600;
    let pet = null;
    homeCaseCat.addEventListener('pointerdown', (e) => {
      pet = { id: e.pointerId, lx: e.clientX, ly: e.clientY, dist: 0, on: false, rubMs: 0, lastMoveAt: 0, lastBuzz: 0, settled: false };
    });
    homeCaseCat.addEventListener('pointermove', (e) => {
      if (!pet || e.pointerId !== pet.id) return;
      const now = performance.now();
      const d = Math.hypot(e.clientX - pet.lx, e.clientY - pet.ly);
      pet.lx = e.clientX;
      pet.ly = e.clientY;
      pet.dist += d;
      if (!pet.on) {
        if (pet.dist < PET_START_DIST) return;
        if (!homeCatPet('start')) return;
        pet.on = true;
        pet.lastMoveAt = now;
        try { homeCaseCat.setPointerCapture(e.pointerId); } catch (err) { /* 沒有就算了 */ }
        setSumimaruMood('happy', 0, 'home');
        if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null };
        meta.cat.pets = (meta.cat.pets || 0) + 1;
        addCatBond(1, 'pet');
        updateCatTrayUI();
        if (homeCoachActive()) homeCoachPetted();
      }
      if (d > 1.5) {
        pet.rubMs += Math.min(120, now - pet.lastMoveAt);
        pet.lastMoveAt = now;
        if (now - pet.lastBuzz > 420) {
          pet.lastBuzz = now;
          triggerHaptic(6);
        }
      }
      if (!pet.settled && pet.rubMs >= PET_SETTLE_MS) {
        pet.settled = true;
        homeCatPet('settle');
      }
    });
    const endPet = (e) => {
      if (!pet || (e && e.pointerId !== pet.id)) return;
      const p = pet;
      pet = null;
      if (!p.on) return;
      suppressCatClickUntil = performance.now() + 450;
      setSumimaruMood(p.settled ? null : 'happy', p.settled ? 0 : 700, 'home');
      homeCatPet('end');
    };
    homeCaseCat.addEventListener('pointerup', endPet);
    homeCaseCat.addEventListener('pointercancel', endPet);
    homeCaseCat.addEventListener('lostpointercapture', endPet);
  }

  // =========================================================
  // 夜巡：出發、夜符、岔路、途中的隊伍、點燈收工、天亮結案
  // 規則都在 night.js；一趟的狀態存在 meta.endless.run，離開再回來會接著走
  // =========================================================
  const nid = (id) => document.getElementById(id);
  const nightOverlay = nid('nightOverlay');
  const nightStrip = nid('nightStrip');
  const nightTeam = nid('nightTeam');
  const nightPop = nid('nightPop');
  const fuOverlay = nid('fuOverlay');
  const forkOverlay = nid('forkOverlay');
  const partnerOverlay = nid('partnerOverlay');
  const fuBookOverlay = nid('fuBookOverlay');
  const nightHowOverlay = nid('nightHowOverlay');
  const lampOverlay = nid('lampOverlay');
  const dawnOverlay = nid('dawnOverlay');
  let nightStartSel = 1;
  let nightTierSel = 1;
  let nightPartnerSel = null;
  let partnerTmp = null;
  let partnerFilter = '';
  let peekWho = null; // 「照路」發動中：下一格點的是要照的格子
  let lampTimer = null;

  const lampEl = (i, lit, sm) => `<span class="yl${sm ? ' sm' : ''}${i === 2 ? ' sun' : ''}${lit ? ' lit' : ''}">${sm ? '' : `<b>${LAMP_CHARS[i]}</b>`}</span>`;
  const nightStats = () => ({ ...(meta.endless.fuStat || {}), dawn: meta.endless.dawns || 0 });
  const yokaiName = (id) => (YOKAI_BY_ID[id] ? YOKAI_BY_ID[id].name : '');
  const yokaiPic = (id) => `<img src="${YOKAI_BY_ID[id] ? YOKAI_BY_ID[id].img : ''}" alt="" />`;
  const pct = (v) => `${v < 0 ? '−' : '+'}${Math.round(Math.abs(v) * 100)}%`;

  /** 搭檔資料（含一起點過幾盞燈） */
  function partnerInfo(id) {
    const y = YOKAI_BY_ID[id];
    if (!y) return null;
    const lamps = (meta.endless.partnerLamps || {})[id] || 0;
    return { id, vol: y.vol, boss: y.rank === '大妖', lamps };
  }
  function partnerLike(p) {
    if (p.boss) return `本領多一次，抽 ${Math.round(Night.BOSS_CUT * 100)}% 報酬`;
    return `${Night.LIKES[p.vol].name}：報酬 ${pct(Night.LIKE_PAY)}`;
  }

  let nightQuitTimer = null;
  let nightQuitAt = 0; // 「放棄」第一下按下的時間
  let nightSeed = 0; // 下一趟的種子：打開面板就定好，才能先把第一夜的題目出好
  function renderNightPanel() {
    const e = meta.endless;
    const run = e.run;
    const paid = todayPaid();
    nid('nightBest').textContent = e.best > 0 ? `最高紀錄 第 ${e.best} 夜` : '';
    const at = run ? run.stage : 0;
    let h = '';
    for (let n = 1; n <= DAWN_NIGHT; n++) {
      const li = NIGHT_LAMPS.indexOf(n);
      const cls = `${paid[n - 1] ? ' paid' : ''}${n === at ? ' at' : ''}`;
      h += `<div class="nr-n${cls}">${li >= 0 ? lampEl(li, run ? li < run.lit : !!paid[n - 1], false) : `<i>${n}</i>`}<small>${Math.round(Night.NIGHT_PAY[n - 1] * (paid[n - 1] ? Night.REPEAT_RATE : 1))}</small></div>`;
    }
    nid('nightRoute').innerHTML = h;
    nid('nightRope').style.setProperty('--p', `${at > 0 ? Math.min(100, ((at - 1) / (DAWN_NIGHT - 1)) * 100) : 0}%`);
    nid('nightSetup').classList.toggle('hidden', !!run);
    nid('nightResume').classList.toggle('hidden', !run);
    nid('nightQuitBtn').classList.toggle('hidden', !run);
    nid('fuBookBtn').classList.toggle('hidden', !!run);
    // 這一夜已經結案的，按鈕寫接下來要去哪
    const done = run && (run.phase === 'next' || (run.phase === 'fu' && run.fuNext));
    nid('nightGoBtn').textContent = !run ? '出發' : run.phase === 'lamp' ? '看結算' : done ? `前往第 ${run.stage + 1} 夜` : `回到第 ${run.stage} 夜`;
    clearTimeout(nightQuitTimer);
    nightQuitAt = 0;
    if (run) {
      if (run.phase !== 'dead') queueNightLevels(Night.levelsAhead(run));
      nid('nightQuitBtn').innerHTML = run.overtime ? '收工' : run.phase === 'lamp' ? `收工<small>帶走 ${run.pot}</small>` : `放棄<small>帶走 ${Night.keptPot(run)}</small>`;
      nid('nightResume').innerHTML = `<div class="nt-run"><div>${magatamaHtml(run.pot)}<small>袋裡</small></div><div><b>${run.spirit}</b><small>靈火</small></div></div>
        <div class="nt-run-team">${run.partner ? yokaiPic(run.partner.id) : ''}${run.helpers.map(yokaiPic).join('')}${run.fu.map((f) => Art.fu(f)).join('')}</div>`;
      return;
    }
    const open = Math.max(1, Math.min(5, e.tier || 1));
    if (nightTierSel > open) nightTierSel = open;
    if (nightTierSel > 1) nightStartSel = 1; // 二更以上要從頭巡起
    if (!nightStartOpen(nightStartSel)) nightStartSel = 1;
    nid('nightTiers').innerHTML = Night.TIERS.map((t) => `<button type="button" class="nt-chip${t.n === nightTierSel ? ' on' : ''}${t.n > open ? ' lock' : ''}" data-tier="${t.n}"${t.n > open ? ' disabled' : ''}>${t.name}${(e.tierDawn || []).includes(t.n) ? '<em></em>' : ''}</button>`).join('');
    const t = Night.TIERS[nightTierSel - 1];
    nid('nightTierDesc').innerHTML = nightTierSel === 1
      ? `<span>${open === 1 ? '撐到天亮，開放二更' : t.desc}</span>`
      : `${Night.TIERS.slice(1, nightTierSel).map((x) => `<span>${x.desc}</span>`).join('')}<b>報酬 ${pct(t.pay)}</b>`;
    nid('nightStartSec').classList.toggle('hidden', nightTierSel > 1 || !nightStartOpen(4));
    nid('nightStarts').innerHTML = [1, 4, 7].map((n) => `<button type="button" class="nt-chip${n === nightStartSel ? ' on' : ''}${nightStartOpen(n) ? '' : ' lock'}" data-start="${n}"${nightStartOpen(n) ? '' : ' disabled'}>第 ${n} 夜<small>${n === 1 ? '全額' : '半額'}</small></button>`).join('');
    const p = nightPartnerSel && partnerInfo(nightPartnerSel);
    nid('nightPartner').innerHTML = p
      ? `${yokaiPic(p.id)}<span class="t"><b>${yokaiName(p.id)}</b><span>${Art.skill(Night.skillOf(p.id))}<span>${Night.SKILLS[Night.skillOf(p.id)].desc}</span></span></span><em>換</em>`
      : '<span class="t"><b>自己去</b></span><em>挑</em>';
    const got = Night.FU.filter((f) => Night.fuUnlocked(f, nightStats())).length;
    nid('fuBookBtn').innerHTML = `夜符<small>${got}／${Night.FU.length}</small>`;
    nightSeed = nightSeed || Date.now() % 2147483647;
    queueNightLevels(Night.levelsAhead(Night.newRun(nightSeed, { start: nightStartSel, tier: nightTierSel })), true);
  }

  /** 靈火燒盡、但還能續命：例如看續命廣告時遊戲被系統關掉 */
  function deadCanRevive() {
    const run = meta.endless.run;
    return !!run && run.phase === 'dead' && !run.reviveUsed;
  }

  function openNightPanel() {
    if (deadCanRevive()) {
      endlessRun = meta.endless.run;
      showGame(0, 'endless');
      updateFailOverlayText();
      failOverlay.classList.add('open');
      showFailTails();
      return;
    }
    if (meta.endless.run && meta.endless.run.phase === 'dead') settleNight();
    nightStartSel = meta.endless.lastStart || 1;
    nightTierSel = meta.endless.lastTier || 1;
    const sealed = getSealedYokaiIds();
    nightPartnerSel = sealed.has(meta.endless.lastPartner) ? meta.endless.lastPartner : (sealed.has('chochin') ? 'chochin' : [...sealed][0] || null);
    renderNightPanel();
    nightOverlay.classList.add('open');
    if (!seenFlag(NIGHT_HOW_SEEN_KEY)) openNightHow();
  }

  // ---------- 玩法 ----------
  function openNightHow() {
    setFlag(NIGHT_HOW_SEEN_KEY);
    const rows = [
      [lampEl(0, true, false), '巡九夜', '每過三夜，點亮一盞燈'],
      [Art.skill('hi'), '靈火', '失誤滅 1 盞，滅光結束，點燈會補'],
      [Art.fu('kanpeki'), '夜符', '出發和點燈時挑一張，整趟有效'],
      [yokaiPic('chochin'), '幫手', '搭檔有本領可用；零失誤封住的妖怪，也會跟來幫一次'],
      [Art.fu('yoku'), '收工', '點燈後收工全拿，靈火滅光剩一半']
    ];
    nid('nightHowList').innerHTML = rows.map(([pic, name, text]) => `<div class="nt-how-row"><span class="pic">${pic}</span><div><b>${name}</b><span>${text}</span></div></div>`).join('');
    nightHowOverlay.classList.add('open');
  }
  nid('nightHelpBtn').addEventListener('click', openNightHow);
  ['closeNightHowBtn', 'nightHowOk'].forEach((id) => nid(id).addEventListener('click', () => nightHowOverlay.classList.remove('open')));

  nid('nightTiers').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tier]');
    if (b && !b.disabled) { nightTierSel = Number(b.dataset.tier); renderNightPanel(); }
  });
  nid('nightStarts').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-start]');
    if (b && !b.disabled) { nightStartSel = Number(b.dataset.start); renderNightPanel(); }
  });
  nid('closeNightBtn').addEventListener('click', () => {
    nightOverlay.classList.remove('open');
    // 中斷後關掉面板：回主頁，不留在已經結束的那一夜
    if (isEndlessMode && !appShell.classList.contains('hidden') && !meta.endless.run) showHome();
  });
  nightOverlay.addEventListener('click', (ev) => {
    if (ev.target === nightOverlay) nid('closeNightBtn').click();
  });
  nid('nightGoBtn').addEventListener('click', () => {
    Audio.ensureContext();
    nightOverlay.classList.remove('open');
    if (!meta.endless.run) {
      Object.assign(meta.endless, { lastStart: nightStartSel, lastTier: nightTierSel, lastPartner: nightPartnerSel });
      // 種子只決定這一趟的題目、夜符與怪事；之後的亂數都由它推出來
      endlessRun = Night.newRun(nightSeed || Date.now() % 2147483647, { start: nightStartSel, tier: nightTierSel, partner: nightPartnerSel ? partnerInfo(nightPartnerSel) : null });
      nightSeed = 0;
      meta.endless.run = endlessRun;
      saveMeta();
    }
    nightGo();
  });
  nid('nightQuitBtn').addEventListener('click', () => {
    const run = meta.endless.run;
    if (!run) return;
    // 停在點燈那一步還沒往下走：跟燈卡上的「收工」一樣全拿
    const all = run.phase === 'lamp';
    if (!all && !run.overtime) {
      // 放棄會少拿一半：按兩次才算，半秒內的連點不算
      const now = Date.now();
      if (!nightQuitAt) {
        nightQuitAt = now;
        nid('nightQuitBtn').innerHTML = `再按一次<small>只帶走 ${Night.keptPot(run)}</small>`;
        nightQuitTimer = setTimeout(renderNightPanel, 3000);
        return;
      }
      if (now - nightQuitAt < 500) return;
    }
    settleNight(all);
    renderNightPanel();
    updateHomeUI();
  });

  /** 一趟結束：袋裡的勾玉帶回一部分（all＝全部），清掉這一趟。回傳帶回多少 */
  function settleNight(all) {
    const run = meta.endless.run;
    if (!run) return 0;
    const n = all ? run.pot : Night.keptPot(run);
    meta.magatama += n;
    run.pot = 0;
    meta.endless.run = null;
    saveMeta();
    return n;
  }

  /** 依這一趟停在哪一步，打開對應的畫面 */
  function nightGo() {
    const run = meta.endless.run;
    if (!run) { openNightPanel(); return; }
    endlessRun = run;
    closeNightResult();
    if (run.phase === 'next') Night.advance(run);
    if (run.phase === 'fu' && !Night.fuChoices(run, nightStats()).length) fuDone();
    saveMeta();
    if (run.phase === 'play') whenNightReady(() => showGame(0, 'endless'));
    else if (run.phase === 'fu') openFuPick();
    else if (run.phase === 'fork') whenNightReady(openFork);
    else if (run.phase === 'lamp') showLampCard(run.lit - 1);
    else openNightPanel();
  }

  // ---------- 夜符三選一 ----------
  function fuDone() {
    if (endlessRun.fuNext) Night.advance(endlessRun);
    else endlessRun.phase = 'play';
  }
  function rerollBtn(el) {
    const who = Night.rerollWho(endlessRun);
    el.classList.toggle('hidden', !who);
    if (who) el.innerHTML = `${Art.skill('kuji')}<span>${yokaiName(who === 'partner' ? endlessRun.partner.id : who)}・換籤</span>`;
  }
  function openFuPick() {
    const ids = Night.fuChoices(endlessRun, nightStats());
    nid('fuCards').innerHTML = ids.map((id) => {
      const f = Night.FU_BY_ID[id];
      return `<button type="button" class="nt-fu" data-fu="${id}"><span class="nt-fu-ic">${Art.fu(id)}</span><b>${f.name}</b><span class="nt-fu-d">${f.desc}</span></button>`;
    }).join('');
    rerollBtn(nid('fuReroll'));
    fuOverlay.classList.add('open');
  }
  nid('fuCards').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-fu]');
    if (!b || !fuOverlay.classList.contains('open')) return;
    Night.takeFu(endlessRun, b.dataset.fu);
    Audio.ensureContext();
    Audio.playStamp();
    fuOverlay.classList.remove('open');
    fuDone();
    nightGo();
  });
  nid('fuReroll').addEventListener('click', () => {
    if (!Night.reroll(endlessRun)) return;
    saveMeta();
    openFuPick();
  });

  // ---------- 岔路 ----------
  const HARD_NAMES = { pair: '雙妖同陣', big: '盤面大一圈', thin: '符紙很少' };
  function openFork() {
    const run = endlessRun;
    const paid = !!todayPaid()[run.stage - 1];
    nid('forkTitle').textContent = `第 ${run.stage} 夜・岔路`;
    nid('forkCards').innerHTML = ['easy', 'hard'].map((route) => {
      const lv = getEndlessLevel(route);
      const pay = Night.payFor({ ...run, night: { ...run.night, route } }, lv, paid);
      const ids = [lv.yokai, lv.yokai2].filter(Boolean).map((y) => y.id);
      const rules = Solver.getRuleList(lv).map((x) => `<span class="nt-rule">${renderRuleDiagramSvg(x.rule.diagram)}<span>${x.rule.short}</span></span>`).join('');
      return `<button type="button" class="nt-road ${route}" data-route="${route}">
        <span class="nt-road-name">${route === 'easy' ? '平路' : '險路'}</span>
        <span class="nt-road-pic${ids.length > 1 ? ' two' : ''}">${ids.map(yokaiPic).join('')}</span>
        <b>${ids.map((id) => `<span>${yokaiName(id)}</span>`).join('')}</b>
        <span class="nt-road-tag"><span>${lv.rows}×${lv.cols}</span>${route === 'hard' ? `<em>${HARD_NAMES[lv.hardKind] || ''}</em>` : ''}</span>
        ${rules}
        ${run.overtime ? '' : `<span class="nt-road-pay">${magatamaHtml(pay)}</span>`}
      </button>`;
    }).join('');
    rerollBtn(nid('forkReroll'));
    forkOverlay.classList.add('open');
    if (Night.rerollWho(run)) queueNightLevels(Night.levelsAhead({ ...run, rolls: run.rolls + 1 })); // 換籤的那兩題也先備著
  }
  nid('forkCards').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-route]');
    if (!b || !forkOverlay.classList.contains('open')) return;
    Audio.ensureContext();
    Audio.playSeal();
    Night.pickRoute(endlessRun, b.dataset.route);
    forkOverlay.classList.remove('open');
    nightGo();
  });
  nid('forkReroll').addEventListener('click', () => {
    if (nightWaiter || !Night.reroll(endlessRun)) return;
    saveMeta();
    whenNightReady(openFork);
  });
  [fuOverlay, forkOverlay].forEach((o) => o.querySelector('.nt-leave').addEventListener('click', () => {
    o.classList.remove('open');
    showHome();
  }));

  // ---------- 搭檔 ----------
  function renderPartners() {
    const sealed = getSealedYokaiIds();
    const list = YOKAI_CATALOG.filter((y) => sealed.has(y.id) && (!partnerFilter || Night.skillOf(y.id) === partnerFilter)).map((y) => y.id);
    nid('partnerFilter').innerHTML = Object.keys(Night.SKILLS).map((k) => `<button type="button" class="nt-sk${partnerFilter === k ? ' on' : ''}" data-sk="${k}">${Art.skill(k)}<small>${Night.SKILLS[k].name}</small></button>`).join('');
    nid('partnerGrid').innerHTML = list.map((id) => {
      const p = partnerInfo(id);
      return `<button type="button" class="nt-pt${id === partnerTmp ? ' on' : ''}${p.boss ? ' boss' : ''}" data-pt="${id}">${yokaiPic(id)}<span>${yokaiName(id)}</span>${Art.skill(Night.skillOf(id))}${p.lamps >= Night.FAMILIAR ? '<i>熟</i>' : ''}</button>`;
    }).join('') || '<div class="nt-empty">還沒封印過這種本領的妖怪</div>';
    const p = partnerTmp && partnerInfo(partnerTmp);
    const k = p && Night.skillOf(p.id);
    nid('partnerInfo').innerHTML = p
      ? `<b><span>${yokaiName(p.id)}</span><small>每盞燈 ${Night.partnerUses(p)} 次</small></b><div>${Art.skill(k)}<span>${Night.SKILLS[k].desc}</span></div><div><span>${partnerLike(p)}</span></div>${p.lamps >= Night.FAMILIAR ? '' : `<div class="nt-dim">再一起點 ${Night.FAMILIAR - p.lamps} 盞燈就混熟，本領多一次</div>`}`
      : '';
    nid('partnerOk').disabled = !p;
  }
  nid('nightPartner').addEventListener('click', () => {
    partnerTmp = nightPartnerSel;
    partnerFilter = '';
    renderPartners();
    partnerOverlay.classList.add('open');
    const on = nid('partnerGrid').querySelector('.on');
    if (on) on.scrollIntoView({ block: 'nearest' });
  });
  nid('partnerFilter').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-sk]');
    if (!b) return;
    partnerFilter = partnerFilter === b.dataset.sk ? '' : b.dataset.sk;
    renderPartners();
  });
  nid('partnerGrid').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-pt]');
    if (!b) return;
    partnerTmp = b.dataset.pt;
    const top = nid('partnerGrid').scrollTop;
    renderPartners();
    nid('partnerGrid').scrollTop = top;
  });
  nid('partnerOk').addEventListener('click', () => {
    nightPartnerSel = partnerTmp;
    partnerOverlay.classList.remove('open');
    renderNightPanel();
  });
  nid('closePartnerBtn').addEventListener('click', () => partnerOverlay.classList.remove('open'));

  // ---------- 夜符圖鑑 ----------
  nid('fuBookBtn').addEventListener('click', () => {
    const stats = nightStats();
    const seen = new Set(meta.endless.fuSeen || []);
    nid('fuBookGrid').innerHTML = Night.FU.map((f) => {
      const open = Night.fuUnlocked(f, stats);
      return `<div class="nt-fu${open ? '' : ' lock'}"><span class="nt-fu-ic">${Art.fu(f.id)}</span><b>${f.name}</b><span class="nt-fu-d">${open ? f.desc : f.how}</span>${open ? (seen.has(f.id) ? '<i>用過</i>' : '') : `<em>${Math.min(f.need, Number(stats[f.stat]) || 0)}/${f.need}</em>`}</div>`;
    }).join('');
    fuBookOverlay.classList.add('open');
  });
  nid('closeFuBookBtn').addEventListener('click', () => fuBookOverlay.classList.remove('open'));
  [partnerOverlay, fuBookOverlay, nightHowOverlay].forEach((o) => o.addEventListener('click', (ev) => { if (ev.target === o) o.classList.remove('open'); }));

  // ---------- 途中：進度列、隊伍、本領 ----------
  const SHORT_SCREEN = window.matchMedia('(max-height: 760px)'); // 跟 flow.css 夜巡矮螢幕同一個數
  SHORT_SCREEN.addEventListener?.('change', () => { if (isEndlessMode) updateNightStrip(); });
  function updateNightStrip() {
    nightStrip.classList.toggle('hidden', !isEndlessMode);
    appShell.classList.toggle('is-night', isEndlessMode);
    closeNightPop();
    peekWho = null;
    appShell.classList.remove('peeking');
    if (!isEndlessMode) return;
    const run = endlessRun;
    const st = run.stage;
    const from = run.overtime ? Math.floor((st - 1) / 3) * 3 + 1 : 1;
    let h = '';
    for (let n = from; n < from + (run.overtime ? 3 : DAWN_NIGHT); n++) {
      const li = NIGHT_LAMPS.indexOf(n);
      if (n > from) h += `<span class="d${n <= st ? ' done' : ''}"></span>`;
      if (li >= 0) h += `<span class="yl sm${li === 2 ? ' sun' : ''}${li < run.lit ? ' lit' : ''}"></span>`;
      else h += `<span class="p${n < st ? ' done' : n === st ? ' cur' : ''}"></span>`;
    }
    nid('nightStripLine').innerHTML = h;
    const odd = run.night.odd && Night.ODD_BY_ID[run.night.odd];
    nid('nightStripLeft').innerHTML = odd
      ? `${Art.odd(odd.id)}<span>${odd.name}</span>`
      : `<span>${run.night.route === 'hard' ? '險路' : run.overtime ? '逢魔時' : Night.TIERS[run.tier - 1].name}</span>`;
    nid('nightStripRight').innerHTML = run.overtime ? `最高 第 ${meta.endless.best || 0} 夜` : `<span>袋裡</span>${magatamaHtml(run.pot)}`;
    const tok = (id, n) => `<span class="nt-tok${n > 0 ? '' : ' off'}">${yokaiPic(id)}<b>${n}</b></span>`;
    // 一列最多擺五樣，放不下的夜符寫成 +N，點開都看得到
    // 矮螢幕只留四樣，才擠得進同一排，把高度讓給盤面
    const room = (SHORT_SCREEN.matches ? 4 : 5) - (run.partner ? 1 : 0) - run.helpers.length;
    const shown = run.fu.length > room ? room - 1 : run.fu.length;
    nightTeam.innerHTML = `${run.partner ? tok(run.partner.id, run.partner.left) : ''}${run.helpers.map((id) => tok(id, 1)).join('')}${run.fu.slice(0, shown).map((f) => Art.fu(f)).join('')}${shown < run.fu.length ? `<em>+${run.fu.length - shown}</em>` : ''}`;
    tickIncense();
  }

  function tickIncense() {
    const bar = nid('nightIncense');
    const on = !!(isEndlessMode && endlessRun.night.odd === 'incense' && activeLevel);
    bar.classList.toggle('hidden', !on);
    if (!on) return;
    const left = Math.max(0, 1 - endlessRun.night.ms / Night.incenseMs(activeLevel.rows));
    bar.firstElementChild.style.width = `${left * 100}%`;
  }

  function nightPlaying() {
    return isEndlessMode && !isWon && !appShell.classList.contains('hidden') && meta.endless.run === endlessRun && endlessRun.phase === 'play';
  }
  /** 把盤面也記進這一趟：離開再回來不用從頭塗 */
  function saveNightBoard() {
    if (!nightPlaying()) return;
    endlessRun.night.grid = grid.map((r) => r.join('')).join('/');
    saveMeta();
  }
  setInterval(() => {
    if (!nightPlaying() || document.hidden) return;
    const n = endlessRun.night;
    const before = n.ms;
    n.ms += 1000;
    if (n.ms % 5000 === 0) saveNightBoard();
    if (n.odd !== 'incense') return;
    tickIncense();
    const lim = Night.incenseMs(activeLevel.rows);
    if (before <= lim && n.ms > lim) showHintToast('墨丸：「香燒完了。慢慢來，只是沒有加成而已。」');
  }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNightBoard(); });

  function closeNightPop() {
    nightPop.classList.add('hidden');
    nightTeam.setAttribute('aria-expanded', 'false');
  }
  function renderNightPop() {
    const run = endlessRun;
    const row = (who, id, left) => {
      const k = Night.skillOf(id);
      const off = left <= 0 || k === 'kuji' || isWon;
      return `<button type="button" class="ip-row nt-row${off ? ' is-off' : ''}" data-who="${who}"${off ? ' disabled' : ''}>${yokaiPic(id)}<span class="ip-name">${Night.SKILLS[k].name}<small>${k === 'kuji' ? '選夜符、選岔路時用' : Night.SKILLS[k].desc}</small></span><span class="ip-n">×${left}</span></button>`;
    };
    const odd = run.night.odd && Night.ODD_BY_ID[run.night.odd];
    const line = (ic, f) => `<div class="nt-line">${ic}<b>${f.name}</b><span>${f.desc}</span></div>`;
    nightPop.innerHTML = (run.partner ? row('partner', run.partner.id, run.partner.left) : '')
      + run.helpers.map((id) => row(id, id, 1)).join('')
      + (odd ? line(Art.odd(odd.id), odd) : '')
      + run.fu.map((id) => line(Art.fu(id), Night.FU_BY_ID[id])).join('');
    nightPop.classList.remove('hidden');
    nightTeam.setAttribute('aria-expanded', 'true');
  }
  nightTeam.addEventListener('click', () => {
    if (nightPop.classList.contains('hidden')) renderNightPop();
    else closeNightPop();
  });
  nightPop.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-who]');
    if (b && !b.disabled) useNightSkill(b.dataset.who);
  });
  document.addEventListener('pointerdown', (ev) => {
    if (nightPop.classList.contains('hidden') || nightPop.contains(ev.target) || nightTeam.contains(ev.target)) return;
    closeNightPop();
  });

  function useNightSkill(who) {
    if (!nightPlaying()) return;
    const run = endlessRun;
    const id = who === 'partner' ? run.partner.id : who;
    const name = yokaiName(id);
    const k = Night.skillOf(id);
    closeNightPop();
    const spend = () => { Night.spendSkill(run, who); Audio.ensureContext(); Audio.playHint(); };
    const deny = (msg) => { Audio.playError(); showHintToast(msg); };
    let msg = '';
    if (k === 'teru') {
      peekWho = who;
      appShell.classList.add('peeking');
      showHintToast(`${name}提著燈：點一格塗過的格子。`);
      return;
    }
    if (k === 'kazoe') {
      const res = countWrongCells();
      spend();
      msg = res.wrong === 0 ? `${name}：目前塗的沒有錯。` : `${name}：塗錯了 ${res.wrong} 格。`;
    } else if (k === 'arau') {
      const bad = wrongCells();
      spend();
      if (bad.length) {
        const [r, c] = bad[0];
        grid[r][c] = 0;
        errorFlashCells = new Set([`${r},${c}`]);
        renderBoard();
        msg = `${name}洗掉了一格塗錯的。`;
      } else msg = `${name}：沒有塗錯的可以洗。`;
    } else if (k === 'tate') {
      if (run.night.guard) { deny('已經有人擋在前面了。'); return; }
      spend();
      run.night.guard = true;
      msg = `${name}擋在前面：下一次失敗不算。`;
    } else if (k === 'hi') {
      if (run.spirit >= Night.maxSpirit(run)) { deny('靈火是滿的，先留著。'); return; }
      spend();
      Night.heal(run, 1);
      spiritPower = run.spirit;
      updateSpiritPowerUI();
      msg = `${name}添了火：靈火 ${run.spirit} 盞。`;
    } else if (k === 'fuku') {
      spend();
      run.night.boost += 0.5;
      msg = `${name}招來財氣：這一夜報酬 +50%。`;
    } else if (k === 'me') {
      if (run.night.odd === 'blind') { deny('蒙眼夜用不了天眼通，先留著。'); return; }
      spend();
      run.night.freeHint += 1;
      updateHintButton();
      msg = `${name}：天眼通多一次免費。`;
    }
    updateNightStrip();
    saveNightBoard();
    showHintToast(msg);
  }

  /** 「照路」點到的那一格；回傳 true 表示這次點擊已經用掉 */
  function peekCell(cell) {
    if (!peekWho) return false;
    const v = grid[cell.r][cell.c];
    if (!v || lockedCellVal(activeLevel, cell.r, cell.c) || (isCatCell(activeLevel, cell.r, cell.c) && v === 2)) {
      showHintToast('要點自己塗過的格子。');
      return true;
    }
    const id = peekWho === 'partner' ? endlessRun.partner.id : peekWho;
    const right = (activeLevel.solution[cell.r][cell.c] === 1 ? 1 : 2) === v;
    Night.spendSkill(endlessRun, peekWho);
    Audio.ensureContext();
    Audio.playHint();
    updateNightStrip();
    errorFlashCells = right ? new Set() : new Set([`${cell.r},${cell.c}`]);
    renderBoard();
    showHintToast(right ? `${yokaiName(id)}：這格是對的。` : `${yokaiName(id)}：這格塗錯了。`);
    saveNightBoard();
    return true;
  }

  // ---------- 點燈、天亮 ----------
  function closeNightResult() {
    clearTimeout(lampTimer);
    [lampOverlay, dawnOverlay, fuOverlay, forkOverlay].forEach((o) => o.classList.remove('open'));
  }

  const LAMP_LINES = ['路口的燈亮了，離天亮還有六夜。', '巷子盡頭亮了起來，離天亮還有三夜。'];
  function showLampCard(idx) {
    const run = endlessRun;
    nid('lampBadge').textContent = `第 ${run.stage} 夜結案`;
    nid('lampChar').textContent = LAMP_CHARS[idx];
    nid('lampTitle').textContent = `${LAMP_NAMES[idx]} 點亮`;
    nid('lampDesc').textContent = LAMP_LINES[idx];
    nid('lampPot').innerHTML = `<small>袋裡</small>${magatamaHtml(run.pot)}`;
    // 再走三夜的估算：平常的路、沒有怪事時的報酬
    const paid = todayPaid();
    const plain = { rows: 0, clues: [] };
    const next = [1, 2, 3].reduce((a, i) => a + Night.payFor({ ...run, stage: run.stage + i, night: { ...run.night, route: 'main', odd: null, boost: 0, miss: 1, hints: 1 } }, plain, !!paid[run.stage + i - 1]), 0);
    nid('lampRisk').innerHTML = `<div><small>再走三夜</small><b>約 +${next}</b></div><div><small>靈火燒盡</small><b>${Night.has(run, 'kiro') ? '全部帶走' : '只剩一半'}</b></div>`;
    nid('lampRow').innerHTML = [0, 1, 2].map((i) => lampEl(i, i <= idx, true)).join('');
    nid('lampHomeBtn').innerHTML = `收工<small>帶走 ${run.pot}</small>`;
    nid('lampNextBtn').innerHTML = '繼續巡<small>先挑一張夜符</small>';
    lampOverlay.classList.add('open');
  }
  nid('lampHomeBtn').addEventListener('click', () => {
    settleNight(true);
    Audio.ensureContext();
    Audio.playStamp();
    showHome();
  });
  nid('lampNextBtn').addEventListener('click', () => {
    endlessRun.phase = 'fu';
    endlessRun.fuNext = true;
    nightGo();
  });

  function showDawn(info) {
    const run = endlessRun;
    const sec = Math.round(run.ms / 1000);
    nid('dawnNights').textContent = String(DAWN_NIGHT - run.start + 1);
    nid('dawnMiss').textContent = String(run.misses);
    const hh = Math.floor(sec / 3600);
    const mmss = `${Math.floor(sec / 60) % 60}:${String(sec % 60).padStart(2, '0')}`;
    nid('dawnTime').textContent = hh > 0 ? `${hh}:${mmss.padStart(5, '0')}` : mmss;
    const lines = [`帶回勾玉 +${info.banked}`];
    if (info.prize) lines.push(`${Night.TIERS[run.tier - 1].name}首次天明 +${info.prize}`);
    if (info.opened) lines.push(`開放「${Night.TIERS[info.opened - 1].name}」：報酬 ${pct(Night.TIERS[info.opened - 1].pay)}`);
    if (info.newThread) lines.push('首次天亮：事務所多了一捲「曙線」');
    nid('dawnGain').innerHTML = lines.map((t) => `<div>${t}</div>`).join('');
    dawnOverlay.classList.add('open');
  }
  nid('dawnHomeBtn').addEventListener('click', showHome);
  nid('dawnMoreBtn').addEventListener('click', () => {
    endlessRun.overtime = true;
    endlessRun.phase = 'fu';
    endlessRun.fuNext = true;
    meta.endless.run = endlessRun;
    nightGo();
  });

  function showHome() {
    cancelNightWait();
    if (!lastStageMemory && stageCircledSumimaru && !appShell.classList.contains('hidden')) {
      lastStageMemory = { circledSumimaru: true, retreated: true };
    }
    stageCircledSumimaru = false;
    closeAllModals();
    if (Platform) Platform.gameplayStop();
    saveNightBoard();
    if (meta.endless.run && meta.endless.run.phase === 'dead' && !deadCanRevive()) settleNight();
    closeNightResult();
    document.body.classList.remove('purified-mode');
    updateHomeUI();
    if (!isHomeCatOnBottomOrLower()) updateHomeCatBubble(false); // 在下面幾層時不主動開口，泡泡會蓋住按鈕
    setSumimaruMood('happy', 1300, 'home');
    if (Audio && typeof Audio.setBgmTrack === 'function') {
      Audio.setBgmTrack(homeTrack());
    }
    appShell.classList.add('hidden');
    homeScreen.classList.remove('hidden');
    window.KekkaiMoveIn?.home();
    wakeHomeCat(false);
    const react = pendingHomeReact;
    pendingHomeReact = null;
    scheduleHomeCatReact(react);
  }

  // 回主頁：墨丸先對剛才那關做動作（一次就過→跳兩下、卡很久→過來蹭、新妖怪→跑到月亮下看剪影），
  // 之後若有事要提醒（朱印沒蓋、有獎勵可領），就跑到那個按鈕上方甩尾巴，點牠直接帶過去
  const catPointShown = {};
  function scheduleHomeCatReact(react) {
    clearTimeout(homeCatReactTimer);
    const acts = [];
    if (lateSnackDue()) acts.push('snack');
    if (react) {
      if (react.flawless) acts.push('hop');
      else if (react.struggled) acts.push('come');
      if (react.newYokai) acts.push('moon');
    }
    const runFrom = (i) => {
      if (homeScreen.classList.contains('hidden')) return;
      if (i >= acts.length) {
        homeCatReactTimer = setTimeout(maybeCatPointReminder, acts.length ? 2200 : 1800);
        return;
      }
      if (!homeCatPerform(acts[i], { next: () => runFrom(i + 1) })) {
        homeCatReactTimer = setTimeout(() => runFrom(i), 700); // 正在跳，落地再做
      }
    };
    homeCatReactTimer = setTimeout(() => runFrom(0), acts[0] === 'snack' ? 0 : 450);
  }

  function maybeCatPointReminder(tries = 0) {
    if (homeScreen.classList.contains('hidden') || homeCoachActive()) return;
    if (document.querySelector('.modal-overlay.open, .overlay.open')) return;
    const today = getTodayKey();
    const zukanClaim = homeZukanBtn && homeZukanBtn.classList.contains('has-claim');
    const weekClaim = dailyUnlocked() && weekClaimable();
    const needDailyStamp = dailyUnlocked() && !(meta.daily && meta.daily.history && meta.daily.history[today]);
    let target = null;
    let lie = false;
    if (zukanClaim) {
      target = homeZukanBtn;
    } else if (weekClaim && homeStampBtn) {
      target = homeStampBtn;
    } else if (needDailyStamp) {
      target = (homeModeRow && !homeModeRow.classList.contains('hidden') && homeDailyBtn) ? homeDailyBtn : homeStampBtn;
      lie = true;
    }
    if (!target) return;
    const key = `${today}:${target.id}:${lie ? 'lie' : 'claim'}`;
    if ((catPointShown[key] || 0) >= 2) return;
    if (homeCatPerform('point', { el: target, ms: 16000, lie })) {
      catPointShown[key] = (catPointShown[key] || 0) + 1;
    } else if (tries < 4) {
      homeCatReactTimer = setTimeout(() => maybeCatPointReminder(tries + 1), 1200); // 正在跳，落地再試
    }
  }

  function showGame(levelIdx, daily = false) {
    clearTimeout(homeCatReactTimer);
    homeCatEndHold();
    window.KekkaiMoveIn?.leave();
    homeScreen.classList.add('hidden');
    appShell.classList.remove('hidden');
    lastAppearId = null; // 從主頁進來一律播放妖怪現身
    loadLevel(levelIdx, daily);
  }

  backHomeBtn.addEventListener('click', showHome);

  homeStartBtn.addEventListener('click', () => {
    Audio.ensureContext();
    let seen = false;
    try { seen = localStorage.getItem(PROLOGUE_KEY) === '1'; } catch {}
    const nextIdx = LEVELS.findIndex((l) => !clearedSet.has(l.id));
    const targetIdx = nextIdx === -1 ? 0 : nextIdx;

    if (!seen && STORY_DATA.prologue.length > 0) {
      try { localStorage.setItem(PROLOGUE_KEY, '1'); } catch {}
      playStorySlides(STORY_DATA.prologue, {
        chapter: 1,
        skipLabel: '略過序章',
        nextLabel: '踏入深夜電鐵',
        onFinish: () => enterStoryLevel(targetIdx)
      });
    } else {
      enterStoryLevel(targetIdx);
    }
  });

  homeDailyBtn.addEventListener('click', () => {
    Audio.ensureContext();
    if (!dailyUnlocked()) {
      showLockedNotice('墨丸：「每日急件？先把第 3 話的妖怪收乾淨再說。」');
      return;
    }
    whenDailyReady(() => showGame(0, true)); // 每日模式下 loadLevel 會改用當日生成的關卡
  });

  homeEndlessBtn.addEventListener('click', () => {
    Audio.ensureContext();
    if (!nightUnlocked()) {
      showHomeCatLine('「夜巡？先把卷一收完再說。」');
      return;
    }
    openNightPanel();
  });

  function showLockedNotice(msg) {
    homeProgressPill.textContent = msg;
    homeProgressPill.classList.remove('notice', 'hidden');
    void homeProgressPill.offsetWidth;
    homeProgressPill.classList.add('notice');
    setTimeout(updateHomeUI, 2400);
  }

  function replayPrologue() {
    playStorySlides(STORY_DATA.prologue, {
        chapter: 1,
      skipLabel: '關閉',
      nextLabel: '返回主頁',
      onSkip: () => {},
      onFinish: () => {}
    });
  }

  homeStampBtn.addEventListener('click', () => {
    stampWeekOffset = 0;
    renderStampBook();
    stampOverlay.classList.add('open');
  });
  document.getElementById('closeStampBtn').addEventListener('click', () => stampOverlay.classList.remove('open'));
  stampOverlay.addEventListener('click', (e) => {
    if (e.target === stampOverlay) stampOverlay.classList.remove('open');
  });
  stampPrevBtn.addEventListener('click', () => { stampWeekOffset--; renderStampBook(); });
  stampNextBtn.addEventListener('click', () => { stampWeekOffset++; renderStampBook(); });
  stampGoBtn.addEventListener('click', () => {
    const today = getTodayKey();
    const seals = meta.daily.history[today] || 0;
    if (seals > 0 && seals < 3 && !redoActive()) {
      if (meta.magatama < redoCost()) return;
      meta.magatama -= redoCost();
      meta.daily.redo = { date: today, miss: 0, hints: 0 };
      saveMeta();
    }
    stampOverlay.classList.remove('open');
    homeDailyBtn.click();
  });

  function shareDailyResult() {
    const today = getTodayKey();
    const seals = meta.daily.history[today] || meta.daily.seals || 1;
    const streak = getActiveStreak();
    const yokaiNames = Daily.dailyYokai(today).map((id) => YOKAI_BY_ID[id]).filter(Boolean).map((y) => trText(y.name)).join(' & ');
    const stamps = '💮'.repeat(Math.max(1, Math.min(3, seals)));
    const md = `${Number(today.slice(5, 7))}/${Number(today.slice(8))}`;
    const lang = window.KekkaiI18n && window.KekkaiI18n.lang;
    let text;
    if (lang === 'en') {
      text = `Kekkai Seal · Daily Urgent (${md})\n${yokaiNames} ${stamps}${seals === 3 ? ' Flawless!' : ''}${streak > 1 ? ` · ${streak}-day streak` : ''}`;
    } else if (lang === 'ja') {
      text = `百鬼注連・日替わり急件 (${md})\n${yokaiNames} ${stamps}${seals === 3 ? ' ノーミス達成' : ''}${streak > 1 ? `・${streak}日連続` : ''}`;
    } else {
      text = `《百鬼注連》每日急件 ${md}\n${yokaiNames} ${stamps}${seals === 3 ? ' 零失誤' : ''}${streak > 1 ? `・連續 ${streak} 日` : ''}`;
    }
    const shareTitle = lang === 'en' ? 'Kekkai Seal · Daily Urgent' : (lang === 'ja' ? '百鬼注連・日替わり急件' : '百鬼注連・每日急件');
    if (navigator.share) {
      navigator.share({ title: shareTitle, text }).catch(() => {});
      return;
    }
    const copyFallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove();
      showHintToast('戰績已複製，快貼給朋友炫耀吧！');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showHintToast('戰績已複製，快貼給朋友炫耀吧！'),
        copyFallback
      );
    } else {
      copyFallback();
    }
  }
  if (shareDailyBtn) shareDailyBtn.addEventListener('click', shareDailyResult);
  const stampShareBtnEl = document.getElementById('stampShareBtn');
  if (stampShareBtnEl) stampShareBtnEl.addEventListener('click', shareDailyResult);

  homeZukanBtn.addEventListener('click', () => {
    activeZukanVol = 'all';
    renderYokaiGallery();
    renderLevelList();
    switchZukanTab('gallery');
    levelsOverlay.classList.add('open');
  });

  homeRulesBtn.addEventListener('click', () => rulesOverlay.classList.add('open'));
  // 設定：跟法則、御朱印帳同一套木框彈窗
  function setHomeSettings(open) {
    if (open) { setActivePopover(null); syncAudioUI(); }
    settingsOverlay.classList.toggle('open', open);
  }
  homeGearBtn.addEventListener('click', () => setHomeSettings(true));
  document.getElementById('closeSettingsBtn').addEventListener('click', () => setHomeSettings(false));
  settingsOverlay.addEventListener('click', (e) => {
    // 點框外關掉；「帳號」會另外開一個彈窗，先把設定收起來
    if (e.target === settingsOverlay || e.target.closest('#homeCloudBtn')) setHomeSettings(false);
  });
  homeProgressPill.addEventListener('click', () => {
    showLockedNotice('墨丸：「每日急件？先把第 3 話的妖怪收乾淨再說。」');
  });

  // =========================================================
  // 百鬼圖鑑 (9 Yokai + 15 Levels)
  // =========================================================
  /** 已封印的妖怪（主線＋圖鑑委託＋每日無盡都算） */
  function getSealedYokaiIds() {
    const sealed = new Set(Array.isArray(meta.sealedYokai) ? meta.sealedYokai : []);
    LEVELS.forEach((lvl) => {
      if (!clearedSet.has(lvl.id)) return;
      Solver.yokaiViews(lvl).forEach((v) => sealed.add(v.yokai.id));
    });
    return sealed;
  }

  /** 曾經一次封好（沒失誤、沒用天眼通）的妖怪 */
  function getFlawlessYokaiIds() {
    const out = new Set(Array.isArray(meta.flawlessYokai) ? meta.flawlessYokai : []);
    LEVELS.forEach((lvl) => {
      if (!meta.flawless.includes(lvl.id)) return;
      Solver.yokaiViews(lvl).forEach((v) => out.add(v.yokai.id));
    });
    return out;
  }

  /** 出現這隻妖怪的主線關卡（雙妖同陣也算） */
  function levelsWithYokai(yid) {
    return LEVELS.filter((l) => Solver.yokaiViews(l).some((v) => v.yokai.id === yid));
  }

  // ---------- 章節全破獎勵 ----------
  function chapterList() {
    const out = [];
    LEVELS.forEach((l) => { if (!out.includes(l.chapter)) out.push(l.chapter); });
    return out;
  }
  function chapterProgress(ch) {
    const lv = LEVELS.filter((l) => l.chapter === ch);
    return { done: lv.filter((l) => clearedSet.has(l.id)).length, total: lv.length };
  }
  function chapterClaimable(ch) {
    const p = chapterProgress(ch);
    return p.done === p.total && !meta.chapterClaims.includes(ch);
  }
  function anyChapterClaimable() {
    return chapterList().some(chapterClaimable);
  }
  function claimChapters(list) {
    const due = list.filter(chapterClaimable);
    if (!due.length) return;
    meta.chapterClaims.push(...due);
    meta.magatama += CHAPTER_REWARD * due.length;
    saveMeta();
    Audio.playStamp();
    showHintToast(`勾玉 +${CHAPTER_REWARD * due.length}`);
    renderLevelList();
    updateHomeUI();
  }

  /** 圖鑑最上面的領取列：哪一卷結案、能領多少，一按就領（有好幾卷就一次領完） */
  function renderZukanClaim() {
    const box = document.getElementById('zukanClaim');
    const due = chapterList().filter(chapterClaimable);
    box.classList.toggle('hidden', !due.length);
    box.innerHTML = '';
    if (!due.length) return;
    const txt = document.createElement('div');
    txt.className = 'zc-text';
    const title = document.createElement('b');
    title.textContent = due.length === 1 ? LEVELS.find((l) => l.chapter === due[0]).chapterTitle : `${due.length} 卷`;
    const sub = document.createElement('span');
    sub.textContent = '全卷結案獎勵';
    txt.append(title, sub);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zc-btn';
    btn.innerHTML = `<span>領取</span>${magatamaHtml(due.length * CHAPTER_REWARD, 'sm')}`;
    btn.addEventListener('click', () => claimChapters(due));
    box.append(txt, btn);
  }

  // ---------- 御朱印帳 ----------
  function dateKeyOf(dt) {
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }
  /** 本週（週一到週日）的 7 個日期鍵 */
  function currentWeekKeys() {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => dateKeyOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
  }
  function weekStampedCount(keys) {
    return keys.filter((k) => meta.daily.history[k]).length;
  }
  function weekClaimable() {
    const keys = currentWeekKeys();
    return weekStampedCount(keys) >= WEEK_NEED && !meta.daily.weekClaims.includes(keys[0]);
  }
  function claimWeek() {
    if (!weekClaimable()) return;
    meta.daily.weekClaims.push(currentWeekKeys()[0]);
    meta.daily.weekClaims = meta.daily.weekClaims.slice(-12);
    meta.magatama += WEEK_REWARD;
    saveMeta();
    Audio.playStamp();
    renderStampBook();
    updateHomeUI();
  }

  const WEEKDAY_NAMES = ['一', '二', '三', '四', '五', '六', '日'];
  // 帳簿翻到哪一週：0 是本週，-1 是上週
  let stampWeekOffset = 0;
  function weekKeysAt(offset) {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + offset * 7);
    return Array.from({ length: 7 }, (_, i) => dateKeyOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
  }
  const keyToDate = (k) => new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8)));
  /** 最早有蓋印的那週（最多往回翻一年） */
  function stampOldestOffset() {
    const ks = Object.keys(meta.daily.history || {}).filter((k) => meta.daily.history[k]).sort();
    if (!ks.length) return 0;
    const first = keyToDate(ks[0]);
    const firstMon = new Date(first.getFullYear(), first.getMonth(), first.getDate() - ((first.getDay() + 6) % 7));
    const weeks = Math.round((keyToDate(weekKeysAt(0)[0]) - firstMon) / (7 * 86400000));
    return Math.max(-52, Math.min(0, -weeks));
  }

  function renderStampBook() {
    const sideOpen = dailyUnlocked();
    const today = getTodayKey();
    const minOff = stampOldestOffset();
    stampWeekOffset = Math.min(0, Math.max(minOff, stampWeekOffset));
    const off = stampWeekOffset;
    const keys = off === 0 ? currentWeekKeys() : weekKeysAt(off);
    const st = getStampStyle();

    stampSummary.innerHTML = '';
    const addStat = (label, value) => {
      const row = document.createElement('div');
      const l = document.createElement('span');
      l.textContent = label;
      const v = document.createElement('b');
      v.textContent = value;
      row.append(l, v);
      stampSummary.appendChild(row);
    };
    addStat('連續天數', String(getActiveStreak()));
    addStat('累計朱印', String(meta.daily.sealTotal || 0));
    addStat('三印滿點', String(meta.daily.perfectDays || 0));
    addStat('夜巡最高夜', String(meta.endless.best || 0));
    addStat('天亮次數', String(meta.endless.dawns || 0));

    const md = (k) => `${Number(k.slice(5, 7))}/${Number(k.slice(8))}`;
    stampWeekTitle.textContent = off === 0 ? '本週' : off === -1 ? '上週' : `${-off} 週前`;
    stampWeekRange.textContent = `${md(keys[0])} 起`;
    stampWeek.innerHTML = '';
    keys.forEach((k, i) => {
      const seals = meta.daily.history[k] || 0;
      const row = document.createElement('div');
      row.className = `ledger-row${k === today ? ' today' : ''}${k > today ? ' future' : ''}`;
      const day = document.createElement('span');
      day.className = 'ledger-day';
      const dn = document.createElement('b');
      dn.textContent = k === today ? '今日' : WEEKDAY_NAMES[i];
      const dt = document.createElement('span');
      dt.textContent = md(k);
      day.append(dn, dt);
      const cell = document.createElement('span');
      cell.className = 'ledger-cell';
      row.append(day, cell);
      if (seals) {
        cell.classList.add('inked');
        const sw = document.createElement('span');
        sw.className = `stamp-swatch style-${st.id} tier-${seals}`;
        sw.textContent = st.char;
        cell.appendChild(sw);
        const dots = document.createElement('span');
        dots.className = 'ledger-dots';
        for (let d = 0; d < seals; d++) dots.appendChild(document.createElement('i'));
        row.appendChild(dots);
      } else if (k === today && sideOpen) {
        cell.classList.add('wait');
        const note = document.createElement('span');
        note.className = 'ledger-note';
        note.textContent = '今日未蓋';
        row.appendChild(note);
      }
      stampWeek.appendChild(row);
    });

    stampReward.innerHTML = '';
    const n = weekStampedCount(keys);
    const claimed = meta.daily.weekClaims.includes(keys[0]);
    const text = document.createElement('span');
    text.className = 'stamp-reward-text';
    if (!sideOpen) text.textContent = '第 3 話結案後開放每日急件，之後每天都能來蓋印。';
    else if (off < 0) text.textContent = claimed ? `那週蓋了 ${n} / 7 天・獎勵已領取` : `那週蓋了 ${n} / 7 天`;
    else if (claimed) text.textContent = `本週獎勵已領取（${n} / 7 天）`;
    else if (n >= WEEK_NEED) text.textContent = `本週已蓋 ${n} 天，可以領取獎勵了！`;
    else text.textContent = `本週已蓋 ${n} / 7 天，蓋滿 ${WEEK_NEED} 天可領 ${WEEK_REWARD} 勾玉`;
    stampReward.appendChild(text);
    if (sideOpen && off === 0 && !claimed) {
      const rope = document.createElement('span');
      rope.className = 'stamp-rope';
      const fill = document.createElement('i');
      fill.style.width = `${Math.min(1, n / WEEK_NEED) * 100}%`;
      rope.appendChild(fill);
      stampReward.appendChild(rope);
    }
    if (sideOpen && off === 0 && weekClaimable()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'claim-btn';
      btn.textContent = `領取 +${WEEK_REWARD}`;
      btn.addEventListener('click', claimWeek);
      stampReward.appendChild(btn);
    }
    stampPrevBtn.disabled = off <= minOff;
    stampNextBtn.disabled = off >= 0;
    renderStampMonth(today, keys);
    const doneToday = !!meta.daily.history[today];
    // 今天蓋過但沒滿三枚：同一顆按鈕變成「重蓋朱印」
    const canRedo = doneToday && (meta.daily.history[today] || 0) < 3;
    const showGo = sideOpen && (!doneToday || canRedo);
    const stampShareBtn = document.getElementById('stampShareBtn');
    if (stampShareBtn) stampShareBtn.classList.toggle('hidden', !(sideOpen && doneToday));
    stampGoBtn.classList.toggle('hidden', !showGo);
    stampGoBtn.parentElement.classList.toggle('hidden', !showGo && !(sideOpen && doneToday));
    stampGoBtn.textContent = !doneToday
      ? '接今日急件'
      : (redoActive() ? '繼續重蓋朱印' : (redoCost() > 0 ? `重蓋朱印（勾玉 ${redoCost()}）` : '重蓋朱印（免費）'));
    stampGoBtn.disabled = canRedo && !redoActive() && meta.magatama < redoCost();
  }

  /** 右頁：翻到的那週所在月份，每天一個圓點，蓋了幾枚朱印就多紅 */
  function renderStampMonth(today, weekKeys) {
    const ref = keyToDate(weekKeys[3]);
    const y = ref.getFullYear();
    const m = ref.getMonth();
    const days = new Date(y, m + 1, 0).getDate();
    const lead = (new Date(y, m, 1).getDay() + 6) % 7; // 週一開頭
    stampMonthTitle.textContent = `${m + 1} 月`;
    stampMonth.innerHTML = '';
    WEEKDAY_NAMES.forEach((w) => {
      const h = document.createElement('span');
      h.className = 'month-head';
      h.textContent = w;
      stampMonth.appendChild(h);
    });
    for (let i = 0; i < lead; i++) stampMonth.appendChild(document.createElement('span'));
    let dayCount = 0;
    let sealCount = 0;
    for (let d = 1; d <= days; d++) {
      const k = dateKeyOf(new Date(y, m, d));
      const seals = meta.daily.history[k] || 0;
      if (seals) { dayCount++; sealCount += seals; }
      const dot = document.createElement('span');
      dot.className = `month-dot${seals ? ` s${Math.min(3, seals)}` : ''}${k === today ? ' today' : ''}${weekKeys.includes(k) ? ' wk' : ''}`;
      dot.title = `${m + 1}/${d}`;
      stampMonth.appendChild(dot);
    }
    stampMonthSub.textContent = `蓋印 ${dayCount} 天・朱印 ${sealCount} 枚`;
  }

  // ---------- 紅線事務所的外觀 ----------
  function getStampStyle() {
    return STAMP_STYLES.find((s) => s.id === meta.look.stamp) || STAMP_STYLES[0];
  }
  function applyLook() {
    document.body.dataset.thread = meta.look.thread || 'shu';
    document.body.dataset.paper = meta.look.paper || 'ai';
    document.body.dataset.fuda = meta.look.fuda || 'fd_shiro';
    document.body.dataset.moon = meta.look.moon || 'mn_full';
    document.body.dataset.shide = meta.look.shide || 'sd_shiro';
    document.body.dataset.catAcc = meta.look.catAcc || 'acc_none';
    document.body.dataset.catFurn = meta.look.catFurn || 'furn_none';
    document.body.dataset.paperCat = meta.look.paperCat || 'pc_classic';
    syncSumimaruAccessories();
    renderHomeFurniture();
    if (activeLevel && appShell && !appShell.classList.contains('hidden')) renderBoard();
  }
  /** 首頁留聲機現在放哪一張 */
  function homeTrack() {
    const rec = RECORD_STYLES.find((d) => d.id === meta.look.bgm) || RECORD_STYLES[0];
    return rec.track;
  }

  /** 外觀商品的圖樣 */
  function lookSwatch(kind, def) {
    const sw = document.createElement('span');
    if (kind === 'thread') {
      sw.className = 'shop-rope';
      sw.dataset.thread = def.id;
    } else if (kind === 'paper') {
      sw.className = 'shop-paper';
      sw.dataset.paper = def.id;
    } else if (kind === 'fuda') {
      sw.className = 'shop-fuda';
      sw.dataset.fuda = def.id;
      sw.textContent = '3';
    } else if (kind === 'fx' || kind === 'moon' || kind === 'shide' || kind === 'bgm' || kind === 'catAcc' || kind === 'catFurn' || kind === 'paperCat') {
      sw.className = `shop-${kind}`;
      sw.dataset[kind] = def.id;
      if (SUMI_SWATCH_SVGS[def.id]) sw.innerHTML = SUMI_SWATCH_SVGS[def.id];
    } else {
      sw.className = `stamp-swatch style-${def.id} tier-2`;
      sw.textContent = def.char;
    }
    return sw;
  }

  /** 外觀商品的按鈕：使用中／換上／價錢／取得條件 */
  function lookBadge(kind, def) {
    const owned = meta.look.owned.includes(def.id);
    const active = meta.look[kind] === def.id;
    const afford = meta.magatama >= def.cost;
    const reqLocked = !owned && def.requireChapter && !chapterDone(def.requireChapter);
    const equip = () => {
      if (active) return;
      if (!owned) {
        if (def.unlock || reqLocked || meta.magatama < def.cost) return;
        meta.magatama -= def.cost;
        meta.look.owned.push(def.id);
      }
      meta.look[kind] = def.id;
      shopTry = null;
      applyLook();
      afterShopChange();
      if (kind === 'catAcc' && CAT_ACC_LINES[def.id]) showHintToast(CAT_ACC_LINES[def.id].equip);
      if (kind === 'bgm' && Audio && typeof Audio.setBgmTrack === 'function') Audio.setBgmTrack(homeTrack());
      if (kind === 'paperCat') {
        const tip = def.id === 'pc_crooked'
          ? '墨丸：「那隻剪歪的不要一直看，這叫藝術！」'
          : (def.id === 'pc_gold'
            ? '墨丸：「用金箔剪的紙貓就是氣派。」'
            : (def.id === 'pc_ink' ? '墨丸：「黑紙剪的式神跟我最像，別認錯本尊喔。」' : '已換回白紙式神。'));
        showHintToast(tip);
      }
    };
    const badge = active
      ? shopBadge('使用中', 'use', true)
      : owned
        ? shopBadge('換上', 'own', false, equip)
        : def.unlock
          ? shopBadge(def.unlock === 'license' ? '執照附贈' : '天亮後取得', 'buy', true)
          : reqLocked
            ? shopBadge(`卷${def.requireChapter}通關開放`, 'buy', true)
            : (afford ? shopBadge(magatamaHtml(def.cost, 'sm'), 'buy', false, equip) : shortBadge(def.cost));
    return badge;
  }

  /** 事務所的外觀商品卡：點卡片先試穿，按鈕才購入／換上 */
  function lookCard(kind, def) {
    const active = meta.look[kind] === def.id;
    const trying = shopTry && shopTry[kind] === def.id;
    const card = document.createElement('div');
    card.className = `shop-good${active ? ' is-active' : ''}${trying ? ' is-trying' : ''}`;
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    const sw = lookSwatch(kind, def);
    const nm = document.createElement('div');
    nm.className = 'shop-good-name';
    nm.textContent = def.name;
    const ds = document.createElement('div');
    ds.className = 'shop-good-desc';
    ds.textContent = def.desc;
    const badge = lookBadge(kind, def);
    card.append(sw, nm, ds, badge);
    const tryOn = () => {
      shopTry = { ...(shopTry || {}), [kind]: def.id };
      renderShrineModal();
      // 演出在上面的小盤面播一次；唱片直接試聽
      if (kind === 'fx') playSealFx(shopPreview, def.id);
      if (kind === 'bgm' && Audio && typeof Audio.setBgmTrack === 'function') Audio.setBgmTrack(def.track);
    };
    card.addEventListener('click', tryOn);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryOn(); } });
    return card;
  }

  const volYokai = (v) => YOKAI_CATALOG.filter((y) => (y.vol || 1) === v.vol);
  // 卷名先整句翻好再拆成「卷X」與副題（i18n 表裡只有整句）
  const volTitleParts = (v) => {
    const full = window.KekkaiI18n ? window.KekkaiI18n.tr(v.title) : v.title;
    return full.split(/\s*·\s*|・/);
  };

  /** 百鬼圖鑑：上面是手繪書櫃（十卷兩層），點一本，下面就攤開那一卷的妖怪 */
  function renderYokaiGallery() {
    const sealedIds = getSealedYokaiIds();
    const flawlessIds = getFlawlessYokaiIds();
    const total = YOKAI_CATALOG.length;
    zukanHeaderTitle.textContent = '百鬼圖鑑';
    tabGalleryBtn.textContent = '妖怪';
    tabLevelsBtn.textContent = `案件 ${LEVELS.length}`;
    zukanProgress.innerHTML = '';
    const pLabel = document.createElement('span');
    pLabel.textContent = `已封印 ${sealedIds.size} / ${total}`;
    const pBar = document.createElement('span');
    pBar.className = 'zukan-bar';
    const pFill = document.createElement('i');
    pFill.style.width = `${total ? (sealedIds.size / total) * 100 : 0}%`;
    pBar.appendChild(pFill);
    const pGold = document.createElement('span');
    pGold.className = 'zk-gold-count';
    const pSeal = document.createElement('i');
    pSeal.className = 'zk-gold-mark';
    pSeal.textContent = '封';
    pGold.title = '一次封好';
    pGold.append(pSeal, String(YOKAI_CATALOG.filter((y) => flawlessIds.has(y.id)).length));
    zukanProgress.append(pLabel, pBar, pGold);
    yokaiGallery.innerHTML = '';
    yokaiDetailBox.classList.add('hidden');

    const vols = YOKAI_VOLUMES.length ? YOKAI_VOLUMES : [{ vol: 1, title: '卷一', target: 0 }];
    const here = (LEVELS[currentLevelIdx] || {}).chapter;
    const open = vols.find((v) => v.vol === activeZukanVol) || vols.find((v) => v.vol === here) || vols[0];
    renderZukanShelf(vols, open, sealedIds, flawlessIds);
    renderZukanOpen(open, sealedIds, flawlessIds);
  }

  function renderZukanShelf(vols, open, sealedIds, flawlessIds) {
    const shelf = document.createElement('div');
    shelf.className = 'zk-case';
    [0, 5].forEach((from) => {
      const row = document.createElement('div');
      row.className = 'zk-row';
      row.style.top = from ? '95%' : '46.9%'; // 兩塊層板的上緣
      vols.slice(from, from + 5).forEach((v, n) => {
        const b = zukanBook(v, from + n, sealedIds, flawlessIds);
        b.style.left = `${3.7 + n * 18.52}cqw`;
        b.setAttribute('aria-pressed', String(v === open));
        row.appendChild(b);
      });
      shelf.appendChild(row);
    });
    yokaiGallery.appendChild(shelf);
  }

  function zukanBook(v, i, sealedIds, flawlessIds) {
    const list = volYokai(v);
    const got = list.filter((y) => sealedIds.has(y.id)).length;
    const gold = list.filter((y) => flawlessIds.has(y.id)).length;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `zk-book${got === 0 ? ' dim' : ''}${list.length && got === list.length ? ' full' : ''}`;
    b.setAttribute('aria-label', v.title);
    const art = document.createElement('img');
    art.src = `assets/home/book${i % 10}.webp`;
    art.alt = '';
    const nm = document.createElement('span');
    nm.className = 'zk-book-name';
    nm.textContent = volTitleParts(v).pop();
    const cnt = document.createElement('span');
    cnt.className = 'zk-book-cnt';
    cnt.textContent = `${got}/${list.length}`;
    const tassel = document.createElement('span');
    tassel.className = 'zk-tassel';
    b.append(art, nm, cnt, tassel);
    if (gold) {
      const gm = document.createElement('span');
      gm.className = 'zk-book-gold';
      gm.title = '一次封好';
      gm.textContent = String(gold);
      b.appendChild(gm);
    }
    b.addEventListener('click', () => {
      const top = yokaiGallery.scrollTop;
      activeZukanVol = v.vol;
      renderYokaiGallery();
      yokaiGallery.scrollTop = top;
    });
    return b;
  }

  function renderZukanOpen(v, sealedIds, flawlessIds) {
    const list = volYokai(v);
    const sec = document.createElement('section');
    sec.className = 'zk-open';
    const h = document.createElement('div');
    h.className = 'zk-open-h';
    const t = document.createElement('b');
    t.textContent = v.title;
    const c = document.createElement('small');
    c.textContent = `${list.filter((y) => sealedIds.has(y.id)).length}/${list.length}`;
    h.append(t, c);
    const grid = document.createElement('div');
    grid.className = 'zk-five';
    list.forEach((y) => grid.appendChild(zukanEntry(y, sealedIds, flawlessIds)));
    const note = document.createElement('div');
    note.className = 'zk-open-note';
    note.textContent = '補齊一卷，書脊會掛上紅流蘇。';
    sec.append(h, grid, note);
    yokaiGallery.appendChild(sec);
  }

  function zukanEntry(y, sealedIds, flawlessIds) {
    const unlocked = sealedIds.has(y.id);
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `zk-y${unlocked ? '' : ' lock'}`;
    el.innerHTML = `${y.img ? `<img src="${y.img}" alt="${unlocked ? '' : '未封印妖怪'}" />` : ''}<span>${unlocked ? y.name : '？？？'}</span>${unlocked ? `<i class="zk-y-seal${flawlessIds.has(y.id) ? ' gold' : ''}">封</i>` : ''}`;
    if (unlocked && PAW_COMPLAINTS[y.id]) el.insertAdjacentHTML('beforeend', '<img class="egg-print-mini" src="assets/ink/egg_print.webp" alt="" />');
    el.addEventListener('click', () => {
      showYokaiDetail(y, unlocked, flawlessIds);
      yokaiDetailBox.scrollTop = 0;
    });
    return el;
  }

  const SUMIMARU_ZUKAN_NOTES = {
    chochin: '「半夜把舌頭伸出書頁真的很噁心，拿去窗邊晾乾剛剛好。」',
    wanyudo: '「滾來滾去吵死了！不過烤番薯阿伯說輪子變順，勉為其難給過。」',
    aoandon: '「講到第九十九個故事時我差點插嘴……還好主人捂得快。」',
    nopperabo: '「背對著人倒也清靜。那天我在她頁角踩了一個爪印，她居然回頭看我。」',
    nurikabe: '「死賴在頁面上翻不過去，非得等主人去泡茶才肯挪屁股。」',
    kappa: '「頭頂的水沒灑出來太棒了，夏天那一頁冰冰涼涼，正好拿來墊下巴。」',
    ameonna: '「雨停前別靠本貓太近！我最討厭濕答答的毛了。」',
    nureonna: '「水氣重得要命，書頁都快捲邊了，收進去以後記得夾重物。」',
    tamamo: '「九條尾巴了不起喔？本貓兩條尾巴照樣能鎖住整本書！」',
    zashiki: '「半夜常偷跑出來跟本貓搶暖桌位子，看在點心的份上讓牠半格。」',
    yukionna: '「冷氣開太強了吧！靠近那一頁鬍鬚都要結霜了。」',
    nekomata: '「縮那麼遠幹嘛。……位子留著了，過來。」',
    kyorinrin: '「滿腦子只想把我塞回舊紙堆的傢伙，看到牠我毛就豎起來。」',
    shuten: '「大江山酒氣衝天，害本貓聞了差點打噴嚏。」',
    ibaraki: '「脾氣比本貓還暴躁，幸好紅線夠結實。」',
    orochi: '「八顆頭佔了半張桌，害本貓連伸懶腰的地方都沒了。」',
    otake: '「這傢伙威壓重到我脖子上的金鈴差點響不停……主人你很行嘛。」',
    hakutaku: '「眼睛那麼多顆，盯得本貓偷偷舔爪子都不好意思了。」',
    tsuchigumo: '「毛茸茸又八條腿，看起來就很難纏——還好沒纏到我尾巴。」',
    raiju: '「打雷時跑得比我還快，結果還不是乖乖進了紅線圈。」',
    daitengu: '「扇子一揮差點把我的紙貓分身全吹飛！」',
    jorogumo: '「吐出來的絲跟紅線一樣煩人，但還是本貓這邊贏了。」',
    hannya: '「哭聲聽起來有點慘……算了，進了書裡至少不會再吵到鄰居。」',
    gashadokuro: '「骨頭喀啦喀啦響，半夜聽了以為誰在啃魚骨。」',
    baku: '「專門吃惡夢？那順便把本貓夢到罐頭被搶走的噩夢吃掉吧。」',
    kitsunebi: '「亮晶晶的當小夜燈不錯，但別燒到我的鬍鬚。」',
    kasa: '「跳來跳去的舊傘，剛好拿來替本貓遮雨……才不要用咧！」'
  };

  function getSumimaruZukanNote(y) {
    if (SUMIMARU_ZUKAN_NOTES[y.id]) return SUMIMARU_ZUKAN_NOTES[y.id];
    const byRank = {
      '大妖': [
        '「這傢伙壓迫感超重，進書的那一刻連我脖子上的鈴鐺都安靜了。」',
        '「大妖果然難封，還好主人的紅線沒漏半針。」'
      ],
      '妖': [
        '「在書頁裡還挺安分的，偶爾翻過去會聽到一點動靜。」',
        '「只要別半夜從紙縫鑽出來嚇本貓，留著當室友也無所謂。」'
      ],
      '怪': [
        '「小角色一個，但還是得盯緊別讓牠把書角咬破。」',
        '「收服這種的最適合當飯前熱身，結案後記得加菜喔。」'
      ]
    };
    const pool = byRank[y.rank] || byRank['怪'];
    const idx = (y.name || '').length % pool.length;
    return pool[idx];
  }

  /** 卷末供詞要先聽完同卷其餘供詞；墨丸那條線的最後一則（last，卷九鵺）還要聽完前面各卷的卷末。可以聽時回傳 null */
  function gaidenGate(y) {
    const g = YOKAI_GAIDEN[y.id];
    if (!g || !g.finale) return null;
    const others = YOKAI_CATALOG.filter((o) => o.vol === y.vol && o.id !== y.id && YOKAI_GAIDEN[o.id] && YOKAI_GAIDEN[o.id].lines);
    const read = others.filter((o) => meta.gaiden.includes(o.id)).length;
    if (read < others.length) return { read, total: others.length };
    if (!g.last) return null;
    const finales = YOKAI_CATALOG.filter((o) => o.vol < y.vol && YOKAI_GAIDEN[o.id] && YOKAI_GAIDEN[o.id].finale).map((o) => o.id);
    const heard = finales.filter((id) => meta.gaiden.includes(id)).length;
    return heard < finales.length ? { read: heard, total: finales.length, last: true } : null;
  }

  /** 圖鑑裡的外傳：供詞是墨丸問話的筆錄，解鎖前先露出標題與開頭幾句 */
  function gaidenHtml(y) {
    const g = YOKAI_GAIDEN[y.id];
    if (!g) return '';
    const read = meta.gaiden.includes(y.id);
    if (typeof g === 'string') {
      return read ? `<div class="yokai-detail-after"><span class="yokai-detail-after-tag">外傳</span>${g}</div>` : '';
    }
    return `<div class="yokai-detail-after yokai-testimony${read ? '' : ' is-locked'}">`
      + `<span class="yokai-detail-after-tag">${g.finale ? '卷末供詞' : '供詞'}</span>`
      + `<b class="yokai-testimony-title">${g.title}</b>`
      + (read ? g.lines : g.lines.slice(0, g.peek)).map(([who, text, struck]) =>
        `<p class="${who === 'c' ? 'is-cat' : 'is-yokai'}"><b>${who === 'c' ? '墨丸' : y.name}</b><span${struck ? ' class="is-struck"' : ''}>${text}</span></p>`).join('')
      + (read ? '<span class="gaiden-paw-seal" aria-label="已錄口供"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="17.5" r="5.2" fill="currentColor"/><circle cx="7.2" cy="11.5" r="2.3" fill="currentColor"/><circle cx="11.5" cy="8.2" r="2.3" fill="currentColor"/><circle cx="16.5" cy="8.2" r="2.3" fill="currentColor"/><circle cx="20.8" cy="11.5" r="2.3" fill="currentColor"/></svg><em>已錄口供</em></span>' : '')
      + '</div>';
  }

  function showYokaiDetail(y, unlocked, flawlessIds) {
    yokaiDetailBox.classList.remove('hidden');
    const lvls = levelsWithYokai(y.id);
    if (unlocked) {
      const after = lvls.filter((l) => clearedSet.has(l.id) && l.aftermath).map((l) => l.aftermath);
      const flawNote = flawlessIds.has(y.id) ? '' : '<div class="yokai-detail-hint">沒失誤、也沒用天眼通，「封」會變成金印。</div>';
      yokaiDetailBox.innerHTML = `${y.lore}${y.taunt ? `<br/><span class="yokai-detail-quote">${y.taunt}</span>` : ''}`
        + after.map((t) => `<div class="yokai-detail-after"><span class="yokai-detail-after-tag">後日談</span>${t}</div>`).join('')
        + gaidenHtml(y)
        + `<div class="yokai-detail-sumi"><span class="yokai-detail-sumi-tag">墨丸備註</span>${getSumimaruZukanNote(y)}</div>`
        + flawNote;
      if (YOKAI_GAIDEN[y.id] && !meta.gaiden.includes(y.id)) {
        const gb = document.createElement('button');
        gb.type = 'button';
        gb.className = 'secondary-btn zukan-gaiden-btn';
        const gcost = gaidenCost();
        const testimony = typeof YOKAI_GAIDEN[y.id] !== 'string';
        const gate = gaidenGate(y);
        if (gate && gate.last) gb.textContent = `先聽完前八卷的卷末供詞（${gate.read}/${gate.total}）`;
        else if (gate) gb.textContent = `先聽完本卷其餘供詞（${gate.read}/${gate.total}）`;
        else gb.innerHTML = (testimony ? '<span>聽供詞</span>' : '<span>讀外傳</span>') + (gcost > 0 ? magatamaHtml(gcost, 'sm') : '');
        gb.disabled = !!gate || meta.magatama < gcost;
        gb.addEventListener('click', () => {
          if (gate || meta.magatama < gcost || meta.gaiden.includes(y.id)) return;
          meta.magatama -= gcost;
          meta.gaiden.push(y.id);
          saveMeta();
          Audio.playHint();
          updateHomeUI();
          showYokaiDetail(y, unlocked, flawlessIds);
          const story = yokaiDetailBox.querySelector('.yokai-testimony');
          if (story) yokaiDetailBox.scrollTop += story.getBoundingClientRect().top - yokaiDetailBox.getBoundingClientRect().top - 8;
        });
        yokaiDetailBox.appendChild(gb);
      }
    } else if (lvls.length) {
      yokaiDetailBox.innerHTML = `尚未封印此妖怪（主線第 ${LEVELS.indexOf(lvls[0]) + 1} 話亦會現身）。也可直接由此接案封印！`;
    } else {
      yokaiDetailBox.innerHTML = `尚未封印此【${y.rank}】（佔 ${y.sizeLabel} 格）。點擊下方按鈕立即接案收服！`;
    }
    const head = document.createElement('div');
    head.className = 'zk-sheet-h';
    head.innerHTML = `${y.img ? `<img${unlocked ? '' : ' class="lock"'} src="${y.img}" alt="" />` : '<i></i>'}<strong>${unlocked ? `【${y.rank}】${y.name}（佔 ${y.sizeLabel} 格）` : '？？？'}</strong><button type="button" class="zk-sheet-x" aria-label="關閉">✕</button>`;
    head.querySelector('.zk-sheet-x').addEventListener('click', () => yokaiDetailBox.classList.add('hidden'));
    yokaiDetailBox.prepend(head);
    if (unlocked) addPawComplaint(head, y);
    const huntBtn = document.createElement('button');
    huntBtn.type = 'button';
    huntBtn.className = 'primary-btn zukan-hunt-btn';
    huntBtn.textContent = unlocked ? '再次接案封印 →' : '立即接案封印 →';
    huntBtn.addEventListener('click', () => {
      levelsOverlay.classList.remove('open');
      showGame(y.id, 'catalog');
    });
    yokaiDetailBox.appendChild(huntBtn);
  }

  const STORY_ARCHIVE_DEFS = [
    { key: 'prologue', ch: 1, tag: '卷一・序幕', title: '紅線事務所開張', desc: '午夜零點，舊委託機吐出來自地下電鐵的求救訊號。', check: () => true },
    { key: 'ch1Mid', ch: 1, tag: '卷一・中段', title: '燒焦的腳印', desc: '牛車讓開以後，牆上露出一排還燙著的腳印。', check: () => clearedSet.has(5) },
    { key: 'ch1Epilogue', ch: 1, tag: '卷一・尾聲', title: '月台盡頭的九條紅尾', desc: '壓制雷獸後，玉藻前的氣息往城北的朧月神社去。', check: () => chapterDone(1) },
    { key: 'ch2Prologue', ch: 2, tag: '卷二・序幕', title: '朧月神社的七日雨', desc: '見習巫女小鈴捎來求救信，石燈籠一盞盞熄滅。', check: () => chapterDone(1) },
    { key: 'ch2Mid', ch: 2, tag: '卷二・中段', title: '黑貓來了沒有', desc: '宮司爺爺醒了一下，問起一隻黑貓。', check: () => clearedSet.has(15) },
    { key: 'ch2Epilogue', ch: 2, tag: '卷二・尾聲', title: '第二把鑰匙在黑貓身上', desc: '大天狗入畫後暴雨停歇，神木樹洞裡的白狐面具揭開墨丸的秘密。', check: () => chapterDone(2) },
    { key: 'ch3Prologue', ch: 3, tag: '卷三・序幕', title: '狐狸嫁娶的稻荷巷', desc: '整條街的路牌戴上狐面具，數字開始真假難辨。', check: () => chapterDone(2) },
    { key: 'ch3Mid', ch: 3, tag: '卷三・中段', title: '轉過來的狐面具', desc: '整面牆的狐面具都在看墨丸。', check: () => clearedSet.has(25) },
    { key: 'ch3Epilogue', ch: 3, tag: '卷三・尾聲', title: '裂痕合上的百鬼錄', desc: '玉藻前臨走前留下一句話：「那隻黑貓，以前也是書裡的。」', check: () => chapterDone(3) },
    { key: 'ch4Prologue', ch: 4, tag: '卷四・序幕', title: '第二個鎖孔與式神契約', desc: '《百鬼錄》深夜自行翻開，墨丸坦白七十年前原是書中貓又。', check: () => chapterDone(3) },
    { key: 'ch4Mid', ch: 4, tag: '卷四・中段', title: '繃緊的紅線', desc: '墨丸項圈上的線被書拉住了。', check: () => clearedSet.has(35) },
    { key: 'ch4Epilogue', ch: 4, tag: '卷四・尾聲', title: '震散化霧的後半書頁', desc: '經凜々認可紅線之鎖，但合書最後一秒後半冊化霧飛往全城。', check: () => chapterDone(4) },
    { key: 'ch5Prologue', ch: 5, tag: '卷五・序幕', title: '舊城老宅的異聞', desc: '黑霧鑽進木造老宅、錢湯與公寓，整疊屋敷委託湧進事務所。', check: () => chapterDone(4) },
    { key: 'ch5Mid', ch: 5, tag: '卷五・中段', title: '屋簷上的三花貓', desc: '有隻貓在看你們，一抬頭就不見了。', check: () => clearedSet.has(45) },
    { key: 'ch5Epilogue', ch: 5, tag: '卷五・尾聲', title: '戲院舞台的斷裂書角', desc: '般若止哭入卷，遺落的斷頁氣味直指北方群山。', check: () => chapterDone(5) },
    { key: 'ch6Prologue', ch: 6, tag: '卷六・序幕', title: '北山古道的寒風', desc: '山野精怪全被驚動，大江山先鋒已下山開路。', check: () => chapterDone(5) },
    { key: 'ch6Mid', ch: 6, tag: '卷六・中段', title: '小鈴寄來的圍巾', desc: '墨丸說不要，又不准你拿走。', check: () => clearedSet.has(55) },
    { key: 'ch6Epilogue', ch: 6, tag: '卷六・尾聲', title: '斷橋鬼將與霧港酒宴', desc: '茨木童子臨入畫前冷笑透露，酒吞童子已在霧港設宴。', check: () => chapterDone(6) },
    { key: 'ch7Prologue', ch: 7, tag: '卷七・序幕', title: '霧港潮音莊的急件', desc: '舊港濃霧三夜不散，木屐聲與鬼酒香在古宅深處蔓延。', check: () => chapterDone(6) },
    { key: 'ch7Mid', ch: 7, tag: '卷七・中段', title: '酒窖門口的木屐', desc: '失蹤客人的木屐排得整整齊齊。', check: () => clearedSet.has(65) },
    { key: 'ch7Epilogue', ch: 7, tag: '卷七・尾聲', title: '酒吞童子與鬼門預兆', desc: '酒盞入卷前，鬼王笑稱大蛇與大嶽丸已在大江山撐開鬼門。', check: () => chapterDone(7) },
    { key: 'ch8Prologue', ch: 8, tag: '卷八・序幕', title: '倒灌古寺街的陰氣', desc: '鬼門裂縫陰氣湧入城郊荒寺、枯井與舊墓街。', check: () => chapterDone(7) },
    { key: 'ch8Mid', ch: 8, tag: '卷八・中段', title: '抓著尾巴走', desc: '燈籠全熄了，墨丸把尾巴借你。', check: () => clearedSet.has(75) },
    { key: 'ch8Epilogue', ch: 8, tag: '卷八・尾聲', title: '骨灰安眠與出城古道', desc: '荒骷髏入卷後怨霧退去，通往深山溪谷的石階重現。', check: () => chapterDone(8) },
    { key: 'ch9Prologue', ch: 9, tag: '卷九・序幕', title: '古國溪谷的百獸騷動', desc: '神獸白澤與同族貓又相繼現身，過了古潭便是大江山。', check: () => chapterDone(8) },
    { key: 'ch9Mid', ch: 9, tag: '卷九・中段', title: '自己要戴的項圈', desc: '犬神聞了聞墨丸的項圈。', check: () => clearedSet.has(85) },
    { key: 'ch9Nekomata', ch: 9, tag: '卷九・第 87 話', title: '兩條尾巴的訣別', desc: '貓又問墨丸，是不是真的要跟著你走到底。', check: () => clearedSet.has(87) },
    { key: 'ch9Epilogue', ch: 9, tag: '卷九・尾聲', title: '八首垂落與山頂微光', desc: '八岐大蛇歸卷後暴雨驟歇，山頂鬼門鳥居現身雲海盡頭。', check: () => chapterDone(9) },
    { key: 'ch10Prologue', ch: 10, tag: '卷十・序幕', title: '逢魔之刻的大江山', desc: '十卷壓軸百鬼列陣，最後的封印戰在黎明前展開。', check: () => chapterDone(9) },
    { key: 'ch10Mid', ch: 10, tag: '卷十・中段', title: '最後幾圈紅線', desc: '紅線軸越轉越輕，前面還有五隻。', check: () => clearedSet.has(95) },
    { key: 'finale', ch: 10, tag: '卷十・終章', title: '天明與百鬼錄歸位', desc: '大嶽丸入卷、晨光微亮，百頁《百鬼錄》連同紅線之鎖安眠。', check: () => chapterDone(10) },
    { key: 'secretErasedName', ch: 10, tag: '番外・隱藏頁', title: '被塗掉的名字', desc: '全 100 話結案後，在《百鬼錄》夾頁裡找到的那張塗黑紙頁。', check: () => clearedSet.size >= LEVELS.length }
  ];

  /** 第 ch 章的最後一關結案了沒 */
  function chapterDone(ch) {
    const lv = LEVELS.filter((l) => l.chapter === ch);
    return lv.length > 0 && clearedSet.has(lv[lv.length - 1].id);
  }

  function renderStoryArchive() {
    if (!storyArchive) return;
    storyArchive.innerHTML = '';
    STORY_ARCHIVE_DEFS.forEach((item) => {
      const raw = STORY_DATA[item.key];
      const slides = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
      const unlocked = item.check() && slides.length > 0;
      const card = document.createElement('div');
      card.className = `story-arch-card${unlocked ? '' : ' locked'}`;
      card.innerHTML = `
        <div class="story-arch-meta">
          <div class="story-arch-ch">${item.tag}</div>
          <div class="story-arch-title">${unlocked ? item.title : '？？？'}</div>
          <div class="story-arch-desc">${unlocked ? item.desc : (item.key === 'secretErasedName' ? '全 100 話結案後解鎖這張被墨漬塗黑的隱藏頁。' : '推進主線章節後即可重溫此段劇情。')}</div>
        </div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'story-arch-btn';
      btn.textContent = unlocked ? '重溫劇情 ▶' : '未解鎖';
      btn.disabled = !unlocked;
      if (unlocked) {
        btn.addEventListener('click', () => {
          levelsOverlay.classList.remove('open');
          playStorySlides(slides, {
            chapter: item.ch,
            skipLabel: '關閉',
            nextLabel: '返回圖鑑',
            onSkip: () => levelsOverlay.classList.add('open'),
            onFinish: () => levelsOverlay.classList.add('open')
          });
        });
      }
      card.appendChild(btn);
      storyArchive.appendChild(card);
    });
  }

  // ---------- 委託人名簿 ----------
  /** 第 n 話結案了沒（主線 id 就是話數） */
  function levelCleared(n) {
    return clearedSet.has(n);
  }

  /** 名簿上還有幾則沒讀過的新回訪（含剛登記、還沒領謝禮的人） */
  function clientNewCount() {
    let n = 0;
    CLIENTS.forEach((cl) => {
      if (!levelCleared(cl.first)) return;
      if (!meta.clients.includes(cl.id)) n += 1;
    });
    return n;
  }

  function renderClientBook() {
    if (!clientBook) return;
    clientBook.innerHTML = '';
    const known = CLIENTS.filter((cl) => levelCleared(cl.first));
    const head = document.createElement('div');
    head.className = 'cb-head';
    head.textContent = `名簿上登記了 ${known.length} / ${CLIENTS.length} 位委託人。結案之後他們還會再捎消息來。`;
    clientBook.appendChild(head);

    CLIENTS.forEach((cl) => {
      const open = levelCleared(cl.first);
      const card = document.createElement('div');
      card.className = `cb-card${open ? '' : ' locked'}`;
      const notes = open ? cl.notes.filter((nt) => levelCleared(nt.need)) : [];
      card.innerHTML = `
        <button type="button" class="cb-top" aria-expanded="false"${open ? '' : ' disabled'}>
          <span class="cb-mark">${open ? cl.mark : '？'}</span>
          <span class="cb-id">
            <b>${open ? cl.name : '？？？'}</b>
            <small>${open ? cl.role : `卷${cl.vol}・第 ${cl.first} 話的委託人`}</small>
          </span>
          ${open && !meta.clients.includes(cl.id) ? '<span class="cb-new" aria-hidden="true"></span>' : ''}
        </button>
        ${open ? '<div class="cb-body">' : ''}
        ${open ? `<div class="cb-intro">${cl.intro}</div>` : ''}
        ${notes.map((nt) => `<div class="cb-note"><span class="cb-when">${nt.when}</span>${nt.text}</div>`).join('')}
        ${open && notes.length < cl.notes.length
          ? `<div class="cb-more">還有 ${cl.notes.length - notes.length} 則消息沒寄到——繼續往下接案吧。</div>`
          : ''}
        ${open ? '</div>' : ''}`;
      if (open) card.querySelector('.cb-top').addEventListener('click', () => toggleFold(clientBook, card));
      if (open && !meta.clients.includes(cl.id)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cb-claim';
        btn.innerHTML = `<span>收下謝禮</span>${magatamaHtml(CLIENT_REWARD, 'sm')}`;
        btn.addEventListener('click', () => {
          if (meta.clients.includes(cl.id)) return;
          meta.clients.push(cl.id);
          meta.magatama += CLIENT_REWARD;
          saveMeta();
          Audio.playHint();
          updateHomeUI();
          renderClientBook();
          toggleFold(clientBook, clientBook.querySelectorAll('.cb-card')[CLIENTS.indexOf(cl)]);
        });
        card.querySelector('.cb-body').appendChild(btn);
      }
      clientBook.appendChild(card);
    });
  }

  function switchZukanTab(tab) {
    const isGallery = tab === 'gallery';
    const isLevels = tab === 'levels';
    const isStory = tab === 'story';
    const isClients = tab === 'clients';
    tabGalleryBtn.classList.toggle('active', isGallery);
    tabLevelsBtn.classList.toggle('active', isLevels);
    if (tabStoryBtn) tabStoryBtn.classList.toggle('active', isStory);
    if (tabClientsBtn) tabClientsBtn.classList.toggle('active', isClients);
    yokaiGallery.classList.toggle('hidden', !isGallery);
    levelList.classList.toggle('hidden', !isLevels);
    if (storyArchive) storyArchive.classList.toggle('hidden', !isStory);
    if (clientBook) clientBook.classList.toggle('hidden', !isClients);
    if (!isGallery) yokaiDetailBox.classList.add('hidden');
    if (isStory) renderStoryArchive();
    if (isClients) renderClientBook();
  }

  tabGalleryBtn.addEventListener('click', () => switchZukanTab('gallery'));
  tabLevelsBtn.addEventListener('click', () => switchZukanTab('levels'));
  if (tabStoryBtn) tabStoryBtn.addEventListener('click', () => switchZukanTab('story'));
  if (tabClientsBtn) tabClientsBtn.addEventListener('click', () => switchZukanTab('clients'));

  function toggleFold(list, item) {
    const open = !item.classList.contains('is-open');
    list.querySelectorAll('.is-open').forEach((el) => {
      el.classList.remove('is-open');
      el.querySelector('[aria-expanded]').setAttribute('aria-expanded', 'false');
    });
    if (!open) return;
    item.classList.add('is-open');
    item.querySelector('[aria-expanded]').setAttribute('aria-expanded', 'true');
    item.scrollIntoView({ block: 'nearest' });
  }

  function renderLevelList() {
    renderZukanClaim();
    levelList.innerHTML = '';
    const pro = document.createElement('button');
    pro.type = 'button';
    pro.className = 'zukan-prologue-btn';
    pro.textContent = '重看序章';
    pro.addEventListener('click', () => {
      levelsOverlay.classList.remove('open');
      replayPrologue();
    });
    levelList.appendChild(pro);
    let lastChapter = -1;
    LEVELS.forEach((lvl, idx) => {
      if (lvl.chapter !== lastChapter) {
        lastChapter = lvl.chapter;
        const ch = lvl.chapter;
        const p = chapterProgress(ch);
        const h = document.createElement('div');
        h.className = 'chapter-heading';
        const t = document.createElement('span');
        t.textContent = lvl.chapterTitle;
        const prog = document.createElement('span');
        prog.className = 'chapter-prog';
        prog.textContent = `${p.done} / ${p.total}`;
        h.append(t, prog);
        if (chapterClaimable(ch)) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'claim-btn';
          b.textContent = `全卷結案・領取 +${CHAPTER_REWARD}`;
          b.addEventListener('click', () => claimChapters([ch]));
          h.appendChild(b);
        } else if (meta.chapterClaims.includes(ch)) {
          const d = document.createElement('span');
          d.className = 'chapter-claimed';
          d.textContent = '已領取';
          h.appendChild(d);
        }
        levelList.appendChild(h);
      }
      const cleared = clearedSet.has(lvl.id);
      const unlocked = isLevelUnlocked(idx);
      const yInfo = lvl.yokai ? YOKAI_BY_ID[lvl.yokai.id] : null;
      const btn = document.createElement('div');
      btn.className = `level-item${idx === currentLevelIdx ? ' current' : ''}${unlocked ? '' : ' locked'}`;
      const title = unlocked ? lvl.title : '？？？';
      const loreText = cleared ? lvl.lore : '完成此話以解鎖怪談檔案。';
      btn.innerHTML = `
        <button type="button" class="li-row" aria-expanded="false"${unlocked ? '' : ' disabled'}>
          <span class="li-pic">${unlocked && yInfo && yInfo.img ? `<img src="${yInfo.img}" alt="" loading="lazy" />` : ''}</span>
          <span class="li-name"><small>第${idx + 1}話</small><b>${title}</b></span>
          ${cleared ? `<i class="li-seal${meta.flawless.includes(lvl.id) ? ' gold' : ''}">封</i>` : ''}
        </button>
        ${unlocked ? `<div class="li-body"><p>${loreText}</p><button type="button" class="li-go">${cleared ? '重玩' : '接取'}</button></div>` : ''}
      `;
      if (unlocked) {
        btn.querySelector('.li-row').addEventListener('click', () => toggleFold(levelList, btn));
        btn.querySelector('.li-go').addEventListener('click', () => {
          levelsOverlay.classList.remove('open');
          enterStoryLevel(idx);
        });
      }
      levelList.appendChild(btn);
    });
  }

  openLevelsBtn.addEventListener('click', () => {
    activeZukanVol = 'all';
    renderYokaiGallery();
    renderLevelList();
    switchZukanTab('gallery');
    levelsOverlay.classList.add('open');
  });

  document.getElementById('zkScrim').addEventListener('click', () => yokaiDetailBox.classList.add('hidden'));
  closeLevelsBtn.addEventListener('click', () => levelsOverlay.classList.remove('open'));
  levelsOverlay.addEventListener('click', (e) => {
    if (e.target === levelsOverlay) levelsOverlay.classList.remove('open');
  });

  // =========================================================
  // Sumimaru Dynamic Eye Tracking, Mobile Gaze & Expressions
  // =========================================================
  let triggerSumimaruBlink = () => {};
  let setSumimaruMood = () => {};
  let setSumimaruGaze = () => {};
  function initSumimaruEyes() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const MAX_DX = 7.5;
    const MAX_DY = 2.2;
    const MOOD_CLASSES = ['mood-happy', 'mood-shock', 'mood-curious'];
    let pointerX = null;
    let pointerY = null;
    let lastPointerAt = 0;
    let idleTargetX = 0;
    let idleTargetY = 0;
    let idleGazeScreen = null;
    let nextIdleAt = performance.now() + 1800;
    const rigState = new WeakMap();
    const moodTimers = new WeakMap();

    function getMoodTargets(scope) {
      if (scope === 'home') {
        const el = homeCaseCat && homeCaseCat.querySelector('[data-sumimaru-rig]');
        return el ? [el] : [];
      }
      if (scope === 'board') {
        return Array.from(document.querySelectorAll('.sumimaru-board-eyes'));
      }
      return Array.from(document.querySelectorAll('[data-sumimaru-rig], .sumimaru-board-eyes'));
    }

    setSumimaruMood = (mood, durationMs = 900, scope = 'all') => {
      getMoodTargets(scope).forEach((el) => {
        const prev = moodTimers.get(el);
        if (prev) clearTimeout(prev);
        MOOD_CLASSES.forEach((cls) => el.classList.remove(cls));
        if (!mood) return;
        const cls = `mood-${mood}`;
        el.classList.add(cls);
        if (durationMs > 0) {
          const tid = setTimeout(() => {
            el.classList.remove(cls);
            moodTimers.delete(el);
          }, durationMs);
          moodTimers.set(el, tid);
        }
      });
    };

    window.addEventListener('pointermove', (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      lastPointerAt = performance.now();
    }, { passive: true });

    // 手遊點擊：不論滑鼠或觸控，點畫面任何地方墨丸都會看過去
    window.addEventListener('pointerdown', (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      lastPointerAt = performance.now();
    }, { passive: true });

    // 主頁舞台手指滑動逗貓＋輕撫頭頂瞇眼
    const homeStageEl = homeCaseCat && homeCaseCat.parentElement;
    if (homeStageEl) {
      let stageTeasing = false;
      let lastHeadPetAt = 0;
      homeStageEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, .home-record-pop')) return;
        stageTeasing = true;
        setSumimaruMood('curious', 1600, 'home');
      }, { passive: true });
      homeStageEl.addEventListener('pointermove', (e) => {
        if (!stageTeasing) return;
        const catRect = homeCaseCat.getBoundingClientRect();
        const inHead = e.clientX >= catRect.left && e.clientX <= catRect.right &&
          e.clientY >= catRect.top && e.clientY <= catRect.top + catRect.height * 0.48;
        if (inHead && performance.now() - lastHeadPetAt > 1100) {
          lastHeadPetAt = performance.now();
          setSumimaruMood('happy', 950, 'home');
        }
      }, { passive: true });
      const endTease = () => {
        if (!stageTeasing) return;
        stageTeasing = false;
      };
      window.addEventListener('pointerup', endTease, { passive: true });
      window.addEventListener('pointercancel', endTease, { passive: true });
    }

    let blinkTimer = null;
    function doBlink(allowDouble) {
      if (document.hidden) return;
      const slow = allowDouble && getCatBondInfo().lv >= 2 && Math.random() < 0.35;
      const targets = document.querySelectorAll('[data-sumimaru-rig], .sumimaru-board-eyes');
      targets.forEach((el) => {
        if (el.classList.contains('hidden')) return;
        if (el.classList.contains('mood-happy') || el.classList.contains('mood-shock') || el.classList.contains('mood-annoyed')) return;
        if (slow) el.classList.add('is-slow-blink');
        el.classList.add('is-blinking');
      });
      setTimeout(() => {
        document.querySelectorAll('.is-blinking, .is-slow-blink').forEach((el) => {
          el.classList.remove('is-blinking', 'is-slow-blink');
        });
        if (!slow && allowDouble && Math.random() < 0.18) {
          setTimeout(() => doBlink(false), 130);
        }
      }, slow ? 420 : 130);
    }

    function scheduleNextBlink() {
      clearTimeout(blinkTimer);
      const delay = 2600 + Math.random() * 3200;
      blinkTimer = setTimeout(() => {
        doBlink(true);
        scheduleNextBlink();
      }, delay);
    }

    triggerSumimaruBlink = () => {
      doBlink(false);
    };
    scheduleNextBlink();

    const idlePool = [
      [0, 0],
      [-0.55, -0.15],
      [0.6, -0.2],
      [0.45, 0.25],
      [-0.4, 0.2],
      [0, -0.3]
    ];
    const homeLandmarks = ['#homeGramophone', '#homeStartBtn', '.home-moon'];
    let forcedGaze = null;
    let forcedGazeUntil = 0;
    setSumimaruGaze = (pt, ms) => {
      forcedGaze = pt;
      forcedGazeUntil = performance.now() + ms;
    };

    function updatePupilsForElement(el, rect, usePointer, now) {
      let tx = idleTargetX;
      let ty = idleTargetY;
      const flippedRight = el.dataset.facing === 'right' ||
        (el.parentElement && el.parentElement.dataset.facing === 'right');
      const gazeX = usePointer ? pointerX : (idleGazeScreen ? idleGazeScreen.x : null);
      const gazeY = usePointer ? pointerY : (idleGazeScreen ? idleGazeScreen.y : null);
      if (gazeX !== null && gazeY !== null) {
        const eyeCx = rect.left + rect.width * (flippedRight ? 0.72 : 0.28);
        const eyeCy = rect.top + rect.height * 0.33;
        const vx = gazeX - eyeCx;
        const vy = gazeY - eyeCy;
        const norm = Math.hypot(vx, vy);
        const reach = Math.min(1, norm / 180);
        if (norm > 1) {
          tx = (vx / norm) * MAX_DX * reach;
          ty = (vy / norm) * MAX_DY * reach;
        } else {
          tx = 0;
          ty = 0;
        }
      }
      if (flippedRight) tx = -tx;

      let st = rigState.get(el);
      if (!st) {
        st = { x: 0, y: 0 };
        rigState.set(el, st);
      }
      st.x += (tx - st.x) * 0.3;
      st.y += (ty - st.y) * 0.3;
      const tStr = `translate(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px)`;
      if (st.str === tStr) return;
      st.str = tStr;
      const pupils = el.querySelectorAll('.sumi-pupil-g');
      for (let i = 0; i < pupils.length; i++) {
        pupils[i].style.transform = tStr;
      }
    }

    let eyesAt = 0;
    const rigBox = new WeakMap();
    let rigs = [];
    let rigsAt = -1e9;
    const allRigs = (now) => { // 換畫面才會多出新的墨丸，一秒找兩次就夠
      if (now - rigsAt > 500 || Array.prototype.some.call(rigs, (el) => !el.isConnected)) { rigsAt = now; rigs = document.querySelectorAll('[data-sumimaru-rig], .sumimaru-board-eyes'); }
      return rigs;
    };
    function tick(now) {
      // 眼珠一秒動 30 次就夠順，省下一半的位置量測
      if (!document.hidden && now - eyesAt >= 30) {
        eyesAt = now;
        const forced = forcedGaze && now < forcedGazeUntil;
        const usePointer = !forced && pointerX !== null && (now - lastPointerAt) < 2600;
        if (forced) {
          idleGazeScreen = forcedGaze;
        } else if (!usePointer && now >= nextIdleAt) {
          idleGazeScreen = null;
          if (homeScreen && !homeScreen.classList.contains('hidden') && Math.random() < 0.45) {
            const sel = homeLandmarks[Math.floor(Math.random() * homeLandmarks.length)];
            const lm = document.querySelector(sel);
            if (lm) {
              const lr = lm.getBoundingClientRect();
              if (lr.width > 0 && lr.height > 0) {
                idleGazeScreen = { x: lr.left + lr.width * 0.5, y: lr.top + lr.height * 0.5 };
              }
            }
          }
          if (!idleGazeScreen) {
            const pick = idlePool[Math.floor(Math.random() * idlePool.length)];
            idleTargetX = pick[0] * MAX_DX;
            idleTargetY = pick[1] * MAX_DY;
          }
          nextIdleAt = now + 2200 + Math.random() * 2300;
        }

        const targets = storyCovers() ? (storyPortrait.dataset.act ? [] : [storyPortrait]) : allRigs(now);
        targets.forEach((el) => {
          if (el.classList.contains('hidden') || el.classList.contains('pose-action')) return; // 換成別的姿勢時坐姿的眼珠看不見
          // 位置一秒量 6 次就夠：每次量都會逼瀏覽器重算動畫
          let box = rigBox.get(el);
          if (!box || now - box.at > 160) { box = { at: now, rect: el.getBoundingClientRect() }; rigBox.set(el, box); }
          const rect = box.rect;
          if (rect.width <= 0 || rect.height <= 0) return;
          updatePupilsForElement(el, rect, usePointer, now);
        });
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // =========================================================
  // Home Screen Sumimaru Roaming & High-Perch Jumping
  // =========================================================
  let triggerHomeCatPokeJump = () => {};
  let triggerHomeCatPokePose = () => false;
  let homeCatPerform = () => false;
  let homeCatEndHold = () => {};
  let homeCatBeckonTarget = () => null;
  let homeCatPet = () => false;
  let isHomeCatAsleep = () => false;
  let isHomeCatOnBottomOrLower = () => false;
  let attractHomeCatToTeaser = () => false;
  let homeCatFurnTap = () => false; // 點擺設：木魚叫牠來抓、暖桌叫牠鑽進去
  let homeCatTune = () => {}; // 點留聲機：牠跟著音樂晃頭
  let homeCatServe = () => false; // 把點心放上層板，墨丸走過去吃
  let homeCatGrip = () => null; // 牠正按住逗貓棒：回傳紙垂被按住的位置
  let homeCatKotaTap = () => false; // 牠在暖桌裡時點牠：探頭／出來
  let homeCatDepth = () => 0; // 最下面那層板比窗台那一區低多少
  function initHomeCatRoam() {
    if (!homeCaseCat) return;
    const stage = homeCaseCat.parentElement;
    if (!stage) return;
    const rig = homeCaseCat.querySelector('.sumimaru-rig');
    const poseLayers = Array.from(homeCaseCat.querySelectorAll('.sumi-pose-layer'));
    const perchLeftEl = document.getElementById('homePerchLeft');
    const perchRightEl = document.getElementById('homePerchRight');
    if (!rig || !poseLayers.length) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let currentPose = 'idle';
    /** soft：前後兩張接得上（坐下、起身），不用換姿勢那下彈一彈 */
    function setPose(pose, soft) {
      if (currentPose === pose) return;
      currentPose = pose;
      for (let i = 0; i < poseLayers.length; i++) {
        poseLayers[i].classList.toggle('active', poseLayers[i].dataset.pose === pose);
      }
      const isAction = pose !== 'idle';
      rig.classList.toggle('pose-action', isAction);
      rig.classList.remove('pose-pop');
      if (pose !== 'jump' && !soft) {
        void rig.offsetWidth;
        rig.classList.add('pose-pop');
      }
      homeCaseCat.classList.toggle('is-moving', isAction);
      homeCaseCat.classList.toggle('is-jumping', pose === 'jump');
      if (isAction) rig.classList.remove('is-blinking');
    }

    let x = 0;
    let y = 0;
    let dir = 1; // 1 = faces left, -1 = faces right
    let tilt = 0;
    let platform = 'ground'; // 'ground'（櫃頂）| 'left_perch' | 'right_perch' | SHELVES 的三層板

    let state = 'idle'; // 'idle' | 'stretch' | 'sleep' | 'crouch' | 'air' | 'land'
    let stateEndAt = performance.now() + 3800;
    let lastCozy = '';
    let pendingAction = null; // null | { type: 'arc', toX, toY, nextPlatform, apexExtra, dur }
    let arc = null;
    let walkTarget = null; // { toX, speed }
    let napNext = false; // 走到／跳到睡覺的位置後就躺下
    let napOnFurn = false; // 睡在家具上，醒來要先跳下來
    let lastNow = performance.now();
    let lastAt = ''; // 上一次寫進畫面的位置
    let bubbleSize = { key: '', w: 180, h: 48 };
    let lastBubble = ''; // 上一次擺泡泡時的狀態
    let afterLand = null; // 跳到定點後要做的事
    let offSpot = false; // 站在窗台上，但不在平常坐的位置
    let nextFurnAt = 0; // 下次自己去玩擺設最早的時間
    let hold = null; // 劇本動作：{ pose, ms, cls, onStart, onEnd, next, beckon }

    // 動畫在跑的時候量尺寸，瀏覽器會把整頁動畫重算一次；一秒量 8 次就夠
    let metrics = null;
    let metricsAt = 0;
    window.addEventListener('resize', () => { metrics = null; });
    function getMetrics() {
      const t = performance.now();
      if (!metrics || t - metricsAt > 120) { metrics = measure(); metricsAt = t; }
      return metrics;
    }
    function measure() {
      const sw = stage.clientWidth || 360;
      const cw = homeCaseCat.offsetWidth || 110;
      const maxX = Math.max(0, sw - cw);

      const ch = homeCaseCat.offsetHeight || 110;
      const pawPad = ch * (12 / 356);

      // Compute exact top surface Y (negative upward from floor y=0) & landing X
      let leftTopY = -66;
      let leftLandX = 0;
      const teaserOnShelf = meta.look.catFurn === 'furn_teaser'; // 左半邊擱著逗貓棒，墨丸坐右邊一點
      if (perchLeftEl && perchLeftEl.offsetHeight > 0) {
        leftTopY = -perchLeftEl.offsetHeight + pawPad;
        leftLandX = Math.max(0, Math.min(maxX, perchLeftEl.offsetLeft + perchLeftEl.offsetWidth * (teaserOnShelf ? 0.74 : 0.5) - cw * 0.5));
      }

      let rightTopY = -88;
      let rightLandX = maxX;
      if (perchRightEl && perchRightEl.offsetHeight > 0) {
        rightTopY = -perchRightEl.offsetHeight + pawPad;
        rightLandX = Math.max(0, Math.min(maxX, perchRightEl.offsetLeft + perchRightEl.offsetWidth * 0.5 - cw * 0.5));
      }

      return { shelf: {}, sh: stage.clientHeight || 210, sw, cw, maxX, ch, pawPad, leftTopY, leftLandX, rightTopY, rightLandX };
    }

    // 櫃子的三層板：墨丸站在板子上。spots＝停下來的位置（占寬度的比例），都挑沒有字的地方
    const SHELVES = {
      shelf_case: { el: document.getElementById('cabPlankCase'), spots: [0.6] },
      shelf_mode: { el: document.getElementById('cabPlankMode'), spots: [0.47, 0.88] },
      shelf_tabs: { el: document.getElementById('cabPlankTabs'), spots: [0.04, 0.33, 0.67, 0.96] }
    };
    const FLOORS = ['ground', 'shelf_case', 'shelf_mode', 'shelf_tabs']; // 由上到下

    function shelfY(key) {
      if (key === 'ground') return 0;
      const m = getMetrics();
      if (key in m.shelf) return m.shelf[key];
      const el = SHELVES[key] && SHELVES[key].el;
      const r = el ? el.getBoundingClientRect() : null;
      // 急件還沒開放時那一層不在
      return m.shelf[key] = !r || !r.height ? null : r.top - stage.getBoundingClientRect().bottom + 4 + m.pawPad;
    }
    function spotX(key, ratio) {
      const m = getMetrics();
      const spots = key === 'ground' ? [0.2, 0.37, 0.54] : SHELVES[key].spots;
      const q = ratio !== undefined ? ratio : spots[Math.floor(Math.random() * spots.length)];
      return Math.max(0, Math.min(m.maxX, m.sw * q - m.cw * 0.5));
    }
    /** 跳到上一層或下一層（沒有的那層跳過去） */
    function hopFloor(now, step) {
      const open = FLOORS.filter((k) => shelfY(k) !== null);
      const at = open.indexOf(platform);
      const to = open[at + step] || open[at - step];
      if (!to) return false;
      const toX = spotX(to);
      pendingAction = { type: 'arc', toX, toY: shelfY(to), nextPlatform: to, apexExtra: 40, dur: 0.56 };
      lastCozy = 'jump';
      leapReady(toX, 720);
      return true;
    }
    /** 轉身：坐著的時候先轉到面向 d 再做 then；不是坐著、已經面向那邊、圖還沒好就直接做。
        前 15 格側面到正面，翻面，後 15 格正面到側面；頭一路比身體先轉 */
    const TURN_MS = 500; // 30 格，手機每秒更新 60 次，一次剛好換一格
    const turnFrame = (ms) => Math.max(0, Math.min(29, Math.floor(ms / TURN_MS * 30)));
    let turning = null; // { to, then }
    let actSeen = 0;
    /** 轉身、坐下、起身演了多久。手機卡了一下就從上一格接著演，不要跳過中間那幾格 */
    function actClock(now) {
      const late = now - Math.max(actSeen, actNow.t0) - 34;
      actSeen = now;
      if (late > 0) actNow.t0 += late;
      return now - actNow.t0;
    }
    function turnThen(d, then) {
      if (d === dir || currentPose !== 'idle' || !actLoaded('turn')) { dir = d; then(performance.now()); return; }
      turning = { to: d, then };
      state = 'turn';
      setPose('act', true);
      startAct('turn', turnFrame);
    }
    /** 跳躍的逐格圖演到第 f 格；圖還沒好就用原本那張固定姿勢 */
    const LEAP = { aim: 0, wag: 5, up: 9, upLand: 23, down: 26, downLand: 40, rise: 44, peer: 48 }; // 每段從第幾格開始
    let leapF = 0;
    let crouchAt = 0;
    function leapPose(f, still) {
      if (!actLoaded('leap')) { setPose(still); return; }
      leapF = f;
      setPose('act', true);
      if (!actNow || actNow.name !== 'leap') startAct('leap', () => leapF);
      else drawAct(performance.now());
    }
    let landing = null; // 著地演哪幾格、多久
    const RISE_MS = 260; // 著地後再坐直
    /** 起跳前還剩 left 毫秒：往上的坐在腳跟上抬頭看、重心往後；往下的探頭看、前腳踩一踩；被嚇到的只來得及蹲 */
    function aimFrame(at, left) {
      const gone = Math.max(0, at - crouchAt);
      const down = Math.min(210, gone + left);
      const up = !pendingAction || pendingAction.toY < y - 20;
      if (gone < down) return up ? LEAP.aim + Math.min(4, Math.floor(gone / down * 5)) : LEAP.peer + Math.min(3, Math.floor(gone / down * 4));
      if (left < 70) return up ? LEAP.wag + 2 : LEAP.peer + 3;
      return (up ? LEAP.wag : LEAP.peer + 4) + Math.floor((gone - down) / 110) % 4;
    }
    /** 起跳前：轉過去，蹲一下 */
    function leapReady(toX, ms) {
      turnThen(toX >= x ? -1 : 1, (at) => {
        state = 'crouch';
        crouchAt = at;
        leapPose(0, 'crouch');
        stateEndAt = at + ms;
      });
    }
    function strollTo(toX) { turnThen(toX >= x ? -1 : 1, () => walkTo(toX)); }
    function walkTo(toX) {
      const legs = actLoaded('stroll'); // 圖還沒好就先坐著滑過去
      const rise = legs && currentPose === 'idle' && actLoaded('sitdown');
      walkTarget = { toX, speed: legs ? 46 : 68, legs, gone: 0 };
      if (legs) {
        // 走半輪的整數倍，停下來才剛好是坐下那張圖的第一格；差的一點點分攤到整段路
        walkTarget.dist = Math.max(1, Math.abs(toX - x));
        walkTarget.half = Math.max(1, Math.round(walkTarget.dist / walkLoop() * 2));
      }
      dir = toX >= x ? -1 : 1;
      state = 'walk';
      setPose(legs ? 'act' : 'idle', rise);
      if (rise) {
        walkTarget.rising = true;
        startAct('sitdown', (ms) => 23 - sitFrame(ms) + (walkTarget.half % 2) * 24);
      } else if (legs) startAct('stroll', walkFrame);
      else homeCaseCat.classList.add('is-walking');
    }
    /** 同一層換個位置；已經在最遠的點附近就回傳 false */
    function strollOnFloor() {
      const far = (platform === 'ground' ? [0.2, 0.37, 0.54] : SHELVES[platform].spots)
        .map((q) => spotX(platform, q)).filter((v) => Math.abs(v - x) > 30);
      if (!far.length) return false;
      strollTo(far[Math.floor(Math.random() * far.length)]);
      return true;
    }

    function startArcJump(toX, toY, nextPlatform, apexExtra, dur) {
      offSpot = false;
      arc = {
        startX: x,
        startY: y,
        endX: toX,
        endY: toY,
        ctrlY: Math.min(y, toY) - apexExtra,
        nextPlatform,
        up: toY < y - 20, // 往上竄還是往下撲
        startTime: performance.now(),
        dur
      };
      // 往下面的卡片跳：先收起對話，泡泡才不會蓋住按鈕
      if (homeCatBubble && toY > 0) homeCatBubble.classList.add('is-faded');
      dir = toX >= x ? -1 : 1;
      state = 'air';
      leapPose(arc.up ? LEAP.up : LEAP.down, 'jump');
    }

    // 照時段過日子：白天愛睡、傍晚伸懶腰，入夜後活潑少睡
    const CAT_DAY = {
      day: { sleep: 0.42, stretch: 0.1 },
      dusk: { sleep: 0.1, stretch: 0.28 },
      evening: { sleep: 0.05, stretch: 0.12 },
      late: { sleep: 0.04, stretch: 0.12 }
    };
    /** 趴在擺設頂面的位置；lift＝頂面高度占圖的比例 */
    function furnTop(lift) {
      const m = getMetrics();
      const sr = stage.getBoundingClientRect();
      const fr = homeCatFurniture.getBoundingClientRect();
      return {
        toX: Math.max(0, Math.min(m.maxX, fr.left + fr.width * 0.5 - sr.left - m.cw * 0.5)),
        toY: Math.min(0, fr.bottom - fr.height * lift - sr.bottom + m.pawPad)
      };
    }
    /** 睡覺的位置：擺了涼枕或暖桌就睡那裡，沒有就睡櫃頂左邊 */
    function goNap(now) {
      const furn = meta.look.catFurn;
      if (furn === 'furn_kotatsu' && Math.random() < 0.5 && enterKota()) return; // 一半睡桌上、一半鑽進去
      const lift = { furn_kappa: 0.5, furn_kotatsu: 0.6 }[furn];
      let toX = spotX('ground', 0.13);
      let toY = 0;
      napOnFurn = !!lift && homeCatFurniture.offsetWidth > 0;
      if (napOnFurn) ({ toX, toY } = furnTop(lift));
      lastCozy = 'sleep';
      if (!napOnFurn && platform === 'ground' && Math.abs(toX - x) < 12) {
        state = 'settle';
        setPose('crouch');
        stateEndAt = now + 420;
        return;
      }
      if (!napOnFurn && platform === 'ground') strollTo(toX);
      else {
        pendingAction = { type: 'arc', toX, toY, nextPlatform: 'ground', apexExtra: 44, dur: 0.56 };
        leapReady(toX, 480);
      }
      napNext = true;
    }

    // ---------- 逐格動作：跟劇情同一套圖，照時段挑，穿什麼就播什麼。
    // 撈紙蛾：進遊戲演一次，之後隔 MOTH_GAP 才會再演（開發者：別讓墨丸一直抓蛾）。
    // 劇情裡生氣、難過、被纏住的動作不要放首頁 ----------
    const MOTH_GAP = 180000;
    let mothAt = 0;
    const ACT_DAY = {
      day: ['doze', 'groom', 'lounge', 'nap', 'roll', 'stretch', 'sniff', 'moth'],
      dusk: ['stretch', 'sniff', 'groom', 'roll', 'moth', 'lounge', 'nap', 'doze'],
      evening: ['roll', 'groom', 'tune', 'stretch', 'lounge', 'sniff', 'nap', 'moth'],
      late: ['sniff', 'groom', 'roll', 'nap', 'tune', 'moth', 'stretch', 'lounge']
    };
    const ACT_MS = { moth: 5200, nap: 9000, groom: 6500, stretch: 4600, doze: 9400, roll: 6000, tune: 6700, lounge: 7000, sniff: 5400 };
    const ACT_TEST = new URLSearchParams(location.search).get('catact'); // 除錯：一直演這個動作（all＝輪流）
    const actLayer = homeCaseCat.querySelector('.sumi-act');
    const actReady = new Map(); // 圖的網址 → 可以播了沒
    let actBag = ['moth']; // 進遊戲後第一個自己做的動作一定是撈紙蛾
    let actFirst = true;
    let actNow = null; // { name, t0, f }
    const actSrc = (name) => `assets/sumi_home/${SUMI_OUTFITS.has(meta.look.catAcc) ? meta.look.catAcc : 'acc_none'}/${name}.webp?v=${{ moth: 2, stroll: 4, leap: 3, sitdown: 3, turn: 3 }[name] || 1}`;
    // 轉身、坐下、起身每秒要換 60 格：整張圖先在背景解好，用畫布一格一格畫。當背景圖用的話，手機要用時才解開，會頓一下。
    // 從檔案內容解，不要從 <img> 一格一格切：每切一份都會重解整張，畫面會凍住好幾秒
    const actPad = document.createElement('canvas');
    actPad.width = 320;
    actPad.height = 297;
    actPad.className = 'sumi-pad';
    actPad.hidden = true;
    if (actLayer) actLayer.appendChild(actPad);
    const actInk = actPad.getContext('2d');
    const actCut = { turn: null, sitdown: null }; // 各自 { src, im }，只留現在這套換裝的
    function drawCut(name, f) {
      const { cols } = window.KekkaiStoryCat.pose(name, 0);
      actInk.clearRect(0, 0, 320, 297);
      actInk.drawImage(actCut[name].im, (f % cols) * 320, Math.floor(f / cols) * 297, 320, 297, 0, 0, 320, 297);
    }
    async function cutAct(name, src) {
      const im = await createImageBitmap(await (await fetch(src)).blob());
      if (src !== actSrc(name)) { im.close(); return; } // 下載途中換了衣服
      const old = actCut[name];
      actCut[name] = { src, im };
      if (old && !(actNow && actNow.name === name)) old.im.close();
      if (actPad.hidden) drawCut(name, 0); // 先畫一次，第一次演才不用等
    }
    /** 圖還沒好就先去拿，這次不演（不要讓牠消失一下） */
    function actLoaded(name) {
      if (!window.KekkaiStoryCat || !actLayer) return false;
      const src = actSrc(name);
      if (!actReady.has(src)) {
        if (storyOverlay.classList.contains('open')) return false; // 劇情蓋著主頁，先不跟劇情的圖搶網路
        actReady.set(src, null);
        const im = new Image();
        im.src = src;
        (name in actCut ? cutAct(name, src).catch(() => im.decode()) : im.decode()).then(() => actReady.set(src, im), () => actReady.delete(src));
      }
      return !!actReady.get(src);
    }
    function actHold(name) {
      if (name === 'moth') return mothHold();
      return {
        pose: 'act', act: name, src: actSrc(name), ms: ACT_MS[name],
        onStart: () => {
          startAct(name);
        }
      };
    }
    /** 演一個動作。紙蛾會飛出身體外：先走到抽籤紙和擺設中間的空位 */
    function goAct(h, now) {
      const m = getMetrics();
      const f = homeCatFurniture;
      const room = f.offsetWidth > 0 ? f.offsetLeft - f.offsetWidth * 0.5 - m.cw : m.maxX; // 不要擋住擺設
      const toX = Math.max(m.sw * 0.13, Math.min(spotX('ground', 0.37), room));
      if (h.act === 'moth' && platform === 'ground' && Math.abs(toX - x) > 8) {
        clearHold();
        strollTo(toX);
        afterLand = h;
      } else if (h.act === 'moth' && platform !== 'ground') arcThen(toX, 0, 'ground', 44, 0.56, h); // 櫃子裡太擠，跳上櫃頂再玩
      else goHold(h, now);
    }

    // ---------- 紙蛾：從左邊、右邊或上面飛進來 → 墨丸看到、轉頭盯著 → 飛近了伸手撈 → 停在牠頭上或直接飛走，牠目送 ----------
    const MOTH_HAND = [[326, 78], [290, 58], [238, 42], [170, 40], [104, 52], [74, 72], [186, 40], [186, 22]]; // 每一格手伸到的地方（圖是 384×356）
    const MOTH_PLAY = [4, 4, 5, 5, 4, 3, 2, 1, 0, 0, 1, 2, 6, 7, 7, 6, 3, 4, 5, 4, 3, 2, 6, 7, 7];
    const MOTH_TEST = new URLSearchParams(location.search).get('moth'); // 除錯：left／right／top 指定從哪邊來
    let moth = null; // { el, x, y, vx, vy, t, phase, at, side, seen }，x、y 是 stage 裡的位置
    let mothSides = [];
    let mothPerch = Math.random() < 0.5; // 這次會不會停在頭上，輪流
    /** 圖上的一點換成 stage 裡的位置 */
    function mothSpot([u, v], k) {
      const { cw, ch, sh } = getMetrics();
      return { x: x + cw * (0.5 + (u / 384 - 0.5) * k * dir), y: sh + y - ch * (0.045 + (0.955 - v / 356) * k) };
    }
    function mothSteer(to, speed, turn, dt) {
      const dx = to.x - moth.x;
      const dy = to.y - moth.y;
      const d = Math.hypot(dx, dy) || 1;
      const go = Math.min(speed, d * 5);
      const k = Math.min(1, dt * turn);
      moth.vx += (dx / d * go - moth.vx) * k;
      moth.vy += (dy / d * go - moth.vy) * k;
      moth.x += moth.vx * dt;
      moth.y += moth.vy * dt;
      return d;
    }
    function mothIn() {
      if (moth) moth.el.remove();
      const { sw, sh } = getMetrics();
      if (!mothSides.length) mothSides = ['left', 'right', 'top'].sort(() => Math.random() - 0.5);
      const side = MOTH_TEST || mothSides.shift();
      const el = document.createElement('i');
      el.className = 'home-moth';
      stage.appendChild(el);
      const start = {
        left: { x: -30, y: sh * 0.42 },
        right: { x: sw + 30, y: sh * 0.42 },
        top: { x: sw * 0.62, y: -stage.getBoundingClientRect().top - 30 }
      }[side];
      moth = { el, ...start, vx: 0, vy: 0, t: 0, phase: 'in', at: 0, side, leg: 0 };
      mothPerch = !mothPerch;
    }
    function mothOut() {
      if (!moth || moth.phase === 'out') return;
      const { sw, sh } = getMetrics();
      moth.phase = 'out';
      moth.to = moth.side === 'right' ? { x: -60, y: sh * 0.2 } : { x: sw + 60, y: sh * 0.2 }; // 從另一邊離開
    }
    /** 每幀讓蛾飛一點；墨丸中途被叫走，蛾也會自己飛走，不會突然不見 */
    function mothFly(dt) {
      const { sw, sh, cw } = getMetrics();
      moth.t += dt;
      moth.at += dt;
      if (moth.phase === 'in') {
        // 先在半空繞一下，再飛到牠頭旁邊
        const near = mothSpot(MOTH_HAND[4], 1.1); // 臉的前面
        const to = moth.leg === 0 ? { x: Math.max(cw * 0.9, sw * 0.6), y: sh * 0.5 } : near;
        if (mothSteer(to, 135, 3, dt) < 26) moth.leg++;
      } else if (moth.phase === 'play') {
        const i = MOTH_PLAY[Math.min(MOTH_PLAY.length - 1, Math.floor((moth.at + 0.14) * 6))]; // 蛾比手快一點
        mothSteer(mothSpot(MOTH_HAND[i], moth.k), 420, 11, dt);
      } else if (moth.phase === 'perch') {
        mothSteer(mothSpot([112, 6], 0.84), 160, 9, dt);
      } else if (moth.phase === 'out') {
        mothSteer(moth.to, 170, 2.6, dt);
        if (moth.x < -45 || moth.x > sw + 45) { moth.el.remove(); moth = null; return; }
      }
      const rest = moth.phase === 'perch' && Math.hypot(moth.vx, moth.vy) < 14;
      const wing = rest ? (moth.t % 1.1 < 0.8 ? 2 : 1) : [0, 1, 2, 1][Math.floor(moth.t * 16) % 4];
      const wave = rest ? 0 : 1;
      const px = moth.x + Math.sin(moth.t * 4.7) * 5 * wave;
      const py = moth.y + Math.sin(moth.t * 8.3) * 6 * wave;
      moth.el.style.backgroundPosition = `${wing * 50}% 0`;
      moth.el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${Math.max(-26, Math.min(26, moth.vx * 0.16)).toFixed(1)}deg)`;
    }
    function mothHold() {
      const src = actSrc('moth');
      const h = { pose: 'idle', act: 'moth', src, ms: 40000 };
      let box = null;
      let frame = -1;
      h.onStart = () => {
        mothAt = performance.now();
        homeCatBubble.classList.add('is-faded');
        mothIn();
        box = stage.getBoundingClientRect();
        sheet();
      };
      const sheet = () => {
        const p = window.KekkaiStoryCat.pose('moth', 0);
        moth.k = p.k * 0.84; // 0.84：flow.css 的 .sumi-act
        actPad.hidden = true;
        actLayer.style.backgroundImage = `url("${src}")`;
        actLayer.style.backgroundSize = `${p.cols * 100}% ${Math.ceil(p.n / p.cols) * 100}%`;
        actLayer.style.setProperty('--act-k', p.k.toFixed(3));
      };
      h.onEnd = () => {
        mothOut();
        setSumimaruGaze(null, 0);
      };
      h.tick = (now) => {
        if (!moth) { hold.tick = null; stateEndAt = now; return; } // 飛走了：拿掉 tick，step 才會走到收尾那段
        const { cw } = getMetrics();
        if (hold.look) { // 正在轉過去看
          const ms = actClock(now);
          drawAct(now);
          if (ms >= TURN_MS / 2) dir = hold.look.to;
          if (ms < TURN_MS) return;
          hold.look = null;
          actNow = null;
          setPose('idle', true);
          sheet();
          frame = -1;
        }
        if (moth.phase !== 'play') {
          hold.pose = 'idle'; // 要改 hold：提醒那條路會複製一份 h
          if (moth.t > 0.7) { // 過一下才發現
            setSumimaruGaze({ x: box.left + moth.x, y: box.top + moth.y }, 260);
            const gap = moth.x - x - cw * 0.5;
            if ((moth.phase === 'out' || !moth.leg) && Math.abs(gap) > cw * 0.35) { // 轉過去看
              const to = gap > 0 ? -1 : 1;
              if (to !== dir && currentPose === 'idle' && actLoaded('turn')) {
                hold.look = { to };
                hold.pose = 'act';
                setPose('act', true);
                startAct('turn', turnFrame);
                return;
              }
              dir = to;
            }
            if (!moth.seen) {
              moth.seen = true;
              setSumimaruMood('curious', 2600, 'home');
              replayClass(homeCaseCat, 'tilt');
            }
          }
          if (moth.phase === 'in' && moth.leg > 1) {
            moth.phase = 'play';
            moth.at = 0;
          } else if (moth.phase === 'perch' && moth.at > 2.6) {
            replayClass(homeCaseCat, 'tilt'); // 甩甩頭
            mothOut();
          }
          return;
        }
        hold.pose = 'act';
        const n = Math.floor(moth.at * 6);
        if (n >= MOTH_PLAY.length) {
          moth.at = 0;
          if (mothPerch) {
            moth.phase = 'perch';
            setSumimaruMood('curious', 2600, 'home');
          } else mothOut();
          return;
        }
        if (MOTH_PLAY[n] === frame) return;
        frame = MOTH_PLAY[n];
        actLayer.style.backgroundPosition = `${(frame % 4) * 100 / 3}% ${Math.floor(frame / 4) * 100}%`;
      };
      return h;
    }
    const SIT_MS = 400; // 坐下、起身各多久；24 格，一次更新剛好換一格
    const sitFrame = (ms) => Math.max(0, Math.min(23, Math.floor(ms / SIT_MS * 24)));
    /** 四隻腳走完一輪前進多少。168.75：story_cat_more.py 的 STEP / STAND；0.84：flow.css 的 .sumi-act */
    function walkLoop() {
      return 168.75 * getMetrics().cw / 384 * window.KekkaiStoryCat.pose('stroll', 0).k * 0.84;
    }
    /** 走了多遠就演到哪一格，腳踩在地上才不會滑。第 8 格起步、第 8 格停，接得上坐下那張 */
    function walkFrame() {
      const { gone, dist, half } = walkTarget;
      return (8 + (half % 2) * 32 + Math.floor(Math.min(1, gone / dist) * half * 32 + 1e-6)) % 64;
    }
    /** at：自己決定第幾格（給它開始後幾毫秒）；沒給就照 story-cat.js 的時間表 */
    function startAct(name, at) {
      const p = window.KekkaiStoryCat.pose(name, 0);
      actNow = { name, t0: performance.now(), f: -1, at };
      const cut = !!actCut[name] && actCut[name].src === actSrc(name);
      if (name in actCut && !cut) cutAct(name, actSrc(name)).catch(() => {}); // 換過衣服又換回來：這次用整張圖，下次就備好了
      actPad.hidden = !cut;
      actLayer.style.backgroundImage = cut ? 'none' : `url("${actSrc(name)}")`;
      actLayer.style.backgroundSize = `${p.cols * 100}% ${Math.ceil(p.n / p.cols) * 100}%`;
      actLayer.style.setProperty('--act-k', p.k.toFixed(3));
      drawAct(actNow.t0);
    }
    function drawAct(now) {
      const p = window.KekkaiStoryCat.pose(actNow.name, Math.max(0, now - actNow.t0) / 1000);
      if (actNow.at) p.f = actNow.at(now - actNow.t0);
      if (p.f === actNow.f) return;
      actNow.f = p.f;
      if (!actPad.hidden) {
        drawCut(actNow.name, p.f);
        return;
      }
      const rows = Math.ceil(p.n / p.cols);
      actLayer.style.backgroundPosition = `${(p.f % p.cols) * 100 / (p.cols - 1)}% ${rows > 1 ? Math.floor(p.f / p.cols) * 100 / (rows - 1) : 0}%`;
    }
    /** 一輪演完才會重複 */
    function doAct(now) {
      if (!actBag.length) actBag = (ACT_TEST === 'all' ? Object.keys(ACT_MS) : ACT_MS[ACT_TEST] ? [ACT_TEST] : ACT_DAY[getCatCircadian()]).slice();
      if (actBag[0] === 'moth' && mothAt && now - mothAt < MOTH_GAP && !ACT_TEST) {
        actBag.shift(); // 才剛抓過，這輪跳過
        return false;
      }
      if (!actLoaded(actBag[0])) return false;
      lastCozy = actBag.shift();
      goAct(actHold(lastCozy), now);
      actFirst = false;
      return true;
    }
    setTimeout(() => ['stroll', 'sitdown', 'turn', 'leap', 'moth'].forEach(actLoaded), 2500); // 先備好，不搶開首頁的下載
    /** 點了留聲機：牠閉著眼跟著晃。音樂關著、正在忙或睡著就不理 */
    homeCatTune = () => {
      if (Audio.isMuted() || homeCoachActive() || !['idle', 'walk'].includes(state) || afterLand || platform === 'shelf_case') { actLoaded('tune'); return; }
      const go = (tries) => {
        if (state !== 'idle' && state !== 'walk') return;
        if (!actLoaded('tune')) { if (tries) setTimeout(() => go(tries - 1), 200); return; }
        clearHold();
        homeCatBubble.classList.add('is-faded'); // 唱片清單會開在旁邊，別疊在一起
        goHold({ ...actHold('tune'), face: -1 }, performance.now()); // 面向右邊的留聲機
      };
      go(8);
    };
    /** 伸懶腰：有逐格圖就播逐格的 */
    function doStretch(now) {
      lastCozy = 'stretch';
      if (actLoaded('stretch')) { goHold(actHold('stretch'), now); return; }
      state = 'stretch';
      setPose('stretch');
      stateEndAt = now + 2300 + Math.random() * 600;
    }

    function pickNextAction(now) {
      const habit = CAT_DAY[getCatCircadian()];
      const m = getMetrics();
      // 教學請玩家點牠的時候，坐好招手，不去閒晃或睡覺
      if (m.maxX < 24 || homeCaseCat.classList.contains('coach-call')) {
        state = 'idle';
        setPose('idle');
        stateEndAt = now + 2200;
        return;
      }

      if (isCatDozing) {
        goNap(now);
        return;
      }

      // 委託書那層不久留，別擋著主按鈕
      if (platform !== 'shelf_case' && (ACT_TEST || actFirst || Math.random() < 0.3) && !homeCoachActive() && doAct(now)) return;

      if ((FURN_FAST || (now >= nextFurnAt && Math.random() < (getCatCircadian() === 'day' ? 0.16 : 0.3))) && !homeCoachActive()) {
        if (scratchMokugyo() || enterKota() || restOnKappa()) return;
      }

      if (SHELVES[platform]) {
        const r = Math.random();
        // 委託書那層不久留也不睡，別擋著主按鈕
        if (platform !== 'shelf_case') {
          if (r < habit.sleep && lastCozy !== 'sleep') {
            goNap(now);
            return;
          }
          if (r < habit.sleep + habit.stretch && lastCozy !== 'stretch') {
            doStretch(now);
            return;
          }
          if (r < 0.65 && strollOnFloor()) return;
        }
        hopFloor(now, Math.random() < 0.6 ? -1 : 1);
        return;
      }

      if (platform === 'left_perch' || platform === 'right_perch') {
        const r = Math.random();
        if (r < habit.sleep && lastCozy !== 'sleep') {
          goNap(now);
          return;
        }
        if (r < habit.sleep + habit.stretch && lastCozy !== 'stretch') {
          doStretch(now);
          return;
        }
        lastCozy = 'jump';
        // Leap down gracefully from the high bookshelf to the ground
        const dropX = m.maxX * (0.24 + Math.random() * 0.48);
        pendingAction = {
          type: 'arc',
          toX: dropX,
          toY: 0,
          nextPlatform: 'ground',
          apexExtra: 34,
          dur: 0.56
        };
        leapReady(dropX, 720);
        return;
      }

      // On ground: occasional stretch, cozy nap (more often in rainy Ch.2), or leap up onto a bookshelf
      const nextLvl = LEVELS.find((l) => !clearedSet.has(l.id));
      const isRainyCh = !!(nextLvl && nextLvl.chapter === 2);
      const r = Math.random();
      const napAt = habit.stretch + habit.sleep + (isRainyCh ? 0.06 : 0);
      if (r < habit.stretch && lastCozy !== 'stretch') {
        doStretch(now);
      } else if (r < napAt && lastCozy !== 'sleep') {
        goNap(now);
      } else if (r < 0.62 && strollOnFloor()) {
        // 在櫃頂散步
      } else if (r < 0.84) {
        hopFloor(now, 1);
      } else {
        lastCozy = 'jump';
        const goRight = r < 0.92;
        const perchX = goRight ? m.rightLandX : m.leftLandX;
        const perchY = goRight ? m.rightTopY : m.leftTopY;
        const nextP = goRight ? 'right_perch' : 'left_perch';
        pendingAction = {
          type: 'arc',
          toX: perchX,
          toY: perchY,
          nextPlatform: nextP,
          apexExtra: 44,
          dur: 0.56
        };
        leapReady(perchX, 720);
      }
    }

    function clearHold() {
      const h = hold;
      hold = null;
      turning = null;
      actNow = null;
      afterLand = null;
      walkTarget = null;
      napNext = false;
      homeCaseCat.classList.remove('is-walking');
      if (h && h.cls) homeCaseCat.classList.remove(h.cls);
      if (h && h.onEnd) h.onEnd();
    }
    /** h.face：要面向哪邊才開始（1 左、-1 右） */
    function goHold(h, now) {
      if (h.face && h.face !== dir) {
        if (currentPose === 'crouch') setPose('idle'); // 剛跳上來
        afterLand = h; // 轉身的時候也算正要去玩，提醒和搭話才會等
        turnThen(h.face, (at) => { afterLand = null; goHold(h, at); });
        return;
      }
      hold = h;
      if (h.cls !== 'is-petted') wakeHomeCat(false); // 做動作時醒著
      state = 'hold';
      setPose(h.pose || 'idle');
      if (h.cls) homeCaseCat.classList.add(h.cls);
      if (h.onStart) h.onStart();
      stateEndAt = now + h.ms;
    }
    function arcThen(toX, toY, nextPlatform, apexExtra, dur, then, aim = 720) { // 預設先瞄準，連跳和趕著吃飯才用 340
      clearHold();
      pendingAction = { type: 'arc', toX, toY, nextPlatform, apexExtra, dur };
      afterLand = then || null;
      leapReady(toX, aim);
    }
    function stageXOf(el, cw) {
      const sr = stage.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return r.left + r.width * 0.5 - sr.left - cw * 0.5;
    }

    homeCatPerform = (kind, opts = {}) => {
      if (kind === 'talk' && moth) return false; // 蛾還在飛：玩完再開口
      if (hold && hold.act) homeCatEndHold(); // 自己在玩的時候有正事就先停
      if (['air', 'turn', 'crouch', 'land'].includes(state)) return false;
      if (homeScreen.classList.contains('hidden')) return false;
      if ([hold, afterLand].some((h) => h && (h.furnLeft !== undefined || h.meal))) return false; // 正在玩擺設，提醒跟搭話等一下
      const m = getMetrics();
      const clampX = (v) => Math.max(0, Math.min(m.maxX, v));
      if (kind === 'hop') {
        // 一次就過：跳起來兩下
        const gx = clampX(platform === 'ground' ? x : m.maxX * 0.35);
        arcThen(gx, 0, 'ground', 62, 0.48, {
          pose: 'idle',
          ms: 140,
          onStart: () => { setSumimaruMood('happy', 1800, 'home'); triggerHaptic(10); },
          next: () => arcThen(clampX(gx + (dir === 1 ? -18 : 18)), 0, 'ground', 46, 0.4, { pose: 'idle', ms: 900, next: opts.next }, 340)
        });
        return true;
      }
      if (kind === 'talk') {
        // 有話要說：先跳到櫃頂左邊（泡泡放右邊牆面，不蓋按鈕、妖怪和籤），睡著就醒
        if (state === 'hold') return false;
        const h = { pose: 'idle', ms: opts.ms, cls: 'is-talking', onStart: opts.say };
        if (platform !== 'ground' || x > m.sw * 0.12) arcThen(spotX('ground', 0.13), 0, 'ground', 52, 0.64, h);
        else { clearHold(); pendingAction = null; goHold(h, performance.now()); }
        return true;
      }
      if (kind === 'snack') {
        // 凌晨：正在偷吃，被看到就僵住，然後裝沒事
        if (document.readyState !== 'complete') return false; // 等畫面載完再演，不然玩家看不到
        EGG_NOW.delete('snack');
        clearHold();
        pendingAction = null;
        platform = 'ground';
        x = clampX(m.maxX * 0.46);
        y = 0;
        dir = 1;
        const food = document.createElement('img');
        food.className = 'egg-snack';
        food.src = 'assets/sumi_icons/dango.png';
        food.alt = '';
        homeCaseCat.appendChild(food);
        if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null, giftDate: '' };
        meta.cat.snackSeen = getTodayKey();
        saveMeta();
        goHold({
          pose: 'crouch',
          ms: 2800,
          cls: 'is-snacking',
          onEnd: () => { if (state !== 'hold') return; setTimeout(() => { if (!homeCaseCat.classList.contains('is-caught')) food.remove(); }, 60); },
          next: () => goHold({
            pose: 'idle',
            ms: 3000,
            cls: 'is-caught',
            onStart: () => { setSumimaruMood('shock', 3000, 'home'); setSumimaruGaze(null, 0); if (Audio.playMew) Audio.playMew('head'); },
            onEnd: () => food.remove(),
            next: () => {
              showHomeCatLine('「……這是在試毒。」');
              if (opts.next) opts.next();
            }
          }, performance.now())
        }, performance.now());
        return true;
      }
      if (kind === 'come') {
        // 卡很久才解開：跑到正中間（離你最近）蹭一蹭、呼嚕
        arcThen(clampX(m.maxX * 0.5), 0, 'ground', 36, 0.5, {
          pose: 'idle',
          ms: 2600,
          cls: 'is-rubbing',
          onStart: () => {
            setSumimaruMood('happy', 2600, 'home');
                triggerHaptic([8, 70, 8, 70, 8, 70, 8]);
          },
          next: opts.next
        });
        return true;
      }
      if (kind === 'moon') {
        // 新妖怪：跑到月亮窗下抬頭看下一隻的剪影
        const moon = stage.querySelector('.home-moon');
        if (!moon) return false;
        const mr = moon.getBoundingClientRect();
        arcThen(clampX(stageXOf(moon, m.cw)), 0, 'ground', 40, 0.5, {
          pose: 'idle',
          ms: 3200,
          cls: 'is-gazing',
          onStart: () => {
            setSumimaruMood('curious', 3200, 'home');
            setSumimaruGaze({ x: mr.left + mr.width * 0.5, y: mr.top + mr.height * 0.4 }, 3200);
          },
          next: opts.next
        });
        return true;
      }
      if (kind === 'point' && opts.el) {
        if (isHomeCatAsleep()) return false;
        if (actFirst && platform === 'ground' && state !== 'hold') {
          // 剛進首頁：先玩一次紙蛾再去提醒，不然一坐就是十幾秒，玩家看不到牠玩
          actFirst = false;
          actBag = [];
          actLoaded('moth');
          clearHold();
          pendingAction = null;
          const remind = () => homeCatPerform('point', opts);
          goHold({ pose: 'idle', ms: 2600, next: () => (actLoaded('moth') ? goAct({ ...actHold('moth'), next: remind }, performance.now()) : remind()) }, performance.now());
          return true;
        }
        // 提醒：跳到那個按鈕／卡片上（坐在前面甩尾巴），點牠直接帶過去
        const el = opts.el;
        const er = el.getBoundingClientRect();
        const lowerKey = el === homeDailyBtn ? 'shelf_mode' : 'shelf_tabs';
        const toY = shelfY(lowerKey);
        if (toY === null) return false;
        // 急件：趴在今天那隻妖怪前面；抽屜：坐在圖示右邊的空位
        const ratio = el === homeDailyBtn ? SHELVES.shelf_mode.spots[0]
          : (er.right + 2 - stage.getBoundingClientRect().left) / m.sw;
        const pos = { toX: spotX(lowerKey, ratio), toY };
        const ms = opts.ms || 16000;
        const onTap = () => homeCatEndHold();
        arcThen(pos.toX, pos.toY, lowerKey, 52, 0.64, {
          pose: 'idle',
          ms,
          cls: opts.lie ? 'is-beckon-lie' : 'is-beckon',
          beckon: el,
          onStart: () => {
            wakeHomeCat(false);
            el.classList.add('cat-point');
            el.addEventListener('click', onTap, { once: true });
            setSumimaruGaze({ x: er.left + er.width * 0.5, y: er.top + er.height * 0.35 }, ms);
          },
          onEnd: () => {
            el.classList.remove('cat-point');
            el.removeEventListener('click', onTap);
            setSumimaruGaze(null, 0);
          },
          next: opts.next
        });
        return true;
      }
      return false;
    };
    homeCatEndHold = () => {
      if (afterLand) afterLand = null;
      if (state !== 'hold') return;
      clearHold();
      state = 'idle';
      setPose('idle');
      stateEndAt = performance.now() + 3000;
    };
    homeCatBeckonTarget = () => (state === 'hold' && hold && hold.beckon) || null;

    // 滑動撫摸：start 停下來讓你摸（睡著就繼續睡）、settle 舒服到縮成一團、end 放手
    homeCatPet = (phase) => {
      const now = performance.now();
      if (phase === 'start') {
        if (hold && hold.kota) return false; // 在暖桌裡摸不到
        if (['air', 'turn', 'crouch', 'land'].includes(state)) return false;
        const asleep = state === 'sleep' || state === 'settle';
        pendingAction = null;
        clearHold();
        goHold({ pose: asleep ? 'sleep' : 'idle', ms: 600000, cls: 'is-petted' }, now);
        return true;
      }
      if (!(state === 'hold' && hold && hold.cls === 'is-petted')) return false;
      if (phase === 'settle') {
        hold.pose = 'sleep';
        setPose('sleep');
        return true;
      }
      if (phase === 'end') {
        const wasSleep = hold.pose === 'sleep';
        clearHold();
        if (wasSleep) {
          state = 'sleep';
          setPose('sleep');
          stateEndAt = now + 7000 + Math.random() * 4000;
        } else {
          state = 'idle';
          setPose('idle');
          stateEndAt = now + 2500 + Math.random() * 2000;
        }
        return true;
      }
      return false;
    };

    // 戳擊：換成指定姿勢一小段時間再回到待機（所有裝扮都有 crouch／stretch 圖）
    let pokePose = 'crouch';
    triggerHomeCatPokePose = (pose, ms) => {
      if (['air', 'turn', 'crouch', 'land'].includes(state)) return false;
      clearHold();
      pendingAction = null;
      pokePose = pose;
      state = 'poked';
      setPose(pose);
      stateEndAt = performance.now() + ms;
      return true;
    };
    isHomeCatAsleep = () => state === 'sleep' || state === 'settle';
    isHomeCatOnBottomOrLower = () => !!SHELVES[platform];

    // ---------- 擺設互動：木魚、暖桌 ----------
    const FURN_FAST = new URLSearchParams(location.search).has('furnact'); // 除錯：一直去玩擺設
    function furnFree(id) {
      return meta.look.catFurn === id && homeCatFurniture.offsetWidth > 0 && !furnDrag.active && !isCatAway
        && !homeScreen.classList.contains('hidden')
        && !['air', 'turn', 'crouch', 'land', 'sleep', 'settle'].includes(state)
        && !(napOnFurn && y < -2)
        && !homeCatBubble.matches('.has-replies:not(.is-faded):not(.hidden)') // 正在等玩家回答
        && !(hold && (hold.kota || hold.meal || hold.cls === 'is-petted' || hold.cls === 'is-scratching'));
    }
    /** 走過去（同一層）或跳過去，到了再做 h */
    function goBeside(toX, toY, nextPlatform, h) {
      if (platform === 'ground' && nextPlatform === 'ground') {
        clearHold();
        pendingAction = null;
        if (Math.abs(toX - x) < 8) { x = toX; goHold(h, performance.now()); return; }
        strollTo(toX);
        afterLand = h;
      } else {
        arcThen(toX, toY, nextPlatform, 44, 0.54, h);
      }
    }
    function replayClass(el, cls) {
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }

    // 木魚：站起來，兩隻前腳輪流抓。一下 220 毫秒，四下一輪，抓三輪
    const CLAW = { wait: 360, tap: 220, taps: 4, rest: 240, rounds: 3 };
    CLAW.round = CLAW.tap * CLAW.taps + CLAW.rest;
    function clawFrame(ms) {
      const t = ms - CLAW.wait;
      const u = t < 0 || t >= CLAW.round * CLAW.rounds ? 0 : (t % CLAW.round) / (CLAW.tap * 2);
      return u * 2 >= CLAW.taps ? 0 : Math.floor((u % 1) * 12); // 兩下（左、右）剛好 12 格
    }
    function scratchMokugyo(called, tries = 8) {
      if (!furnFree('furn_mokugyo')) return false;
      if (!actLoaded('claw')) {
        if (called && tries) setTimeout(() => scratchMokugyo(true, tries - 1), 200);
        return !!called;
      }
      const m = getMetrics();
      const kx = homeCatFurniture.offsetLeft; // CSS 有 translateX(-50%)，所以這就是中心
      const reach = homeCatFurniture.offsetWidth * 0.36;
      const surf = getFurnPos('furn_mokugyo').surface;
      const onPerch = surf === 'left_perch' || surf === 'right_perch';
      // 平常站左邊；左邊沒位置才站右邊。手伸到圖的 86% 那裡
      const leftX = kx - reach - m.cw * 0.86;
      const fromLeft = leftX >= -4;
      const toX = Math.max(0, Math.min(m.maxX, fromLeft ? leftX : kx + reach - m.cw * 0.14));
      const toY = onPerch ? (surf === 'left_perch' ? m.leftTopY : m.rightTopY) : 0;
      let timers = [];
      const tap = () => {
        if (!document.querySelector('.overlay.open')) Audio.playKnock(!called);
        replayClass(homeCatFurniture, 'is-knocked');
      };
      nextFurnAt = performance.now() + 40000;
      goBeside(toX, toY, onPerch ? surf : 'ground', {
        face: fromLeft ? -1 : 1,
        pose: 'act', // 不寫 act：有寫的會被急件提醒打斷
        ms: CLAW.wait + CLAW.round * CLAW.rounds,
        cls: 'is-scratching',
        furnLeft: kx,
        onStart: () => {
          homeCatBubble.classList.add('is-faded'); // 別擋住木魚
          offSpot = onPerch;
          startAct('claw', clawFrame);
          for (let g = 0; g < CLAW.rounds; g++) for (let i = 0; i < CLAW.taps; i++) timers.push(setTimeout(tap, CLAW.wait + g * CLAW.round + i * CLAW.tap + 50));
        },
        onEnd: () => {
          timers.forEach(clearTimeout);
          timers = [];
        },
        next: () => {
          if (!called) return;
          const pool = HOME_CAT_LINES.furn.furn_mokugyo;
          showHomeCatLine(pool[Math.floor(Math.random() * pool.length)]);
        }
      });
      return true;
    }

    // 涼枕：跳上去趴好、把下巴擱著；叫牠來的才講話，白天會順便睡著
    function restOnKappa(called) {
      if (!furnFree('furn_kappa')) return false;
      const { toX, toY } = furnTop(0.5);
      const furnLeft = homeCatFurniture.offsetLeft;
      nextFurnAt = performance.now() + 60000;
      homeCatBubble.classList.add('is-faded');
      arcThen(toX, toY, 'ground', 44, 0.56, {
        pose: 'crouch',
        ms: 600,
        furnLeft,
        onStart: () => { napOnFurn = true; },
        next: () => goHold({
          pose: 'sleep',
          ms: 5200,
          furnLeft,
          onStart: () => {
            if (!called) return;
            const pool = HOME_CAT_LINES.furn.furn_kappa;
            showHomeCatLine(pool[Math.floor(Math.random() * pool.length)]);
          },
          next: () => {
            if (getCatCircadian() !== 'day') return;
            state = 'sleep';
            setPose('sleep');
            stateEndAt = performance.now() + 12000;
          }
        }, performance.now())
      });
      return true;
    }

    // 點心：放在層板上，墨丸走過去吃完才講話。中途被打斷，忙完會回來吃剩的
    const meals = []; // { id, done, bites, dish }
    let mealCheckAt = 0;
    homeCatServe = (id, done) => {
      if (meals.length >= 3) meals.pop();
      meals.push({ id, done, bites: 0, dish: null });
      return true;
    };
    function tryMeal(now) {
      const meal = meals[0];
      if (!meal || isCatAway || now < mealCheckAt || document.querySelector('.overlay.open')) return;
      mealCheckAt = now + 200;
      if (['air', 'turn', 'crouch', 'land'].includes(state) || afterLand || furnDrag.active) return;
      if (hold) {
        if (hold.kota) {
          if (hold.kota.phase === 'tails') { hold.kota.leaving = true; kotaPhase(hold.kota, 'peek'); }
          return;
        }
        if (hold.meal || hold.furnLeft !== undefined || hold.cls === 'is-petted') return;
      }
      const m = getMetrics();
      const size = m.cw * 0.34;
      if (!meal.dish) {
        // 挑一個不會被擺設擋住的位置
        const f = homeCatFurniture;
        const blocked = (v) => f.offsetWidth > 0 && meta.look.catFurn !== 'furn_teaser'
          && v < f.offsetLeft + f.offsetWidth * 0.5 && v + m.cw * 0.9 + size > f.offsetLeft - f.offsetWidth * 0.5;
        const spots = [0.18, 0.37, 0.54].map((q) => spotX('ground', q));
        meal.toX = spots.find((v) => !blocked(v)) ?? spots[0];
        meal.dish = document.createElement('img');
        meal.dish.className = 'cat-dish';
        meal.dish.src = `assets/sumi_icons/${meal.id}.png`;
        meal.dish.alt = '';
        meal.dish.style.width = `${size.toFixed(1)}px`;
        meal.dish.style.left = `${(meal.toX + m.cw * 0.86).toFixed(1)}px`;
        stage.appendChild(meal.dish);
      }
      homeCatBubble.classList.add('is-faded');
      const h = {
        face: -1, // 盤子在右邊
        pose: 'crouch',
        ms: 600000,
        cls: 'is-eating',
        meal,
        onStart: () => {
          meal.t0 = performance.now() - meal.bites * 750;
        },
        tick: (at) => {
          const n = Math.floor((at - meal.t0) / 750);
          if (n > meal.bites && meal.bites < 3) {
            meal.bites++;
            if (meal.id === 'catnip') replayClass(meal.dish, 'is-nudged'); // 香包不能吃，用鼻子拱
            else meal.dish.style.setProperty('--eaten', `${meal.bites * 34}%`);
            triggerHaptic(6);
          } else if (n > 3) {
            meal.dish.remove();
            meals.shift();
            homeCatEndHold();
            meal.done();
          }
        }
      };
      if (platform === 'ground' && y > -2) goBeside(meal.toX, 0, 'ground', h);
      else arcThen(meal.toX, 0, 'ground', 44, 0.56, h, 340);
    }

    // 暖桌：從側邊鑽進去，只露兩條尾巴；點一下探頭，再點一下出來。
    // 墨丸排在暖桌後面，被子邊線（L）以內的部分用 clip-path 切掉，所以每套裝扮都能用
    function kotaX(k, p) { // p＝露在被子外面的比例
      const cw = getMetrics().cw;
      return k.side < 0 ? k.L - p * cw : k.L - (1 - p) * cw;
    }
    function kotaCut(prop, p) {
      ['--kota-back', '--kota-front'].forEach((v) => homeCaseCat.style.removeProperty(v));
      if (prop) homeCaseCat.style.setProperty(prop, `${((1 - p) * 100).toFixed(1)}%`);
    }
    function kotaPhase(k, phase) {
      k.phase = phase;
      k.t0 = performance.now();
      homeCaseCat.dataset.kota = phase;
      if (phase === 'tails') {
        const cw = getMetrics().cw;
        const base = k.kx + k.side * k.kw * 0.4;
        dir = k.side;
        x = k.side < 0 ? base - cw * 0.245 : base - cw * 0.755;
        kotaCut(null);
      } else if (phase === 'peek') {
        dir = -k.side;
      }
      if (phase !== 'tails') replayClass(homeCatFurniture, 'is-rustle');
    }
    function enterKota() {
      if (!furnFree('furn_kotatsu')) return false;
      const m = getMetrics();
      const kx = homeCatFurniture.offsetLeft;
      const kw = homeCatFurniture.offsetWidth;
      const side = kx - kw * 0.36 - m.cw * 0.97 >= -6 ? -1 : 1;
      const k = { kx, kw, side, L: kx + side * kw * 0.36, phase: '', t0: 0 };
      const day = getCatCircadian() === 'day';
      const stay = (day ? 18000 : 10000) + Math.random() * (day ? 10000 : 5000);
      nextFurnAt = performance.now() + 60000;
      goBeside(kotaX(k, 0.97), 0, 'ground', {
        face: side,
        pose: 'crouch',
        ms: 600000,
        cls: 'is-kota',
        furnLeft: kx,
        kota: k,
        onStart: () => {
          homeCatBubble.classList.add('is-faded');
          k.until = performance.now() + stay;
          kotaPhase(k, 'in');
        },
        onEnd: () => {
          delete homeCaseCat.dataset.kota;
          kotaCut(null);
        },
        tick: (now) => {
          const t = now - k.t0;
          if (k.phase === 'in') {
            const p = 0.97 - 0.93 * Math.min(1, t / 620);
            x = kotaX(k, p);
            kotaCut('--kota-back', p);
            if (t > 900) kotaPhase(k, 'tails');
          } else if (k.phase === 'tails') {
            if (now > k.until) { k.leaving = true; kotaPhase(k, 'peek'); }
          } else if (k.phase === 'peek') {
            const stayMs = k.leaving ? 900 : 3200;
            const p = 0.5 * Math.max(0, Math.min(1, t / 260, (stayMs + 260 - t) / 260));
            x = kotaX(k, k.leaving && t > 260 ? 0.5 : p);
            kotaCut('--kota-front', k.leaving && t > 260 ? 0.5 : p);
            if (t > stayMs && k.leaving) leaveKota();
            else if (t > stayMs + 260) kotaPhase(k, 'tails');
          }
        }
      });
      return true;
    }
    /** 從暖桌跳出來，落在旁邊 */
    function leaveKota() {
      const k = hold.kota;
      const m = getMetrics();
      x = kotaX(k, 0.5);
      const toX = Math.max(0, Math.min(m.maxX, kotaX(k, 1.12)));
      clearHold();
      replayClass(homeCatFurniture, 'is-rustle');
      startArcJump(toX, 0, 'ground', 24, 0.42);
    }
    homeCatKotaTap = () => {
      if (!(state === 'hold' && hold && hold.kota)) return false;
      const k = hold.kota;
      if (k.phase === 'tails') {
        kotaPhase(k, 'peek');
        k.until = Math.max(k.until, performance.now() + 7000);
        if (Audio.playMew) Audio.playMew('head');
        triggerHaptic(8);
        const pool = HOME_CAT_LINES.furn.furn_kotatsu;
        showHomeCatLine(pool[Math.floor(Math.random() * pool.length)]);
      } else if (k.phase === 'peek' && performance.now() - k.t0 > 300) {
        if (Audio.playMew) Audio.playMew('tail');
        leaveKota();
      }
      return true;
    };

    let knockTaps = [];
    let callTimer = null;
    /** 正在跳的話等落地再去 */
    function callToFurn(go, tries = 4) {
      clearTimeout(callTimer);
      if (go() || tries <= 0 || !['air', 'turn', 'crouch', 'land'].includes(state)) return;
      callTimer = setTimeout(() => callToFurn(go, tries - 1), 250);
    }
    homeCatFurnTap = (id) => {
      if (id === 'furn_mokugyo') {
        const now = performance.now();
        Audio.playKnock();
        triggerHaptic(8);
        replayClass(homeCatFurniture, 'is-knocked');
        knockTaps = knockTaps.filter((t) => now - t < 3000).concat(now);
        // 睡著時敲一下吵不醒，連敲三下才醒
        if (isHomeCatAsleep() && knockTaps.length >= 3) { state = 'idle'; setPose('idle'); }
        callToFurn(() => scratchMokugyo(true));
        return true;
      }
      if (id === 'furn_kotatsu') {
        if (homeCatKotaTap()) return true;
        if (isHomeCatAsleep()) return false;
        callToFurn(enterKota);
        Audio.playHint();
        replayClass(homeCatFurniture, 'is-rustle');
        return true;
      }
      if (id === 'furn_kappa') {
        Audio.playHint();
        replayClass(homeCatFurniture, 'is-active-furn');
        if (!isHomeCatAsleep()) callToFurn(() => restOnKappa(true));
        return true;
      }
      return false;
    };

    homeCatDepth = () => Math.max(0, ...Object.keys(SHELVES).map((k) => shelfY(k) || 0));
    let lastTeaserPounceAt = 0;
    homeCatGrip = () => (state === 'hold' && hold && hold.grip) || null;
    /** 落地時紙垂還在腳邊，就用前掌按住一秒 */
    function gripTeaser() {
      const near = () => {
        const m = getMetrics();
        const fr = homeCatFurniture.getBoundingClientRect();
        const sr = stage.getBoundingClientRect();
        const tipX = fr.left + fr.width * 0.76 - sr.left;
        const tipBottom = sr.bottom - (fr.top + fr.height * 0.72);
        return { m, tipX, ok: furnDrag.active && Math.abs(tipX - x - m.cw * 0.5) < 85 && Math.abs(tipBottom + y - 30) < 85 };
      };
      const h = {
        pose: 'crouch',
        ms: 1100,
        cls: 'is-gripping',
        when: () => near().ok,
        onStart: () => {
          const { m, tipX } = near();
          dir = tipX >= x + m.cw * 0.5 ? -1 : 1;
          h.grip = { t0: performance.now(), tipX: x + m.cw * (dir === -1 ? 0.88 : 0.12), tipBottom: 14 - y };
          homeCatFurniture.style.left = `${(h.grip.tipX - homeCatFurniture.offsetWidth * 0.26).toFixed(1)}px`;
          homeCatFurniture.style.top = `${(stage.clientHeight - h.grip.tipBottom - homeCatFurniture.offsetHeight * 0.22).toFixed(1)}px`;
          triggerHaptic(10);
        },
        onEnd: () => { lastTeaserPounceAt = performance.now(); }
      };
      return h;
    }
    attractHomeCatToTeaser = (tipX, tipBottom, speed) => {
      const now = performance.now();
      const m = getMetrics();
      const catCenterX = x + m.cw * 0.5;
      if (state === 'hold') homeCatEndHold(); // 坐著等人也忍不住
      napNext = false;
      if (state === 'sleep' || state === 'settle') {
        state = 'idle';
        setPose('idle');
        stateEndAt = now + 3600;
      }
      if (state === 'idle' || state === 'stretch' || state === 'poked') {
        dir = tipX >= catCenterX ? -1 : 1;
        if ((now - lastTeaserPounceAt >= 1350) && (speed > 180 || Math.hypot(tipX - catCenterX, tipBottom - (-y + 42)) < 145)) {
          lastTeaserPounceAt = now;
          let target;
          if (tipBottom < -8) {
            // 揮到櫃子裡：撲到逗貓棒下面最近的那層板
            const floors = Object.keys(SHELVES).map((k) => [k, shelfY(k)]).filter((f) => f[1] !== null);
            const hit = floors.find((f) => f[1] >= -tipBottom - 6) || floors[floors.length - 1];
            if (!hit) return false;
            target = { toX: Math.max(0, Math.min(m.maxX, tipX - m.cw * 0.5)), toY: hit[1], nextPlatform: hit[0], apexExtra: 36 };
          } else if (perchLeftEl && perchLeftEl.offsetWidth > 0 && tipX >= perchLeftEl.offsetLeft - 14 && tipX <= perchLeftEl.offsetLeft + perchLeftEl.offsetWidth + 14 && tipBottom > Math.abs(m.leftTopY) * 0.55) {
            target = { toX: m.leftLandX, toY: m.leftTopY, nextPlatform: 'left_perch', apexExtra: 42 };
          } else if (perchRightEl && perchRightEl.offsetWidth > 0 && tipX >= perchRightEl.offsetLeft - 14 && tipX <= perchRightEl.offsetLeft + perchRightEl.offsetWidth + 14 && tipBottom > Math.abs(m.rightTopY) * 0.55) {
            target = { toX: m.rightLandX, toY: m.rightTopY, nextPlatform: 'right_perch', apexExtra: 44 };
          } else {
            target = {
              toX: Math.max(0, Math.min(m.maxX, tipX - m.cw * 0.5)),
              toY: 0,
              nextPlatform: 'ground',
              apexExtra: Math.min(72, Math.max(34, tipBottom * 0.52))
            };
          }
          pendingAction = { type: 'arc', ...target, dur: 0.46 };
          afterLand = gripTeaser();
          dir = target.toX >= x ? -1 : 1;
          state = 'crouch';
          crouchAt = now;
          leapPose(0, 'crouch');
          stateEndAt = now + 110;
          return true;
        }
      }
      return false;
    };

    triggerHomeCatPokeJump = () => {
      if (state === 'air' || state === 'crouch' || state === 'turn') return;
      clearHold();
      const m = getMetrics();
      if (SHELVES[platform]) {
        const goHigh = Math.random() < 0.6;
        const goRight = x < m.maxX * 0.5;
        const toX = goHigh ? (goRight ? m.rightLandX : m.leftLandX) : m.maxX * (0.2 + Math.random() * 0.6);
        const toY = goHigh ? (goRight ? m.rightTopY : m.leftTopY) : 0;
        pendingAction = {
          type: 'arc',
          toX,
          toY,
          nextPlatform: goHigh ? (goRight ? 'right_perch' : 'left_perch') : 'ground',
          apexExtra: 52,
          dur: 0.58
        };
      } else if (platform === 'ground') {
        const goRight = x < m.maxX * 0.5;
        const perchX = goRight ? m.rightLandX : m.leftLandX;
        const perchY = goRight ? m.rightTopY : m.leftTopY;
        pendingAction = {
          type: 'arc',
          toX: perchX,
          toY: perchY,
          nextPlatform: goRight ? 'right_perch' : 'left_perch',
          apexExtra: 42,
          dur: 0.54
        };
      } else {
        const dropX = m.maxX * (0.35 + Math.random() * 0.3);
        pendingAction = {
          type: 'arc',
          toX: dropX,
          toY: 0,
          nextPlatform: 'ground',
          apexExtra: 32,
          dur: 0.54
        };
      }
      dir = pendingAction.toX >= x ? -1 : 1;
      state = 'crouch';
      crouchAt = performance.now();
      leapPose(0, 'crouch');
      stateEndAt = performance.now() + 130;
    };

    function applyTransform() {
      const { sw, cw, ch, sh } = getMetrics();
      // 位置沒變就不要寫：寫了又讀尺寸，瀏覽器一幀要重算好幾次樣式
      const at = `${x.toFixed(1)},${y.toFixed(1)},${dir},${tilt.toFixed(2)},${platform}`;
      if (at !== lastAt) {
        lastAt = at;
        homeCaseCat.classList.toggle('is-lower-perch', y > 14);
        const facing = dir === -1 ? 'right' : 'left';
        if (homeCaseCat.dataset.spot !== platform) homeCaseCat.dataset.spot = platform;
        if (homeCaseCat.dataset.facing !== facing) homeCaseCat.dataset.facing = facing;
        homeCaseCat.style.setProperty('--cat-x', `${x.toFixed(1)}px`);
        homeCaseCat.style.setProperty('--cat-y', `${y.toFixed(1)}px`);
        homeCaseCat.style.setProperty('--cat-dir', String(dir));
        homeCaseCat.style.setProperty('--cat-tilt', `${tilt.toFixed(2)}deg`);
      }
      // 泡泡也一樣：牠沒動、話沒換，就不用重算位置
      const bubbleSig = () => `${at}|${homeCatBubble.className}|${homeCatBubble.textContent}|${metricsAt - metricsAt % 480}`;
      if (homeCatBubble && !homeCatBubble.classList.contains('hidden') && bubbleSig() !== lastBubble) {
        // 牠邊走邊說話時，泡泡大小沒變就用上次量的
        const sizeKey = `${homeCatBubble.classList.contains('has-replies')}${homeCatBubble.textContent}|${metricsAt - metricsAt % 480}`;
        if (bubbleSize.key !== sizeKey) bubbleSize = { key: sizeKey, w: homeCatBubble.offsetWidth || 180, h: homeCatBubble.offsetHeight || 48 };
        const bw = bubbleSize.w;
        const bh = bubbleSize.h;
        const headCenterX = x + cw * (dir === 1 ? 0.38 : 0.62);
        const catTopFromBottom = -y + ch;
        const aside = y <= 14; // 在櫃頂以上：放身旁的牆面，才不會蓋住月亮窗裡的妖怪
        let sideTail = aside; // 尖角朝旁邊；最後才寫一次，不要每幀加了又拿掉
        let bLeft;
        let bBottom;
        if (y > 14) {
          bLeft = Math.max(6, Math.min(sw - bw - 6, headCenterX - bw * 0.5));
          bBottom = catTopFromBottom + 16;
        } else if (aside) {
          const placeLeft = x + cw * 0.5 > sw * 0.5;
          homeCatBubble.classList.toggle('on-left', placeLeft);
          bLeft = placeLeft
            ? Math.max(6, x - bw - 14)
            : Math.min(sw - bw - 6, x + cw + 14);
          bBottom = Math.max(4, Math.min(sh - bh - 4, (homeCatBubble.classList.contains('has-replies') || window.innerHeight <= 700 ? 4 : 36) - Math.min(0, y)));
          const f = homeCatFurniture;
          if (f.offsetWidth > 0 && homeCatBubble.classList.contains('has-replies')) {
            // 有按鈕的泡泡不可以壓在擺設上，不然想點擺設會按到回話
            const fTop = sh - f.offsetTop + (f.dataset.furn === 'furn_teaser' ? f.offsetHeight * 0.5 : 0);
            const fLeft = f.offsetLeft - f.offsetWidth * 0.5;
            const fBottom = fTop - f.offsetHeight;
            if (bLeft < fLeft + f.offsetWidth && bLeft + bw > fLeft && bBottom < fTop && bBottom + bh > fBottom) bBottom = Math.min(sh - bh - 4, fTop + 4);
          }
          // 兩邊都放不下（墨丸在中間）：移到頭上，臉才不會壓到字
          const over = Math.min(bLeft + bw, x + cw) - Math.max(bLeft, x);
          if (over > 14) {
            sideTail = false; // 尖角改朝下
            bLeft = Math.max(6, Math.min(sw - bw - 6, headCenterX - bw * 0.5));
            bBottom = Math.max(bBottom, Math.min(sh - bh - 4, catTopFromBottom + 16));
          }
        } else {
          bLeft = Math.max(6, Math.min(sw - bw - 6, headCenterX - bw * 0.5));
          bBottom = Math.max(4, Math.min(sh - bh - 4, catTopFromBottom + 16));
        }
        const tailX = Math.max(38, Math.min(bw - 38, headCenterX - bLeft));
        homeCatBubble.classList.toggle('is-aside', sideTail);
        homeCatBubble.style.left = `${bLeft.toFixed(1)}px`;
        homeCatBubble.style.bottom = `${bBottom.toFixed(1)}px`;
        homeCatBubble.style.setProperty('--tail-x', `${tailX.toFixed(1)}px`);
        lastBubble = bubbleSig();
      }
      if (homeCoach && !homeCoach.classList.contains('hidden')) {
        homeCoach.classList.toggle('align-right', x + cw * 0.5 < sw * 0.5);
      }
    }

    const CALM = ['idle', 'sleep', 'stretch', 'settle', 'wake', 'poked'];
    function step(now) {
      // 牠坐著或睡著時位置不動，一秒檢查 30 次就夠；走路、跳、玩擺設照舊每幀
      if (!moth && now - lastNow < 30 && (CALM.includes(state) || (state === 'hold' && hold && !hold.tick))) { requestAnimationFrame(step); return; }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const homeVisible = homeScreen && !homeScreen.classList.contains('hidden');

      if (!document.hidden && homeVisible && !storyCovers()) {
        const m = getMetrics();
        if (x > m.maxX) x = m.maxX;
        tryMeal(now);
        if (moth) mothFly(dt);

        if (state === 'idle' && napOnFurn && platform === 'ground' && y < -2) {
          // 在家具上醒來（自己醒、被戳醒都一樣）：跳到旁邊的櫃頂
          napOnFurn = false;
          const side = x > m.maxX * 0.5 ? -1 : 1;
          startArcJump(Math.max(0, Math.min(m.maxX, x + side * m.cw * 0.9)), 0, 'ground', 22, 0.4);
        } else if (state === 'idle') {
          napOnFurn = false;
          setPose('idle');
          if (platform === 'left_perch') {
            if (!offSpot) x = m.leftLandX;
            y = m.leftTopY;
          } else if (platform === 'right_perch') {
            if (!offSpot) x = m.rightLandX;
            y = m.rightTopY;
          } else if (SHELVES[platform]) {
            const fy = shelfY(platform);
            if (fy !== null) y = fy;
            else { platform = 'ground'; y = 0; }
          } else {
            y = 0;
          }
          tilt = 0;
          if (now >= stateEndAt) {
            pickNextAction(now);
          }
        } else if (state === 'walk' && walkTarget) {
          setPose(walkTarget.legs ? 'act' : 'idle');
          const fy = shelfY(platform);
          if (fy !== null) y = fy;
          const dx = walkTarget.toX - x;
          // 起步和快到的時候放慢，不是一格就全速、一格就停死
          const ease = walkTarget.legs ? Math.max(0.3, Math.min(1, (walkTarget.gone + 2) / 12, Math.abs(dx) / 12)) : 1;
          let stepPx = walkTarget.speed * ease * dt;
          if (walkTarget.rising) { // 還在站起來
            stepPx = 0;
            if (actClock(now) >= SIT_MS) { walkTarget.rising = false; startAct('stroll', walkFrame); }
          }
          const there = !walkTarget.rising && Math.abs(dx) <= stepPx + (walkTarget.legs ? 0.3 : 1.5);
          if (there && walkTarget.legs && !walkTarget.sitting && !napNext && !(afterLand && afterLand.pose === 'crouch' && (afterLand.face || dir) === dir) && actLoaded('sitdown')) {
            x = walkTarget.toX;
            walkTarget.sitting = true;
            startAct('sitdown', sitFrame);
          }
          const sitLeft = walkTarget.sitting && actClock(now) < SIT_MS;
          if (walkTarget.sitting && !sitLeft) setPose('idle', true);
          if (sitLeft) {
            drawAct(now); // 正在坐下
          } else if (there) {
            x = walkTarget.toX;
            walkTarget = null;
            actNow = null;
            homeCaseCat.classList.remove('is-walking');
            if (afterLand) {
              const h = afterLand;
              afterLand = null;
              goHold(h, now);
              applyTransform();
              requestAnimationFrame(step);
              return;
            }
            state = napNext ? 'settle' : 'idle';
            stateEndAt = now + (napNext ? 420 : 1800 + Math.random() * 2000);
            napNext = false;
          } else {
            x += Math.sign(dx) * stepPx;
            walkTarget.gone += stepPx;
            if (actNow) drawAct(now);
            dir = dx >= 0 ? -1 : 1;
          }
          tilt = 0;
        } else if (state === 'settle') {
          setPose('crouch');
          tilt = 0;
          if (now >= stateEndAt) {
            state = 'sleep';
            setPose('sleep');
            const circ = getCatCircadian();
            stateEndAt = now + (circ === 'day' ? 22000 + Math.random() * 10000 : circ === 'late' ? 3500 + Math.random() * 2000 : 6000 + Math.random() * 3000);
          }
        } else if (state === 'stretch' || state === 'sleep') {
          setPose(state);
          tilt = 0;
          if (state === 'sleep' && isCatDozing && now >= stateEndAt) stateEndAt = now + 6000; // 還是沒人理，繼續睡
          if (now >= stateEndAt || homeCaseCat.classList.contains('coach-call') || (state === 'sleep' && napOnFurn && furnDrag.active)) {
            if (state === 'sleep') {
              state = 'wake';
              setPose('crouch');
              stateEndAt = now + 320;
            } else {
              state = 'idle';
              setPose('idle');
              stateEndAt = now + 4000 + Math.random() * 3500;
            }
          }
        } else if (state === 'hold' && hold) {
          setPose(hold.pose || 'idle');
          tilt = 0;
          if (actNow) drawAct(now);
          if (hold.act && (hold.src !== actSrc(hold.act) || homeCaseCat.classList.contains('coach-call'))) {
            homeCatEndHold(); // 換衣服了，或教學在等玩家點牠
          } else if (hold.furnLeft !== undefined && (isCatAway || homeCatFurniture.offsetLeft !== hold.furnLeft)) {
            // 擺設被拖走或換掉了
            if (hold.kota) leaveKota();
            else homeCatEndHold();
          } else if (hold.tick) {
            hold.tick(now);
          } else if (now >= stateEndAt) {
            const h = hold;
            clearHold();
            state = 'idle';
            setPose('idle');
            stateEndAt = now + 3500 + Math.random() * 2500;
            if (h.next) h.next();
          }
        } else if (state === 'poked') {
          setPose(pokePose);
          tilt = 0;
          if (now >= stateEndAt) {
            state = 'idle';
            setPose('idle');
            stateEndAt = now + 3200 + Math.random() * 3000;
          }
        } else if (state === 'wake') {
          setPose('crouch');
          tilt = 0;
          if (now >= stateEndAt) {
            state = 'idle';
            setPose('idle');
            stateEndAt = now + 4000 + Math.random() * 3500;
          }
        } else if (state === 'turn' && !turning) {
          state = 'idle';
        } else if (state === 'turn') {
          tilt = 0;
          const ms = actClock(now);
          drawAct(now);
          if (ms >= TURN_MS / 2) dir = turning.to;
          if (ms >= TURN_MS) {
            const { then } = turning;
            turning = null;
            actNow = null;
            state = 'idle';
            setPose('idle', true);
            then(now);
          }
        } else if (state === 'crouch') {
          leapPose(aimFrame(now, stateEndAt - now), 'crouch');
          tilt = 0;
          if (now >= stateEndAt && pendingAction && pendingAction.type === 'arc') {
            const p = pendingAction;
            pendingAction = null;
            startArcJump(p.toX, p.toY, p.nextPlatform, p.apexExtra, p.dur);
          }
        } else if (state === 'air' && arc) {
          const t = Math.max(0, Math.min(1, (now - arc.startTime) / (arc.dur * 1000)));
          leapPose((arc.up ? LEAP.up : LEAP.down) + Math.min(13, Math.floor(t * 14)), 'jump');
          const omt = 1 - t;
          x = arc.startX + (arc.endX - arc.startX) * t;
          y = omt * omt * arc.startY + 2 * omt * t * arc.ctrlY + t * t * arc.endY;
          const dyDt = 2 * omt * (arc.ctrlY - arc.startY) + 2 * t * (arc.endY - arc.ctrlY);
          tilt = currentPose === 'act' ? 0 : Math.max(-10, Math.min(10, dyDt * 0.045)); // 逐格的已經畫了抬頭、低頭
          if (t >= 1) {
            x = arc.endX;
            y = arc.endY;
            platform = arc.nextPlatform;
            landing = arc.up ? { f: LEAP.upLand, n: 3, ms: 140 } : { f: LEAP.downLand, n: 4, ms: 210 };
            arc = null;
            tilt = 0;
            state = 'land';
            leapPose(landing.f, 'crouch');
            stateEndAt = now + (currentPose === 'act' ? landing.ms : 140);
          }
        } else if (state === 'land') {
          tilt = 0;
          if (now >= stateEndAt && afterLand && afterLand.when && !afterLand.when()) afterLand = null; // 撲空
          const over = now - stateEndAt;
          const low = napNext || !!(afterLand && afterLand.pose === 'crouch' && (afterLand.face || dir) === dir); // 接下來就是趴低的
          if (currentPose !== 'act') setPose('crouch');
          else if (over < 0) leapPose(landing.f + Math.max(0, Math.min(landing.n - 1, Math.floor((1 + over / landing.ms) * landing.n))), 'crouch');
          else if (!low && over < RISE_MS) {
            leapPose(LEAP.rise + Math.floor(over / RISE_MS * 4), 'crouch'); // 接下來要坐著：慢慢坐直
            applyTransform();
            requestAnimationFrame(step);
            return;
          } else {
            actNow = null;
            setPose(low ? 'crouch' : 'idle', true);
          }
          if (now >= stateEndAt && afterLand) {
            const h = afterLand;
            afterLand = null;
            goHold(h, now);
          } else if (now >= stateEndAt && napNext) {
            napNext = false;
            state = 'settle';
            stateEndAt = now + 420;
          } else if (now >= stateEndAt) {
            state = 'idle';
            setPose('idle');
            const rest = platform === 'ground' ? (4000 + Math.random() * 3500) : (4200 + Math.random() * 3200);
            // 跳上兩邊的小層板：轉過來面向中間
            turnThen(platform === 'left_perch' ? -1 : platform === 'right_perch' ? 1 : dir, (at) => { stateEndAt = at + rest; });
          }
        }

        applyTransform();
      }
      requestAnimationFrame(step);
    }

    applyTransform();
    requestAnimationFrame(step);
  }

  // =========================================================
  // 墨丸的痕跡（彩蛋）：盤邊的貓掌、失敗時的尾巴、書頁爪印、咬過的委託書、
  // 唱片跳針、夜巡牆上的影子、凌晨偷吃。?egg=paw,shadow,skip,snack 可以馬上看
  // =========================================================
  const EGG_NOW = new Set((new URLSearchParams(location.search).get('egg') || '').split(',').filter(Boolean));
  const eggReduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // 墨跡線：紅線外側偶爾留一枚爪印（位置由線段座標決定，重畫時不會亂跳）；結案時多幾枚
  function drawThreadPaws(group, segments, isNew) {
    const lvl = activeLevel;
    segments.forEach((s) => {
      const flat = s.y1 === s.y2;
      const c = Math.round((Math.min(s.x1, s.x2) - PAD) / CELL);
      const row = Math.round((Math.min(s.y1, s.y2) - PAD) / CELL);
      const h = (c * 31 + row * 17 + (flat ? 7 : 0)) % 11;
      if (!(h < (isWon ? 5 : 2))) return;
      const inAfter = row < lvl.rows && c < lvl.cols && grid[row][c] === 1; // 線的下／右邊是不是圈內
      const side = inAfter ? -1 : 1;
      const mx = (s.x1 + s.x2) / 2 + (flat ? (h - 1) * 7 : side * 10);
      const my = (s.y1 + s.y2) / 2 + (flat ? side * 10 : (h - 1) * 7);
      const deg = (flat ? 90 : 0) + (h % 2 ? 14 : -12);
      group.appendChild(createSvgEl('path', {
        d: 'M0 -1.2C3 -1.2 5 1.6 4.2 4C3.4 6 1.4 4.8 0 4.8C-1.4 4.8 -3.4 6 -4.2 4C-5 1.6 -3 -1.2 0 -1.2ZM-6.8 -1.6a1.7 2.3 -20 1 0 .1 0ZM-2.6 -5.6a1.8 2.5 -6 1 0 .1 0ZM2.6 -5.6a1.8 2.5 6 1 0 .1 0ZM6.8 -1.6a1.7 2.3 20 1 0 .1 0Z',
        transform: `translate(${mx} ${my}) rotate(${deg})`,
        class: `thread-paw${isNew(s) ? ' is-new' : ''}`
      }));
    });
  }

  // 失敗畫面：卡片後面露出兩條尾巴，點了才探頭
  const failTails = document.createElement('button');
  failTails.type = 'button';
  failTails.className = 'egg-hide';
  failTails.setAttribute('aria-label', '兩條尾巴');
  failTails.innerHTML = '<img class="egg-hide-tails" src="assets/sumi_sprites/tails_default.webp" alt="" /><img class="egg-hide-head" src="assets/sumi_sprites/head_peek.webp" alt="" />';
  failOverlay.prepend(failTails);
  let failPeekTimer = null;
  function placeFailTails() {
    const card = failOverlay.querySelector('.fail-card');
    failTails.style.left = `${card.offsetLeft + card.offsetWidth - 128}px`;
    failTails.style.top = `${card.offsetTop - 84}px`;
  }
  function showFailTails() {
    clearTimeout(failPeekTimer);
    failTails.classList.remove('is-peek');
    placeFailTails();
  }
  window.addEventListener('resize', () => { if (failOverlay.classList.contains('open')) placeFailTails(); });
  failTails.addEventListener('click', () => {
    if (failTails.classList.contains('is-peek')) return;
    failTails.classList.add('is-peek');
    Audio.playMew('head');
    clearTimeout(failPeekTimer);
    failPeekTimer = setTimeout(() => failTails.classList.remove('is-peek'), 2200);
  });

  // 圖鑑：被踩過的那幾頁，點爪印妖怪會抱怨
  const PAW_COMPLAINTS = {
    nopperabo: '「臉上好不容易有個東西了，先別擦。」',
    kappa: '「那隻貓一腳踩進我的盤子，水都灑了！」',
    nurikabe: '「牆上不准蓋印！……算了，反正擦不到。」',
    ungaikyo: '「鏡面多了一枚爪印，現在照誰都像貓。」',
    kyorinrin: '「這可是古籍！牠踩完就走，連頭都沒回！」',
    shirouneri: '「別拿我擦腳，我又不是抹布……好吧，我是。」',
    gashadokuro: '「牠從我的頭骨走到腳趾，還順便磨了爪子。」',
    yukionna: '「雪地上一排爪印，牠說是我自己畫的。」',
    tamamo: '「本宮的尾巴不是踏墊。叫那隻貓過來道歉。」',
    kitsunebi: '「牠踩滅了一朵，還說是風吹的。」'
  };
  function addPawComplaint(head, y) {
    const line = PAW_COMPLAINTS[y.id];
    if (!line) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'egg-print';
    b.setAttribute('aria-label', '墨水爪印');
    b.innerHTML = '<img src="assets/ink/egg_print.webp" alt="" />';
    b.addEventListener('click', () => {
      if (yokaiDetailBox.querySelector('.egg-complain')) return;
      const p = document.createElement('p');
      p.className = 'egg-complain';
      p.textContent = line;
      head.after(p);
      Audio.playMew('tail');
    });
    head.appendChild(b);
  }

  // 委託書：有幾張被咬過角，有幾張沾著貓毛（同一話固定，不會每次開都不一樣）
  function updateCaseTraces(idx) {
    homeStartBtn.classList.toggle('is-bitten', idx > 0 && idx % 3 === 0);
    homeStartBtn.classList.toggle('is-furry', idx > 0 && idx % 5 === 2);
  }

  // 凌晨零點到五點第一次回主頁：撞見墨丸在偷吃
  function lateSnackDue() {
    if (eggReduced() || homeCoachActive()) return false;
    if (EGG_NOW.has('snack')) return true;
    return new Date().getHours() < 5 && clearedSet.size > 0 && !(meta.cat && meta.cat.snackSeen === getTodayKey());
  }

  // 盤邊的貓掌、牆上的影子、唱片跳針：每秒看一次該不該出現
  const BOARD_IDLE_LINES = [
    '「睡著了？本貓說你。」',
    '「想這麼久，毛都舔完一輪了。」',
    '「不急。……本貓只是看看你還在不在。」',
    '「盯著牠看，牠不會自己走進來。」'
  ];
  let boardSaid = false;
  const PAW_WAIT = 35000; // 想這麼久沒動才伸手，同一關每次多等一倍
  let stageTouchAt = performance.now();
  let eggStage = null;
  let pawCount = 0;
  let shadowAt = 0;
  let recordSkipped = false;
  const SCRATCH_AT = 42; // 「事務所的夜」被抓壞的那一段（秒）
  function dropBoardPaw() {
    const el = boardWrap.querySelector('.egg-paw');
    if (el) el.remove();
  }
  function showBoardPaw() {
    const wr = boardWrap.getBoundingClientRect();
    const br = boardSvg.getBoundingClientRect();
    const side = ['left', 'right', 'bottom'][Math.floor(Math.random() * 3)];
    const el = document.createElement('span');
    el.className = `egg-paw from-${side}`;
    el.setAttribute('aria-hidden', 'true');
    el.style.left = `${br.left - wr.left}px`;
    el.style.top = `${br.top - wr.top}px`;
    el.style.width = `${br.width}px`;
    el.style.height = `${br.height}px`;
    el.style.setProperty('--at', `${25 + Math.random() * 50}%`);
    el.innerHTML = '<i><img src="assets/ink/egg_paw.webp" alt="" /></i>';
    el.addEventListener('animationend', (e) => { if (e.target.tagName === 'I') el.remove(); });
    boardWrap.appendChild(el);
  }
  function showNightShadow() {
    const el = document.createElement('span');
    el.className = `egg-shadow${Math.random() < 0.5 ? ' to-right' : ''}`;
    el.setAttribute('aria-hidden', 'true');
    el.addEventListener('animationend', () => el.remove());
    appShell.appendChild(el);
  }
  ['pointerdown', 'keydown'].forEach((t) => appShell.addEventListener(t, () => { stageTouchAt = performance.now(); dropBoardPaw(); if (!isWon) boardWrap.querySelectorAll('.board-cat-say').forEach((n) => n.remove()); }, true));
  setInterval(() => {
    if (document.hidden) { stageTouchAt = performance.now(); return; }
    const now = performance.now();
    const covered = appearCardActive || !!document.querySelector('.overlay.open');
    const onStage = !appShell.classList.contains('hidden');
    if (onStage && eggStage !== activeLevel) {
      eggStage = activeLevel;
      pawCount = 0;
      boardSaid = false;
      stageTouchAt = now;
      dropBoardPaw();
      // 第 4 夜起，大約三夜見一次
      shadowAt = isEndlessMode && (EGG_NOW.has('shadow') || (endlessRun.stage >= 4 && Math.random() < 0.35))
        ? now + (EGG_NOW.has('shadow') ? 2500 : 12000 + Math.random() * 25000) : 0;
    }
    if (covered || eggReduced()) { if (covered) stageTouchAt = now; return; }
    if (onStage && !isWon) {
      if (shadowAt && now >= shadowAt) { shadowAt = 0; showNightShadow(); }
      if (!boardSaid && !isDrill() && !coachLv && now - stageTouchAt > (TALK_FAST ? 2000 : 18000)) {
        boardSaid = true;
        boardCatSay(activeLevel, pickOne(BOARD_IDLE_LINES));
      }
      const wait = EGG_NOW.has('paw') ? 3000 : PAW_WAIT * (pawCount + 1);
      if (!isDrill() && !coachLv && pawCount < 3 && now - stageTouchAt > wait) {
        pawCount++;
        stageTouchAt = now;
        showBoardPaw();
      }
      return;
    }
    if (!onStage && !recordSkipped && Audio.currentTrack === 'home') {
      const t = Audio.bgmTime();
      if (t < 0 || !((t >= SCRATCH_AT && t < SCRATCH_AT + 2) || (EGG_NOW.has('skip') && t > 2))) return;
      recordSkipped = true;
      const g = document.getElementById('homeGramophone');
      if (g) g.classList.add('is-skipping');
      Audio.skipNeedle(() => {
        if (g) g.classList.remove('is-skipping');
        Audio.playMew('tail');
      });
    }
  }, 1000);

  // =========================================================
  // 墨丸主動開口：催你辦事、找你聊天；可以回話。?talk=1 兩秒就開口一次
  // =========================================================
  const CAT_CHATS = [
    { q: '「這間事務所，誰最可靠？」', a: [['你', '「……還用你說。」'], ['河童', '「牠頭上那盤水，今晚會翻。」', 'shock']] },
    { q: '「你身上有魚味。」', a: [['剛吃完', '「沒留給本貓。記下了。」', 'shock'], ['沒有啊', '「……那是本貓。」']] },
    { q: '「墨水瓶倒了。不是本貓。」', a: [['是你吧', '「你有證據嗎。」'], ['我來擦', '「……左邊也有一點。」']] },
    { q: '「手伸出來。」', a: [['好', '「（把下巴放上來）……借放一下。」'], ['幹嘛', '「沒事。你錯過了。」', 'shock']] },
    { q: '「累了就說。」', a: [['有點', '「那就坐著。妖怪又不會跑……會，但沒關係。」'], ['不累', '「嗯。本貓也不累。」']] },
    { q: '「你覺得本貓胖嗎？」', a: [['不胖', '「眼光不錯。」'], ['有一點', '「這是毛。」', 'shock']] },
    { q: '「剛才櫃子上是不是少了什麼？」', a: [['沒有', '「對，沒有。」'], ['少了糰子', '「……老鼠。這裡有老鼠。」', 'shock']] },
    { q: '「今天過得怎樣？」', a: [['還不錯', '「嗯。看得出來。」'], ['不太好', '「……過來，肚子借你摸三下。」']] }
  ];
  const CAT_NAG_LATER = ['「……隨你。本貓盯著。」', '「你昨天也這麼說。」', '「好啊。本貓去舔毛。」'];
  const catSaid = new Set();
  let catTalkCount = 0;
  let lastHomeTouchAt = performance.now();
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

  /** 現在真的有事可催的，依急迫程度排；催過的這次不再催 */
  function catNags() {
    const out = [];
    const add = (id, q, go, then) => { if (!catSaid.has(id)) out.push({ id, q, go, then }); };
    const run = meta.endless.run;
    const nextIdx = LEVELS.findIndex((l) => !clearedSet.has(l.id));
    // 已經坐過去提醒的，就不再用嘴催同一件事
    const pointed = (btn, why = 'claim') => Object.keys(catPointShown).some((k) => k.endsWith(`:${btn.id}:${why}`));
    if (homeZukanBtn.classList.contains('has-claim') && !pointed(homeZukanBtn)) add('claim', '「圖鑑有勾玉沒領。放著會長灰塵。」', '去領', () => homeZukanBtn.click());
    if (dailyUnlocked() && weekClaimable() && !pointed(homeStampBtn)) add('week', '「這週的朱印集滿了。去領。」', '去領', () => homeStampBtn.click());
    if (nightUnlocked() && run && run.phase !== 'dead') add('run', '「夜巡走到一半。燈還亮著。」', '回去巡', () => homeEndlessBtn.click());
    if (dailyUnlocked() && meta.daily.lastDate !== getTodayKey() && !pointed(homeDailyBtn, 'lie')) add('daily', '「今天的急件還沒蓋印。」', '去蓋', () => homeDailyBtn.click());
    if (nextIdx !== -1) {
      const left = LEVELS.filter((l) => l.chapter === LEVELS[nextIdx].chapter && !clearedSet.has(l.id)).length;
      add('case', left <= 3 ? `「這一卷只剩 ${left} 張。一口氣收掉。」` : pickOne(['「委託書攤在那裡很久了。」', '「坐著妖怪不會自己進書裡。」', '「走不走？本貓紅線都叼好了。」']), '走吧', () => homeStartBtn.click());
    }
    if (homeOmikujiBtn && !homeOmikujiBtn.classList.contains('hidden')) add('omikuji', '「籤還沒抽。本貓先說，凶也不准賴帳。」', '抽一支', () => homeOmikujiBtn.click());
    const snack = CAT_SNACKS.find((x) => (meta.items[x.id] || 0) > 0);
    if (snack) add('snack', '「櫃子裡有點心。……本貓只是說有。」', '給你', () => feedSumimaru(snack.id));
    if (nightUnlocked() && !run && !NIGHT_LAMPS.every((n) => todayPaid()[n - 1])) add('night', '「今晚的燈還沒點完。」', '去夜巡', () => homeEndlessBtn.click());
    return out;
  }

  function catSpeak() {
    const nags = catNags();
    const prefs = (meta.cat && meta.cat.prefs) || {};
    const askPref = !catPrefAskedThisVisit ? CAT_PREF_QUESTIONS.find((q) => !prefs[q.key]) : null;
    const chats = CAT_CHATS.filter((c) => !catSaid.has(c.q));
    // 催一句、聊一句輪流；都說完了就隨口講章節的事
    const nag = (catTalkCount % 2 === 0 || (!chats.length && !askPref)) ? nags[0] : null;
    const chat = nag ? null : (chats.length ? pickOne(chats) : null);
    if (nag) {
      catSaid.add(nag.id);
      showHomeCatLine(nag.q, [{ t: nag.go, then: nag.then }, { t: '等等', then: pickOne(CAT_NAG_LATER) }]);
    } else if (askPref) {
      catPrefAskedThisVisit = true;
      setSumimaruMood('curious', 1400, 'home');
      showHomeCatLine(askPref.q, askPref.a.map(([t, val, then, mood]) => ({
        t,
        then: () => {
          if (!meta.cat) meta.cat = { bond: 0, pets: 0, fed: 0, buff: null };
          if (!meta.cat.prefs) meta.cat.prefs = {};
          meta.cat.prefs[askPref.key] = val;
          addCatBond(1, 'play');
          saveMeta();
          setSumimaruMood(mood || 'happy', 1000, 'home');
          showHomeCatLine(then);
        }
      })));
    } else if (chat) {
      catSaid.add(chat.q);
      setSumimaruMood('curious', 1400, 'home');
      showHomeCatLine(chat.q, chat.a.map(([t, then, mood]) => ({ t, then, mood })));
    } else updateHomeCatBubble(false);
    if (Audio.playMew && catTalkCount === 0) Audio.playMew('head');
    catTalkCount++;
  }

  const TALK_FAST = new URLSearchParams(location.search).has('talk');
  homeScreen.addEventListener('pointerdown', () => { lastHomeTouchAt = performance.now(); }, true);
  setInterval(() => {
    const now = performance.now();
    if (document.hidden || homeScreen.classList.contains('hidden')) { lastHomeTouchAt = now; return; }
    if (homeCoachActive() || furnDrag.active || activePopover || isCatDozing || isHomeCatAsleep()) return; // 睡著就讓牠睡，摸牠才醒
    if (clearedSet.size === 0 || document.querySelector('.overlay.open')) return;
    if (now - lastHomeTouchAt > 90000) return; // 人不在就不自言自語
    const faded = homeCatBubble.classList.contains('is-faded') || homeCatBubble.classList.contains('hidden');
    const talkGap = TALK_FAST ? 2000 : (catTalkCount === 0 ? 14000 : (getCatCircadian() === 'late' ? 35000 : 45000)) // 兩句話中間留時間給牠過日子;
    if (!faded || now - homeCatLineAt < talkGap) return;
    if (!homeCatPerform('talk', { ms: 14000, say: catSpeak }) && eggReduced()) catSpeak();
  }, 1000);

  // Initialize
  initTheme();
  applyLook();
  initAmbientCanvas();
  initSumimaruEyes();
  initHomeCatRoam();
  window.KekkaiMoveIn?.init({
    enter: (id) => enterStoryLevel(LEVELS.findIndex((l) => l.id === id)),
    busy: homeCoachActive
  });
  loadLevel(0);
  hideYokaiAppear();
  checkDailyPawSave();
  {
    // 除錯：?catreact=flawless,struggled,newYokai 直接看回主頁的反應動作
    const q = new URLSearchParams(location.search).get('catreact');
    const r = q ? Object.fromEntries(q.split(',').map((k) => [k, true])) : null;
    pendingHomeReact = r;
    scheduleHomeCatReact(r); // 開遊戲停在主頁：一會兒後墨丸提醒朱印／獎勵
  }
  showHome();

  // 初次登入遊戲：簡短開場後直接進第一關練習，30 秒內摸到核心玩法
  let prologueSeen = false;
  try { prologueSeen = localStorage.getItem(PROLOGUE_KEY) === '1'; } catch {}
  if (!prologueSeen && clearedSet.size === 0) {
    playStorySlides(STORY_DATA.prologue, {
      chapter: 1,
      skipLabel: '先回事務所',
      nextLabel: '開始新手練習',
      onSkip: () => {
        try { localStorage.setItem(PROLOGUE_KEY, '1'); } catch {}
      },
      onFinish: () => {
        try { localStorage.setItem(PROLOGUE_KEY, '1'); } catch {}
        showGame(0, false);
      }
    });
  }
})();
