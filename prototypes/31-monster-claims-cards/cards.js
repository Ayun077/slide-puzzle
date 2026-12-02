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
  mom: { name: '魔王的媽媽', glyph: '媽', color: '#e59ac0' },
  guild: { name: '冒險者公會', glyph: '公', color: '#6f9fe0' },
  hero: { name: '勇者阿爾文', glyph: '勇', color: '#f0d27a' },
  king: { name: '魔王', glyph: '魔', color: '#9b6fd6' },
  imp: { name: '稽查員小惡魔', glyph: '惡', color: '#e07aa8' },
  gargoyle: { name: '石像鬼', glyph: '石', color: '#7d8a8f' },
  box: { name: '普通的箱子', glyph: '箱', color: '#a88b62' },
  skeleton: { name: '骷髏小兵', glyph: '骨', color: '#d8d4c6' },
  mirror: { name: '魔法鏡子', glyph: '鏡', color: '#9fd3e0' },
  fireslime: { name: '火焰史萊姆', glyph: '焰', color: '#f08a3c' },
  goblin: { name: '迷路的哥布林', glyph: '哥', color: '#7fa05a' }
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
    fever: { who: 'imp', noVerify: true, mood: 'shock', text: '「報告！最近一堆魔物故意讓自己分裂，想多領幾份理賠。要全面嚴查嗎？」',
      left: { label: '全面嚴查', fx: { g: 1, c: -1 }, after: '查到 30 件詐保，也誤抓了 5 隻本來就是雙胞胎的。', next: null },
      right: { label: '睜一隻眼閉一隻眼', fx: { g: -2, c: 1 }, after: '小惡魔聳聳肩：「反正錢是魔王的。」', next: null } },
    move: { noVerify: true, mood: 'happy', text: '「我們搬家了，新家在冒險者看不到的地方。可以降保費嗎？」',
      left: { label: '不降', fx: { g: 1, c: -1 }, after: '史萊姆一家搬回原本的地方：「反正都要付錢。」', next: null },
      right: { label: '降', fx: { g: -1, c: 1 }, after: '其他魔物聽說了，開始搶著「搬家」。', next: null } }
  } },

  { id: 'boss', who: 'boss', nodes: {
    start: { mood: 'sad', text: '「我的房間這週又被打爛了，本月第 4 次。照片我都洗好了。」',
      left: { label: '駁回', fx: DENY, after: '骷髏將軍把照片貼滿房間。下次勇者來會先看到。', next: 'weekly' },
      right: { label: '理賠', fx: PAY, after: '骷髏將軍用理賠金買了新王座。週五會被打爛。', next: 'weekly' } },
    weekly: { noVerify: true, mood: 'smug', text: '「我想加保『每週被打爛險』。保費月付，用骨頭付。」',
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
    ally: { noVerify: true, mood: 'smug', text: '「你們對我不錯。如果哪天勇者打到魔王城，我可以幫忙。保費打八折就好。」',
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
    intel: { noVerify: true, mood: 'smug', text: '「冒險者喝醉時會講下一站要打哪裡。要不要我們偷偷告訴你？情報費一袋金幣。」',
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
    wall: { noVerify: true, mood: 'smug', text: '「既然不賠，我決定開放留言，刻一句收 1 G。」',
      left: { label: '這樣不太好', fx: { c: -1 }, after: '老橡很失望，把枝頭的鳥窩都抖掉了。', next: null },
      right: { label: '好主意', fx: { g: 1, t: 1 }, after: '老橡變成新手村的打卡景點。來刻字的勇者，順便把附近的魔物也打了。', next: 'confess' } },
    confess: { noVerify: true, mood: 'nervous', text: '「今天有個勇者在我身上刻了告白……對象是骷髏將軍。我該轉告嗎？」',
      left: { label: '別多事', fx: { c: -1 }, after: '那行告白被下一位勇者的「到此一遊」蓋掉了。老橡覺得你很冷漠。', next: null },
      right: { label: '轉告', fx: { g: -1, t: -1 }, after: '骷髏將軍害羞得散成一地骨頭。那位勇者這週沒出任務，一直在樹下等回覆。（跑腿費公司出）', next: null } },
    regrow: { noVerify: true, mood: 'shock', text: '「磨平之後長出新樹皮了。不過新樹皮上自己長出一行字：『理賠窗口到此一遊』。」',
      left: { label: '再磨掉', fx: { g: -1 }, after: '磨掉之後又長出來了，這次還多了一個愛心。', next: null },
      right: { label: '留著當廣告', fx: { c: 1, t: 1 }, after: '魔物們看到廣告來投保；勇者們看到廣告，知道附近有保險公司可以砸。', next: null } }
  } },

  { id: 'ghost', who: 'ghost', nodes: {
    start: { mood: 'sad', text: '「牧師把我住了三百年的房子淨化了。我現在無家可歸。」',
      left: { label: '駁回', fx: DENY, after: '幽靈小姐飄走了，經過的地方都變得很冷。', next: 'haunt' },
      right: { label: '理賠', fx: PAY, after: '幽靈小姐用理賠金找了新家。', next: 'newhome' } },
    haunt: { noVerify: true, mood: 'smug', text: '「既然你們不賠，我只好暫時住在你們公司了。」',
      left: { label: '請你離開', fx: { t: 1 }, after: '幽靈小姐搬去冒險者公會鬧鬼。公會以為是你們派的。', next: null },
      right: { label: '歡迎入住', fx: { g: -1, c: 1 }, after: '檔案櫃的抽屜開始自己開關。會計遞了辭呈，被幽靈小姐收進了抽屜。', next: null } },
    newhome: { noVerify: true, mood: 'nervous', text: '「謝謝理賠。我搬到新家了……不過新家好像是勇者的老家。」',
      left: { label: '快搬走', fx: { c: 1, t: 1 }, after: '幽靈小姐搬走了，勇者的媽媽說最近家裡比較不冷了。幽靈小姐覺得你很體貼，介紹朋友來投保。勇者則照常出門打怪。', next: null },
      right: { label: '就住那吧', fx: { c: -1, t: -2 }, set: 'ghostSpy', after: '勇者每天晚上都睡不好，出任務的次數少了一半。幽靈小姐覺得自己被當成工具，有點不開心。', next: null } }
  } },

  { id: 'trapper', who: 'trapper', nodes: {
    start: { mood: 'nervous', text: '「勇者發現：跳進我挖的陷阱洞，剛好會掉進寶物庫。現在他們把陷阱當電梯用。」',
      left: { label: '駁回', fx: DENY, after: '陷阱工匠在洞口插了一塊牌子：「這不是電梯」。勇者們以為是密碼。', next: 'toll' },
      right: { label: '理賠（填洞費）', fx: PAY, after: '洞填好了。工匠說，下一個陷阱一定會做得更好。', next: 'oops' } },
    toll: { noVerify: true, mood: 'smug', text: '「既然填不起來，我想在洞口收費：跳一次 3 G。」',
      left: { label: '不行', fx: { g: -1 }, after: '勇者們繼續免費搭電梯，有人還在洞口排隊。寶物庫被搬走了一些，帳要算在公司頭上。', next: null },
      right: { label: '收吧', fx: { g: 2, t: 2 }, after: '勇者們乖乖付錢跳洞，跳完順便把寶物庫搬空了。', next: null } },
    oops: { noVerify: true, mood: 'shock', text: '「新陷阱做好了，效果非常好。……今天早上抓到的是魔王。」',
      left: { label: '工傷你自己賠', fx: { c: -1 }, after: '工匠捧著全部家當跪在王座前。魔王看都沒看：「把洞填了。再有下次，你就住在裡面。」', next: null },
      right: { label: '公司來處理', fx: { g: -1 }, after: '你帶著禮盒去謝罪。魔王早就自己出來了，正蹲在洞口研究那個陷阱。', next: 'king' } },
    king: { who: 'king', mood: 'stern', text: '「那個陷阱……很好。放到城門口去。」',
      left: { label: '遵命', fx: { g: -1, t: -2 }, after: '城門口多了一個專抓勇者的洞，洞口還貼心地寫著「歡迎光臨」。（安裝費公司出）', next: null },
      right: { label: '太危險了', fx: { g: -1, c: 1 }, after: '魔王冷冷看了你一眼：「你在教我做事？」這個月薪水少了一截。魔物們倒是覺得你很照顧大家。', next: null } }
  } },

  { id: 'mom', who: 'mom', nodes: {
    start: { mood: 'happy', text: '「我是魔王的媽媽。想請問一下，我兒子的壽險受益人是誰？」',
      left: { label: '這是機密', fx: { c: -1 }, after: '魔王的媽媽笑咪咪地說：「沒關係，我會再來。」隔天，她幫幾位魔物朋友取消了保單。', next: 'call' },
      right: { label: '是您', fx: { c: 1, g: -1 }, after: '魔王的媽媽很滿意，給你帶了一盒餅乾。餅乾是黑色的。她還要你請她喝下午茶。', next: 'call' } },
    call: { who: 'king', mood: 'stern', text: '「我母親來過。她問了什麼？」',
      left: { label: '什麼都沒問', fx: { g: -1 }, after: '魔王盯著你看了很久：「在這座城裡，對我說謊的人不多。」隔天你的薪水少了一點。', next: null },
      right: { label: '她問壽險受益人', fx: { g: 2, t: 1 }, after: '魔王沉默了一會兒：「……受益人改成我母親。保額加倍。」消息傳出去，勇者們更想打倒魔王了。', next: null } }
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
  } },

  // ---------- 擴充魔物故事線（10 條） ----------
  { id: 'mirror', who: 'mirror', nodes: {
    start: { mood: 'angry', text: '「勇者打怪前都在我面前整理髮型，把鏡面噴滿定型液。申請清潔費！」',
      left: { label: '駁回', fx: DENY, after: '魔法鏡子故意把每個勇者都照胖十公斤。', next: 'beauty' },
      right: { label: '理賠', fx: PAY, after: '鏡面擦得鋥亮，連對面的哥布林都開始在意穿搭了。', next: 'beauty' } },
    beauty: { noVerify: true, mood: 'smug', text: '「我發現加上『美顏濾鏡』，魔物們都會排隊來照鏡子。公司要投資魔鏡美顏館嗎？」',
      left: { label: '我們是保險公司', fx: { c: -1 }, after: '魔法鏡子很失望，照出來的你瞬間老了十歲。', next: null },
      right: { label: '投資一筆', fx: { g: -1, c: 2 }, after: '魔鏡美顏館大爆滿，連骷髏將軍都排隊來修黑眼圈。', next: null } }
  } },

  { id: 'fireslime', who: 'fireslime', nodes: {
    start: { mood: 'nervous', text: '「我路過地城木橋時打了個噴嚏，整座橋燒光了。勇者說我害他們摔進河裡，要索賠！」',
      left: { label: '勇者自己沒看路', fx: { t: 1 }, after: '冒險者公會貼出警告：「過橋前請先滅火」。', next: 'fireins' },
      right: { label: '幫勇者付醫藥費', fx: { g: -2, c: -1, t: -1 }, learn: 'K5', after: '魔物們傻眼：「我們保費是拿去賠勇者的嗎？」', next: 'fireins' },
      clause: { key: 'K5', label: '照條款：勇者不在承保範圍', fx: {}, after: '火焰史萊姆鬆了一口氣，差點又把申請書點著。', next: 'fireins' } },
    fireins: { noVerify: true, mood: 'happy', text: '「既然我都這麼容易燒東西，不如推出『地城防火險』，我來當代言人！」',
      left: { label: '太危險了', fx: { c: -1 }, after: '火焰史萊姆失落地去幫員工餐廳燒開水了。', next: null },
      right: { label: '核准上架', fx: { g: 2, t: 1 }, after: '地城防火險熱賣！只是每次火焰史萊姆簽名都會燒掉一份保單。', next: null } }
  } },

  { id: 'gargoyle', who: 'gargoyle', nodes: {
    start: { mood: 'angry', text: '「我在屋頂裝雕像裝太敬業，鴿子在我頭上築了三個巢！申請尊嚴受損的精神損失！」',
      left: { label: '駁回', fx: DENY, after: '石像鬼氣得動了一下，嚇飛了五隻鴿子和一個勇者。', next: 'watch' },
      right: { label: '理賠', fx: { g: -2, c: 1 }, learn: 'K3', after: '石像鬼用理賠金買了防鳥刺，戴在頭上像皇冠。', next: 'watch' },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '石像鬼盯著合約石化了三分鐘，默默接受了。', next: 'watch' } },
    watch: { noVerify: true, mood: 'stern', text: '「既然整天蹲屋頂，我可以兼職幫公司盯梢，看到勇者就丟石頭通報。」',
      left: { label: '砸到自己人怎麼辦', fx: { c: -1 }, after: '石像鬼垂下石頭翅膀飛回屋頂。', next: null },
      right: { label: '聘為高空哨兵', fx: { g: -1, t: -1, c: 1 }, after: '每次勇者靠近，屋頂就降下精準的鵝卵石警報。', next: null } }
  } },

  { id: 'goblin', who: 'goblin', nodes: {
    start: { mood: 'nervous', text: '「我在自家地城迷路了，不小心走出大門逛進新手村。村民以為我是迷路小孩，塞給我三顆糖。」',
      left: { label: '你沒受傷啊，駁回', fx: DENY, after: '迷路的哥布林轉身離開，結果走進了公司的儲藏室。', next: 'map' },
      right: { label: '理賠（買指南針）', fx: PAY, after: '哥布林拿著指南針走出去，這次順利走進了魔王的衣櫃。', next: 'map' } },
    map: { noVerify: true, mood: 'happy', text: '「其實我在新手村聽說勇者團長最怕黑！我們把地城火把全吹熄怎麼樣？」',
      left: { label: '魔物也會跌倒', fx: { c: -1 }, after: '哥布林只好自己提著燈籠繼續迷路。', next: null },
      right: { label: '全面節電熄燈', fx: { g: 1, t: -1, c: -1 }, after: '地城省下一筆燈油費，勇者嚇得不敢進門，但有隻魔物摸黑撞牆退保了。', next: null } }
  } },

  { id: 'box', who: 'box', nodes: {
    start: { mood: 'sad', text: '「我只是個裝藥草的普通木箱，勇者每次進門都要先砍我三刀確認我不是寶箱怪！」',
      left: { label: '駁回', fx: DENY, after: '普通箱子默默用膠帶把自己黏起來。', next: 'upgrade' },
      right: { label: '理賠（補木板）', fx: PAY, after: '普通箱子換上了橡木板，看起來更像高級寶箱了。', next: 'upgrade' } },
    upgrade: { noVerify: true, mood: 'angry', text: '「受夠了！既然每次都要被砍，我想申請補助裝一排假牙，正式轉職當寶箱怪！」',
      left: { label: '你還是當好箱子吧', fx: { c: -1 }, after: '普通箱子嘆了口氣，繼續安靜地挨刀。', next: null },
      right: { label: '核發轉職補助', fx: { g: -1, c: 2, t: 1 }, after: '地城多了一隻新手寶箱怪，咬人咬得特別起勁，冒險者也更警覺了。', next: null } }
  } },

];

// ---------- 突襲理賠（勇者出動量越高越常出現）----------
const RAIDS = [
  { who: 'gargoyle', mood: 'sad', text: '「勇者爬到我頭上看風景，我的翅膀斷了。」', left: { label: '駁回', fx: DENY, after: '石像鬼一動也不動。牠在生氣。' }, right: { label: '理賠', fx: PAY, after: '石像鬼裝了新翅膀，還是飛不起來，因為牠是石頭。' } },
  { who: 'box', mood: 'shock', text: '「我只是一個普通的箱子。勇者以為我是寶箱怪，先砍了再說。」', left: { label: '駁回', fx: DENY, after: '普通的箱子：「我連魔物都不是……」' }, right: { label: '理賠', fx: PAY, after: '普通的箱子在身上寫了「我是普通的」。勇者砍得更起勁了。' } },
  { who: 'skeleton', mood: 'nervous', text: '「我的腿骨被勇者拿去開門了。他說這叫『骨頭鑰匙』。」', left: { label: '駁回', fx: DENY, after: '骷髏小兵單腳跳回崗位。' }, right: { label: '理賠', fx: PAY, after: '骷髏小兵換了一根新腿骨。是史萊姆一家捐的。（史萊姆沒有骨頭，所以不知道哪來的）' } },
  { who: 'mirror', mood: 'sleepy', text: '「勇者對著我練習帥氣台詞，練了四個小時。申請精神損失。」', left: { label: '駁回', fx: DENY, after: '魔法鏡子把勇者的台詞錄了下來，打算當成證據。' }, right: { label: '理賠', fx: { g: -1, c: 1 }, learn: 'K3', after: '魔法鏡子用理賠金去做了心理諮商。' }, clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '魔法鏡子把合約照了一遍：「……白紙黑字，反過來也一樣。」' } },
  { who: 'fireslime', mood: 'angry', text: '「冰系法師把我凍成冰塊，拿去冰麥酒了。」', left: { label: '駁回', fx: DENY, after: '火焰史萊姆在麥酒桶裡慢慢解凍，覺得很屈辱。' }, right: { label: '理賠', fx: PAY, after: '火焰史萊姆買了保溫外套。' } },
  { who: 'goblin', mood: 'sad', text: '「我只是去上個廁所，回來整個地城就被清空了，我的房間也被翻過了。」', left: { label: '駁回', fx: DENY, after: '迷路的哥布林決定以後憋著。' }, right: { label: '理賠', fx: PAY, after: '迷路的哥布林買了新床。上廁所時會把床帶著走。' } },
  { who: 'skeleton', mood: 'angry', text: '「我被勇者打倒以後，排了三小時的隊才輪到復活。這段時間的薪水誰來付？」', left: { label: '駁回', fx: DENY, after: '骷髏小兵回到崗位，馬上又被打倒，重新排隊。' }, right: { label: '理賠', fx: { g: -1, c: 1 }, learn: 'K4', after: '骷髏小兵用理賠金買了復活快速通關。' }, clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '骷髏小兵：「我又不是要復活費，是要排隊費……好吧，差不多。」' } },
  { who: 'mimic', mood: 'shock', text: '「盜賊用撬鎖工具把我舌頭夾到了！現在咬人都會大德頭！」', left: { label: '駁回', fx: DENY, after: '寶箱怪委屈地嗚嗚叫，咬人變成「咬銀」。' }, right: { label: '理賠看牙醫', fx: PAY, after: '寶箱怪裝了亮晶晶的金牙，更有自信了。' } },
  { who: 'slime', mood: 'nervous', text: '「勇者把我們當史萊姆球踢了半場足球！我們暈車想吐！」', left: { label: '駁回', fx: DENY, after: '史萊姆一家決定改練守門員。' }, right: { label: '理賠暈車藥', fx: PAY, after: '史萊姆吃了藥，從此變成有彈性的反彈球。' } },
  { who: 'tavern', mood: 'angry', text: '「勇者在我店裡開慶功宴，跳上桌子把吊燈撞斷了！」', left: { label: '駁回', fx: DENY, after: '哥布林酒館把桌子釘死在地板上。' }, right: { label: '理賠換吊燈', fx: { g: -2, c: 1 }, learn: 'K2', after: '酒館換了一盞超重鐵吊燈，還辦了開幕派對。' }, clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '老闆摸摸鼻子：「好吧，慶功宴折扣是我發的傳單。」' } },
  { who: 'treant', mood: 'shock', text: '「勇者想生營火，順手折了我三根樹枝去烤棉花糖！」', left: { label: '駁回', fx: DENY, after: '樹人老橡氣得把落葉全抖進勇者的湯裡。' }, right: { label: '理賠營養液', fx: PAY, after: '老橡長出新樹枝，還順便結了幾顆超酸的果子。' } },
  { who: 'boss', mood: 'angry', text: '「勇者打完我還把我的披風剪去當紀念品！這是赤裸裸的羞辱，申請精神損失！」', left: { label: '駁回', fx: DENY, after: '骷髏將軍拿桌布披在肩上繼續站崗。' }, right: { label: '理賠訂製新披風', fx: { g: -2, c: 1 }, learn: 'K3', after: '新披風印著「禁止剪取」四個大字。' }, clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '骷髏將軍咬牙切齒：「好，那我下次自己拿骨頭縫披風！」' } }
];

// ---------- 無保單硬凹（未出現在上方保戶名冊，卻來申請理賠） ----------
const FRAUDS = [
  { who: 'goblin', mood: 'smug', text: '「我被勇者搶走一雙草鞋！賠我一雙新的！……保單編號？我記在心裡。」', left: { label: '駁回', fx: DENY, after: '哥布林咕噥著走了。其實牠根本沒保。' }, right: { label: '理賠', fx: PAY, after: '哥布林拿了錢在門口大笑：「免費的錢真好賺！」' }, caught: '你指著保戶名冊：「上面沒有你。」哥布林乾笑兩聲，轉身開溜。' },
  { who: 'mimic', mood: 'nervous', text: '「我是從隔壁地城搬來的寶箱怪，鎖頭生鏽了申請修繕費。」', left: { label: '駁回', fx: DENY, after: '牠把蓋子闔上，默默滑回隔壁地城。' }, right: { label: '理賠', fx: PAY, after: '隔壁地城的寶箱怪拿到錢，連夜回老家炫耀。' }, caught: '你查了名冊：「這是隔壁地城的，沒在我們這投保。」牠羞愧地裝成普通箱子。' },
  { who: 'slime', mood: 'happy', text: '「聽說你們賠得很爽快？我只是路過，順便申請『被風吹散水份』理賠。」', left: { label: '駁回', fx: DENY, after: '路過的水史萊姆滑走了。' }, right: { label: '理賠', fx: PAY, after: '你替牠買了一瓶礦泉水，牠開心地喝掉了。' }, caught: '「保戶名冊沒有你喔。」水史萊姆瞬間攤成一灘，裝作自己是一灘水。' },
  { who: 'gargoyle', mood: 'stern', text: '「我站在屋頂吹風五百年，風濕了。這算職業傷害吧？」', left: { label: '駁回', fx: DENY, after: '石像鬼飛回屋頂繼續吹風。' }, right: { label: '理賠', fx: PAY, after: '石像鬼拿了錢去買膏藥，貼在石頭上。' }, caught: '「屋頂雕像不算投保魔物。」石像鬼一秒定格，假裝自己只是裝飾品。' },
  { who: 'fireslime', mood: 'angry', text: '「我剛剛不小心把自己點著了！快賠我滅火器！」', left: { label: '駁回', fx: DENY, after: '火焰史萊姆自己燒完就冷靜下來了。' }, right: { label: '理賠', fx: PAY, after: '你給了牠一筆錢，牠跑去買了更多木炭。' }, caught: '「你本來就是火，而且名冊裡沒你。」火焰史萊姆噗地熄掉一半，溜了。' },
  { who: 'skeleton', mood: 'nervous', text: '「我的肋骨少了一根！……其實是借給朋友當湯匙，但你們應該會賠吧？」', left: { label: '駁回', fx: DENY, after: '骷髏小兵自己去廚房找回了肋骨。' }, right: { label: '理賠', fx: PAY, after: '牠拿理賠金買了一把真正的湯匙。' }, caught: '「名冊沒有你，而且那是你借人的。」骷髏小兵喀啦喀啦地散了一地又自己拼回去。' },
  { who: 'box', mood: 'smug', text: '「我是新進寶箱怪！剛剛自己把蓋子夾壞了，請火速理賠！」', left: { label: '駁回', fx: DENY, after: '木箱默默滑回牆角，其實它根本沒張嘴。' }, right: { label: '理賠', fx: PAY, after: '一個沒買保險的普通木箱白賺了一筆木工費。' }, caught: '「你只是個沒保單的木箱吧！」木箱蓋子彈開，裡面只掉出一把雜草。' },
  { who: 'mirror', mood: 'smug', text: '「我照到一個長得太醜的勇者，鏡面出現心理陰影！賠錢！」', left: { label: '駁回', fx: DENY, after: '鏡子哼了一聲，把自己轉向牆壁。' }, right: { label: '理賠', fx: PAY, after: '沒投保的鏡子拿了錢去鑲金邊。' }, caught: '「名冊上沒有這面鏡子。」鏡子一慌，不小心反射出自己昨天偷溜進來的畫面。' },
  { who: 'treant', mood: 'happy', text: '「我是老橡樹的鄰居小樹苗！今天落葉太多，申請掉髮慰問金！」', left: { label: '駁回', fx: DENY, after: '小樹苗搖搖葉子走了。' }, right: { label: '理賠', fx: PAY, after: '你替路邊沒投保的野生樹買了肥料。' }, caught: '「路邊行道樹不在承保名冊裡！」小樹苗連忙把根拔起來跑回森林。' }
];

// ---------- 魔王的每週指令 ----------
const DIRECTIVES = [
  { text: '本週結束時，預算至少要有 6。', check: s => s.m.g >= 6 },
  { text: '本週結束時，投保魔物至少要有 6。', check: s => s.m.c >= 6 },
  { text: '本週結束時，勇者出動量不能超過 5。', check: s => s.m.t <= 5 },
  { text: '本週學會 1 條新條款，或蓋出 2 次法務藍章。', check: s => s.learnedThisWeek > 0 || s.clauseUsedThisWeek >= 2 },
  { text: '本週結束時，投保魔物要比週一還多。', check: s => s.m.c > s.weekStart.c },
  { text: '本週至少識破 1 件無保單硬凹理賠。', check: s => s.fraudsThisWeek >= 1 },
  { text: '本週結束時，預算要比週一還多（或維持 10）。', check: s => s.m.g > s.weekStart.g || s.m.g >= 10 },
  { text: '本週防禦準備金至少增加 5 G。', check: s => (s.reserve - s.weekStartReserve) >= 5 },
  { text: '本週結束時，預算與投保魔物皆至少為 5。', check: s => s.m.g >= 5 && s.m.c >= 5 },
  { text: '本週整週突襲理賠不超過 2 件。', check: s => s.raidsThisWeek <= 2 }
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
  sleepy: { title: '失眠的勇者', desc: '勇者連續兩週被幽靈小姐吵得睡不著，打到城門口就睡著了。魔物們輕手輕腳地把他抬回新手村。' },
  payout: { title: '全額理賠', desc: '魔王城被打爛了，但保了全險。魔王拿理賠金蓋了一座更大的城，還加裝了電梯。' },
  broke: { title: '魔王城與保險公司同歸於盡', desc: '魔王城被打爛了，公司卻付不出理賠金。魔王城被打爛，保險公司也被打爛了。' },
  flee: { title: '只來了三隻史萊姆', desc: '你號召魔物保衛魔王城，結果只來了三隻史萊姆。魔王城被打爛了，史萊姆們分裂成九隻，申請理賠。' }
};

return { WHO, CLAUSES, ARCS, RAIDS, FRAUDS, DIRECTIVES, ENDINGS };
})();
