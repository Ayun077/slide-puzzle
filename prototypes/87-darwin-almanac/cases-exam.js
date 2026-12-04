// 特別鑑定（生存鑑定專用）：「直覺反而會死」的情境，6 案 × 3 結局
// 不放進 CASES（牌冊固定 78 張），結局標 examOnly，圖鑑與計數會略過
// 依附於 cases.js 的 ENDINGS 之上

const EXAM_ENDINGS = {
  X01: { id: "X01", tier: "upright", title: "正位・破窗而出", subtitle: "先開窗再說，全身濕透但活著上岸", cause: "沒有先報案也沒有等車門，在車子沉下去前就從車窗爬出。", summary: "你解開安全帶、按下車窗，冷水灌進來的瞬間你已經半個身子在外面。手機和包包都沉了，你抱著路邊的樹根發抖，看著車頂燈慢慢消失在水裡。", lesson: "落水車輛通常只有一分鐘左右的黃金時間。順序是：解安全帶、開窗（或破窗）、出去；電動窗在泡水初期多半還能動，報案等上岸再打。" },
  X02: { id: "X02", tier: "reversed", title: "逆位・線上排隊", subtitle: "打給 119 報位置，電話接通時水已到胸口", cause: "在下沉中的車內先打電話報案，錯過開窗逃生的時間。", summary: "你冷靜地說出路名和車型，接線員還在確認位置，車窗已經整片沒入水中，電動窗按了也沒反應。", lesson: "救援抵達需要幾分鐘到幾十分鐘，車子沉沒只要一兩分鐘。先出去，再報案。" },
  X03: { id: "X03", tier: "reversed", title: "逆位・等待平衡", subtitle: "照電影教的等水灌滿再開門", cause: "相信「等內外水壓平衡就能推開車門」，留在車內等待。", summary: "水一路漲到下巴，車門還是推不動，車內一片漆黑，你已經分不清哪邊是上面。", lesson: "等車廂灌滿才推門，代表要在黑暗冷水中憋氣找門把；實驗顯示很多人撐不到那一刻。車窗才是第一出口。" },
  X04: { id: "X04", tier: "upright", title: "正位・悶熄", subtitle: "關火蓋鍋，整鍋炸雞跟著陪葬", cause: "關掉爐火，用鍋蓋悶住油鍋，等它自己冷卻。", summary: "鍋蓋一蓋上，火舌瞬間縮回去，只剩鍋邊冒著黑煙。炸雞全毀，抽油煙機燻黑一片，但廚房和你的眉毛都還在。", lesson: "油鍋起火要隔絕氧氣：關火、蓋鍋蓋（或用滅火毯），而且至少放到完全冷卻再掀開。" },
  X05: { id: "X05", tier: "reversed", title: "逆位・水火相容", subtitle: "一碗水潑進油鍋，火球直衝天花板", cause: "對著燃燒的油鍋潑水。", summary: "水一碰到熱油瞬間汽化，把燃燒的油整片炸上空中，火球一路燒到天花板和你的上衣。", lesson: "水比油重，會沉到鍋底瞬間沸騰成蒸汽，把著火的油噴散成火球。油鍋火絕對不能用水。" },
  X06: { id: "X06", tier: "reversed", title: "逆位・移駕水槽", subtitle: "端起整鍋火油往水槽走", cause: "試圖把起火的油鍋端離爐台。", summary: "走到第二步，鍋裡的熱油一晃就潑上手臂，你本能鬆手，整鍋火油灑滿地板和你的腳。", lesson: "端著燃燒的鍋移動，油會晃出來沾到人身上。原地關火、蓋鍋，比搬走它安全得多。" },
  X07: { id: "X07", tier: "upright", title: "正位・繞道而行", subtitle: "浮著往旁邊游，多游二十分鐘才上岸", cause: "沒有逆著水流硬游，改成與岸邊平行游出離岸流。", summary: "往旁邊游了一段，水忽然不再把你往外拉，再順著浪慢慢游回岸邊。你上岸時腿軟到坐了半小時，但心跳還在。", lesson: "離岸流的寬度通常只有幾十公尺，水面反而平靜、浪花較少。與岸平行游出去，或放鬆浮著揮手求救，比正面對抗省力得多。" },
  X08: { id: "X08", tier: "reversed", title: "逆位・逆流而上", subtitle: "全力衝向岸邊，十分鐘後游不動了", cause: "在離岸流中正面朝岸邊全力游泳。", summary: "你拚命划水，岸卻一點也沒變近。手臂越來越重，吸進去的海水越來越多，最後只剩力氣抬頭。", lesson: "離岸流的流速可以比奧運選手還快，正面對抗只會耗盡體力，這正是離岸流溺水的主要原因。" },
  X09: { id: "X09", tier: "reversed", title: "逆位・潛入海底", subtitle: "潛下去找海底借力，再也浮不上來", cause: "在離岸流中下潛找底，想蹬地衝回岸邊。", summary: "往下潛了兩公尺還是摸不到底，回到水面時已經被帶得更遠，肺裡的空氣也用完了。", lesson: "離岸流處通常是較深的水道，下潛只會消耗更多氧氣和體力。保持浮在水面、橫向脫離才是正解。" },
  X10: { id: "X10", tier: "upright", title: "正位・冷到天亮", subtitle: "挖開排氣管、間歇發動，抖了一整夜", cause: "清出被雪埋住的排氣管，只間歇發動暖氣並留一點窗縫，留在車上等待。", summary: "你每小時發動十分鐘，其他時間裹著所有衣服發抖。天亮時剷雪車的黃燈出現在後照鏡裡，你冷到說不出話，但還能揮手。", lesson: "受困雪中最常見的死因之一是一氧化碳中毒：排氣管被雪堵住，廢氣灌進車內。留在車上、清開排氣管、間歇發動並開窗縫。" },
  X11: { id: "X11", tier: "reversed", title: "逆位・暖暖入睡", subtitle: "開著暖氣關緊窗，睡得特別香", cause: "排氣管被雪掩埋時，在密閉車內持續怠速取暖入睡。", summary: "暖氣吹得人昏昏欲睡，你調低椅背閉上眼睛。隔天救援人員找到車子時，引擎已經沒油了。", lesson: "一氧化碳無色無味，中毒初期只會覺得頭痛想睡。排氣管被雪堵住時，車內幾十分鐘就能達到致命濃度。" },
  X12: { id: "X12", tier: "reversed", title: "逆位・孤身下山", subtitle: "趁還有體力，走進風雪找人", cause: "在暴風雪中離開車輛徒步求援。", summary: "走了十分鐘，回頭已經看不到車子。風雪把腳印抹平，你只能憑感覺往下走。", lesson: "車子比人顯眼得多，也是最好的避風處。受困雪中時，離開車輛的人存活率明顯較低。" },
  X13: { id: "X13", tier: "upright", title: "正位・總開關", subtitle: "先跑去拉電閘，多花了十幾秒", cause: "沒有直接碰觸觸電者，先切斷電源。", summary: "你衝到鐵皮屋拉下總開關，同事身體一軟停止抽搐。你回去檢查呼吸、叫救護車，大家才發現自己的腿也在抖。", lesson: "觸電者身上帶電，直接碰觸會讓救人者一起成為迴路。先斷電；無法斷電時才用乾燥的木頭或塑膠物品撥開電源。" },
  X14: { id: "X14", tier: "reversed", title: "逆位・手牽手", subtitle: "衝過去抓住他的手臂往外拖", cause: "徒手抓住仍在觸電的人。", summary: "手一碰到他的手臂，一股力量把你的手指鎖死在他身上，你也站在同一灘積水裡。", lesson: "電流會讓肌肉不自主收縮，抓住就放不開。救人者直接碰觸觸電者，常常變成第二位傷者。" },
  X15: { id: "X15", tier: "reversed", title: "逆位・濕毛巾手套", subtitle: "包了條濕毛巾，以為隔開了", cause: "用濕布包手去拉開觸電者。", summary: "你把毛巾沾濕好讓它「貼緊一點」，抓住他衣領的瞬間，電流順著濕毛巾直接傳進你手裡。", lesson: "濕的布料反而更容易導電。絕緣要靠乾燥的木頭、塑膠或橡膠，而不是加水。" },
  X16: { id: "X16", tier: "upright", title: "正位・掉頭", subtitle: "迴轉繞路，多開四十分鐘", cause: "不嘗試涉水，選擇繞路。", summary: "你在後照鏡裡看著那段淹水路，一邊抱怨多繞的四十分鐘。晚間新聞播出那段路有車被沖進排水溝的畫面。", lesson: "流動的水看起來永遠比實際淺。約 30 公分的流水就能讓多數車輛浮起來、失去控制。看到淹水路段，就掉頭。" },
  X17: { id: "X17", tier: "reversed", title: "逆位・高底盤", subtitle: "休旅車慢慢開進去，車尾開始飄", cause: "駕駛高底盤車輛涉越流動的淹水路段。", summary: "開到一半，方向盤突然變輕，車子開始跟著水流往旁邊滑，前輪已經碰不到路面。", lesson: "高底盤只能讓引擎晚一點進水，卻讓車身更容易被水浮起。流水中的車子會像船一樣被推走。" },
  X18: { id: "X18", tier: "reversed", title: "逆位・親自測量", subtitle: "下車走進水裡，踩踩看有多深", cause: "徒步走進流動的淹水路段測水深。", summary: "水才到小腿，但第二步踩下去就整個人被水流帶倒，下一秒你已經在路邊排水溝旁邊。", lesson: "只要約 15 公分深的流水就可能讓成年人站不穩；淹水路面下也常有被沖掉蓋子的水溝。" }
};

Object.keys(EXAM_ENDINGS).forEach((k) => { EXAM_ENDINGS[k].examOnly = true; });

const EXAM_TAROT = (keyword, upright, reversed) => ({ num: -1, roman: "鑑", name: "特別鑑定", suit: "exam", keyword, upright, reversed });

const EXAM_CASES = [
  {
    id: "x01_sinking_car", category: "classic",
    tarot: EXAM_TAROT("沉車", "破窗求生", "等待救援"),
    year: "2000s–", location: "郊區道路・排水河道", title: "下沉中的車廂",
    prophecy: "「教科書上的冷靜，有時只是慢。」",
    steps: {
      1: {
        title: "車頭朝下的水面",
        sceneHint: { bg: "river", caption: "夜雨・車子衝進排水河道", actorX: 0.5, crowdCount: 0 },
        text: "夜裡下大雨，車子打滑衝進路旁的排水河道，車頭朝下慢慢下沉。水剛淹到車門下緣，儀表板燈還亮著，車門推起來很重。",
        choices: [
          { label: "解開安全帶，趁還有電降下車窗爬出去", hint: "", next: "X01", actionHint: { type: "safe" } },
          { label: "先打 119 報出路名和位置，再想辦法出去", hint: "", next: "X02", actionHint: { type: "prepare" } },
          { label: "等水淹過車窗、內外壓力平衡，深吸一口氣推門", hint: "", next: "X03", actionHint: { type: "prepare" } }
        ]
      }
    }
  },
  {
    id: "x02_grease_fire", category: "classic",
    tarot: EXAM_TAROT("油火", "隔絕氧氣", "以水攻火"),
    year: "2000s–", location: "公寓廚房・瓦斯爐前", title: "竄上抽油煙機的火舌",
    prophecy: "「最順手的那一桶水，是火最想要的禮物。」",
    steps: {
      1: {
        title: "燒起來的炸鍋",
        sceneHint: { bg: "table", caption: "油鍋起火・火舌逼近抽油煙機", actorX: 0.5, crowdCount: 0 },
        text: "炸雞到一半接了通電話，回來鍋裡的油整片燒起來，火舌快舔到抽油煙機。水槽水龍頭開著，鍋蓋放在流理台上。",
        choices: [
          { label: "關火蓋上鍋蓋，半小時內別掀開", hint: "", next: "X04", actionHint: { type: "safe" } },
          { label: "接一大碗冷水，沿著鍋邊倒進去讓油降溫", hint: "", next: "X05", actionHint: { type: "blast" } },
          { label: "戴上隔熱手套，穩穩端進水槽再開水沖", hint: "", next: "X06", actionHint: { type: "pull" } }
        ]
      }
    }
  },
  {
    id: "x03_rip_current", category: "classic",
    tarot: EXAM_TAROT("離岸流", "橫向脫離", "正面硬游"),
    year: "2000s–", location: "海水浴場・平靜的水道", title: "越游越遠的岸",
    prophecy: "「最平靜的那片水，往往流得最快。」",
    steps: {
      1: {
        title: "踩不到底的海面",
        sceneHint: { bg: "river", caption: "海水浴場・岸上的人越來越小", actorX: 0.5, crowdCount: 1 },
        text: "游到一半，發現自己越游離岸越遠，岸上的人愈來愈小。腳踩不到底，這一帶水面很平靜，浪花反而比兩側少。",
        choices: [
          { label: "放鬆仰浮，往與岸平行的方向游一段", hint: "", next: "X07", actionHint: { type: "safe" } },
          { label: "趁還有力氣，用自由式全速游回岸邊", hint: "", next: "X08", actionHint: { type: "prepare" } },
          { label: "深吸一口氣潛到海底，蹬地往岸邊推進", hint: "", next: "X09", actionHint: { type: "fall" } }
        ]
      }
    }
  },
  {
    id: "x04_snowbound_car", category: "classic",
    tarot: EXAM_TAROT("雪困", "清管守車", "密閉取暖"),
    year: "2000s–", location: "山區公路・暴風雪中", title: "半埋在雪裡的車",
    prophecy: "「讓你暖起來的，不一定讓你醒過來。」",
    steps: {
      1: {
        title: "沒有訊號的車廂",
        sceneHint: { bg: "storm", caption: "暴風雪・車子半埋在雪堆", actorX: 0.5, crowdCount: 0 },
        text: "暴風雪把你困在山路上，車子半埋在雪裡，手機沒有訊號。車內溫度一直往下掉，油箱還有半桶，車外風雪大到看不見路標。",
        choices: [
          { label: "挖開排氣管，每小時發動十分鐘，窗開一條縫", hint: "", next: "X10", actionHint: { type: "safe" } },
          { label: "半桶油夠撐到天亮，暖氣開著、門窗關緊保溫", hint: "", next: "X11", actionHint: { type: "prepare" } },
          { label: "趁還有體力，沿著護欄徒步下山求救", hint: "", next: "X12", actionHint: { type: "climb" } }
        ]
      }
    }
  },
  {
    id: "x05_electrocution", category: "classic",
    tarot: EXAM_TAROT("觸電", "先斷電源", "徒手救人"),
    year: "2000s–", location: "工地休息區・積水地面", title: "倒在積水上的同事",
    prophecy: "「伸出去的手，有時只是多接一條線。」",
    steps: {
      1: {
        title: "抽搐的身體",
        sceneHint: { bg: "workshop", caption: "破皮延長線・積水地面", actorX: 0.5, crowdCount: 1 },
        text: "休息時，同事握著一條破皮的延長線倒在積水上抽搐，嘴裡發不出聲音。電箱在二十公尺外的鐵皮屋裡。",
        choices: [
          { label: "跑去鐵皮屋拉下總開關，再回來救人", hint: "", next: "X13", actionHint: { type: "safe" } },
          { label: "每秒都重要，衝過去抓住手臂拖離水窪", hint: "", next: "X14", actionHint: { type: "spark" } },
          { label: "用沾濕的毛巾包住雙手隔開，再把他拉開", hint: "", next: "X15", actionHint: { type: "spark" } }
        ]
      }
    }
  },
  {
    id: "x06_flooded_road", category: "classic",
    tarot: EXAM_TAROT("淹路", "掉頭繞道", "涉水強渡"),
    year: "2000s–", location: "市郊道路・暴雨後", title: "只淹到輪胎一半的路",
    prophecy: "「水面告訴你的深度，從來不包括它的力氣。」",
    steps: {
      1: {
        title: "淹水的下坡路段",
        sceneHint: { bg: "highway", caption: "暴雨後・路面積水緩緩往右流", actorX: 0.5, crowdCount: 0 },
        text: "回家路上，前面路段被暴雨淹過，水面看起來只到輪胎一半，正往右邊緩緩流動。對面剛有一台車開過去。繞路要多四十分鐘。",
        choices: [
          { label: "迴轉，改走多四十分鐘的路", hint: "", next: "X16", actionHint: { type: "safe" } },
          { label: "休旅車底盤高，打低速檔慢慢開過去", hint: "", next: "X17", actionHint: { type: "prepare" } },
          { label: "下車涉水走幾步，確認水深再決定", hint: "", next: "X18", actionHint: { type: "fall" } }
        ]
      }
    }
  }
];

Object.assign(ENDINGS, EXAM_ENDINGS);

// ───────── 英日文 ─────────
(function (global) {
  "use strict";
  const SAFE_EN = "Timeline Diverged (Safe)", SYNC_EN = "Historical Sync 100%";
  const SAFE_JA = "歴史分岐（安全結末）", SYNC_JA = "歴史シンクロ率 100%";
  const E = (title, outcome, fact, science, safe, lang) => ({
    title, outcome, fact, science,
    sync: { label: lang === "en" ? (safe ? SAFE_EN : SYNC_EN) : (safe ? SAFE_JA : SYNC_JA), note: fact }
  });
  const DATA = {
    x01_sinking_car: {
      en: {
        location: "Suburban Road · Drainage Canal",
        tarot: { prophecy: "\"Textbook calm is sometimes just slow.\"", upright: "Out the Window", reversed: "Waiting for Rescue" },
        nodes: { step1: { title: "Nose-Down in the Water", caption: "Night rain · Car skids into a canal", desc: "Driving in heavy rain at night, you skid into the roadside drainage canal. The car sinks slowly, nose first. Water has just reached the bottom of the doors, the dashboard is still lit, and the door feels very heavy.", choices: ["Unbuckle and lower the window while there's still power, then climb out", "Call emergency with the road name first, then work on getting out", "Wait until the water passes the windows so the pressure evens out, then take a breath and push the door"] } },
        endings: {
          "#X01": E("Window first: soaked, but ashore", "You unbuckle and hit the window switch; as cold water pours in you're already halfway out. Phone and bag sink. You cling to a tree root, shivering, watching the dome light fade under the water.", "Didn't call first or wait on the door; climbed out the window before the car went under.", "A sinking car gives you about a minute. Seatbelt, window, out. Power windows usually still work at first; call for help once you're ashore.", true, "en"),
          "#X02": E("Call first: water at your chest when they pick up", "You calmly give the road name and car model. While the dispatcher confirms your location, the windows slip under and the switch no longer responds.", "Called for help from inside a sinking car and missed the window to escape.", "Rescue takes minutes to tens of minutes; a car sinks in one or two. Get out first, call second.", false, "en"),
          "#X03": E("Waiting to equalize, like in the movies", "The water rises to your chin and the door still won't budge. The cabin goes black and you can no longer tell which way is up.", "Believed the door opens once pressure equalizes, and stayed inside to wait.", "Waiting for the cabin to flood means holding your breath in cold, dark water to find a handle. Tests show many people can't last that long. The window is the first exit.", false, "en")
        }
      },
      ja: {
        location: "郊外の道路・排水路",
        tarot: { prophecy: "「教科書どおりの冷静さは、時にただ遅いだけ。」", upright: "窓から脱出", reversed: "救助待ち" },
        nodes: { step1: { title: "頭から沈む車内", caption: "夜の雨・車が排水路へ転落", desc: "夜の大雨、車がスリップして道路脇の排水路へ。頭から少しずつ沈んでいく。水はドアの下端に届いたばかり、メーターはまだ点いていて、ドアはとても重い。", choices: ["シートベルトを外し、電気が生きているうちに窓を下げて出る", "まず119番に道路名と場所を伝え、それから脱出を考える", "水が窓を越えて内外の水圧が釣り合ったら、息を吸ってドアを押す"] } },
        endings: {
          "#X01": E("窓が先。ずぶ濡れでも岸の上", "ベルトを外して窓のスイッチを押す。冷水が流れ込む頃には体の半分が外に。スマホも鞄も沈んだ。木の根にしがみついて震えながら、室内灯が水に消えるのを見送る。", "通報もドアも待たず、車が沈む前に窓から脱出した。", "水没車の猶予はおよそ1分。ベルト、窓、脱出の順。パワーウィンドウは浸水直後ならたいてい動く。通報は岸に上がってから。", true, "ja"),
          "#X02": E("通報が先。つながった時、水は胸まで", "落ち着いて道路名と車種を伝える。オペレーターが場所を確認している間に窓は水に沈み、スイッチはもう反応しない。", "沈む車内でまず通報し、脱出の時間を失った。", "救助の到着には数分から数十分、車が沈むのは1〜2分。先に出て、後で通報。", false, "ja"),
          "#X03": E("映画どおり、水圧が釣り合うのを待つ", "水はあごまで来たのに、ドアはまだ動かない。車内は真っ暗、もうどちらが上かも分からない。", "「水圧が釣り合えばドアが開く」と信じて車内で待った。", "車内が満水になるのを待つと、冷たい暗闇で息を止めてドアを探すことになる。実験では多くの人がそこまで持たない。最初の出口は窓。", false, "ja")
        }
      }
    },
    x02_grease_fire: {
      en: {
        location: "Apartment Kitchen · Stovetop",
        tarot: { prophecy: "\"The handiest bucket of water is the gift the fire wants most.\"", upright: "Smother It", reversed: "Water on Fire" },
        nodes: { step1: { title: "The Pan on Fire", caption: "Oil fire · Flames reaching the hood", desc: "You took a call mid-fry. When you come back, the oil is burning across the whole pan, flames nearly licking the range hood. The tap is running in the sink; the lid sits on the counter.", choices: ["Turn off the heat, lid on, and don't lift it for half an hour", "Pour a big bowl of cold water down the side of the pan to cool the oil", "Put on oven mitts, carry the pan steadily to the sink, then run the tap"] } },
        endings: {
          "#X04": E("Smothered, along with dinner", "The moment the lid goes on, the flames shrink back and only black smoke curls from the rim. The chicken is ruined and the hood is scorched, but the kitchen and your eyebrows survive.", "Turned off the heat and smothered the pan with its lid until it cooled.", "A grease fire needs its oxygen cut: heat off, lid on (or a fire blanket), and leave it until it is completely cool.", true, "en"),
          "#X05": E("One bowl of water, one fireball", "The water flashes to steam on contact and hurls the burning oil into the air; the fireball reaches the ceiling and your shirt.", "Threw water onto a burning pan of oil.", "Water sinks below the oil, boils instantly and blasts the burning oil out as a fireball. Never use water on a grease fire.", false, "en"),
          "#X06": E("Carrying the fire to the sink", "Two steps in, hot oil sloshes onto your arm. You let go by reflex and the burning oil spills across the floor and your feet.", "Tried to carry a burning pan off the stove.", "Moving a burning pan sloshes oil onto you. Heat off and lid on, where it stands, is far safer.", false, "en")
        }
      },
      ja: {
        location: "アパートの台所・コンロ前",
        tarot: { prophecy: "「一番手近な水は、火が一番欲しがる贈り物。」", upright: "窒息消火", reversed: "水で消火" },
        nodes: { step1: { title: "燃え上がる揚げ鍋", caption: "油火災・炎が換気扇に迫る", desc: "揚げ物の途中で電話に出た。戻ると鍋の油が一面燃え、炎が換気扇に届きそう。シンクの蛇口は出しっぱなし、鍋の蓋は調理台の上。", choices: ["火を止めて蓋をし、30分は開けない", "大きなボウルの冷水を鍋のふちから注いで油を冷ます", "耐熱ミトンで鍋をそっとシンクへ運び、水を流す"] } },
        endings: {
          "#X04": E("蓋で消火。唐揚げも道連れ", "蓋をした瞬間、炎はすっと引っ込み、縁から黒い煙が上がるだけに。唐揚げは全滅、換気扇は真っ黒だが、台所も眉毛も無事。", "火を止め、鍋に蓋をして冷めるまで待った。", "油火災は酸素を断つ。火を止め、蓋（または消火布）をし、完全に冷めるまで開けない。", true, "ja"),
          "#X05": E("ボウル一杯の水、火の玉一発", "水は熱い油に触れた瞬間に蒸発し、燃える油を宙へ吹き飛ばす。火の玉は天井とあなたのシャツまで届いた。", "燃えている油鍋に水をかけた。", "水は油より重く鍋底で一気に沸騰し、燃えた油を火の玉にして噴き上げる。油火災に水は厳禁。", false, "ja"),
          "#X06": E("火をシンクまで運ぶ", "二歩目で熱い油が揺れて腕にかかる。反射的に手を離し、燃える油が床と足に広がった。", "燃えている鍋をコンロから運ぼうとした。", "燃える鍋を動かすと油が揺れて体にかかる。その場で火を止め蓋をする方がずっと安全。", false, "ja")
        }
      }
    },
    x03_rip_current: {
      en: {
        location: "Swimming Beach · A Calm Channel",
        tarot: { prophecy: "\"The calmest patch of water often moves the fastest.\"", upright: "Swim Sideways", reversed: "Fight the Current" },
        nodes: { step1: { title: "No Bottom Underfoot", caption: "Swimming beach · People on shore shrinking", desc: "Partway through your swim, you realize the shore keeps getting farther and the people on it smaller. You can't touch bottom. The water here is calm, with fewer breaking waves than on either side.", choices: ["Relax onto your back, then swim a stretch parallel to the shore", "While you still have strength, freestyle straight back to shore at full speed", "Take a deep breath, dive to the bottom, and push off toward shore"] } },
        endings: {
          "#X07": E("The long way round: twenty extra minutes", "After swimming sideways for a while, the water suddenly stops pulling you out, and you ride the waves back in. You sit on the sand for half an hour on jelly legs, heart still beating.", "Didn't fight the current; swam parallel to the shore to exit the rip.", "Rip currents are usually only tens of meters wide, and the surface looks calmer with fewer waves. Swimming parallel, or floating and waving for help, takes far less effort than fighting it.", true, "en"),
          "#X08": E("Upstream: out of strength in ten minutes", "You swim with everything you have, but the shore doesn't get any closer. Your arms grow heavy, you swallow more water, and soon you can only keep your head up.", "Swam straight toward shore against a rip current.", "Rip currents can flow faster than an Olympic swimmer. Fighting one head-on exhausts you, which is how most rip-current drownings happen.", false, "en"),
          "#X09": E("Diving for the bottom", "Two meters down you still can't touch bottom. When you surface you've been carried even farther, and your lungs are empty.", "Dove down in a rip current hoping to push off the seabed.", "Rip currents run through deeper channels; diving just burns oxygen and strength. Stay on the surface and exit sideways.", false, "en")
        }
      },
      ja: {
        location: "海水浴場・穏やかな水路",
        tarot: { prophecy: "「一番穏やかな水面ほど、速く流れている。」", upright: "横へ逃げる", reversed: "正面突破" },
        nodes: { step1: { title: "足のつかない海", caption: "海水浴場・岸の人が小さくなる", desc: "泳いでいる途中、岸がどんどん遠ざかり、岸の人が小さくなっていく。足はつかない。このあたりは水面が穏やかで、両側より白波が少ない。", choices: ["力を抜いて仰向けに浮き、岸と平行にしばらく泳ぐ", "体力があるうちにクロールで全速力で岸へ戻る", "大きく息を吸って海底まで潜り、蹴って岸へ進む"] } },
        endings: {
          "#X07": E("遠回り。20分余計に泳いで上陸", "横へしばらく泳ぐと、急に沖へ引かれなくなり、波に乗ってゆっくり岸へ。上陸後30分は脚が立たなかったが、心臓はちゃんと動いている。", "流れに逆らわず、岸と平行に泳いで離岸流を抜けた。", "離岸流の幅はたいてい数十m。水面はむしろ穏やかで白波が少ない。平行に泳ぐか、浮いて手を振り助けを呼ぶ方がずっと楽。", true, "ja"),
          "#X08": E("流れに逆らい、10分で力尽きる", "必死に水をかいても、岸は少しも近づかない。腕は重くなり、飲む海水は増え、やがて顔を上げる力しか残らない。", "離岸流の中、岸へ向かって正面から全力で泳いだ。", "離岸流は五輪選手より速いこともある。正面から挑めば体力を使い果たす。これが離岸流による溺水の主な原因。", false, "ja"),
          "#X09": E("海底を探して潜る", "2m潜っても底に届かない。浮上した時にはさらに沖へ流され、肺の空気も尽きていた。", "離岸流の中で潜り、海底を蹴って戻ろうとした。", "離岸流は深い溝を流れることが多く、潜れば酸素と体力を無駄にするだけ。水面に浮いたまま横へ抜けるのが正解。", false, "ja")
        }
      }
    },
    x04_snowbound_car: {
      en: {
        location: "Mountain Highway · In a Blizzard",
        tarot: { prophecy: "\"What keeps you warm won't always let you wake.\"", upright: "Clear the Pipe, Stay Put", reversed: "Sealed In for Warmth" },
        nodes: { step1: { title: "A Cabin With No Signal", caption: "Blizzard · Car half-buried in a drift", desc: "A blizzard has stranded you on a mountain road; the car is half-buried in snow and your phone has no signal. The cabin keeps getting colder. You have half a tank, and outside you can't see the road signs.", choices: ["Dig out the exhaust, run the engine ten minutes an hour, window cracked", "Half a tank lasts till dawn; keep the heater on and seal the windows to hold the warmth", "While you still have strength, follow the guardrail down the mountain for help"] } },
        endings: {
          "#X10": E("Cold till dawn", "You run the engine ten minutes every hour and shiver in every layer you own the rest of the time. At dawn a snowplow's amber light appears in the mirror. You're too cold to speak, but you can still wave.", "Cleared the buried exhaust, ran the heater only in bursts with a window cracked, and stayed with the car.", "Carbon monoxide is a leading killer of people stranded in snow: a buried tailpipe sends exhaust into the cabin. Stay with the car, clear the pipe, run the engine in bursts with a window cracked.", true, "en"),
          "#X11": E("Warm and cozy, fast asleep", "The heater makes you drowsy; you recline the seat and close your eyes. When rescuers find the car the next day, the tank has run dry.", "Idled in a sealed car to keep warm while the exhaust was buried in snow, and fell asleep.", "Carbon monoxide is colorless and odorless; early poisoning just feels like a headache and sleepiness. With a blocked tailpipe, a cabin can reach lethal levels within tens of minutes.", false, "en"),
          "#X12": E("Alone into the storm", "Ten minutes in, you look back and the car is gone. The wind erases your footprints, and you walk downhill by feel.", "Left the car on foot in a blizzard to seek help.", "A car is far easier to spot than a person, and it's your best windbreak. People who leave their vehicle in a snow emergency fare far worse.", false, "en")
        }
      },
      ja: {
        location: "山岳道路・吹雪の中",
        tarot: { prophecy: "「あなたを温めるものが、目を覚まさせてくれるとは限らない。」", upright: "排気管を掘り車に残る", reversed: "密閉して暖を取る" },
        nodes: { step1: { title: "圏外の車内", caption: "吹雪・車が雪に半分埋まる", desc: "吹雪で山道に閉じ込められた。車は雪に半分埋まり、スマホは圏外。車内の温度は下がり続け、燃料は半分。外は道路標識も見えない。", choices: ["排気管を掘り出し、1時間に10分エンジン、窓は少し開ける", "燃料半分で朝まで持つ、暖房をつけ窓を閉め切って保温", "体力があるうちにガードレール沿いに歩いて下山し助けを呼ぶ"] } },
        endings: {
          "#X10": E("凍えながら朝を待つ", "1時間に10分だけエンジンをかけ、それ以外はありったけの服を着て震える。夜明け、除雪車の黄色いライトがミラーに映る。声は出ないが、手はまだ振れる。", "雪に埋まった排気管を掘り出し、暖房は間欠的に、窓を少し開けて車に残った。", "雪で立ち往生した時の主な死因の一つが一酸化炭素中毒。排気管が雪で塞がると排ガスが車内に入る。車に残り、排気管を掘り、エンジンは間欠的に、窓を少し開ける。", true, "ja"),
          "#X11": E("ぽかぽか、ぐっすり", "暖房で眠くなり、シートを倒して目を閉じる。翌日、救助隊が車を見つけた時、燃料は空になっていた。", "排気管が雪に埋まったまま、密閉した車内でアイドリングして眠った。", "一酸化炭素は無色無臭、初期症状は頭痛と眠気だけ。排気管が塞がれば、車内は数十分で致死濃度に達しうる。", false, "ja"),
          "#X12": E("ひとり吹雪の中へ", "10分歩いて振り返ると、もう車は見えない。風が足跡を消し、勘だけで下っていく。", "吹雪の中、車を離れて徒歩で助けを求めた。", "車は人よりはるかに見つけやすく、最高の風よけでもある。雪で立ち往生して車を離れた人の生存率は明らかに低い。", false, "ja")
        }
      }
    },
    x05_electrocution: {
      en: {
        location: "Construction Site · Wet Ground",
        tarot: { prophecy: "\"An outstretched hand is sometimes just one more wire.\"", upright: "Kill the Power", reversed: "Bare-Handed Rescue" },
        nodes: { step1: { title: "A Body in Spasm", caption: "Frayed extension cord · Standing water", desc: "On a break, a coworker gripping a frayed extension cord collapses into a puddle, convulsing and unable to make a sound. The breaker box is in a tin shed twenty meters away.", choices: ["Run to the shed, throw the main breaker, then come back for them", "Every second counts; grab their arm and drag them out of the water", "Wrap both hands in a wet towel as a barrier, then pull them away"] } },
        endings: {
          "#X13": E("Main breaker: a dozen seconds slower", "You sprint to the shed and throw the main switch; your coworker goes limp and the spasms stop. You check breathing and call an ambulance, and only then notice your own legs shaking.", "Didn't touch the victim; cut the power first.", "A person being electrocuted is live; touching them puts you in the circuit. Cut the power first; only if you can't, push the source away with dry wood or plastic.", true, "en"),
          "#X14": E("Hand in hand", "The moment you grab their arm, a force locks your fingers onto them. You're standing in the same puddle.", "Grabbed a person who was still being electrocuted with bare hands.", "Current makes muscles contract involuntarily, so you can't let go. Rescuers who touch the victim directly often become the second casualty.", false, "en"),
          "#X15": E("Wet-towel gloves", "You soak the towel so it'll grip better. As you seize their collar, current runs straight through the wet towel into your hands.", "Wrapped hands in a wet cloth to pull an electrocution victim free.", "Wet fabric conducts electricity more easily. Insulation means dry wood, plastic or rubber, not water.", false, "en")
        }
      },
      ja: {
        location: "工事現場の休憩所・水たまり",
        tarot: { prophecy: "「差し伸べた手が、もう一本の電線になることもある。」", upright: "まず電源を切る", reversed: "素手で救助" },
        nodes: { step1: { title: "けいれんする体", caption: "被覆の破れた延長コード・水たまり", desc: "休憩中、被覆の破れた延長コードを握った同僚が水たまりに倒れてけいれんし、声も出せない。分電盤は20m先のトタン小屋の中。", choices: ["小屋へ走ってメインブレーカーを落とし、戻って助ける", "一刻を争う、腕をつかんで水たまりから引きずり出す", "濡らしたタオルを両手に巻いて隔て、引き離す"] } },
        endings: {
          "#X13": E("メインブレーカー。十数秒の遠回り", "小屋へ走ってメインスイッチを落とすと、同僚の体から力が抜けけいれんが止まる。呼吸を確かめ救急車を呼んでから、自分の脚も震えていることに気づく。", "感電者に直接触れず、まず電源を切った。", "感電中の人の体には電気が流れている。触れれば救助者も回路の一部になる。まず電源を切り、無理なら乾いた木やプラスチックで電源を払う。", true, "ja"),
          "#X14": E("手をつなぐ", "腕に触れた瞬間、何かの力で指が相手の体に張りつく。あなたも同じ水たまりに立っている。", "感電中の人を素手でつかんだ。", "電流は筋肉を勝手に収縮させ、つかむと離せなくなる。感電者に直接触れた救助者が二人目の被害者になることは多い。", false, "ja"),
          "#X15": E("濡れタオルの手袋", "密着させようとタオルを濡らす。襟をつかんだ瞬間、電流が濡れたタオルを伝って手に流れ込む。", "濡れた布を手に巻いて感電者を引き離そうとした。", "濡れた布はむしろ電気を通しやすい。絶縁には乾いた木、プラスチック、ゴムを使い、水は足さない。", false, "ja")
        }
      }
    },
    x06_flooded_road: {
      en: {
        location: "Suburban Road · After a Downpour",
        tarot: { prophecy: "\"The depth the water shows you never includes its strength.\"", upright: "Turn Around", reversed: "Drive Through" },
        nodes: { step1: { title: "The Flooded Dip", caption: "After the storm · Water drifting slowly right", desc: "On the way home, the road ahead is flooded. The water looks only half as high as your tires and is drifting slowly to the right. A car just came through from the other side. The detour adds forty minutes.", choices: ["Turn around and take the route that adds forty minutes", "The SUV sits high; drop to a low gear and ease through", "Get out, wade a few steps to check the depth, then decide"] } },
        endings: {
          "#X16": E("Turned around, forty minutes late", "You watch the flooded stretch shrink in the mirror, grumbling about the detour. That night the news shows a car swept into the ditch on that very road.", "Didn't try to cross; took the detour.", "Moving water always looks shallower than it is. About 30 cm of flowing water can float most cars. See a flooded road, turn around.", true, "en"),
          "#X17": E("High clearance, drifting tail", "Halfway across the steering suddenly goes light; the car slides sideways with the current and the front wheels lose the road.", "Drove a high-clearance vehicle into flowing floodwater.", "High clearance only delays water reaching the engine; it also makes the body easier to float. In moving water a car gets pushed like a boat.", false, "en"),
          "#X18": E("Measuring it yourself", "The water is only calf-deep, but your second step knocks you off your feet, and the next moment you're beside the roadside drain.", "Waded into flowing floodwater to check its depth.", "Around 15 cm of moving water can knock an adult off balance, and flooded roads often hide drains whose covers have washed away.", false, "en")
        }
      },
      ja: {
        location: "郊外の道路・豪雨のあと",
        tarot: { prophecy: "「水面が教える深さに、水の力は含まれていない。」", upright: "引き返す", reversed: "強行突破" },
        nodes: { step1: { title: "冠水した下り坂", caption: "豪雨のあと・水がゆっくり右へ流れる", desc: "帰り道、前方の道路が豪雨で冠水している。水はタイヤの半分ほどに見え、右へゆっくり流れている。対向車がさっき渡ってきた。迂回すると40分余計にかかる。", choices: ["Uターンし、40分余計にかかる道へ", "SUVは車高が高い、低速ギアでゆっくり渡る", "車を降りて数歩入り、深さを確かめてから決める"] } },
        endings: {
          "#X16": E("引き返して40分の遅刻", "冠水区間がミラーの中で小さくなるのを見ながら、遠回りに文句を言う。その夜のニュースで、あの道で車が側溝に流される映像が流れた。", "渡ろうとせず、迂回を選んだ。", "流れる水は実際より浅く見える。約30cmの流水でほとんどの車は浮く。冠水路を見たら引き返す。", true, "ja"),
          "#X17": E("高い車高、流れる車尾", "半分ほど進むとハンドルが急に軽くなり、車は流れに押されて横へ滑り、前輪が路面から離れる。", "車高の高い車で流れのある冠水路に進入した。", "車高が高いのはエンジンへの浸水を遅らせるだけで、車体はむしろ浮きやすい。流水の中の車は船のように押し流される。", false, "ja"),
          "#X18": E("自分で測る", "水はふくらはぎまでなのに、二歩目で流れに足をすくわれ、次の瞬間には道路脇の側溝のそばにいた。", "流れのある冠水路に歩いて入り、深さを確かめようとした。", "約15cmの流水でも大人はバランスを崩しうる。冠水した道路の下には蓋が流された側溝が隠れていることも多い。", false, "ja")
        }
      }
    }
  };
  if (global.I18N && typeof global.I18N.registerCases === "function") {
    global.I18N.registerCases(DATA);
  } else {
    global.__EXAM_I18N = DATA;
  }
})(window);
