/**
 * 帳號與雲端存檔：綁定 Google 帳號，進度自動備份；換手機或重灌時用同一個 Google 帳號登入找回。（2026-12-10）
 *
 * - 不載入 supabase-js，直接呼叫 Supabase Auth 的 REST 與 RPC（專案維持零依賴）。
 * - 伺服器跟《昭和遊技場》共用同一個 Supabase 專案；資料表與函式見 supabase/cloud-save.sql。
 * - 這款遊戲不開匿名帳號：沒綁 Google 的玩家完全單機，跟以前一樣。
 * - 存檔＝localStorage 裡所有 kekkai_seal_ 開頭的 key（語言、音量這類裝置設定除外），整包上傳。
 * - 網頁版：Google 登入完導回同一頁，權杖在網址 # 後面。
 *   App 版：Google 不允許在 App 內嵌網頁登入，所以開系統瀏覽器登入，再用
 *   com.shiba077.shimenawa://auth-callback 導回 App（Android 外殼的 Manifest 要有這個 intent-filter）。
 */
(function (root) {
  'use strict';

  const CFG = {
    url: 'https://vfsjnbwqztnwpaaicodh.supabase.co',
    key: 'sb_publishable_ZjfPUOIeNhLVgtdUpHmekQ_OCldgK5t'
  };
  const APP_CALLBACK = 'com.shiba077.shimenawa://auth-callback';
  const AUTH_KEY = 'kekkai_auth_v1';   // 登入權杖：不在 kekkai_seal_ 底下，不會被當成存檔上傳
  const SYNC_KEY = 'kekkai_cloud_v1';  // { rev, hash, at }：上次跟雲端對齊時的版本
  const FLOW_KEY = 'kekkai_auth_flow';
  const SEEN_KEY = 'kekkai_auth_seen'; // 處理過的導回網址（只存雜湊）
  const SAVE_PREFIX = 'kekkai_seal_';
  const DEVICE_ONLY = new Set(['kekkai_seal_audio_v1', 'kekkai_seal_lang_v1']);
  const MAX_BYTES = 400000;
  const AUTO_SYNC_MS = 20000;

  const doc = root.document;
  let session = null; // { access_token, refresh_token, expires_at, email }
  let pending = null;
  let notice = '';
  let busy = false;
  let lastSyncTry = 0;
  let asked = false; // 進度變少這件事，開一次遊戲只問一次

  // ---------- 小工具 ----------
  function isApp() {
    const C = root.Capacitor;
    return !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  }
  function readJson(key) {
    try { return JSON.parse(root.localStorage.getItem(key) || 'null'); } catch (_) { return null; }
  }
  function writeJson(key, v) {
    try {
      if (v === null) root.localStorage.removeItem(key);
      else root.localStorage.setItem(key, JSON.stringify(v));
    } catch (_) {}
  }
  // 跳脫 HTML：用字元碼查表（翻譯萃取工具看不懂引號字元的字面量）
  const ESC_RE = new RegExp('[&<>\\u0022\\u0027]', 'g');
  const ESC_MAP = { 38: '&amp;', 60: '&lt;', 62: '&gt;', 34: '&quot;', 39: '&#39;' };
  function esc(s) {
    return String(s).replace(ESC_RE, (c) => ESC_MAP[c.charCodeAt(0)]);
  }
  function fmtTime(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  // ---------- 存檔快照 ----------
  function snapshot() {
    const out = {};
    const ls = root.localStorage;
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (!k || !k.startsWith(SAVE_PREFIX) || DEVICE_ONLY.has(k)) continue;
      out[k] = ls.getItem(k);
    }
    return out;
  }
  function canon(data) {
    return JSON.stringify(Object.keys(data).sort().map((k) => [k, data[k]]));
  }
  function hashOf(data) {
    return hashText(canon(data));
  }
  function hashText(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16) + ':' + s.length;
  }
  // 給玩家比對兩邊進度用：結案幾關、封印幾隻、勾玉多少
  function summarize(data) {
    let cleared = 0;
    let sealed = 0;
    let magatama = 0;
    try { cleared = (JSON.parse(data.kekkai_seal_cleared_v2 || '[]') || []).length; } catch (_) {}
    try {
      const m = JSON.parse(data.kekkai_seal_meta_v1 || '{}') || {};
      sealed = Array.isArray(m.sealedYokai) ? m.sealedYokai.length : 0;
      magatama = Number(m.magatama) || 0;
    } catch (_) {}
    return { cleared, sealed, magatama };
  }
  function summaryLine(s) {
    const v = s || {};
    return `結案 ${v.cleared || 0} 關・封印 ${v.sealed || 0} 隻・勾玉 ${v.magatama || 0}`;
  }
  // 結案和封印正常玩不會變少；比雲端少多半是存檔壞掉歸零，不能自動蓋掉雲端（2026-12-25）
  function isBehind(local, cloud) {
    return local.cleared < (Number(cloud.cleared) || 0) || local.sealed < (Number(cloud.sealed) || 0);
  }
  function isEmptyProgress(s) {
    return !s || (!s.cleared && !s.sealed && !s.magatama);
  }
  // 用雲端的存檔取代這支手機的：裝置設定留著，其他 kekkai_seal_ 開頭的全換掉
  function applyData(data) {
    const ls = root.localStorage;
    const drop = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.startsWith(SAVE_PREFIX) && !DEVICE_ONLY.has(k)) drop.push(k);
    }
    drop.forEach((k) => ls.removeItem(k));
    for (const [k, v] of Object.entries(data || {})) {
      if (typeof k === 'string' && k.startsWith(SAVE_PREFIX) && !DEVICE_ONLY.has(k) && typeof v === 'string') ls.setItem(k, v);
    }
  }

  // ---------- 登入（Supabase Auth REST） ----------
  async function api(path, opts, token) {
    const h = { 'Content-Type': 'application/json', apikey: CFG.key };
    if (token) h.Authorization = `Bearer ${token}`;
    const res = await fetch(CFG.url + path, { method: (opts && opts.method) || 'GET', headers: h, body: opts && opts.body });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const e = new Error(body.msg || body.message || body.error_description || `http ${res.status}`);
      e.status = res.status;
      throw e;
    }
    return body;
  }
  function storeSession(r, email) {
    const nowS = Math.floor(Date.now() / 1000);
    session = {
      access_token: r.access_token,
      refresh_token: r.refresh_token,
      expires_at: Number(r.expires_at) || nowS + (Number(r.expires_in) || 3600),
      email: email !== undefined ? email : (r.user && r.user.email) || (session && session.email) || ''
    };
    writeJson(AUTH_KEY, session);
    return session;
  }
  function loadSession() {
    if (session) return session;
    const s = readJson(AUTH_KEY);
    if (s && s.access_token && s.refresh_token) session = s;
    return session;
  }
  function signedIn() {
    return !!loadSession();
  }
  // 拿可用的權杖：快過期就換新；換新被拒（帳號被刪、權杖失效）就當作沒登入
  function ensureToken() {
    if (pending) return pending;
    pending = (async () => {
      if (!loadSession()) return null;
      if (session.expires_at - Date.now() / 1000 > 60) return session;
      try {
        return storeSession(await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: session.refresh_token }) }));
      } catch (e) {
        if (e.status >= 400 && e.status < 500) {
          signOutLocal();
          notice = '登入資料失效了，請重新用 Google 帳號綁定。';
          return null;
        }
        throw e; // 斷網：保留舊權杖，下次再試
      }
    })().finally(() => { pending = null; });
    return pending;
  }
  function signOutLocal() {
    session = null;
    writeJson(AUTH_KEY, null);
    writeJson(SYNC_KEY, null);
  }
  function startGoogle() {
    if (!navigator.onLine) {
      notice = '目前沒有網路，連上網路後再試一次。';
      render();
      return;
    }
    try { root.sessionStorage.setItem(FLOW_KEY, '1'); } catch (_) {}
    const back = isApp() ? APP_CALLBACK : root.location.origin + root.location.pathname + '?cloud=1';
    const url = `${CFG.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(back)}`;
    // App 版：Capacitor 會把外部網址交給系統瀏覽器開
    root.location.href = url;
  }
  // Google 登入完導回來：權杖在 # 後面（錯誤有時在 ? 後面）
  async function handleCallbackUrl(url) {
    const hashPart = String(url).split('#')[1] || '';
    const queryPart = (String(url).split('#')[0].split('?')[1]) || '';
    const p = new URLSearchParams(hashPart);
    const q = new URLSearchParams(queryPart);
    if (!p.get('access_token') && !p.get('error') && !q.get('error')) return false;
    const err = p.get('error') || q.get('error');
    if (err) {
      notice = /access_denied/.test(err) ? '已取消 Google 綁定。' : '綁定沒有完成，請再試一次。';
      openPanel();
      return true;
    }
    storeSession({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_at: p.get('expires_at'), expires_in: p.get('expires_in') }, '');
    try {
      const u = await api('/auth/v1/user', null, session.access_token);
      storeSession(session, String((u && u.email) || ''));
    } catch (_) {}
    notice = '綁定成功！';
    await reconcile(true);
    return true;
  }

  // ---------- 雲端存檔（RPC） ----------
  async function rpc(name, args) {
    const s = await ensureToken();
    if (!s) throw new Error('signed out');
    return api(`/rest/v1/rpc/${name}`, { method: 'POST', body: JSON.stringify(args || {}) }, s.access_token);
  }
  function syncState() {
    return readJson(SYNC_KEY) || { rev: null, hash: '', at: '' };
  }
  async function upload(baseRev) {
    const data = snapshot();
    const raw = JSON.stringify(data);
    if (raw.length > MAX_BYTES) throw new Error('too large');
    const r = await rpc('kekkai_save_put', { p_data: data, p_summary: summarize(data), p_base_rev: baseRev });
    if (r && r.conflict) return { conflict: true };
    writeJson(SYNC_KEY, { rev: r.rev, hash: hashOf(data), at: r.updated_at || new Date().toISOString(), sum: summarize(data) });
    return { ok: true };
  }
  // 登入後或開遊戲時：雲端跟手機誰新？兩邊都改過才請玩家選
  async function reconcile(afterLogin) {
    if (!signedIn()) return;
    const cloud = await rpc('kekkai_save_get');
    const local = snapshot();
    const localHash = hashOf(local);
    const st = syncState();
    if (!cloud || !cloud.data) {
      await upload(null);
      if (afterLogin) openPanel();
      return;
    }
    const cloudHash = hashOf(cloud.data);
    if (cloudHash === localHash) {
      writeJson(SYNC_KEY, { rev: cloud.rev, hash: localHash, at: cloud.updated_at, sum: summarize(local) });
      if (afterLogin) openPanel();
      return;
    }
    const localChanged = localHash !== st.hash;
    const cloudChanged = cloud.rev !== st.rev;
    // 剛綁定的新手機什麼都還沒玩：直接拿雲端的
    if (afterLogin && isEmptyProgress(summarize(local))) {
      useCloud(cloud);
      return;
    }
    const behind = isBehind(summarize(local), summarize(cloud.data));
    if (behind) asked = true;
    if (!afterLogin && !cloudChanged && localChanged && !behind) {
      await upload(cloud.rev);
      return;
    }
    openChoice(cloud, local);
  }
  function useCloud(cloud) {
    applyData(cloud.data);
    writeJson(SYNC_KEY, { rev: cloud.rev, hash: hashOf(snapshot()), at: cloud.updated_at, sum: summarize(snapshot()) });
    root.location.reload();
  }
  // 平常的自動備份：存檔有變就傳；雲端被別支手機改過就請玩家選
  async function autoSync(force) {
    if (busy || !signedIn() || !navigator.onLine) return;
    const now = Date.now();
    if (!force && now - lastSyncTry < AUTO_SYNC_MS) return;
    lastSyncTry = now;
    const st = syncState();
    if (hashOf(snapshot()) === st.hash) return;
    const behind = isBehind(summarize(snapshot()), st.sum || {});
    if (behind && asked) return;
    busy = true;
    try {
      if (behind) { await reconcile(false); return; }
      const r = await upload(st.rev);
      if (r.conflict) await reconcile(false);
    } catch (_) {
      // 斷網或伺服器忙：下次再試
    } finally {
      busy = false;
      if (panelOpen()) render();
    }
  }

  // ---------- 畫面 ----------
  let overlay = null;
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = doc.createElement('div');
    overlay.className = 'overlay cloud-overlay';
    overlay.id = 'cloudOverlay';
    overlay.innerHTML = '<div class="modal-card washi-card cloud-card"><div class="modal-header"><h2>帳號與雲端存檔</h2>'
      + '<button class="icon-btn seal-close" type="button" data-cloud="close" aria-label="關閉">✕</button></div>'
      + '<div class="cloud-body"></div></div>';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePanel();
      const b = e.target.closest('[data-cloud]');
      if (b) onAction(b.getAttribute('data-cloud'));
    });
    doc.body.appendChild(overlay);
    return overlay;
  }
  function panelOpen() {
    return !!(overlay && overlay.classList.contains('open'));
  }
  function openPanel() {
    ensureOverlay();
    render();
    overlay.classList.add('open');
  }
  function closePanel() {
    if (!overlay) return;
    overlay.classList.remove('open');
    notice = '';
    choice = null;
    confirmDelete = false;
  }
  let choice = null;       // 兩邊進度不同時：{ cloud, local }
  let confirmDelete = false;
  function openChoice(cloud, local) {
    choice = { cloud, local };
    openPanel();
  }
  function render() {
    if (!overlay) return;
    const body = overlay.querySelector('.cloud-body');
    const note = notice ? `<div class="cloud-notice">${esc(notice)}</div>` : '';
    if (choice) {
      const c = choice.cloud;
      body.innerHTML = `${note}<p class="cloud-desc">雲端的存檔跟這支手機的不一樣，要留哪一份？沒選的那份會被取代。</p>
        <div class="cloud-compare">
          <div class="cloud-slot"><div class="cloud-slot-label">雲端存檔</div><div class="cloud-slot-sum">${esc(summaryLine(c.summary || summarize(c.data)))}</div><div class="cloud-slot-time">備份於 ${esc(fmtTime(c.updated_at))}</div></div>
          <div class="cloud-slot"><div class="cloud-slot-label">這支手機</div><div class="cloud-slot-sum">${esc(summaryLine(summarize(choice.local)))}</div></div>
        </div>
        <div class="modal-actions single">
          <button class="primary-btn" type="button" data-cloud="use-cloud">載入雲端存檔</button>
          <button class="secondary-btn" type="button" data-cloud="use-local">用這支手機的進度覆蓋雲端</button>
        </div>`;
      return;
    }
    if (!signedIn()) {
      body.innerHTML = `${note}<p class="cloud-desc">綁定 Google 帳號後，進度會自動備份到雲端。換手機或重灌時，用同一個 Google 帳號綁定就能找回。</p>
        <p class="cloud-fine">只會用到 Google 帳號的識別碼與電子郵件，用來認出你的存檔。不綁定也能照常遊玩，進度只存在這支手機上。</p>
        <div class="modal-actions single"><button class="primary-btn" type="button" data-cloud="google">用 Google 帳號綁定</button></div>`;
      return;
    }
    const st = syncState();
    const dirty = hashOf(snapshot()) !== st.hash;
    const dis = busy ? ' disabled' : '';
    const status = st.at ? (dirty ? '有新進度，稍後自動備份' : `已備份・${fmtTime(st.at)}`) : '尚未備份';
    if (confirmDelete) {
      body.innerHTML = `${note}<p class="cloud-desc cloud-warn">確定要刪除雲端存檔並解除 Google 綁定嗎？</p>
        <p class="cloud-fine">雲端的備份會永久刪除、無法復原；這支手機上的進度會留著。之後想再備份，重新綁定即可。</p>
        <div class="modal-actions"><button class="secondary-btn" type="button" data-cloud="cancel-delete">取消</button>
        <button class="primary-btn" type="button" data-cloud="do-delete">永久刪除</button></div>`;
      return;
    }
    body.innerHTML = `${note}<div class="cloud-account"><span class="cloud-tag">已綁定 Google</span><span class="cloud-email">${esc(session.email || '')}</span></div>
      <div class="cloud-status">${esc(status)}</div>
      <div class="modal-actions single">
        <button class="primary-btn" type="button" data-cloud="sync"${dis}>立即備份</button>
        <button class="secondary-btn" type="button" data-cloud="load">從雲端載入</button>
        <button class="secondary-btn" type="button" data-cloud="signout">在這支手機登出</button>
      </div>
      <button class="cloud-danger" type="button" data-cloud="delete">刪除雲端存檔與帳號</button>`;
  }
  async function onAction(act) {
    if (act === 'close') { closePanel(); return; }
    if (act === 'google') { startGoogle(); return; }
    if (act === 'cancel-delete') { confirmDelete = false; render(); return; }
    if (act === 'delete') { confirmDelete = true; notice = ''; render(); return; }
    if (busy) return;
    busy = true;
    notice = '';
    try {
      if (act === 'use-cloud') { useCloud(choice.cloud); return; }
      if (act === 'use-local') {
        const r = await upload(choice.cloud.rev);
        choice = null;
        notice = r.conflict ? '雲端剛剛又被更新了，請再選一次。' : '已用這支手機的進度覆蓋雲端。';
        if (r.conflict) { busy = false; await reconcile(false); return; }
      } else if (act === 'sync') {
        if (isBehind(summarize(snapshot()), syncState().sum || {})) { busy = false; await reconcile(false); return; }
        const r = await upload(syncState().rev);
        if (r.conflict) { busy = false; await reconcile(false); return; }
        notice = '備份完成。';
      } else if (act === 'load') {
        const cloud = await rpc('kekkai_save_get');
        if (!cloud || !cloud.data) notice = '雲端還沒有存檔。';
        else { openChoice(cloud, snapshot()); }
      } else if (act === 'signout') {
        signOutLocal();
        notice = '已在這支手機登出，進度仍留在手機上。';
      } else if (act === 'do-delete') {
        await rpc('kekkai_delete_account');
        signOutLocal();
        confirmDelete = false;
        notice = '雲端存檔已刪除，也解除了 Google 綁定。';
      }
    } catch (e) {
      notice = !navigator.onLine || /fetch|network/i.test(String(e && e.message))
        ? '連不上伺服器，請確認網路後再試。'
        : (e && e.message === 'signed out' ? '登入資料失效了，請重新用 Google 帳號綁定。' : '伺服器發生問題，請稍後再試。');
    } finally {
      busy = false;
    }
    render();
  }

  // 設定選單的「帳號」那一列
  function refreshRow() {
    const btn = doc.getElementById('homeCloudBtn');
    if (btn) btn.textContent = signedIn() ? '已綁定' : '綁定 Google';
  }

  // ---------- 啟動 ----------
  // 雲端存檔是給 Google Play 版的：網頁版先不顯示（網址加 ?cloud=1 可以測試）
  function enabled() {
    return isApp() || /[?&]cloud=1\b/.test(String(root.location.search));
  }

  function boot() {
    if (!enabled()) return;
    const row = doc.getElementById('homeCloudRow');
    if (row) row.classList.remove('hidden');
    const btn = doc.getElementById('homeCloudBtn');
    if (btn) btn.addEventListener('click', () => { openPanel(); });
    refreshRow();
    const refreshAfter = (p) => Promise.resolve(p).catch(() => {}).then(() => { refreshRow(); if (panelOpen()) render(); });

    // 網頁版：Google 導回來
    const href = String(root.location.href);
    if (/[#&?](access_token|error)=/.test(href)) {
      let flow = '';
      try { flow = root.sessionStorage.getItem(FLOW_KEY) || ''; root.sessionStorage.removeItem(FLOW_KEY); } catch (_) {}
      try { root.history.replaceState(null, '', root.location.pathname + root.location.search.replace(/[?&](error|error_code|error_description)=[^&]*/g, '')); } catch (_) {}
      if (flow || /access_token=/.test(href)) refreshAfter(handleCallbackUrl(href));
    } else if (signedIn()) {
      refreshAfter(ensureToken().then((s) => (s ? reconcile(false) : null)));
    }

    // App 版：系統瀏覽器登入完，用自訂網址把 App 叫回來
    const AppPlugin = root.Capacitor && root.Capacitor.Plugins && root.Capacitor.Plugins.App;
    if (isApp() && AppPlugin) {
      const onUrl = (url, fromLaunch) => {
        if (!url || url.indexOf(APP_CALLBACK) !== 0) return;
        // App 被登入網址叫起來後，getLaunchUrl 每次重新載入都會再回同一個網址；
        // 只處理第一次，不然登出後又會被舊權杖登回去
        const id = hashText(url);
        if (fromLaunch && readJson(SEEN_KEY) === id) return;
        writeJson(SEEN_KEY, id);
        refreshAfter(handleCallbackUrl(url));
      };
      try { AppPlugin.addListener('appUrlOpen', (ev) => onUrl(ev && ev.url)); } catch (_) {}
      try { Promise.resolve(AppPlugin.getLaunchUrl()).then((r) => onUrl(r && r.url, true)).catch(() => {}); } catch (_) {}
    }

    setInterval(() => autoSync(false), 5000);
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) autoSync(true); });
  }

  root.KekkaiCloud = { reconcile, autoSync, open: openPanel, signedIn, sync: () => autoSync(true) };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
