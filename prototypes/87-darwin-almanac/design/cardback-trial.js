// 牌背試作：四種都是米、黑、紅三色平塗粗線。上下轉 180 度要長得一樣，免得從牌背看出正逆位
(() => {
  const P = "#ede1c6", K = "#1b140e", R = "#a32c1b";
  const pol = (r, a) => `${(80 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}`;
  const rays = (n, r1, r2, w, c) => Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return `<path d="M${pol(r2, a)}L${pol(r1, a - w)}L${pol(r1, a + w)}Z" fill="${c}"/>`;
  }).join("");
  const lines = (c, w) => Array.from({ length: 27 }, (_, i) => `<path d="M0 ${9 + i * 7}H160" stroke="${c}" stroke-width="${w}"/>`).join("");
  const wrap = (bg, body) => `<svg viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect x="-20" y="-60" width="200" height="320" fill="${bg}"/>${body}</svg>`;
  const twice = (s) => s + `<g transform="rotate(180 80 100)">${s}</g>`;
  // 長了腳的魚，頭朝右
  const fish = (c, eye) => `<path d="M34 62C48 36 92 34 114 58C94 84 52 82 34 62L16 48L20 63L14 80Z" fill="${c}"/><path d="M60 76L54 92H46M86 76L92 91H101" fill="none" stroke="${c}" stroke-width="5.5"/><circle cx="99" cy="55" r="4" fill="${eye}"/><path d="M84 47Q77 58 84 71M70 50Q65 58 70 68M57 53Q53 59 57 66" fill="none" stroke="${eye}" stroke-width="2.6"/>`;
  const diamonds = (c) => { let s = ""; for (let y = -2; y < 13; y++) for (let x = 0; x < 9; x++) s += `<path d="M${x * 20} ${y * 20 - 8}l6 8l-6 8l-6 -8Z" fill="${c}"/>`; return s; };
  const BACK = {
    1: wrap(P, `${lines(K, 2.2)}<circle cx="80" cy="100" r="66" fill="${P}"/><g class="back-ring">${rays(16, 40, 61, 0.1, K)}</g><circle cx="80" cy="100" r="34" fill="${K}"/><circle cx="80" cy="100" r="29" fill="${R}"/>`),
    2: wrap(K, `${lines("#4b4032", 1.8)}<circle cx="80" cy="100" r="66" fill="${K}"/><g class="back-ring">${rays(16, 40, 61, 0.1, P)}</g><circle cx="80" cy="100" r="34" fill="${P}"/><circle cx="80" cy="100" r="28" fill="${R}"/>`),
    3: wrap(R, `${diamonds(P)}<path d="M80 34L132 100L80 166L28 100Z" fill="${R}" stroke="${P}" stroke-width="5"/><g class="back-ring">${rays(12, 21, 36, 0.17, P)}</g><circle cx="80" cy="100" r="15" fill="${P}"/>`),
    4: wrap(K, `${lines("#3d3327", 1.8)}<circle cx="80" cy="100" r="70" fill="${K}"/><g class="back-ring">${twice(fish(P, K))}</g><circle cx="80" cy="100" r="11" fill="${R}"/>`),
  };
  const v = document.documentElement.dataset.back;
  if (!BACK[v]) return;
  TarotArt.getCardBackSVG = () => BACK[v];
  const edge = v === "1" ? K : P;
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
