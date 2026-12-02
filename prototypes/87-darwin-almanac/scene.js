/**
 * 達爾文檔案館：人類決策實錄 - 黑曜鎏金剪影劇場 (Canvas Stage)
 * 畫布邏輯解析度：540 x 240，支援高 DPI、鏡頭震動與點擊略過
 */
const SceneStage = (() => {
  const W = 540;
  const H = 240;

  const GOLD = "#e7c873";
  const GOLD_SOFT = "rgba(231, 200, 115, 0.32)";
  const GOLD_GLOW = "rgba(231, 200, 115, 0.14)";
  const CRIMSON = "#e05252";
  const SAFE_GREEN = "#4ade80";
  const IVORY = "#f3ede2";
  const INK_SIL = "#090b12";

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let startTime = 0;

  let mode = "stopped"; // "idle" | "action" | "stopped"
  let currentNodeId = "gs_1";
  let currentTags = [];
  let currentSceneHint = null;

  let actionKey = null;
  let currentActionHint = null;
  let actionStart = 0;
  let actionDuration = 1500;
  let onActionComplete = null;

  const ACTION_DURATIONS = {
    gs_lighter: 1550,
    gs_shake_nozzle: 1450,
    gs_call_clerk: 1450,
    gs_smoke_boom: 1650,
    gs_smoke_kick: 1500,
    gs_vending_tilt: 1650,
    gs_refund_form: 1450,
    gw_read_spec: 1450,
    gw_ram_bounce: 1650,
    gw_walk_away: 1450,
    gw_ram_fall: 1750,
    lc_10_balloons: 1500,
    lc_45_balloons: 1650,
    lc_jato_car: 1700,
    lc_shoot_balloons: 1600,
    lc_hold_balloons: 1650,
    lc_power_lines: 1700,
    lb_rub_lemon: 1450,
    lb_cancel: 1400,
    lb_rob_smile: 1650,
    lb_extra_lemon: 1550,
    dc_shoot_cans: 1450,
    dc_first_shot: 1550,
    dc_walk_back: 1400,
    dc_second_shot: 1700,
    cb_pay_shop: 1400,
    cb_buy_stands: 1450,
    cb_use_bricks: 1500,
    cb_crawl_out: 1450,
    cb_pull_wrench: 1650,
    pd_queue: 1400,
    pd_underpay: 1500,
    pd_notice: 1450,
    pd_open_boom: 1650,
    fl_drill: 1450,
    fl_throw: 1550,
    fl_distract: 1550,
    fl_dog_truck: 1700,
  };

  function init(canvasEl) {
    canvas = canvasEl;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
  }

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setIdle(nodeId, tags = [], sceneHint = null) {
    currentNodeId = nodeId;
    currentTags = Array.isArray(tags) ? [...tags] : [];
    currentSceneHint = sceneHint || null;
    mode = "idle";
    actionKey = null;
    currentActionHint = null;
    onActionComplete = null;
    startLoop();
  }

  function playAction(key, callback, actionHint = null) {
    actionKey = key;
    currentActionHint = actionHint || null;
    actionDuration = ACTION_DURATIONS[key] || 1450;
    actionStart = performance.now();
    onActionComplete = callback;
    mode = "action";
    startLoop();
  }

  function skipAction() {
    if (mode !== "action") return;
    finishAction();
  }

  function finishAction() {
    const cb = onActionComplete;
    onActionComplete = null;
    actionKey = null;
    mode = "idle";
    if (typeof cb === "function") cb();
  }

  function stop() {
    mode = "stopped";
    onActionComplete = null;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function startLoop() {
    if (rafId) return;
    startTime = performance.now();
    const tick = (now) => {
      if (mode === "stopped") {
        rafId = null;
        return;
      }
      render(now);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  // === 數學與基礎繪圖輔助 ===
  function lerp(a, b, t) {
    return a + (b - a) * Math.max(0, Math.min(1, t));
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function drawSkyGradient(topColor, botColor) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, topColor);
    g.addColorStop(1, botColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawStars(t, count = 22) {
    for (let i = 0; i < count; i++) {
      const sx = ((i * 97 + 31) % (W - 20)) + 10;
      const sy = ((i * 53 + 17) % 130) + 12;
      const alpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
      ctx.fillStyle = `rgba(231, 200, 115, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 4 === 0 ? 1.5 : 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMoon(x, y, r = 16) {
    ctx.save();
    const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.8);
    glow.addColorStop(0, "rgba(231, 200, 115, 0.22)");
    glow.addColorStop(1, "rgba(231, 200, 115, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0e1220";
    ctx.beginPath();
    ctx.arc(x + r * 0.38, y - r * 0.18, r * 0.86, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSnowflakes(t, count = 24) {
    ctx.fillStyle = "rgba(243, 237, 226, 0.45)";
    for (let i = 0; i < count; i++) {
      const x = ((i * 73 + t * (12 + (i % 4) * 4)) % W);
      const y = ((i * 41 + t * (22 + (i % 3) * 8)) % 192);
      ctx.beginPath();
      ctx.arc(x, y, i % 3 === 0 ? 1.6 : 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGround(y, topColor = "#121624", lineColor = GOLD_SOFT) {
    ctx.fillStyle = topColor;
    ctx.fillRect(0, y, W, H - y);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  /**
   * 底部劇院字幕條（不遮擋任何角色臉部）
   */
  function drawCaption(text, accent = GOLD) {
    if (!text) return;
    ctx.save();
    const barH = 26;
    const barY = H - barH;
    const g = ctx.createLinearGradient(0, barY - 12, 0, H);
    g.addColorStop(0, "rgba(8, 10, 16, 0)");
    g.addColorStop(0.45, "rgba(8, 10, 16, 0.85)");
    g.addColorStop(1, "rgba(8, 10, 16, 0.96)");
    ctx.fillStyle = g;
    ctx.fillRect(0, barY - 12, W, barH + 12);

    ctx.font = "700 12px 'Noto Sans TC', sans-serif";
    ctx.fillStyle = accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, H - 13);
    ctx.restore();
  }

  function drawImpactWord(x, y, word, color = CRIMSON, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.font = "900 20px 'Cinzel', 'Noto Serif TC', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "#090b12";
    ctx.lineWidth = 4;
    ctx.strokeText(word, 0, 0);
    ctx.fillStyle = color;
    ctx.fillText(word, 0, 0);
    ctx.restore();
  }

  function drawArchivalFrame(flashAlpha = 0) {
    if (flashAlpha > 0) {
      ctx.fillStyle = `rgba(224, 82, 82, ${flashAlpha.toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }
    // 暗角
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.65);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(4,5,9,0.42)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // 雙層鎏金細框與四角古典花邊
    ctx.strokeStyle = "rgba(231, 200, 115, 0.28)";
    ctx.lineWidth = 1;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.strokeStyle = "rgba(231, 200, 115, 0.14)";
    ctx.strokeRect(9, 9, W - 18, H - 18);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(9, 21); ctx.lineTo(21, 9);
    ctx.moveTo(W - 9, 21); ctx.lineTo(W - 21, 9);
    ctx.moveTo(9, H - 21); ctx.lineTo(21, H - 9);
    ctx.moveTo(W - 9, H - 21); ctx.lineTo(W - 21, H - 9);
    ctx.stroke();
  }

  function drawExplosion(x, y, radius, t) {
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.6);
    glow.addColorStop(0, "rgba(254, 240, 138, 0.9)");
    glow.addColorStop(0.45, "rgba(224, 82, 82, 0.55)");
    glow.addColorStop(1, "rgba(224, 82, 82, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.6, 0, Math.PI * 2);
    ctx.fill();

    const spikes = 12;
    ctx.fillStyle = t % 0.16 < 0.08 ? CRIMSON : "#f97316";
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? radius : radius * 0.45;
      const ang = (i * Math.PI) / spikes;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * 黑曜鎏金剪影人物（比例修長、帶金邊輪廓光與落地陰影）
   */
  function drawActor(x, y, opts = {}) {
    const {
      facing = 1,
      lean = 0,
      armL = -0.3,
      armR = 0.35,
      legStride = 0,
      scale = 1,
      rimColor = GOLD,
      hasFumes = false,
      prop = null, // "lighter" | "cigarette" | "clipboard" | "rifle" | "wrench"
      time = 0,
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // 接觸陰影
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 1, 14, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing, 1);
    ctx.rotate(lean);

    // 油氣揮發金線特效
    if (hasFumes) {
      ctx.save();
      ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        const wave = Math.sin(time * 5 + i * 2.1) * 4;
        ctx.beginPath();
        ctx.moveTo(i * 11, -38);
        ctx.quadraticCurveTo(i * 11 + wave, -56, i * 11 - wave, -76);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 雙腿（帶微膝蓋感）
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = INK_SIL;
    ctx.beginPath();
    ctx.moveTo(-4, -26);
    ctx.lineTo(-6 - legStride * 9, 0);
    ctx.moveTo(4, -26);
    ctx.lineTo(6 + legStride * 9, 0);
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.strokeStyle = rimColor;
    ctx.beginPath();
    ctx.moveTo(-5, -26);
    ctx.lineTo(-7 - legStride * 9, 0);
    ctx.moveTo(5, -26);
    ctx.lineTo(7 + legStride * 9, 0);
    ctx.stroke();

    // 軀幹（修身大衣／夾克剪影）
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, -52);
    ctx.lineTo(9, -52);
    ctx.lineTo(11, -24);
    ctx.lineTo(-11, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 大衣領口與下擺版畫細線
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-5, -52); ctx.lineTo(0, -43); ctx.lineTo(5, -52);
    ctx.moveTo(-9, -29); ctx.lineTo(9, -29);
    ctx.stroke();

    // 後手臂
    const lax = -7 + Math.sin(armL) * 19;
    const lay = -48 + Math.cos(armL) * 19;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK_SIL;
    ctx.beginPath();
    ctx.moveTo(-7, -48);
    ctx.lineTo(lax, lay);
    ctx.stroke();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = rimColor;
    ctx.stroke();

    // 前手臂
    const rax = 7 + Math.sin(armR) * 19;
    const ray = -48 + Math.cos(armR) * 19;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK_SIL;
    ctx.beginPath();
    ctx.moveTo(7, -48);
    ctx.lineTo(rax, ray);
    ctx.stroke();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = rimColor;
    ctx.stroke();

    // 道具
    if (prop === "lighter") {
      const glow = ctx.createRadialGradient(rax + 4, ray - 5, 1, rax + 4, ray - 5, 18);
      glow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
      glow.addColorStop(0.5, "rgba(249, 115, 22, 0.45)");
      glow.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(rax + 4, ray - 5, 18, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop === "rifle") {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rax - 4, ray + 2);
      ctx.lineTo(rax + 22, ray - 12);
      ctx.stroke();
    } else if (prop === "clipboard") {
      ctx.fillStyle = GOLD;
      ctx.fillRect(rax - 2, ray - 8, 9, 12);
    }

    // 頭部剪影
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -63, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * 黃金獵犬剪影（垂耳、翹尾、四足奔跑感、可叼著冒煙炸藥）
   */
  function drawRetriever(x, y, facing = 1, t = 0, running = false, hasDynamite = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 1, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing, 1);
    const stride = running ? Math.sin(t * 22) * 7 : 0;
    const tailWag = Math.sin(t * 14) * 5;

    ctx.fillStyle = "#1d1712";
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.4;

    // 搖動尾巴
    ctx.beginPath();
    ctx.moveTo(-16, -21);
    ctx.quadraticCurveTo(-26, -28 + tailWag, -24, -34 + tailWag);
    ctx.stroke();

    // 四條腿
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-12, -12); ctx.lineTo(-14 - stride, 0);
    ctx.moveTo(-7, -12); ctx.lineTo(-7 + stride * 0.7, 0);
    ctx.moveTo(9, -12); ctx.lineTo(10 + stride, 0);
    ctx.moveTo(14, -12); ctx.lineTo(13 - stride * 0.7, 0);
    ctx.stroke();

    // 身體
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-17, -25, 34, 15, 7);
    ctx.fill();
    ctx.stroke();

    // 頸部與頭吻
    ctx.beginPath();
    ctx.arc(17, -26, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 狗鼻子
    ctx.beginPath();
    ctx.roundRect(22, -27, 8, 5, 2.5);
    ctx.fill();
    ctx.stroke();
    // 垂耳
    ctx.fillStyle = "#2b2116";
    ctx.beginPath();
    ctx.ellipse(14, -24, 3.2, 6, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 叼著的炸藥棒＋火花
    if (hasDynamite) {
      ctx.fillStyle = CRIMSON;
      ctx.fillRect(24, -23, 17, 4.5);
      if (Math.sin(t * 28) > -0.3) {
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(43, -21, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawSedan(x, y, liftY = 0, withBricks = false) {
    const cy = y + liftY;
    if (withBricks) {
      ctx.fillStyle = "#2a2522";
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.2;
      [x + 28, x + 150].forEach((bx) => {
        ctx.fillRect(bx, y - 22, 26, 22);
        ctx.strokeRect(bx, y - 22, 26, 22);
        ctx.strokeRect(bx + 4, y - 17, 7, 12);
        ctx.strokeRect(bx + 15, y - 17, 7, 12);
      });
    }

    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, cy - 16);
    ctx.lineTo(x + 12, cy - 36);
    ctx.lineTo(x + 48, cy - 40);
    ctx.lineTo(x + 76, cy - 64);
    ctx.lineTo(x + 144, cy - 64);
    ctx.lineTo(x + 174, cy - 40);
    ctx.lineTo(x + 196, cy - 34);
    ctx.lineTo(x + 200, cy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 車窗剪影亮線
    ctx.fillStyle = "rgba(231, 200, 115, 0.12)";
    ctx.beginPath();
    ctx.moveTo(x + 56, cy - 40);
    ctx.lineTo(x + 78, cy - 59);
    ctx.lineTo(x + 140, cy - 59);
    ctx.lineTo(x + 165, cy - 40);
    ctx.closePath();
    ctx.fill();

    // 輪胎
    [x + 42, x + 160].forEach((wx) => {
      ctx.fillStyle = "#08090f";
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(wx, cy - 12, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(wx, cy - 12, 5, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  function drawPickupTruck(x, y, sinkY = 0) {
    const ty = y + sinkY;
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    // 車斗＋車頭
    ctx.beginPath();
    ctx.moveTo(x, ty - 14);
    ctx.lineTo(x, ty - 38);
    ctx.lineTo(x + 64, ty - 38);
    ctx.lineTo(x + 70, ty - 62);
    ctx.lineTo(x + 114, ty - 62);
    ctx.lineTo(x + 128, ty - 40);
    ctx.lineTo(x + 132, ty - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 車窗與車燈
    ctx.fillStyle = "rgba(231, 200, 115, 0.16)";
    ctx.fillRect(x + 74, ty - 57, 36, 17);
    ctx.fillStyle = GOLD;
    ctx.fillRect(x + 128, ty - 34, 4, 8);

    [x + 28, x + 104].forEach((wx) => {
      ctx.fillStyle = "#08090f";
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.arc(wx, ty - 12, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // === 各場景背景繪製 ===
  function drawGasStationBg(step2 = false, t = 0) {
    drawSkyGradient("#070912", "#13192b");
    drawStars(t, 18);
    drawMoon(475, 40, 14);

    // 頂棚與光錐
    ctx.fillStyle = "#181d2d";
    ctx.fillRect(0, 22, W, 18);
    ctx.fillStyle = INK_SIL;
    ctx.fillRect(46, 40, 10, 154);
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 1;
    ctx.strokeRect(46, 40, 10, 154);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(W, 40);
    ctx.stroke();

    const cone = ctx.createLinearGradient(0, 40, 0, 194);
    cone.addColorStop(0, "rgba(231, 200, 115, 0.12)");
    cone.addColorStop(1, "rgba(231, 200, 115, 0.01)");
    ctx.fillStyle = cone;
    ctx.fillRect(40, 40, W - 80, 154);

    drawGround(194, "#0d1019", GOLD_SOFT);

    if (!step2) {
      // 加油機
      ctx.fillStyle = INK_SIL;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(76, 92, 58, 102, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(231, 200, 115, 0.2)";
      ctx.fillRect(86, 104, 38, 20);
      ctx.fillStyle = GOLD;
      ctx.font = "bold 9px monospace";
      ctx.fillText("02:15", 91, 117);

      // 汽車（車尾朝左對著油槍）
      drawSedan(282, 194, 0, false);

      // 油管
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(134, 134);
      ctx.quadraticCurveTo(190, 188, 250, 150);
      ctx.stroke();
    } else {
      // 便利商店剪影與櫥窗光
      ctx.fillStyle = INK_SIL;
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.3;
      ctx.fillRect(40, 74, 165, 120);
      ctx.strokeRect(40, 74, 165, 120);
      ctx.fillStyle = "rgba(231, 200, 115, 0.14)";
      ctx.fillRect(58, 96, 76, 68);
      ctx.strokeRect(58, 96, 76, 68);
      ctx.fillStyle = GOLD;
      ctx.font = "bold 10px monospace";
      ctx.fillText("24H STORE", 66, 89);

      drawVendingMachine(396, 82, 0, t);
    }
  }

  function drawVendingMachine(x, y, tiltDeg = 0, t = 0) {
    ctx.save();
    ctx.translate(x, y + 112);
    ctx.rotate((tiltDeg * Math.PI) / 180);
    ctx.translate(-34, -112);

    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(0, 0, 68, 112, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(231, 200, 115, 0.14)";
    ctx.fillRect(9, 13, 50, 48);
    ctx.strokeRect(9, 13, 50, 48);

    // 飲料罐輪廓
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = r === 1 && c === 1 ? CRIMSON : GOLD_SOFT;
        ctx.fillRect(15 + c * 14, 20 + r * 18, 9, 13);
      }
    }

    if (Math.sin(t * 6) > 0) {
      ctx.fillStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(52, 74, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeRect(11, 86, 46, 15);
    ctx.restore();
  }

  function drawOfficeBg(windowBroken = false, t = 0) {
    drawSkyGradient("#070a14", "#151c30");
    drawStars(t, 16);

    // 遠景摩天大樓群
    [35, 110, 195, 290, 400, 470].forEach((bx, idx) => {
      const bh = 68 + (idx % 3) * 30;
      ctx.fillStyle = "#0e1322";
      ctx.fillRect(bx, H - bh, 52, bh);
      ctx.fillStyle = "rgba(231, 200, 115, 0.25)";
      for (let wy = H - bh + 10; wy < H - 15; wy += 12) {
        ctx.fillRect(bx + 10, wy, 5, 5);
        ctx.fillRect(bx + 28, wy, 5, 5);
      }
    });

    // 24 樓室內暗部與地板
    ctx.fillStyle = "rgba(12, 15, 25, 0.86)";
    ctx.fillRect(0, 0, 382, 194);
    drawGround(194, "#0d1019", GOLD_SOFT);

    // 落地窗框與玻璃反光
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(382, 14);
    ctx.lineTo(382, 194);
    ctx.stroke();

    if (!windowBroken) {
      ctx.fillStyle = "rgba(231, 200, 115, 0.12)";
      ctx.fillRect(383, 18, 10, 176);
      ctx.strokeStyle = "rgba(231, 200, 115, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(383, 18, 10, 176);
    }

    // 後排實習生剪影
    [76, 112, 148].forEach((ix, idx) => {
      drawActor(ix, 194, {
        facing: 1,
        scale: 0.72 + (idx % 2) * 0.04,
        rimColor: "rgba(231, 200, 115, 0.45)",
      });
    });
  }

  function drawBackyardBg(t = 0) {
    drawSkyGradient("#0b1224", "#1b2845");
    drawStars(t, 16);
    drawMoon(74, 44, 15);
    drawGround(194, "#0d131a", GOLD_SOFT);

    // 圍籬剪影
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 1;
    for (let x = 22; x < 230; x += 26) {
      ctx.fillRect(x, 150, 14, 44);
      ctx.strokeRect(x, 150, 14, 44);
    }
  }

  function drawSkyBg(t = 0, altitude = 4900) {
    drawSkyGradient(altitude > 4000 ? "#060914" : "#0e172c", "#1d2a4a");
    drawStars(t, 20);
    // 飄動雲層剪影
    ctx.fillStyle = "rgba(231, 200, 115, 0.09)";
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 155 - t * 34) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const cy = 48 + (i % 2) * 82;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 6, 18, 0, Math.PI * 2);
      ctx.arc(cx + 42, cy + 2, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLawnChairWithBalloons(x, y, count = 45, t = 0) {
    const showN = Math.min(count, 14);
    for (let i = 0; i < showN; i++) {
      const angle = ((i / showN) - 0.5) * 1.45;
      const dist = 48 + (i % 3) * 14;
      const bx = x + Math.sin(angle) * dist + Math.sin(t * 3 + i) * 2;
      const by = y - 62 - Math.cos(angle) * dist * 0.65;

      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y - 34);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.fillStyle = i % 3 === 0 ? "rgba(224, 82, 82, 0.38)" : "rgba(231, 200, 115, 0.2)";
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, count >= 40 ? 10.5 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 折疊椅剪影
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 42);
    ctx.lineTo(x - 12, y - 16);
    ctx.lineTo(x + 14, y - 16);
    ctx.moveTo(x - 12, y - 16);
    ctx.lineTo(x - 16, y);
    ctx.moveTo(x + 12, y - 16);
    ctx.lineTo(x + 16, y);
    ctx.stroke();
  }

  function drawLemonHomeBg() {
    drawSkyGradient("#110f18", "#1f1824");
    drawGround(194, "#0d0b12", GOLD_SOFT);

    // 檯燈光錐
    const lamp = ctx.createRadialGradient(355, 115, 6, 355, 150, 95);
    lamp.addColorStop(0, "rgba(231, 200, 115, 0.25)");
    lamp.addColorStop(1, "rgba(231, 200, 115, 0)");
    ctx.fillStyle = lamp;
    ctx.fillRect(250, 50, 210, 150);

    // 桌子、拍立得與檸檬
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.4;
    ctx.fillRect(295, 146, 130, 48);
    ctx.strokeRect(295, 146, 130, 48);
    ctx.fillRect(318, 122, 34, 24);
    ctx.strokeRect(318, 122, 34, 24);

    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.ellipse(384, 139, 11, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBankBg(t = 0) {
    drawSkyGradient("#0b0e18", "#161c2e");
    drawGround(194, "#0d1019", GOLD_SOFT);

    // 櫃檯
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 1.4;
    ctx.fillRect(330, 126, 165, 68);
    ctx.strokeRect(330, 126, 165, 68);
    ctx.strokeRect(330, 72, 165, 54);

    // 監視器與掃描紅光
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD;
    ctx.fillRect(356, 26, 36, 15);
    ctx.strokeRect(356, 26, 36, 15);
    if (Math.sin(t * 5) > 0) {
      ctx.fillStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(386, 33.5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    const scan = ctx.createLinearGradient(360, 41, 250, 194);
    scan.addColorStop(0, "rgba(224, 82, 82, 0.16)");
    scan.addColorStop(1, "rgba(224, 82, 82, 0)");
    ctx.fillStyle = scan;
    ctx.beginPath();
    ctx.moveTo(360, 41);
    ctx.lineTo(220, 194);
    ctx.lineTo(310, 194);
    ctx.closePath();
    ctx.fill();
  }

  function drawDesertBg(cracked = false, fallDeg = 0, t = 0) {
    drawSkyGradient("#18100c", "#2d1c12");
    drawStars(t, 12);

    // 烈日金環
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(92, 54, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = GOLD_GLOW;
    ctx.beginPath();
    ctx.arc(92, 54, 16, 0, Math.PI * 2);
    ctx.fill();

    // 遠景沙丘
    ctx.fillStyle = "#160f0b";
    ctx.beginPath();
    ctx.moveTo(0, 194);
    ctx.quadraticCurveTo(150, 150, 320, 194);
    ctx.lineTo(0, 194);
    ctx.fill();

    drawGround(194, "#120c09", GOLD_SOFT);

    // 8 公尺巨人柱仙人掌（含直條稜線）
    ctx.save();
    ctx.translate(390, 194);
    ctx.rotate((fallDeg * Math.PI) / 180);
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-15, -155, 30, 155, 13);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-6, -150); ctx.lineTo(-6, 0);
    ctx.moveTo(0, -153); ctx.lineTo(0, 0);
    ctx.moveTo(6, -150); ctx.lineTo(6, 0);
    ctx.stroke();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-46, -110, 31, 17, 8);
    ctx.roundRect(-46, -138, 17, 45, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(15, -95, 31, 17, 8);
    ctx.roundRect(29, -130, 17, 51, 8);
    ctx.fill();
    ctx.stroke();
    if (cracked) {
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14, -40);
      ctx.lineTo(4, -30);
      ctx.lineTo(-8, -20);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDrivewayBg(modeFlag = 0) {
    drawSkyGradient("#090c16", "#151a2a");
    drawGround(194, "#0d1018", GOLD_SOFT);

    // 車庫牆面剪影
    ctx.fillStyle = INK_SIL;
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 1.2;
    ctx.fillRect(24, 62, 105, 132);
    ctx.strokeRect(24, 62, 105, 132);

    const liftY = modeFlag === 1 ? -24 : 0;
    drawSedan(230, 194, liftY, modeFlag === 1);
  }

  function drawPostOfficeBg(atHome = false, t = 0) {
    drawSkyGradient("#090c16", "#161c2e");
    drawStars(t, 14);
    drawGround(194, "#0d1019", GOLD_SOFT);

    if (!atHome) {
      ctx.fillStyle = INK_SIL;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(356, 110, 46, 84, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = GOLD_SOFT;
      ctx.fillRect(364, 128, 30, 6);
    } else {
      ctx.fillStyle = INK_SIL;
      ctx.strokeStyle = GOLD_SOFT;
      ctx.fillRect(344, 126, 40, 28);
      ctx.strokeRect(344, 126, 40, 28);
      ctx.fillRect(360, 154, 8, 40);

      ctx.fillStyle = "#1b1f2c";
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 1.6;
      ctx.fillRect(256, 144, 28, 18);
      ctx.strokeRect(256, 144, 28, 18);
    }
  }

  function drawFrozenLakeBg(cracked = false, t = 0) {
    drawSkyGradient("#070b17", "#141f38");
    drawStars(t, 16);
    drawMoon(96, 46, 16);

    // 遠山與松林剪影
    ctx.fillStyle = "#0d1426";
    ctx.beginPath();
    ctx.moveTo(0, 194);
    ctx.lineTo(135, 108);
    ctx.lineTo(275, 194);
    ctx.lineTo(360, 142);
    ctx.lineTo(480, 194);
    ctx.closePath();
    ctx.fill();

    // 湖岸松樹剪影群
    ctx.fillStyle = "#080d1a";
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 0.8;
    [34, 52, 74, 240, 260, 282, 304].forEach((tx, idx) => {
      const th = 22 + (idx % 3) * 8;
      ctx.beginPath();
      ctx.moveTo(tx - 8, 194);
      ctx.lineTo(tx, 194 - th);
      ctx.lineTo(tx + 8, 194);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // 冰湖水面反光
    const iceG = ctx.createLinearGradient(0, 194, 0, H);
    iceG.addColorStop(0, cracked ? "#1b3358" : "#152542");
    iceG.addColorStop(1, "#090f1d");
    ctx.fillStyle = iceG;
    ctx.fillRect(0, 194, W, H - 194);
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 194);
    ctx.lineTo(W, 194);
    ctx.stroke();

    // 冰裂紋
    ctx.strokeStyle = cracked ? CRIMSON : "rgba(231, 200, 115, 0.22)";
    ctx.beginPath();
    ctx.moveTo(310, 194);
    ctx.lineTo(355, 212);
    ctx.lineTo(395, 204);
    ctx.stroke();

    drawSnowflakes(t, 22);
    drawPickupTruck(372, 194, cracked ? 24 : 0);
  }

  // === Idle 與 Action 主渲染分派 ===
  function render(now) {
    const t = (now - startTime) / 1000;
    ctx.clearRect(0, 0, W, H);

    if (mode === "action" && actionKey) {
      const elapsed = now - actionStart;
      const p = clamp01(elapsed / actionDuration);
      renderAction(actionKey, p, t);
      if (p >= 1) {
        finishAction();
      }
      return;
    }

    renderIdle(currentNodeId, t);
  }

  function getParamActorPos(hint) {
    const bg = (hint && hint.bg) || "courtyard";
    let rawX = hint && typeof hint.actorX === "number" ? hint.actorX : null;
    if (rawX !== null && rawX > 0 && rawX <= 1) {
      rawX = Math.round(rawX * W);
    }
    let x = rawX !== null ? Math.max(48, Math.min(W - 48, rawX)) : 235;
    let y = 194;
    if (bg === "storm") {
      x = rawX !== null ? x : 248;
      y = 136;
    } else if (bg === "cliff") {
      x = rawX !== null ? x : 176;
      y = 130;
    } else if (bg === "roof") {
      x = rawX !== null ? x : 222;
      y = 126;
    } else if (bg === "bridge") {
      y = 146;
    } else if (bg === "sky") {
      x = rawX !== null ? x : 236;
      y = 170;
    }
    return { bg, x, y };
  }

  function drawParametricBg(bgType, t) {
    drawSkyGradient("#070912", "#131726");
    drawStars(t, 20);
    if (bgType !== "sky" && bgType !== "cliff") {
      drawGround(194, "#0d1019", GOLD_SOFT);
    }

    if (bgType === "cliff") {
      // 懸崖平台 (x = 0..295, y = 130) + 右側海平線與木頭圍欄
      ctx.strokeStyle = "rgba(214, 178, 94, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(295, 194);
      ctx.lineTo(W, 194);
      ctx.stroke();

      ctx.fillStyle = "#0b0e18";
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 130);
      ctx.lineTo(295, 130);
      ctx.lineTo(325, H);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 木頭安全圍欄 (x = 16..205)
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(16, 104);
      ctx.lineTo(205, 104);
      ctx.moveTo(16, 117);
      ctx.lineTo(205, 117);
      [22, 68, 114, 160, 202].forEach((px) => {
        ctx.moveTo(px, 100);
        ctx.lineTo(px, 130);
      });
      ctx.stroke();
    } else if (bgType === "storm") {
      // 山峰與平坦山頂平台 (x = 185..315, y = 136)
      ctx.fillStyle = "#0b0e18";
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 194);
      ctx.lineTo(135, 194);
      ctx.lineTo(185, 136);
      ctx.lineTo(315, 136);
      ctx.lineTo(375, 194);
      ctx.lineTo(W, 194);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (Math.sin(t * 5.2) > 0.85) {
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(290, 18);
        ctx.lineTo(272, 62);
        ctx.lineTo(290, 66);
        ctx.lineTo(274, 118);
        ctx.stroke();
      }
    } else if (bgType === "river") {
      // 河岸大樹 (x = 96) + 右側水面 (y = 194，與地平線完全接齊)
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(96, 194);
      ctx.lineTo(96, 138);
      ctx.moveTo(96, 158);
      ctx.lineTo(80, 142);
      ctx.moveTo(96, 152);
      ctx.lineTo(112, 138);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(96, 118, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#0b111a";
      ctx.fill();
      ctx.stroke();

      const wg = ctx.createLinearGradient(0, 194, 0, H);
      wg.addColorStop(0, "#12243b");
      wg.addColorStop(1, "#080d17");
      ctx.fillStyle = wg;
      ctx.fillRect(260, 194, W - 260, H - 194);
      ctx.strokeStyle = GOLD_SOFT;
      ctx.beginPath();
      ctx.moveTo(260, 194);
      ctx.lineTo(W, 194);
      ctx.moveTo(260, 194);
      ctx.lineTo(260, H);
      ctx.stroke();
    } else if (bgType === "roof") {
      // 公寓外牆 + 斜屋頂 + 天窗
      ctx.fillStyle = "#0b0e18";
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.2;
      ctx.fillRect(70, 166, 360, H - 166);
      ctx.strokeRect(70, 166, 360, H - 166);

      ctx.fillStyle = "#0e121e";
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(70, 166);
      ctx.lineTo(250, 108);
      ctx.lineTo(430, 166);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 天窗框
      ctx.strokeStyle = GOLD_SOFT;
      ctx.beginPath();
      ctx.moveTo(148, 141);
      ctx.lineTo(188, 128);
      ctx.lineTo(188, 138);
      ctx.stroke();
    } else if (bgType === "bridge") {
      // 鐵橋橋面 (y = 146) + 欄杆 + 下方乾涸河床
      ctx.fillStyle = "#0e121e";
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.4;
      ctx.fillRect(0, 146, W, 12);
      ctx.strokeRect(0, 146, W, 12);
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 124);
      ctx.lineTo(W, 124);
      for (let rx = 24; rx < W; rx += 48) {
        ctx.moveTo(rx, 124);
        ctx.lineTo(rx, 146);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 218);
      ctx.lineTo(W, 218);
      ctx.stroke();
    } else if (bgType === "powerline") {
      // 右側電塔與斷落帶電弧電線
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(396, 194);
      ctx.lineTo(408, 54);
      ctx.lineTo(420, 194);
      ctx.moveTo(388, 74);
      ctx.lineTo(428, 74);
      ctx.stroke();
      ctx.strokeStyle = CRIMSON;
      ctx.beginPath();
      ctx.moveTo(388, 74);
      ctx.quadraticCurveTo(338, 142, 296, 192);
      ctx.stroke();
    } else if (bgType === "sky") {
      // 高空雲海 + 左側機艙地板與敞開機門
      drawSkyBg(t, 3200);
      ctx.fillStyle = "#0b0e18";
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.4;
      ctx.fillRect(0, 62, 298, 108);
      ctx.strokeRect(0, 62, 298, 108);
      ctx.strokeStyle = GOLD_SOFT;
      ctx.fillStyle = "rgba(18, 26, 44, 0.55)";
      ctx.fillRect(224, 74, 68, 96);
      ctx.strokeRect(224, 74, 68, 96);
    } else if (bgType === "highway") {
      // 黑曜石金線夜間公路／路肩（取代原本誤用的沙漠仙人掌）
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.1;
      // 遠處低矮護欄
      ctx.beginPath();
      ctx.moveTo(0, 178);
      ctx.lineTo(W, 178);
      for (let rx = 24; rx < W; rx += 54) {
        ctx.moveTo(rx, 178);
        ctx.lineTo(rx, 194);
      }
      ctx.stroke();

      // 兩側夜間路燈與柔和暖金色光錐
      [128, 412].forEach((lx) => {
        ctx.strokeStyle = GOLD_SOFT;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(lx, 194);
        ctx.lineTo(lx, 76);
        ctx.lineTo(lx + (lx < W / 2 ? 22 : -22), 76);
        ctx.stroke();

        const tipX = lx + (lx < W / 2 ? 22 : -22);
        const grad = ctx.createRadialGradient(tipX, 78, 2, tipX, 118, 86);
        grad.addColorStop(0, "rgba(231, 200, 115, 0.16)");
        grad.addColorStop(1, "rgba(231, 200, 115, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(tipX, 78);
        ctx.lineTo(tipX - 48, 194);
        ctx.lineTo(tipX + 48, 194);
        ctx.closePath();
        ctx.fill();
      });

      // 車道虛線
      ctx.strokeStyle = "rgba(231, 200, 115, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([18, 16]);
      ctx.beginPath();
      ctx.moveTo(0, 208);
      ctx.lineTo(W, 208);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (bgType === "ruins" || bgType === "workshop" || bgType === "corridor" || bgType === "table") {
      ctx.strokeStyle = GOLD_SOFT;
      ctx.lineWidth = 1.1;
      ctx.strokeRect(32, 52, 476, 142);
      if (bgType === "ruins") {
        // 頭頂厚重混凝土樓板 + 中央唯一承重柱
        ctx.fillStyle = "#111521";
        ctx.fillRect(80, 52, 380, 18);
        ctx.strokeRect(80, 52, 380, 18);
        ctx.fillStyle = GOLD_GLOW;
        ctx.fillRect(256, 70, 28, 124);
        ctx.strokeRect(256, 70, 28, 124);
      } else if (bgType === "table") {
        ctx.strokeStyle = GOLD;
        ctx.beginPath();
        ctx.moveTo(210, 152);
        ctx.lineTo(330, 152);
        ctx.moveTo(270, 152);
        ctx.lineTo(270, 194);
        ctx.stroke();
      }
    }
  }

  function drawCrowdSilhouettes(hint, baseY, t) {
    const count = hint && (hint.crowd || hint.crowdCount);
    if (!count || count <= 0) return;
    const bg = (hint && hint.bg) || "courtyard";

    ctx.save();
    if (bg === "cliff") {
      // 遊客全數站在左側木圍欄內 (x = 56, 98, 138)
      const xs = [56, 98, 138];
      for (let i = 0; i < Math.min(3, count); i++) {
        const bob = Math.sin(t * 2.1 + i * 1.3) * 1.0;
        ctx.globalAlpha = 0.78;
        drawActor(xs[i], 130 + bob, { facing: 1, scale: 0.86, time: t + i });
      }
      ctx.restore();
      return;
    }

    if (bg === "storm") {
      // 客戶站在左側山坡下方抬頭看 (y = 194)
      const xs = [54, 88, 120];
      for (let i = 0; i < Math.min(3, count); i++) {
        const bob = Math.sin(t * 2.1 + i * 1.3) * 1.0;
        ctx.globalAlpha = 0.76;
        drawActor(xs[i], 194 + bob, { facing: 1, scale: 0.86, time: t + i });
      }
      ctx.restore();
      return;
    }

    if (bg === "roof") {
      // 伴侶坐在右側斜屋瓦上舉杯 (x = 278, y = 132)
      const bob = Math.sin(t * 2.2) * 0.9;
      ctx.globalAlpha = 0.85;
      drawActor(278, 132 + bob, { facing: -1, armR: -1.1, scale: 0.9, time: t });
      ctx.restore();
      return;
    }

    if (bg === "sky") {
      // 學員與教練站在機艙地板左側 (y = 170)
      const xs = [132, 174];
      for (let i = 0; i < Math.min(2, count); i++) {
        const bob = Math.sin(t * 2.4 + i) * 0.8;
        ctx.globalAlpha = 0.82;
        drawActor(xs[i], 170 + bob, { facing: 1, scale: 0.88, time: t + i });
      }
      ctx.restore();
      return;
    }

    if (bg === "powerline" || bg === "highway") {
      // 後方車輛駕駛 / 計時友人皆站在左側安全處
      const xs = [72, 114, 150];
      for (let i = 0; i < Math.min(3, count); i++) {
        const bob = Math.sin(t * 2.2 + i * 1.2) * 1.0;
        ctx.globalAlpha = 0.76;
        drawActor(xs[i], 194 + bob, { facing: 1, scale: 0.86, time: t + i });
      }
      ctx.restore();
      return;
    }

    const leftPositions = [62, 92, 124, 152];
    const rightPositions = [466, 434, 404, 376];
    const total = Math.min(8, count);
    const leftCount = Math.ceil(total / 2);
    const rightCount = total - leftCount;

    for (let i = 0; i < leftCount; i++) {
      const px = leftPositions[i % leftPositions.length];
      const bob = Math.sin(t * 2.1 + i * 1.3) * 1.1;
      ctx.globalAlpha = 0.72;
      drawActor(px, baseY + bob, { facing: 1, scale: 0.86, time: t + i });
    }
    for (let i = 0; i < rightCount; i++) {
      const px = rightPositions[i % rightPositions.length];
      const bob = Math.sin(t * 2.3 + i * 1.7) * 1.1;
      ctx.globalAlpha = 0.72;
      drawActor(px, baseY + bob, { facing: -1, scale: 0.86, time: t + i });
    }
    ctx.restore();
  }

  function drawShooterSilhouette(x, baseY, facing, t) {
    const bob = Math.sin(t * 3.1) * 0.8;
    ctx.save();
    drawActor(x, baseY + bob, { facing, armR: -1.45, scale: 0.96, time: t });
    const dir = facing >= 0 ? 1 : -1;
    const gx = x + dir * 16;
    const gy = baseY - 38 + bob;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + dir * 28, gy);
    ctx.stroke();
    ctx.strokeStyle = "rgba(224, 82, 82, 0.36)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx + dir * 30, gy);
    ctx.lineTo(255, gy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawSceneProp(propType, baseY, t, actorX = 235) {
    if (!propType) return;
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.fillStyle = GOLD_GLOW;
    ctx.lineWidth = 1.3;

    if (propType === "potionTable") {
      ctx.fillRect(184, baseY - 22, 46, 22);
      ctx.strokeRect(184, baseY - 22, 46, 22);
      ctx.beginPath();
      ctx.moveTo(192, baseY - 25);
      ctx.lineTo(222, baseY - 25);
      ctx.stroke();
      ctx.strokeRect(204, baseY - 32, 8, 9);
    } else if (propType === "vest") {
      ctx.strokeRect(actorX - 9, baseY - 40, 18, 22);
    } else if (propType === "lightningRing") {
      ctx.beginPath();
      ctx.arc(actorX + 13, baseY - 62, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(actorX + 13, baseY - 52);
      ctx.lineTo(actorX + 13, baseY - 20);
      ctx.stroke();
    } else if (propType === "catfish") {
      const fx = 390 + Math.sin(t * 3) * 14;
      ctx.beginPath();
      ctx.ellipse(fx, baseY + 18, 30, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = CRIMSON;
      ctx.beginPath();
      ctx.moveTo(actorX + 11, baseY - 32);
      ctx.lineTo(fx - 26, baseY + 16);
      ctx.stroke();
    } else if (propType === "wine") {
      ctx.strokeRect(250, 110, 7, 14);
    } else if (propType === "carQueue") {
      ctx.fillRect(46, baseY - 26, 62, 22);
      ctx.strokeRect(46, baseY - 26, 62, 22);
      ctx.beginPath();
      ctx.arc(62, baseY, 6, 0, Math.PI * 2);
      ctx.arc(92, baseY, 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (propType === "tableGun") {
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(260, baseY - 44);
      ctx.lineTo(282, baseY - 44);
      ctx.lineTo(282, baseY - 36);
      ctx.stroke();
    } else if (propType === "anvilBomb") {
      ctx.fillRect(266, baseY - 30, 34, 30);
      ctx.strokeRect(266, baseY - 30, 34, 30);
      ctx.strokeStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(283, baseY - 38, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (propType === "bungeeCord") {
      ctx.strokeStyle = GOLD_SOFT;
      ctx.beginPath();
      ctx.moveTo(actorX, baseY);
      ctx.quadraticCurveTo(actorX + 20, baseY + 42, actorX + 40, baseY);
      ctx.stroke();
    } else if (propType === "vending") {
      ctx.fillRect(272, baseY - 78, 44, 78);
      ctx.strokeRect(272, baseY - 78, 44, 78);
      ctx.strokeRect(279, baseY - 68, 30, 34);
    } else if (propType === "phoneSelfie") {
      ctx.strokeRect(actorX + 18, baseY - 62, 9, 15);
      ctx.beginPath();
      ctx.moveTo(actorX + 7, baseY - 40);
      ctx.lineTo(actorX + 20, baseY - 54);
      ctx.stroke();
    } else if (propType === "crackingPillar") {
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(256, 120);
      ctx.lineTo(282, 134);
      ctx.lineTo(264, 150);
      ctx.stroke();
    } else if (propType === "rocketCar") {
      ctx.fillRect(190, baseY - 26, 94, 22);
      ctx.strokeRect(190, baseY - 26, 94, 22);
      ctx.strokeRect(216, baseY - 38, 42, 10);
      ctx.beginPath();
      ctx.arc(210, baseY, 7, 0, Math.PI * 2);
      ctx.arc(266, baseY, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAutoSceneObject(hint, baseY, t, actorX = 235) {
    const cap = (hint && hint.caption) || "";
    const bg = (hint && hint.bg) || "";
    if (!cap && !bg) return;

    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.fillStyle = GOLD_GLOW;
    ctx.lineWidth = 1.4;

    const drawCarSilhouette = (cx, cy, tilt = 0, withHood = true) => {
      ctx.save();
      ctx.translate(cx, cy);
      if (tilt) ctx.rotate(tilt);
      ctx.fillStyle = "#101420";
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(-48, -10);
      ctx.lineTo(-42, -26);
      ctx.lineTo(-22, -28);
      ctx.lineTo(-8, -42);
      ctx.lineTo(26, -42);
      ctx.lineTo(42, -26);
      ctx.lineTo(52, -22);
      ctx.lineTo(52, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (withHood) {
        ctx.strokeStyle = GOLD_SOFT;
        ctx.strokeRect(-4, -38, 26, 12);
      }
      ctx.fillStyle = "#090b12";
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.arc(-28, -8, 10, 0, Math.PI * 2);
      ctx.arc(30, -8, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(231, 200, 115, 0.7)";
      ctx.fillRect(48, -20, 4, 5);
      ctx.restore();
    };

    if (/ATM|提款機|貨卡/.test(cap)) {
      drawCarSilhouette(286, baseY, 0);
      ctx.strokeStyle = CRIMSON;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(338, baseY - 14);
      ctx.lineTo(392, baseY - 18);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#111624";
      ctx.strokeStyle = GOLD;
      ctx.fillRect(392, baseY - 46, 30, 46);
      ctx.strokeRect(392, baseY - 46, 30, 46);
      ctx.strokeRect(397, baseY - 38, 16, 12);
    } else if (/沙發/.test(cap)) {
      drawCarSilhouette(340, baseY, 0);
      ctx.fillStyle = "rgba(224, 82, 82, 0.16)";
      ctx.strokeStyle = CRIMSON;
      ctx.fillRect(318, baseY - 64, 56, 22);
      ctx.strokeRect(318, baseY - 64, 56, 22);
      ctx.strokeRect(314, baseY - 56, 8, 14);
      ctx.strokeRect(370, baseY - 56, 8, 14);
    } else if (/千斤頂|車底/.test(cap)) {
      drawCarSilhouette(336, baseY - 10, -0.06);
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(318, baseY);
      ctx.lineTo(328, baseY - 8);
      ctx.lineTo(318, baseY - 16);
      ctx.lineTo(308, baseY - 8);
      ctx.closePath();
      ctx.stroke();
    } else if (/沙灘|漲潮/.test(cap)) {
      drawCarSilhouette(344, baseY + 2, 0.02);
    } else if (/自助加油|油氣|油箱|後車廂|塑膠袋/.test(cap)) {
      drawCarSilhouette(362, baseY, 0);
      ctx.fillStyle = "#111624";
      ctx.strokeStyle = GOLD;
      ctx.fillRect(272, baseY - 64, 24, 64);
      ctx.strokeRect(272, baseY - 64, 24, 64);
      ctx.strokeRect(276, baseY - 56, 16, 18);
      ctx.strokeStyle = CRIMSON;
      ctx.beginPath();
      ctx.moveTo(296, baseY - 34);
      ctx.quadraticCurveTo(308, baseY - 18, 314, baseY - 26);
      ctx.stroke();
    } else if (/休旅車|斜坡|輪胎|車尾|車外蓋|吸塵器/.test(cap)) {
      drawCarSilhouette(356, baseY, /斜坡/.test(cap) ? 0.06 : 0);
      if (/吸塵器/.test(cap)) {
        ctx.strokeStyle = CRIMSON;
        ctx.strokeRect(276, baseY - 24, 28, 22);
        ctx.beginPath();
        ctx.moveTo(304, baseY - 14);
        ctx.quadraticCurveTo(320, baseY - 26, 326, baseY - 18);
        ctx.stroke();
      }
    } else if (/重機|機車|腳踏車/.test(cap)) {
      const mx = 342;
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.arc(mx - 22, baseY - 10, 10, 0, Math.PI * 2);
      ctx.arc(mx + 22, baseY - 10, 10, 0, Math.PI * 2);
      ctx.moveTo(mx - 22, baseY - 10);
      ctx.lineTo(mx - 4, baseY - 26);
      ctx.lineTo(mx + 16, baseY - 26);
      ctx.lineTo(mx + 22, baseY - 10);
      ctx.moveTo(mx + 16, baseY - 26);
      ctx.lineTo(mx + 12, baseY - 38);
      ctx.stroke();
    } else if (/小船|船艙|鋁船/.test(cap)) {
      const bx = 372;
      const by = 194 + Math.sin(t * 2.2) * 1.5;
      ctx.fillStyle = "#111624";
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(bx - 42, by - 10);
      ctx.lineTo(bx + 42, by - 10);
      ctx.lineTo(bx + 30, by + 4);
      ctx.lineTo(bx - 30, by + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = CRIMSON;
      ctx.strokeRect(bx - 22, by - 22, 18, 12);
      ctx.strokeRect(bx + 2, by - 26, 20, 16);
    } else if (/鐵軌|列車|快鐵|電氣化|車頂|觀光/.test(cap)) {
      const tx = 368;
      const ty = baseY;
      ctx.fillStyle = "#101420";
      ctx.strokeStyle = GOLD;
      ctx.fillRect(tx - 64, ty - 52, 128, 46);
      ctx.strokeRect(tx - 64, ty - 52, 128, 46);
      ctx.strokeStyle = GOLD_SOFT;
      [-48, -22, 4, 30].forEach((wx) => ctx.strokeRect(tx + wx, ty - 40, 18, 16));
      ctx.fillStyle = "rgba(231, 200, 115, 0.16)";
      ctx.beginPath();
      ctx.moveTo(tx - 64, ty - 24);
      ctx.lineTo(tx - 150, ty - 42);
      ctx.lineTo(tx - 150, ty - 4);
      ctx.closePath();
      ctx.fill();
    } else if (/雄獅|猛獸/.test(cap)) {
      ctx.strokeStyle = GOLD_SOFT;
      for (let fx = 284; fx <= 356; fx += 18) {
        ctx.beginPath();
        ctx.moveTo(fx, baseY);
        ctx.lineTo(fx, baseY - 58);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(278, baseY - 48);
      ctx.lineTo(364, baseY - 48);
      ctx.stroke();
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.arc(412, baseY - 26, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(406, baseY - 29, 2, 0, Math.PI * 2);
      ctx.arc(416, baseY - 29, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (/鱷魚|暗影/.test(cap)) {
      ctx.fillStyle = "#111624";
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(336, 194);
      ctx.lineTo(364, 188);
      ctx.lineTo(382, 182);
      ctx.lineTo(400, 188);
      ctx.lineTo(436, 194);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(386, 185, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (/響尾蛇|蛇/.test(cap)) {
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.arc(334, baseY - 6, 12, Math.PI, 0);
      ctx.arc(334, baseY - 14, 8, 0, Math.PI, true);
      ctx.stroke();
      ctx.fillStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(342, baseY - 20, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (/野牛/.test(cap)) {
      ctx.fillStyle = "#111624";
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(346, baseY - 12);
      ctx.lineTo(346, baseY - 42);
      ctx.quadraticCurveTo(366, baseY - 62, 404, baseY - 46);
      ctx.lineTo(412, baseY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      [-26, -14, 14, 24].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(380 + lx, baseY - 12);
        ctx.lineTo(380 + lx, baseY);
        ctx.stroke();
      });
    } else if (/熱氣球/.test(cap)) {
      const bx = 374;
      const by = 68 + Math.sin(t * 2) * 3;
      ctx.fillStyle = "#111624";
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.arc(bx, by, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeRect(bx - 8, by + 36, 16, 12);
      ctx.strokeStyle = CRIMSON;
      ctx.beginPath();
      ctx.moveTo(bx, by + 48);
      ctx.lineTo(actorX + 12, baseY - 26);
      ctx.stroke();
    } else if (/客機|停機坪/.test(cap)) {
      ctx.fillStyle = "#101420";
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.ellipse(418, baseY - 48, 36, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = GOLD_SOFT;
      ctx.beginPath();
      ctx.arc(418, baseY - 48, 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (/山火|水下|直升機/.test(cap)) {
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(340, 44);
      ctx.lineTo(424, 44);
      ctx.moveTo(382, 44);
      ctx.lineTo(382, 54);
      ctx.stroke();
      ctx.strokeRect(366, 54, 32, 16);
      ctx.strokeStyle = CRIMSON;
      ctx.strokeRect(368, 98, 28, 24);
      ctx.beginPath();
      ctx.moveTo(382, 70);
      ctx.lineTo(382, 98);
      ctx.stroke();
    } else if (/保險箱|床鋪/.test(cap)) {
      ctx.fillStyle = "#101420";
      ctx.strokeStyle = GOLD_SOFT;
      ctx.fillRect(298, baseY - 22, 96, 22);
      ctx.strokeRect(298, baseY - 22, 96, 22);
      ctx.strokeStyle = GOLD;
      ctx.fillRect(324, baseY - 60, 42, 38);
      ctx.strokeRect(324, baseY - 60, 42, 38);
      ctx.beginPath();
      ctx.arc(345, baseY - 41, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (/虎鉗|工作檯|圓筒|電鑽/.test(cap)) {
      ctx.strokeStyle = GOLD_SOFT;
      ctx.fillRect(288, baseY - 34, 98, 8);
      ctx.strokeRect(288, baseY - 34, 98, 8);
      ctx.strokeStyle = CRIMSON;
      ctx.fillRect(318, baseY - 52, 42, 16);
      ctx.strokeRect(318, baseY - 52, 42, 16);
    } else if (/割草機/.test(cap)) {
      ctx.fillStyle = "#101420";
      ctx.strokeStyle = GOLD;
      ctx.fillRect(312, baseY - 22, 54, 14);
      ctx.strokeRect(312, baseY - 22, 54, 14);
      ctx.beginPath();
      ctx.arc(320, baseY - 6, 6, 0, Math.PI * 2);
      ctx.arc(358, baseY - 6, 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (/碎木機|離心機|氣囊/.test(cap)) {
      ctx.fillStyle = "#101420";
      ctx.strokeStyle = GOLD;
      ctx.fillRect(312, baseY - 46, 56, 46);
      ctx.strokeRect(312, baseY - 46, 56, 46);
      ctx.strokeStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(340, baseY - 24, 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (/電梯/.test(cap)) {
      ctx.strokeStyle = GOLD;
      ctx.strokeRect(318, baseY - 86, 54, 86);
      ctx.fillStyle = "rgba(231, 200, 115, 0.12)";
      ctx.fillRect(322, baseY - 82, 46, 38);
    } else if (/煙囪|橡樹|樹冠/.test(cap)) {
      ctx.strokeStyle = GOLD;
      ctx.fillRect(328, baseY - 48, 36, 48);
      ctx.strokeRect(328, baseY - 48, 36, 48);
    } else if (/消波塊|防波堤/.test(cap)) {
      ctx.strokeStyle = GOLD;
      [310, 342, 374].forEach((tx) => {
        ctx.beginPath();
        ctx.moveTo(tx - 14, baseY);
        ctx.lineTo(tx, baseY - 24);
        ctx.lineTo(tx + 14, baseY);
        ctx.closePath();
        ctx.stroke();
      });
    } else if (/儲槽|閥門|人孔/.test(cap)) {
      ctx.fillStyle = "#101420";
      ctx.strokeStyle = GOLD;
      ctx.fillRect(320, baseY - 68, 66, 68);
      ctx.strokeRect(320, baseY - 68, 66, 68);
      ctx.strokeStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(353, baseY - 34, 10, 0, Math.PI * 2);
      ctx.stroke();
    } else if (/瓶|飲料/.test(cap)) {
      ctx.strokeStyle = GOLD;
      ctx.strokeRect(264, baseY - 64, 12, 22);
    } else if (/充氣池/.test(cap)) {
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.ellipse(372, 194, 34, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (/槍|靶場/.test(cap)) {
      ctx.strokeStyle = GOLD_SOFT;
      ctx.strokeRect(376, baseY - 64, 24, 48);
      ctx.strokeStyle = CRIMSON;
      ctx.beginPath();
      ctx.arc(388, baseY - 44, 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderSceneHintExtras(hint, baseY, t, actorX = 235) {
    if (!hint) return;
    if (hint.crowd || hint.crowdCount) {
      drawCrowdSilhouettes(hint, baseY, t);
    }
    if (hint.shooter) {
      drawShooterSilhouette(332, baseY, -1, t);
    }
    if (hint.prop) {
      drawSceneProp(hint.prop, baseY, t, actorX);
    } else {
      drawAutoSceneObject(hint, baseY, t, actorX);
    }
  }

  function renderIdle(nodeId, t) {
    const hasFumes = currentTags.includes("滿身油味");
    const bob = Math.sin(t * 2.8) * 1.2;

    if (nodeId === "gs_1") {
      drawGasStationBg(false, t);
      drawActor(245, 194 + bob, { facing: 1, armR: -0.7, hasFumes, time: t });
      drawCaption("凌晨兩點・自助加油島");
    } else if (nodeId === "gs_2") {
      drawGasStationBg(true, t);
      drawActor(275, 194 + bob, { facing: 1, hasFumes, time: t });
      drawCaption("系統對帳中・販賣機顯示故障");
    } else if (nodeId === "gw_1") {
      drawOfficeBg(false, t);
      drawActor(245, 194 + bob, { facing: 1 });
      drawCaption("24 樓景觀會議室・落地窗前");
    } else if (nodeId === "gw_2") {
      drawOfficeBg(false, t);
      drawActor(345, 194 + bob, { facing: 1 });
      drawCaption("玻璃完好無傷・後排實習生沒看清");
    } else if (nodeId === "lc_1") {
      drawBackyardBg(t);
      drawLawnChairWithBalloons(320, 194, 10, t);
      drawActor(320, 180 + bob, { facing: -1 });
      drawCaption("自家後院・準備綁上氣象氣球");
    } else if (nodeId === "lc_2") {
      drawSkyBg(t, 4900);
      const fy = 150 + Math.sin(t * 2.5) * 5;
      drawLawnChairWithBalloons(270, fy, 45, t);
      drawActor(270, fy - 12, { facing: 1, prop: "rifle" });
      drawCaption("高度 4,900 公尺・氣溫 -10°C");
    } else if (nodeId === "lc_3") {
      drawSkyBg(t, 80);
      drawGround(206, "#0d1019", GOLD_SOFT);
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 172); ctx.lineTo(W, 178);
      ctx.moveTo(0, 186); ctx.lineTo(W, 192);
      ctx.stroke();

      const fy = 122 + Math.sin(t * 4) * 4;
      drawLawnChairWithBalloons(270, fy, 12, t);
      drawActor(270, fy - 12, { facing: 1 });
      drawCaption("高度 80 公尺・下方高壓電線網");
    } else if (nodeId === "lb_1") {
      drawLemonHomeBg();
      drawActor(230, 194 + bob, { facing: 1, armR: -1.1 });
      drawCaption("拍立得試拍結果：一片空白");
    } else if (nodeId === "lb_2") {
      drawBankBg(t);
      drawActor(225, 194 + bob, { facing: 1 });
      drawCaption("銀行大廳・頭頂 4 台監視器");
    } else if (nodeId === "dc_1") {
      drawDesertBg(false, 0, t);
      drawActor(210, 194 + bob, { facing: 1, armR: -0.9, prop: "rifle" });
      drawCaption("亞利桑那沙漠・8 公尺巨人柱");
    } else if (nodeId === "dc_2") {
      drawDesertBg(true, 0, t);
      drawActor(210, 194 + bob, { facing: 1, armR: -0.9, prop: "rifle" });
      drawCaption("主幹出現 30 公分裂縫");
    } else if (nodeId === "cb_1") {
      drawDrivewayBg(0);
      drawActor(175, 194 + bob, { facing: 1 });
      drawCaption("自宅車道・車重 1,450 公斤");
    } else if (nodeId === "cb_2") {
      drawDrivewayBg(1);
      ctx.fillStyle = INK_SIL;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.4;
      ctx.fillRect(268, 182, 42, 11);
      ctx.strokeRect(268, 182, 42, 11);
      ctx.beginPath();
      ctx.arc(318, 187, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCaption("車底傳來空心磚微弱咯吱聲");
    } else if (nodeId === "pd_1") {
      drawPostOfficeBg(false, t);
      drawActor(230, 194 + bob, { facing: 1, armR: -0.9 });
      drawCaption("郵局門口・櫃檯排隊 6 人");
    } else if (nodeId === "pd_2") {
      drawPostOfficeBg(true, t);
      drawActor(225, 194 + bob, { facing: 1, armR: -0.8 });
      drawCaption("4 天後信箱・郵資不足退件");
    } else if (nodeId === "fl_1") {
      drawFrozenLakeBg(false, t);
      drawActor(205, 194 + bob, { facing: 1 });
      drawRetriever(275, 194, 1, t, false, false);
      drawCaption("結冰湖面 -8°C・黃金獵犬在旁等候");
    } else if (nodeId === "fl_2") {
      drawFrozenLakeBg(false, t);
      drawActor(195, 194 + bob, { facing: 1, armR: -1.3 });
      drawRetriever(305 + Math.sin(t * 14) * 5, 194, -1, t, true, true);
      drawCaption("黃金獵犬叼著冒煙炸藥全速奔回！", CRIMSON);
    } else if (currentSceneHint) {
      const pos = getParamActorPos(currentSceneHint);
      drawParametricBg(pos.bg, t);
      renderSceneHintExtras(currentSceneHint, pos.y, t, pos.x);
      drawActor(pos.x, pos.y + bob, { facing: 1, time: t });
      if (currentSceneHint.caption) {
        drawCaption(currentSceneHint.caption);
      }
    }

    drawArchivalFrame(0);
  }

  function renderAction(key, p, t) {
    const hasFumes = currentTags.includes("滿身油味");
    let shakeX = 0;
    let shakeY = 0;
    let flashAlpha = 0;

    // 撞擊或爆炸高潮段鏡頭震動
    const impactKeys = new Set([
      "gs_lighter",
      "gs_smoke_boom",
      "gs_vending_tilt",
      "gw_ram_fall",
      "dc_second_shot",
      "cb_pull_wrench",
      "pd_open_boom",
      "fl_dog_truck",
    ]);
    const actionType = currentActionHint ? currentActionHint.type : "";
    const isParamImpact = ["spark", "shoot", "blast", "crush", "rocket", "fall"].includes(actionType);
    if ((impactKeys.has(key) || (!ACTION_DURATIONS[key] && isParamImpact)) && p > 0.48 && p < 0.85) {
      const mag = (1 - (p - 0.48) / 0.37) * 5;
      shakeX = (Math.random() - 0.5) * mag * 2;
      shakeY = (Math.random() - 0.5) * mag * 2;
      if (p < 0.58) flashAlpha = 0.22;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    switch (key) {
      case "gs_lighter": {
        drawGasStationBg(false, t);
        const cx = lerp(245, 270, clamp01(p * 2.2));
        drawActor(cx, 194, {
          facing: 1,
          lean: lerp(0, 0.25, clamp01(p * 2)),
          armR: -1.2,
          prop: p < 0.55 ? "lighter" : null,
          time: t,
        });
        if (p < 0.55) {
          drawCaption("掏出打火機照亮油箱口…");
        } else {
          drawExplosion(294, 150, lerp(18, 66, (p - 0.55) / 0.45), t);
          drawImpactWord(294, 68, "FLASH IGNITION", CRIMSON);
          drawCaption("油氣瞬間閃燃！", CRIMSON);
        }
        break;
      }

      case "gs_shake_nozzle": {
        drawGasStationBg(false, t);
        const shake = Math.sin(p * Math.PI * 10) * 6;
        drawActor(245, 194, {
          facing: 1,
          armR: -1.1 + shake * 0.08,
          armL: -0.9 - shake * 0.08,
          hasFumes: p > 0.45,
          time: t,
        });
        if (p > 0.25) {
          ctx.fillStyle = GOLD;
          for (let i = 0; i < 6; i++) {
            const dx = 255 + Math.cos(i + p * 6) * 22;
            const dy = 148 + Math.sin(i * 2 + p * 8) * 18;
            ctx.beginPath();
            ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        drawCaption(p > 0.5 ? "汽油濺上袖口…獲得狀態 [滿身油味]" : "用力甩動卡住的油槍");
        break;
      }

      case "gs_call_clerk": {
        drawGasStationBg(false, t);
        const cx = lerp(245, 420, clamp01(p * 1.4));
        drawActor(cx, 194, { facing: 1, legStride: Math.sin(p * Math.PI * 8) * 0.5, time: t });
        drawCaption("放棄加滿，直接離開加油島", SAFE_GREEN);
        break;
      }

      case "gs_smoke_boom": {
        drawGasStationBg(true, t);
        drawActor(275, 194, { facing: 1, armR: -1.2, hasFumes: true, prop: "lighter", time: t });
        if (p < 0.45) {
          drawCaption("點燃香菸…");
        } else {
          drawExplosion(275, 152, lerp(20, 70, (p - 0.45) / 0.55), t);
          drawImpactWord(275, 66, "FLASHOVER", CRIMSON);
          drawCaption("衣物殘留油氣瞬間引爆！", CRIMSON);
        }
        break;
      }

      case "gs_smoke_kick": {
        drawGasStationBg(true, t);
        const clerkX = lerp(120, 225, clamp01(p * 1.6));
        drawActor(clerkX, 194, { facing: 1, armR: -1.4, rimColor: SAFE_GREEN });
        const playerX = p > 0.5 ? lerp(275, 345, (p - 0.5) * 2) : 275;
        drawActor(playerX, 194, { facing: -1 });
        drawCaption("店員衝出來制止並趕人出去", SAFE_GREEN);
        break;
      }

      case "gs_vending_tilt": {
        drawGasStationBg(true, t);
        // 蓋掉預設位置的販賣機以顯示傾斜
        ctx.fillStyle = "#0e1220";
        ctx.fillRect(340, 70, 120, 124);
        const tilt = p < 0.5 ? Math.sin(p * Math.PI * 6) * 7 : lerp(-8, -86, (p - 0.5) / 0.5);
        drawVendingMachine(396, 82, tilt, t);
        const cx = p < 0.55 ? 320 : lerp(320, 340, (p - 0.55) / 0.45);
        drawActor(cx, 194, {
          facing: 1,
          lean: p > 0.6 ? -0.35 : -0.15,
          armR: -1.2,
          hasFumes,
          time: t,
        });
        drawCaption(p > 0.55 ? "360 公斤機身越過重心傾倒！" : "用力搖晃自動販賣機…", p > 0.55 ? CRIMSON : GOLD);
        break;
      }

      case "gs_refund_form": {
        drawGasStationBg(true, t);
        const cx = lerp(275, 150, clamp01(p * 1.5));
        drawActor(cx, 194, { facing: -1, legStride: Math.sin(p * Math.PI * 6) * 0.4, hasFumes, time: t });
        drawCaption("認賠 US$1.50，改喝飲水機溫水", SAFE_GREEN);
        break;
      }

      case "gw_read_spec": {
        drawOfficeBg(false, t);
        drawActor(335, 194, { facing: 1, armR: -1.1, prop: "clipboard" });
        drawCaption("拿起訂書機輕敲玻璃兩下", SAFE_GREEN);
        break;
      }

      case "gw_ram_bounce": {
        drawOfficeBg(false, t);
        let cx = 245;
        let lean = 0;
        if (p < 0.45) {
          cx = lerp(210, 362, p / 0.45);
          lean = 0.25;
        } else {
          cx = lerp(362, 325, (p - 0.45) / 0.55);
          lean = lerp(0.25, 0, (p - 0.45) / 0.55);
        }
        drawActor(cx, 194, { facing: 1, lean, legStride: p < 0.45 ? Math.sin(p * 26) * 0.6 : 0 });
        if (p >= 0.42) drawImpactWord(340, 82, "BOUNCE!", GOLD);
        drawCaption(p >= 0.42 ? "玻璃紋絲不動把人彈了回來" : "助跑衝向 24 樓落地窗…");
        break;
      }

      case "gw_walk_away": {
        drawOfficeBg(false, t);
        const cx = lerp(345, 220, p);
        drawActor(cx, 194, { facing: -1, legStride: Math.sin(p * Math.PI * 8) * 0.5 });
        drawCaption("改叫實習生自己推推看", SAFE_GREEN);
        break;
      }

      case "gw_ram_fall": {
        const broken = p > 0.45;
        drawOfficeBg(broken, t);
        let cx = 280;
        let cy = 194;
        let lean = 0.25;
        if (p < 0.45) {
          cx = lerp(240, 372, p / 0.45);
        } else {
          const fp = (p - 0.45) / 0.55;
          cx = lerp(372, 475, fp);
          cy = lerp(194, 290, fp * fp);
          lean = lerp(0.3, 1.4, fp);
          ctx.save();
          ctx.translate(lerp(386, 490, fp), lerp(105, 220, fp * fp));
          ctx.rotate(fp * 0.9);
          ctx.strokeStyle = GOLD;
          ctx.lineWidth = 3;
          ctx.strokeRect(-7, -80, 14, 160);
          ctx.restore();
        }
        drawActor(cx, cy, { facing: 1, lean });
        if (broken) {
          drawImpactWord(420, 68, "FRAME OUT!", CRIMSON);
          drawCaption("玻璃沒破，但整片窗框連人脫落！", CRIMSON);
        } else {
          drawCaption("再次助跑示範衝撞…");
        }
        break;
      }

      case "lc_10_balloons": {
        drawBackyardBg(t);
        const lift = Math.sin(p * Math.PI) * 7;
        drawLawnChairWithBalloons(320, 194 - lift, 10, t);
        drawActor(320, 180 - lift, { facing: -1 });
        drawCaption("只離地 5 公分，改在後院喝啤酒", SAFE_GREEN);
        break;
      }

      case "lc_45_balloons": {
        drawBackyardBg(t);
        const lift = p > 0.45 ? lerp(0, 155, (p - 0.45) / 0.55) : 0;
        drawLawnChairWithBalloons(320, 194 - lift, 45, t);
        drawActor(320, 180 - lift, { facing: 1, prop: "rifle" });
        if (p > 0.42) {
          drawImpactWord(320, 56, "SNAP!", CRIMSON);
          drawCaption("安全繩斷裂！高速直衝平流層！", CRIMSON);
        } else {
          drawCaption("綁齊 45 顆氣象氣球…");
        }
        break;
      }

      case "lc_jato_car": {
        drawBackyardBg(t);
        const carX = lerp(40, 520, p * p);
        drawSedan(carX, 194, 0, false);
        ctx.fillStyle = CRIMSON;
        ctx.beginPath();
        ctx.moveTo(carX + 10, 142);
        ctx.lineTo(carX - 55 - Math.random() * 25, 148);
        ctx.lineTo(carX + 10, 154);
        ctx.fill();
        drawCaption("都市傳說：車頂綁上軍用火箭推進器！", "#a78bfa");
        break;
      }

      case "lc_shoot_balloons": {
        drawSkyBg(t, 3200);
        const fy = lerp(110, 175, p);
        drawLawnChairWithBalloons(270, fy, Math.round(lerp(45, 14, p)), t);
        drawActor(270, fy - 12, { facing: 1, armR: -2.2, prop: "rifle" });
        drawCaption("射破頭頂幾顆氣球開始緩慢下降");
        break;
      }

      case "lc_hold_balloons": {
        drawSkyBg(t, 6000);
        const fy = lerp(155, 65, p);
        drawLawnChairWithBalloons(270, fy, 45, t);
        drawActor(270, fy - 12, { facing: 1 });
        drawCaption("捨不得射破 US$400 氣球，持續飄入缺氧高空", CRIMSON);
        break;
      }

      case "lc_power_lines": {
        drawSkyBg(t, 60);
        drawGround(206, "#0d1019", GOLD_SOFT);
        ctx.strokeStyle = CRIMSON;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 172); ctx.lineTo(W, 178);
        ctx.moveTo(0, 186); ctx.lineTo(W, 192);
        ctx.stroke();

        const fy = lerp(110, 174, clamp01(p * 1.4));
        drawLawnChairWithBalloons(270, fy, 12, t);
        drawActor(270, fy - 12, { facing: 1 });
        drawCaption(p > 0.65 ? "纏上高壓電線奇蹟生還！" : "失速墜向電線網…", GOLD);
        break;
      }

      case "lb_rub_lemon": {
        drawLemonHomeBg();
        drawActor(230, 194, { facing: 1, armR: -1.6 + Math.sin(p * 18) * 0.3 });
        drawCaption("塗滿檸檬汁，準備出發前往銀行");
        break;
      }

      case "lb_cancel": {
        drawLemonHomeBg();
        drawActor(230, 194, { facing: 1, armR: -1.1 });
        drawCaption("洗掉重拍這才發現鏡頭拿反了", SAFE_GREEN);
        break;
      }

      case "lb_rob_smile": {
        drawBankBg(t);
        drawActor(255, 194, { facing: 1, armR: -0.9 });
        drawCaption("抬頭對著 4 台監視器露齒微笑…", GOLD);
        break;
      }

      case "lb_extra_lemon": {
        drawBankBg(t);
        drawActor(225, 194, { facing: 1, armR: -1.9, armL: -1.9 });
        drawCaption(p > 0.4 ? "檸檬酸流進眼睛痛到蹲地！" : "門口再補擠一次檸檬汁…", CRIMSON);
        break;
      }

      case "dc_shoot_cans": {
        drawDesertBg(false, 0, t);
        drawActor(170, 194, { facing: -1, armR: -1.2, prop: "rifle" });
        drawCaption("退到 30 公尺外射擊廢棄金屬路牌", SAFE_GREEN);
        break;
      }

      case "dc_first_shot": {
        drawDesertBg(p > 0.45, 0, t);
        drawActor(210, 194, { facing: 1, armR: -1.4, prop: "rifle" });
        if (p > 0.32 && p < 0.58) drawExplosion(285, 148, 20, t);
        drawCaption(p > 0.45 ? "主幹轟出 30 公分裂縫！" : "對準 1.5 公尺外仙人掌開槍…");
        break;
      }

      case "dc_walk_back": {
        drawDesertBg(true, 0, t);
        const cx = lerp(210, 95, p);
        drawActor(cx, 194, { facing: -1, legStride: Math.sin(p * Math.PI * 8) * 0.5 });
        drawCaption("覺得無聊，轉往空地試射", SAFE_GREEN);
        break;
      }

      case "dc_second_shot": {
        const fallDeg = p > 0.38 ? lerp(0, -84, (p - 0.38) / 0.62) : 0;
        drawDesertBg(true, fallDeg, t);
        drawActor(210, 194, { facing: 1, armR: -1.4, prop: "rifle" });
        if (p > 0.18 && p < 0.42) drawExplosion(285, 148, 22, t);
        if (p > 0.45) drawImpactWord(280, 68, "TIMBER!", CRIMSON);
        drawCaption(p > 0.45 ? "220 公斤巨人柱轟然倒下！" : "近距離補上第二槍…", p > 0.45 ? CRIMSON : GOLD);
        break;
      }

      case "cb_pay_shop": {
        drawDrivewayBg(0);
        drawActor(150, 194, { facing: -1 });
        drawCaption("拿鐵絲隨便綁回底盤撐一個月", SAFE_GREEN);
        break;
      }

      case "cb_buy_stands": {
        drawDrivewayBg(0);
        drawActor(175, 194, { facing: 1, armR: -1.0 });
        drawCaption("去五金行買一對 US$65 鋼製頂車架", SAFE_GREEN);
        break;
      }

      case "cb_use_bricks": {
        drawDrivewayBg(p > 0.45 ? 1 : 0);
        drawActor(175, 194, { facing: 1, armR: -1.2 });
        drawCaption("用牆角 4 塊免費空心磚撐高車身");
        break;
      }

      case "cb_crawl_out": {
        drawDrivewayBg(1);
        const cx = lerp(290, 130, p);
        drawActor(cx, 194, { facing: -1, legStride: Math.sin(p * Math.PI * 8) * 0.5 });
        drawCaption("聽到空心磚裂聲立刻爬出車底！", SAFE_GREEN);
        break;
      }

      case "cb_pull_wrench": {
        const collapsed = p > 0.52;
        drawDrivewayBg(collapsed ? 0 : 1);
        if (!collapsed) {
          ctx.fillStyle = INK_SIL;
          ctx.strokeStyle = GOLD;
          ctx.fillRect(268 + Math.sin(p * 30) * 3, 182, 42, 11);
          ctx.strokeRect(268 + Math.sin(p * 30) * 3, 182, 42, 11);
        } else {
          drawExplosion(260, 188, 18, t);
          drawExplosion(395, 188, 18, t);
          drawImpactWord(330, 68, "CRUSHED!", CRIMSON);
        }
        drawCaption(collapsed ? "空心磚受側向剪力同時粉碎！" : "抓住扳手全身猛力一拉…", collapsed ? CRIMSON : GOLD);
        break;
      }

      case "pd_queue": {
        drawPostOfficeBg(false, t);
        drawActor(175, 194, { facing: -1, legStride: Math.sin(p * Math.PI * 6) * 0.4 });
        drawCaption("拆開拔掉一顆電池減重再寄", SAFE_GREEN);
        break;
      }

      case "pd_underpay": {
        drawPostOfficeBg(false, t);
        const cx = lerp(230, 325, clamp01(p * 1.4));
        drawActor(cx, 194, { facing: 1, armR: -1.1 });
        drawCaption("隨便貼一張舊郵票直接丟進郵筒");
        break;
      }

      case "pd_notice": {
        drawPostOfficeBg(true, t);
        const cx = lerp(225, 150, clamp01(p * 1.5));
        drawActor(cx, 194, { facing: -1 });
        drawCaption("懶得現在拆，先塞進鞋櫃角落", SAFE_GREEN);
        break;
      }

      case "pd_open_boom": {
        drawPostOfficeBg(true, t);
        drawActor(225, 194, { facing: 1, armR: -0.9 });
        if (p < 0.45) {
          drawCaption("剛睡醒沒多想，直接撕開退回的信…");
        } else {
          drawExplosion(245, 148, lerp(20, 68, (p - 0.45) / 0.55), t);
          drawImpactWord(245, 66, "RETURNED!", CRIMSON);
          drawCaption("親手拆開自己寄出的炸彈！", CRIMSON);
        }
        break;
      }

      case "fl_drill": {
        drawFrozenLakeBg(false, t);
        drawActor(205, 194, { facing: 1, armR: -0.5 });
        drawRetriever(275, 194, 1, t, false, false);
        drawCaption("搬椅子曬太陽等旁邊釣客收工", SAFE_GREEN);
        break;
      }

      case "fl_throw": {
        drawFrozenLakeBg(false, t);
        drawActor(205, 194, { facing: 1, armR: -1.5 });
        const dogX = lerp(275, 435, p);
        drawRetriever(dogX, 194, 1, t, true, false);
        drawCaption(p > 0.5 ? "糟糕！忠誠的狗狗全速衝去撿了！" : "點燃炸藥朝遠處冰面丟出…");
        break;
      }

      case "fl_distract": {
        drawFrozenLakeBg(false, t);
        const cx = lerp(195, 75, p);
        drawActor(cx, 194, { facing: -1, legStride: Math.sin(p * 14) * 0.5 });
        drawRetriever(lerp(300, 480, p), 194, 1, t, true, false);
        drawCaption("甩出另一根樹枝成功轉移注意力！", SAFE_GREEN);
        break;
      }

      case "fl_dog_truck": {
        const boom = p > 0.55;
        drawFrozenLakeBg(boom, t);
        drawActor(195, 194, { facing: 1 });
        if (!boom) {
          drawRetriever(lerp(305, 415, p / 0.55), 194, 1, t, true, true);
          drawCaption("對狗狗大喊「放下！」，牠嚇到鑽進車底！", CRIMSON);
        } else {
          drawExplosion(425, 185, lerp(22, 66, (p - 0.55) / 0.45), t);
          drawImpactWord(425, 68, "SUNK!", "#a78bfa");
          drawCaption("冰層炸裂！全新卡車直接沉進湖底！", "#a78bfa");
        }
        break;
      }

      default: {
        const pos = getParamActorPos(currentSceneHint);
        const bg = pos.bg;
        const startX = pos.x;
        const baseY = pos.y;
        const aType = (currentActionHint && currentActionHint.type) || "safe";
        const caption = (currentActionHint && currentActionHint.caption) || "命運已定…";
        drawParametricBg(bg, t);

        renderSceneHintExtras(currentSceneHint, baseY, t, startX);
        if (aType === "prepare") {
          const ax = lerp(startX, startX + 22, clamp01(p * 1.2));
          drawActor(ax, baseY, { facing: 1, legStride: Math.sin(p * 10) * 0.35, armR: lerp(-0.2, -0.85, p), time: t });
          drawCaption(caption);
        } else if (aType === "climb") {
          const ax = lerp(startX, startX + 24, clamp01(p * 1.1));
          const ay = baseY - Math.sin(p * Math.PI) * 14;
          drawActor(ax, ay, { facing: 1, armR: -0.95, time: t });
          drawCaption(caption);
        } else if (aType === "brace") {
          const ax = lerp(startX, startX - 13, clamp01(p * 1.1));
          drawActor(ax, baseY, { facing: 1, lean: lerp(0, -0.18, p), armR: -1.05, time: t });
          drawCaption(caption);
        } else if (aType === "fall") {
          const ay = p < 0.45 ? baseY : lerp(baseY, 260, (p - 0.45) / 0.55);
          drawActor(lerp(startX, startX + 55, p), ay, { facing: 1, lean: p > 0.45 ? 0.8 : 0.1 });
          drawCaption(caption, p > 0.5 ? CRIMSON : GOLD);
        } else if (aType === "rocket") {
          const rx = lerp(180, 560, p * p);
          const ry = p > 0.5 ? lerp(180, 90, (p - 0.5) / 0.5) : 180;
          drawActor(rx, ry, { facing: 1, lean: 0.3 });
          if (p > 0.2) drawExplosion(rx - 26, ry - 12, 22 + Math.sin(t * 20) * 6, t);
          drawCaption(caption, p > 0.5 ? CRIMSON : GOLD);
        } else if (aType === "blast" || aType === "spark") {
          drawActor(startX, baseY, { facing: 1, armR: -1.1 });
          if (p > 0.5) {
            drawExplosion(startX + 33, baseY - 36, lerp(16, 62, (p - 0.5) / 0.5), t);
            drawCaption(caption, CRIMSON);
          } else {
            drawCaption(caption);
          }
        } else if (aType === "shoot" || aType === "crush" || aType === "pull") {
          drawActor(lerp(startX, aType === "pull" ? startX + 60 : startX + 15, p), baseY, { facing: 1, armR: -0.9 });
          if (p > 0.55) {
            drawImpactWord(startX + 40, baseY - 82, aType === "crush" ? "COLLAPSE!" : "IMPACT!", CRIMSON);
            drawCaption(caption, CRIMSON);
          } else {
            drawCaption(caption);
          }
        } else {
          drawActor(lerp(startX, startX - 65, clamp01(p * 1.4)), baseY, { facing: -1, legStride: Math.sin(p * 12) * 0.4 });
          drawCaption(caption, SAFE_GREEN);
        }
        break;
      }
    }

    ctx.restore();
    drawArchivalFrame(flashAlpha);
  }

  return {
    init,
    setIdle,
    playAction,
    skipAction,
    stop,
    ACTION_DURATIONS,
  };
})();
