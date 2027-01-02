/**
 * 轉正：主線猜中當年兩步之後，把那張逆位的牌轉正，換自己走一次（正位玩法）。
 * 同一種個性，逆位是用過頭，正位是用對地方。每張牌一組短句，順序跟 deck.js 一樣；意思照萊德偉特塔羅的正逆位。
 * 真相那頁不改，也不說「救了他」：很多案子真的有人過世。
 */
const TURN_WORDS = {
  major: [
    ["沒看路就走", "敢踏出第一步"], ["騙到自己", "真的有本事"], ["急著要答案", "靜下來聽"], ["抓著不放", "懂得照顧"], ["逞強", "穩得住"], ["別人說就信", "找對人問"],
    ["沖昏頭", "想好再選"], ["衝過頭", "停得住"], ["硬來", "慢慢靠近"], ["一個人悶著頭", "提著燈找"], ["被推著轉", "等對時機"], ["差一點沒關係", "一筆一筆算清楚"],
    ["停不下來", "先停著看"], ["不肯放下", "放得下"], ["過了頭", "剛剛好"], ["被它拴住", "掙得開"], ["硬撐到垮", "早點看清"], ["只想發光", "看得到遠方"],
    ["看走了眼", "不清楚就小心"], ["玩過頭", "玩得開心"], ["叫錯了時候", "聽得見警告"], ["只差最後一步", "好好走完"],
  ],
  wands: [
    ["急著開始", "好好開始"], ["只看遠方", "先想好路"], ["等不及", "等得到"], ["太早慶祝", "熟了再慶祝"], ["什麼都要比", "比得有分寸"], ["只要掌聲", "贏得漂亮"], ["硬擋", "守該守的"],
    ["快過頭", "快得有方向"], ["硬撐", "撐到天亮"], ["抱太多", "肯放下幾根"], ["沒耐心", "好奇，但不急"], ["先衝再說", "準備好再衝"], ["熱心過頭", "也顧好自己"], ["不聽勸", "帶得動大家"],
  ],
  cups: [
    ["滿到流出來", "裝得剛剛好"], ["跟著起鬨", "互相照應"], ["喝開了", "一起慶祝"], ["什麼都不滿意", "看見手上的"], ["只看失去的", "看見還有的"], ["長不大", "記得小時候"], ["想得太美", "選真的那個"],
    ["走錯方向", "該走就走"], ["還想要更多", "這樣就夠了"], ["只顧自己看", "一起看風景"], ["太天真", "很會想像"], ["靠得太近", "溫柔有禮"], ["感覺來了就做", "聽自己的感覺"], ["興頭上", "沉得住氣"],
  ],
  swords: [
    ["想歪了", "想通了"], ["不肯看", "看清楚再選"], ["話說太滿", "聽得進去"], ["躺著也在忙", "好好休息"], ["贏了也沒用", "知道何時收手"], ["躲不掉", "離開麻煩"], ["自作聰明", "動對腦筋"],
    ["綁住自己", "自己解得開"], ["越急越看不清", "等到天亮"], ["一路做到底", "到此為止"], ["亂看亂試", "問得仔細"], ["太急", "果斷"], ["只信自己", "想得周到"], ["硬講道理", "講得通道理"],
  ],
  pentacles: [
    ["抓錯機會", "抓對機會"], ["顧不過來", "兩邊都顧到"], ["蠻幹", "做得紮實"], ["抱太緊", "守得住"], ["省錯地方", "找得到門進去"], ["白拿的最急", "有給有拿"], ["等不到收成", "慢慢等收成"],
    ["只顧著做", "手藝好"], ["捨不得", "享受得起"], ["存過頭", "留給明天"], ["學一半", "一步一步學"], ["鑽牛角尖", "有耐心"], ["什麼都自己來", "會持家"], ["要太多", "夠了就好"],
  ],
};

const Turn = (() => {
  const stage = document.createElement("div");
  stage.className = "turn-stage hidden";
  dom.endingView.parentElement.appendChild(stage);
  let caseId = null;
  let under = null; // 翻開時底下是哪個畫面
  const cardOf = (id) => TAROT_DECK.find((c) => c.caseId === id);
  // [逆位, 正位]
  const words = (id) => {
    const card = cardOf(id);
    return TURN_WORDS[card.suit][getSuitCards(card.suit).indexOf(card)];
  };

  // 結局頁：猜中當年、正位還沒收到，最大的按鈕就是「把牌轉正」，那張逆位的牌從桌邊探出來
  function paint() {
    close();
    const res = state.nineResult;
    const ready = Boolean(res) && res.face === "reversed" && I18N.getLang() === "zh" && !state.uprights.has(res.caseId)
      && !dom.endingView.classList.contains("is-run") && !dom.endingView.classList.contains("is-retry");
    dom.endingView.classList.toggle("is-turn", ready);
    if (!ready) return;
    caseId = res.caseId;
    const back = `<i>${TarotArt.getCardBackSVG()}</i>`;
    dom.endingHomeBtn.innerHTML = `${back}${back}<i class="turn-peek">${TarotArt.getCardArtSVG(caseId)}</i><b>把牌轉正</b>`;
    dom.endingRestartBtn.innerHTML = onwardHtml();
  }

  function open() {
    const card = cardOf(caseId);
    const [before, after] = words(caseId);
    stage.innerHTML = `
      <span class="turn-card">${TarotArt.getCardArtSVG(caseId)}</span>
      <h2>${card.name}</h2>
      <p class="turn-words"><s>${before}</s><b>${after}</b></p>
      <p class="turn-line">${NINE_CASES[caseId].upright.prophecy}</p>
      <button type="button" class="ticket"><span>換你走一次</span><i>→</i></button>`;
    under = state.activeView;
    stage.classList.remove("hidden");
    SoundFX.playCardFlip();
    stage.querySelector(".ticket").addEventListener("click", () => {
      SoundFX.playClick();
      close();
      startCase(caseId, "upright");
    });
  }

  function close() {
    stage.classList.add("hidden");
    stage.classList.remove("is-guest");
    stage.innerHTML = "";
  }

  const isOpen = () => !stage.classList.contains("hidden") && state.activeView === under;

  // 從朋友的結局分享圖點進來（網址有 ?case=牌）：圖上已經看過下場，直接從轉正這一步開始。一次開頁只帶一次，走通過的人照平常進場
  let guest = new URLSearchParams(location.search).get("case");
  function invited() {
    const id = guest;
    guest = null;
    if (!id || !cardOf(id) || !hasFaces(id) || state.uprights.has(id)) return false;
    caseId = id;
    Reading.enter(); // 底下先擺好解牌的桌子，退一步就回到那裡
    open();
    stage.classList.add("is-guest");
    return true;
  }

  return { close, invited, isOpen, open, paint, words };
})();
