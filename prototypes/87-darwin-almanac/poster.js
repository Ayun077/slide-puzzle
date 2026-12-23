// 首頁海報的達爾文：眼珠跟著游標或手指，沒人動就自己東張西望；偶爾眨眼、挑眉、動鬍子
(function () {
  const svg = document.getElementById("darwinPoster");
  const intro = document.getElementById("introView");
  if (!svg || !intro) return;
  const pupils = svg.querySelectorAll(".dw-pupil");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const EYE = { x: 310 / 720, y: 386 / 960 }; // 兩眼中間在海報上的位置
  let lastPointer = 0;

  const awake = () => !document.hidden && !intro.classList.contains("hidden");
  const between = (a, b) => a + Math.random() * (b - a);

  // x、y 都是 -1～1
  function look(x, y) {
    const shift = `translate(${(x * 19).toFixed(1)}px, ${(y * 6).toFixed(1)}px)`;
    pupils.forEach((p) => { p.style.transform = shift; });
  }

  function flash(name, ms) {
    svg.classList.add(name);
    setTimeout(() => svg.classList.remove(name), ms);
  }

  function follow(e) {
    if (!awake()) return;
    lastPointer = Date.now();
    const box = svg.getBoundingClientRect();
    const dx = e.clientX - (box.left + box.width * EYE.x);
    const dy = e.clientY - (box.top + box.height * EYE.y);
    const far = Math.hypot(dx, dy) + box.width * 0.12;
    look(dx / far, dy / far);
  }
  window.addEventListener("pointermove", follow, { passive: true });
  window.addEventListener("pointerdown", follow, { passive: true });

  function every(min, max, act) {
    setTimeout(() => {
      if (awake() && !calm.matches) act();
      every(min, max, act);
    }, between(min, max));
  }

  every(1100, 2600, () => {
    if (Date.now() - lastPointer < 2500) return;
    if (Math.random() < 0.3) look(0, 0.2);
    else look(between(-1, 1), between(-0.7, 1));
  });
  every(2200, 5200, () => {
    flash("is-blink", 110);
    if (Math.random() < 0.25) setTimeout(() => flash("is-blink", 110), 240);
  });
  every(5000, 10000, () => flash(Math.random() < 0.5 ? "is-brow-l" : "is-brow-r", 850));
  every(7000, 13000, () => {
    flash("is-huff", 170);
    setTimeout(() => flash("is-huff", 170), 340);
  });

  look(0.5, 0);
})();
