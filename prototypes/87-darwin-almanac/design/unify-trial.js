// 統一畫風試作：整套只剩米、黑、紅（黑是偏暖的墨黑），赭黃只留給字的重點；深藍、金框、楷體、等寬字拿掉
(async () => {
  const link = [...document.querySelectorAll('link[rel="stylesheet"]')].find((l) => l.href.includes("style.css"));
  let css = await (await fetch(link.href)).text();
  [["#11131a", "#1d150f"], ["%2305060a", "%230b0704"], ["#05060a", "#0b0704"], ["%231b1e28", "%232d2218"], ["#0b0e18", "#1b140e"], ["#161925", "#1b140e"], ["#8d7741", "#a99a78"]].forEach(([a, b]) => { css = css.split(a).join(b); });
  const s = document.createElement("style");
  s.textContent = css.replaceAll("url(./", "url(").replace(/url\((["']?)(?!data:|["'])/g, "url($1") + `
  :root { --sans: var(--serif) !important; --mono: var(--serif) !important; --surface: #1b140e !important; }
  .tarot-face::after { display: none; }
  .draw-card .tarot-front { background: var(--wc-paper) !important; border: 2px solid #1b140e !important; }
  .draw-card .tarot-front .tarot-inner { border: 0 !important; background: none !important; }
  .draw-card .tarot-front :is(.tarot-roman, .tarot-year) { color: #1b140e !important; }
  .draw-card .tarot-front .tarot-art-box { border: 2px solid #1b140e !important; }
  .daily-btn, .mini-shuffle-btn { background: var(--wc-paper) !important; border-color: #1b140e !important; color: #1b140e !important; box-shadow: 0 0 0 2px var(--wc-paper), 5px 5px 0 1px #0b0704, 6px 6px 0 1px #b8a985 !important; }
  .daily-btn::before, .daily-btn::after { background: #1b140e !important; box-shadow: 0 0 0 2px var(--wc-paper) !important; }
  .daily-btn span { margin: 0 !important; background: #a32c1b; color: var(--wc-paper); border-color: #1b140e !important; }
  .slip-card { border-color: var(--wc-paper) !important; } .slip-card h2, .rd-card i { color: var(--wc-paper) !important; }
  .deck-btn i { border-color: var(--wc-paper) !important; }
  .run-turn { color: var(--wc-paper) !important; }
  .codex-transition { background: #1b140e !important; } .codex-transition > * { display: none; }`;
  link.after(s); link.remove();
})();
