/**
 * 玩家回饋單的共用核心：三題點選 → 一題填空 → 送出。
 * 四款網頁遊戲各放一份、內容必須一模一樣（昭和的 sim/feedback.test.mjs 會比對）；外觀與題目在各遊戲的 feedback.js／feedback.css。
 * 送到昭和的 Supabase 專案（supabase/feedback.sql 的 submit_feedback）。送不出去就留在手機，下次開遊戲再送。
 * 不帶帳號、裝置代碼，只有答案、語言、版本、玩到哪裡。
 */
(function (root) {
  'use strict';
  const API = {
    url: 'https://vfsjnbwqztnwpaaicodh.supabase.co/rest/v1/rpc/submit_feedback',
    key: 'sb_publishable_ZjfPUOIeNhLVgtdUpHmekQ_OCldgK5t'
  };
  const MAX_QUEUE = 10, MAX_TEXT = 60, TIMEOUT_MS = 8000, PICK_MS = 420;
  const doc = root.document;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function uuid() {
    const b = root.crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  /** skin：game、version、lang()、text、progress()、cls、top(step, picked)、art(step, i)、doneArt()、sfx(kind) */
  function create(skin) {
    const KEY = `fb_queue_${skin.game}`;
    const zh = skin.text.zh;
    const T = () => skin.text[skin.lang()] || skin.text.en || zh;
    const call = (fn, ...a) => { try { return fn ? fn(...a) : undefined; } catch (_) { return undefined; } };
    const cls = k => (skin.cls && skin.cls[k]) || '';
    let el = null, step = 0, picks = [], fills = ['', ''], state = 'ask', timer = 0, from = null, flushing = null;

    const read = () => { try { const q = JSON.parse(root.localStorage.getItem(KEY)); return Array.isArray(q) ? q : []; } catch (_) { return []; } };
    const write = q => { try { q.length ? root.localStorage.setItem(KEY, JSON.stringify(q.slice(-MAX_QUEUE))) : root.localStorage.removeItem(KEY); } catch (_) {} };

    // 'ok' 收到、'bad' 內容不合規定（再送也一樣）、'later' 之後再送
    async function post(row) {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), TIMEOUT_MS);
      try {
        const r = await root.fetch(API.url, { method: 'POST', signal: ac.signal, headers: { apikey: API.key, 'Content-Type': 'application/json' }, body: JSON.stringify(row) });
        if (r.ok) return (await r.json()) === 'ok' ? 'ok' : 'later'; // 'busy'＝伺服器這小時收太多了
        return r.status === 400 ? 'bad' : 'later'; // 404＝伺服器還沒建好，留著
      } catch (_) { return 'later'; } finally { clearTimeout(t); }
    }
    /** 依序送出留在手機裡的；回傳還剩幾張 */
    function flush() {
      if (!flushing) flushing = (async () => {
        for (const row of read()) {
          if (await post(row) === 'later') break;
          write(read().filter(x => x.p_id !== row.p_id));
        }
      })().finally(() => { flushing = null; });
      return flushing.then(() => read().length);
    }

    // 後台直接看得懂：一律存繁中的題目和答案，不存代號
    function row() {
      const answers = {};
      zh.q.forEach((q, i) => { if (picks[i] != null) answers[q.key] = q.opts[picks[i]]; });
      return {
        p_id: uuid(), p_game: skin.game, p_lang: skin.lang(), p_ver: String(skin.version || ''),
        p_progress: String(call(skin.progress) || '').slice(0, 40), p_answers: answers,
        p_stuck: fills[0].trim().slice(0, MAX_TEXT), p_wish: fills[1].trim().slice(0, MAX_TEXT)
      };
    }

    async function submit() {
      if (state !== 'ask') return;
      state = 'sending';
      const r = row();
      write([...read(), r]);
      call(skin.sfx, 'send');
      const mine = el;
      mine.classList.add('is-sending');
      mine.querySelectorAll('button:not(.fb-x), input').forEach(b => { b.disabled = true; });
      const slow = new Promise(ok => setTimeout(ok, 700)); // 讓投進去的動作演完
      await flush();
      await slow;
      state = read().some(x => x.p_id === r.p_id) ? 'kept' : 'sent';
      picks = []; fills = ['', '']; step = 0;
      if (el === mine) render();
      else state = 'ask';
    }

    function render() {
      const t = T(), n = t.q.length, done = state === 'sent' || state === 'kept';
      el.classList.remove('is-sending');
      el.dataset.step = done ? 'done' : step < n ? String(step + 1) : 'fill';
      let body, foot = '';
      if (done) {
        body = `<div class="fb-done">${call(skin.doneArt, state) || ''}<p class="fb-ask" role="status">${esc(t[state])}</p></div>`;
        foot = `<button type="button" class="fb-btn ${cls('btn')}" data-fb="close">${esc(t.close)}</button>`;
      } else if (step < n) {
        const q = t.q[step];
        body = `<p class="fb-ask">${esc(q.ask)}</p><div class="fb-opts n${q.opts.length}">${q.opts.map((o, i) =>
          `<button type="button" class="fb-opt${picks[step] === i ? ' on' : ''}" data-fb="pick" data-i="${i}" aria-pressed="${picks[step] === i}">${call(skin.art, step, i) || ''}<b>${esc(o)}</b></button>`).join('')}</div>`;
        if (step) foot = `<button type="button" class="fb-btn ghost ${cls('ghost')}" data-fb="back">${esc(t.back)}</button>`;
      } else {
        body = `<div class="fb-fill">${t.fill.map(([a, b], i) =>
          `<label class="fb-line"><span>${esc(a)}</span><input type="text" maxlength="${MAX_TEXT}" autocomplete="off" enterkeyhint="${i ? 'done' : 'next'}" data-n="${i}" value="${esc(fills[i])}"><span>${esc(b)}</span></label>`).join('')}</div><p class="fb-note">${esc(t.note)}</p>`;
        foot = `<button type="button" class="fb-btn ghost ${cls('ghost')}" data-fb="back">${esc(t.back)}</button><button type="button" class="fb-btn ${cls('btn')}" data-fb="send">${esc(t.send)}</button>`;
      }
      el.innerHTML = `<div class="fb-card ${cls('card')}" role="dialog" aria-modal="true" aria-label="${esc(t.title)}" tabindex="-1">
        <div class="fb-head ${cls('head')}"><h2 class="${cls('title')}">${esc(t.title)}</h2><button type="button" class="fb-x ${cls('x')}" data-fb="close" aria-label="${esc(t.close)}">✕</button></div>
        <div class="fb-main ${cls('main')}">${done ? '' : `<div class="fb-pips" aria-hidden="true">${[...t.q, 0].map((_, i) => `<i class="${i < step ? 'past' : i === step ? 'now' : ''}"></i>`).join('')}</div>`}${call(skin.top, done ? state : step < n ? step : 'fill', picks) || ''}${body}</div>
        ${foot ? `<div class="fb-foot ${cls('foot')}">${foot}</div>` : ''}${call(skin.bottom) || ''}</div>`;
      el.scrollTop = 0;
      el.firstElementChild.focus({ preventScroll: true });
    }

    function pick(i) {
      if (timer || state !== 'ask') return;
      picks[step] = i;
      call(skin.sfx, 'pick');
      el.querySelectorAll('.fb-opt').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('hit', k === i); b.setAttribute('aria-pressed', String(k === i)); });
      timer = setTimeout(() => { timer = 0; if (el) { step++; render(); } }, PICK_MS);
    }

    function close() {
      if (!el) return false;
      clearTimeout(timer); timer = 0;
      el.remove(); el = null;
      if (state !== 'sending') state = 'ask'; // 沒填完的先記著，再打開接著填
      if (from && from.isConnected) from.focus({ preventScroll: true });
      return true;
    }

    function open() {
      if (el || state === 'sending') return;
      from = doc.activeElement;
      el = doc.createElement('div');
      el.id = 'feedbackModal';
      el.className = `fb ${cls('root')}`;
      el.setAttribute('data-no-i18n', '');
      el.addEventListener('click', e => {
        if (e.target === el) return void close();
        const b = e.target.closest('[data-fb]');
        if (!b || b.disabled) return;
        const act = b.dataset.fb;
        if (act === 'pick') pick(Number(b.dataset.i));
        else if (act === 'close') close();
        else if (act === 'send') submit();
        else if (act === 'back' && !timer && state === 'ask') { step--; call(skin.sfx, 'pick'); render(); }
      });
      el.addEventListener('input', e => { if (e.target.dataset.n) fills[Number(e.target.dataset.n)] = e.target.value; });
      // 打字時遊戲的快捷鍵（方向鍵、空白鍵）不能跟著動
      el.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.isComposing) return;
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        if (e.key === 'Enter' && e.target.dataset.n === '0') { e.preventDefault(); el.querySelector('input[data-n="1"]').focus(); }
        else if (e.key === 'Enter' && e.target.dataset.n === '1') e.target.blur();
        if (e.key === 'Tab') { // 焦點留在回饋單裡
          const f = [...el.querySelectorAll('button:not(:disabled), input:not(:disabled)')], i = f.indexOf(doc.activeElement);
          if (f.length && (e.shiftKey ? i <= 0 : i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
        }
      });
      (skin.host ? skin.host() : doc.body).appendChild(el);
      render();
    }

    if (read().length) setTimeout(flush, 5000); // 上次沒送出去的，等遊戲開好再補送
    root.addEventListener('online', () => { if (read().length) flush(); });
    return { open, close, flush, isOpen: () => !!el, text: T };
  }

  root.FeedbackCore = { create };
})(window);
