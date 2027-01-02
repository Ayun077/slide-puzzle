/* ==========================================================================
 * 達爾文牌冊 — 分享圖（1080x1350 PNG），版面跟結局頁那張報紙一樣
 * ========================================================================== */

(function (global) {
  "use strict";

  const CARD_W = 1080;
  const CARD_H = 1350;
  const SHARE_URL = "https://ayun077.github.io/slide-puzzle/games/darwin-codex/";

  // 一行放不下就換行；標點不放在行首、上引號不放在行尾
  function breakText(ctx, text, maxWidth) {
    const lines = [];
    let line = [];
    for (const ch of text) {
      if (line.length && ctx.measureText(line.join("") + ch).width > maxWidth) {
        let cut = line.length;
        while (cut > 1 && (/[，。、；：？！」』）》…]/.test(line[cut] ?? ch) || /[「『（《]/.test(line[cut - 1]))) cut -= 1;
        lines.push(line.slice(0, cut).join(""));
        line = line.slice(cut);
      }
      line.push(ch);
    }
    return [...lines, line.join("")];
  }

  // 最後一行只剩三個字以內時，每行排短一點，讓它不要孤零零的
  function wrapText(ctx, text, maxWidth) {
    const lines = breakText(ctx, text, maxWidth);
    for (let w = maxWidth; lines.length > 1 && w > maxWidth * 0.7; w -= 25) {
      const tried = breakText(ctx, text, w);
      if (tried.length > lines.length) break;
      if (tried[tried.length - 1].length > 4) return tried;
    }
    return lines;
  }

  // 結語太長時分兩行：在最靠近中間的標點斷開
  function splitLine(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return [text];
    const marks = [...text.matchAll(/[，。；？！、]/g)].map((m) => m.index + 1).filter((n) => n < text.length);
    const at = marks.sort((a, b) => Math.abs(a - text.length / 2) - Math.abs(b - text.length / 2))[0];
    return at ? [text.slice(0, at), text.slice(at)].flatMap((t) => wrapText(ctx, t, maxWidth)) : wrapText(ctx, text, maxWidth);
  }

  function loadSvgImage(svgText) {
    return new Promise((resolve) => {
      if (!svgText || typeof Blob === "undefined" || typeof Image === "undefined") {
        resolve(null);
        return;
      }
      let normalized = svgText.trim();
      if (!normalized.includes("xmlns=")) {
        normalized = normalized.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      const blob = new Blob([normalized], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  }

  // 結局版畫照要印的大小先排一次，被切掉的雲才會收起來（WoodcutArt.settle），再轉成圖
  async function plateImage(caseId, w, h) {
    const box = document.createElement("div");
    box.style.cssText = `position:fixed;left:-9999px;top:0;width:${w}px;height:${h}px`;
    box.innerHTML = WoodcutArt.ending(caseId, true);
    const svg = box.querySelector("svg");
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    document.body.appendChild(box);
    WoodcutArt.settle(box);
    await new Promise((resolve) => setTimeout(resolve, 80));
    box.remove();
    return loadSvgImage(svg.outerHTML);
  }

  // 只有猜中當年兩步才能分享，所以畫的一定是當年的結局
  async function renderCardCanvas(caseObj, ending) {
    const canvas = document.createElement("canvas");
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext("2d");
    const family = `${document.documentElement.lang === "ja" ? "'Noto Serif JP'" : "'Noto Serif TC'"}, Georgia, serif`;
    const PAPER = "#ede1c6", INK = "#1b140e", RED = "#a32c1b";
    const X = 52, W = CARD_W - X * 2, MID = CARD_W / 2;

    const { title, outcome, category } = I18N.localizeEnding(ending, caseObj.id);
    const name = I18N.t("introTitle");
    const head = `${I18N.getArcanaTitle(I18N.localizeCase(caseObj).tarot)}　${NINE_CASES[caseObj.id].place}`;
    const stamp = I18N.t(`cat_${category}`);
    const closing = closingLine(ending);
    // 字型是分段下載的，先確定這幾個字都到了
    await Promise.all([700, 400].map((weight) => document.fonts.load(`${weight} 40px ${family}`, name + head + stamp + title + outcome + closing))).catch(() => {});

    const font = (weight, size) => { ctx.font = `${weight} ${size}px ${family}`; };
    const rule = (y, h) => { ctx.fillStyle = INK; ctx.fillRect(X, y, W, h); };
    const center = (text, y) => { ctx.fillStyle = INK; ctx.fillText(text, MID, y); };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    ctx.textAlign = "center";

    // 報頭
    font(900, 62);
    ctx.letterSpacing = "10px";
    ctx.fillStyle = INK;
    ctx.fillText(name, MID + 5, 100);
    ctx.letterSpacing = "0px";
    rule(130, 3);
    rule(137, 3);
    font(700, 38);
    center(head, 188);
    rule(212, 3);

    // 字從底下往上排，剩下的高度都給版畫
    let y = CARD_H - 40;
    font(400, 26);
    ctx.fillStyle = "#5b4a37";
    ctx.fillText(SHARE_URL.replace(/^https:\/\/|\/$/g, ""), MID, y);
    y -= 62;
    font(700, 44);
    const last = splitLine(ctx, closing, W);
    last.reverse().forEach((line) => { center(line, y); y -= 62; });
    y -= 6;
    rule(y, 3);
    y -= 38;
    font(400, 50);
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    wrapText(ctx, outcome, W).reverse().forEach((line) => { ctx.fillText(line, X, y); y -= 78; });
    ctx.textAlign = "center";
    y -= 22;
    let size = 92;
    do font(900, size); while (ctx.measureText(title).width > W && (size -= 4) > 40);
    center(title, y);

    // 版畫
    const top = 238, h = Math.round(y - size - 58 - top);
    const img = await plateImage(caseObj.id, W, h);
    if (img) ctx.drawImage(img, X, top, W, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.strokeRect(X + 3, top + 3, W - 6, h - 6);

    // 印章
    font(900, 60);
    const sw = ctx.measureText(stamp).width + 68, sh = 100;
    ctx.save();
    ctx.translate(X + W - sw / 2 - 18, top + h - 12);
    ctx.rotate(-0.07);
    ctx.fillStyle = PAPER;
    ctx.fillRect(-sw / 2 - 9, -sh / 2 - 9, sw + 18, sh + 18);
    ctx.fillStyle = RED;
    ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
    ctx.fillStyle = PAPER;
    ctx.textBaseline = "middle";
    ctx.fillText(stamp, 0, 4);
    ctx.restore();
    return canvas;
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function shareOrDownload(caseObj, ending, lang) {
    const canvas = await renderCardCanvas(caseObj, ending);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Canvas PNG generation failed");

    const filename = `darwin-codex-${ending.id || "report"}.png`;
    const locEnding = global.I18N ? global.I18N.localizeEnding(ending, caseObj.id) : ending;
    const tarotName = global.I18N ? global.I18N.getTarotName(caseObj) : (caseObj.tarot || "");

    if (typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof File === "function") {
      try {
        const file = new File([blob], filename, { type: "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          const roman = (caseObj.tarot && caseObj.tarot.roman) || "";
          const arcanaTitle = global.I18N ? global.I18N.getArcanaTitle({ roman, name: tarotName }) : `${roman} · ${tarotName}`;
          const catLabel = global.I18N ? global.I18N.t("cat_" + locEnding.category) : locEnding.category;
          await navigator.share({
            files: [file],
            title: `${arcanaTitle} — ${locEnding.title}`,
            // 圖上已經寫了結局，所以不叫朋友猜，請他把這張牌轉正走一次（turn.js 的 invited）
            text: lang === "zh" ? `這是當年的下場。換你走一次：${SHARE_URL}?case=${caseObj.id}` : `${catLabel} | ${SHARE_URL}`
          });
          return "shared";
        }
      } catch (err) {
        if (err && err.name === "AbortError") {
          return "cancelled";
        }
      }
    }

    triggerDownload(blob, filename);
    return "downloaded";
  }

  global.DarwinShareCard = {
    SHARE_URL,
    renderCardCanvas,
    shareOrDownload
  };
})(window);
