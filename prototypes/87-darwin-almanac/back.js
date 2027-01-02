/**
 * 手機的返回鍵（瀏覽器的上一頁）和左上角的箭頭走同一條路：在遊戲裡回上一層，回到首頁再按才離開。
 * 進到首頁以外的畫面時，switchView 會先放一筆 { inGame } 紀錄，返回鍵退掉的是那一筆。
 */
window.addEventListener("popstate", () => {
  if (window.GameFeedback && window.GameFeedback.close()) return holdBack(); // 投書開著：只收起投書
  if (state.activeView === "intro") return history.back(); // 已經在首頁：真的離開
  stepBack();
});

function stepBack() {
  const view = state.activeView;
  SoundFX.playClick();
  if (Turn.isOpen()) Turn.close();
  else if (!dom.almanacModal.classList.contains("hidden")) dom.almanacModal.classList.add("hidden");
  else if (view === "reading") renderIntro();
  else if (view === "lay") Lay.leave();
  else if (view === "home" || view === "edition") Reading.enter();
  else backToDesk();
  holdBack();
}

// 頁首在首頁不出現，所以這顆箭頭不會直接離開遊戲；要離開從首頁最下面的「返回大廳」
document.querySelector("#topBar .back-link").addEventListener("click", (e) => {
  e.preventDefault();
  stepBack();
});
