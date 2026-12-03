/* ==========================================================================
 * 達爾文大阿爾克那 — 多語系模組 (繁體中文 zh / English en / 日本語 ja)
 * ========================================================================== */

(function (global) {
  "use strict";

  const STORAGE_KEY = "darwin_almanac_lang";
  const SUPPORTED_LANGS = ["zh", "en", "ja"];

  function detectDefaultLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {}
    const nav = (typeof navigator !== "undefined" && navigator.language) ? navigator.language.toLowerCase() : "zh";
    if (nav.startsWith("ja")) return "ja";
    if (nav.startsWith("en")) return "en";
    return "zh";
  }

  let currentLang = detectDefaultLang();

  const UI_STRINGS = {
    zh: {
      brandTitle: "達爾文牌冊",
      introLatin: "CODEX DARWINIANUS",
      introTitle: "達爾文牌冊",
      introSub: "正位生還，逆位留名",
      introPremise: "每一張大阿爾克那，\n都是一場真實的人類決策現場。\n你將回到當下，僅憑客觀條件抉擇。",
      introDarwinLabel: "關於達爾文獎 · DARWIN AWARDS",
      introDarwinBody: "「達爾文獎」是一項源自 1993 年的黑色幽默獎項，用以「表揚」那些以極度荒誕、違背常識的方式自我淘汰，進而「改善人類基因庫」的真實人物——他們用最驚人的判斷失誤，替世人示範了常識的底線。",
      rule1Title: "抽牌進場",
      rule1Body: "憑直覺翻開命運牌與模糊預言",
      rule2Title: "親歷抉擇",
      rule2Body: "沒有數值提示，全憑常識判斷",
      rule3Title: "正逆雙收",
      rule3Body: "解鎖正位生還，或逆位載入檔案",
      enterArchiveBtn: "翻開牌冊 →",
      introHint: "開啟音效體驗更佳",
      introBackLink: "← 返回原型實驗室",
      codexBtn: "牌冊",
      soundToggle: "音效開關",
      drawPrompt: "憑直覺抽取一張命運牌",
      allSuits: "全部",
      stepLabel: "STEP {n}",
      uprightPrefix: "正位",
      reversedPrefix: "逆位",
      shareBtn: "一鍵分享圖卡",
      shareGenerating: "正在生成圖卡...",
      shareSuccess: "已分享或下載圖卡！",
      undoBtn: "↶ 回到上一步試其他選項",
      replayBtn: "重玩本案",
      viewCodexBtn: "查看牌冊",
      redrawBtn: "重新抽牌",
      reshuffleBtn: "洗牌",
      enterDrawnCaseBtn: "進入歷史現場 →",
      prophecyPlaceholder: "點選上方任一張牌，翻開年份、地點與命運預言",
      backToDrawBtn: "← 返回抽牌",
      almanacBookTitle: "78 張達爾文牌冊",
      prevPageBtn: "‹ 上一頁",
      nextPageBtn: "下一頁 ›",
      pageIndicator: "第 {page} / {total} 頁",
      playUndoBtn: "返回上一步",
      playRestartBtn: "重玩本案",
      playHomeBtn: "重新抽牌",
      historyBoxTitle: "真實歷史檔案",
      cat_safe: "安全結案",
      cat_winner: "正式得主",
      cat_honorable: "榮譽提名",
      cat_legend: "都市傳說",
      almanacModalTitle: "達爾文檔案圖鑑",
      filterAll: "全部 ({n})",
      almanacProgress: "已收錄 {done} / {total} 份檔案",
      resetProgress: "清除收集紀錄",
      newUnlock: "NEW UNLOCK",
      shareFooter: "78 張真實人類迷惑行為塔羅檔案",
      startExamBtn: "開始 5 案生存鑑定 →",
      freeExploreBtn: "自由抽牌與 78 張牌冊",
      examProgressLabel: "生存鑑定 {cur} / {total}",
      examNoUndoHint: "正式鑑定中・不可回溯",
      examNextBtn: "進入下一案（{next} / {total}）→",
      examFinishBtn: "領取人類常識鑑定證書 →",
      examCertBadge: "CODEX DARWINIANUS · OFFICIAL ASSESSMENT",
      examTitle: "人類常識鑑定證書",
      examSurviveRate: "基因保留率 {rate}%",
      examSurvivedTag: "生還",
      examFailedTag: "淘汰",
      examShareBtn: "一鍵分享鑑定證書",
      examRetryBtn: "再測一次（換 5 題）",
      examToCodexBtn: "進入 78 張牌冊補齊結局",
      examRank_5: "S 級｜天擇免疫者",
      examRank_4: "A 級｜冷靜的倖存者",
      examRank_3: "B 級｜驚險過關的凡人",
      examRank_2: "C 級｜達爾文邊緣人",
      examRank_1: "D 級｜榮譽提名常客",
      examRank_0: "F 級｜達爾文終身成就獎",
      examVerdict_5: "「五關全數看破。你的常識與直覺，令自然天擇完全無從下手。」",
      examVerdict_4: "「僅差一步滿分，多數時候你都能在災難發生前停手。」",
      examVerdict_3: "「勉強保住基因，但有幾次離新聞頭條只差幾公分。」",
      examVerdict_2: "「常識與作死各半，建議先別自己動手修車或接電線。」",
      examVerdict_1: "「五場有四場沒撐過去，達爾文委員會已經記住你的名字。」",
      examVerdict_0: "「完美避開所有生路。請務必把這張證書裱起來警惕親友。」"
    },
    en: {
      brandTitle: "Darwin Codex",
      introLatin: "CODEX DARWINIANUS",
      introTitle: "Darwin Codex",
      introSub: "Upright You Live, Reversed You're Archived",
      introPremise: "Every Major Arcana card\nis a real human decision under pressure.\nStep back in time with only the facts on site.",
      introDarwinLabel: "ABOUT THE DARWIN AWARDS",
      introDarwinBody: "Born in 1993, the Darwin Awards are a tongue-in-cheek honor saluting real people who improved the human gene pool by removing themselves from it in spectacularly foolish ways—demonstrating the outer limits of common sense.",
      rule1Title: "Draw Fate",
      rule1Body: "Flip a Tarot card and its cryptic omen",
      rule2Title: "Decide Live",
      rule2Body: "No stat bars—just common sense",
      rule3Title: "Dual Archive",
      rule3Body: "Unlock Upright survival or Reversed infamy",
      enterArchiveBtn: "Open the Codex →",
      introHint: "Best experienced with sound on",
      introBackLink: "← Back to Prototype Lab",
      codexBtn: "Codex",
      soundToggle: "Toggle Sound",
      drawPrompt: "Trust your instinct and draw a card",
      allSuits: "All",
      stepLabel: "STEP {n}",
      uprightPrefix: "Upright",
      reversedPrefix: "Reversed",
      shareBtn: "Share Report Card",
      shareGenerating: "Generating Card...",
      shareSuccess: "Report card shared or downloaded!",
      undoBtn: "↶ Step Back & Try Another",
      replayBtn: "Replay",
      viewCodexBtn: "Codex",
      redrawBtn: "New Card",
      reshuffleBtn: "Shuffle",
      enterDrawnCaseBtn: "Enter Scene →",
      prophecyPlaceholder: "Tap any card above to reveal year, location, and omen",
      backToDrawBtn: "← Draw",
      almanacBookTitle: "78-Card Darwin Codex",
      prevPageBtn: "‹ Prev",
      nextPageBtn: "Next ›",
      pageIndicator: "Page {page} / {total}",
      playUndoBtn: "Step Back",
      playRestartBtn: "Restart",
      playHomeBtn: "Redraw",
      historyBoxTitle: "Historical Archive",
      cat_safe: "Safe Survival",
      cat_winner: "Darwin Winner",
      cat_honorable: "Honorable Mention",
      cat_legend: "Urban Legend",
      almanacModalTitle: "Darwin Case Almanac",
      filterAll: "All ({n})",
      almanacProgress: "Unlocked {done} / {total} Files",
      resetProgress: "Reset Progress",
      newUnlock: "NEW UNLOCK",
      shareFooter: "78 Real-World Chronicles of Human Folly",
      startExamBtn: "Start 5-Case Survival Test →",
      freeExploreBtn: "Free Draw & 78-Card Codex",
      examProgressLabel: "Survival Test {cur} / {total}",
      examNoUndoHint: "Official Test · No Undo",
      examNextBtn: "Next Case ({next} / {total}) →",
      examFinishBtn: "Claim Survival Certificate →",
      examCertBadge: "CODEX DARWINIANUS · OFFICIAL ASSESSMENT",
      examTitle: "HUMAN COMMON SENSE CERTIFICATE",
      examSurviveRate: "Gene Retention {rate}%",
      examSurvivedTag: "SURVIVED",
      examFailedTag: "ELIMINATED",
      examShareBtn: "Share Certificate PNG",
      examRetryBtn: "Retake (5 New Cases)",
      examToCodexBtn: "Explore 78-Card Codex",
      examRank_5: "Rank S | Immune to Natural Selection",
      examRank_4: "Rank A | Calm Survivor",
      examRank_3: "Rank B | Narrowly Escaped",
      examRank_2: "Rank C | Living on the Edge",
      examRank_1: "Rank D | Honorable Mention Regular",
      examRank_0: "Rank F | Lifetime Darwin Laureate",
      examVerdict_5: "\"5 for 5. Your common sense leaves natural selection completely unemployed.\"",
      examVerdict_4: "\"Calm under pressure—you spotted nearly every hidden trap before it bit.\"",
      examVerdict_3: "\"Genes intact, though a couple of close calls nearly made the evening news.\"",
      examVerdict_2: "\"Half survivor, half cautionary tale. Please hire a licensed pro next time.\"",
      examVerdict_1: "\"Four out of five fatal lapses. The Darwin Committee has your file ready.\"",
      examVerdict_0: "\"Zero survivors. Frame this certificate as a public safety reminder.\""
    },
    ja: {
      brandTitle: "ダーウィン牌冊",
      introLatin: "CODEX DARWINIANUS",
      introTitle: "ダーウィン牌冊",
      introSub: "正位置で生還、逆位置で記録入り",
      introPremise: "すべての大アルカナは、\n現実に起きた人類の決断の現場。\n数値ヒントなし、常識だけを頼りに選び抜け。",
      introDarwinLabel: "ダーウィン賞とは · DARWIN AWARDS",
      introDarwinBody: "1993年に始まったブラックユーモア賞。常識外れの愚かな行動で自らを淘汰し、「人類の遺伝子プールに貢献した」実在の人物たちを皮肉を込めて称え、世間に常識の境界線を示した記録である。",
      rule1Title: "カードを引く",
      rule1Body: "直感で運命の札と曖昧な予言をめくる",
      rule2Title: "現場で決断",
      rule2Body: "数値表示なし、頼りはあなたの常識のみ",
      rule3Title: "正逆両面収集",
      rule3Body: "正位置の生還か、逆位置の珍事記録を解放",
      enterArchiveBtn: "牌冊を開く →",
      introHint: "サウンドONでのプレイを推奨",
      introBackLink: "← プロトタイプ一覧へ戻る",
      codexBtn: "図鑑",
      soundToggle: "サウンド切替",
      drawPrompt: "直感で運命のカードを1枚引け",
      allSuits: "すべて",
      stepLabel: "STEP {n}",
      uprightPrefix: "正位置",
      reversedPrefix: "逆位置",
      shareBtn: "レポート画像を共有",
      shareGenerating: "画像を作成中...",
      shareSuccess: "画像を共有・保存しました！",
      undoBtn: "↶ 1つ前に戻って別の選択を試す",
      replayBtn: "やり直す",
      viewCodexBtn: "図鑑",
      redrawBtn: "引き直す",
      reshuffleBtn: "シャッフル",
      enterDrawnCaseBtn: "現場へ進む →",
      prophecyPlaceholder: "上のカードを1枚タップして年号・場所・予言をめくる",
      backToDrawBtn: "← 戻る",
      almanacBookTitle: "全78枚 ダーウィン牌冊",
      prevPageBtn: "‹ 前へ",
      nextPageBtn: "次へ ›",
      pageIndicator: "{page} / {total} ページ",
      playUndoBtn: "1つ戻る",
      playRestartBtn: "やり直す",
      playHomeBtn: "引き直す",
      historyBoxTitle: "実在する歴史アーカイブ",
      cat_safe: "無事生還",
      cat_winner: "正式受賞者",
      cat_honorable: "特別賞",
      cat_legend: "都市伝説級",
      almanacModalTitle: "ダーウィン事件図鑑",
      filterAll: "すべて ({n})",
      almanacProgress: "解放済み {done} / {total} 件",
      resetProgress: "記録をリセット",
      newUnlock: "NEW UNLOCK",
      shareFooter: "78の実在する人類珍事タロット記録",
      startExamBtn: "5問サバイバル鑑定を開始 →",
      freeExploreBtn: "フリー抽選・全78枚図鑑",
      examProgressLabel: "サバイバル鑑定 {cur} / {total}",
      examNoUndoHint: "本鑑定中・やり直し不可",
      examNextBtn: "次の事件へ ({next} / {total}) →",
      examFinishBtn: "常識鑑定書を受け取る →",
      examCertBadge: "CODEX DARWINIANUS · OFFICIAL ASSESSMENT",
      examTitle: "人類常識サバイバル鑑定書",
      examSurviveRate: "遺伝子保存率 {rate}%",
      examSurvivedTag: "生還",
      examFailedTag: "淘汰",
      examShareBtn: "鑑定書画像を共有",
      examRetryBtn: "もう一度挑戦 (別5問)",
      examToCodexBtn: "全78枚図鑑へ",
      examRank_5: "S級｜自然淘汰免疫者",
      examRank_4: "A級｜冷静な生還者",
      examRank_3: "B級｜紙一重の凡人",
      examRank_2: "C級｜ダーウィン賞予備軍",
      examRank_1: "D級｜特別賞の常連",
      examRank_0: "F級｜ダーウィン生涯功労賞",
      examVerdict_5: "「全問生還。あなたの常識の前に自然淘汰も手が出せない。」",
      examVerdict_4: "「大惨事の手前で冷静に踏みとどまれる、堅実な判断力の持ち主。」",
      examVerdict_3: "「辛うじて生き残ったが、数回はニュース沙汰寸前だった。」",
      examVerdict_2: "「生還と自滅が半々。車のジャッキアップや配線作業はプロに任せよう。」",
      examVerdict_1: "「5問中4問で脱落。ダーウィン賞選考委員会があなたの名を記憶した。」",
      examVerdict_0: "「見事なまでの全滅。この鑑定書を額に入れて家族に見せよう。」"
    }
  };

  const SUIT_NAMES = {
    major: { zh: "大阿爾克那", en: "Major Arcana", ja: "大アルカナ" },
    wands: { zh: "權杖", en: "Wands", ja: "ワンド" },
    cups: { zh: "聖杯", en: "Cups", ja: "カップ" },
    swords: { zh: "寶劍", en: "Swords", ja: "ソード" },
    pentacles: { zh: "錢幣", en: "Pentacles", ja: "ペンタクル" }
  };

  const SUIT_SHORT_NAMES = {
    major: { zh: "大牌", en: "Major", ja: "大牌" },
    wands: { zh: "權杖", en: "Wands", ja: "杖" },
    cups: { zh: "聖杯", en: "Cups", ja: "杯" },
    swords: { zh: "寶劍", en: "Swords", ja: "剣" },
    pentacles: { zh: "錢幣", en: "Coins", ja: "貨" }
  };

  const MAJOR_NAMES = {
    "0": { zh: "愚者", en: "The Fool", ja: "愚者" },
    "I": { zh: "魔術師", en: "The Magician", ja: "魔術師" },
    "II": { zh: "女祭司", en: "The High Priestess", ja: "女教皇" },
    "III": { zh: "皇后", en: "The Empress", ja: "女帝" },
    "IV": { zh: "皇帝", en: "The Emperor", ja: "皇帝" },
    "V": { zh: "教皇", en: "The Hierophant", ja: "法王" },
    "VI": { zh: "戀人", en: "The Lovers", ja: "恋人" },
    "VII": { zh: "戰車", en: "The Chariot", ja: "戦車" },
    "VIII": { zh: "力量", en: "Strength", ja: "力" },
    "IX": { zh: "隱者", en: "The Hermit", ja: "隠者" },
    "X": { zh: "命運之輪", en: "Wheel of Fortune", ja: "運命の輪" },
    "XI": { zh: "正義", en: "Justice", ja: "正義" },
    "XII": { zh: "倒吊人", en: "The Hanged Man", ja: "吊された男" },
    "XIII": { zh: "死神", en: "Death", ja: "死神" },
    "XIV": { zh: "節制", en: "Temperance", ja: "節制" },
    "XV": { zh: "惡魔", en: "The Devil", ja: "悪魔" },
    "XVI": { zh: "高塔", en: "The Tower", ja: "塔" },
    "XVII": { zh: "星星", en: "The Star", ja: "星" },
    "XVIII": { zh: "月亮", en: "The Moon", ja: "月" },
    "XIX": { zh: "太陽", en: "The Sun", ja: "太陽" },
    "XX": { zh: "審判", en: "Judgement", ja: "審判" },
    "XXI": { zh: "世界", en: "The World", ja: "世界" }
  };

  const MINOR_RANKS = {
    "王牌": { en: "Ace", ja: "エース" },
    "一": { en: "Ace", ja: "エース" },
    "二": { en: "Two", ja: "2" },
    "三": { en: "Three", ja: "3" },
    "四": { en: "Four", ja: "4" },
    "五": { en: "Five", ja: "5" },
    "六": { en: "Six", ja: "6" },
    "七": { en: "Seven", ja: "7" },
    "八": { en: "Eight", ja: "8" },
    "九": { en: "Nine", ja: "9" },
    "十": { en: "Ten", ja: "10" },
    "侍者": { en: "Page", ja: "ペイジ" },
    "騎士": { en: "Knight", ja: "ナイト" },
    "皇后": { en: "Queen", ja: "クイーン" },
    "國王": { en: "King", ja: "キング" }
  };

  const SUIT_PREFIX_ZH = {
    wands: "權杖",
    cups: "聖杯",
    swords: "寶劍",
    pentacles: "錢幣"
  };

  // First 8 classic Major Arcana cases with full en & ja translations (matching exact node & ending IDs)
  const CASE_I18N = {
    gas_station: {
      en: {
        location: "USA · Self-Serve Gas Station",
        tarot: {
          prophecy: "\"A faint spark in the dark is often harder to temper than pitch blackness.\"",
          upright: "Restraint Saves",
          reversed: "Fiery Imbalance"
        },
        nodes: {
          gs_1: {
            title: "The Nozzle Seems Stuck",
            desc: "At 2 a.m. in a dimly lit self-serve gas station, you insert the nozzle into your tank. You squeeze for a while, hear no shut-off click, and can't see how full it is.",
            choices: [
              "Flick your pocket lighter briefly to peek inside the filler neck",
              "Shake the stuck nozzle vigorously to jar the valve loose",
              "Stop fueling early at 1/3 tank, hang up the nozzle, and drive off"
            ]
          },
          gs_2: {
            title: "Brief Wait Before Checkout",
            desc: "Fueling is done, and the register is syncing. The clerk asks you to wait outside for a few minutes. Thirsty, you spot an old soda vending machine nearby.",
            choices: [
              "Pull out a cigarette and light up to pass the time",
              "Grab both sides of the vending machine and rock it forward for a free drink",
              "Rinse your pants in the restroom sink and drink from the free water fountain"
            ]
          }
        },
        endings: {
          "#01": {
            title: "Human Torch",
            outcome: "The instant the flint sparks, invisible gasoline vapor hovering above the filler neck ignites, hurling you and the nozzle across the pump island.",
            sync: { label: "100% Historical Sync", note: "You made the exact choice of multiple real victims—skipping an $8 flashlight to peer in with a lighter." },
            fact: "Across multiple documented cases, drivers lit cigarette lighters to inspect fuel tanks, often claiming they were 'far enough away.'",
            science: "Physics/Chemistry: Liquid gasoline doesn't burn first—invisible, heavier-than-air gasoline vapor ignites explosively."
          },
          "#02": {
            title: "Walking Barbecue",
            outcome: "Waiting outside, you spark a cigarette. Before the flame touches tobacco, residual gas vapors soaking your cuffs and jeans erupt into a fireball.",
            sync: { label: "100% Historical Sync", note: "You repeated the classic chain error: ignoring fuel splash on clothes and lighting up minutes later." },
            fact: "Many station fires occur away from the pump after fuel splashes onto cotton clothing and continues evaporating.",
            science: "Physics/Chemistry: Fuel-soaked fabric off-gasses flammable vapor even after feeling dry to the touch."
          },
          "#03": {
            title: "Banned Regular",
            outcome: "As soon as you pull out a cigarette, the attendant rushes out waving a fire extinguisher and kicks you off the lot. Embarrassing, yet alive.",
            sync: { label: "Historical Divergence: Safe Exit", note: "Because you didn't splash fuel on yourself earlier, breaking the no-smoking rule only earned a scolding." },
            fact: "Without soaked clothing, most violators are stopped by staff; fatal fires usually combine splashed fuel with a spark.",
            science: "Safety Rule: Station no-smoking zones cover the entire forecourt, not just one meter around the pump."
          },
          "#04": {
            title: "Patient Citizen",
            outcome: "You spend 15 minutes filling out a tedious paper refund form. You lose a little time and stay thirsty, but keep your life.",
            sync: { label: "Historical Divergence: Safe Exit", note: "You resisted $1.50 of frustration and stayed off the vending-machine fatality list." },
            fact: "Filing a refund claim instead of wrestling a 360 kg machine is the only zero-risk move.",
            science: "Statistics: Paperwork beats fighting a top-heavy metal cabinet over a soda can."
          },
          "#05": {
            title: "Weight of $1.50",
            outcome: "You pull the vending machine forward to shake loose a stuck can. Its high center of gravity tips past the fulcrum, crushing you beneath 360 kg of steel.",
            sync: { label: "100% Historical Sync", note: "You joined over 35 real-world victims who rocked vending machines for spare change." },
            fact: "Vending machine tip-overs historically caused more fatalities than shark attacks, prompting modern anti-tip floor bolts.",
            science: "Mechanics: Once a top-heavy cabinet tilts past ~15 degrees, human strength cannot pull it upright."
          }
        }
      },
      ja: {
        location: "アメリカ・セルフ給油所",
        tarot: {
          prophecy: "「闇夜の微かな光は、漆黒よりも制御しがたい。」",
          upright: "節度ある生還",
          reversed: "火気失衡"
        },
        nodes: {
          gs_1: {
            title: "給油ノズルが引っかかった",
            desc: "午前2時の暗いセルフ給油所。ノズルを差し込んで握っても止まる音がせず、どれだけ入ったか全く見えない。",
            choices: [
              "ポケットのライターを点けて給油口の中を覗き込む",
              "詰まったバルブを開けるためノズルを強く振り回す",
              "満タンを諦め、1/3入ったところでノズルを戻して出発する"
            ]
          },
          gs_2: {
            title: "精算待ちのちょっとした空き時間",
            desc: "給油は終わり、レジの通信待ちで外に立っている。喉が渇いたところに古い飲料自販機が目に入った。",
            choices: [
              "待ち時間にタバコを取り出して一服する",
              "自販機の両側を掴み、前に傾けて飲み物を揺すり落とす",
              "トイレの洗面台でズボンを流し、無料の水飲み場へ行く"
            ]
          }
        },
        endings: {
          "#01": {
            title: "人間照明灯",
            outcome: "ライターを着火した瞬間、給油口に滞留していた見えないガソリン蒸気が爆発的に引火し、ノズルごと吹き飛ばされた。",
            sync: { label: "歴史同期率 100%", note: "8ドルの懐中電灯を惜しんでライターで覗いた実在の当事者たちと全く同じ選択。" },
            fact: "「ライターで給油口を照らす」事故は何度も記録されており、周囲の警告を無視して起きた例も多い。",
            science: "物理・化学：燃えるのは液体ではなく、空気より重く目に見えない気化ガソリンである。"
          },
          "#02": {
            title: "歩くバーベキュー",
            outcome: "精算待ちでタバコに火を点けようとした瞬間、袖やズボンに染みたガソリン蒸気が一気に燃え上がった。",
            sync: { label: "歴史同期率 100%", note: "服についた油気を軽視し、数分後に喫煙するという典型的な連鎖ミスを再現。" },
            fact: "給油機から離れた場所で服の残留ガソリンに引火する事故は後を絶たない。",
            science: "物理・化学：綿の衣類に染みたガソリンは表面が乾いたように見えても可燃性ガスを発し続ける。"
          },
          "#03": {
            title: "出禁の常連客",
            outcome: "タバコを取り出した瞬間、店員が消火器を持って飛び出してきて怒鳴られ追い出された。恥ずかしいが無事生還。",
            sync: { label: "歴史分岐：安全回避", note: "直前にガソリンを浴びていなかったため、店員の叱責だけで済んだ。" },
            fact: "油を浴びていなければ多くは制止で済むが、油気と火花の重なりが致命傷になる。",
            science: "安全知識：給油所の禁煙エリアは敷地全体である。"
          },
          "#04": {
            title: "忍耐強い市民",
            outcome: "15分かけて面倒な返金用紙を記入した。時間は失ったが、命は無事に守られた。",
            sync: { label: "歴史分岐：安全回避", note: "1.5ドルの苛立ちを堪え、自販機下敷きリスト入りを回避。" },
            fact: "360kgの自販機と格闘するより正規の返金手続きが唯一の安全策。",
            science: "統計：面倒な書類も命には代えられない。"
          },
          "#05": {
            title: "1.5ドルの重み",
            outcome: "詰まった缶を落とそうと自販機を前に傾けた瞬間、360kgの巨体が支点を越えて正面から倒れ込んできた。",
            sync: { label: "歴史同期率 100%", note: "小銭のために自販機を揺すり命を落とした35名以上の当事者と同じ結末。" },
            fact: "かつて自販機転倒の死者数はサメ襲撃を上回るとされ、現在は転倒防止対策が進んでいる。",
            science: "力学：重心の高い自販機は約15度傾くと人力では戻せない。"
          }
        }
      }
    },
    glass_window: {
      en: {
        location: "Canada · Toronto",
        tarot: {
          prophecy: "\"At the height of applause, a hairline flaw quietly awakens.\"",
          upright: "Measured Test",
          reversed: "Blind Hubris"
        },
        nodes: {
          gw_1: {
            title: "Before the 24th-Floor Window",
            desc: "Standing in a 24th-floor conference room, 8 law students watch as you praise the building's shatterproof glass overlooking the downtown skyline.",
            choices: [
              "Grab a stapler from the table and rap the glass twice to show its hardness",
              "Step back three paces, sprint, and shoulder-charge the window"
            ]
          },
          gw_2: {
            title: "The Glass Holds",
            desc: "THUD! The pane doesn't budge and bounces you back onto the carpet. Front-row students gasp—but 3 in the back were looking down at their notes and missed it.",
            choices: [
              "Invite the sturdiest-looking student to push the glass gently themselves",
              "Step back and charge it a second time so the back row sees too"
            ]
          }
        },
        endings: {
          "#06": {
            title: "Safe, Boring Tour",
            outcome: "You calmly read the structural pressure ratings while students jot notes. Zero gasps, zero falls from 24 stories up.",
            sync: { label: "Historical Divergence: Safe Exit", note: "Unlike Garry Hoy in 1993, you kept your body off the glass." },
            fact: "Ordinary tours stick to verbal specs—less dramatic, 100% survivable.",
            science: "Workplace Principle: Spec sheets exist so nobody tests curtain walls with their own ribs."
          },
          "#07": {
            title: "Quit While Ahead",
            outcome: "Your first shoulder-charge bounces harmlessly off the pane. Even though 3 students missed it, you smile and move on to the next room.",
            sync: { label: "Historical Divergence: Timely Stop", note: "You stopped one charge earlier than the real 1993 victim." },
            fact: "In 1993, Garry Hoy had actually bounced off the window before—stopping after one stunt would have kept it an office anecdote.",
            science: "Material Fatigue: Passing one impact doesn't guarantee the frame survives a second."
          },
          "#08": {
            title: "Limit of the Frame",
            outcome: "You sprint and slam your shoulder into the glass again. Just as you promised, the pane never breaks—instead, the entire window frame pops out of its mullions, carrying you 24 floors down.",
            sync: { label: "100% Historical Sync", note: "You repeated Garry Hoy's exact 1993 Toronto decision—charging a second time after surviving the first." },
            fact: "38-year-old lawyer Garry Hoy threw himself against a 24th-floor window to impress visiting students; the glass stayed intact while the frame gave way.",
            science: "Structural Mechanics: Tempered glass resists distributed wind loads, not a 70 kg sprinting impact against the perimeter gasket."
          }
        }
      },
      ja: {
        location: "カナダ・トロント",
        tarot: {
          prophecy: "「喝采の絶頂で、わずかな亀裂が静かに目を覚ます。」",
          upright: "控えめな実演",
          reversed: "盲信の転落"
        },
        nodes: {
          gw_1: {
            title: "24階会議室の全面窓",
            desc: "24階の展望会議室で、8人の法学生にビルの安全性を熱弁している。目の前には市街地を一望する全面ガラス窓。",
            choices: [
              "机のホッチキスで窓を軽く2回叩き、硬さだけを伝える",
              "3歩下がって助走をつけ、肩からガラスに体当たりする"
            ]
          },
          gw_2: {
            title: "無傷で跳ね返ったガラス",
            desc: "ドン！と鈍い音がして、ガラスはびくともせずあなたをカーペットへ跳ね返した。前列は驚いたが、後列の3人はメモを見ていて見逃したようだ。",
            choices: [
              "一番体格の良い学生に自分で軽く押してみるよう勧める",
              "後列の3人にも見せるため、もう一度助走して体当たりする"
            ]
          }
        },
        endings: {
          "#06": {
            title: "退屈だが安全な案内",
            outcome: "耐風圧の仕様数値を淡々と読み上げ、学生たちは静かにメモを取った。誰も24階から落ちなかった。",
            sync: { label: "歴史分岐：安全回避", note: "1993年のギャリー・ホイのように体当たりせず、全員無事に案内を終えた。" },
            fact: "通常の見学会は口頭説明にとどめる。地味だがそれが唯一の生還ルートだ。",
            science: "原則：仕様書は肉体でテストしないために存在する。"
          },
          "#07": {
            title: "引き際を知る伝説",
            outcome: "1度目の体当たりで無傷で跳ね返された後、後列が見逃していても深追いせず次の部屋へ案内した。",
            sync: { label: "歴史分岐：間一髪の停止", note: "1993年の当事者より一歩早く手を引いた。" },
            fact: "史実でも1度目は無事だったとされ、そこで止めていればただの武勇伝で済んでいた。",
            science: "材料疲労：1回耐えたからといって2回目も枠が耐える保証はない。"
          },
          "#08": {
            title: "窓枠の限界",
            outcome: "助走をつけて再び肩から激突。宣言通りガラスは1ミリも割れなかった——代わりにアルミ枠ごとサッシから外れ、24階下へ墜落した。",
            sync: { label: "歴史同期率 100%", note: "1993年トロントの当事者と全く同じ「2度目の体当たり」を選択した。" },
            fact: "弁護士ギャリー・ホイはガラスが割れないことを証明しようとして枠ごと転落。ガラス自体は割れなかった。",
            science: "構造力学：強化ガラスは面荷重には強いが、枠際の衝撃荷重には弱い。"
          }
        }
      }
    },
    lawnchair_flight: {
      en: {
        location: "California, USA · San Pedro",
        tarot: {
          prophecy: "\"Thoughts drifting on the breeze often forget the way home above the clouds.\"",
          upright: "Backyard Beers",
          reversed: "Runaway Ascent"
        },
        nodes: {
          lc_1: {
            title: "Garage Launch Prep",
            desc: "You set up an aluminum lawn chair in the backyard with sandwiches, soda, and a pellet gun. Now decide how many helium weather balloons to tie on.",
            choices: [
              "Cut the budget to 10 balloons and spend the rest on two cases of beer",
              "Buy all 45 surplus weather balloons and tie every single one on",
              "Strap that sketchy 'military JATO rocket' from the garage onto your car roof instead"
            ]
          },
          lc_2: {
            title: "The Anchor Rope Snaps",
            desc: "SNAP! The final tether tied to the Jeep bumper breaks! You and the lawn chair shoot straight up into commercial airline corridors within minutes.",
            choices: [
              "Grit your teeth and shoot a few overhead balloons with the pellet gun",
              "Refuse to waste expensive balloons and wait for helium to leak naturally"
            ]
          },
          lc_3: {
            title: "Stall & Power Lines",
            desc: "After popping several balloons you descend steadily, but your freezing hands drop the pellet gun. Power lines loom below.",
            choices: [
              "Grip the armrests, curl up tight, and brace as the balloons snag the wires"
            ]
          }
        },
        endings: {
          "#09": {
            title: "Backyard Philosopher",
            outcome: "Ten balloons barely lift the chair 5 cm off the grass. Your neighbor stares over the fence for three minutes before quietly going inside.",
            sync: { label: "Historical Divergence: Safe Exit", note: "Keeping the budget to $100 kept both feet under 10 meters." },
            fact: "Most backyard balloon dreamers underestimate how much helium volume an adult requires.",
            science: "Physics: 1 m³ of helium lifts roughly 1 kg at sea level."
          },
          "#10": {
            title: "Rocket-Powered Roof",
            outcome: "You strap a military JATO rocket onto an old Chevy, hit 480 km/h, and embed it into an Arizona cliff—except none of this ever actually happened.",
            sync: { label: "Urban Legend Route", note: "You fell for the most famous fabricated internet legend in Darwin Award history." },
            fact: "The 'JATO Rocket Car' is a pure urban legend debunked on TV, archived as a classic myth.",
            science: "Fact-Checking: Real Darwin cases require verifiable police, medical, or news records."
          },
          "#11": {
            title: "Lawn Chair at 4,900 Meters",
            outcome: "Popping a few balloons brings you down into power lines, blacking out the block. You climb down unhurt—and receive a $1,500 FAA fine.",
            sync: { label: "100% Historical Sync", note: "You flew the exact runaway path of 1982's 'Lawnchair Larry' Walters." },
            fact: "Truck driver Larry Walters only meant to hover 10 meters up, ended up at 16,000 ft past two airliners, and earned an Honorable Mention.",
            science: "Atmospheric Physics: Falling air pressure at altitude expands balloons and accelerates climb."
          },
          "#12": {
            title: "Too Stingy to Pop",
            outcome: "Unwilling to waste $9 balloons, you drift past 6,000 meters into freezing thin air until consciousness fades.",
            sync: { label: "Historical Divergence: Worse Outcome", note: "Larry Walters popped balloons in time; holding onto $400 led to hypoxia." },
            fact: "Larry dropped his pellet gun mid-descent, but only after popping enough balloons to survive.",
            science: "Aviation Physiology: Above 5,500 m, oxygen drops below half sea-level pressure."
          }
        }
      },
      ja: {
        location: "アメリカ・カリフォルニア州",
        tarot: {
          prophecy: "「風に浮かぶ思いつきは、雲の向こうで帰り道を忘れる。」",
          upright: "地上の晩酌",
          reversed: "制御不能の上昇"
        },
        nodes: {
          lc_1: {
            title: "ガレージでの離陸準備",
            desc: "裏庭にアルミ製チェアを置き、サンドイッチと空気銃を用意した。ヘリウム気象気球を何個繋ぐか決めよう。",
            choices: [
              "予算を削って10個だけ買い、残りでビールを2ケース買う",
              "45個の軍用気象気球をまとめて買い、全部椅子に結びつける",
              "倉庫の『軍用ロケットブースター』を車の屋根に縛り付ける"
            ]
          },
          lc_2: {
            title: "固定ロープが突然切れた",
            desc: "バンパーに結んだ最後の命綱がプツンと切れた！椅子ごと猛スピードで旅客機航路へ急上昇していく。",
            choices: [
              "腹を括って空気銃で頭上の気球を何個か撃ち抜く",
              "もったいないので撃たず、自然にガスが抜けるのを待つ"
            ]
          },
          lc_3: {
            title: "降下と高圧電線エリア",
            desc: "数個撃ち抜いて降下を始めたが、かじかんだ手から空気銃が滑り落ちた。眼下には住宅地と電線が迫る。",
            choices: [
              "肘掛けを握りしめて丸くなり、気球が電線に絡む衝撃に備える"
            ]
          }
        },
        endings: {
          "#09": {
            title: "裏庭の哲学者",
            outcome: "10個の浮力では椅子が芝生から5cm浮くのが精一杯。隣人が垣根越しに3分間無言で見つめて家に戻った。",
            sync: { label: "歴史分岐：安全回避", note: "予算を抑えたおかげで地上10mにすら届かなかった。" },
            fact: "大人が浮かぶのに必要なヘリウム体積を見誤り、無害に終わるケースが多い。",
            science: "物理：ヘリウム1m³の浮力は約1kgに過ぎない。"
          },
          "#10": {
            title: "ロケット屋根の伝説",
            outcome: "旧車の屋根にJATOロケットを積んで時速480kmで崖に突っ込んだ——というのは実はネット上の完全な作り話である。",
            sync: { label: "都市伝説ルート", note: "実話ではなく、インターネットで広まった有名な創作都市伝説を踏んだ。" },
            fact: "JATOロケットカーは検証番組でも否定された代表的な都市伝説。",
            science: "検証：映画の脚本のような話ほど創作である可能性が高い。"
          },
          "#11": {
            title: "高度4,900mの芝生チェア",
            outcome: "数個の気球を撃って降下し、最後は高圧電線に引っかかって無傷で生還。後日FAAから1,500ドルの罰金が届いた。",
            sync: { label: "歴史同期率 100%", note: "1982年の「芝生チェアのラリー」と全く同じ航路を辿った。" },
            fact: "ラリー・ウォルターズは高度10mのつもりが旅客機航路へ飛び出し、生還して特別賞級の名声を得た。",
            science: "大気物理：上空ほど気圧が下がり気球が膨張して上昇が加速する。"
          },
          "#12": {
            title: "惜しくて撃てない高度",
            outcome: "1個9ドルの気球を惜しんで撃たずにいたら、高度6,000mの極寒・低酸素域へ運ばれ意識が遠のいていく。",
            sync: { label: "歴史分岐：史実より悪化", note: "史実のラリーは迷わず撃って生還した。" },
            fact: "高空で気球を割る決断ができなければ凍傷と酸欠に陥る。",
            science: "航空生理：高度5,500m以上では酸素量が地上の半分以下になる。"
          }
        }
      }
    },
    lemon_bank: {
      en: {
        location: "USA · Pittsburgh Bank",
        tarot: {
          prophecy: "\"He who believes himself cloaked in invisibility walks straight into the spotlight.\"",
          upright: "See Through Illusion",
          reversed: "Self-Deception"
        },
        nodes: {
          lb_1: {
            title: "Polaroid Test Before Leaving",
            desc: "You smear lemon juice all over your face and snap a Polaroid to test your invisibility—and the photo comes out completely blank, no face in sight!",
            choices: [
              "Convinced it's magic, skip further tests and head straight to the bank",
              "Your face feels sticky—wash up and retake a mirror test to be sure"
            ]
          },
          lb_2: {
            title: "Under Four Lobby Cameras",
            desc: "Inside the bright bank lobby, the AC dries the juice and stings your eyes. Four ceiling cameras point straight down at the counter.",
            choices: [
              "Look up, flash a confident smile at every camera, and hand over the note",
              "Worry the drying juice is wearing off and squeeze more lemon at the door"
            ]
          }
        },
        endings: {
          "#13": {
            title: "Truth of the Polaroid",
            outcome: "You shoot a second test in the mirror and realize you were holding the camera backward the first time. You cancel the heist and make iced lemon tea.",
            sync: { label: "Historical Divergence: Timely Stop", note: "One extra mirror check spared you from inspiring a famous psychology paper." },
            fact: "In 1995, the real culprit somehow snapped a blank Polaroid and took it as proof of invisibility.",
            science: "Reality Check: Lemon juice works as heat-revealed ink on paper, not optical cloaking."
          },
          "#14": {
            title: "Smiling at the Cameras",
            outcome: "You grin straight into all four CCTV lenses and hand the teller your note. When police knock on your door that night, you stammer: 'But I wore the juice!'",
            sync: { label: "100% Historical Sync", note: "You repeated McArthur Wheeler's 1995 Pittsburgh heist down to the smile." },
            fact: "McArthur Wheeler robbed two banks bare-faced with lemon juice on his skin; his case inspired the Dunning-Kruger Effect.",
            science: "Psychology: Extreme incompetence robs people of the ability to recognize their own absurdity."
          },
          "#15": {
            title: "Blinded by Citric Acid",
            outcome: "Squeezing fresh lemon juice at the lobby door pours acid straight into your eyes. You collapse howling before handing over any note.",
            sync: { label: "Historical Divergence: Instant Self-KO", note: "The real 1995 robber at least lasted through two lobbies before arrest." },
            fact: "Even during the real heist, Wheeler struggled to keep his stinging eyes open.",
            science: "Physiology: Citric acid on the cornea triggers immediate burning pain and reflex blepharospasm."
          }
        }
      },
      ja: {
        location: "アメリカ・ピッツバーグ銀行",
        tarot: {
          prophecy: "「透明マントを纏ったと信じる者ほど、真っ先に光の中へ歩み出る。」",
          upright: "幻想を見抜く",
          reversed: "自己欺瞞の盲信"
        },
        nodes: {
          lb_1: {
            title: "出発前のポラロイド実験",
            desc: "顔中にレモン果汁を塗りたくってポラロイドで撮ってみると、なんと写真には何も映らず真っ白だった！",
            choices: [
              "完璧だと確信し、再テストせず市内の銀行へ向かう",
              "ベタベタして気持ち悪いので一度顔を洗い、鏡の前で撮り直す"
            ]
          },
          lb_2: {
            title: "ロビーの監視カメラ4台の下",
            desc: "明るい銀行ロビー。冷房で顔の果汁が乾き、目がチクチク痛み出した。頭上では4台の防犯カメラがこちらを向いている。",
            choices: [
              "カメラを見上げて自信満々に微笑んでから、窓口にメモを差し出す",
              "乾いて効果が薄れそうなので、入口でさらにレモン汁を塗り足す"
            ]
          }
        },
        endings: {
          "#13": {
            title: "ポラロイドの真相",
            outcome: "鏡の前で2枚目を撮って、さっきはカメラを逆向きに持っていただけだと気づいた。強盗をやめてレモンティーを淹れた。",
            sync: { label: "歴史分岐：間一髪の停止", note: "もう1枚撮り直したことで心理学史に名を残さずに済んだ。" },
            fact: "1995年の実話では、ポラロイドが白紙だったのを本気で透明化の証拠と信じ込んだ。",
            science: "常識：炙り出しインクの原理はカメラの可視光センサーを騙せない。"
          },
          "#14": {
            title: "カメラに微笑む透明人間",
            outcome: "4台の監視カメラに満面の笑みを見せて犯行に及ぶ。その夜警察に踏み込まれ「でもレモン汁を塗ったのに！」と本気で驚いた。",
            sync: { label: "歴史同期率 100%", note: "1995年ピッツバーグのマッカーサー・ウィーラーと完全一致の行動。" },
            fact: "この事件は「ダニング＝クルーガー効果」研究の直接的なきっかけとなった。",
            science: "心理学：能力が著しく低い人ほど自身の誤りに気づけず過剰な自信を抱く。"
          },
          "#15": {
            title: "クエン酸の自爆劇",
            outcome: "ロビー入口でレモン汁を塗り足した瞬間、酸液が両目に流れ込み悶絶。メモを出す前に警備室へ運ばれた。",
            sync: { label: "歴史分岐：現場自爆", note: "史実の犯人は少なくとも2軒回るまで耐えたが、あなたは入口で撃沈した。" },
            fact: "実際の犯行中も目の痛みでほとんど目を開けられなかったという。",
            science: "生理反応：高濃度のクエン酸が角膜に触れると激痛と反射的閉眼を起こす。"
          }
        }
      }
    },
    desert_cactus: {
      en: {
        location: "Arizona · Sonoran Desert",
        tarot: {
          prophecy: "\"Beneath an unforgiving sun, those who provoke sleeping giants bear their weight.\"",
          upright: "Switch Targets",
          reversed: "Giant's Retaliation"
        },
        nodes: {
          dc_1: {
            title: "Towering Target in the Sand",
            desc: "Shotgun in hand under the Arizona sun, you stand 1.5 meters from an 8-meter Saguaro cactus with a trunk thick as a utility pole.",
            choices: [
              "Step back 30 meters and warm up on a rusted roadside sign instead",
              "Blast the cactus trunk from 1.5 meters away to test the shotgun"
            ]
          },
          dc_2: {
            title: "A 30-cm Gash in the Trunk",
            desc: "Your first blast carves a deep gash in the trunk. The 8-meter giant groans low, yet still stands upright.",
            choices: [
              "Decide it's a waste of shells and shoot at empty sand nearby",
              "Stay at 1.5 meters and fire a second shell to finish toppling it"
            ]
          }
        },
        endings: {
          "#16": {
            title: "Ordinary Weekend Plinking",
            outcome: "You set up empty aluminum cans 20 meters out on the sand and head home at four without touching a single spine.",
            sync: { label: "Historical Divergence: Safe Exit", note: "Choosing distant cans spared you from provoking a century-old Saguaro." },
            fact: "Saguaro cacti are legally protected in Arizona—sticking to cans keeps you safe and legal.",
            science: "Ecology: Wild Saguaros take over 100 years to reach 8 meters."
          },
          "#17": {
            title: "After the First Crack",
            outcome: "Hearing the wood-like fibers groan and sway, you and your friend back well clear and call it a day.",
            sync: { label: "Historical Divergence: Timely Stop", note: "Stopping at the first crack kept you outside the crush zone." },
            fact: "Once a Saguaro's base fibers are severed, its fall direction is unpredictable and deadly.",
            science: "Mechanics: Water-logged columnar plants weigh hundreds of kilograms."
          },
          "#18": {
            title: "Century-Old Counterattack",
            outcome: "You fire a second blast from 1.5 meters away—and 220 kg of thorny Saguaro trunk and arm shear off straight onto you.",
            sync: { label: "100% Historical Sync", note: "You repeated the exact 1982 Arizona decision—firing a second close-range shot." },
            fact: "27-year-old David Grundman shot a giant Saguaro at close range in 1982 and was fatally crushed when a massive arm collapsed onto him.",
            science: "Biology: Saguaros store up to 80% water by weight, falling with the force of a soaked timber log."
          }
        }
      },
      ja: {
        location: "アリゾナ州・砂漠",
        tarot: {
          prophecy: "「遮るもののない陽の下で巨影を怒らせる者は、その重みを受ける。」",
          upright: "別の的へ",
          reversed: "挑発の報い"
        },
        nodes: {
          dc_1: {
            title: "砂漠の巨大な標的",
            desc: "快晴のアリゾナ砂漠。散弾銃を手にしたあなたの1.5m先には、電柱ほど太い高さ8mの巨大サボテンがそびえている。",
            choices: [
              "30m離れて遠くの錆びた道路標識で肩慣らしする",
              "散弾銃の威力を試すため1.5mの距離から幹を撃つ"
            ]
          },
          dc_2: {
            title: "幹にできた30cmの亀裂",
            desc: "一発目で幹の根元が裂け、高さ8mの巨体が低い唸りを上げたが、まだ倒れずに立っている。",
            choices: [
              "弾の無駄だと思い、近くの空き地へ向けて撃つ",
              "1.5mの位置に留まり、倒れるかどうか2発目を撃ち込む"
            ]
          }
        },
        endings: {
          "#16": {
            title: "平和な週末の射撃練習",
            outcome: "20m先の空き缶を並べて練習し、午後4時にサボテンのトゲ一本触れずに帰宅した。",
            sync: { label: "歴史分岐：安全回避", note: "遠くの空き缶を選んだことで樹齢100年のサボテンを怒らせずに済んだ。" },
            fact: "アリゾナ州ではサグアロ・サボテンは法律で保護されている。",
            science: "生態：野生のサグアロが8mに育つには100年以上かかる。"
          },
          "#17": {
            title: "最初の亀裂のあとで",
            outcome: "低い破断音と揺れを見て、危険を察知して安全な距離まで後退し撤収した。",
            sync: { label: "歴史分岐：見極め", note: "ひびが入った時点で手を引いたため倒壊範囲から逃れられた。" },
            fact: "根元の繊維が切れると倒れる方向は予測不能となる。",
            science: "構造力学：水分を蓄えた巨柱植物は数百kgの質量を持つ。"
          },
          "#18": {
            title: "樹齢100年の反撃",
            outcome: "1.5mの至近距離から2発目を放った瞬間、重さ220kgの巨大な幹と腕が真上から轟音とともに崩れ落ちてきた。",
            sync: { label: "歴史同期率 100%", note: "1982年アリゾナの当事者と全く同じ至近距離の追撃を選んだ。" },
            fact: "1982年、デヴィッド・グランドマンは至近距離でサグアロを撃ち続け、折れた巨腕に押し潰された。",
            science: "生物質量：サボテンは重量の約80%が水分であり、湿った丸太並みの破壊力を持つ。"
          }
        }
      }
    },
    cinder_block: {
      en: {
        location: "Ohio, USA · Driveway",
        tarot: {
          prophecy: "\"In your haste to roll ahead, the support beneath you quietly gives way.\"",
          upright: "Solid Support",
          reversed: "Cheap Collapse"
        },
        nodes: {
          cb_1: {
            title: "Raising the Car",
            desc: "Your 1,450 kg sedan sits in the driveway needing 35 cm of clearance to fix the exhaust. Four free concrete cinder blocks sit by the wall.",
            choices: [
              "Tie the exhaust up temporarily with wire and take it to a shop later",
              "Drive to the hardware store for a cheap pair of steel jack stands",
              "Stack the 4 thick-walled cinder blocks under the frame—they look just as solid as stands"
            ]
          },
          cb_2: {
            title: "Rusted Exhaust Bolt",
            desc: "Lying flat under the car, you wrestle a rusted bolt with a wrench. Suddenly one cinder block lets out a faint, sharp 'crunch.'",
            choices: [
              "Hear the crack and scramble out from under the chassis like lightning",
              "Only one bolt left—grip the wrench and yank with everything you've got"
            ]
          }
        },
        endings: {
          "#19": {
            title: "Pricey but Intact Weekend",
            outcome: "You pay $280 at a repair shop. Your wallet hurts a little, but an hour later you're safe on your couch watching the game.",
            sync: { label: "Historical Divergence: Safe Exit", note: "Spending $280 for a hydraulic lift kept you out from under collapsing concrete." },
            fact: "That $280 buys certified lifts and safety protocols—cheap shortcuts cause most driveway fatalities.",
            science: "Safety: A 1.4-ton car demands rated steel jack stands or a shop lift."
          },
          "#20": {
            title: "Right Tool for the Job",
            outcome: "Twenty-five minutes and $65 later, steel jack stands hold the chassis rock-steady while you torque every rusted bolt.",
            sync: { label: "Historical Divergence: Safe Gear", note: "Buying $65 steel stands beat using free cinder blocks." },
            fact: "Steel jack stands cost a quarter of a shop bill and resist lateral wrenching forces.",
            science: "Mechanics: Ductile steel handles shear loads; brittle concrete shatters."
          },
          "#21": {
            title: "Heeding the Warning Crunch",
            outcome: "At the faint crunch, you abandon the wrench and roll clear. Three seconds later a cinder block splits in half.",
            sync: { label: "Historical Divergence: Timely Escape", note: "Evacuating at the first audible crack saved your life." },
            fact: "Concrete blocks often crumble or ping audibly just before catastrophic shear failure.",
            science: "Warning Signs: Brittle materials emit high-frequency micro-cracks before collapse."
          },
          "#22": {
            title: "Cost of $0 Support",
            outcome: "Yanking the rusted bolt puts sideways shear across all four brittle cinder blocks—they shatter simultaneously, dropping 1,450 kg onto your chest.",
            sync: { label: "100% Historical Sync", note: "You made the exact 1996 Ohio driveway decision." },
            fact: "Using cinder blocks as jack stands is a classic deadly DIY myth; an Ohio man died this exact way in 1996.",
            science: "Mechanics: Cinder blocks only hold uniform vertical static loads, collapsing instantly under lateral shear."
          }
        }
      },
      ja: {
        location: "アメリカ・オハイオ州・車道",
        tarot: {
          prophecy: "「先へ進もうと急ぐとき、足元の支えは静かにバランスを失う。」",
          upright: "堅実な支え",
          reversed: "安物買いの崩落"
        },
        nodes: {
          cb_1: {
            title: "車体を持ち上げる方法",
            desc: "1,450kgのセダンのマフラーを直すため35cm持ち上げたい。壁際にタダのコンクリートブロックが4個ある。",
            choices: [
              "針金で仮止めして来月プロの修理工場へ持っていく",
              "ホームセンターで安価なスチール製リジッドラックを買ってくる",
              "壁際の厚手コンクリートブロック4個を車架の下に噛ませれば十分安定するはず"
            ]
          },
          cb_2: {
            title: "車の下の錆びたボルト",
            desc: "車の下に潜り込み、固着したボルトにレンチをかけて力を入れた瞬間、ブロックから微かな「ミシッ」という音がした。",
            choices: [
              "異音を聞いた瞬間に全力で車の下から滑り出る",
              "あと1本だけだ、両手でレンチを握りしめて全力で引っ張る"
            ]
          }
        },
        endings: {
          "#19": {
            title: "高くついたが無事な週末",
            outcome: "修理工場で280ドル払ったが、1時間後には無事に自宅ソファでスポーツ観戦を楽しめた。",
            sync: { label: "歴史分岐：安全回避", note: "プロに280ドル任せたことでブロック崩壊を回避。" },
            fact: "工賃には安全な油圧リフト代が含まれている。",
            science: "安全知識：1.4トン超の車体には専用の鋼製ウマが必須。"
          },
          "#20": {
            title: "弘法筆を選ばず、とはいかぬ",
            outcome: "65ドルの鋼製ジャッキスタンドを買ってきたおかげで、力を込めても車体はびくともしない。",
            sync: { label: "歴史分岐：安全装備", note: "タダのブロックではなく65ドルの鋼製スタンドを選んだ。" },
            fact: "鋼鉄は延性とせん断強度があり横揺れに強い。",
            science: "材料力学：脆性材料のコンクリートは横力に極めて弱い。"
          },
          "#21": {
            title: "警告音での即時撤退",
            outcome: "異音を聞いて即座に滑り出た3秒後、ブロックの1個が真っ二つに割れた。背筋が凍った。",
            sync: { label: "歴史分岐：即時脱出", note: "異音を無視せず飛び出したことで圧死を免れた。" },
            fact: "脆性破壊の前兆として微細な破砕音が出ることがある。",
            science: "兆候：高周波の軋み音は崩壊直前のサインである。"
          },
          "#22": {
            title: "0ドル支えの代償",
            outcome: "横向きに全力でレンチを引いた瞬間、4個のブロックがせん断力に耐えられず同時に粉砕し、1,450kgが落下した。",
            sync: { label: "歴史同期率 100%", note: "1996年オハイオ州の当事者と全く同じ決断。" },
            fact: "空洞ブロックをジャッキ代わりにするのはDIY最悪の禁忌であり、1996年に死亡事故が起きている。",
            science: "構造力学：ブロックは垂直静荷重専用であり横方向の力には一瞬で砕ける。"
          }
        }
      }
    },
    postage_due: {
      en: {
        location: "Iraq · Baghdad",
        tarot: {
          prophecy: "\"A shadow mailed afar returns home through the smallest gap.\"",
          upright: "Delay Opening",
          reversed: "Return to Sender"
        },
        nodes: {
          pd_1: {
            title: "Outside the Post Office",
            desc: "Holding your homemade explosive parcel, you see 6 people in line at the counter. Your pocket has old stamps—about $0.50 short.",
            choices: [
              "Open the parcel and remove the heaviest battery to cut weight for the stamps",
              "Skip the line, slap on the old stamps, and drop it in the mailbox"
            ]
          },
          pd_2: {
            title: "Returned Four Days Later",
            desc: "Four days later, groggy from sleep, you open your mailbox and find a brown parcel stamped in red: 'RETURN TO SENDER - POSTAGE DUE.'",
            choices: [
              "Toss it into the shoe cabinet to deal with tonight",
              "Tear open the returned parcel right there without thinking"
            ]
          }
        },
        endings: {
          "#23": {
            title: "Lightened by One Battery",
            outcome: "To save $0.50, you pull out the heaviest battery. The parcel arrives on time—and sits completely inert without power.",
            sync: { label: "Historical Divergence: Accidental Peace", note: "Saving fifty cents by pulling a battery accidentally disarmed your own device." },
            fact: "Cutting weight by removing power cells renders series-wired triggers harmless.",
            science: "Circuits: Breaking the power loop disables any trigger."
          },
          "#24": {
            title: "Three Seconds Staring at Red Ink",
            outcome: "Staring groggily at the red stamp for three seconds, your brain finally boots up—you mailed this bomb four days ago! You back away and call EOD.",
            sync: { label: "Historical Divergence: Woke Up in Time", note: "Remembering what you mailed saved you from opening your own trap." },
            fact: "Checking the return stamp before ripping tape prevents becoming your own victim.",
            science: "Memory: Morning grogginess impairs hazard recognition."
          },
          "#25": {
            title: "Sender Who Skipped Stamps",
            outcome: "Too sleepy to wonder why you got returned mail, you rip open your own four-day-old parcel bomb. The postal service faithfully returned it to sender.",
            sync: { label: "100% Historical Sync", note: "You repeated the exact 2000 Baghdad blunder—shorting postage and opening your own return." },
            fact: "In 2000, a bomber in Iraq didn't affix enough stamps; four days later it was returned to him and he opened it himself.",
            science: "Judge's Note: However slow the mail, insufficient postage always returns to sender."
          }
        }
      },
      ja: {
        location: "イラク・バグダッド",
        tarot: {
          prophecy: "「遠くへ送った影は、わずかな隙間を辿って必ず戻ってくる。」",
          upright: "開封保留",
          reversed: "自業自得の返送"
        },
        nodes: {
          pd_1: {
            title: "郵便局のポスト前",
            desc: "手製の特殊小包を送ろうとしたが窓口に6人並んでいる。手持ちの古い切手では約0.5ドル足りない。",
            choices: [
              "一番重い電池を1本抜いて軽量化し、手持ち切手で足りるようにする",
              "並ぶのが面倒なので古い切手を貼ってそのままポストへ投函する"
            ]
          },
          pd_2: {
            title: "4日後に戻ってきた小包",
            desc: "4日後の寝起き、ぼんやりとポストを開けると赤い『料金不足・返送』の印が押された茶封筒の小包が入っていた。",
            choices: [
              "今は面倒なので下駄箱の隅に置いて夜確認することにする",
              "よく見もせず、返送された小包をその場でビリッと破り開ける"
            ]
          }
        },
        endings: {
          "#23": {
            title: "軽量化で抜かれた電池",
            outcome: "0.5ドル節約のため重い電池を1本抜いて発送。無事届いたが、電源不足で一切作動しなかった。",
            sync: { label: "歴史分岐：怪我の功名", note: "50セントをケチって電池を抜いたおかげで誰も傷つかずに済んだ。" },
            fact: "直列回路から電池を抜けば装置はただの箱になる。",
            science: "電気回路：電源を断てばトリガーは作動しない。"
          },
          "#24": {
            title: "赤いスタンプを見つめた3秒",
            outcome: "寝ぼけ眼で3秒見つめたあと脳が覚醒した——これ4日前に自分が送った爆弾だ！慌てて後退し通報した。",
            sync: { label: "歴史分岐：間一髪の覚醒", note: "破る前に自分の仕業と思い出した。" },
            fact: "開封前に差出人欄と返送印を見れば自爆は防げる。",
            science: "短期記憶：寝起きの慣性動作は危険確認を飛ばしやすい。"
          },
          "#25": {
            title: "切手をケチった差出人",
            outcome: "寝ぼけたまま自分の手製爆弾を勢いよく開封——郵便局は「差出人へ返送」の義務を完璧に果たした。",
            sync: { label: "歴史同期率 100%", note: "2000年バグダッドの当事者と完全一致の結末。" },
            fact: "2000年、切手不足で返送された自分の郵便爆弾を忘れて開封し死亡した実話。",
            science: "審査員注：郵便がどれだけ遅くても、料金不足の返送だけは正確に戻る。"
          }
        }
      }
    },
    frozen_lake: {
      en: {
        location: "Minnesota · Frozen Lake",
        tarot: {
          prophecy: "\"Moonlight on winter ice reflects loyalty—and tales hard to tell from truth.\"",
          upright: "Lazy Patience",
          reversed: "Absurd Folklore"
        },
        nodes: {
          fl_1: {
            title: "Minus 8°C Frozen Lake",
            desc: "You park your brand-new pickup truck on 25 cm of lake ice with your fetch-loving Golden Retriever. Hand-augering a fishing hole looks exhausting.",
            choices: [
              "Wait in your folding chair soaking up the sun until another angler leaves his hole",
              "Skip drilling—light a stick of dynamite and heave it across the ice"
            ]
          },
          fl_2: {
            title: "Good Boy Sprints Right Back",
            desc: "Before you blink, your excited Golden Retriever dashes out, snatches the hissing dynamite stick in his jaws, and sprints straight back toward you!",
            choices: [
              "Think fast and hurl a big stick at your feet far away to distract him",
              "Panic and yell 'DROP IT!' while waving him away"
            ]
          }
        },
        endings: {
          "#26": {
            title: "Hand-Auger Afternoon",
            outcome: "You spend 20 minutes cranking the hand auger, catch two perch, and your dog happily munches snowballs.",
            sync: { label: "Historical Divergence: Safe Exit", note: "Manual drilling kept both your dog's favorite human and the truck intact." },
            fact: "Manual ice augers are tiring, but never recruit retrievers into demolition.",
            science: "Ice Fishing: Explosives on lake ice are illegal and fracture the sheet beneath your truck."
          },
          "#27": {
            title: "Distraction Branch",
            outcome: "You fling a thick branch far across the ice and sprint away with the dog. The dynamite blasts a harmless hole out in the open.",
            sync: { label: "Historical Divergence: Clean Distraction", note: "Tossing a second object broke the fetch lock and saved your new truck." },
            fact: "Trained retrievers ignore 'drop it'—only a fresh thrown object redirects them.",
            science: "Animal Behavior: Excited retrievers prioritize the active fetch target."
          },
          "#28": {
            title: "Loyal Golden & Brand-New Truck",
            outcome: "Frightened by your shouting, the Golden Retriever ducks under your brand-new truck chassis with the smoking dynamite—BOOM! The ice shatters and your truck sinks.",
            sync: { label: "Urban Legend Route", note: "Congrats! You reenacted the most famous fictional internet fishing tale in Darwin lore." },
            fact: "The 'retriever fetches dynamite under a new truck' story is a decades-old urban legend with no verified police or insurance record.",
            science: "Archive Check: Too cinematic to be real—one of the most shared fabricated Darwin anecdotes."
          }
        }
      },
      ja: {
        location: "ミネソタ州・凍った湖",
        tarot: {
          prophecy: "「寒夜の月影は忠誠を映し、真偽定かならぬ波紋をも映し出す。」",
          upright: "のんびり待機",
          reversed: "奇想天外な噂話"
        },
        nodes: {
          fl_1: {
            title: "氷点下8度の氷上",
            desc: "厚さ25cmの氷上に新車のトラックを停めた。隣には「取ってこい」が大好きなゴールデンレトリバー。手動ドリルで穴を開けるのは重労働だ。",
            choices: [
              "面倒なので椅子を出して日向ぼっこし、隣の釣り人の穴を借りるのを待つ",
              "手掘りは遅すぎるのでダイナマイトに火を点けて遠くの氷へ投げる"
            ]
          },
          fl_2: {
            title: "忠犬が全力で走ってくる！",
            desc: "投げた瞬間、愛犬が喜んで飛び出し、火花を吹くダイナマイトを咥えてあなたの方へ全速力で戻ってきた！",
            choices: [
              "とっさに足元の大きな木の枝を遠くへ投げて気を逸らす",
              "パニックになって「離せ！」と怒鳴りながら手で追い払う"
            ]
          }
        },
        endings: {
          "#26": {
            title: "手動ドリルの午後",
            outcome: "20分かけて真面目に穴を開け、小魚を2匹釣り上げた。愛犬も雪玉を噛んで大満足。",
            sync: { label: "歴史分岐：安全回避", note: "手掘りを選んだおかげで愛犬の飼い主も新車も無傷だった。" },
            fact: "手動ドリルは疲れるが、レトリバーを爆破作業に巻き込まずに済む。",
            science: "氷上釣り：爆薬は違法であり足元の氷も割ってしまう。"
          },
          "#27": {
            title: "もう一本の枝の救出劇",
            outcome: "足元の太い枝を遠くへ放り投げ、犬を連れて逆方向へ全力疾走。ダイナマイトは離れた氷面で炸裂した。",
            sync: { label: "歴史分岐：見事な誘導", note: "別の棒を投げたことで新車を湖底に沈めずに済んだ。" },
            fact: "回収犬に「離せ」と叫んでも逆効果で、新しい標的を投げる方が有効。",
            science: "動物行動：興奮したレトリバーは「投げられた物」を最優先タスクとみなす。"
          },
          "#28": {
            title: "忠誠な金毛と新車のトラック",
            outcome: "怒鳴り声に怯えた愛犬は、煙を吐くダイナマイトを咥えたままピカピカの新車の車体下に潜り込んだ——ドカン！氷が砕け、新車は湖底へ沈んだ。",
            sync: { label: "都市伝説ルート", note: "おめでとう！ダーウィン賞初期に広まった最も有名なネット創作都市伝説を再現した。" },
            fact: "「愛犬がダイナマイトを新車の下に運ぶ」話は警察・保険記録のない典型的な都市伝説である。",
            science: "記録検証：あまりに映像的でオチが完璧なため実話と誤解されやすい創作ネタ。"
          }
        }
      }
    }
  };

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) return;
    currentLang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
  }

  function t(key, params) {
    const dict = UI_STRINGS[currentLang] || UI_STRINGS.zh;
    let str = dict[key] !== undefined ? dict[key] : (UI_STRINGS.zh[key] !== undefined ? UI_STRINGS.zh[key] : key);
    if (params && typeof str === "string") {
      Object.keys(params).forEach((k) => {
        str = str.replace(new RegExp("\\{" + k + "\\}", "g"), String(params[k]));
      });
    }
    return str;
  }

  function getSuitName(suit) {
    const entry = SUIT_NAMES[suit];
    if (!entry) return suit || "";
    return entry[currentLang] || entry.zh;
  }

  function getSuitShortName(suit) {
    const entry = SUIT_SHORT_NAMES[suit];
    if (!entry) return getSuitName(suit);
    return entry[currentLang] || entry.zh;
  }

  function getTarotName(cardOrCase) {
    if (!cardOrCase) return "";
    const zhName = (cardOrCase.tarot && cardOrCase.tarot.name) || cardOrCase.name || "";
    if (currentLang === "zh") return zhName;
    const roman = (cardOrCase.tarot && cardOrCase.tarot.roman) || cardOrCase.roman || "";
    let suit = cardOrCase.suit;
    if (!suit && typeof zhName === "string") {
      if (zhName.startsWith("權杖")) suit = "wands";
      else if (zhName.startsWith("聖杯")) suit = "cups";
      else if (zhName.startsWith("寶劍")) suit = "swords";
      else if (zhName.startsWith("錢幣")) suit = "pentacles";
      else suit = "major";
    }
    suit = suit || "major";
    if (suit === "major" && MAJOR_NAMES[roman]) {
      return MAJOR_NAMES[roman][currentLang] || zhName;
    }
    const prefix = SUIT_PREFIX_ZH[suit];
    if (prefix && typeof zhName === "string" && zhName.startsWith(prefix)) {
      const rankZh = zhName.slice(prefix.length);
      const rankInfo = MINOR_RANKS[rankZh];
      const suitName = getSuitName(suit);
      if (rankInfo) {
        if (currentLang === "en") return rankInfo.en + " of " + suitName;
        if (currentLang === "ja") return suitName + "の" + rankInfo.ja;
      }
    }
    return zhName;
  }

  function localizeCase(caseObj) {
    if (!caseObj || currentLang === "zh") return caseObj;
    const tr = CASE_I18N[caseObj.id] && CASE_I18N[caseObj.id][currentLang];
    const nextTarot = caseObj.tarot
      ? Object.assign({}, caseObj.tarot, {
          name: getTarotName(caseObj),
          prophecy: (tr && tr.tarot && tr.tarot.prophecy) || caseObj.tarot.prophecy,
          upright: (tr && tr.tarot && tr.tarot.upright) || caseObj.tarot.upright,
          reversed: (tr && tr.tarot && tr.tarot.reversed) || caseObj.tarot.reversed
        })
      : caseObj.tarot;

    if (!tr) {
      return Object.assign({}, caseObj, { tarot: nextTarot });
    }

    const nextNodes = {};
    if (caseObj.nodes) {
      Object.keys(caseObj.nodes).forEach((nodeId) => {
        const origNode = caseObj.nodes[nodeId];
        const trNode = tr.nodes && tr.nodes[nodeId];
        if (!trNode) {
          nextNodes[nodeId] = origNode;
          return;
        }
        const nextChoices = (origNode.choices || []).map((ch, idx) => {
          const trLabel = trNode.choices && trNode.choices[idx];
          return trLabel ? Object.assign({}, ch, { label: trLabel }) : ch;
        });
        nextNodes[nodeId] = Object.assign({}, origNode, {
          title: trNode.title || origNode.title,
          desc: trNode.desc || origNode.desc,
          sceneHint: origNode.sceneHint && trNode.caption
            ? Object.assign({}, origNode.sceneHint, { caption: trNode.caption })
            : origNode.sceneHint,
          choices: nextChoices
        });
      });
    }

    return Object.assign({}, caseObj, {
      location: tr.location || caseObj.location,
      tarot: nextTarot,
      nodes: nextNodes
    });
  }

  function localizeEnding(ending, caseId) {
    if (!ending || currentLang === "zh") return ending;
    const cid = caseId || ending.caseId;
    const tr = cid && CASE_I18N[cid] && CASE_I18N[cid][currentLang] && CASE_I18N[cid][currentLang].endings && CASE_I18N[cid][currentLang].endings[ending.id];
    if (!tr) return ending;
    return Object.assign({}, ending, {
      title: tr.title || ending.title,
      outcome: tr.outcome || ending.outcome,
      sync: ending.sync ? Object.assign({}, ending.sync, tr.sync || {}) : ending.sync,
      history: ending.history
        ? Object.assign({}, ending.history, {
            location: (CASE_I18N[cid][currentLang] && CASE_I18N[cid][currentLang].location) || ending.history.location,
            fact: tr.fact || ending.history.fact,
            science: tr.science || ending.history.science
          })
        : ending.history
    });
  }

  function registerCases(map) {
    if (map && typeof map === "object") {
      Object.assign(CASE_I18N, map);
    }
  }

  global.I18N = {
    SUPPORTED_LANGS,
    getLang,
    setLang,
    t,
    getSuitName,
    getSuitShortName,
    getTarotName,
    localizeCase,
    localizeEnding,
    registerCases,
    _CASE_I18N: CASE_I18N
  };
})(window);
