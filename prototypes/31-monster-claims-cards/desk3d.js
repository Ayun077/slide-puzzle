// 《魔物保險公司：理賠窗口》3D 實體理賠辦公桌（Three.js）
// 渲染暗沉復古木桌、暖光檯燈、後方文件輸送帶、立體木柄三顆橡皮印章（駁回／核准／依條款）、
// 銅製手搖鈴、狀態指示燈、名牌與領取到的實體辦公桌小物；支援點擊與懸停高亮描邊及砸章動畫。
(() => {
  if (typeof window === 'undefined') return;

  let renderer = null, scene = null, camera = null, raycaster = null;
  let canvasEl = null;
  let props = {};
  let relicMeshes = {};
  let conveyorPapers = [];
  let dustPoints = null;
  let hoveredKey = null;
  let anims = []; // { mesh, t, dur, startY, startZ, startRotX, kind }
  let clauseVisible = false;
  let stampsEnabled = true;
  let ledMat = null;
  let ledGlow = 0;
  let lampLight = null;
  let onInteract = () => {};
  let onHover = () => {};
  let running = false;
  let clock = null;

  function makeOutlinedGroup(group, outlineColor = 0xf5ecd6) {
    // 為 3D 道具加上復古粗白/米黃輪廓（類似真理部3D 的高辨識度互動描邊）
    const outlineMat = new THREE.MeshBasicMaterial({
      color: outlineColor,
      side: THREE.BackSide
    });
    const outlines = [];
    group.traverse(child => {
      if (child.isMesh && !child.userData.noOutline) {
        const om = new THREE.Mesh(child.geometry, outlineMat);
        om.position.copy(child.position);
        om.rotation.copy(child.rotation);
        om.scale.copy(child.scale).multiplyScalar(1.075);
        om.userData.isOutline = true;
        outlines.push({ parent: child.parent, mesh: om });
      }
    });
    outlines.forEach(o => o.parent.add(o.mesh));
    group.userData.outlineMat = outlineMat;
    return group;
  }

  function makeStampMesh(baseColor, labelText, accentColor) {
    const g = new THREE.Group();
    // 底部橡皮墊
    const rubber = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.16, 0.88),
      new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.85 })
    );
    rubber.position.y = 0.08;
    g.add(rubber);

    // 木座本體
    const wood = new THREE.Mesh(
      new THREE.BoxGeometry(1.34, 0.28, 0.84),
      new THREE.MeshStandardMaterial({ color: 0x6b3d22, roughness: 0.65 })
    );
    wood.position.y = 0.30;
    g.add(wood);

    // 正面貼紙標籤（Canvas 紋理，清晰印出 駁回／核准／依條款）
    const c = document.createElement('canvas');
    c.width = 256; c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#efe5ce';
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, 256, 16);
    ctx.fillRect(0, 80, 256, 16);
    ctx.fillStyle = '#1e1610';
    ctx.font = '900 44px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 128, 50);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.24, 0.26),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    plate.position.set(0, 0.28, 0.435);
    plate.userData.noOutline = true;
    g.add(plate);

    // 車床木柄
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.25, 0.45, 16),
      new THREE.MeshStandardMaterial({ color: 0x4f2b16, roughness: 0.55 })
    );
    neck.position.y = 0.64;
    g.add(neck);

    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 18, 14),
      new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.45, metalness: 0.08 })
    );
    knob.scale.set(1, 1.18, 1);
    knob.position.y = 1.05;
    g.add(knob);

    makeOutlinedGroup(g, 0xf6eed8);
    return g;
  }

  function makeBellMesh() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.46, 0.1, 20),
      new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.6 })
    );
    base.position.y = 0.05;
    g.add(base);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0xd4a24c, roughness: 0.28, metalness: 0.65 })
    );
    dome.position.y = 0.09;
    g.add(dome);
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf3ecdb, roughness: 0.3, metalness: 0.5 })
    );
    pin.position.y = 0.48;
    g.add(pin);
    makeOutlinedGroup(g, 0xe8d7b0);
    return g;
  }

  function makeStickyNote(text, rotZ, x, z) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e7d5a8';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(36,28,21,0.18)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 248);
    ctx.fillStyle = '#382a1e';
    ctx.font = '700 28px "Noto Serif TC", serif';
    text.split('\n').forEach((line, i) => ctx.fillText(line, 22, 66 + i * 44));
    const tex = new THREE.CanvasTexture(c);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = rotZ;
    mesh.position.set(x, 0.015, z);
    return mesh;
  }

  function makeNameplate(text) {
    const g = new THREE.Group();
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.36, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.5, metalness: 0.2 })
    );
    block.rotation.x = -0.22;
    g.add(block);
    const c = document.createElement('canvas');
    c.width = 512; c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1b1410';
    ctx.fillRect(0, 0, 512, 80);
    ctx.strokeStyle = '#c49a45';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 500, 68);
    ctx.fillStyle = '#d9b468';
    ctx.font = '900 34px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 42);
    const tex = new THREE.CanvasTexture(c);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 0.32),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    face.position.set(0, 0.01, 0.126);
    face.rotation.x = -0.22;
    g.add(face);
    g.userData.canvas = c;
    g.userData.tex = tex;
    return g;
  }

  function makeRelicProp(id) {
    const g = new THREE.Group();
    if (id === 'slimePot') {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0xa6633c, roughness: 0.8 }));
      pot.position.y = 0.12; g.add(pot);
      const sl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshStandardMaterial({ color: 0x5b966a, roughness: 0.35 }));
      sl.position.y = 0.30; g.add(sl);
    } else if (id === 'skull') {
      const sk = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe6dac0, roughness: 0.7 }));
      sk.position.y = 0.2; g.add(sk);
    } else if (id === 'abacus' || id === 'ledger') {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.32), new THREE.MeshStandardMaterial({ color: id === 'ledger' ? 0x6b2822 : 0xc49a45, roughness: 0.7 }));
      bk.position.y = 0.05; g.add(bk);
    } else if (id === 'inkPad') {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.28), new THREE.MeshStandardMaterial({ color: 0x264c73, roughness: 0.5 }));
      pad.position.y = 0.05; g.add(pad);
    } else {
      const tot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.32, 10), new THREE.MeshStandardMaterial({ color: 0xc49a45, roughness: 0.4, metalness: 0.4 }));
      tot.position.y = 0.16; g.add(tot);
    }
    return g;
  }

  function init(canvas, callbacks = {}) {
    if (!canvas || typeof THREE === 'undefined') return false;
    canvasEl = canvas;
    onInteract = callbacks.onInteract || (() => {});
    onHover = callbacks.onHover || (() => {});

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch (_) {
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(450, 800, false);
    renderer.setClearColor(0x130e0a, 1);

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x130e0a, 0.085);

    camera = new THREE.PerspectiveCamera(46, 450 / 800, 0.1, 40);
    camera.position.set(0, 5.35, 7.35);
    camera.lookAt(0, 0.35, 0.15);

    raycaster = new THREE.Raycaster();
    clock = new THREE.Clock();

    // 燈光：昏暗魔王城辦公室 ＋ 暖黃檯燈聚光
    scene.add(new THREE.AmbientLight(0xd9c3a0, 0.55));
    lampLight = new THREE.SpotLight(0xffd699, 2.4, 18, Math.PI * 0.38, 0.55, 1.1);
    lampLight.position.set(0.6, 6.2, 2.4);
    lampLight.target.position.set(0, 0, 0.6);
    scene.add(lampLight);
    scene.add(lampLight.target);

    const rimLight = new THREE.PointLight(0x9e3223, 0.7, 12);
    rimLight.position.set(-3.2, 3.2, -3.5);
    scene.add(rimLight);

    // 實木理賠辦公桌
    const woodCanvas = document.createElement('canvas');
    woodCanvas.width = 512; woodCanvas.height = 512;
    const wctx = woodCanvas.getContext('2d');
    wctx.fillStyle = '#3c2718';
    wctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      wctx.fillStyle = i % 2 ? 'rgba(20,12,7,0.22)' : 'rgba(110,72,40,0.14)';
      wctx.fillRect(0, i * 6, 512, 3);
    }
    const woodTex = new THREE.CanvasTexture(woodCanvas);
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 0.4, 5.4),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.82 })
    );
    desk.position.set(0, -0.2, 0.6);
    scene.add(desk);

    // 後方暗色公文輸送帶（營造源源不絕的理賠單壓迫感）
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.14, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x1e1915, roughness: 0.9 })
    );
    belt.position.set(0, -0.04, -2.55);
    scene.add(belt);
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.02, 0.72),
        new THREE.MeshStandardMaterial({ color: 0xe6dac0, roughness: 0.9 })
      );
      p.position.set(-3.6 + i * 2.4, 0.05, -2.55);
      p.rotation.y = (i % 2 ? 0.08 : -0.07);
      scene.add(p);
      conveyorPapers.push(p);
    }

    // 桌上復古手寫便利貼（氛圍彩蛋）
    scene.add(makeStickyNote('魔王交代：\n金庫別見底\n不然當寶箱', 0.14, -1.25, 0.45));
    scene.add(makeStickyNote('週五準時\n打烊收租！', -0.11, 1.25, 0.48));

    // 中央狀態指示燈（蓋章時閃綠/紅/藍）
    const ledBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.24, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0x241c15, roughness: 0.5 })
    );
    ledBase.position.set(0, 0.06, 1.35);
    scene.add(ledBase);
    ledMat = new THREE.MeshStandardMaterial({ color: 0x4a4238, emissive: 0x221d18, emissiveIntensity: 0.5, roughness: 0.25 });
    const ledBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), ledMat);
    ledBulb.position.set(0, 0.14, 1.35);
    scene.add(ledBulb);

    // 立體三顆橡皮印章（左：駁回紅章、右：核准綠章、中上：法務藍章）
    const denyStamp = makeStampMesh(0x9e2a22, '駁 回', '#9e2a22');
    denyStamp.scale.set(0.76, 0.76, 0.76);
    denyStamp.position.set(-0.92, 0, 1.52);
    denyStamp.rotation.y = 0.16;
    denyStamp.userData.key = 'left';
    denyStamp.userData.basePos = denyStamp.position.clone();
    scene.add(denyStamp);
    props.left = denyStamp;

    const okStamp = makeStampMesh(0x2d6a45, '核 准', '#2d6a45');
    okStamp.scale.set(0.76, 0.76, 0.76);
    okStamp.position.set(0.92, 0, 1.52);
    okStamp.rotation.y = -0.16;
    okStamp.userData.key = 'right';
    okStamp.userData.basePos = okStamp.position.clone();
    scene.add(okStamp);
    props.right = okStamp;

    const clauseStamp = makeStampMesh(0x264c73, '依條款', '#264c73');
    clauseStamp.position.set(0, -1.2, 0.65);
    clauseStamp.scale.set(0.72, 0.72, 0.72);
    clauseStamp.userData.key = 'clause';
    clauseStamp.userData.basePos = new THREE.Vector3(0, 0, 0.65);
    clauseStamp.visible = false;
    scene.add(clauseStamp);
    props.clause = clauseStamp;

    // 銅製手搖鈴（最左側）
    const bell = makeBellMesh();
    bell.scale.set(0.75, 0.75, 0.75);
    bell.position.set(-1.58, 0, 1.15);
    bell.userData.key = 'bell';
    bell.userData.basePos = bell.position.clone();
    scene.add(bell);
    props.bell = bell;

    // 桌緣職等名牌
    const plate = makeNameplate('理賠專員・實習生');
    plate.scale.set(0.86, 0.86, 0.86);
    plate.position.set(0, 0.15, 2.38);
    scene.add(plate);
    props.plate = plate;

    // 空氣漂浮微塵（增加辦公室光束氛圍）
    const dustGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(45 * 3);
    for (let i = 0; i < 45; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = Math.random() * 4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xf3d9a4, size: 0.045, transparent: true, opacity: 0.45 })
    );
    scene.add(dustPoints);

    // 滑鼠／觸控射線互動
    const toNdc = e => {
      const r = canvas.getBoundingClientRect();
      return new THREE.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
      );
    };
    const hitKey = e => {
      const targets = [props.left, props.right, props.bell];
      if (clauseVisible) targets.push(props.clause);
      raycaster.setFromCamera(toNdc(e), camera);
      const hits = raycaster.intersectObjects(targets, true);
      if (!hits.length) return null;
      let cur = hits[0].object;
      while (cur && !cur.userData.key) cur = cur.parent;
      return cur ? cur.userData.key : null;
    };
    canvas.addEventListener('pointermove', e => {
      if (!stampsEnabled) { if (hoveredKey) { hoveredKey = null; onHover(null); } canvas.style.cursor = 'default'; return; }
      const k = hitKey(e);
      if (k !== hoveredKey) {
        hoveredKey = k;
        canvas.style.cursor = k ? 'pointer' : 'default';
        onHover(k === 'left' || k === 'right' || k === 'clause' ? k : null);
      }
    });
    canvas.addEventListener('pointerdown', e => {
      const k = hitKey(e);
      if (!k) return;
      if (k === 'bell') {
        triggerSlam('bell');
        onInteract('bell');
        return;
      }
      if (!stampsEnabled) return;
      triggerSlam(k);
      onInteract(k);
    });

    running = true;
    loop();
    return true;
  }

  function triggerSlam(key) {
    const mesh = props[key];
    if (!mesh) return;
    anims = anims.filter(a => a.mesh !== mesh);
    anims.push({ mesh, t: 0, dur: key === 'bell' ? 0.22 : 0.34, kind: key });
  }

  function flashLed(kind) {
    if (!ledMat) return;
    const col = kind === 'ok' ? 0x4cd97b : kind === 'clause' ? 0x5ca4f2 : kind === 'fraud' ? 0xf5d35a : 0xe0483a;
    ledMat.color.setHex(col);
    ledMat.emissive.setHex(col);
    ledGlow = 1.6;
  }

  function setClauseVisible(vis) {
    clauseVisible = !!vis;
    if (props.clause) props.clause.visible = clauseVisible;
  }

  function setStampsEnabled(en) {
    stampsEnabled = !!en;
  }

  function setNameplate(rankTitle) {
    const p = props.plate;
    if (!p || !p.userData.canvas) return;
    const c = p.userData.canvas, ctx = c.getContext('2d');
    ctx.fillStyle = '#1b1410';
    ctx.fillRect(0, 0, 512, 80);
    ctx.strokeStyle = '#c49a45';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 500, 68);
    ctx.fillStyle = '#d9b468';
    ctx.font = '900 34px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`理賠專員・${rankTitle}`, 256, 42);
    p.userData.tex.needsUpdate = true;
  }

  function setSiegeMode(on) {
    if (!lampLight) return;
    lampLight.color.setHex(on ? 0xffb38a : 0xffd699);
  }

  function syncRelics(ids = []) {
    if (!scene) return;
    const set = new Set(ids);
    Object.keys(relicMeshes).forEach(id => {
      if (!set.has(id)) { scene.remove(relicMeshes[id]); delete relicMeshes[id]; }
    });
    const slots = [
      [-1.95, 0.55], [1.95, 0.55], [-1.95, -0.15], [1.95, -0.15],
      [-1.45, -0.75], [1.45, -0.75], [-2.15, 1.55], [2.15, 1.55]
    ];
    ids.forEach((id, i) => {
      if (relicMeshes[id] || i >= slots.length) return;
      const m = makeRelicProp(id);
      m.position.set(slots[i][0], 0, slots[i][1]);
      scene.add(m);
      relicMeshes[id] = m;
    });
  }

  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // 輸送帶文件緩慢移動
    conveyorPapers.forEach(p => {
      p.position.x += dt * 0.42;
      if (p.position.x > 4.6) p.position.x = -4.6;
    });

    // 空氣微塵漂浮
    if (dustPoints) dustPoints.position.y = Math.sin(t * 0.5) * 0.12;

    // 指示燈淡出
    if (ledMat && ledGlow > 0) {
      ledGlow = Math.max(0, ledGlow - dt * 1.4);
      ledMat.emissiveIntensity = 0.3 + ledGlow;
    }

    // 印章懸停浮起
    ['left', 'right', 'clause', 'bell'].forEach(k => {
      const m = props[k];
      if (!m || !m.visible) return;
      const activeAnim = anims.find(a => a.mesh === m);
      if (activeAnim) return;
      const targetY = (hoveredKey === k && stampsEnabled) ? 0.24 : 0;
      const bp = m.userData.basePos;
      m.position.y += (bp.y + targetY - m.position.y) * Math.min(1, dt * 14);
      m.position.z += (bp.z - m.position.z) * Math.min(1, dt * 12);
      m.rotation.x += (0 - m.rotation.x) * Math.min(1, dt * 12);
      if (m.userData.outlineMat) {
        m.userData.outlineMat.color.setHex(hoveredKey === k ? 0xffe484 : 0xf6eed8);
      }
    });

    // 砸章／按鈴物理演出
    anims = anims.filter(a => {
      a.t += dt;
      const p = Math.min(1, a.t / a.dur);
      const bp = a.mesh.userData.basePos;
      if (a.kind === 'bell') {
        a.mesh.position.y = bp.y - Math.sin(p * Math.PI) * 0.08;
      } else {
        // 舉起 → 向前重砸 → 回彈回桌面
        if (p < 0.38) {
          const k = p / 0.38;
          a.mesh.position.y = bp.y + Math.sin(k * Math.PI * 0.5) * 1.15;
          a.mesh.position.z = bp.z - k * 0.85;
          a.mesh.rotation.x = -k * 0.28;
        } else if (p < 0.62) {
          const k = (p - 0.38) / 0.24;
          a.mesh.position.y = bp.y + (1 - k) * 1.15;
          a.mesh.position.z = bp.z - 0.85;
          a.mesh.rotation.x = -0.28 * (1 - k);
        } else {
          const k = (p - 0.62) / 0.38;
          a.mesh.position.y = bp.y;
          a.mesh.position.z = bp.z - 0.85 * (1 - k);
          a.mesh.rotation.x = 0;
        }
      }
      if (p >= 1) {
        a.mesh.position.copy(bp);
        a.mesh.rotation.x = 0;
        return false;
      }
      return true;
    });

    renderer.render(scene, camera);
  }

  window.DESK_3D = { init, triggerSlam, flashLed, setClauseVisible, setStampsEnabled, setNameplate, setSiegeMode, syncRelics };
})();
