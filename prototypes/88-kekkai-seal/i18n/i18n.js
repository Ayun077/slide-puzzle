/**
 * 多語言：遊戲本體一律寫繁中，這裡在畫面上把文字換成目前語言。
 * - 監看整個 body：文字節點與 title／aria-label／alt 一出現或改變就查表替換
 * - 表的 key 是繁中原文；含 {0} 的 key 當樣板比對，抓到的片段再遞迴翻譯
 * - 帶 data-i18n 的元素（夾 <strong> 的規則說明）整段 innerHTML 一起換
 * 語言存在 localStorage，預設依瀏覽器語言（中文→繁中、日文→日文，其他→英文）。
 */
(function (root) {
  'use strict';

  const LANG_KEY = 'kekkai_seal_lang_v1';
  const SUPPORTED = ['zh', 'en', 'ja'];
  // 切換鈕依序輪替：繁中 → English → 日本語 → 繁中
  const NEXT = { zh: 'en', en: 'ja', ja: 'zh' };
  const LABEL = { zh: '中文', en: 'EN', ja: '日本語' };
  const ARIA = { zh: '切換成中文', en: 'Switch to English', ja: '日本語に切り替え' };
  const HAN = /[぀-ヿ㐀-鿿]/;
  // 要送去查表的文字：有漢字／假名，或有全形標點（例如「2／3」）
  const NEEDS = /[぀-ヿ㐀-鿿！-～　-〿・]/;

  function pickLang() {
    try {
      const saved = root.localStorage.getItem(LANG_KEY);
      if (SUPPORTED.includes(saved)) return saved;
    } catch (e) {}
    const nav = (root.navigator && (root.navigator.language || '')).toLowerCase();
    if (nav.startsWith('zh')) return 'zh';
    return nav.startsWith('ja') ? 'ja' : 'en';
  }

  const lang = pickLang();
  const table = lang === 'zh' ? null : (root.KEKKAI_I18N && root.KEKKAI_I18N[lang]) || null;

  // 樣板：把 key 裡的 {n} 換成擷取群組，記下每個群組對應的編號
  const templates = [];
  if (table) {
    for (const key of Object.keys(table)) {
      if (!/\{\d+\}/.test(key)) continue;
      const order = [];
      // 緊鄰的變數（例如「{0}{1}」）合抓成一組，比對後再用 splitParts 切開
      const src = key.split(/((?:\{\d+\})+)/).map((part) => {
        if (/^\{\d+\}/.test(part)) {
          order.push(part.match(/\d+/g));
          return '(.+?)';
        }
        return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }).join('');
      templates.push({ re: new RegExp(`^${src}$`, 's'), order, out: table[key] });
    }
    // 固定字多的樣板先比，避免被「{0}・{1}」這種寬鬆的搶走
    templates.sort((a, b) => b.re.source.replace(/\(\.\+\?\)/g, '').length - a.re.source.replace(/\(\.\+\?\)/g, '').length);
  }

  const cache = new Map();
  // 查得到譯文才回傳，查不到回 null（日文譯文也含漢字，不能只看「還有沒有漢字」）
  function lookup(text) {
    const r = tr(text);
    return r !== text || !NEEDS.test(text) || done.has(text) ? r : null;
  }
  // 把緊鄰的幾個變數切開：先找開頭最長的已知詞，再找結尾最長的已知詞；都沒有就整段算第一個
  function splitParts(text, count) {
    if (count === 1) return [text];
    const known = (s) => Object.prototype.hasOwnProperty.call(table, s);
    for (let i = text.length; i > 0; i--) {
      if (known(text.slice(0, i))) return [text.slice(0, i), ...splitParts(text.slice(i), count - 1)];
    }
    for (let i = 1; i < text.length; i++) {
      if (known(text.slice(i))) return [text.slice(0, i), ...splitParts(text.slice(i), count - 1)];
    }
    return [text, ...new Array(count - 1).fill('')];
  }
  // 已經是譯文的字串：畫面改字後 MutationObserver 會再看到一次，不能再翻第二次
  const done = new Set();
  function tr(text) {
    if (!table || !text || !NEEDS.test(text)) return text;
    if (cache.has(text)) return cache.get(text);
    const lead = text.match(/^\s*/)[0];
    const tail = text.match(/\s*$/)[0];
    // 中文對話框會在標點後插零寬空白當換行點，查表前拿掉
    const core = text.trim().replace(/\u200b/g, '');
    if (done.has(core)) return text;
    let out = null;
    if (Object.prototype.hasOwnProperty.call(table, core)) {
      out = table[core];
    } else {
      for (const t of templates) {
        const m = core.match(t.re);
        if (!m) continue;
        let s = t.out;
        t.order.forEach((ids, i) => {
          const parts = splitParts(m[i + 1], ids.length);
          ids.forEach((n, j) => { s = s.split(`{${n}}`).join(parts[j] ? tr(parts[j]) : ''); });
        });
        out = s;
        break;
      }
      // 「伸頸」這類加了引號的名稱：翻裡面再換成英文引號
      const q = out === null && core.match(/^「(.+)」$/);
      const inner = q ? lookup(q[1]) : null;
      if (inner !== null) out = lang === 'en' ? `"${inner}" ` : `「${inner}」`;
      // 「抹茶糰子 ×2」：名稱 ×數量，整句沒有固定中文字，抽不出樣板
      const qty = out === null && core.match(/^(.+) ×(\d+)$/);
      const item = qty ? lookup(qty[1]) : null;
      if (item !== null) out = `${item} ×${qty[2]}`;
      // 「雙妖同陣・紅繩結緣」這類用・串起來的標籤：逐段翻
      const joins = lang === 'en' ? [['・', ' · '], ['＆', ' & ']] : [['・', '・'], ['＆', '＆']];
      for (const [sep, join] of joins) {
        if (out !== null || !core.includes(sep)) continue;
        const parts = core.split(sep).map((p) => lookup(p));
        if (parts.every((p) => p !== null)) out = parts.join(join);
      }
    }
    const res = out === null ? text : lead + out + tail;
    cache.set(text, res);
    if (out !== null) done.add(out);
    return res;
  }

  const ATTRS = ['title', 'aria-label', 'alt', 'placeholder'];

  // 只在譯文不同時才寫回：日文譯文仍有漢字，無條件寫入會讓屬性監看自己觸發自己、卡死頁面
  function setAttr(el, a, v) {
    if (!v || !HAN.test(v)) return;
    const t = tr(v);
    if (t !== v) el.setAttribute(a, t);
  }

  // SVG 文字帶 data-fit（最大寬度）時，譯文太長就壓縮到那個寬度
  function fitSvgText(el) {
    if (!el || !el.getAttribute || !el.getAttribute('data-fit') || typeof el.getComputedTextLength !== 'function') return;
    const max = Number(el.getAttribute('data-fit'));
    if (max > 0 && el.getComputedTextLength() > max) {
      el.setAttribute('textLength', String(max));
      el.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
  }

  function translateElementBlock(el) {
    if (el.dataset.i18nDone) return;
    const key = el.innerHTML.replace(/\s+/g, ' ').trim();
    if (Object.prototype.hasOwnProperty.call(table, key)) el.innerHTML = table[key];
    el.dataset.i18nDone = '1';
  }

  function walk(node) {
    if (node.nodeType === 3) {
      // data-no-i18n：遊戲自己用 KekkaiI18n.tr 翻好再顯示（例如劇情逐字打字）
      if (node.parentElement && node.parentElement.closest('[data-no-i18n]')) return;
      const v = node.nodeValue;
      if (NEEDS.test(v)) {
        const t = tr(v);
        if (t !== v) {
          node.nodeValue = t;
          fitSvgText(node.parentNode);
        }
      }
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE') return;
    if (node.hasAttribute('data-no-i18n')) return;
    if (node.hasAttribute('data-i18n')) {
      translateElementBlock(node);
      return;
    }
    for (const a of ATTRS) {
      const v = node.getAttribute(a);
      setAttr(node, a, v);
    }
    for (let c = node.firstChild; c; c = c.nextSibling) walk(c);
  }

  function start() {
    const doc = root.document;
    doc.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
    doc.documentElement.dataset.lang = lang;
    setupToggle(doc);
    if (!table) return;
    doc.title = tr(doc.title);
    walk(doc.body);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') walk(m.target);
        else if (m.type === 'attributes') walk(m.target.nodeType === 1 && !m.target.hasAttribute('data-i18n') ? shallow(m.target) : m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  // 屬性變動只需處理元素本身，不用再走一次子樹
  function shallow(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      setAttr(el, a, v);
    }
    return { nodeType: 0 };
  }

  function setupToggle(doc) {
    const btn = doc.getElementById('homeLangBtn');
    if (!btn) return;
    const next = NEXT[lang];
    btn.textContent = LABEL[next];
    btn.setAttribute('aria-label', ARIA[next]);
    btn.addEventListener('click', () => {
      try {
        root.localStorage.setItem(LANG_KEY, next);
      } catch (e) {}
      root.location.reload();
    });
  }

  root.KekkaiI18n = { lang, tr };
  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', start);
  else start();
})(window);
