/* ==========================================================================
 * 達爾文大阿爾克那 — 一鍵分享圖卡產生器 (720x1040 Obsidian & Gold-Foil PNG)
 * ========================================================================== */

(function (global) {
  "use strict";

  const CARD_W = 720;
  const CARD_H = 1040;
  const SHARE_URL = "https://ayun077.github.io/slide-puzzle/games/darwin-codex/";

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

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

  function drawEvolveEmblem(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    // Outer ring
    ctx.strokeStyle = "rgba(231, 200, 115, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();

    // Minimalist Darwin beard + brow silhouette
    ctx.strokeStyle = "#e7c873";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -7, 11, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-11, -6);
    ctx.quadraticCurveTo(-12, 12, 0, 20);
    ctx.quadraticCurveTo(12, 12, 11, -6);
    ctx.stroke();

    // Thought bubble "EVOLVE"
    ctx.fillStyle = "rgba(224, 82, 82, 0.16)";
    ctx.strokeStyle = "#e05252";
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, -32, -52, 64, 22, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e7c873";
    ctx.font = "700 11px 'Cinzel', 'Noto Serif TC', Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EVOLVE", 0, -41);
    ctx.restore();
  }

  async function renderCardCanvas(caseObj, ending, lang) {
    const canvas = document.createElement("canvas");
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext("2d");

    const locCase = global.I18N ? global.I18N.localizeCase(caseObj) : caseObj;
    const locEnding = global.I18N ? global.I18N.localizeEnding(ending, caseObj.id) : ending;
    const tarotName = global.I18N ? global.I18N.getTarotName(caseObj) : (caseObj.tarot || "");
    const suitName = global.I18N ? global.I18N.getSuitName(caseObj.suit) : (caseObj.suit || "");

    const isSafe = locEnding.category === "safe";
    const isWinner = locEnding.category === "winner";
    const isReversed = !isSafe;
    const accentColor = isSafe ? "#70c994" : (isWinner ? "#e05252" : "#e7c873");
    const roman = (locCase.tarot && locCase.tarot.roman) || "";
    const uprightLabel = global.I18N ? global.I18N.t("uprightPrefix") : "正位";
    const reversedLabel = global.I18N ? global.I18N.t("reversedPrefix") : "逆位";
    const orientText = !isReversed
      ? `${uprightLabel}・${(locCase.tarot && locCase.tarot.upright) || ""}`
      : ((locCase.tarot && locCase.tarot.reversed) ? `${reversedLabel}・${locCase.tarot.reversed}` : reversedLabel);

    // 1. Obsidian background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, CARD_H);
    bgGrad.addColorStop(0, "#0b0d14");
    bgGrad.addColorStop(0.5, "#111624");
    bgGrad.addColorStop(1, "#090b11");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle radial spotlight
    const rad = ctx.createRadialGradient(CARD_W / 2, 290, 20, CARD_W / 2, 290, 360);
    rad.addColorStop(0, isSafe ? "rgba(112,201,148,0.10)" : "rgba(214,178,94,0.14)");
    rad.addColorStop(1, "rgba(11,13,20,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // 2. Double gold border
    ctx.strokeStyle = "rgba(214, 178, 94, 0.55)";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 20, 20, CARD_W - 40, CARD_H - 40, 18);
    ctx.stroke();

    ctx.strokeStyle = "rgba(214, 178, 94, 0.22)";
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, 30, 30, CARD_W - 60, CARD_H - 60, 12);
    ctx.stroke();

    // 3. Header
    ctx.fillStyle = "#9aa3b2";
    ctx.font = "600 13px 'Cinzel', 'Noto Sans TC', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DARWIN ALMANAC CODEX", CARD_W / 2, 62);

    ctx.fillStyle = "#e7c873";
    ctx.font = "700 24px 'Noto Serif TC', 'Cinzel', Georgia, serif";
    ctx.fillText(`${roman} · ${tarotName}`, CARD_W / 2, 98);

    ctx.fillStyle = "#9aa3b2";
    ctx.font = "500 15px 'Noto Sans TC', sans-serif";
    ctx.fillText(`${suitName}  |  ${locCase.year || ""} ${locCase.location || ""}`.trim(), CARD_W / 2, 126);

    // 4. Tarot Artwork Frame
    const artW = 196;
    const artH = 304;
    const artX = (CARD_W - artW) / 2;
    const artY = 152;

    ctx.save();
    ctx.fillStyle = "#0d111a";
    ctx.strokeStyle = "#d6b25e";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, artX, artY, artW, artH, 14);
    ctx.fill();
    ctx.stroke();

    const svgStr = global.TarotArt && typeof global.TarotArt.getCardArtSVG === "function"
      ? global.TarotArt.getCardArtSVG(caseObj.id)
      : null;
    const img = await loadSvgImage(svgStr);
    if (img) {
      ctx.save();
      ctx.beginPath();
      drawRoundedRect(ctx, artX + 6, artY + 6, artW - 12, artH - 12, 10);
      ctx.clip();
      if (isReversed) {
        ctx.translate(artX + artW / 2, artY + artH / 2);
        ctx.rotate(Math.PI);
        ctx.drawImage(img, -artW / 2 + 6, -artH / 2 + 6, artW - 12, artH - 12);
      } else {
        ctx.drawImage(img, artX + 6, artY + 6, artW - 12, artH - 12);
      }
      ctx.restore();
    }
    ctx.restore();

    // Optional EVOLVE emblem for Darwin Winner
    if (isWinner) {
      drawEvolveEmblem(ctx, CARD_W - 110, 268);
    }

    // 5. Stamp + Orientation & Sync Badge
    const stampText = global.I18N ? global.I18N.t("cat_" + locEnding.category) : locEnding.category;
    ctx.save();
    ctx.font = "700 17px 'Noto Sans TC', 'Cinzel', sans-serif";
    const stampW = Math.max(170, ctx.measureText(stampText).width + 44);
    const stampX = (CARD_W - stampW) / 2;
    const stampY = 478;
    ctx.fillStyle = isSafe ? "rgba(112, 201, 148, 0.14)" : (isWinner ? "rgba(224, 82, 82, 0.18)" : "rgba(231, 200, 115, 0.15)");
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, stampX, stampY, stampW, 38, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(stampText, CARD_W / 2, stampY + 19);
    ctx.restore();

    const syncLabel = (locEnding.sync && locEnding.sync.label) || orientText;
    ctx.fillStyle = "#b9c2d0";
    ctx.font = "600 15px 'Noto Sans TC', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${orientText}  •  ${syncLabel}`, CARD_W / 2, 540);

    // 6. Ending Title
    ctx.fillStyle = "#f4efe6";
    ctx.font = "700 28px 'Noto Serif TC', Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(locEnding.title || "", CARD_W / 2, 584);

    // Divider
    ctx.strokeStyle = "rgba(214, 178, 94, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(84, 608);
    ctx.lineTo(CARD_W - 84, 608);
    ctx.stroke();

    // 7. Outcome Text
    ctx.fillStyle = "#dce2ec";
    ctx.font = "400 18px 'Noto Sans TC', sans-serif";
    ctx.textAlign = "left";
    const outcomeLines = wrapText(ctx, locEnding.outcome || "", CARD_W - 128, 4);
    let yCursor = 640;
    outcomeLines.forEach((line) => {
      ctx.fillText(line, 64, yCursor);
      yCursor += 29;
    });

    // 8. Historical Fact Box
    const boxY = Math.max(772, yCursor + 12);
    const boxH = 160;
    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    ctx.strokeStyle = "rgba(214, 178, 94, 0.28)";
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, 56, boxY, CARD_W - 112, boxH, 12);
    ctx.fill();
    ctx.stroke();

    const factLabel = global.I18N ? global.I18N.t("historyBoxTitle") : "事件檔案・改編";
    ctx.fillStyle = "#e7c873";
    ctx.font = "700 14px 'Noto Sans TC', sans-serif";
    ctx.fillText(factLabel, 76, boxY + 28);

    ctx.fillStyle = "#b8c0ce";
    ctx.font = "400 15.5px 'Noto Sans TC', sans-serif";
    const factText = (locEnding.history && locEnding.history.fact) || locEnding.fact || "";
    const factLines = wrapText(ctx, factText, CARD_W - 152, 4);
    let fy = boxY + 56;
    factLines.forEach((line) => {
      ctx.fillText(line, 76, fy);
      fy += 24;
    });

    // 9. Footer Watermark
    ctx.fillStyle = "#8a94a6";
    ctx.font = "500 13px 'Cinzel', 'Noto Sans TC', sans-serif";
    ctx.textAlign = "center";
    const footerTag = global.I18N ? global.I18N.t("shareFooter") : "";
    ctx.fillText(footerTag ? `${footerTag}  •  ${SHARE_URL}` : SHARE_URL, CARD_W / 2, CARD_H - 46);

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
    const canvas = await renderCardCanvas(caseObj, ending, lang);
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
          const catLabel = global.I18N ? global.I18N.t("cat_" + locEnding.category) : locEnding.category;
          await navigator.share({
            files: [file],
            title: `${roman} · ${tarotName} — ${locEnding.title}`,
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

  async function renderExamCanvas(report, lang) {
    const canvas = document.createElement("canvas");
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext("2d");

    const isPassing = report.survivedCount >= 3;
    const accent = isPassing ? "#e7c873" : "#e05252";

    const bgGrad = ctx.createLinearGradient(0, 0, 0, CARD_H);
    bgGrad.addColorStop(0, "#0b0d14");
    bgGrad.addColorStop(0.5, "#111624");
    bgGrad.addColorStop(1, "#090b11");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Double gold border
    ctx.strokeStyle = "rgba(214, 178, 94, 0.62)";
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, 20, 20, CARD_W - 40, CARD_H - 40, 18);
    ctx.stroke();

    ctx.strokeStyle = "rgba(214, 178, 94, 0.24)";
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, 30, 30, CARD_W - 60, CARD_H - 60, 12);
    ctx.stroke();

    // Header
    ctx.fillStyle = "#e7c873";
    ctx.font = "600 13px 'Cinzel', 'Noto Sans TC', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CODEX DARWINIANUS  •  OFFICIAL ASSESSMENT", CARD_W / 2, 66);

    const certTitle = global.I18N ? global.I18N.t("examTitle") : "人類常識鑑定證書";
    ctx.fillStyle = "#f4efe6";
    ctx.font = "700 30px 'Noto Serif TC', Georgia, serif";
    ctx.fillText(certTitle, CARD_W / 2, 114);

    // Grade Medallion
    ctx.save();
    ctx.beginPath();
    ctx.arc(CARD_W / 2, 224, 62, 0, Math.PI * 2);
    ctx.fillStyle = isPassing ? "rgba(214, 178, 94, 0.16)" : "rgba(224, 82, 82, 0.16)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = "900 58px 'Cinzel', 'Noto Serif TC', Georgia, serif";
    ctx.textBaseline = "middle";
    ctx.fillText(report.grade, CARD_W / 2, 227);
    ctx.restore();

    // Rank & Rate
    ctx.fillStyle = "#f4efe6";
    ctx.font = "700 24px 'Noto Serif TC', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(report.rankName, CARD_W / 2, 326);

    ctx.fillStyle = accent;
    ctx.font = "700 16px 'Noto Sans TC', monospace";
    ctx.fillText(report.rateText, CARD_W / 2, 358);

    // Verdict quote
    ctx.fillStyle = "#c7cfdd";
    ctx.font = "400 17px 'Noto Sans TC', sans-serif";
    const verdictLines = wrapText(ctx, report.verdict, CARD_W - 140, 3);
    let vy = 406;
    verdictLines.forEach((line) => {
      ctx.fillText(line, CARD_W / 2, vy);
      vy += 26;
    });

    // 5-case rows
    let ry = 508;
    const survivedLbl = global.I18N ? global.I18N.t("examSurvivedTag") : "生還";
    const failedLbl = global.I18N ? global.I18N.t("examFailedTag") : "淘汰";
    (report.rows || []).slice(0, 5).forEach((row) => {
      ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
      ctx.strokeStyle = row.survived ? "rgba(112, 201, 148, 0.35)" : "rgba(224, 82, 82, 0.35)";
      ctx.lineWidth = 1.2;
      drawRoundedRect(ctx, 56, ry, CARD_W - 112, 74, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#e7c873";
      ctx.font = "700 13px 'Noto Sans TC', sans-serif";
      ctx.fillText(row.tarotLine, 76, ry + 26);

      ctx.fillStyle = "#f4efe6";
      ctx.font = "600 17px 'Noto Sans TC', sans-serif";
      const titleTrunc = row.title.length > 22 ? row.title.slice(0, 21) + "…" : row.title;
      ctx.fillText(titleTrunc, 76, ry + 53);

      const badgeTxt = row.survived ? survivedLbl : failedLbl;
      ctx.textAlign = "right";
      ctx.fillStyle = row.survived ? "#70c994" : "#e05252";
      ctx.font = "700 15px 'Noto Sans TC', sans-serif";
      ctx.fillText(badgeTxt, CARD_W - 76, ry + 42);

      ry += 86;
    });

    // Footer watermark
    ctx.fillStyle = "#8a94a6";
    ctx.font = "500 13px 'Cinzel', 'Noto Sans TC', sans-serif";
    ctx.textAlign = "center";
    const footerTag = global.I18N ? global.I18N.t("shareFooter") : "";
    ctx.fillText(footerTag ? `${footerTag}  •  ${SHARE_URL}` : SHARE_URL, CARD_W / 2, CARD_H - 44);

    return canvas;
  }

  async function shareOrDownloadExam(report, lang) {
    const canvas = await renderExamCanvas(report, lang);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Exam PNG generation failed");

    const filename = `darwin-codex-certificate-${report.grade || "S"}.png`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof File === "function") {
      try {
        const file = new File([blob], filename, { type: "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: report.rankName,
            text: `${report.rateText} | ${SHARE_URL}`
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
    renderCardCanvas,
    shareOrDownload,
    renderExamCanvas,
    shareOrDownloadExam
  };
})(window);
