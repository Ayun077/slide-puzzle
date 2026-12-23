// 每日解牌：一天三張牌（他是誰、他為了什麼、他怎麼結束），從三個人裡選出牌在說誰。大家同一題，只能選一次
// 玩完第一局以後，桌角才會出現日曆。測試用 ?daily=5 從第五題開始、可以接著玩下一題，不會留下紀錄
const DAILY_START = "2026-12-24"; // 第一題的日期
const DAILY_STORAGE_KEY = "darwin_almanac_v1_daily";

const READING_SPOTS = ["他是誰", "他為了什麼", "他怎麼結束"];

// cards：[花色, 第幾張（從 0 算）, 牌義, 對到這個人的哪件事, 逆位]。不可以用到答案自己那張牌，也不要寫出他當年選的那兩步
// people：第一個是答案，畫面上會洗過；另外兩個要對得上其中一、兩張牌
const READINGS = [
  {
    cards: [
      ["wands", 13, "大家都聽他的", "他真的是國王"],
      ["pentacles", 3, "抓著不肯放", "明天開始就不能吃了"],
      ["major", 14, "過了頭，停不下來", "他吃到再也吃不下", true],
    ],
    people: [["x04_king", "國王，今晚吃最後一頓大餐"], ["c08_antifreeze_drink", "剛跑完十公里，渴得要命"], ["x02_general", "將軍，隊伍排歪了，他去看看"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "大衣縫了一年半"],
      ["wands", 5, "想聽到大家歡呼", "底下有人等，還有攝影機"],
      ["major", 16, "從很高的地方掉下來", "他從五十七公尺高的地方跳下去"],
    ],
    people: [["p20_tailor_coat", "裁縫，做了一件降落傘大衣"], ["glass_window", "律師，說 24 樓的玻璃撞不破"], ["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"]],
  },
  {
    cards: [
      ["pentacles", 10, "還在學的人", "他是學徒"],
      ["wands", 7, "想快一點", "師傅在樓上一直催"],
      ["major", 20, "一聲巨響，大家都醒了", "樓上的人都聽到了"],
    ],
    people: [["w13_paint_room", "學徒，去地下室找白色油漆"], ["gas_station", "半夜開小貨車去加油"], ["p03_vacuum_gas", "用吸塵器抽鄰居不要的汽油"]],
  },
  {
    cards: [
      ["cups", 12, "看到別人有事就幫", "有人大喊，他就衝過去"],
      ["wands", 8, "撐著，不肯放", "繩子一直從手裡滑走"],
      ["major", 12, "掛在半空中", "他跟著飛上去了"],
    ],
    people: [["s20_balloon_wrist", "路過，看到熱氣球飛走了"], ["lawnchair_flight", "綁了氣球，想飛上去看風景"], ["c09_stop_rolling_car", "忘了拉手煞車，車子在滑"]],
  },
  {
    cards: [
      ["swords", 13, "發號施令的人", "他是將軍"],
      ["wands", 6, "站在前面，不肯退", "士兵都縮頭，他站著"],
      ["major", 11, "說出去的話，會回到自己身上", "他話才說完，就中彈了"],
    ],
    people: [["x02_general", "將軍，前面有人在開槍"], ["x01_lawyer", "律師，要證明死者打到自己"], ["bulletproof_test", "買了防彈背心，朋友不相信"]],
  },
  {
    cards: [
      ["wands", 11, "什麼都想衝第一個", "他是第一批飛上天的人"],
      ["wands", 4, "不想輸給別人", "別人先飛過海了"],
      ["major", 16, "著火，從高處掉下來", "氣球飛到一半燒起來"],
    ],
    people: [["x03_channel", "坐熱氣球，想飛越海峽"], ["s14_nohands_moto", "跟車友比誰放手騎最久"], ["w18_jet_bike", "把噴射罐焊在腳踏車上"]],
  },
  {
    cards: [
      ["cups", 11, "愛表演，討大家喜歡", "他放假就去表演跳水"],
      ["cups", 8, "很有把握，覺得會成功", "他跳過很多次高台"],
      ["major", 18, "底下是很深的水", "他沒有再浮上來"],
    ],
    people: [["x05_niagara_barrel", "理髮師，要坐木桶過瀑布"], ["c13_winter_river_bet", "喝了酒，打賭游過冰河"], ["c15_scuba_tree", "潛水員，旁邊的山在燒"]],
  },
  {
    cards: [
      ["cups", 10, "看到什麼都覺得可愛", "他覺得野牛很溫馴"],
      ["cups", 8, "很有把握，覺得會成功", "旁邊的人也說沒事"],
      ["major", 8, "旁邊有一頭猛獸", "野牛有九百公斤"],
    ],
    people: [["c12_bison_selfie", "遊客，想跟野牛合照"], ["frozen_lake", "帶著狗，開車到結冰的湖上"], ["c02_alligator_swim", "天氣太熱，想在鱷魚河游泳"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他弄了一個下午"],
      ["pentacles", 4, "沒有錢，日子難過", "明天要繳房租，他還差六百塊"],
      ["major", 2, "坐在兩根柱子中間", "撐住天花板的柱子斷了"],
    ],
    people: [["last_pillar", "去空工廠找鐵來賣"], ["p01_copper_theft", "晚上去剪電塔的銅線"], ["p16_safe_bed", "撿到一個打不開的保險箱"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他弄到一支軍用火箭"],
      ["wands", 7, "想快一點", "老車也想跑得飛快"],
      ["major", 21, "飄在半空中", "車子離開了地面"],
    ],
    people: [["jato_rocket_car", "把火箭裝在自己的車上"], ["s14_nohands_moto", "跟車友比誰放手騎最久"], ["lawnchair_flight", "綁了氣球，想飛上去看風景"]],
  },
  {
    cards: [
      ["swords", 10, "躲起來打壞主意", "他在家裡做了炸彈"],
      ["swords", 6, "偷偷來，以為沒人知道", "他想害討厭的人"],
      ["major", 10, "轉了一圈，又回來了", "包裹退回他家"],
    ],
    people: [["postage_due", "做了包裹，寄給討厭的人"], ["p06_chimney_burglar", "小偷，想從煙囪爬進餐廳"], ["p05_train_roof_fare", "沒買票，爬到火車車頂上"]],
  },
  {
    cards: [
      ["cups", 13, "旁邊都是水，還是很冷靜", "他在湖裡潛水"],
      ["swords", 5, "想去安靜的地方", "水底下很安靜"],
      ["major", 16, "著火，從高處掉下來", "他掉進森林大火裡"],
    ],
    people: [["c15_scuba_tree", "潛水員，旁邊的山在燒"], ["c13_winter_river_bet", "喝了酒，打賭游過冰河"], ["w08_bbq_gasoline", "烤肉，炭火一直點不著"]],
  },
  {
    cards: [
      ["swords", 12, "什麼都要講證據", "他要讓朋友相信"],
      ["cups", 1, "兩個朋友面對面", "朋友帶了槍來他家"],
      ["major", 13, "再厲害的人也會倒下", "鋼板沒有擋住子彈"],
    ],
    people: [["bulletproof_test", "買了防彈背心，朋友不相信"], ["x01_lawyer", "律師，要證明死者打到自己"], ["glass_window", "律師，說 24 樓的玻璃撞不破"]],
  },
  {
    cards: [
      ["wands", 11, "什麼都想衝第一個", "他想趕快到對面去"],
      ["cups", 6, "眼裡只有漂亮的東西", "對面的冰壁很藍"],
      ["major", 9, "一個人站在雪地上", "雪底下是很深的裂縫"],
    ],
    people: [["c11_glacier_crevasse", "冰河健行，想拍對面的冰壁"], ["w16_frozen_tank", "雪地裡，車子油箱結冰了"], ["c10_typhoon_wave", "颱風天，到海邊拍大浪"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會算錢", "停車場一晚要兩百塊"],
      ["swords", 3, "想好好睡一覺", "他想在車上睡一晚"],
      ["major", 18, "底下是很深的水", "半夜海水漲上來了"],
    ],
    people: [["p14_tide_park", "開車看海，要在車上過夜"], ["p07_roof_sofa", "自己用車頂載沙發回家"], ["w10_bathtub_charger", "泡澡，想一邊幫手機充電"]],
  },
  {
    cards: [
      ["swords", 11, "想到就衝進去", "他一天搶了兩家銀行"],
      ["swords", 6, "偷偷來，以為沒人知道", "他以為監視器拍不到他"],
      ["major", 19, "照得清清楚楚", "監視器拍得很清楚"],
    ],
    people: [["lemon_bank", "搶匪，以為自己會隱形"], ["p01_copper_theft", "晚上去剪電塔的銅線"], ["p02_atm_drag", "半夜用貨車拖走提款機"]],
  },
  {
    cards: [
      ["cups", 11, "愛表演，討大家喜歡", "他對著鏡頭大笑"],
      ["cups", 2, "跟朋友玩得很開心", "朋友說影片會破百萬點閱"],
      ["major", 7, "一直往前衝", "火車沒有停下來"],
    ],
    people: [["s09_train_surfing", "跟朋友在火車上拍影片"], ["c06_balcony_pool", "派對上，想從四樓跳進泳池"], ["c09_stop_rolling_car", "忘了拉手煞車，車子在滑"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "他帶著鏈鋸爬上樹"],
      ["pentacles", 7, "專心做手上的事", "樹枝的切口很漂亮"],
      ["major", 0, "沒看腳下，往前一步", "他從六公尺高的地方掉下去"],
    ],
    people: [["s06_saw_own_branch", "爬到樹上，鋸掉擋光的樹枝"], ["s02_mower_hedge", "抬起割草機修樹籬"], ["cliff_selfie", "站在懸崖邊，想拍到海"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他在河邊坐了一整天"],
      ["pentacles", 3, "抓著不肯放", "這條魚比他還重"],
      ["major", 18, "底下是很深的水", "魚把他拖進河裡"],
    ],
    people: [["giant_catfish", "釣魚，一條大魚上鉤了"], ["p08_scrap_boat", "想用小船載廢鐵過河"], ["w15_electric_fishing", "帶電魚器去溪裡抓魚"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他買了一張草坪椅"],
      ["cups", 5, "想起小時候的事", "他從小就想飛"],
      ["major", 12, "掛在半空中", "他最後掛在電線上"],
    ],
    people: [["lawnchair_flight", "綁了氣球，想飛上去看風景"], ["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"], ["w18_jet_bike", "把噴射罐焊在腳踏車上"]],
  },
  {
    cards: [
      ["cups", 13, "旁邊都是水，還是很冷靜", "要下雨了，他不緊張"],
      ["wands", 5, "想聽到大家歡呼", "再一桿就能破紀錄"],
      ["major", 16, "天上打下一道閃電", "雷打在球場上"],
    ],
    people: [["w17_storm_golf", "打高爾夫，剩最後一洞"], ["c10_typhoon_wave", "颱風天，到海邊拍大浪"], ["downed_powerline", "電線掉在路上，擋住了車"]],
  },
];

const Daily = (function () {
  const param = new URLSearchParams(location.search).get("daily");
  const btn = document.getElementById("dailyBtn");
  const view = document.getElementById("readingView");
  const DAY = 86400000;
  const trial = /^\d+$/.test(param || "") && READINGS[param - 1] !== undefined;
  let offset = trial ? param - 1 : 0; // 測試：第幾題
  let current = null; // 正在玩哪一天的題目；進場時就固定，跨過午夜也不會記到隔天
  let turned = 0; // 翻開了幾張

  let records = {}; // { "2026-12-24": 選了哪一案, taught: 教過了 }
  try {
    if (!trial) records = JSON.parse(localStorage.getItem(DAILY_STORAGE_KEY) || "{}") || {};
  } catch {
    // 忽略讀取失敗
  }
  function save() {
    if (trial) return;
    try {
      localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // 忽略寫入失敗
    }
  }

  const dayNumber = (date) => Math.round(Date.parse(`${date}T00:00:00Z`) / DAY);
  const dateOf = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  function date() {
    if (trial) return dateOf(dayNumber(DAILY_START) + offset);
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  }
  const indexOf = (day) => (((dayNumber(day) - dayNumber(DAILY_START)) % READINGS.length) + READINGS.length) % READINGS.length;
  const available = () => (trial || Run.seasoned()) && I18N.getLang() === "zh";
  const cardName = ([suit, i, , , rev]) => getSuitCards(suit)[i].name + (rev ? "・逆位" : "");
  const answerOf = (day) => READINGS[indexOf(day)].people[0][0];

  function streak(day) {
    let n = dayNumber(day), count = 0;
    while (records[dateOf(n)]) {
      count += 1;
      n -= 1;
    }
    return count;
  }

  // 桌角的日曆
  function paint() {
    btn.classList.toggle("hidden", !available());
    btn.querySelector("b").textContent = Number(date().slice(8));
    btn.classList.toggle("is-done", Boolean(records[date()]));
  }

  function enter() {
    current = date();
    turned = records[current] ? 3 : 0;
    render();
    switchView("reading");
    if (records.taught) return;
    records.taught = true;
    save();
    Lore.openSlip({
      art: `<i class="demo-daily">${[["wands", 13], ["cups", 7], ["major", 18]].map(([suit, i]) => `<s>${TarotArt.getOriginalArt(suit, i)}${TarotArt.getCardBackSVG("")}</s>`).join("")}</i>`,
      title: "每日解牌",
      text: "三張牌說的是同一個人。\n從三個人裡，把他找出來。\n一天一題，只能選一次。",
      action: "知道了",
      go: () => {},
    });
  }

  const personArt = (id) => WoodcutArt.render(id, "step1", { tall: true });

  function render() {
    const day = current;
    const reading = READINGS[indexOf(day)];
    const answer = answerOf(day);
    const chosen = records[day];
    // 三個人的順序跟日期走，大家看到的一樣
    const shift = (dayNumber(day) * 7 + 1) % 3;
    const people = reading.people.map((_, i) => reading.people[(i + shift) % 3]);

    const cards = reading.cards.map((c, i) => `
      <button type="button" class="rd-card ${i < turned ? "is-open" : ""} ${c[4] ? "is-reversed" : ""}" data-i="${i}" ${i < turned ? "disabled" : ""}>
        <i>${READING_SPOTS[i]}</i>
        <span class="rd-flip"><span class="rd-back">${TarotArt.getCardBackSVG("")}</span><span class="rd-front">${TarotArt.getOriginalArt(c[0], c[1])}</span></span>
        <b>${cardName(c)}</b>
        <em>${chosen ? c[3] : c[2]}</em>
      </button>`).join("");

    let below;
    if (chosen) {
      const won = chosen === answer;
      const picked = reading.people.find(([id]) => id === chosen);
      below = `
        <div class="rd-result"><span class="rd-art">${personArt(answer)}</span><span class="rubber-stamp ${won ? "cat-winner" : "cat-honorable"}">${won ? "解對了" : "解錯了"}</span></div>
        <p class="rd-who">${reading.people[0][1]}</p>
        ${won ? "" : `<p class="rd-picked">你選了：${picked ? picked[1] : ""}</p>`}
        <button type="button" class="primary-btn" data-act="play">看他做了什麼</button>
        <div class="rd-foot"><button type="button" data-act="home">← 返回抽牌</button><button type="button" data-act="share">分享</button>${trial ? `<button type="button" data-act="next">下一題</button>` : `<span>連續 ${streak(day)} 天</span>`}</div>`;
    } else {
      below = `
        <p class="rd-ask">${turned < 3 ? "翻開三張牌" : "這三張牌在說誰？"}</p>
        <div class="rd-people ${turned < 3 ? "is-waiting" : ""}">${people.map(([id, who]) => `<button type="button" class="rd-person" data-id="${id}" ${turned < 3 ? "disabled" : ""}><span class="rd-art">${personArt(id)}</span><span>${who}</span></button>`).join("")}</div>
        <div class="rd-foot"><button type="button" data-act="home">← 返回抽牌</button></div>`;
    }
    view.innerHTML = `<div class="rd-cards ${chosen ? "is-solved" : ""}">${cards}</div>${below}`;
    view.scrollTop = 0;
  }

  // 一張一張翻；翻完三張，底下的人才亮起來
  function turn(card) {
    if (Number(card.dataset.i) >= 0 && !card.classList.contains("is-open")) {
      card.classList.add("is-open");
      card.disabled = true;
      turned += 1;
      SoundFX.playCardFlip();
      if (turned === 3) {
        view.querySelector(".rd-ask").textContent = "這三張牌在說誰？";
        view.querySelector(".rd-people").classList.remove("is-waiting");
        view.querySelectorAll(".rd-person").forEach((el) => { el.disabled = false; });
      }
    }
  }

  function choose(id) {
    records[current] = id;
    save();
    SoundFX.playStamp(id === answerOf(current) ? "winner" : "honorable");
    render();
    paint();
  }

  // 只報牌和對錯，不寫案子，朋友才能玩
  function shareText() {
    const day = current;
    const days = streak(day);
    return [
      `達爾文牌冊　每日解牌 ${Number(day.slice(5, 7))}/${Number(day.slice(8))}`,
      READINGS[indexOf(day)].cards.map(cardName).join("　"),
      records[day] === answerOf(day) ? "◆ 我解對了" : "◇ 我解錯了",
      ...(days > 1 ? [`連續 ${days} 天`] : []),
      DarwinShareCard.SHARE_URL,
    ].join("\n");
  }

  async function share(text, el) {
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      el.textContent = "複製好了";
    } catch {
      window.prompt("複製這段文字", text);
    }
  }

  function nextTrial() {
    offset = (offset + 1) % READINGS.length;
    if (records[date()]) records = { taught: true }; // 玩完一輪，重頭再來
    enter();
  }

  btn.addEventListener("click", () => {
    SoundFX.playCardFlip();
    enter();
  });
  view.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el || el.disabled) return;
    if (el.classList.contains("rd-card")) return turn(el);
    if (el.dataset.id) return choose(el.dataset.id);
    SoundFX.playClick();
    if (el.dataset.act === "home") renderHome(false);
    else if (el.dataset.act === "share") share(shareText(), el);
    else if (el.dataset.act === "next") nextTrial();
    else if (el.dataset.act === "play") startCase(answerOf(current), "reversed");
  });

  function wipe() {
    records = {};
    localStorage.removeItem(DAILY_STORAGE_KEY);
    paint();
  }

  return { available, enter, paint, render, shareOut: share, shareText, wipe };
})();
