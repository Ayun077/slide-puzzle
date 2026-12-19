// 劇情人物立繪：全部用 canvas 程式繪製（切り絵側臉剪影：紙卡＋色盤＋黑色人形），不使用外部圖檔。
// 用法：drawStoryPortrait(canvas, id)，id = 'sp0'..'sp9'（各區人物）、'bs0'..'bs9'（各區首領）
(function () {
  const BLK = '#17110d', PAPER = '#efe4cc', RED = '#c8402a', GOLD = '#e0b64a', BOSS_DISC = '#9a2f26';

  // 每個角色的外觀參數（各區人物：該區代表色的圓盤＋朱色點綴；首領：一律朱盤＋金色點綴）
  const CAST = {
    sp0: { disc: '#2b3f6b', hair: 'short', hat: 'hachimaki', outfit: 'happi', beard: 'stubble', brows: 'kind', mouth: 'grin', prop: 'ladle' },
    bs0: { hair: 'short', hat: 'cap', outfit: 'uniform', beard: 'mustache', brows: 'stern', prop: 'ledger' },
    sp1: { disc: '#7a2f4f', female: true, hair: 'bun', pin: true, outfit: 'kimono', brows: 'kind', prop: 'towel' },
    bs1: { hair: 'short', hat: 'kasa', outfit: 'happi', beard: 'full', pale: true, brows: 'stern', prop: 'oar', wrinkles: true },
    sp2: { disc: '#3b6e8f', hair: 'bald', hat: 'tenugui', outfit: 'apron', beard: 'stubble', brows: 'kind', glasses: 'round', prop: 'hammer', wrinkles: true },
    bs2: { hair: 'wild', hat: 'hachimaki', outfit: 'kimono', beard: 'full', brows: 'angry', mouth: 'grin', patch: true, prop: 'flag' },
    sp3: { disc: '#5a3a7e', female: true, hair: 'bun', pin: true, pin2: true, outfit: 'kimono', brows: 'calm', prop: 'fan' },
    bs3: { hair: 'slick', outfit: 'haori', beard: 'thin', brows: 'sly', prop: 'kiseru' },
    sp4: { disc: '#7a5a38', hair: 'short', outfit: 'haori', brows: 'kind', glasses: 'round', prop: 'abacus', wrinkles: true },
    bs4: { hair: 'short', hat: 'jingasa', outfit: 'uniform', brows: 'stern', glasses: 'square', prop: 'ledger' },
    sp5: { disc: '#3f6a5a', hair: 'short', hat: 'knit', outfit: 'coat', beard: 'full', brows: 'kind', mouth: 'grin', prop: 'hammer' },
    bs5: { hair: 'short', hat: 'hood', outfit: 'coat', beard: 'full', pale: true, brows: 'stern', prop: 'lantern', wrinkles: true },
    sp6: { disc: '#8a7430', hair: 'short', outfit: 'vest', beard: 'mustache', pale: true, brows: 'calm', glasses: 'monocle', prop: 'watch', wrinkles: true },
    bs6: { hair: 'slick', hat: 'bowler', outfit: 'suit', brows: 'sly', glasses: 'square', prop: 'hourglass' },
    sp7: { disc: '#5f6e34', hair: 'bald', outfit: 'happi', crest: true, beard: 'walrus', pale: true, brows: 'kind', mouth: 'grin', prop: 'lantern', wrinkles: true },
    bs7: { hair: 'short', hat: 'tenugui', outfit: 'kimono', beard: 'stubble', brows: 'stern', prop: 'key' },
    sp8: { disc: '#7a1f3e', acc: GOLD, female: true, hair: 'perm', outfit: 'dress', brows: 'sly', prop: 'pearls', earring: true },
    bs8: { hair: 'slick', hat: 'fedora', outfit: 'suit', brows: 'sly', glasses: 'shades', prop: 'cigar' },
    sp9: { disc: '#8a6a1f', acc: RED, hair: 'slick', hat: 'tophat', outfit: 'suit', beard: 'mustache', pale: true, brows: 'stern', glasses: 'monocle', prop: 'coin', wrinkles: true }
  };
  CAST.bs9 = CAST.sp9;
  // 常客（跟著主角跑的客人）
  Object.assign(CAST, {
    pt0: { disc: '#8a4a2a', hair: 'bald', hat: 'hachimaki', outfit: 'apron', beard: 'walrus', pale: true, brows: 'kind', mouth: 'grin', prop: 'bowl', wrinkles: true },
    pt1: { disc: '#3b7a8f', child: true, hat: 'school', outfit: 'school' },
    pt2: { disc: '#5f6e34', acc: GOLD, hair: 'slick', hat: 'fedora', outfit: 'haori', beard: 'stubble', brows: 'sly', prop: 'coin' },
    pt3: { disc: '#2f4a7a', female: true, hair: 'bun', hat: 'cap', outfit: 'uniform', brows: 'calm', prop: 'watch' },
    pt4: { disc: '#4f6470', female: true, hair: 'bun', hat: 'hachimaki', outfit: 'happi', brows: 'kind', prop: 'nails', wrinkles: true },
    pt5: { disc: '#443a63', acc: GOLD, hair: 'short', hat: 'knit', outfit: 'coat', beard: 'thin', brows: 'sly', glasses: 'shades', prop: 'wares' }
  });

  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // 側臉輪廓（面向左）
  function silhouette(c, p) {
    if (p.child) { // 小孩：頭大、臉圓、鼻子小、肩膀窄
      c.moveTo(84, 150);
      c.quadraticCurveTo(82, 162, 76, 170); c.quadraticCurveTo(74, 177, 83, 178);
      c.quadraticCurveTo(80, 184, 83, 188); c.quadraticCurveTo(80, 194, 85, 199);
      c.quadraticCurveTo(88, 216, 118, 216);
      c.quadraticCurveTo(122, 228, 116, 236);
      c.quadraticCurveTo(80, 246, 70, 300); c.lineTo(206, 300);
      c.quadraticCurveTo(204, 250, 164, 238);
      c.quadraticCurveTo(156, 228, 162, 212);
      c.bezierCurveTo(204, 190, 206, 110, 150, 98);
      c.bezierCurveTo(108, 92, 82, 118, 84, 150);
      c.closePath();
      return;
    }
    const fem = p.female, big = p.brows === 'stern' || p.brows === 'angry';
    c.moveTo(102, 84);
    c.quadraticCurveTo(92, 94, 92, 110);
    c.quadraticCurveTo(94, 117, 90, 124);
    if (fem) { c.quadraticCurveTo(84, 136, 80, 142); c.quadraticCurveTo(82, 148, 90, 148); }
    else if (p.brows === 'sly') { c.lineTo(70, 147); c.quadraticCurveTo(74, 152, 89, 150); }
    else if (p.brows === 'kind') { c.quadraticCurveTo(82, 130, 75, 141); c.quadraticCurveTo(73, 151, 89, 150); }
    else { c.lineTo(74, 144); c.quadraticCurveTo(76, 151, 89, 150); }
    c.quadraticCurveTo(83, 156, 85, 160); c.lineTo(91, 163);
    c.quadraticCurveTo(85, 168, 89, 174);
    if (big) c.quadraticCurveTo(82, 190, 96, 198); else if (fem) c.quadraticCurveTo(88, 184, 98, 188); else c.quadraticCurveTo(85, 187, 97, 193);
    c.quadraticCurveTo(110, 198, 122, 190);
    c.quadraticCurveTo(122, 212, 112, 224);
    c.quadraticCurveTo(64, 236, 30, 300); c.lineTo(232, 300);
    c.quadraticCurveTo(224, 246, 178, 228);
    c.quadraticCurveTo(162, 220, 164, 196);
    c.bezierCurveTo(188, 170, 190, 110, 170, 84);
    c.bezierCurveTo(154, 58, 116, 60, 102, 84);
    c.closePath();
  }

  function draw(cv, id, bare) {
    const p = CAST[id];
    const c = cv.getContext('2d');
    const S = cv.width / 240;
    c.setTransform(S, 0, 0, S, 0, 0);
    c.clearRect(0, 0, 240, 300);
    if (!p) return false;
    c.lineJoin = 'round'; c.lineCap = 'round';
    const boss = id[0] === 'b' && !p.disc ? true : id[0] === 'b';
    const DISC = boss && id !== 'bs9' ? BOSS_DISC : (p.disc || BOSS_DISC);
    const ACC = boss && id !== 'bs9' ? GOLD : (p.acc || RED);
    const fem = p.female;
    const fillP = (fn, col) => { c.beginPath(); fn(); c.fillStyle = col || BLK; c.fill(); };
    const cut = (fn, w, col) => { c.beginPath(); fn(); c.strokeStyle = col || PAPER; c.lineWidth = w || 2; c.stroke(); };
    // 小物：黑紙＋一圈紙色細邊，疊在身上也分得開
    const piece = (fn, col) => { c.beginPath(); fn(); c.fillStyle = col || BLK; c.fill(); c.strokeStyle = PAPER; c.lineWidth = 1.3; c.stroke(); };
    const label = (ch, x, y, size, col) => { c.fillStyle = col || PAPER; c.font = `900 ${size}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x, y); };

    // ---- 紙卡與色盤 ----
    if (!bare) { rrect(c, 4, 4, 232, 292, 5); c.fillStyle = PAPER; c.fill(); }
    c.save(); rrect(c, 4, 4, 232, 292, 5); c.clip();
    if (!bare) {
    c.beginPath(); c.arc(124, 138, 100, 0, Math.PI * 2); c.fillStyle = DISC; c.fill();
    c.beginPath(); c.arc(124, 138, 92, 0, Math.PI * 2); c.strokeStyle = 'rgba(239,228,204,.35)'; c.lineWidth = 1.2; c.stroke();
    }

    // ---- 後髮（會伸出頭形外的部分） ----
    if (p.hair === 'wild') {
      fillP(() => { c.moveTo(104, 84); [[98, 64], [114, 70], [116, 48], [132, 62], [144, 42], [154, 62], [174, 50], [172, 74], [194, 74], [184, 94], [202, 108], [186, 122], [198, 144], [180, 152], [186, 172], [168, 170], [150, 110]].forEach(q => c.lineTo(q[0], q[1])); c.closePath(); });
    } else if (p.hair === 'perm') {
      fillP(() => { [[108, 80, 12], [126, 66, 15], [150, 62, 17], [172, 78, 17], [186, 102, 17], [190, 130, 16], [184, 156, 16], [172, 178, 14]].forEach(q => { c.moveTo(q[0] + q[2], q[1]); c.arc(q[0], q[1], q[2], 0, Math.PI * 2); }); });
    } else if (p.hat === 'hood') {
      fillP(() => { c.moveTo(98, 82); c.bezierCurveTo(108, 36, 196, 36, 204, 112); c.bezierCurveTo(210, 170, 200, 210, 214, 244); c.lineTo(150, 236); c.lineTo(150, 100); c.closePath(); });
    }

    // ---- 人形 ----
    c.beginPath(); silhouette(c, p); c.fillStyle = BLK; c.fill();

    // ---- 臉：耳、眼、眉、皺紋 ----
    if (p.child) {
      fillP(() => c.ellipse(101, 166, 5, 8, 0, 0, Math.PI * 2), PAPER);
      cut(() => { c.moveTo(94, 148); c.quadraticCurveTo(101, 142, 109, 147); }, 2.2);
      fillP(() => { c.moveTo(84, 190); c.quadraticCurveTo(94, 192, 103, 186); c.quadraticCurveTo(100, 202, 86, 198); c.closePath(); }, PAPER);
      fillP(() => c.arc(114, 184, 6, 0, Math.PI * 2), RED);
      cut(() => { c.moveTo(146, 168); c.quadraticCurveTo(160, 162, 158, 178); c.quadraticCurveTo(154, 190, 147, 184); }, 2);
    }
    if (p.hat !== 'hood' && !p.child) cut(() => { c.moveTo(146, 132); c.quadraticCurveTo(158, 128, 156, 144); c.quadraticCurveTo(152, 154, 146, 150); }, 1.6);
    if (p.glasses !== 'shades' && !p.patch && !p.child) {
      if (p.brows === 'kind' && p.mouth === 'grin') cut(() => c.arc(107, 128, 8, Math.PI * 1.15, Math.PI * 1.85), 2);
      else if (p.brows === 'sly') cut(() => { c.moveTo(98, 125); c.lineTo(116, 123); }, 1.8);
      else fillP(() => { c.moveTo(98, 126); c.quadraticCurveTo(106, 119, 116, 124); c.quadraticCurveTo(107, 127, 98, 126); }, PAPER);
    }
    if (p.hat !== 'fedora' && p.hat !== 'kasa' && !p.child) {
      if (p.brows === 'stern') cut(() => { c.moveTo(96, 118); c.lineTo(118, 110); }, 2.6);
      else if (p.brows === 'angry') cut(() => { c.moveTo(96, 120); c.lineTo(119, 108); }, 3.2);
      else if (p.brows === 'kind') cut(() => { c.moveTo(96, 114); c.quadraticCurveTo(106, 106, 118, 112); }, 2);
      else cut(() => { c.moveTo(96, 114); c.quadraticCurveTo(106, 108, 118, 113); }, fem ? 1.2 : 2);
    }
    if (p.wrinkles) cut(() => { c.moveTo(121, 124); c.lineTo(129, 120); c.moveTo(121, 128); c.lineTo(129, 130); c.moveTo(104, 142); c.quadraticCurveTo(110, 150, 106, 160); }, 1);
    if (p.patch) {
      cut(() => { c.moveTo(94, 110); c.lineTo(180, 132); }, 1.8);
      c.beginPath(); c.ellipse(106, 124, 11, 9, 0.2, 0, Math.PI * 2); c.fillStyle = BLK; c.fill(); c.strokeStyle = PAPER; c.lineWidth = 1.6; c.stroke();
    }
    if (p.mouth === 'grin') fillP(() => { c.moveTo(90, 163); c.lineTo(108, 160); c.lineTo(104, 168); c.closePath(); }, PAPER);
    if (fem) fillP(() => { c.moveTo(86, 160); c.quadraticCurveTo(89, 163, 86, 167); c.lineTo(91, 163); c.closePath(); }, ACC);
    if (p.earring) fillP(() => c.arc(152, 160, 4, 0, Math.PI * 2), ACC);

    // ---- 髮（頭形內的鏤空線） ----
    if (!p.hat || p.hat === 'hachimaki') {
      if (p.hair === 'short') cut(() => { c.moveTo(106, 90); c.quadraticCurveTo(140, 94, 150, 122); }, 1.4);
      else if (p.hair === 'slick') cut(() => { c.moveTo(104, 88); c.quadraticCurveTo(150, 80, 178, 130); c.moveTo(110, 78); c.quadraticCurveTo(156, 70, 184, 116); c.moveTo(152, 124); c.quadraticCurveTo(170, 150, 166, 180); }, 1.2);
      else if (p.hair === 'bald') { cut(() => c.arc(140, 92, 22, Math.PI * 1.15, Math.PI * 1.55), 2); cut(() => { c.moveTo(160, 128); c.lineTo(176, 124); c.moveTo(162, 138); c.lineTo(180, 138); c.moveTo(160, 150); c.lineTo(176, 154); }, 1.4); }
      else if (p.hair === 'perm') cut(() => { [[128, 70], [152, 68], [172, 84], [182, 108], [184, 134], [176, 158]].forEach(q => { c.moveTo(q[0] + 7, q[1]); c.arc(q[0], q[1], 7, 0, Math.PI * 1.2); }); c.moveTo(104, 92); c.quadraticCurveTo(130, 92, 148, 120); }, 1.2);
    }
    if (p.hair === 'bun') {
      fillP(() => { c.moveTo(100, 88); c.bezierCurveTo(96, 50, 150, 34, 184, 62); c.bezierCurveTo(210, 90, 200, 150, 172, 166); c.bezierCurveTo(178, 130, 160, 96, 100, 88); c.closePath(); });
      fillP(() => c.ellipse(150, 44, 34, 20, -0.2, 0, Math.PI * 2));
      cut(() => { c.moveTo(108, 84); c.quadraticCurveTo(150, 70, 186, 96); }, 1.4);
      cut(() => { c.moveTo(124, 52); c.quadraticCurveTo(150, 40, 178, 52); }, 1.4);
      if (p.pin) { cut(() => { c.moveTo(176, 40); c.lineTo(214, 20); }, 2.6, GOLD); fillP(() => c.arc(216, 19, 6, 0, Math.PI * 2), ACC); }
      if (p.pin2) [0, 1, 2].forEach(i => { cut(() => { c.moveTo(112 + i * 5, 66); c.lineTo(110 + i * 5, 84 + i * 3); }, 1.2, GOLD); fillP(() => c.arc(110 + i * 5, 86 + i * 3, 2.4, 0, Math.PI * 2), ACC); });
    }

    // ---- 衣領 ----
    const o = p.outfit;
    if (o === 'suit' || o === 'vest') {
      fillP(() => { c.moveTo(114, 222); c.lineTo(96, 250); c.lineTo(108, 300); c.lineTo(88, 300); c.lineTo(84, 244); c.closePath(); }, PAPER);
      if (o === 'suit') fillP(() => { c.moveTo(98, 250); c.lineTo(106, 300); c.lineTo(94, 300); c.closePath(); }, ACC);
      else { fillP(() => { c.moveTo(94, 244); c.lineTo(104, 250); c.lineTo(94, 258); c.lineTo(100, 251); c.closePath(); }, BLK); [268, 284].forEach(y => fillP(() => c.arc(99, y, 2.4, 0, Math.PI * 2), ACC)); }
      cut(() => { c.moveTo(150, 224); c.lineTo(120, 262); c.lineTo(126, 300); }, 1.8);
    } else if (o === 'uniform') {
      c.lineCap = 'butt'; cut(() => { c.moveTo(114, 221); c.quadraticCurveTo(140, 222, 167, 213); }, 6, ACC); c.lineCap = 'round';
      cut(() => { c.moveTo(112, 226); c.quadraticCurveTo(98, 258, 96, 300); }, 1.6);
      [[104, 246], [100, 266], [98, 286]].forEach(q => fillP(() => c.arc(q[0], q[1], 3.2, 0, Math.PI * 2), ACC));
      cut(() => { c.moveTo(180, 234); c.lineTo(212, 250); }, 5, ACC);
    } else if (o === 'school') { // 書包：背帶與背後露出的一角
      piece(() => { c.moveTo(178, 240); c.lineTo(214, 236); c.quadraticCurveTo(224, 238, 224, 250); c.lineTo(226, 300); c.lineTo(186, 300); c.closePath(); }, ACC);
      cut(() => { c.moveTo(188, 262); c.lineTo(225, 260); }, 2, BLK);
      cut(() => { c.moveTo(150, 238); c.quadraticCurveTo(128, 262, 126, 300); }, 10, ACC);
      cut(() => { c.moveTo(116, 236); c.quadraticCurveTo(104, 262, 102, 300); }, 2);
    } else if (o === 'dress') {
      cut(() => { c.moveTo(114, 226); c.quadraticCurveTo(112, 262, 150, 276); c.quadraticCurveTo(176, 262, 180, 232); }, 1.6);
    } else {
      cut(() => { c.moveTo(118, 220); c.quadraticCurveTo(96, 250, 92, 300); }, o === 'coat' ? 9 : 5);
      cut(() => { c.moveTo(166, 222); c.quadraticCurveTo(128, 246, 108, 300); }, 2);
      if (fem) cut(() => { c.moveTo(172, 226); c.quadraticCurveTo(140, 250, 124, 300); }, 1.2);
      if (o === 'haori') { cut(() => { c.moveTo(196, 240); c.quadraticCurveTo(170, 262, 160, 300); }, 1.4); fillP(() => c.arc(118, 270, 3.4, 0, Math.PI * 2), ACC); }
      if (o === 'apron') cut(() => { c.moveTo(196, 240); c.lineTo(150, 272); c.lineTo(60, 276); }, 1.6);
      if (p.crest) { piece(() => c.arc(180, 266, 14, 0, Math.PI * 2), PAPER); label('祭', 180, 267, 16, ACC); }
    }

    // ---- 鬍子 ----
    const beardCol = p.pale ? PAPER : BLK;
    if (p.beard === 'stubble') { c.fillStyle = PAPER; const r = rng(5); for (let i = 0; i < 40; i++) c.fillRect(96 + r() * 26, 172 + r() * 20, 1.2, 1.2); }
    else if (p.beard === 'mustache') piece(() => { c.moveTo(93, 150); c.quadraticCurveTo(80, 148, 71, 158); c.quadraticCurveTo(82, 161, 93, 156); c.closePath(); }, beardCol);
    else if (p.beard === 'walrus') piece(() => { c.moveTo(94, 149); c.quadraticCurveTo(78, 150, 76, 172); c.quadraticCurveTo(88, 168, 96, 157); c.closePath(); }, beardCol);
    else if (p.beard === 'full') {
      piece(() => { c.moveTo(90, 165); c.quadraticCurveTo(79, 174, 81, 192); c.lineTo(83, 216); c.lineTo(93, 207); c.lineTo(99, 226); c.lineTo(109, 211); c.lineTo(119, 221); c.lineTo(126, 203); c.quadraticCurveTo(137, 190, 134, 170); c.quadraticCurveTo(112, 177, 90, 165); c.closePath(); }, beardCol);
      piece(() => { c.moveTo(93, 150); c.quadraticCurveTo(80, 149, 73, 160); c.quadraticCurveTo(84, 162, 94, 157); c.closePath(); }, beardCol);
      cut(() => { c.moveTo(92, 180); c.lineTo(94, 204); c.moveTo(103, 182); c.lineTo(102, 212); c.moveTo(114, 182); c.lineTo(112, 206); c.moveTo(124, 180); c.lineTo(121, 200); }, 1, p.pale ? BLK : PAPER);
    } else if (p.beard === 'thin') {
      fillP(() => { c.moveTo(90, 186); c.lineTo(82, 208); c.lineTo(102, 194); c.closePath(); });
      c.beginPath(); c.moveTo(88, 152); c.quadraticCurveTo(76, 152, 68, 160); c.strokeStyle = BLK; c.lineWidth = 2.2; c.stroke();
    }

    // ---- 眼鏡 ----
    if (p.glasses === 'round') cut(() => { c.arc(106, 124, 10, 0, Math.PI * 2); c.moveTo(116, 122); c.lineTo(148, 130); }, 1.6);
    else if (p.glasses === 'square') cut(() => { c.rect(94, 115, 24, 17); c.moveTo(118, 121); c.lineTo(148, 130); }, 1.6);
    else if (p.glasses === 'monocle') { cut(() => c.arc(106, 124, 10, 0, Math.PI * 2), 2.4, ACC); cut(() => { c.moveTo(108, 134); c.quadraticCurveTo(128, 190, 110, 238); }, 1); }
    else if (p.glasses === 'shades') cut(() => { c.moveTo(92, 118); c.lineTo(122, 118); c.lineTo(118, 132); c.quadraticCurveTo(102, 136, 94, 128); c.closePath(); c.moveTo(122, 120); c.lineTo(150, 128); }, 1.6);

    // ---- 帽子／頭巾 ----
    const h = p.hat;
    const band = (fn, w) => { c.lineCap = 'butt'; cut(fn, w, ACC); c.lineCap = 'round'; };
    if (h === 'hachimaki') {
      cut(() => { c.moveTo(100, 100); c.quadraticCurveTo(132, 86, 178, 104); }, 9);
      cut(() => { c.moveTo(102, 100); c.quadraticCurveTo(132, 87, 177, 104); }, 3, ACC);
      fillP(() => { c.moveTo(176, 98); c.lineTo(210, 82); c.lineTo(204, 102); c.lineTo(214, 118); c.lineTo(178, 110); c.closePath(); }, PAPER);
    } else if (h === 'tenugui') {
      c.save(); c.beginPath(); silhouette(c, p); c.clip(); c.fillStyle = PAPER;
      [[116, 78], [134, 70], [152, 72], [168, 82], [126, 88], [144, 84], [162, 94], [176, 100]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], 2.2, 0, Math.PI * 2); c.fill(); });
      c.restore();
      cut(() => { c.moveTo(98, 99); c.quadraticCurveTo(136, 96, 182, 112); }, 2.2);
      fillP(() => { c.moveTo(180, 106); c.lineTo(204, 110); c.lineTo(198, 128); c.lineTo(180, 118); c.closePath(); }, PAPER);
    } else if (h === 'cap') {
      fillP(() => { c.moveTo(94, 94); c.lineTo(96, 60); c.quadraticCurveTo(140, 44, 186, 60); c.lineTo(186, 98); c.closePath(); });
      fillP(() => { c.moveTo(98, 88); c.lineTo(60, 102); c.quadraticCurveTo(58, 110, 70, 108); c.lineTo(100, 100); c.closePath(); });
      band(() => { c.moveTo(95, 90); c.quadraticCurveTo(140, 84, 186, 92); }, 6);
      fillP(() => c.arc(108, 72, 5.5, 0, Math.PI * 2), ACC);
    } else if (h === 'school') { // 小學生的黃帽子
      piece(() => { c.moveTo(86, 132); c.bezierCurveTo(82, 62, 190, 58, 192, 134); c.quadraticCurveTo(140, 116, 86, 132); c.closePath(); }, GOLD);
      piece(() => { c.moveTo(94, 124); c.quadraticCurveTo(58, 130, 50, 148); c.quadraticCurveTo(72, 144, 96, 136); c.closePath(); }, GOLD);
      cut(() => { c.moveTo(138, 76); c.lineTo(140, 120); }, 1.6, BLK);
    } else if (h === 'jingasa') {
      fillP(() => { c.moveTo(38, 106); c.lineTo(134, 52); c.lineTo(216, 100); c.quadraticCurveTo(132, 90, 38, 106); c.closePath(); });
      fillP(() => c.arc(134, 52, 6, 0, Math.PI * 2), ACC);
      cut(() => { c.moveTo(60, 98); c.quadraticCurveTo(132, 84, 200, 94); }, 1.2);
      cut(() => { c.moveTo(126, 98); c.quadraticCurveTo(124, 150, 106, 192); }, 1.4, ACC);
    } else if (h === 'kasa') {
      fillP(() => { c.moveTo(26, 114); c.lineTo(130, 38); c.lineTo(224, 110); c.quadraticCurveTo(130, 96, 26, 114); c.closePath(); });
      cut(() => { [[52, 106], [82, 100], [112, 98], [146, 98], [178, 102], [204, 106]].forEach(q => { c.moveTo(130, 42); c.lineTo(q[0], q[1]); }); }, 1);
      cut(() => { c.moveTo(128, 100); c.quadraticCurveTo(128, 150, 110, 192); }, 1.2);
    } else if (h === 'knit') {
      fillP(() => { c.moveTo(92, 104); c.bezierCurveTo(90, 46, 186, 42, 190, 108); c.closePath(); });
      band(() => { c.moveTo(92, 100); c.quadraticCurveTo(140, 92, 190, 106); }, 9);
      cut(() => { for (let i = 0; i < 9; i++) { const x = 100 + i * 10; c.moveTo(x, 94 + i * 0.6); c.lineTo(x - 1, 103 + i * 0.6); } }, 1, BLK);
      piece(() => c.arc(140, 50, 11, 0, Math.PI * 2));
    } else if (h === 'hood') {
      cut(() => { c.moveTo(100, 84); c.quadraticCurveTo(138, 110, 132, 160); c.quadraticCurveTo(128, 196, 150, 232); }, 2.2);
      cut(() => { c.moveTo(150, 60); c.quadraticCurveTo(186, 90, 190, 150); }, 1);
    } else if (h === 'bowler' || h === 'fedora' || h === 'tophat') {
      if (h === 'bowler') fillP(() => { c.moveTo(92, 98); c.bezierCurveTo(92, 40, 186, 40, 186, 98); c.closePath(); });
      else if (h === 'fedora') fillP(() => { c.moveTo(92, 96); c.lineTo(96, 48); c.quadraticCurveTo(118, 34, 136, 48); c.quadraticCurveTo(156, 34, 180, 52); c.lineTo(184, 96); c.closePath(); });
      else fillP(() => { c.moveTo(94, 98); c.lineTo(92, 24); c.quadraticCurveTo(138, 12, 186, 24); c.lineTo(186, 98); c.closePath(); });
      const wide = h === 'bowler' ? 0 : 1;
      fillP(() => { c.moveTo(46 + (1 - wide) * 16, 106); c.quadraticCurveTo(120, 78, 206 - (1 - wide) * 8, 98); c.quadraticCurveTo(212, 108, 200, 108); c.quadraticCurveTo(120, 92, 56 + (1 - wide) * 14, 116); c.quadraticCurveTo(42 + (1 - wide) * 16, 116, 46 + (1 - wide) * 16, 106); c.closePath(); });
      band(() => { c.moveTo(93, 86); c.quadraticCurveTo(138, 74, 185, 84); }, h === 'tophat' ? 10 : 8);
    }

    // ---- 手持小物（左下，或叼在嘴上） ----
    const pr = p.prop;
    const smoke = (x, y) => cut(() => { c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 16, x - 4, y - 30); c.quadraticCurveTo(x - 12, y - 42, x - 2, y - 56); }, 1.6);
    c.save();
    if (pr === 'cigar') {
      fillP(() => { c.moveTo(88, 160); c.lineTo(52, 166); c.lineTo(52, 174); c.lineTo(90, 167); c.closePath(); });
      fillP(() => c.arc(50, 170, 4.5, 0, Math.PI * 2), '#e6532f'); smoke(46, 162);
    } else if (pr === 'kiseru') {
      c.beginPath(); c.moveTo(88, 162); c.lineTo(46, 174); c.strokeStyle = BLK; c.lineWidth = 3.4; c.stroke();
      cut(() => { c.moveTo(46, 174); c.lineTo(40, 166); }, 5, ACC); smoke(40, 158);
    } else if (pr === 'pearls') {
      for (let i = 0; i <= 11; i++) { const t = i / 11, x = 116 + t * 62, y = 226 + Math.sin(t * Math.PI) * 30 - t * 4; fillP(() => c.arc(x, y, 3.6, 0, Math.PI * 2), PAPER); }
    } else if (pr === 'towel') {
      piece(() => { c.moveTo(168, 222); c.lineTo(192, 232); c.lineTo(184, 300); c.lineTo(158, 300); c.closePath(); }, PAPER);
      cut(() => { c.moveTo(165, 250); c.lineTo(190, 254); c.moveTo(163, 262); c.lineTo(189, 266); }, 2.4, ACC);
    } else if (pr === 'ladle' || pr === 'hammer') {
      c.translate(58, 250); c.rotate(0.35);
      c.beginPath(); c.moveTo(0, 50); c.lineTo(0, -40); c.strokeStyle = BLK; c.lineWidth = 6; c.stroke();
      if (pr === 'ladle') { fillP(() => c.ellipse(0, -48, 17, 11, 0, 0, Math.PI * 2)); cut(() => c.ellipse(0, -50, 11, 5, 0, 0, Math.PI * 2), 1.4); }
      else { piece(() => c.rect(-22, -58, 44, 18)); cut(() => { c.moveTo(-12, -58); c.lineTo(-12, -40); }, 1.2); }
      if (pr === 'ladle') { c.rotate(-0.35); cut(() => { c.moveTo(-18, -60); c.quadraticCurveTo(-10, -72, -18, -84); c.moveTo(-6, -64); c.quadraticCurveTo(2, -76, -6, -90); }, 1.6); }
    } else if (pr === 'oar') {
      c.beginPath(); c.moveTo(54, 300); c.lineTo(40, 96); c.strokeStyle = BLK; c.lineWidth = 6; c.stroke();
      c.translate(38, 76); c.rotate(-0.07); piece(() => c.ellipse(0, 0, 11, 32, 0, 0, Math.PI * 2)); cut(() => { c.moveTo(0, -24); c.lineTo(0, 24); }, 1);
    } else if (pr === 'flag') {
      c.beginPath(); c.moveTo(46, 300); c.lineTo(40, 58); c.strokeStyle = BLK; c.lineWidth = 4.5; c.stroke();
      piece(() => { c.moveTo(40, 60); c.lineTo(82, 66); c.lineTo(76, 86); c.lineTo(82, 106); c.lineTo(41, 100); c.closePath(); }, ACC);
      label('水', 59, 84, 17, BLK);
    } else if (pr === 'fan') {
      c.translate(70, 276); c.rotate(-0.2);
      fillP(() => { c.moveTo(0, 0); c.arc(0, 0, 60, -Math.PI * 0.95, -Math.PI * 0.25); c.closePath(); });
      for (let i = 1; i < 8; i++) { const a = -Math.PI * 0.95 + i * Math.PI * 0.7 / 8; cut(() => { c.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); c.lineTo(Math.cos(a) * 56, Math.sin(a) * 56); }, 1.1); }
      fillP(() => c.arc(-22, -34, 7, 0, Math.PI * 2), ACC);
    } else if (pr === 'ledger') {
      c.translate(60, 250); c.rotate(-0.16);
      piece(() => c.rect(-24, -30, 48, 60)); piece(() => c.rect(-24, -30, 11, 60), ACC);
      cut(() => c.rect(-8, -22, 26, 44), 1); label('帳', 5, 0, 17);
    } else if (pr === 'abacus') {
      c.translate(58, 256); c.rotate(-0.14);
      piece(() => c.rect(-28, -22, 56, 44));
      cut(() => { c.moveTo(-28, -8); c.lineTo(28, -8); }, 1.2);
      for (let i = 0; i < 5; i++) { const x = -20 + i * 10; cut(() => { c.moveTo(x, -22); c.lineTo(x, 22); }, 0.8); [-15, 0, 9].forEach((y, j) => fillP(() => c.ellipse(x, y, 3.8, 2.6, 0, 0, Math.PI * 2), j === 0 ? ACC : PAPER)); }
    } else if (pr === 'lantern') {
      c.translate(52, 226);
      c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -34); c.strokeStyle = BLK; c.lineWidth = 2.4; c.stroke();
      piece(() => c.ellipse(0, -6, 20, 28, 0, 0, Math.PI * 2), ACC);
      piece(() => c.rect(-12, -38, 24, 6)); piece(() => c.rect(-12, 20, 24, 6));
      c.strokeStyle = 'rgba(23,17,13,.45)'; c.lineWidth = 1; [-18, -9, 0, 9].forEach(y => { c.beginPath(); c.moveTo(-18, y); c.lineTo(18, y); c.stroke(); });
    } else if (pr === 'watch') {
      cut(() => { c.moveTo(100, 252); c.quadraticCurveTo(80, 214, 58, 222); }, 1.2, ACC);
      c.translate(56, 240);
      piece(() => c.arc(0, 0, 17, 0, Math.PI * 2), ACC); fillP(() => c.arc(0, 0, 12, 0, Math.PI * 2), PAPER);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -8); c.moveTo(0, 0); c.lineTo(6, 3); c.strokeStyle = BLK; c.lineWidth = 1.8; c.stroke();
    } else if (pr === 'hourglass') {
      c.translate(54, 244);
      piece(() => { c.moveTo(-15, -28); c.lineTo(15, -28); c.lineTo(2, 0); c.lineTo(15, 28); c.lineTo(-15, 28); c.lineTo(-2, 0); c.closePath(); }, PAPER);
      fillP(() => { c.moveTo(-9, -20); c.lineTo(9, -20); c.lineTo(1, -3); c.closePath(); c.moveTo(-12, 26); c.lineTo(12, 26); c.lineTo(0, 12); c.closePath(); }, ACC);
      piece(() => c.rect(-20, -35, 40, 7)); piece(() => c.rect(-20, 28, 40, 7));
    } else if (pr === 'key') {
      c.translate(54, 244); c.rotate(-0.5);
      c.beginPath(); c.arc(0, -24, 11, 0, Math.PI * 2); c.moveTo(0, -13); c.lineTo(0, 30); c.lineTo(11, 30); c.moveTo(0, 19); c.lineTo(9, 19);
      c.strokeStyle = PAPER; c.lineWidth = 8; c.stroke(); c.strokeStyle = BLK; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = ACC; c.lineWidth = 2; c.stroke();
    } else if (pr === 'bowl') {
      c.translate(62, 250);
      piece(() => { c.moveTo(-34, -10); c.lineTo(34, -10); c.quadraticCurveTo(30, 22, 12, 26); c.lineTo(-12, 26); c.quadraticCurveTo(-30, 22, -34, -10); c.closePath(); }, ACC);
      cut(() => { c.moveTo(-29, 2); c.lineTo(29, 2); }, 2);
      [-14, 2, 18].forEach(x => cut(() => { c.moveTo(x, -18); c.quadraticCurveTo(x + 8, -28, x, -38); c.quadraticCurveTo(x - 8, -48, x, -58); }, 1.8));
    } else if (pr === 'nails') { // 嘴裡叼著兩根釘子，手上一支鐵鎚
      [[160, 147], [166, 172]].forEach(([y, e]) => { const nail = () => { c.moveTo(90, y); c.lineTo(46, e); c.moveTo(44, e - 7); c.lineTo(47, e + 7); }; cut(nail, 7); cut(nail, 3.4, BLK); });
      c.translate(56, 258); c.rotate(0.35);
      c.beginPath(); c.moveTo(0, 46); c.lineTo(0, -30); c.strokeStyle = BLK; c.lineWidth = 6; c.stroke();
      piece(() => c.rect(-22, -48, 44, 18), ACC);
    } else if (pr === 'wares') { // 大衣掀開，裡面掛著零件
      piece(() => { c.moveTo(112, 226); c.quadraticCurveTo(70, 226, 30, 250); c.lineTo(20, 300); c.lineTo(112, 300); c.closePath(); });
      [[46, 268, 0], [74, 260, 1], [98, 268, 2]].forEach(([x, y, k]) => {
        cut(() => { c.moveTo(x, y - 24); c.lineTo(x, y - 8); }, 1.2);
        if (k === 1) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; cut(() => { c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); }, 4.4, ACC); } fillP(() => c.arc(x, y, 9.5, 0, Math.PI * 2), ACC); fillP(() => c.arc(x, y, 4, 0, Math.PI * 2)); }
        else { piece(() => c.arc(x, y, 10, 0, Math.PI * 2), k ? RED : PAPER); fillP(() => c.rect(x - 3, y - 3, 6, 6)); }
      });
    } else if (pr === 'coin') {
      c.translate(56, 240);
      piece(() => c.arc(0, 0, 22, 0, Math.PI * 2), GOLD);
      c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.strokeStyle = 'rgba(23,17,13,.5)'; c.lineWidth = 1.2; c.stroke();
      fillP(() => c.rect(-6, -6, 12, 12));
    }
    c.restore();

    c.restore();
    if (!bare) { rrect(c, 4, 4, 232, 292, 5); c.strokeStyle = BLK; c.lineWidth = 2; c.stroke(); }
    return true;
  }

  // 去背版：只有人，外圈描一道紙色邊，放在深色的店面上才看得清楚
  function guest(cv, id) {
    const a = document.createElement('canvas'), b = document.createElement('canvas');
    a.width = b.width = 240; a.height = b.height = 300;
    if (!draw(a, id, true)) return false;
    const bc = b.getContext('2d');
    for (let i = 0; i < 16; i++) bc.drawImage(a, Math.cos(i * Math.PI / 8) * 6, Math.sin(i * Math.PI / 8) * 6);
    bc.globalCompositeOperation = 'source-in'; bc.fillStyle = PAPER; bc.fillRect(0, 0, 240, 300);
    bc.globalCompositeOperation = 'source-over'; bc.drawImage(a, 0, 0);
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(b, 0, 10, 240, 288, 0, 0, cv.width, cv.height);
    return true;
  }
  window.drawStoryGuest = guest;
  window.drawStoryPortrait = draw;
  window.STORY_PORTRAIT_IDS = Object.keys(CAST);
})();
