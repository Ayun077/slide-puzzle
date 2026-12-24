// 牌背試作：四種都是米、黑、紅三色平塗粗線。上下轉 180 度要長得一樣，免得從牌背看出正逆位
(() => {
  const P = "#ede1c6", K = "#1b140e", R = "#a32c1b";
  const lines = (c, w) => Array.from({ length: 27 }, (_, i) => `<path d="M0 ${9 + i * 7}H160" stroke="${c}" stroke-width="${w}"/>`).join("");
  const wrap = (bg, body) => `<svg viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect x="-20" y="-60" width="200" height="320" fill="${bg}"/>${body}</svg>`;
  const twice = (s) => s + `<g transform="rotate(180 80 100)">${s}</g>`;
  // 長了腳的魚，頭朝右
  const fish = (c, eye) => `<path d="M34 62C48 36 92 34 114 58C94 84 52 82 34 62L16 48L20 63L14 80Z" fill="${c}"/><path d="M60 76L54 92H46M86 76L92 91H101" fill="none" stroke="${c}" stroke-width="5.5"/><circle cx="99" cy="55" r="4" fill="${eye}"/><path d="M84 47Q77 58 84 71M70 50Q65 58 70 68M57 53Q53 59 57 66" fill="none" stroke="${eye}" stroke-width="2.6"/>`;
  const diamonds = (c) => { let s = ""; for (let y = -2; y < 13; y++) for (let x = 0; x < 9; x++) s += `<path d="M${x * 20} ${y * 20 - 8}l6 8l-6 8l-6 -8Z" fill="${c}"/>`; return s; };
  // 原本牌背的羅盤和上下兩個月亮，改成平塗粗線
  const compass = (bg, c) => {
    const ray = (a, r, w) => `<g transform="rotate(${a} 80 100)"><path d="M80 ${100 - r}L${80 - w} 100H80Z" fill="${c}"/><path d="M80 ${100 - r}L${80 + w} 100H80Z" fill="${bg}" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
    const ticks = Array.from({ length: 24 }, (_, k) => `<path d="M80 49V${k % 2 ? 54 : 59}" stroke="${c}" stroke-width="3.4" transform="rotate(${k * 15} 80 100)"/>`).join("");
    return `<circle cx="80" cy="100" r="58" fill="${bg}"/><g class="back-ring"><circle cx="80" cy="100" r="53" fill="none" stroke="${c}" stroke-width="4.5"/>${ticks}</g>${[45, 135, 225, 315].map((a) => ray(a, 33, 8)).join("")}${[0, 90, 180, 270].map((a) => ray(a, 47, 11)).join("")}<circle cx="80" cy="100" r="11.5" fill="${R}" stroke="${c}" stroke-width="4"/>${twice(`<circle cx="80" cy="22" r="18" fill="${bg}"/><path d="M64 14A17 17 0 1 0 96 14A15 13 0 0 1 64 14Z" fill="${c}"/>`)}`;
  };
  const BACK = {
    1: wrap(P, `${lines(K, 2.2)}${compass(P, K)}`),
    2: wrap(K, `${lines("#4b4032", 1.8)}${compass(K, P)}`),
    3: wrap(R, `${diamonds(P)}<path d="M80 26L138 100L80 174L22 100Z" fill="${R}" stroke="${P}" stroke-width="5"/><g transform="translate(80 100) scale(.62) translate(-80 -100)">${[45, 135, 225, 315].map((a) => `<path d="M80 62L70 100H90Z" fill="${P}" transform="rotate(${a} 80 100)"/>`).join("")}${[0, 90, 180, 270].map((a) => `<path d="M80 38L69 100H91Z" fill="${P}" stroke="${R}" stroke-width="3" transform="rotate(${a} 80 100)"/>`).join("")}<circle cx="80" cy="100" r="13" fill="${K}"/></g>`),
    4: wrap(K, `${lines("#3d3327", 1.8)}<circle cx="80" cy="100" r="70" fill="${K}"/><g class="back-ring">${twice(fish(P, K))}</g><circle cx="80" cy="100" r="11" fill="${R}"/>`),
  };
  const v = document.documentElement.dataset.back;
  if (!BACK[v]) return;
  TarotArt.getCardBackSVG = () => BACK[v];
  const s = document.createElement("style");
  s.textContent = `
    .draw-card .tarot-back { background:${P} !important; border-color:${K} !important; }
    .draw-card .tarot-back .tarot-inner { padding:6px !important; border:0 !important; background:none !important; }
    .draw-card .tarot-back .tarot-art-box { position:absolute; inset:6px; width:auto !important; height:auto !important; margin:0 !important; border:2px solid ${K} !important; background:none !important; overflow:hidden; }
    .draw-card .tarot-back svg { display:block; width:100% !important; height:100% !important; max-width:none !important; }
    .deck-btn i, .rd-back, .run-turn i { border-color:${P} !important; background:${P} !important; }`;
  document.head.append(s);
  document.getElementById("enterDeck").querySelectorAll("i").forEach((i) => { i.innerHTML = BACK[v]; });
  renderHome(true);
})();
