// 選項質感的三種做法：由 choice-compare.html 塞進遊戲裡，遊戲本身沒改
(() => {
  const v = document.documentElement.dataset.choice;
  const css = document.createElement("style");
  // 三種共用：題目頁跟其他頁同一張木桌，版畫變成放在桌上的一張印刷品，不用金色
  css.textContent = `
#playView.is-full { background: none; }
.is-full .stage-frame { width: auto; align-self: stretch; margin: 2px 16px 6px 14px; border: 5px solid var(--wc-paper); border-radius: 2px; box-shadow: 1px 1px 0 #a99a78, 2px 2px 0 #a99a78, 3px 3px 0 #6f6248, 8px 9px 0 rgba(5,3,1,.6); }
.is-full .stage-frame::after { content: none; }
.is-full .play-case-title { color: #c9bda3; }
.is-full .guess-prompt { color: var(--wc-paper); font-size: 19px; }
.is-full .play-controls { border-top: 0; }
.is-full .choice-btn, .is-full .choice-btn:disabled { border: 0; opacity: 1; background: none; }
.is-full .choice-btn.is-acting { background: none; }
.is-full .choice-btn.is-acting .pen { animation: none; }
.is-full .choice-btn.is-acting .pen path { stroke: #c33a24; }
` + {
    1: `
.is-full .choice-btn { border-top: 2px solid #0b0704 !important; box-shadow: inset 0 1px 0 #3a2c1f !important; }
.is-full .choice-btn:disabled:not(.is-acting) { opacity: .45; }
@media (hover: hover) { .is-full .choice-btn:hover:not(:disabled) { background: none; } .is-full .choice-btn:hover:not(:disabled) .choice-main { text-decoration: underline 2px #c33a24; text-underline-offset: 7px; } }`,
    2: `
.is-full .choice-list { gap: 8px; }
.is-full .choice-btn, .is-full .choice-btn:disabled { flex: 1 1 44px; min-height: 38px; max-height: 58px; padding: 0; overflow: visible; filter: drop-shadow(1px 1px 0 #a99a78) drop-shadow(1px 2px 0 #6f6248) drop-shadow(4px 5px 0 rgba(5,3,1,.6)); transition: translate .18s, opacity .2s; }
.is-full .choice-row { flex: 1; display: flex; align-items: center; width: 100%; padding: 0 18px 0 22px; background: var(--wc-paper);
  clip-path: polygon(0 3px, 2px 0, 97% 0, 100% 9%, 98.6% 22%, 99.8% 37%, 98.4% 52%, 99.7% 68%, 98.5% 82%, 99.5% 100%, 1px 100%, 0 96%); }
.is-full .choice-btn .choice-main { color: #1b140e; }
.is-full .choice-btn:nth-of-type(1) { rotate: -.7deg; margin-right: 20px; }
.is-full .choice-btn:nth-of-type(2) { rotate: .5deg; margin-left: 14px; margin-right: 6px; }
.is-full .choice-btn:nth-of-type(3) { rotate: -.3deg; margin-left: 4px; margin-right: 26px; }
.is-full .choice-btn.is-acting { translate: 10px 0; }
.is-full .choice-btn:disabled:not(.is-acting) { opacity: .4; }
@media (hover: hover) { .is-full .choice-btn:hover:not(:disabled) { background: none; translate: 6px 0; } }
@media (max-height: 600px) { .is-full .choice-list { gap: 5px; } .is-full .guess-prompt { margin: 0; } .is-full .stage-frame { min-height: 96px; } }`,
    3: `
.is-full .choices-wrap { padding: 8px 14px 0; }
.is-full .choice-list { display: grid; grid-template: auto minmax(0, 1fr) / repeat(3, minmax(0, 1fr)); gap: 9px 10px; }
.is-full .guess-prompt { grid-column: 1 / -1; padding: 0 6px; }
.is-full .choice-btn, .is-full .choice-btn:disabled { min-height: 148px; max-height: none; height: 100%; padding: 9px 6px; align-items: center; justify-content: center; border: 0; border-radius: 6px; background: var(--wc-paper); overflow: visible; outline: 1.5px solid #1b140e; outline-offset: -6px;
  box-shadow: 1px 1px 0 #a99a78, 2px 2px 0 #a99a78, 3px 3px 0 #6f6248, 7px 8px 0 rgba(5,3,1,.6); transition: translate .2s ease-out, opacity .2s; }
.is-full .choice-row, .is-full .choice-text { display: grid; place-items: center; height: 100%; overflow: visible; }
.is-full .choice-main { writing-mode: vertical-rl; max-height: 128px; font-size: 17px; line-height: 1.5; letter-spacing: .04em; color: #1b140e; text-align: start; text-wrap: balance; }
.is-full .choice-btn:nth-of-type(1) { rotate: -1.6deg; }
.is-full .choice-btn:nth-of-type(2) { rotate: .5deg; translate: 0 -3px; }
.is-full .choice-btn:nth-of-type(3) { rotate: 1.7deg; }
.is-full .choice-btn.is-acting { background: var(--wc-paper); translate: 0 -16px; z-index: 2; }
.is-full .choice-btn:disabled:not(.is-acting) { translate: 0 10px; opacity: .45; }
.is-full .choice-btn:active:not(:disabled) { transform: none; }
.is-full .play-controls { margin-top: 8px; }
@media (hover: hover) { .is-full .choice-btn:hover:not(:disabled) { background: var(--wc-paper); translate: 0 -8px; box-shadow: 1px 1px 0 #a99a78, 2px 2px 0 #a99a78, 3px 3px 0 #6f6248, 7px 14px 0 rgba(5,3,1,.6); } }
@media (max-height: 700px) { .is-full .choice-btn, .is-full .choice-btn:disabled { min-height: 126px; } .is-full .choice-main { font-size: 15.5px; max-height: 108px; line-height: 1.4; } }`,
  }[v];
  document.head.append(css);
  window.setFullPlay = (on) => dom.playView.classList.toggle("is-full", on); // 頁首跟其他頁一樣放在木桌上
  const shuffle = window.pickNine;
  window.pickNine = (i, btn) => {
    if (!state.isAnimating && v !== "3") { dom.choiceList.querySelectorAll(".pen").forEach((p) => p.remove()); Run.circle(btn.querySelector(".choice-main")); }
    shuffle(i, btn);
  };
})();
