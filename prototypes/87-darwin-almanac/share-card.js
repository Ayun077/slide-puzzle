/* ==========================================================================
 * 達爾文大阿爾克那 — 一鍵分享圖卡產生器 (720x1040 Obsidian & Gold-Foil PNG)
 * ========================================================================== */

(function (global) {
  "use strict";

  const CARD_W = 720;
  const CARD_H = 800;
  const SHARE_URL = "https://ayun077.github.io/slide-puzzle/games/darwin-codex/";

  function wrapText(ctx, text, maxWidth, maxLines) {
    if (!text) return [];
    const chars = Array.from(String(text));
    const lines = [];
    let current = "";

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === "\n") {
        lines.push(current);
        current = "";
        if (lines.length >= maxLines) break;
        continue;
      }
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        // Prefer breaking at space for Latin text when reasonable
        const lastSpace = current.lastIndexOf(" ");
        if (lastSpace > current.length * 0.55 && !/[\u3000-\u9fff]/.test(ch)) {
          lines.push(current.slice(0, lastSpace));
          current = current.slice(lastSpace + 1) + ch;
        } else {
          lines.push(current);
          current = ch;
        }
        if (lines.length >= maxLines) {
          lines[lines.length - 1] = lines[lines.length - 1].slice(0, -1) + "…";
          current = "";
          break;
        }
      } else {
        current = test;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    return lines;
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

  // 與結局頁同一套版面：木刻版畫、朱紅印章、結局標題
  async function renderCardCanvas(caseObj, ending) {
    const canvas = document.createElement("canvas");
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext("2d");
    const serif = `${document.documentElement.lang === "ja" ? "'Noto Serif JP'" : "'Noto Serif TC'"}, 'Cinzel', Georgia, serif`;
    const PAPER = "#ede1c6";
    const GOLD = "#ede1c6"; // 整體畫風只用米、墨黑、紅

    const locCase = global.I18N ? global.I18N.localizeCase(caseObj) : caseObj;
    const locEnding = global.I18N ? global.I18N.localizeEnding(ending, caseObj.id) : ending;
    const isSafe = locEnding.category === "safe";
    const tarot = locCase.tarot || {};
    const arcanaTitle = global.I18N && tarot.name ? global.I18N.getArcanaTitle(tarot) : `${tarot.roman || ""} · ${tarot.name || ""}`;

    // 黑底、雙線金框
    ctx.fillStyle = "#1b140e";
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, CARD_W - 40, CARD_H - 40);
    ctx.lineWidth = 1;
    ctx.strokeRect(29, 29, CARD_W - 58, CARD_H - 58);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = GOLD;
    ctx.font = `700 26px ${serif}`;
    ctx.fillText(`${arcanaTitle}　${locCase.year || ""}`, CARD_W / 2, 82);

    // 版畫：有結局場景用橫幅，其餘把牌放中央
    const x = 52, y = 112, w = CARD_W - 104, h = Math.round((w * 160) / 360);
    ctx.fillStyle = "#000";
    ctx.fillRect(x + 8, y + 8, w, h);
    ctx.fillStyle = PAPER;
    ctx.fillRect(x, y, w, h);
    const plate = !isSafe && global.WoodcutArt ? global.WoodcutArt.render(caseObj.id, "end") : null;
    const sized = (svg, sw, sh) => svg.replace("<svg ", `<svg width="${sw}" height="${sh}" `);
    if (plate) {
      const img = await loadSvgImage(sized(plate, w * 2, h * 2));
      if (img) ctx.drawImage(img, x, y, w, h);
    } else if (typeof TarotArt !== "undefined") {
      ctx.fillStyle = "#1b140e";
      for (let ly = y + 6; ly < y + h; ly += 9) ctx.fillRect(x, ly, w, 2);
      const ch = h - 20, cw = ch * 0.8;
      const img = await loadSvgImage(sized(TarotArt.getCardArtSVG(caseObj.id), 320, 400));
      if (img) {
        ctx.save();
        ctx.translate(CARD_W / 2, y + h / 2);
        ctx.drawImage(img, -cw / 2, -ch / 2, cw, ch);
        ctx.restore();
      }
    }
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    // 印章
    const stamp = global.I18N ? global.I18N.t("cat_" + locEnding.category) : "";
    ctx.save();
    ctx.font = `800 27px ${serif}`;
    const sw = ctx.measureText(stamp).width + 48;
    ctx.translate(x + w - sw / 2 - 18, y + h + 4);
    ctx.rotate(-0.07);
    ctx.fillStyle = "#000";
    ctx.fillRect(-sw / 2 + 6, -20, sw, 54);
    ctx.fillStyle = { safe: "#35604a", legend: "#54406f", honorable: "#8a5a12" }[locEnding.category] || "#9c2a1a";
    ctx.fillRect(-sw / 2, -27, sw, 54);
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 3;
    ctx.strokeRect(-sw / 2, -27, sw, 54);
    ctx.fillStyle = PAPER;
    ctx.textBaseline = "middle";
    ctx.fillText(stamp, 0, 2);
    ctx.restore();

    // 標題與結果
    let cy = y + h + 98;
    ctx.fillStyle = "#f3ede2";
    ctx.font = `800 42px ${serif}`;
    wrapText(ctx, locEnding.title || "", CARD_W - 120, 2).forEach((l) => {
      ctx.fillText(l, CARD_W / 2, cy);
      cy += 54;
    });
    cy += 8;
    ctx.textAlign = "left";
    ctx.fillStyle = "#c9bfab";
    ctx.font = `500 24px ${serif}`;
    wrapText(ctx, locEnding.outcome || "", CARD_W - 128, 5).forEach((l) => {
      ctx.fillText(l, 64, cy);
      cy += 40;
    });

    ctx.textAlign = "center";
    ctx.fillStyle = GOLD;
    ctx.font = `700 22px ${serif}`;
    ctx.fillText(global.I18N ? global.I18N.t("introTitle") : "達爾文牌冊", CARD_W / 2, CARD_H - 78);
    ctx.fillStyle = "#8a8272";
    ctx.font = "500 15px Georgia, serif";
    ctx.fillText(SHARE_URL, CARD_W / 2, CARD_H - 50);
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
            text: `${catLabel} | ${SHARE_URL}`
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
