// 劇情人物立繪：全部用 canvas 程式繪製（平塗＋墨線的木版畫風），不使用外部圖檔。
// 用法：drawStoryPortrait(canvas, id)，id = 'sp0'..'sp9'（各區人物）、'bs0'..'bs9'（各區首領）
(function () {
  const INK = '#241912';
  const SKIN = { light: '#f3d6b3', mid: '#e8c096', tan: '#d29e6e', old: '#ecc9a2' };

  // 每個角色的外觀參數
  const CAST = {
    sp0: { skin: 'tan', hair: 'short', hairC: '#1f1a17', hat: 'hachimaki', hatC: '#fbf4e4', hatC2: '#a82b24', outfit: 'happi', body: '#2b3f6b', collar: '#fbf4e4', beard: 'stubble', brows: 'kind', mouth: 'grin', prop: 'ladle' },
    bs0: { skin: 'mid', hair: 'short', hairC: '#1c1814', hat: 'cap', hatC: '#1f2a44', outfit: 'uniform', body: '#1f2a44', collar: '#c9973b', beard: 'mustache', brows: 'stern', mouth: 'flat', prop: 'ledger' },
    sp1: { skin: 'light', female: true, hair: 'bun', hairC: '#1b1512', pin: '#c9973b', outfit: 'kimono', body: '#6b2f4f', collar: '#fbf4e4', obi: '#c9973b', brows: 'kind', mouth: 'smile', prop: 'towel' },
    bs1: { skin: 'tan', hair: 'short', hairC: '#3a3430', hat: 'kasa', hatC: '#c8a25e', outfit: 'happi', body: '#5b4632', collar: '#2a2119', beard: 'full', beardC: '#8a8478', brows: 'stern', mouth: 'flat', prop: 'oar', wrinkles: true },
    sp2: { skin: 'old', hair: 'bald', hairC: '#b9b2a6', hat: 'tenugui', hatC: '#3b6e8f', outfit: 'apron', body: '#6e5338', collar: '#2a2119', beard: 'stubble', beardC: '#a8a196', brows: 'kind', mouth: 'smile', glasses: 'round', prop: 'hammer', wrinkles: true },
    bs2: { skin: 'tan', hair: 'wild', hairC: '#16110e', hat: 'hachimaki', hatC: '#a82b24', hatC2: '#a82b24', outfit: 'kimono', body: '#7a1f1a', collar: '#241912', beard: 'full', beardC: '#16110e', brows: 'angry', mouth: 'grin', patch: true, prop: 'flag' },
    sp3: { skin: 'light', female: true, hair: 'bun', hairC: '#120d0b', pin: '#a82b24', pin2: true, outfit: 'kimono', body: '#4a2f6e', collar: '#a82b24', obi: '#e0b64a', brows: 'calm', mouth: 'smile', prop: 'fan' },
    bs3: { skin: 'mid', hair: 'slick', hairC: '#16110e', outfit: 'haori', body: '#1d1a1f', collar: '#7d6a8e', beard: 'thin', brows: 'sly', mouth: 'smirk', prop: 'kiseru' },
    sp4: { skin: 'old', hair: 'short', hairC: '#9d978d', outfit: 'haori', body: '#5c4630', collar: '#2a2119', brows: 'kind', mouth: 'smile', glasses: 'round', prop: 'abacus', wrinkles: true },
    bs4: { skin: 'mid', hair: 'short', hairC: '#1c1814', hat: 'jingasa', hatC: '#2a2119', outfit: 'uniform', body: '#2f4a36', collar: '#c9973b', brows: 'stern', mouth: 'flat', glasses: 'square', prop: 'ledger' },
    sp5: { skin: 'tan', hair: 'short', hairC: '#3b2a1c', hat: 'knit', hatC: '#8e3329', outfit: 'coat', body: '#4a3b2c', collar: '#c9b79a', beard: 'full', beardC: '#4b3424', brows: 'kind', mouth: 'grin', prop: 'hammer' },
    bs5: { skin: 'mid', hair: 'short', hairC: '#ddd8cf', hat: 'hood', hatC: '#d9d4c8', outfit: 'coat', body: '#59646b', collar: '#efe9de', beard: 'full', beardC: '#efebe4', brows: 'stern', mouth: 'flat', prop: 'lantern', wrinkles: true },
    sp6: { skin: 'old', hair: 'short', hairC: '#a8a196', outfit: 'vest', body: '#4b3a2a', collar: '#fbf4e4', beard: 'mustache', beardC: '#b9b2a6', brows: 'calm', mouth: 'flat', glasses: 'monocle', prop: 'watch', wrinkles: true },
    bs6: { skin: 'light', hair: 'slick', hairC: '#1c1814', hat: 'bowler', hatC: '#1d1a1f', outfit: 'suit', body: '#55565c', collar: '#fbf4e4', tie: '#7a1f1a', brows: 'sly', mouth: 'smirk', glasses: 'square', prop: 'hourglass' },
    sp7: { skin: 'old', hair: 'bald', hairC: '#e6e1d8', outfit: 'happi', body: '#a82b24', collar: '#fbf4e4', crest: true, beard: 'walrus', beardC: '#efebe4', brows: 'kind', mouth: 'grin', prop: 'lantern', wrinkles: true },
    bs7: { skin: 'tan', hair: 'short', hairC: '#1c1814', hat: 'tenugui', hatC: '#3a3530', outfit: 'kimono', body: '#3a3833', collar: '#7d776c', beard: 'stubble', brows: 'stern', mouth: 'flat', prop: 'key' },
    sp8: { skin: 'light', female: true, hair: 'perm', hairC: '#1b1512', outfit: 'dress', body: '#7a1f2e', collar: '#7a1f2e', brows: 'sly', mouth: 'smile', prop: 'pearls', earring: true },
    bs8: { skin: 'mid', hair: 'slick', hairC: '#1c1814', hat: 'fedora', hatC: '#2b2622', hatC2: '#7a1f1a', outfit: 'suit', body: '#2f2c33', collar: '#fbf4e4', tie: '#c9973b', stripes: true, brows: 'sly', mouth: 'smirk', glasses: 'shades', prop: 'cigar' },
    sp9: { skin: 'light', hair: 'slick', hairC: '#bdb7ad', hat: 'tophat', hatC: '#141114', hatC2: '#7a1f1a', outfit: 'suit', body: '#16141a', collar: '#fbf4e4', tie: '#c9973b', beard: 'mustache', beardC: '#d8d3ca', brows: 'stern', mouth: 'flat', glasses: 'monocle', prop: 'coin', wrinkles: true }
  };
  CAST.bs9 = CAST.sp9;

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  function draw(cv, id) {
    const p = CAST[id];
    const c = cv.getContext('2d');
    const S = cv.width / 240;
    c.setTransform(S, 0, 0, S, 0, 0);
    c.clearRect(0, 0, 240, 300);
    if (!p) return false;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const skin = SKIN[p.skin] || SKIN.mid;
    const ink = (w = 3) => { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); };
    const fillInk = (col, w = 3) => { c.fillStyle = col; c.fill(); ink(w); };

    // ---- 後髮 ----
    if (p.hair === 'bun') {
      c.beginPath(); c.ellipse(120, 70, 38, 26, 0, 0, Math.PI * 2); fillInk(p.hairC);
      c.beginPath(); c.ellipse(120, 120, 56, 50, 0, Math.PI, Math.PI * 2); c.lineTo(176, 150); c.lineTo(64, 150); c.closePath(); fillInk(p.hairC);
    } else if (p.hair === 'perm') {
      c.beginPath();
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (0.95 + i / 12 * 1.1);
        const r = 62 + (i % 2) * 7;
        const x = 120 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 0.95;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.lineTo(178, 180); c.lineTo(62, 180); c.closePath(); fillInk(p.hairC);
    }

    // ---- 身體 ----
    c.beginPath();
    c.moveTo(14, 300);
    c.bezierCurveTo(16, 250, 40, 230, 92, 214);
    c.lineTo(148, 214);
    c.bezierCurveTo(200, 230, 224, 250, 226, 300);
    c.closePath();
    fillInk(p.body);
    if (p.stripes) {
      c.save(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1.4;
      for (let x = 0; x < 240; x += 9) { c.beginPath(); c.moveTo(x, 210); c.lineTo(x, 300); c.stroke(); }
      c.restore();
      c.beginPath(); c.moveTo(14, 300); c.bezierCurveTo(16, 250, 40, 230, 92, 214); c.lineTo(148, 214); c.bezierCurveTo(200, 230, 224, 250, 226, 300); ink();
    }
    // 肩膀暗面
    c.beginPath(); c.moveTo(16, 290); c.bezierCurveTo(20, 256, 36, 240, 60, 228); c.lineTo(66, 300); c.closePath();
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.fill();

    // 脖子
    c.beginPath(); c.moveTo(103, 176); c.lineTo(103, 222); c.lineTo(137, 222); c.lineTo(137, 176); c.closePath(); fillInk(skin, 2.6);
    c.beginPath(); c.moveTo(103, 190); c.quadraticCurveTo(120, 204, 137, 190); c.lineTo(137, 180); c.lineTo(103, 180); c.closePath();
    c.fillStyle = 'rgba(120,60,30,0.22)'; c.fill();

    // 領口
    const o = p.outfit;
    if (o === 'kimono' || o === 'happi' || o === 'haori' || o === 'apron' || o === 'coat') {
      // 左襟壓右襟
      c.beginPath(); c.moveTo(150, 212); c.lineTo(164, 216); c.lineTo(118, 300); c.lineTo(100, 300); c.closePath(); fillInk(p.collar, 2.6);
      c.beginPath(); c.moveTo(90, 212); c.lineTo(76, 216); c.lineTo(128, 300); c.lineTo(146, 300); c.closePath(); fillInk(p.collar, 2.6);
      c.beginPath(); c.moveTo(92, 214); c.lineTo(120, 262); c.lineTo(148, 214); c.closePath(); c.fillStyle = skin; c.fill(); ink(2.4);
      if (o === 'kimono' && p.obi) {
        c.beginPath(); c.rect(40, 284, 160, 16); fillInk(p.obi, 2.6);
      }
      if (o === 'haori') {
        c.beginPath(); c.moveTo(62, 226); c.lineTo(84, 300); c.moveTo(178, 226); c.lineTo(156, 300); ink(2.4);
        c.beginPath(); c.arc(84, 252, 4, 0, Math.PI * 2); c.moveTo(160, 252); c.arc(156, 252, 4, 0, Math.PI * 2); c.fillStyle = '#fbf4e4'; c.fill();
      }
      if (o === 'apron') {
        c.beginPath(); c.moveTo(70, 300); c.lineTo(76, 246); c.lineTo(164, 246); c.lineTo(170, 300); c.closePath(); fillInk('#6b4a2c', 2.6);
        c.beginPath(); c.moveTo(76, 246); c.lineTo(60, 222); c.moveTo(164, 246); c.lineTo(180, 222); ink(2.4);
      }
      if (o === 'coat') {
        c.beginPath(); c.moveTo(70, 220); c.quadraticCurveTo(120, 238, 170, 220); c.lineTo(166, 232); c.quadraticCurveTo(120, 252, 74, 232); c.closePath(); fillInk(p.collar, 2.4);
      }
      if (p.crest) {
        c.beginPath(); c.arc(64, 262, 13, 0, Math.PI * 2); fillInk('#fbf4e4', 2.2);
        c.fillStyle = '#a82b24'; c.font = '900 15px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('祭', 64, 263);
      }
    } else if (o === 'uniform') {
      c.beginPath(); c.moveTo(98, 212); c.lineTo(98, 228); c.lineTo(142, 228); c.lineTo(142, 212); c.closePath(); fillInk(p.body, 2.6);
      c.beginPath(); c.moveTo(98, 222); c.lineTo(142, 222); c.strokeStyle = p.collar; c.lineWidth = 2; c.stroke();
      [244, 266, 288].forEach(y => { c.beginPath(); c.arc(120, y, 4, 0, Math.PI * 2); fillInk(p.collar, 1.6); });
      c.beginPath(); c.moveTo(120, 228); c.lineTo(120, 300); ink(2);
    } else if (o === 'suit' || o === 'vest') {
      c.beginPath(); c.moveTo(96, 214); c.lineTo(120, 270); c.lineTo(144, 214); c.closePath(); fillInk(p.collar, 2.4);
      if (p.tie) { c.beginPath(); c.moveTo(114, 222); c.lineTo(126, 222); c.lineTo(129, 262); c.lineTo(120, 272); c.lineTo(111, 262); c.closePath(); fillInk(p.tie, 2); }
      else { c.beginPath(); c.moveTo(108, 218); c.lineTo(120, 226); c.lineTo(132, 218); c.lineTo(132, 230); c.lineTo(120, 224); c.lineTo(108, 230); c.closePath(); fillInk('#241912', 1.6); }
      // 翻領
      c.beginPath(); c.moveTo(92, 214); c.lineTo(80, 226); c.lineTo(104, 244); c.lineTo(118, 280); ink(2.4);
      c.beginPath(); c.moveTo(148, 214); c.lineTo(160, 226); c.lineTo(136, 244); c.lineTo(122, 280); ink(2.4);
      if (o === 'vest') { [252, 272, 292].forEach(y => { c.beginPath(); c.arc(132, y, 3, 0, Math.PI * 2); fillInk('#c9973b', 1.4); }); }
    } else if (o === 'dress') {
      c.beginPath(); c.moveTo(80, 220); c.quadraticCurveTo(120, 268, 160, 220); c.lineTo(160, 214); c.lineTo(80, 214); c.closePath(); c.fillStyle = skin; c.fill(); ink(2.4);
    }

    // ---- 頭 ----
    // 耳
    [[73, 1], [167, -1]].forEach(([x]) => { c.beginPath(); c.ellipse(x, 134, 9, 14, 0, 0, Math.PI * 2); fillInk(skin, 2.6); });
    c.beginPath(); c.ellipse(120, 128, 47, 56, 0, 0, Math.PI * 2); fillInk(skin);
    // 下巴陰影
    c.beginPath(); c.ellipse(120, 128, 47, 56, 0, 0.15 * Math.PI, 0.85 * Math.PI); c.quadraticCurveTo(120, 176, 165, 150); c.closePath();
    c.fillStyle = 'rgba(140,70,30,0.12)'; c.fill();

    // ---- 前髮 ----
    c.fillStyle = p.hairC;
    if (p.hair === 'short' || p.hair === 'wild') {
      c.beginPath();
      c.moveTo(72, 128); c.bezierCurveTo(66, 70, 100, 58, 122, 60); c.bezierCurveTo(152, 60, 176, 76, 168, 128);
      if (p.hair === 'wild') { c.lineTo(160, 96); c.lineTo(150, 108); c.lineTo(138, 88); c.lineTo(124, 104); c.lineTo(110, 86); c.lineTo(96, 104); c.lineTo(86, 92); c.lineTo(78, 114); }
      else { c.quadraticCurveTo(160, 92, 120, 88); c.quadraticCurveTo(82, 92, 72, 128); }
      c.closePath(); fillInk(p.hairC, 2.6);
    } else if (p.hair === 'slick') {
      c.beginPath(); c.moveTo(72, 124); c.bezierCurveTo(68, 70, 104, 60, 126, 62); c.bezierCurveTo(156, 64, 174, 82, 168, 124);
      c.quadraticCurveTo(162, 96, 140, 88); c.quadraticCurveTo(100, 82, 72, 124); c.closePath(); fillInk(p.hairC, 2.6);
      c.beginPath(); c.moveTo(96, 74); c.quadraticCurveTo(124, 68, 150, 82); c.moveTo(90, 86); c.quadraticCurveTo(120, 78, 156, 94);
      c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.6; c.stroke();
    } else if (p.hair === 'bald') {
      c.beginPath(); c.moveTo(72, 140); c.quadraticCurveTo(70, 112, 80, 100); c.lineTo(86, 136); c.closePath(); fillInk(p.hairC, 2.2);
      c.beginPath(); c.moveTo(168, 140); c.quadraticCurveTo(170, 112, 160, 100); c.lineTo(154, 136); c.closePath(); fillInk(p.hairC, 2.2);
      c.beginPath(); c.ellipse(104, 86, 10, 6, -0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    } else if (p.hair === 'bun') {
      c.beginPath(); c.moveTo(72, 132); c.bezierCurveTo(66, 74, 102, 64, 120, 66); c.bezierCurveTo(140, 64, 174, 74, 168, 132);
      c.quadraticCurveTo(160, 96, 122, 92); c.quadraticCurveTo(84, 96, 72, 132); c.closePath(); fillInk(p.hairC, 2.6);
      c.beginPath(); c.moveTo(120, 66); c.lineTo(120, 92); c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1.5; c.stroke();
      if (p.pin) {
        c.beginPath(); c.moveTo(150, 56); c.lineTo(178, 40); ink(3); c.beginPath(); c.moveTo(150, 56); c.lineTo(178, 40); c.strokeStyle = p.pin; c.lineWidth = 2; c.stroke();
        c.beginPath(); c.arc(181, 38, 6, 0, Math.PI * 2); fillInk(p.pin, 2);
        if (p.pin2) { c.beginPath(); c.arc(92, 56, 9, 0, Math.PI * 2); fillInk('#e6a1a8', 2); c.beginPath(); c.arc(92, 56, 3, 0, Math.PI * 2); c.fillStyle = '#c9973b'; c.fill(); }
      }
    } else if (p.hair === 'perm') {
      c.beginPath(); c.moveTo(70, 134);
      c.bezierCurveTo(60, 70, 110, 56, 132, 64); c.bezierCurveTo(160, 70, 176, 96, 170, 130);
      c.quadraticCurveTo(150, 92, 118, 96); c.quadraticCurveTo(108, 80, 92, 104); c.quadraticCurveTo(80, 110, 70, 134); c.closePath(); fillInk(p.hairC, 2.6);
      c.beginPath(); c.arc(140, 78, 10, Math.PI, Math.PI * 1.9); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1.6; c.stroke();
    }

    // ---- 臉 ----
    const ey = 132;
    // 眉
    c.strokeStyle = p.female ? '#2a1e18' : (p.beardC && p.wrinkles ? shade(p.beardC, 0.7) : INK);
    c.lineWidth = p.female ? 2.4 : 4;
    const brow = (x, dir) => {
      c.beginPath();
      if (p.brows === 'stern' || p.brows === 'angry') { c.moveTo(x - 12 * dir, ey - 16 - (p.brows === 'angry' ? 4 : 1)); c.lineTo(x + 10 * dir, ey - 10); }
      else if (p.brows === 'sly') { c.moveTo(x - 12 * dir, ey - 14); c.quadraticCurveTo(x, ey - 20, x + 11 * dir, ey - 13); }
      else if (p.brows === 'kind') { c.moveTo(x - 12 * dir, ey - 10); c.quadraticCurveTo(x, ey - 18, x + 11 * dir, ey - 15); }
      else { c.moveTo(x - 12 * dir, ey - 14); c.lineTo(x + 11 * dir, ey - 14); }
      c.stroke();
    };
    brow(100, -1); brow(140, 1);
    // 眼
    const eye = (x, side) => {
      if (p.patch && side > 0) return;
      if (p.mouth === 'grin' && p.brows === 'kind') {
        c.beginPath(); c.arc(x, ey + 2, 6, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        return;
      }
      if (p.brows === 'sly') { c.beginPath(); c.moveTo(x - 7, ey); c.quadraticCurveTo(x, ey - 4, x + 7, ey); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(x + 1, ey + 1, 2.6, 0, Math.PI * 2); c.fillStyle = INK; c.fill(); return; }
      c.beginPath(); c.ellipse(x, ey, 4.2, 5, 0, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
      c.beginPath(); c.arc(x + 1.4, ey - 1.6, 1.3, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
      if (p.female) { c.beginPath(); c.moveTo(x - 8 * side, ey - 3); c.quadraticCurveTo(x, ey - 9, x + 8 * side, ey - 4); c.lineTo(x + 11 * side, ey - 7); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); }
    };
    eye(102, -1); eye(138, 1);
    if (p.patch) {
      c.beginPath(); c.moveTo(70, 104); c.lineTo(166, 150); ink(2.6);
      c.beginPath(); c.ellipse(139, 133, 13, 11, 0.2, 0, Math.PI * 2); fillInk('#16110e', 2);
    }
    // 皺紋
    if (p.wrinkles) {
      c.strokeStyle = 'rgba(80,40,20,0.45)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(102, 104); c.quadraticCurveTo(120, 100, 138, 104); c.moveTo(106, 110); c.quadraticCurveTo(120, 107, 134, 110);
      c.moveTo(88, 136); c.lineTo(84, 140); c.moveTo(152, 136); c.lineTo(156, 140);
      c.moveTo(104, 156); c.quadraticCurveTo(100, 164, 104, 170); c.moveTo(136, 156); c.quadraticCurveTo(140, 164, 136, 170); c.stroke();
    }
    // 鼻
    c.beginPath(); c.moveTo(120, 140); c.quadraticCurveTo(114, 152, 118, 156); c.lineTo(124, 156); c.strokeStyle = 'rgba(70,35,20,0.7)'; c.lineWidth = 2.2; c.stroke();
    // 腮紅
    if (p.female || p.mouth === 'grin') {
      c.fillStyle = p.female ? 'rgba(220,90,90,0.25)' : 'rgba(200,80,60,0.18)';
      c.beginPath(); c.ellipse(94, 152, 9, 5, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(146, 152, 9, 5, 0, 0, Math.PI * 2); c.fill();
    }
    // 嘴
    const my = 168;
    c.lineWidth = 2.8; c.strokeStyle = INK;
    if (p.female) {
      c.beginPath(); c.moveTo(111, my - 1); c.quadraticCurveTo(120, my + 6, 129, my - 1); c.quadraticCurveTo(120, my - 3, 111, my - 1);
      c.fillStyle = '#b8282a'; c.fill(); c.lineWidth = 1.4; c.stroke();
    } else if (p.mouth === 'grin') {
      c.beginPath(); c.moveTo(106, my - 3); c.quadraticCurveTo(120, my + 10, 134, my - 3); c.closePath(); c.fillStyle = '#5a1d14'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(108, my - 2); c.lineTo(132, my - 2); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    } else if (p.mouth === 'smile') {
      c.beginPath(); c.moveTo(108, my - 2); c.quadraticCurveTo(120, my + 6, 132, my - 2); c.stroke();
    } else if (p.mouth === 'smirk') {
      c.beginPath(); c.moveTo(108, my); c.quadraticCurveTo(122, my + 3, 134, my - 5); c.stroke();
    } else {
      c.beginPath(); c.moveTo(109, my); c.lineTo(131, my); c.stroke();
    }

    // ---- 鬍子 ----
    const bc = p.beardC || p.hairC;
    if (p.beard === 'stubble') {
      c.fillStyle = 'rgba(40,30,25,0.22)';
      c.beginPath(); c.moveTo(78, 150); c.quadraticCurveTo(84, 184, 120, 186); c.quadraticCurveTo(156, 184, 162, 150); c.quadraticCurveTo(150, 176, 120, 178); c.quadraticCurveTo(90, 176, 78, 150); c.fill();
      if (p.beardC) { c.fillStyle = shade(p.beardC, 1) .replace('rgb', 'rgba').replace(')', ',0.35)'); c.fill(); }
    } else if (p.beard === 'full') {
      c.beginPath(); c.moveTo(74, 136); c.quadraticCurveTo(76, 196, 120, 204); c.quadraticCurveTo(164, 196, 166, 136);
      c.quadraticCurveTo(160, 160, 146, 160); c.quadraticCurveTo(120, 152, 94, 160); c.quadraticCurveTo(80, 160, 74, 136); c.closePath(); fillInk(bc, 2.6);
      c.beginPath(); c.moveTo(110, 172); c.quadraticCurveTo(120, 178, 130, 172); c.strokeStyle = shade(bc, 0.6); c.lineWidth = 2.4; c.stroke();
    } else if (p.beard === 'mustache' || p.beard === 'walrus') {
      const w = p.beard === 'walrus' ? 1.35 : 1;
      c.beginPath(); c.moveTo(120, 158); c.quadraticCurveTo(120 - 14 * w, 154, 120 - 22 * w, 166 + (w > 1 ? 6 : 0)); c.quadraticCurveTo(110, 164, 120, 162);
      c.quadraticCurveTo(130, 164, 120 + 22 * w, 166 + (w > 1 ? 6 : 0)); c.quadraticCurveTo(120 + 14 * w, 154, 120, 158); c.closePath(); fillInk(bc, 2);
    } else if (p.beard === 'thin') {
      c.beginPath(); c.moveTo(106, 162); c.quadraticCurveTo(112, 158, 118, 160); c.moveTo(122, 160); c.quadraticCurveTo(128, 158, 134, 162); ink(2.2);
      c.beginPath(); c.moveTo(120, 178); c.lineTo(120, 190); ink(2.2);
    }

    // ---- 眼鏡 ----
    if (p.glasses === 'round' || p.glasses === 'square') {
      c.lineWidth = 2.4; c.strokeStyle = p.glasses === 'round' ? '#7a5a2a' : INK;
      c.beginPath();
      if (p.glasses === 'round') { c.arc(102, ey, 11, 0, Math.PI * 2); c.moveTo(149, ey); c.arc(138, ey, 11, 0, Math.PI * 2); }
      else { c.rect(89, ey - 9, 26, 18); c.rect(125, ey - 9, 26, 18); }
      c.moveTo(113, ey - 2); c.lineTo(127, ey - 2); c.moveTo(89, ey - 2); c.lineTo(74, ey - 6); c.moveTo(151, ey - 2); c.lineTo(166, ey - 6); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill();
    } else if (p.glasses === 'monocle') {
      c.beginPath(); c.arc(139, ey + 1, 12, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#c9973b'; c.stroke();
      c.beginPath(); c.moveTo(150, ey + 6); c.quadraticCurveTo(162, 190, 150, 222); c.lineWidth = 1.4; c.stroke();
    } else if (p.glasses === 'shades') {
      c.beginPath(); c.moveTo(86, ey - 8); c.lineTo(116, ey - 8); c.quadraticCurveTo(114, ey + 10, 100, ey + 9); c.quadraticCurveTo(88, ey + 8, 86, ey - 8);
      c.moveTo(124, ey - 8); c.lineTo(154, ey - 8); c.quadraticCurveTo(152, ey + 8, 140, ey + 9); c.quadraticCurveTo(126, ey + 10, 124, ey - 8); fillInk('#141114', 2.2);
      c.beginPath(); c.moveTo(116, ey - 6); c.lineTo(124, ey - 6); c.moveTo(86, ey - 6); c.lineTo(74, ey - 8); c.moveTo(154, ey - 6); c.lineTo(166, ey - 8); ink(2.2);
    }
    if (p.earring) { c.beginPath(); c.arc(73, 152, 4.5, 0, Math.PI * 2); fillInk('#f3ede0', 1.4); c.beginPath(); c.arc(167, 152, 4.5, 0, Math.PI * 2); fillInk('#f3ede0', 1.4); }

    // ---- 帽子／頭巾 ----
    const h = p.hat;
    if (h === 'hachimaki') {
      c.beginPath(); c.moveTo(70, 104); c.quadraticCurveTo(120, 88, 170, 104); c.lineTo(170, 118); c.quadraticCurveTo(120, 102, 70, 118); c.closePath(); fillInk(p.hatC, 2.6);
      if (p.hatC2 && p.hatC2 !== p.hatC) { c.beginPath(); c.moveTo(72, 110); c.quadraticCurveTo(120, 94, 168, 110); c.strokeStyle = p.hatC2; c.lineWidth = 3; c.stroke(); }
      c.beginPath(); c.moveTo(164, 106); c.lineTo(188, 92); c.lineTo(184, 108); c.lineTo(192, 116); c.lineTo(166, 116); c.closePath(); fillInk(p.hatC, 2.2);
    } else if (h === 'tenugui') {
      c.beginPath(); c.moveTo(68, 116); c.bezierCurveTo(64, 62, 176, 62, 172, 116); c.quadraticCurveTo(120, 96, 68, 116); c.closePath(); fillInk(p.hatC, 2.6);
      c.fillStyle = 'rgba(255,255,255,0.5)';
      [[96, 86], [120, 78], [144, 86], [108, 100], [132, 100]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); });
      c.beginPath(); c.moveTo(70, 112); c.lineTo(56, 128); c.lineTo(66, 132); c.lineTo(76, 118); fillInk(p.hatC, 2.2);
    } else if (h === 'cap' || h === 'jingasa') {
      if (h === 'cap') {
        c.beginPath(); c.moveTo(70, 104); c.bezierCurveTo(70, 52, 170, 52, 170, 104); c.closePath(); fillInk(p.hatC, 2.8);
        c.beginPath(); c.rect(70, 96, 100, 12); fillInk(shade(p.hatC, 0.7), 2.4);
        c.beginPath(); c.moveTo(72, 108); c.quadraticCurveTo(120, 126, 168, 108); c.lineTo(162, 104); c.quadraticCurveTo(120, 114, 78, 104); c.closePath(); fillInk('#141114', 2.2);
        c.beginPath(); c.arc(120, 82, 7, 0, Math.PI * 2); fillInk('#c9973b', 2);
      } else {
        c.beginPath(); c.moveTo(48, 104); c.quadraticCurveTo(120, 30, 192, 104); c.quadraticCurveTo(120, 96, 48, 104); c.closePath(); fillInk(p.hatC, 2.8);
        c.beginPath(); c.arc(120, 70, 7, 0, Math.PI * 2); fillInk('#c9973b', 2);
        c.beginPath(); c.moveTo(74, 102); c.lineTo(80, 180); c.moveTo(166, 102); c.lineTo(160, 180); c.strokeStyle = '#7d1f1a'; c.lineWidth = 2; c.stroke();
      }
    } else if (h === 'kasa') {
      c.beginPath(); c.moveTo(30, 108); c.lineTo(120, 44); c.lineTo(210, 108); c.quadraticCurveTo(120, 100, 30, 108); c.closePath(); fillInk(p.hatC, 2.8);
      c.strokeStyle = 'rgba(80,50,20,0.45)'; c.lineWidth = 1.4;
      for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(120, 44); c.lineTo(30 + i * 30, 106); c.stroke(); }
      c.beginPath(); c.moveTo(78, 106); c.quadraticCurveTo(84, 170, 104, 188); c.moveTo(162, 106); c.quadraticCurveTo(156, 170, 136, 188); c.strokeStyle = '#5b4632'; c.lineWidth = 2; c.stroke();
    } else if (h === 'knit') {
      c.beginPath(); c.moveTo(70, 112); c.bezierCurveTo(66, 48, 174, 48, 170, 112); c.closePath(); fillInk(p.hatC, 2.6);
      c.beginPath(); c.rect(68, 100, 104, 16); fillInk(shade(p.hatC, 0.8), 2.4);
      c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 1.4;
      for (let x = 78; x < 168; x += 8) { c.beginPath(); c.moveTo(x, 102); c.lineTo(x, 114); c.stroke(); }
      c.beginPath(); c.arc(120, 54, 10, 0, Math.PI * 2); fillInk('#efe9de', 2.2);
    } else if (h === 'hood') {
      c.beginPath(); c.moveTo(58, 210); c.bezierCurveTo(40, 120, 70, 50, 120, 50); c.bezierCurveTo(170, 50, 200, 120, 182, 210);
      c.lineTo(166, 196); c.bezierCurveTo(176, 130, 160, 84, 120, 82); c.bezierCurveTo(80, 84, 64, 130, 74, 196); c.closePath(); fillInk(p.hatC, 2.8);
      c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(76, 92); c.quadraticCurveTo(120, 64, 164, 92); c.stroke();
    } else if (h === 'bowler' || h === 'fedora') {
      c.beginPath(); c.moveTo(58, 102); c.quadraticCurveTo(120, 86, 182, 102); c.quadraticCurveTo(186, 110, 176, 110); c.quadraticCurveTo(120, 98, 64, 110); c.quadraticCurveTo(54, 110, 58, 102); fillInk(p.hatC, 2.6);
      c.beginPath();
      if (h === 'bowler') { c.moveTo(78, 100); c.bezierCurveTo(74, 40, 166, 40, 162, 100); }
      else { c.moveTo(78, 100); c.lineTo(84, 56); c.quadraticCurveTo(110, 46, 120, 60); c.quadraticCurveTo(130, 46, 156, 56); c.lineTo(162, 100); }
      c.closePath(); fillInk(p.hatC, 2.6);
      c.beginPath(); c.rect(79, 86, 82, 10); fillInk(p.hatC2 || '#141114', 2);
    } else if (h === 'tophat') {
      c.beginPath(); c.moveTo(56, 100); c.quadraticCurveTo(120, 84, 184, 100); c.quadraticCurveTo(188, 108, 178, 108); c.quadraticCurveTo(120, 96, 62, 108); c.quadraticCurveTo(52, 108, 56, 100); fillInk(p.hatC, 2.6);
      c.beginPath(); c.moveTo(80, 98); c.lineTo(84, 26); c.quadraticCurveTo(120, 18, 156, 26); c.lineTo(160, 98); c.closePath(); fillInk(p.hatC, 2.6);
      c.beginPath(); c.rect(81, 80, 78, 12); fillInk(p.hatC2, 2);
      c.beginPath(); c.moveTo(96, 34); c.lineTo(94, 76); c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 3; c.stroke();
    }

    // ---- 手持小物（右下） ----
    const pr = p.prop;
    c.save();
    c.translate(178, 262);
    if (pr === 'fan') {
      c.rotate(-0.3);
      c.beginPath(); c.moveTo(0, 18); c.arc(0, 18, 46, -Math.PI * 0.85, -Math.PI * 0.15); c.closePath(); fillInk('#e0b64a', 2.6);
      c.strokeStyle = 'rgba(80,40,10,0.5)'; c.lineWidth = 1.2;
      for (let i = 1; i < 7; i++) { const a = -Math.PI * 0.85 + i * Math.PI * 0.7 / 7; c.beginPath(); c.moveTo(0, 18); c.lineTo(Math.cos(a) * 46, 18 + Math.sin(a) * 46); c.stroke(); }
      c.beginPath(); c.arc(-6, -6, 7, 0, Math.PI * 2); c.fillStyle = '#a82b24'; c.fill();
    } else if (pr === 'ledger') {
      c.rotate(0.12);
      c.beginPath(); c.rect(-26, -30, 46, 60); fillInk('#e9dcc0', 2.6);
      c.beginPath(); c.rect(-26, -30, 10, 60); fillInk('#7a1f1a', 2.2);
      c.fillStyle = INK; c.font = '900 14px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('帳', 3, -2);
    } else if (pr === 'oar') {
      c.rotate(0.5);
      c.beginPath(); c.rect(-4, -110, 8, 130); fillInk('#8a6a42', 2.4);
      c.beginPath(); c.ellipse(0, 24, 11, 26, 0, 0, Math.PI * 2); fillInk('#8a6a42', 2.4);
    } else if (pr === 'hammer') {
      c.rotate(-0.4);
      c.beginPath(); c.rect(-3.5, -30, 7, 52); fillInk('#a07a4a', 2.2);
      c.beginPath(); c.rect(-18, -42, 36, 14); fillInk('#6b6a6e', 2.4);
    } else if (pr === 'flag') {
      c.beginPath(); c.moveTo(0, 30); c.lineTo(0, -80); ink(4);
      c.beginPath(); c.moveTo(0, -80); c.lineTo(46, -72); c.lineTo(40, -52); c.lineTo(46, -32); c.lineTo(0, -40); c.closePath(); fillInk('#7a1f1a', 2.4);
      c.fillStyle = '#fbf4e4'; c.font = '900 16px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('水', 20, -58);
    } else if (pr === 'kiseru') {
      c.rotate(-0.25);
      c.translate(-40, -78);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, 6); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#7a1f1a'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(-40, 6); c.lineTo(-48, -4); c.lineTo(-54, 2); c.strokeStyle = '#c9973b'; c.lineWidth = 4; c.stroke();
      c.beginPath(); c.moveTo(-50, -10); c.quadraticCurveTo(-44, -24, -54, -36); c.strokeStyle = 'rgba(240,230,210,0.6)'; c.lineWidth = 2; c.stroke();
    } else if (pr === 'abacus') {
      c.rotate(0.1);
      c.beginPath(); c.rect(-30, -22, 52, 40); fillInk('#5a3c24', 2.6);
      c.beginPath(); c.moveTo(-30, -8); c.lineTo(22, -8); ink(2);
      for (let i = 0; i < 5; i++) { const x = -22 + i * 10; c.beginPath(); c.moveTo(x, -22); c.lineTo(x, 18); c.strokeStyle = '#2a1a10'; c.lineWidth = 1.2; c.stroke(); [-15, 0, 8].forEach(y => { c.beginPath(); c.ellipse(x, y, 4, 2.6, 0, 0, Math.PI * 2); fillInk('#c9973b', 1); }); }
    } else if (pr === 'lantern') {
      c.beginPath(); c.moveTo(0, -46); c.lineTo(0, -34); ink(2.4);
      c.beginPath(); c.ellipse(0, -8, 20, 28, 0, 0, Math.PI * 2); fillInk('#e6532f', 2.6);
      c.beginPath(); c.rect(-12, -38, 24, 6); fillInk(INK, 1); c.beginPath(); c.rect(-12, 18, 24, 6); fillInk(INK, 1);
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.2; [-18, -8, 2, 12].forEach(y => { c.beginPath(); c.moveTo(-19, y); c.lineTo(19, y); c.stroke(); });
      c.beginPath(); c.ellipse(0, -8, 26, 34, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,190,90,0.18)'; c.fill();
    } else if (pr === 'watch') {
      c.beginPath(); c.moveTo(-30, -50); c.quadraticCurveTo(-14, -20, 0, -16); c.strokeStyle = '#c9973b'; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); fillInk('#e0b64a', 2.6);
      c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); fillInk('#fbf4e4', 1.6);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -8); c.moveTo(0, 0); c.lineTo(6, 2); ink(1.8);
    } else if (pr === 'hourglass') {
      c.beginPath(); c.rect(-20, -36, 40, 6); fillInk('#6b4a2c', 2.2); c.beginPath(); c.rect(-20, 24, 40, 6); fillInk('#6b4a2c', 2.2);
      c.beginPath(); c.moveTo(-15, -30); c.lineTo(15, -30); c.lineTo(2, -3); c.lineTo(15, 24); c.lineTo(-15, 24); c.lineTo(-2, -3); c.closePath(); fillInk('rgba(220,235,240,0.75)', 2.2);
      c.beginPath(); c.moveTo(-9, -22); c.lineTo(9, -22); c.lineTo(1, -5); c.closePath(); c.moveTo(-12, 22); c.lineTo(12, 22); c.lineTo(0, 10); c.closePath(); c.fillStyle = '#e0b64a'; c.fill();
    } else if (pr === 'key') {
      c.rotate(0.6);
      c.beginPath(); c.arc(0, -26, 11, 0, Math.PI * 2); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#c9973b'; c.stroke();
      c.beginPath(); c.moveTo(0, -15); c.lineTo(0, 28); c.lineTo(10, 28); c.moveTo(0, 18); c.lineTo(8, 18); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#c9973b'; c.stroke();
    } else if (pr === 'cigar') {
      c.translate(-56, -92);
      c.beginPath(); c.rect(-30, -4, 30, 8); fillInk('#7a4a24', 2); c.beginPath(); c.rect(-34, -4, 5, 8); fillInk('#e6532f', 1.4);
      c.beginPath(); c.moveTo(-36, -8); c.quadraticCurveTo(-30, -22, -42, -36); c.strokeStyle = 'rgba(240,230,210,0.6)'; c.lineWidth = 2; c.stroke();
    } else if (pr === 'pearls') {
      c.translate(-58, -50);
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (0.12 + i / 12 * 0.76);
        c.beginPath(); c.arc(Math.cos(a) * 42, Math.sin(a) * 30 - 6, 4.2, 0, Math.PI * 2); fillInk('#f3ede0', 1.2);
      }
    } else if (pr === 'coin') {
      c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); fillInk('#e0b64a', 2.8);
      c.beginPath(); c.rect(-6, -6, 12, 12); fillInk('#7a5a1a', 2);
      c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.strokeStyle = 'rgba(120,80,20,0.6)'; c.lineWidth = 1.4; c.stroke();
    } else if (pr === 'ladle') {
      c.rotate(-0.5);
      c.beginPath(); c.moveTo(0, 30); c.lineTo(0, -40); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#b08a5a'; c.stroke();
      c.beginPath(); c.ellipse(0, -48, 16, 10, 0, 0, Math.PI * 2); fillInk('#9a9aa0', 2.4);
    } else if (pr === 'towel') {
      c.rotate(0.2);
      c.beginPath(); c.rect(-26, -14, 46, 28); fillInk('#fbf4e4', 2.4);
      c.beginPath(); c.moveTo(-26, -2); c.lineTo(20, -2); c.moveTo(-26, 6); c.lineTo(20, 6); c.strokeStyle = '#3b6e8f'; c.lineWidth = 2; c.stroke();
    }
    c.restore();
    return true;
  }

  window.drawStoryPortrait = draw;
  window.STORY_PORTRAIT_IDS = Object.keys(CAST);
})();
