// 比較頁專用：換掉「猜他當年怎麼做」那張彈窗。1 教在現場、2 發一張牌、3 報紙一角
(() => {
  const v = document.documentElement.dataset.teach;
  const shell = document.querySelector(".dossier-shell");
  const old = Lore.openSlip;
  const css = document.createElement("style");
  css.textContent = `
  .tt-true { display:block; margin-top:6px; font-size:15px; font-weight:400; letter-spacing:.06em; color:#c9b98f; }
  .tt-stamp { position:absolute; z-index:3; left:-9px; top:0; width:38px; height:36px; border:3px solid #d8432b; border-radius:52% 48% 55% 45%; pointer-events:none; opacity:0; animation:ttHop 3.4s ease-in-out .5s 2 both; }
  @keyframes ttHop {
    0% { opacity:0; transform:translateY(var(--a)) rotate(-8deg) scale(1.5); } 8%,24% { opacity:1; transform:translateY(var(--a)) rotate(-8deg); }
    36%,52% { opacity:1; transform:translateY(var(--b)) rotate(5deg); } 64%,82% { opacity:1; transform:translateY(var(--c)) rotate(-5deg); }
    100% { opacity:0; transform:translateY(var(--c)) rotate(-5deg) scale(1.5); } }
  .tt-card { position:absolute; z-index:30; left:50%; top:50%; width:min(238px,64%); aspect-ratio:238/390; margin:0; padding:0; border:2px solid var(--accent); background:#0b0e18; box-shadow:5px 6px 0 #05060a; color:var(--accent); font-family:var(--serif); cursor:pointer; translate:-50% -56%; rotate:2deg; animation:ttDeal .6s cubic-bezier(.2,.8,.3,1) both; }
  .tt-card.is-out { animation:ttDeal .4s ease-in reverse both; }
  @keyframes ttDeal { from { transform:translate(42cqw,-42cqh) rotate(200deg) scale(.2); } }
  .tt-card b { display:block; font-size:22px; line-height:48px; letter-spacing:.06em; }
  .tt-pic { position:relative; display:grid; align-content:space-evenly; margin:0 9px; height:calc(100% - 118px); padding:0 12px; background:var(--wc-paper); color:#1b140e; }
  .tt-pic u { display:flex; align-items:center; gap:10px; height:46px; border:2px solid #1b140e; padding:0 10px; text-decoration:none; font:700 20px/1 var(--serif); }
  .tt-pic u::after { content:""; flex:1; margin-right:26px; border-top:3px solid #1b140e; }
  .tt-pic i { position:absolute; right:4px; top:calc(50% - 21px); padding:0 7px; border:3px solid var(--wc-vermilion); background:var(--wc-paper); color:var(--wc-vermilion); font:900 21px/36px var(--serif); animation:demoGoal 3.6s ease-out infinite; }
  .tt-card em { display:block; padding-top:10px; font-size:15.5px; font-style:normal; line-height:1.6; color:#ede1c6; }
  .tt-news { position:absolute; z-index:30; left:-6px; right:-6px; bottom:-14px; padding:26px 26px 34px; border:0; background:var(--wc-paper); color:#1b140e; text-align:left; font-family:var(--serif); cursor:pointer; rotate:-1.4deg; clip-path:polygon(0 12px,6% 5px,13% 13px,21% 4px,30% 11px,38% 3px,47% 12px,55% 5px,64% 13px,72% 4px,81% 12px,90% 5px,100% 10px,100% 100%,0 100%); animation:ttUp .5s cubic-bezier(.2,.8,.3,1) both; }
  .tt-news.is-out { animation:ttUp .35s ease-in reverse both; }
  @keyframes ttUp { from { transform:translateY(105%); } }
  .tt-news small { display:block; border-bottom:3px double #1b140e; font-size:14px; line-height:28px; }
  .tt-news b { display:block; margin:8px 0 4px; font-size:31px; font-weight:900; line-height:1.3; }
  .tt-news span { font-size:16.5px; line-height:1.7; }
  @media (prefers-reduced-motion:reduce) { .tt-card,.tt-news { animation:none; } }`;
  document.head.append(css);

  function put(cls, html) {
    const el = document.createElement("button");
    el.type = "button"; el.className = cls; el.innerHTML = html;
    el.onclick = () => { SoundFX.playCardFlip(); el.classList.add("is-out"); el.style.animationName = "none"; el.offsetWidth; el.style.animationName = ""; setTimeout(() => el.remove(), 380); };
    shell.append(el);
  }

  // 1：桌上只多一行字；進到第一案，紅筆在三個選項上各圈一下，不停在任何一個，免得像提示
  function onSite() {
    const paint = () => { if (!dom.drawPrompt.querySelector(".tt-true") && dom.drawPrompt.textContent.startsWith("三個人")) dom.drawPrompt.insertAdjacentHTML("beforeend", `<span class="tt-true">大多改編自真人真事</span>`); };
    paint();
    const list = document.getElementById("choiceList");
    let done = false;
    new MutationObserver(() => {
      paint();
      const rows = [...list.querySelectorAll(".choice-btn")];
      if (done || rows.length !== 3 || state.activeView !== "play") return;
      done = true;
      list.style.position = "relative";
      const s = document.createElement("i");
      s.className = "tt-stamp";
      rows.forEach((r, i) => s.style.setProperty("--" + "abc"[i], r.offsetTop + r.offsetHeight / 2 - 21 + "px"));
      list.append(s);
      s.addEventListener("animationend", () => s.remove());
      list.addEventListener("click", () => s.remove(), { once: true });
    }).observe(shell, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }
  if (v === "1") onSite();

  Lore.openSlip = (o) => {
    if (o.title !== "猜他當年怎麼做") return old(o);
    if (v === "2") put("tt-card", `<b>猜他當年怎麼做</b><span class="tt-pic"><u>A</u><u>B</u><u>C</u><i>當年</i></span><em>大多改編自真人真事<br>猜他選了哪兩步</em>`);
    if (v === "3") put("tt-news", `<small>大多改編自真人真事</small><b>他當年怎麼做的？</b><span>把自己當成他，猜他選了哪兩步。</span>`);
  };
})();
