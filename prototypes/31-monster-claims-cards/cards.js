// 《魔物保險公司：理賠窗口》卡片內容
// fx：g 預算、c 投保魔物、t 勇者出動量（越高越糟）
// 選項：label、fx、after（選完的結果）、next（故事線下一張卡的 id，null＝結束）、set（設旗標）、learn（被鑽漏洞時學到的條款）
// clause：本週啟用了這條條款時，取代「右邊」選項
window.DESK_DATA = (() => {
const WHO = {
  mimic: { name: '寶箱怪咪咪', glyph: '箱', color: '#e0b25a' },
  mimicUnion: { name: '寶箱怪工會', glyph: '箱', color: '#c9953a' },
  slime: { name: '史萊姆一家', glyph: '史', color: '#62c983' },
  boss: { name: '骷髏將軍', glyph: '骷', color: '#aab3c5' },
  dragon: { name: '惡龍巴洛斯', glyph: '龍', color: '#d65a4a' },
  tavern: { name: '哥布林酒館', glyph: '哥', color: '#93a84a' },
  vampire: { name: '吸血鬼伯爵', glyph: '血', color: '#b23a5a' },
  treant: { name: '樹人老橡', glyph: '樹', color: '#6b8f3a' },
  ghost: { name: '幽靈小姐', glyph: '靈', color: '#bcd6f0' },
  trapper: { name: '陷阱工匠', glyph: '阱', color: '#c08a52' },
  wolf: { name: '新手村野狼', glyph: '狼', color: '#8c8c9c' },
  minotaur: { name: '迷宮牛頭人', glyph: '牛', color: '#a5643a' },
  mom: { name: '魔王的媽媽', glyph: '媽', color: '#e59ac0' },
  dummy: { name: '木樁精靈', glyph: '樁', color: '#c9a66b' },
  guild: { name: '冒險者公會', glyph: '公', color: '#6f9fe0' },
  hero: { name: '勇者阿爾文', glyph: '勇', color: '#f0d27a' },
  king: { name: '魔王', glyph: '魔', color: '#9b6fd6' },
  imp: { name: '稽查員小惡魔', glyph: '惡', color: '#e07aa8' },
  wall: { name: '地城的牆壁', glyph: '牆', color: '#8f8576' },
  gargoyle: { name: '石像鬼', glyph: '石', color: '#7d8a8f' },
  spider: { name: '洞窟蜘蛛', glyph: '蛛', color: '#6c5a7a' },
  box: { name: '普通的箱子', glyph: '箱', color: '#a88b62' },
  skeleton: { name: '骷髏小兵', glyph: '骨', color: '#d8d4c6' },
  worm: { name: '地底蚯蚓', glyph: '蚓', color: '#c98d7a' },
  mirror: { name: '魔法鏡子', glyph: '鏡', color: '#9fd3e0' },
  fireslime: { name: '火焰史萊姆', glyph: '焰', color: '#f08a3c' },
  golem: { name: '守門石像', glyph: '門', color: '#9a9488' },
  goblin: { name: '迷路的哥布林', glyph: '哥', color: '#7fa05a' },
  snail: { name: '寶石蝸牛', glyph: '蝸', color: '#7fc8b0' }
};

const CLAUSES = {
  K1: { name: '每戶只賠一份', desc: '不管被打幾次、分裂成幾隻，一戶只賠一份。' },
  K2: { name: '自己招來的不賠', desc: '自己招惹、吸引勇者造成的損害，不賠。' },
  K3: { name: '不賠精神損失', desc: '心靈受創、尊嚴受損、被看到素顏，一律不賠。' },
  K4: { name: '復活費自理', desc: '被打倒後的復活費，請自行負擔。' },
  K5: { name: '勇者不在承保範圍', desc: '本公司只保魔物。勇者受傷請找公會。' }
};

const DENY = { c: -1 };
const PAY = { g: -1, c: 1 };

// ---------- 魔物故事線 ----------
const ARCS = [
  { id: 'mimic', who: 'mimic', nodes: {
    start: { mood: 'sad', text: '「我今天被打開了 40 次。申請『被強行打開的精神損失』。」',
      left: { label: '駁回', fx: DENY, after: '咪咪把自己鎖起來哭了一整晚。（終於沒人打得開了）', next: 'union' },
      right: { label: '理賠', fx: { g: -2, c: 1 }, learn: 'K3', after: '咪咪感動得蓋子一開一闔。下一秒又被盜賊打開了。', next: 'friends' },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '咪咪看了看合約，默默把蓋子闔上：「……好吧，白紙黑字。」', next: 'friends' } },
    union: { who: 'mimicUnion', mood: 'angry', text: '「咪咪的事我們聽說了。全體寶箱怪罷工：從今天起，我們改當普通的箱子。」',
      left: { label: '不讓步', fx: { c: -2, t: -1 }, after: '冒險者們歡呼：終於可以安心開寶箱了。（但開了也是空的）', next: 'empty' },
      right: { label: '發慰問金', fx: { g: -2, c: 2 }, after: '寶箱怪們復工了，咬人比以前更有精神。', next: null } },
    empty: { who: 'guild', mood: 'stern', text: '「最近地城的寶箱都是空的，冒險者們很沮喪。貴公司是不是動了什麼手腳？」',
      left: { label: '關我們什麼事', fx: { t: 1 }, after: '公會決定派更多冒險者出門，去找「真正的寶箱」。', next: null },
      right: { label: '我們去勸勸寶箱怪', fx: { g: -1, c: 1, t: -1 }, after: '寶箱怪復工了。冒險者們開心地被咬。', next: null } },
    friends: { who: 'mimicUnion', mood: 'happy', text: '「咪咪說你們很講理。我們 20 隻寶箱怪想集體投保。」',
      left: { label: '婉拒', fx: DENY, after: '寶箱怪工會轉頭去找了魔物互助會。', next: null },
      right: { label: '全部收下', fx: { c: 2, t: 1 }, after: '20 隻寶箱怪排隊簽約。簽完，每一隻都被盜賊打開了。寶箱怪一多，來開寶箱的冒險者也變多了。', next: 'bill' } },
    bill: { who: 'mimicUnion', mood: 'smug', text: '「20 位會員本週共被打開 812 次。這是帳單，已經乘好了。」',
      left: { label: '駁回', fx: { c: -2 }, after: '寶箱怪工會在門口集體開闔蓋子抗議，聲音很吵。', next: null },
      right: { label: '照帳單理賠', fx: { g: -3, c: 1 }, learn: 'K1', after: '會計看到 812 這個數字，請了病假。', next: null },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '工會會長默默把帳單上的 812 劃掉，改成 1。', next: null } }
  } },

  { id: 'slime', who: 'slime', nodes: {
    start: { mood: 'sad', text: '「冒險者在我家門口排隊刷經驗值，草皮都被踩禿了。」',
      left: { label: '駁回', fx: DENY, after: '史萊姆一家默默把草皮換成水泥。', next: 'split' },
      right: { label: '理賠', fx: PAY, after: '新草皮上插了一塊牌子：「請排隊，勿踐踏」。', next: 'split' } },
    split: { mood: 'nervous', text: '「我被打到分裂成 8 隻了。請問每一隻都可以申請理賠嗎？」',
      left: { label: '一戶只賠一份', fx: DENY, after: '8 隻史萊姆排成一排瞪著你。很黏的那種瞪。', next: 'move' },
      right: { label: '每隻都賠', fx: { g: -3, c: 2 }, learn: 'K1', set: 'slimeEight', after: '消息傳開，魔物界掀起一陣「分裂熱」。', next: 'fever' },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '8 隻史萊姆看了合約，默默合體回 1 隻。', next: 'move' } },
    fever: { who: 'imp', mood: 'shock', text: '「報告！最近一堆魔物故意讓自己分裂，想多領幾份理賠。要全面嚴查嗎？」',
      left: { label: '全面嚴查', fx: { g: 1, c: -1 }, after: '查到 30 件詐保，也誤抓了 5 隻本來就是雙胞胎的。', next: null },
      right: { label: '睜一隻眼閉一隻眼', fx: { g: -2, c: 1 }, after: '小惡魔聳聳肩：「反正錢是魔王的。」', next: null } },
    move: { mood: 'happy', text: '「我們搬家了，新家在冒險者看不到的地方。可以降保費嗎？」',
      left: { label: '不降', fx: { g: 1, c: -1 }, after: '史萊姆一家搬回原本的地方：「反正都要付錢。」', next: null },
      right: { label: '降', fx: { g: -1, c: 1 }, after: '其他魔物聽說了，開始搶著「搬家」。', next: null } }
  } },

  { id: 'boss', who: 'boss', nodes: {
    start: { mood: 'sad', text: '「我的房間這週又被打爛了，本月第 4 次。照片我都洗好了。」',
      left: { label: '駁回', fx: DENY, after: '骷髏將軍把照片貼滿房間。下次勇者來會先看到。', next: 'weekly' },
      right: { label: '理賠', fx: PAY, after: '骷髏將軍用理賠金買了新王座。週五會被打爛。', next: 'weekly' } },
    weekly: { mood: 'smug', text: '「我想加保『每週被打爛險』。保費月付，用骨頭付。」',
      left: { label: '拒保', fx: DENY, after: '骷髏將軍喀啦喀啦地走了。', next: null },
      right: { label: '承保', fx: { g: 2, t: 1 }, after: '你收到一箱骨頭。會計問你這要怎麼入帳。有了保險，骷髏將軍挑釁勇者更大膽了。', next: 'seven' } },
    seven: { mood: 'angry', text: '「本週被打爛了 7 次。勇者們好像把我當練習木樁。照合約，請理賠。」',
      left: { label: '超出合理次數', fx: { c: -2 }, after: '骷髏將軍在房門口貼了「本日公休」。勇者照樣進來了。', next: 'revive' },
      right: { label: '照賠 7 次', fx: { g: -3, c: 1 }, learn: 'K1', after: '會計看著帳本，默默把骨頭箱推回你桌上。', next: 'revive' },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '骷髏將軍數了數手指骨：「一戶一份……我只有一戶。」', next: 'revive' } },
    revive: { mood: 'nervous', text: '「還有，我這週復活了 7 次，每次都要付復活費。這也算吧？」',
      left: { label: '駁回', fx: DENY, after: '骷髏將軍決定下次被打倒就躺著不起來。（三秒後起來了）', next: null },
      right: { label: '理賠', fx: { g: -2, c: 1 }, learn: 'K4', after: '骷髏將軍買了復活季票，打九折。', next: null },
      clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '骷髏將軍：「早知道就不要復活了。」然後又復活了。', next: null } }
  } },

  { id: 'dragon', who: 'dragon', nodes: {
    start: { mood: 'sad', text: '「勇者偷走我 3 枚金幣。我有 10 萬枚，但那 3 枚是我最喜歡的。」',
      left: { label: '駁回', fx: DENY, after: '惡龍說牠會記住你。龍的記性很好。', next: 'threat' },
      right: { label: '理賠', fx: PAY, after: '惡龍把金幣放回金山。你完全看不出差別。', next: 'sign' } },
    threat: { mood: 'angry', text: '「把那 3 枚金幣賠來。不然我燒掉你們公司。」',
      left: { label: '不賠', fx: { c: -2 }, after: '檔案室燒掉一半。好消息是，那一半裡有很多還沒結案的申請。可惜也燒掉了不少保戶資料，幾位魔物乾脆退保。', next: null },
      right: { label: '賠', fx: { g: -2 }, after: '惡龍滿意地離開，順便烤熟了門口的史萊姆。（已復活）', next: 'sign' } },
    sign: { mood: 'shock', text: '「勇者看到我門口『這裡有寶藏』的招牌，衝進來搬走 3 箱金幣！」',
      left: { label: '駁回', fx: DENY, after: '惡龍把招牌換成「這裡沒有寶藏」。勇者來得更多了。', next: null },
      right: { label: '理賠', fx: { g: -3, c: 1 }, learn: 'K2', after: '惡龍收下理賠金，買了一塊更大的招牌。', next: 'ally' },
      clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '惡龍：「那是裝飾！」你：「合約第 2 條。」惡龍默默把招牌收起來了。', next: 'ally' } },
    ally: { mood: 'smug', text: '「你們對我不錯。如果哪天勇者打到魔王城，我可以幫忙。保費打八折就好。」',
      left: { label: '不用了', fx: { t: 1 }, after: '惡龍聳聳肩，翅膀搧起一陣風，吹亂了你的文件。惡龍不太高興，跑去跟冒險者閒聊了魔王城後門的位置。', next: null },
      right: { label: '成交', fx: { g: -2 }, set: 'dragonAlly', after: '惡龍在你的名片背面簽了名。爪印有點燙。', next: null } }
  } },

  { id: 'tavern', who: 'tavern', nodes: {
    start: { mood: 'angry', text: '「冒險者喝光 12 桶麥酒沒付錢，還說『這是隱藏寶箱裡的道具』。」',
      left: { label: '駁回', fx: DENY, after: '酒館貼出新規定：「寶箱裡的道具，先付錢再拿」。', next: 'promo' },
      right: { label: '理賠', fx: PAY, after: '哥布林們舉杯敬你。用的是冒險者沒喝完的那一桶。', next: 'promo' } },
    promo: { mood: 'sad', text: '「我們推出『勇者半價、喝到飽』，結果被吃垮了。可以理賠嗎？」',
      left: { label: '駁回', fx: DENY, after: '酒館改推「勇者原價、喝一杯」。冒險者全跑光了。', next: 'intel' },
      right: { label: '理賠', fx: { g: -2, c: 1 }, learn: 'K2', after: '酒館用理賠金辦了「勇者半價第二彈」。', next: 'intel' },
      clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '老闆看了合約：「自己招來的……好吧，是我們招的。」', next: 'intel' } },
    intel: { mood: 'smug', text: '「冒險者喝醉時會講下一站要打哪裡。要不要我們偷偷告訴你？情報費一袋金幣。」',
      left: { label: '不需要', fx: { c: -1 }, after: '哥布林們聳聳肩，繼續擦杯子，耳朵卻豎得很高。哥布林覺得被看不起，有一位退保了。', next: null },
      right: { label: '買情報', fx: { g: -1, t: -2 }, after: '你提前通知魔物們躲起來。勇者撲了個空，在空房間裡開了一場檢討會。', next: null } }
  } },

  { id: 'vampire', who: 'vampire', nodes: {
    start: { mood: 'angry', text: '「勇者一進門就把窗簾全拉開。我現在全身都是燒傷。」',
      left: { label: '駁回', fx: DENY, after: '伯爵在黑暗中發出不滿的嘶嘶聲。', next: 'garlic' },
      right: { label: '理賠', fx: PAY, after: '伯爵買了新窗簾，雙層遮光，還附防勇者鎖。', next: 'garlic' } },
    garlic: { mood: 'nervous', text: '「勇者在我城堡的護城河裡倒了 300 斤大蒜。現在整座城堡都是蒜味。」',
      left: { label: '駁回', fx: DENY, after: '伯爵搬去住在棺材裡，連吃飯都不出來。', next: 'shame' },
      right: { label: '理賠', fx: PAY, after: '伯爵請了清潔隊。清潔隊做了 300 斤蒜香麵包。', next: 'shame' } },
    shame: { mood: 'sad', text: '「最後，被勇者看到我沒化妝的樣子。我活了八百年，從來沒這麼丟臉過。申請精神損失。」',
      left: { label: '駁回', fx: DENY, after: '伯爵用斗篷遮著臉離開了。', next: null },
      right: { label: '理賠', fx: { g: -2, c: 1 }, learn: 'K3', after: '伯爵用理賠金買了一整套化妝品。鏡子裡還是看不到自己。', next: null },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '伯爵看了合約：「精神損失不賠？……人類真是殘忍。」', next: null } }
  } },

  { id: 'treant', who: 'treant', nodes: {
    start: { mood: 'sad', text: '「有個勇者在我身上刻了『阿爾文到此一遊』。現在全大陸的勇者都跑來刻字，我身上已經沒有空位了。」',
      left: { label: '駁回', fx: DENY, after: '老橡嘆了一口氣。風吹過的時候，身上的字沙沙作響。', next: 'wall' },
      right: { label: '理賠（磨平費）', fx: PAY, after: '工匠花了三天把老橡磨平，磨下來的木屑寫滿了人名。', next: 'regrow' } },
    wall: { mood: 'smug', text: '「既然不賠，我決定開放留言，刻一句收 1 G。」',
      left: { label: '這樣不太好', fx: { c: -1 }, after: '老橡很失望，把枝頭的鳥窩都抖掉了。', next: null },
      right: { label: '好主意', fx: { g: 1, t: 1 }, after: '老橡變成新手村的打卡景點。來刻字的勇者，順便把附近的魔物也打了。', next: 'confess' } },
    confess: { mood: 'nervous', text: '「今天有個勇者在我身上刻了告白……對象是骷髏將軍。我該轉告嗎？」',
      left: { label: '別多事', fx: { c: -1 }, after: '那行告白被下一位勇者的「到此一遊」蓋掉了。老橡覺得你很冷漠。', next: null },
      right: { label: '轉告', fx: { g: -1, t: -1 }, after: '骷髏將軍害羞得散成一地骨頭。那位勇者這週沒出任務，一直在樹下等回覆。（跑腿費公司出）', next: null } },
    regrow: { mood: 'shock', text: '「磨平之後長出新樹皮了。不過新樹皮上自己長出一行字：『理賠窗口到此一遊』。」',
      left: { label: '再磨掉', fx: { g: -1 }, after: '磨掉之後又長出來了，這次還多了一個愛心。', next: null },
      right: { label: '留著當廣告', fx: { c: 1, t: 1 }, after: '魔物們看到廣告來投保；勇者們看到廣告，知道附近有保險公司可以砸。', next: null } }
  } },

  { id: 'ghost', who: 'ghost', nodes: {
    start: { mood: 'sad', text: '「牧師把我住了三百年的房子淨化了。我現在無家可歸。」',
      left: { label: '駁回', fx: DENY, after: '幽靈小姐飄走了，經過的地方都變得很冷。', next: 'haunt' },
      right: { label: '理賠', fx: PAY, after: '幽靈小姐用理賠金找了新家。', next: 'newhome' } },
    haunt: { mood: 'smug', text: '「既然你們不賠，我只好暫時住在你們公司了。」',
      left: { label: '請你離開', fx: { t: 1 }, after: '幽靈小姐搬去冒險者公會鬧鬼。公會以為是你們派的。', next: null },
      right: { label: '歡迎入住', fx: { g: -1, c: 1 }, after: '檔案櫃的抽屜開始自己開關。會計遞了辭呈，被幽靈小姐收進了抽屜。', next: null } },
    newhome: { mood: 'nervous', text: '「謝謝理賠。我搬到新家了……不過新家好像是勇者的老家。」',
      left: { label: '快搬走', fx: { c: 1, t: 1 }, after: '幽靈小姐搬走了，勇者的媽媽說最近家裡比較不冷了。幽靈小姐覺得你很體貼，介紹朋友來投保。勇者則照常出門打怪。', next: null },
      right: { label: '就住那吧', fx: { c: -1, t: -2 }, set: 'ghostSpy', after: '勇者每天晚上都睡不好，出任務的次數少了一半。幽靈小姐覺得自己被當成工具，有點不開心。', next: null } }
  } },

  { id: 'trapper', who: 'trapper', nodes: {
    start: { mood: 'nervous', text: '「勇者發現：跳進我挖的陷阱洞，剛好會掉進寶物庫。現在他們把陷阱當電梯用。」',
      left: { label: '駁回', fx: DENY, after: '陷阱工匠在洞口插了一塊牌子：「這不是電梯」。勇者們以為是密碼。', next: 'toll' },
      right: { label: '理賠（填洞費）', fx: PAY, after: '洞填好了。工匠說，下一個陷阱一定會做得更好。', next: 'oops' } },
    toll: { mood: 'smug', text: '「既然填不起來，我想在洞口收費：跳一次 3 G。」',
      left: { label: '不行', fx: { g: -1 }, after: '勇者們繼續免費搭電梯，有人還在洞口排隊。寶物庫被搬走了一些，帳要算在公司頭上。', next: null },
      right: { label: '收吧', fx: { g: 2, t: 2 }, after: '勇者們乖乖付錢跳洞，跳完順便把寶物庫搬空了。', next: null } },
    oops: { mood: 'shock', text: '「新陷阱做好了，效果非常好。……今天早上抓到的是魔王。」',
      left: { label: '工傷你自己賠', fx: { c: -1 }, after: '工匠捧著全部家當跪在王座前。魔王看都沒看：「把洞填了。再有下次，你就住在裡面。」', next: null },
      right: { label: '公司來處理', fx: { g: -1 }, after: '你帶著禮盒去謝罪。魔王早就自己出來了，正蹲在洞口研究那個陷阱。', next: 'king' } },
    king: { who: 'king', mood: 'stern', text: '「那個陷阱……很好。放到城門口去。」',
      left: { label: '遵命', fx: { g: -1, t: -2 }, after: '城門口多了一個專抓勇者的洞，洞口還貼心地寫著「歡迎光臨」。（安裝費公司出）', next: null },
      right: { label: '太危險了', fx: { g: -1, c: 1 }, after: '魔王冷冷看了你一眼：「你在教我做事？」這個月薪水少了一截。魔物們倒是覺得你很照顧大家。', next: null } }
  } },

  { id: 'wolf', who: 'wolf', nodes: {
    start: { mood: 'sleepy', text: '「新手村的新手太多，狼不夠用。現在新手拿號碼牌排隊等我復活，我一天要復活 80 次。申請復活費。」',
      left: { label: '駁回', fx: DENY, after: '野狼拖著疲憊的身體回去上班。門口已經排到 37 號了。', next: 'number' },
      right: { label: '理賠', fx: { g: -2, c: 1 }, learn: 'K4', after: '野狼拿到 80 份復活費，開心地跑回去再被打 80 次。', next: 'number' },
      clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '野狼看完條款，決定把「復活」改成「裝死」。', next: 'number' } },
    number: { mood: 'proud', text: '「我們想限量：每天發 50 張號碼牌，抽到才能打狼。抽不到的……可以去打別的魔物。」',
      left: { label: '別害到別人', fx: { c: -1 }, after: '野狼繼續一天被打 80 次，打卡鐘都打壞了。有一隻狼累到退保了。', next: null },
      right: { label: '發吧', fx: { c: 1, t: 1 }, after: '抽不到號碼的新手跑去打史萊姆家。史萊姆一家寄來抗議信。', next: 'vip' } },
    vip: { mood: 'nervous', text: '「號碼牌太搶手，黑市開始賣『優先打狼券』。賣的人是……我們自己。」',
      left: { label: '這樣不行吧', fx: { c: -1 }, after: '野狼們低著頭把券收回來，尾巴也垂下來了。', next: null },
      right: { label: '分公司一成', fx: { g: 2, t: 1 }, after: '優先打狼券賣到缺貨。新手們越打越強，開始往地城深處走。', next: null } }
  } },

  { id: 'minotaur', who: 'minotaur', nodes: {
    start: { mood: 'angry', text: '「勇者把我的迷宮畫成地圖，在新手村賣 5 G 一張。我要申請智慧財產權！」',
      left: { label: '駁回', fx: DENY, after: '牛頭人買了一張自己迷宮的地圖，發現畫得比他記得的還清楚。', next: 'remodel' },
      right: { label: '理賠', fx: { g: -2, c: 1 }, after: '牛頭人很感動。他從來沒想過迷宮也有著作權。', next: 'remodel' } },
    remodel: { mood: 'stern', text: '「我想改建迷宮，讓那些地圖全部失效。工程費可以從保險出嗎？」',
      left: { label: '不行', fx: DENY, after: '牛頭人只好自己動手，把幾面牆漆成不同顏色。', next: null },
      right: { label: '出', fx: { g: -2, t: -1 }, after: '新迷宮完工。勇者們在裡面迷路了三天，有兩個至今還在裡面。', next: null } }
  } },

  { id: 'mom', who: 'mom', nodes: {
    start: { mood: 'happy', text: '「我是魔王的媽媽。想請問一下，我兒子的壽險受益人是誰？」',
      left: { label: '這是機密', fx: { c: -1 }, after: '魔王的媽媽笑咪咪地說：「沒關係，我會再來。」隔天，她幫幾位魔物朋友取消了保單。', next: 'call' },
      right: { label: '是您', fx: { c: 1, g: -1 }, after: '魔王的媽媽很滿意，給你帶了一盒餅乾。餅乾是黑色的。她還要你請她喝下午茶。', next: 'call' } },
    call: { who: 'king', mood: 'stern', text: '「我母親來過。她問了什麼？」',
      left: { label: '什麼都沒問', fx: { g: -1 }, after: '魔王盯著你看了很久：「在這座城裡，對我說謊的人不多。」隔天你的薪水少了一點。', next: null },
      right: { label: '她問壽險受益人', fx: { g: 2, t: 1 }, after: '魔王沉默了一會兒：「……受益人改成我母親。保額加倍。」消息傳出去，勇者們更想打倒魔王了。', next: null } }
  } },

  { id: 'dummy', who: 'dummy', nodes: {
    start: { mood: 'proud', text: '「勇者每天拿我練劍。被砍了十年，我把所有劍技都看會了。這算職業傷害，還是在職進修？」',
      left: { label: '算進修，不賠', fx: DENY, after: '木樁精靈點點頭，在心裡又複習了一次「迴旋斬」。', next: 'offer' },
      right: { label: '算職業傷害', fx: PAY, after: '木樁精靈用理賠金在地城開了一間道館。', next: 'dojo' } },
    offer: { mood: 'smug', text: '「勇者學院想挖角我去當劍術老師，月薪是你們理賠的十倍。」',
      left: { label: '去吧', fx: { t: 2 }, after: '勇者們的劍術突飛猛進。老師上課一動也不動，學生們說這叫「不動心」。', next: null },
      right: { label: '留下，我們加保', fx: { g: -2, t: -1 }, after: '木樁精靈留下了。勇者學院的練習場，從此只剩一根普通的木頭。', next: null } },
    dojo: { mood: 'happy', text: '「道館開張了！我教魔物劍術，史萊姆學得最快。」',
      left: { label: '收學費', fx: { g: 1, c: -1 }, after: '史萊姆們學會了所有劍技。可惜牠們沒有手。有幾隻魔物嫌學費太貴，退保了。', next: null },
      right: { label: '免費教', fx: { g: -1, c: 1, t: -1 }, after: '魔物們學會了格擋。勇者們發現，這週的魔物都很難打。（場地費公司出）', next: null } }
  } },

  { id: 'guild', who: 'guild', nodes: {
    start: { mood: 'stern', text: '「貴公司的客戶『骷髏將軍』本週擊倒新手冒險者 37 次。請負擔新手們的復活費。」',
      left: { label: '拒付', fx: { t: 2 }, after: '公會布告欄貼出：「魔物保險公司拒絕負責」。', next: 'deal' },
      right: { label: '付錢', fx: { g: -1, t: -1 }, after: '公會寄來一張感謝狀。魔王把它撕了。', next: 'deal' } },
    deal: { mood: 'smug', text: '「提議合作：勇者打地城前，我們先通知你們；你們分一成保費給公會。」',
      left: { label: '拒絕', fx: { t: 1 }, after: '公會代表聳聳肩：「那就照舊囉。」', next: null },
      right: { label: '合作', fx: { g: -1, c: -1, t: -2 }, after: '魔物們開始懷疑你是勇者那邊的人。', next: null } }
  } },

  { id: 'hero', who: 'hero', nodes: {
    start: { mood: 'angry', text: '「你們的寶箱怪咬了我。我要求魔物保險公司賠償。」',
      left: { label: '我們不保勇者', fx: { t: 1 }, after: '勇者在公會抱怨了一整個下午。', next: 'insure' },
      right: { label: '賠你，息事寧人', fx: { g: -1, c: -1, t: -1 }, learn: 'K5', after: '魔物們很不爽：「保險公司到底站哪邊？」', next: 'insure' },
      clause: { key: 'K5', label: '照條款：勇者不在承保範圍', fx: {}, after: '勇者：「什麼？還有這條？」默默把繃帶纏好。', next: 'insure' } },
    insure: { mood: 'sad', text: '「那……我可以投保嗎？我每天都在受傷。」',
      left: { label: '拒保', fx: { t: 1 }, after: '勇者失望地走了，出門時被門口的寶箱怪咬了一口。勇者記仇了。', next: null },
      right: { label: '承保', fx: { g: 2, c: -2, t: -1 }, set: 'heroClient', after: '勇者成了你們的客戶。魔物們很困惑。', next: null } }
  } }
];

// ---------- 突襲理賠（勇者出動量越高越常出現）----------
const RAIDS = [
  { who: 'wall', mood: 'sad', text: '「勇者每經過一面牆，都要敲敲看有沒有暗門。我是一面牆，我頭很痛。」', left: { label: '駁回', fx: DENY, after: '牆壁沉默了。牆壁本來就很沉默。' }, right: { label: '理賠', fx: PAY, after: '牆壁買了一塊牌子：「這裡沒有暗門」。勇者敲得更用力了。' } },
  { who: 'gargoyle', mood: 'sad', text: '「勇者爬到我頭上看風景，我的翅膀斷了。」', left: { label: '駁回', fx: DENY, after: '石像鬼一動也不動。牠在生氣。' }, right: { label: '理賠', fx: PAY, after: '石像鬼裝了新翅膀，還是飛不起來，因為牠是石頭。' } },
  { who: 'spider', mood: 'sad', text: '「勇者用火把燒了我的網。那是我織了三年的。」', left: { label: '駁回', fx: DENY, after: '蜘蛛重新開始織網。預計三年後完工。' }, right: { label: '理賠', fx: PAY, after: '蜘蛛買了防火的網。勇者改用剪刀。' } },
  { who: 'box', mood: 'shock', text: '「我只是一個普通的箱子。勇者以為我是寶箱怪，先砍了再說。」', left: { label: '駁回', fx: DENY, after: '普通的箱子：「我連魔物都不是……」' }, right: { label: '理賠', fx: PAY, after: '普通的箱子在身上寫了「我是普通的」。勇者砍得更起勁了。' } },
  { who: 'skeleton', mood: 'nervous', text: '「我的腿骨被勇者拿去開門了。他說這叫『骨頭鑰匙』。」', left: { label: '駁回', fx: DENY, after: '骷髏小兵單腳跳回崗位。' }, right: { label: '理賠', fx: PAY, after: '骷髏小兵換了一根新腿骨。是史萊姆一家捐的。（史萊姆沒有骨頭，所以不知道哪來的）' } },
  { who: 'worm', mood: 'shock', text: '「勇者挖寶的時候挖到我家。現在我家有天窗了。」', left: { label: '駁回', fx: DENY, after: '蚯蚓決定把天窗當成特色，開始收門票。' }, right: { label: '理賠', fx: PAY, after: '蚯蚓把天窗補好了，然後又被另一個勇者挖開。' } },
  { who: 'mirror', mood: 'sleepy', text: '「勇者對著我練習帥氣台詞，練了四個小時。申請精神損失。」', left: { label: '駁回', fx: DENY, after: '魔法鏡子把勇者的台詞錄了下來，打算當成證據。' }, right: { label: '理賠', fx: { g: -1, c: 1 }, learn: 'K3', after: '魔法鏡子用理賠金去做了心理諮商。' }, clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '魔法鏡子把合約照了一遍：「……白紙黑字，反過來也一樣。」' } },
  { who: 'fireslime', mood: 'angry', text: '「冰系法師把我凍成冰塊，拿去冰麥酒了。」', left: { label: '駁回', fx: DENY, after: '火焰史萊姆在麥酒桶裡慢慢解凍，覺得很屈辱。' }, right: { label: '理賠', fx: PAY, after: '火焰史萊姆買了保溫外套。' } },
  { who: 'golem', mood: 'sad', text: '「勇者問我謎語的答案，我老實說了，他還是把我打碎了。」', left: { label: '駁回', fx: DENY, after: '守門石像決定下次說錯的答案。' }, right: { label: '理賠', fx: PAY, after: '守門石像黏好了，只是臉有點歪。' } },
  { who: 'goblin', mood: 'sad', text: '「我只是去上個廁所，回來整個地城就被清空了，我的房間也被翻過了。」', left: { label: '駁回', fx: DENY, after: '迷路的哥布林決定以後憋著。' }, right: { label: '理賠', fx: PAY, after: '迷路的哥布林買了新床。上廁所時會把床帶著走。' } },
  { who: 'snail', mood: 'sad', text: '「勇者以為我殼上的寶石是掉落物，把整個殼拔走了。」', left: { label: '駁回', fx: DENY, after: '寶石蝸牛借住在普通的箱子裡。普通的箱子很開心終於有用處。' }, right: { label: '理賠', fx: { g: -2, c: 1 }, after: '寶石蝸牛換了新殼，這次是用石頭做的。' } },
  { who: 'skeleton', mood: 'angry', text: '「我被勇者打倒以後，排了三小時的隊才輪到復活。這段時間的薪水誰來付？」', left: { label: '駁回', fx: DENY, after: '骷髏小兵回到崗位，馬上又被打倒，重新排隊。' }, right: { label: '理賠', fx: { g: -1, c: 1 }, learn: 'K4', after: '骷髏小兵用理賠金買了復活快速通關。' }, clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '骷髏小兵：「我又不是要復活費，是要排隊費……好吧，差不多。」' } }
];

// ---------- 魔王的每週指令 ----------
const DIRECTIVES = [
  { text: '本週結束時，預算至少要有 6。', check: s => s.m.g >= 6 },
  { text: '本週結束時，投保魔物至少要有 6。', check: s => s.m.c >= 6 },
  { text: '本週結束時，勇者出動量不能超過 5。', check: s => s.m.t <= 5 },
  { text: '本週至少學會一條新條款。（魔王：「被坑過才會長大。」）', check: s => s.learnedThisWeek > 0 },
  { text: '本週結束時，投保魔物要比週一還多。', check: s => s.m.c > s.weekStart.c }
];

// ---------- 結局 ----------
const ENDINGS = {
  fired_g: { title: '預算見底，被開除了', desc: '魔王看著空空的金庫：「保險公司是用來賺錢的，你知道吧？」你被調去當寶箱怪。' },
  fired_c: { title: '魔物集體退保，被開除了', desc: '魔物們在城門口舉牌：「魔物保險公司只收錢不賠錢」。魔王覺得很丟臉。' },
  fired_t: { title: '勇者打進保險公司', desc: '勇者出動量破表。他們順路把保險公司也打了，還把每個檔案櫃都打開來看。' },
  peace: { title: '勇者走不出新手村', desc: '勇者們被大大小小的理賠糾紛拖住，到現在還在新手村寫報告。魔王城平安無事。' },
  client: { title: '勇者是我們的保戶', desc: '打到城門口的勇者突然停下來：「等等……打壞魔王城的話，我的保費會漲嗎？」他轉身回家了。' },
  shield: { title: '魔物之盾', desc: '投保的魔物們全體出動，擋在魔王城門口：「保單還沒到期，魔王不能死！」勇者被擋在門外。' },
  dragon: { title: '惡龍的八折友情', desc: '惡龍準時出現，一口火把勇者小隊吹回新手村。牠回頭對你眨眨眼：「記得打八折。」' },
  sleepy: { title: '失眠的勇者', desc: '勇者連續三週被幽靈小姐吵得睡不著，打到城門口就睡著了。魔物們輕手輕腳地把他抬回新手村。' },
  payout: { title: '全額理賠', desc: '魔王城被打爛了，但保了全險。魔王拿理賠金蓋了一座更大的城，還加裝了電梯。' },
  broke: { title: '魔王城與保險公司同歸於盡', desc: '魔王城被打爛了，公司卻付不出理賠金。魔王城被打爛，保險公司也被打爛了。' },
  flee: { title: '只來了三隻史萊姆', desc: '你號召魔物保衛魔王城，結果只來了三隻史萊姆。魔王城被打爛了，史萊姆們分裂成九隻，申請理賠。' }
};

return { WHO, CLAUSES, ARCS, RAIDS, DIRECTIVES, ENDINGS };
})();
