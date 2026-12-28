// 《魔物保險公司：理賠窗口》卡片內容
// fx：g 現金、c 保戶、t 勇者（越高越糟）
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
      left: { label: '誰叫你長得像寶箱', fx: DENY, after: '咪咪氣到把自己反鎖，整晚終於沒人開得動。', next: 'union' },
      right: { label: '賠錢買潤滑油', fx: { g: -2, c: 1 }, learn: 'K3', after: '蓋子一開一闔超順滑，三秒後又被盜賊開了。', next: 'friends' },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '咪咪看了看合約，默默把蓋子闔上：「……好吧，白紙黑字。」', next: 'friends' } },
    union: { who: 'mimicUnion', mood: 'angry', text: '「咪咪的事我們聽說了。全體寶箱怪罷工：從今天起，我們改當普通的箱子。」',
      left: { label: '不讓步', stamp: 'deny', fx: { c: -2, t: -1 }, after: '冒險者們歡呼：終於可以安心開寶箱了。（但開了也是空的）', next: 'empty' },
      right: { label: '發慰問金', fx: { g: -2, c: 2 }, after: '寶箱怪們復工了，咬人比以前更有精神。', next: null } },
    empty: { who: 'guild', mood: 'stern', text: '「最近地城的寶箱都是空的，冒險者們很沮喪。貴公司是不是動了什麼手腳？」',
      left: { label: '關我們什麼事', stamp: 'deny', fx: { t: 1 }, after: '公會決定派更多冒險者出門，去找「真正的寶箱」。', next: null },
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
      left: { label: '自己灌水泥', fx: DENY, after: '牠們真的灌了水泥，現在勇者改在上面玩滑板。', next: 'split' },
      right: { label: '賠錢重種草皮', fx: { g: -1, c: 1, t: 2 }, after: '草皮插上「勿踐踏」，勇者以為是任務踩更兇。', next: 'split' } },
    split: { mood: 'nervous', text: '「我被打到分裂成 8 隻了。請問每一隻都可以申請理賠嗎？」',
      left: { label: '一戶只賠一份', fx: DENY, after: '8 隻史萊姆排成一排瞪著你。很黏的那種瞪。', next: 'move' },
      right: { label: '每隻都賠', fx: { g: -3, c: 2 }, learn: 'K1', set: 'slimeEight', after: '消息傳開，魔物界掀起一陣「分裂熱」。', next: 'fever' },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '8 隻史萊姆看了合約，默默合體回 1 隻。', next: 'move' } },
    fever: { who: 'imp', noVerify: true, mood: 'shock', text: '「報告！最近一堆魔物故意讓自己分裂，想多領幾份理賠。要全面嚴查嗎？」',
      left: { label: '全面嚴查', fx: { g: 1, c: -1 }, after: '查到 30 件詐保，也誤抓了 5 隻本來就是雙胞胎的。', next: null },
      right: { label: '睜一隻眼閉一隻眼', fx: { g: -2, c: 1 }, after: '小惡魔聳聳肩：「反正錢是魔王的。」', next: null }, clause: { key: 'K1', label: '照條款：每戶一份', fx: {}, after: '小惡魔把條款貼在門口。排隊的魔物看完，一隻一隻合了回去。', next: null } },
    move: { noVerify: true, mood: 'happy', text: '「我們搬家了，新家在冒險者看不到的地方。可以降保費嗎？」',
      left: { label: '不降', stamp: 'deny', fx: { g: 1, c: -1 }, after: '史萊姆一家搬回原本的地方：「反正都要付錢。」', next: null },
      right: { label: '降', fx: { g: -1, c: 1 }, after: '其他魔物聽說了，開始搶著「搬家」。', next: null } }
  } },

  { id: 'boss', who: 'boss', nodes: {
    start: { mood: 'sad', text: '「我的房間這週又被打爛了，本月第 4 次。照片我都洗好了。」',
      left: { label: '常客沒有打折', stamp: 'deny', fx: { c: -1, t: 1 }, after: '將軍把現場照貼滿牆，勇者進門以為是戰績牆。', next: 'weekly' },
      right: { label: '賠新王座', fx: { g: -2 }, after: '新王座超氣派，預計週五準時被打爛。', next: 'weekly' }, clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '將軍翻出上個月的理賠單：「這戶……好像已經賠過了。」', next: 'weekly' } },
    weekly: { noVerify: true, mood: 'smug', text: '「我想加保『每週被打爛險』。保費月付，用骨頭付。」',
      left: { label: '拒保', fx: DENY, after: '骷髏將軍喀啦喀啦地走了。', next: null },
      right: { label: '承保', fx: { g: 2, t: 1 }, after: '你收到一箱骨頭。會計問你這要怎麼入帳。有了保險，骷髏將軍挑釁勇者更大膽了。', next: 'seven' } },
    seven: { mood: 'angry', text: '「本週被打爛了 7 次。勇者們好像把我當練習木樁。照合約，請理賠。」',
      left: { label: '超出合理次數', stamp: 'deny', fx: { c: -2 }, after: '骷髏將軍在房門口貼了「本日公休」。勇者照樣進來了。', next: 'revive' },
      right: { label: '照賠 7 次', fx: { g: -3, c: 1 }, learn: 'K1', after: '會計看著帳本，默默把骨頭箱推回你桌上。', next: 'revive' },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '骷髏將軍數了數手指骨：「一戶一份……我只有一戶。」', next: 'revive' } },
    revive: { mood: 'nervous', text: '「還有，我這週復活了 7 次，每次都要付復活費。這也算吧？」',
      left: { label: '駁回', fx: DENY, after: '骷髏將軍決定下次被打倒就躺著不起來。（三秒後起來了）', next: null },
      right: { label: '理賠', fx: { g: -2, c: 1 }, learn: 'K4', after: '骷髏將軍買了復活季票，打九折。', next: null },
      clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '骷髏將軍：「早知道就不要復活了。」然後又復活了。', next: null } }
  } },

  { id: 'dragon', who: 'dragon', nodes: {
    start: { mood: 'sad', text: '「勇者偷走我 3 枚金幣。我有 10 萬枚，但那 3 枚是我最喜歡的。」',
      left: { label: '十萬枚少三枚不賠', fx: DENY, after: '惡龍掏出小本本記下你名字。龍的記性很好。', next: 'threat' },
      right: { label: '補你三枚新的', fx: PAY, after: '牠放回金山看了十分鐘：「嗯，順眼多了。」', next: 'sign' }, clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '巴洛斯承認那 3 枚跟別的一樣大。牠只是捨不得。', next: 'threat' } },
    threat: { mood: 'angry', text: '「把那 3 枚金幣賠來。不然我燒掉你們公司。」',
      left: { label: '不賠', fx: { c: -2 }, after: '檔案室燒掉一半。好消息是，那一半裡有很多還沒結案的申請。可惜也燒掉了不少保戶資料，幾位魔物乾脆退保。', next: null },
      right: { label: '賠', fx: { g: -2 }, after: '惡龍滿意地離開，順便烤熟了門口的史萊姆。（已復活）', next: 'sign' } },
    sign: { mood: 'shock', text: '「勇者看到我門口『這裡有寶藏』的招牌，衝進來搬走 3 箱金幣！」',
      left: { label: '駁回', fx: DENY, after: '惡龍把招牌換成「這裡沒有寶藏」。勇者來得更多了。', next: null },
      right: { label: '理賠', fx: { g: -3, c: 1, t: 1 }, learn: 'K2', after: '惡龍收下理賠金，買了一塊更大的招牌。', next: 'ally' },
      clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '惡龍：「那是裝飾！」你：「合約第 2 條。」惡龍默默把招牌收起來了。', next: 'ally' } },
    ally: { noVerify: true, mood: 'smug', text: '「你們對我不錯。如果哪天勇者打到魔王城，我可以幫忙。保費打八折就好。」',
      left: { label: '不用了', stamp: 'deny', fx: { t: 1 }, after: '惡龍聳聳肩，翅膀搧起一陣風，吹亂了你的文件。惡龍不太高興，跑去跟冒險者閒聊了魔王城後門的位置。', next: null },
      right: { label: '成交', fx: { g: -2 }, set: 'dragonAlly', after: '惡龍在你的名片背面簽了名。爪印有點燙。', next: null } }
  } },

  { id: 'tavern', who: 'tavern', nodes: {
    start: { mood: 'angry', text: '「冒險者喝光 12 桶麥酒沒付錢，還說『這是隱藏寶箱裡的道具』。」',
      left: { label: '酒桶別放角落', fx: { g: 2, c: -1 }, after: '酒館貼公告：「這不是隱藏寶箱，請結帳。」', next: 'promo' },
      right: { label: '賠你酒錢', fx: PAY, after: '哥布林舉杯敬你——喝的是勇者剩的那半桶。', next: 'promo' }, clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '老闆看著門口那張「勇者免費試喝」的海報，慢慢撕了下來。', next: 'promo' } },
    promo: { mood: 'sad', text: '「我們推出『勇者半價、喝到飽』，結果被吃垮了。可以理賠嗎？」',
      left: { label: '駁回', fx: { c: -1, t: -2 }, after: '酒館改推「勇者原價、喝一杯」。冒險者全跑光了。', next: 'intel' },
      right: { label: '理賠', fx: { g: -2, c: 1, t: 1 }, learn: 'K2', after: '酒館用理賠金辦了「勇者半價第二彈」。', next: 'intel' },
      clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '老闆看了合約：「自己招來的……好吧，是我們招的。」', next: 'intel' } },
    intel: { noVerify: true, mood: 'smug', text: '「冒險者喝醉時會講下一站要打哪裡。要不要我們偷偷告訴你？情報費一袋金幣。」',
      left: { label: '不需要', stamp: 'deny', fx: { c: -1 }, after: '哥布林們聳聳肩，繼續擦杯子，耳朵卻豎得很高。哥布林覺得被看不起，有一位退保了。', next: null },
      right: { label: '買情報', fx: { g: -1, t: -2 }, after: '你提前通知魔物們躲起來。勇者撲了個空，在空房間裡開了一場檢討會。', next: null } }
  } },

  { id: 'vampire', who: 'vampire', nodes: {
    start: { mood: 'angry', text: '「勇者一進門就把窗簾全拉開。我現在全身都是燒傷。」',
      left: { label: '建議改買防曬', fx: DENY, after: '伯爵躲在衣櫃裡嘶嘶叫，順手把保單撕了。', next: 'garlic' },
      right: { label: '賠雙層遮光簾', fx: PAY, after: '窗簾超遮光，伯爵拉上後自己也看不到路撞牆。', next: 'garlic' } },
    garlic: { mood: 'nervous', text: '「勇者在我城堡的護城河裡倒了 300 斤大蒜。現在整座城堡都是蒜味。」',
      left: { label: '駁回', fx: DENY, after: '伯爵搬去住在棺材裡，連吃飯都不出來。', next: 'shame' },
      right: { label: '理賠', fx: { g: -1 }, after: '伯爵請了清潔隊。清潔隊做了 300 斤蒜香麵包。', next: 'shame' }, clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '伯爵說蒜味傷的是自尊。你指了指「自尊」那一行。', next: 'shame' } },
    shame: { mood: 'sad', text: '「最後，被勇者看到我沒化妝的樣子。我活了八百年，從來沒這麼丟臉過。申請精神損失。」',
      left: { label: '駁回', fx: DENY, after: '伯爵用斗篷遮著臉離開了。', next: null },
      right: { label: '理賠', fx: { g: -2, c: 1 }, learn: 'K3', after: '伯爵用理賠金買了一整套化妝品。鏡子裡還是看不到自己。', next: null },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '伯爵看了合約：「精神損失不賠？……人類真是殘忍。」', next: null } }
  } },

  { id: 'treant', who: 'treant', nodes: {
    start: { mood: 'sad', text: '「有個勇者在我身上刻了『阿爾文到此一遊』。現在全大陸的勇者都跑來刻字，我身上已經沒有空位了。」',
      left: { label: '算自然紋路', fx: DENY, after: '風一吹，整棵樹都在沙沙唸勇者名單。', next: 'wall' },
      right: { label: '賠錢刨平', fx: { g: -1, c: 1, t: 2 }, after: '刨完乾淨溜溜，隔天勇者誇這塊新牆真好寫。', next: 'regrow' }, clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '老橡數了數身上的刻字，七十二個。最後領走一份。', next: 'wall' } },
    wall: { noVerify: true, mood: 'smug', text: '「既然不賠，我決定開放留言，刻一句收 1 G。」',
      left: { label: '這樣不太好', stamp: 'deny', fx: { c: -1 }, after: '老橡很失望，把枝頭的鳥窩都抖掉了。', next: null },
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
      left: { label: '超渡不算災損', stamp: 'deny', fx: { g: 2, c: -1 }, after: '幽靈小姐默默飄走，窗口冷氣費直接省一半。', next: 'haunt' },
      right: { label: '賠搬家費', fx: PAY, after: '她用理賠金租了凶宅，房東還幫她打八折。', next: 'newhome' } },
    haunt: { noVerify: true, mood: 'smug', text: '「既然你們不賠，我只好暫時住在你們公司了。」',
      left: { label: '請你離開', stamp: 'deny', fx: { t: 1 }, after: '幽靈小姐搬去冒險者公會鬧鬼。公會以為是你們派的。', next: null },
      right: { label: '歡迎入住', fx: { g: -1, c: 1 }, after: '檔案櫃的抽屜開始自己開關。會計遞了辭呈，被幽靈小姐收進了抽屜。', next: null } },
    newhome: { noVerify: true, mood: 'nervous', text: '「謝謝理賠。我搬到新家了……不過新家好像是勇者的老家。」',
      left: { label: '快搬走', fx: { c: 1, t: 1 }, after: '幽靈小姐搬走了，勇者的媽媽說最近家裡比較不冷了。幽靈小姐覺得你很體貼，介紹朋友來投保。勇者則照常出門打怪。', next: null },
      right: { label: '就住那吧', fx: { c: -1, t: -2 }, set: 'ghostSpy', after: '勇者每天晚上都睡不好，出任務的次數少了一半。幽靈小姐覺得自己被當成工具，有點不開心。', next: null } }
  } },

  { id: 'trapper', who: 'trapper', nodes: {
    start: { mood: 'nervous', text: '「勇者發現：跳進我挖的陷阱洞，剛好會掉進寶物庫。現在他們把陷阱當電梯用。」',
      left: { label: '算設計疏失', stamp: 'deny', fx: DENY, after: '工匠插牌「這不是電梯」，勇者以為是密碼猛跳。', next: 'toll' },
      right: { label: '賠填洞費', fx: { g: -2, t: -1 }, after: '洞填平了，勇者投訴「地城動線變差，差評」。', next: 'oops' }, clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '工匠看著合約，又看著自己挖的洞，沒有話說。', next: 'toll' } },
    toll: { noVerify: true, mood: 'smug', text: '「既然填不起來，我想在洞口收費：跳一次 3 G。」',
      left: { label: '不行', fx: { g: -1 }, after: '勇者們繼續免費搭電梯，有人還在洞口排隊。寶物庫被搬走了一些，帳要算在公司頭上。', next: null },
      right: { label: '收吧', fx: { g: 2, t: 2 }, after: '勇者們乖乖付錢跳洞，跳完順便把寶物庫搬空了。', next: null } },
    oops: { noVerify: true, mood: 'shock', text: '「新陷阱做好了，效果非常好。……今天早上抓到的是魔王。」',
      left: { label: '工傷你自己賠', stamp: 'deny', fx: { c: -1 }, after: '工匠捧著全部家當跪在王座前。魔王看都沒看：「把洞填了。再有下次，你就住在裡面。」', next: null },
      right: { label: '公司來處理', fx: { g: -1 }, after: '你帶著禮盒去謝罪。魔王早就自己出來了，正蹲在洞口研究那個陷阱。', next: 'king' } },
    king: { who: 'king', mood: 'stern', text: '「那個陷阱……很好。放到城門口去。」',
      left: { label: '遵命', fx: { g: -1, t: -2 }, after: '城門口多了一個專抓勇者的洞，洞口還貼心地寫著「歡迎光臨」。（安裝費公司出）', next: null },
      right: { label: '太危險了', stamp: 'deny', fx: { g: -1, c: 1 }, after: '魔王冷冷看了你一眼：「你在教我做事？」這個月薪水少了一截。魔物們倒是覺得你很照顧大家。', next: null } }
  } },

  { id: 'mom', who: 'mom', nodes: {
    start: { mood: 'happy', text: '「我是魔王的媽媽。想請問一下，我兒子的壽險受益人是誰？」',
      left: { label: '這是機密', stamp: 'deny', fx: { c: -1 }, after: '魔王的媽媽笑咪咪地說：「沒關係，我會再來。」隔天，她幫幾位魔物朋友取消了保單。', next: 'call' },
      right: { label: '是您', fx: { c: 1, g: -1 }, after: '魔王的媽媽很滿意，給你帶了一盒餅乾。餅乾是黑色的。她還要你請她喝下午茶。', next: 'call' } },
    call: { who: 'king', mood: 'stern', text: '「我母親來過。她問了什麼？」',
      left: { label: '什麼都沒問', fx: { g: -1 }, after: '魔王盯著你看了很久：「在這座城裡，對我說謊的人不多。」隔天你的薪水少了一點。', next: null },
      right: { label: '她問壽險受益人', fx: { g: 2, t: 1 }, after: '魔王沉默了一會兒：「……受益人改成我母親。保額加倍。」消息傳出去，勇者們更想打倒魔王了。', next: null } }
  } },

  { id: 'guild', who: 'guild', nodes: {
    start: { mood: 'stern', text: '「貴公司的客戶『骷髏將軍』本週擊倒新手冒險者 37 次。請負擔新手們的復活費。」',
      left: { label: '新手太菜不賠', fx: { t: 2 }, after: '公會貼公告：「魔物保險公司，拒賠菜鳥」。', next: 'deal' },
      right: { label: '付清復活費', fx: { g: -1, t: -1 }, after: '公會寄來錦旗「魔王城優良企業」，魔王直接撕了。', next: 'deal' }, clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '公會把帳單收回去，開始考慮教新手怎麼躲。', next: 'deal' } },
    deal: { mood: 'smug', text: '「提議合作：勇者打地城前，我們先通知你們；你們分一成保費給公會。」',
      left: { label: '拒絕', fx: { t: 1 }, after: '公會代表聳聳肩：「那就照舊囉。」', next: null },
      right: { label: '合作', fx: { g: -1, c: -1, t: -2 }, after: '魔物們開始懷疑你是勇者那邊的人。公會說，名單你看就好，說出去就沒有下次。', next: null } }
  } },

  { id: 'hero', who: 'hero', nodes: {
    start: { mood: 'angry', text: '「你們的寶箱怪咬了我。我要求魔物保險公司賠償。」',
      left: { label: '我們只保魔物', stamp: 'deny', fx: { t: 1 }, after: '勇者在公會留一星負評：「客服態度極差」。', next: 'insure' },
      right: { label: '塞錢打發走', fx: { g: -1, c: -1, t: -1 }, learn: 'K5', after: '勇者滿意走了，魔物群組瞬間炸鍋：「叛徒！」', next: 'insure' },
      clause: { key: 'K5', label: '照條款：勇者不在承保範圍', fx: {}, after: '勇者：「什麼？還有這條？」默默把繃帶纏好。', next: 'insure' } },
    insure: { mood: 'sad', text: '「那……我可以投保嗎？我每天都在受傷。」',
      left: { label: '拒保', fx: { t: 1 }, after: '勇者失望地走了，出門時被門口的寶箱怪咬了一口。勇者記仇了。', next: null },
      right: { label: '承保', fx: { g: 2, c: -2, t: -1 }, set: 'heroClient', after: '勇者成了你們的客戶。魔物們很困惑。', next: null } }
  } },

  // ---------- 擴充魔物故事線（10 條） ----------
  { id: 'mirror', who: 'mirror', nodes: {
    start: { mood: 'angry', text: '「勇者打怪前都在我面前整理髮型，把鏡面噴滿定型液。申請清潔費！」',
      left: { label: '當免費看戲', fx: { c: -1, t: -2 }, after: '魔鏡氣到把勇者照胖十公斤，勇者當場崩潰。', next: 'beauty' },
      right: { label: '賠清潔費', fx: PAY, after: '鏡面擦得鋥亮，連哥布林都開始在意穿搭。', next: 'beauty' } },
    beauty: { noVerify: true, mood: 'smug', text: '「我發現加上『美顏濾鏡』，魔物們都會排隊來照鏡子。公司要投資魔鏡美顏館嗎？」',
      left: { label: '我們是保險公司', stamp: 'deny', fx: { c: -1 }, after: '魔法鏡子很失望，照出來的你瞬間老了十歲。', next: null },
      right: { label: '投資一筆', fx: { g: -1, c: 2 }, after: '魔鏡美顏館大爆滿，連骷髏將軍都排隊來修黑眼圈。', next: null } }
  } },

  { id: 'fireslime', who: 'fireslime', nodes: {
    start: { mood: 'nervous', text: '「我路過地城木橋時打了個噴嚏，整座橋燒光了。勇者說我害他們摔進河裡，要索賠！」',
      left: { label: '勇者自己沒看路', fx: { t: 1 }, after: '冒險者公會貼出警告：「過橋前請先滅火」。', next: 'fireins' },
      right: { label: '幫勇者付醫藥費', fx: { g: -2, c: -1, t: -1 }, learn: 'K5', after: '魔物們傻眼：「我們保費是拿去賠勇者的嗎？」', next: 'fireins' },
      clause: { key: 'K5', label: '照條款：勇者不在承保範圍', fx: {}, after: '火焰史萊姆鬆了一口氣，差點又把申請書點著。', next: 'fireins' } },
    fireins: { noVerify: true, mood: 'happy', text: '「既然我都這麼容易燒東西，不如推出『地城防火險』，我來當代言人！」',
      left: { label: '太危險了', stamp: 'deny', fx: { c: -1 }, after: '火焰史萊姆失落地去幫員工餐廳燒開水了。', next: null },
      right: { label: '核准上架', fx: { g: 2, t: 1 }, after: '地城防火險熱賣！只是每次火焰史萊姆簽名都會燒掉一份保單。', next: null } }
  } },

  { id: 'gargoyle', who: 'gargoyle', nodes: {
    start: { mood: 'angry', text: '「我在屋頂裝雕像裝太敬業，鴿子在我頭上築了三個巢！申請尊嚴受損的精神損失！」',
      left: { label: '當免費戴帽子', fx: { c: -1, t: -2 }, after: '石像鬼氣到動了一下，嚇飛五隻鴿子和一個勇者。', next: 'watch' },
      right: { label: '賠防鳥刺', fx: { g: -2, c: 1 }, learn: 'K3', after: '頭上裝滿防鳥刺，遠看意外像皇冠。', next: 'watch' },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '石像鬼盯著合約石化了三分鐘，默默接受了。', next: 'watch' } },
    watch: { noVerify: true, mood: 'stern', text: '「既然整天蹲屋頂，我可以兼職幫公司盯梢，看到勇者就丟石頭通報。」',
      left: { label: '砸到自己人怎麼辦', fx: { c: -1 }, after: '石像鬼垂下石頭翅膀飛回屋頂。', next: null },
      right: { label: '聘為高空哨兵', fx: { g: -1, t: -1, c: 1 }, after: '每次勇者靠近，屋頂就降下精準的鵝卵石警報。', next: null } }
  } },

  { id: 'goblin', who: 'goblin', nodes: {
    start: { mood: 'nervous', text: '「我在自家地城迷路了，不小心走出大門逛進新手村。村民以為我是迷路小孩，塞給我三顆糖。」',
      left: { label: '分我一顆糖就過', fx: DENY, after: '牠捨不得分糖，轉頭又迷路進了公司儲藏室。', next: 'map' },
      right: { label: '賠你指南針', fx: { g: -1 }, after: '拿了指南針再出發——這次順利走進魔王衣櫃。', next: 'map' }, clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '哥布林想了想，門確實是自己打開的。牠留下一顆糖。', next: 'map' } },
    map: { noVerify: true, mood: 'happy', text: '「其實我在新手村聽說勇者團長最怕黑！我們把地城火把全吹熄怎麼樣？」',
      left: { label: '魔物也會跌倒', fx: { c: -1 }, after: '哥布林只好自己提著燈籠繼續迷路。', next: null },
      right: { label: '全面節電熄燈', fx: { g: 1, t: -1, c: -1 }, after: '地城省下一筆燈油費，勇者嚇得不敢進門，但有隻魔物摸黑撞牆退保了。', next: null } }
  } },

  { id: 'box', who: 'box', nodes: {
    start: { mood: 'sad', text: '「我只是個裝藥草的普通木箱，勇者每次進門都要先砍我三刀確認我不是寶箱怪！」',
      left: { label: '膠帶自己黏', fx: DENY, after: '木箱默默貼滿膠帶，看起來更可疑了。', next: 'upgrade' },
      right: { label: '賠橡木板', fx: { g: -1, c: 1, t: 2 }, after: '換上高級橡木板後，勇者以為是隱藏寶箱砍更兇。', next: 'upgrade' }, clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '木箱想申請三份，最後領到一份。剩下兩刀自己吸收。', next: 'upgrade' } },
    upgrade: { noVerify: true, mood: 'angry', text: '「受夠了！既然每次都要被砍，我想申請補助裝一排假牙，正式轉職當寶箱怪！」',
      left: { label: '你還是當好箱子吧', stamp: 'deny', fx: { c: -1 }, after: '普通箱子嘆了口氣，繼續安靜地挨刀。', next: null },
      right: { label: '核發轉職補助', fx: { g: -1, c: 2, t: 1 }, after: '地城多了一隻新手寶箱怪，咬人咬得特別起勁，冒險者也更警覺了。', next: null } }
  } },

];

// ---------- 突襲理賠（勇者出動量越高越常出現）----------
const RAIDS = [
  { who: 'gargoyle', mood: 'sad', text: '「勇者爬到我頭上看風景，我的翅膀斷了。」', left: { label: '當觀景台是榮幸', fx: DENY, after: '石像鬼一動也不動，但眼神已經把你送走了。' }, right: { label: '賠新翅膀', fx: PAY, after: '新翅膀超帥，可惜牠是石頭，還是飛不起來。' } },
  { who: 'box', mood: 'shock', text: '「我只是一個普通的箱子。勇者以為我是寶箱怪，先砍了再說。」', left: { label: '長太像怪誰', fx: DENY, after: '普通箱子：「我連魔物都不是……」' }, right: { label: '賠張貼紙', fx: { g: -1, c: 1, t: 2 }, after: '箱身貼滿「我是普通箱」，勇者以為反串砍更兇。' } },
  { who: 'skeleton', first: true, mood: 'nervous', text: '「我的腿骨被勇者拿去開門了。他說這叫『骨頭鑰匙』。」', left: { label: '單腳也算能站', stamp: 'deny', fx: DENY, after: '骷髏小兵單腳跳回崗位，一路發出叩叩聲。' }, right: { label: '賠一根新腿', fx: PAY, after: '史萊姆捐了一根腿骨——沒人敢問哪來的。' }, clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '骷髏小兵單腳跳去復活處排隊。排到的時候，腿也站麻了。' } },
  { who: 'mirror', mood: 'sleepy', text: '「勇者對著我練習帥氣台詞，練了四個小時。申請精神損失。」', left: { label: '當免費看戲', fx: { c: -1, t: -2 }, after: '魔鏡默默按下錄音鍵，打算拿去公會社死他。' }, right: { label: '賠諮商費', fx: { g: -1, c: 1 }, learn: 'K3', after: '諮商師聽完台詞，也一起申請精神損失了。' }, clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '魔鏡照了照合約：「……白紙黑字，算你狠。」' } },
  { who: 'fireslime', mood: 'angry', text: '「冰系法師把我凍成冰塊，拿去冰麥酒了。」', left: { label: '就當幫酒館打工', fx: { g: 2, c: -1 }, after: '牠在酒桶裡邊融化邊冒泡，酒保說氣泡感很讚。' }, right: { label: '賠保溫外套', fx: PAY, after: '穿上羽絨衣後，酒館直接把牠當溫清酒壺。' } },
  { who: 'goblin', mood: 'sad', text: '「我只是去上個廁所，回來整個地城就被清空了，我的房間也被翻過了。」', left: { label: '離席超過三分鐘', fx: DENY, after: '哥布林含淚決定：從今天起上班用尿布。' }, right: { label: '賠一張新床', fx: { g: -1 }, after: '牠買了折疊床，從此上廁所也扛著走。' }, clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '哥布林想起自己出門沒關門，門上還貼著「馬上回來」。' } },
  { who: 'skeleton', mood: 'angry', text: '「我被勇者打倒以後，排了三小時的隊才輪到復活。這段時間的薪水誰來付？」', left: { label: '死掉算無薪假', fx: { c: -1, t: 1 }, after: '牠回到崗位三秒又躺平，回去繼續排隊。' }, right: { label: '賠快速通關', fx: { g: -2 }, learn: 'K4', after: '買了復活 VIP 卡後，死得更有尊嚴了。' }, clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '骷髏小兵：「我討的是排隊費……好吧，差不多。」' } },
  { who: 'mimic', mood: 'shock', text: '「盜賊用撬鎖工具把我舌頭夾到了！現在咬人都會大德頭！」', left: { label: '「咬銀」也算咬', fx: DENY, after: '牠含淚點頭：「謝謝，你真是個好銀。」' }, right: { label: '賠錢裝金牙', fx: { g: -2, t: -1 }, after: '裝完金牙超亮，盜賊還沒撬就被閃瞎。' } },
  { who: 'slime', mood: 'nervous', text: '「勇者把我們當史萊姆球踢了半場足球！我們暈車想吐！」', left: { label: '沒進球不算輸', fx: { c: -1, t: -2 }, after: '史萊姆一家氣到改練守門員，專撲勇者臉。' }, right: { label: '賠暈車藥', fx: PAY, after: '吃完變超彈彈力球，現在會自己彈回來撞人。' }, clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '史萊姆一家承認沒有受傷，只是很丟臉。' } },
  { who: 'tavern', mood: 'angry', text: '「勇者在我店裡開慶功宴，跳上桌子把吊燈撞斷了！」', left: { label: '誰叫你賣太便宜', fx: DENY, after: '老闆把所有桌椅焊死在地板上。' }, right: { label: '賠新吊燈', fx: { g: -1, c: 1, t: 2 }, learn: 'K2', after: '換了超重鐵吊燈，還順便辦慶功宴回本。' }, clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '老闆乾笑：「好吧，八折傳單確實是我發的。」' } },
  { who: 'treant', mood: 'shock', text: '「勇者想生營火，順手折了我三根樹枝去烤棉花糖！」', left: { label: '當免費修剪', fx: { c: -1, t: -2 }, after: '老橡氣到把陳年落葉全抖進勇者湯裡。' }, right: { label: '賠營養液', fx: { g: -1, c: 1, t: 2 }, after: '新長出來的樹枝超甜，勇者明天還想折。' }, clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '三根樹枝算一份。老橡問，那下次可不可以一次折完。' } },
  { who: 'boss', mood: 'angry', text: '「勇者打完我還把我的披風剪去當紀念品！這是赤裸裸的羞辱，申請精神損失！」', left: { label: '拿桌布先擋著', fx: DENY, after: '骷髏將軍真的披著格子桌布站崗，超有野餐感。' }, right: { label: '賠訂製披風', fx: { g: -2, c: 1 }, learn: 'K3', after: '新披風印滿「禁止剪取」，勇者改剪頭盔羽毛。' }, clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '將軍咬牙：「行，我下次自己拿骨頭縫披風！」' } },
  { who: 'ghost', mood: 'sad', text: '「牧師在我房門口灑鹽，我出不了門。請派人來掃。」', left: { label: '先從窗戶飄出去', fx: { c: -1, t: -1 }, after: '幽靈小姐改走窗戶。勇者以為整棟樓都在鬧鬼，當晚就退房了。' }, right: { label: '派人去掃', stamp: 'ok', fx: { c: 1, t: 1 }, after: '鹽掃掉了。牧師回來看到地板很乾淨，知道這裡有人住。' } },
  { who: 'trapper', mood: 'nervous', text: '「勇者踩進我的陷阱，說要告我。和解金要 2 枚金幣。」', left: { label: '讓他去告', fx: { t: 1 }, after: '勇者到處說你們害人。隔天來了一整隊人，要看那個洞。' }, right: { label: '付錢和解', stamp: 'ok', fx: { g: -2, t: -1 }, after: '勇者簽了和解書，答應這個月不來。' } },
  { who: 'vampire', mood: 'angry', text: '「勇者撿到我的披風，要我拿錢去贖。」', left: { label: '送他穿吧', fx: { c: -1, t: -1 }, after: '勇者穿著披風上街，被自己的隊友追著打。伯爵在家冷了一晚。' }, right: { label: '幫你贖回來', stamp: 'ok', fx: { g: -1, c: 1 }, after: '披風拿回來了。口袋裡多了一張買大蒜麵包的收據。' } },
  { who: 'dragon', mood: 'sleepy', text: '「勇者躲在我的金幣堆裡睡著了。要叫醒他嗎？」', left: { label: '別吵他', fx: { g: -1, t: -1 }, after: '他睡了兩天，沒空去打別人。走的時候，口袋鼓鼓的。' }, right: { label: '叫他付住宿費', fx: { g: 2, t: 1 }, after: '他付了錢。回去跟隊友說，龍窟的床很好睡。' } },
  { who: 'tavern', mood: 'angry', text: '「勇者欠了一個月的酒錢，人跑了。」', left: { label: '把他的畫像貼滿街', fx: { c: 1, t: 1 }, after: '老闆很滿意。勇者回來撕畫像，順便把店門也撕了。' }, right: { label: '先幫他墊', stamp: 'ok', fx: { g: -2, t: -1 }, after: '酒錢結清了。勇者不好意思再來，改去別的城喝。' } },
  { who: 'mirror', mood: 'sad', text: '「勇者問我誰最帥。我說了實話，他就把我打裂了。」', left: { label: '下次說他最帥', fx: { c: -1, t: -1 }, after: '鏡子照做了。勇者站在牠前面照了一整天，忘記要進城。' }, right: { label: '賠你換鏡面', stamp: 'ok', fx: { g: -1, c: 1 }, after: '新鏡面很亮。鏡子說，以後只聊天氣。' } },
  { who: 'fireslime', mood: 'angry', text: '「勇者把我當火把，提著走了三層樓。」', left: { label: '那你看到什麼路？', fx: { c: -1, t: -2 }, after: '牠把勇者走的路畫給你看。畫完就氣呼呼回家了，因為你沒問牠痛不痛。' }, right: { label: '賠你一個燈罩', stamp: 'ok', fx: { g: -1, c: 1 }, after: '燈罩戴起來很好看。現在史萊姆都來找牠借光看書。' } },
  { who: 'boss', mood: 'proud', text: '「勇者約我下週再打一場，還說要請我吃飯。」', left: { label: '叫他別來', fx: { c: -1, t: -1 }, after: '勇者沒來。將軍已經把桌子擺好了，一個人吃完兩份。' }, right: { label: '賣門票，打吧', fx: { g: 2, t: 1 }, after: '門票賣光了。勇者打贏，將軍也吃到飯了。' } }
];

// ---------- 無保單硬凹（未出現在上方保戶名冊，卻來申請理賠） ----------
const FRAUDS = [
  { who: 'goblin', mood: 'smug', text: '「我被勇者搶走一雙草鞋！賠我一雙新的！……保單編號？我記在心裡。」', left: { label: '草鞋不屬裝備險', fx: DENY, after: '哥布林咕噥著開溜——其實牠根本沒保。' }, right: { label: '賠雙新草鞋', fx: PAY, after: '牠拿錢在門口狂笑：「免費的錢真好賺！」' }, caught: '你指著保戶名冊：「上面沒有你。」哥布林乾笑兩聲，轉身開溜。' },
  { who: 'mimic', mood: 'nervous', text: '「我是從隔壁地城搬來的寶箱怪，鎖頭生鏽了申請修繕費。」', left: { label: '生鏽算自然老化', fx: DENY, after: '牠把蓋子闔上，默默滑回隔壁地城。' }, right: { label: '賠罐除鏽油', fx: { g: -1, c: 1, t: 2 }, after: '隔壁地城的寶箱怪拿了錢，連夜回老家炫耀。' }, caught: '你查了名冊：「這是隔壁地城的，沒在我們這投保。」牠羞愧地裝成普通箱子。' },
  { who: 'slime', mood: 'happy', text: '「聽說你們賠得很爽快？我只是路過，順便申請『被風吹散水份』理賠。」', left: { label: '口渴自己喝水', fx: { g: 2, c: -1 }, after: '路過的水史萊姆默默滑走了。' }, right: { label: '賠瓶礦泉水', fx: PAY, after: '白送一瓶礦泉水，牠連罐子都一起吞了。' }, caught: '「保戶名冊沒有你喔。」水史萊姆瞬間攤成一灘，裝作自己是一灘水。' },
  { who: 'gargoyle', mood: 'stern', text: '「我站在屋頂吹風五百年，風濕了。這算職業傷害吧？」', left: { label: '風濕請掛骨科', fx: { c: -1, t: -2 }, after: '石像鬼飛回屋頂，繼續吹下一個五百年。' }, right: { label: '賠盒貼布', fx: PAY, after: '牠把酸痛貼布貼在石頭膝蓋上，還說很涼。' }, caught: '「屋頂雕像不算投保魔物。」石像鬼一秒定格，假裝自己只是裝飾品。' },
  { who: 'fireslime', mood: 'angry', text: '「我剛剛不小心把自己點著了！快賠我滅火器！」', left: { label: '你本來就在燒吧', fx: DENY, after: '火焰史萊姆自己燒完就冷靜下來了。' }, right: { label: '賠支滅火器', fx: { g: -1 }, after: '拿了理賠金後，牠轉頭去買了更多木炭。' }, caught: '「你本來就是火，而且名冊裡沒你。」火焰史萊姆噗地熄掉一半，溜了。' },
  { who: 'skeleton', mood: 'nervous', text: '「我的肋骨少了一根！……其實是借給朋友當湯匙，但你們應該會賠吧？」', left: { label: '去廚房找回來', fx: DENY, after: '骷髏小兵乖乖跑回廚房拿湯匙。' }, right: { label: '賠把真湯匙', fx: PAY, after: '牠拿理賠金買了不鏽鋼湯匙，順便炫耀不用保單。' }, caught: '「名冊沒有你，而且那是你借人的。」骷髏小兵喀啦喀啦地散了一地又自己拼回去。' },
  { who: 'box', mood: 'smug', text: '「我是新進寶箱怪！剛剛自己把蓋子夾壞了，請火速理賠！」', left: { label: '先咬一口驗貨', fx: DENY, after: '木箱默默滑回牆角，其實它根本沒張嘴。' }, right: { label: '賠錢修蓋子', fx: { g: -1, c: 1, t: 2 }, after: '沒買保險的普通木箱白賺了一筆木工費。' }, caught: '「你只是個沒保單的木箱吧！」木箱蓋子彈開，裡面只掉出一把雜草。' },
  { who: 'mirror', mood: 'smug', text: '「我照到一個長得太醜的勇者，鏡面出現心理陰影！賠錢！」', left: { label: '請你轉面壁', fx: { c: -1, t: -1 }, after: '鏡子哼了一聲，自己轉過去面壁。' }, right: { label: '賠錢鑲金邊', fx: PAY, after: '沒投保的鏡子拿了錢去鑲金邊，更臭美了。' }, caught: '「名冊上沒有這面鏡子。」鏡子一慌，不小心反射出自己昨天偷溜進來的畫面。' },
  { who: 'treant', mood: 'happy', text: '「我是老橡樹的鄰居小樹苗！今天落葉太多，申請掉髮慰問金！」', left: { label: '季節換毛不賠', fx: DENY, after: '小樹苗搖搖葉子，乖乖走回森林。' }, right: { label: '賠包生髮肥', fx: PAY, after: '你替路邊沒投保的野生行道樹買了高級肥料。' }, caught: '「路邊行道樹不在承保名冊裡！」小樹苗連忙把根拔起來跑回森林。' },
  { who: 'ghost', mood: 'nervous', text: '「我昨天剛死，是新來的幽靈。先給我搬家費好嗎？」', left: { label: '搬進來再說', fx: { c: -1 }, after: '牠飄走了，說隔壁那棟比較大方。' }, right: { label: '給搬家費', stamp: 'ok', fx: { g: -1, c: 1 }, after: '牠領了錢，搬去隔壁地城。' }, caught: '「名冊上沒有你，你的腳也還踩在地上。」牠低頭一看，抱著白床單就跑。' },
  { who: 'vampire', mood: 'smug', text: '「我是伯爵的表弟。昨晚被蚊子咬了，來領醫藥費。」', left: { label: '被蚊子咬不賠', stamp: 'deny', fx: { c: -1 }, after: '牠說伯爵聽了會很失望。伯爵說，他沒有表弟。' }, right: { label: '賠一瓶藥膏', stamp: 'ok', fx: { g: -1, c: 1 }, after: '牠把藥膏拿去賣，買的人是伯爵。' }, caught: '「名冊上沒有表弟。」牠把紙做的尖牙吐出來，問你要不要買。' },
  { who: 'boss', mood: 'proud', text: '「我是骷髏將軍。頭盔掉了，賠我一頂。沒戴頭盔，你認不出來很正常。」', left: { label: '戴好頭盔再來', fx: { c: -1 }, after: '牠說好。走出去的路上，一直掉骨頭。' }, right: { label: '賠一頂頭盔', stamp: 'ok', fx: { g: -2, c: 1 }, after: '十分鐘後，將軍戴著頭盔經過，問你剛剛那位是誰。' }, caught: '「名冊上沒有你，將軍就站在你後面。」牠趕快敬禮，頭先掉了下來。' },
  { who: 'tavern', mood: 'happy', text: '「我的酒館下個月開幕。開幕那天一定會被砸，先賠好嗎？」', left: { label: '被砸了再來', stamp: 'deny', fx: { c: -1 }, after: '到現在，那間酒館還沒開幕。' }, right: { label: '先賠給你', stamp: 'ok', fx: { g: -2, c: 1 }, after: '牠拿錢去別的城開店，生意很好。' }, caught: '「名冊上沒有這間店，地址是一片空地。」牠說：「所以房租很便宜。」' },
  { who: 'trapper', mood: 'sad', text: '「我掉進自己挖的洞，躺了三天。請賠我這三天的工錢。」', left: { label: '自己挖的不賠', stamp: 'deny', fx: { c: -1 }, after: '牠走出門，又掉進去一次。' }, right: { label: '賠三天工錢', stamp: 'ok', fx: { g: -2, c: 1 }, after: '牠收了錢，說明天打算再掉一次。' }, caught: '「名冊上沒有你，洞裡還放了枕頭。」牠問你，枕頭可不可以還牠。' },
  { who: 'goblin', mood: 'happy', text: '「我是三胞胎的老三。老大和老二都領過了，輪到我。」', left: { label: '請三位一起來', fx: { c: -1 }, after: '牠跑出去，換了帽子又進來兩次。' }, right: { label: '給老三一份', stamp: 'ok', fx: { g: -1, c: 1 }, after: '十分鐘後，老四也來了。' }, caught: '「名冊上沒有三胞胎，你的鬍子貼歪了。」牠把鬍子扶正，說老四等一下會來。' },
  { who: 'skeleton', mood: 'sad', text: '「我的左手被勇者拿走了！……這隻？這隻是借的。」', left: { label: '那先用借的', fx: { c: -1 }, after: '牠揮揮手走了，兩隻手都在揮。' }, right: { label: '賠一隻左手', stamp: 'ok', fx: { g: -1, c: 1 }, after: '牠現在有三隻手，打牌都贏。' }, caught: '「名冊上沒有你，你剛剛用兩隻手簽名。」牠把一隻手藏到背後，已經來不及了。' },
  { who: 'slime', mood: 'shock', text: '「我們一家六口都受傷了！其他五個在外面排隊，我先幫忙領。」', left: { label: '請大家都進來', fx: { c: -1 }, after: '牠出去用力分裂了半天，只分出兩隻。' }, right: { label: '賠六份', stamp: 'ok', fx: { g: -3, c: 1 }, after: '牠一出門，就把六份全吃掉了。' }, caught: '「名冊上沒有你們，外面也沒有人。」牠說，其他五個剛好去上廁所。' }
];

// ---------- 魔王的每週指令 ----------
const DIRECTIVES = [
  { text: '本週結束時，現金至少要有 6。', check: s => s.m.g >= 6 },
  { text: '本週結束時，保戶至少要有 6 位。', check: s => s.m.c >= 6 },
  { text: '本週結束時，勇者出動量不能超過 5。', check: s => s.m.t <= 5 },
  { text: '本週學會 1 條新條款，或蓋出 2 次法務藍章。', check: s => s.learnedThisWeek > 0 || s.clauseUsedThisWeek >= 2 },
  { text: '本週結束時，保戶要比週一還多。', check: s => s.m.c > s.weekStart.c },
  { text: '本週至少識破 1 件無保單硬凹理賠。', check: s => s.fraudsThisWeek >= 1 },
  { text: '本週結束時，現金要比週一還多（或維持 10）。', check: s => s.m.g > s.weekStart.g || s.m.g >= 10 },
  { text: '本週結束時，現金與保戶皆至少為 5。', check: s => s.m.g >= 5 && s.m.c >= 5 },
  { text: '本週整週突襲理賠不超過 2 件。', check: s => s.raidsThisWeek <= 2 }
];

// ---------- 結局 ----------
const ENDINGS = {
  fired_g: { title: '現金見底，被開除了', desc: '魔王看著空空的金庫：「保險公司是用來賺錢的，你知道吧？」你被調去當寶箱怪。' },
  fired_c: { title: '魔物集體退保，被開除了', desc: '魔物們在城門口舉牌：「魔物保險公司只收錢不賠錢」。魔王覺得很丟臉。' },
  fired_t: { title: '勇者打進保險公司', desc: '勇者出動量破表，總攻擊提早了。他們順路把保險公司也打了，還把每個檔案櫃都打開來看。' },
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
